import type {
  CheckerOptions,
  CheckerState,
  VersionChecker,
  VersionManifest,
  VersionRuntimeEnv
} from './types'
import { EventEmitter } from './events'
import { resolveRuntimeEnv, fetchVersionManifest } from './fetcher'
import { buildRefreshContext, executeRefresh } from './refresh'
import {
  clearPrefixedStorage,
  persistVersion,
  getPersistedVersion,
  getRemindAt,
  setRemindAt,
  getPendingVersion,
  setPendingVersion,
  removePendingVersion,
  getReloadGuard,
  setReloadGuard,
  removeReloadGuard,
  getConfirmedVersion,
  setConfirmedVersion,
  removeConfirmedVersion
} from './storage'

// ─── Defaults ───────────────────────────────────────────────────

const DEFAULT_POLL_INTERVAL = 5 * 60 * 1000
const DEFAULT_REMIND_DELAY = 10 * 60 * 1000
const DEFAULT_VERSION_URL = 'version.json'

// ─── Factory ────────────────────────────────────────────────────

export function createVersionChecker(options: CheckerOptions = {}): VersionChecker {
  // ── Resolved options ─────────────────────────────────

  const opts = {
    pollInterval: options.pollInterval ?? DEFAULT_POLL_INTERVAL,
    enableFocusCheck: options.enableFocusCheck ?? true,
    enableVisibilityCheck: options.enableVisibilityCheck ?? true,
    versionUrl: options.versionUrl ?? DEFAULT_VERSION_URL,
    refreshStrategy: options.refreshStrategy ?? 'auto' as const,
    remindDelay: options.remindDelay ?? DEFAULT_REMIND_DELAY,
    storagePrefix: options.storagePrefix,
    debug: options.debug ?? false,
    devMock: options.devMock ?? false,
    timeFormatter: options.timeFormatter,
    runtimeEnv: { ...(options.runtimeEnv || {}) } as VersionRuntimeEnv
  }

  // ── Internal state ───────────────────────────────────

  const state: CheckerState = {
    initialized: false,
    checking: false,
    hasPendingUpdate: false,
    latestBuildId: '',
    latestVersion: '',
    latestBuildTime: '',
    remindAt: 0
  }

  const emitter = new EventEmitter()
  let timerId: number | null = null
  let focusHandler: (() => void) | null = null
  let visibilityHandler: (() => void) | null = null

  // ── Helpers ──────────────────────────────────────────

  function debugLog(message: string, payload?: unknown): void {
    if (!opts.debug) return
    if (payload === undefined) {
      console.info(`[cxkit] ${message}`)
    } else {
      console.info(`[cxkit] ${message}`, payload)
    }
  }

  function getEnv() {
    return resolveRuntimeEnv(opts.runtimeEnv, opts.devMock)
  }

  function formatBuildTime(buildTime?: string): string {
    if (!buildTime) return ''
    return opts.timeFormatter ? opts.timeFormatter(buildTime) : buildTime
  }

  function emitStateChange(): void {
    emitter.emit('state-change', { ...state })
  }

  function updateState(patch: Partial<CheckerState>): void {
    Object.assign(state, patch)
    emitStateChange()
  }

  // ── Storage sync ─────────────────────────────────────

  function syncLocalVersion(): void {
    const env = getEnv()
    if (!env.buildId) {
      debugLog('No current buildId, skipping local version sync')
      return
    }

    // If the confirmed version matches current buildId, the refresh succeeded — clear the marker
    const confirmedVersion = getConfirmedVersion(opts.storagePrefix)
    if (confirmedVersion && confirmedVersion === env.buildId) {
      removeConfirmedVersion(opts.storagePrefix)
      debugLog('Confirmed version matches current buildId, refresh was successful', { confirmedVersion })
    }

    const oldVersion = getPersistedVersion(opts.storagePrefix)
    if (oldVersion === env.buildId) return

    clearPrefixedStorage(opts.storagePrefix)
    persistVersion(opts.storagePrefix, env.buildId)
    debugLog('Local version switched, cleared old cache', { oldVersion, currentBuildId: env.buildId })
  }

  function clearPendingState(): void {
    removeReloadGuard(opts.storagePrefix)
    removePendingVersion(opts.storagePrefix)
    updateState({
      hasPendingUpdate: false,
      latestBuildId: '',
      latestVersion: '',
      latestBuildTime: '',
      remindAt: 0
    })
  }

  function updatePendingState(manifest: VersionManifest): void {
    updateState({
      hasPendingUpdate: true,
      latestBuildId: manifest.buildId,
      latestVersion: manifest.version || '',
      latestBuildTime: formatBuildTime(manifest.buildTime)
    })
  }

  // ── Version check ────────────────────────────────────

  async function showUpdatePrompt(manifest: VersionManifest, force = false): Promise<void> {
    const remindAt = getRemindAt(opts.storagePrefix)
    state.remindAt = remindAt
    emitStateChange()

    if (!force && Date.now() < remindAt) {
      updatePendingState(manifest)
      debugLog('Remind cooldown active, keeping indicator only', { remindAt, manifest })
      return
    }

    updatePendingState(manifest)
    setPendingVersion(opts.storagePrefix, manifest.buildId)
    debugLog(force ? 'User triggered update panel' : 'Pending update state recorded', manifest)
  }

  async function checkVersion(): Promise<void> {
    if (state.checking) return

    const env = getEnv()
    if (!env.buildId) {
      debugLog('No current buildId, skipping version check')
      return
    }

    updateState({ checking: true })

    try {
      const latestManifest = await fetchVersionManifest(opts.versionUrl, env, debugLog)

      if (!latestManifest.buildId || latestManifest.buildId === env.buildId) {
        clearPendingState()
        debugLog('Remote version matches current, no update needed', latestManifest)
        return
      }

      // ── Anti-loop guard ─────────────────────────────────
      // If the user already confirmed this exact buildId (clicked "立即更新"),
      // but the browser served cached JS so __APP_BUILD_ID__ is still old,
      // do NOT show the popup again — the user has already acted on it.
      const confirmedVersion = getConfirmedVersion(opts.storagePrefix)
      if (confirmedVersion === latestManifest.buildId) {
        debugLog('This buildId was already confirmed by user, suppressing popup to avoid loop', {
          confirmedVersion,
          currentBuildId: env.buildId
        })
        return
      }

      const reloadGuard = getReloadGuard(opts.storagePrefix)
      updatePendingState(latestManifest)

      if (reloadGuard === latestManifest.buildId) {
        const pendingVersion = getPendingVersion(opts.storagePrefix)
        if (pendingVersion === latestManifest.buildId) {
          await showUpdatePrompt(latestManifest)
        }
        return
      }

      setReloadGuard(opts.storagePrefix, latestManifest.buildId)
      emitter.emit('update-detected', latestManifest)
      await showUpdatePrompt(latestManifest)
    } catch (error) {
      const err = error instanceof Error ? error : new Error(String(error))
      console.error('[cxkit] Version check failed', err)
      emitter.emit('error', err)
    } finally {
      updateState({ checking: false })
    }
  }

  // ── Lifecycle ────────────────────────────────────────

  function bindLifecycle(): void {
    if (opts.enableFocusCheck) {
      focusHandler = () => void checkVersion()
      window.addEventListener('focus', focusHandler)
    }

    if (opts.enableVisibilityCheck) {
      visibilityHandler = () => {
        if (document.visibilityState === 'visible') {
          void checkVersion()
        }
      }
      document.addEventListener('visibilitychange', visibilityHandler)
    }

    if (opts.pollInterval > 0) {
      timerId = window.setInterval(() => void checkVersion(), opts.pollInterval)
    }
  }

  function clearLifecycle(): void {
    if (focusHandler) {
      window.removeEventListener('focus', focusHandler)
      focusHandler = null
    }
    if (visibilityHandler) {
      document.removeEventListener('visibilitychange', visibilityHandler)
      visibilityHandler = null
    }
    if (timerId !== null) {
      window.clearInterval(timerId)
      timerId = null
    }
  }

  // ── Public API ───────────────────────────────────────

  const checker: VersionChecker = {
    start() {
      if (state.initialized) {
        debugLog('Already initialized, ignoring duplicate start()')
        return
      }

      updateState({ initialized: true })

      debugLog('Version checker started', {
        pollInterval: opts.pollInterval,
        remindDelay: opts.remindDelay,
        enableFocusCheck: opts.enableFocusCheck,
        enableVisibilityCheck: opts.enableVisibilityCheck,
        refreshStrategy: opts.refreshStrategy,
        versionUrl: opts.versionUrl,
        storagePrefix: opts.storagePrefix,
        runtimeEnv: getEnv(),
        devMock: opts.devMock
      })

      syncLocalVersion()
      void checkVersion()
      bindLifecycle()
    },

    stop() {
      clearLifecycle()
      debugLog('Version checker stopped')
    },

    destroy() {
      clearLifecycle()
      updateState({ initialized: false, checking: false })
      emitter.removeAll()
      debugLog('Version checker destroyed')
    },

    async check() {
      await checkVersion()
    },

    async confirm() {
      if (!state.hasPendingUpdate || !state.latestBuildId) return

      const manifest: VersionManifest = {
        buildId: state.latestBuildId,
        version: state.latestVersion || undefined,
        buildTime: state.latestBuildTime || undefined
      }

      emitter.emit('update-confirmed', manifest)

      // Persist confirmed buildId BEFORE refreshing so the checker
      // won't re-show the popup if the browser serves cached JS after reload
      setConfirmedVersion(opts.storagePrefix, state.latestBuildId)

      const context = buildRefreshContext(
        state.latestBuildId,
        state.latestVersion,
        state.latestBuildTime || undefined,
        opts.refreshStrategy
      )

      clearPendingState()

      emitter.emit('before-refresh', context)
      executeRefresh(context, opts.devMock, debugLog)
    },

    defer(duration?: number) {
      if (!state.hasPendingUpdate || !state.latestBuildId) return

      const d = duration ?? opts.remindDelay
      const remindAt = d > 0 ? Date.now() + d : 0
      setRemindAt(opts.storagePrefix, remindAt)
      updateState({ remindAt })

      const manifest: VersionManifest = {
        buildId: state.latestBuildId,
        version: state.latestVersion || undefined,
        buildTime: state.latestBuildTime || undefined
      }

      emitter.emit('update-deferred', { manifest, remindAt })
    },

    getState() {
      return { ...state }
    },

    on(event, handler) {
      return emitter.on(event, handler)
    },

    off(event, handler) {
      emitter.off(event, handler)
    },

    setRuntimeEnv(env) {
      Object.assign(opts.runtimeEnv, env)
    }
  }

  return checker
}
