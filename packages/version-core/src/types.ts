// ─── Version Manifest ───────────────────────────────────────────

export interface VersionManifest {
  buildId: string
  version?: string
  buildTime?: string
}

// ─── Runtime Environment ────────────────────────────────────────

export interface VersionRuntimeEnv {
  version?: string
  buildId?: string
  buildTime?: string
  baseUrl?: string
}

// ─── Refresh ────────────────────────────────────────────────────

export type RefreshStrategy = 'auto' | 'self' | 'top' | 'custom'

export interface RefreshContext {
  version: string
  buildId: string
  buildTime?: string
  isEmbedded: boolean
  strategy: Exclude<RefreshStrategy, 'auto'>
}

// ─── Checker Options ────────────────────────────────────────────

export interface CheckerOptions {
  /** Polling interval in ms. Default: 5 * 60 * 1000 (5 min) */
  pollInterval?: number

  /** Check version when window regains focus. Default: true */
  enableFocusCheck?: boolean

  /** Check version when page becomes visible. Default: true */
  enableVisibilityCheck?: boolean

  /** URL or function returning URL of version manifest. Default: 'version.json' */
  versionUrl?: string | (() => string)

  /** Runtime environment info (auto-detected from globals if using vite-plugin) */
  runtimeEnv?: VersionRuntimeEnv

  /** Refresh strategy. Default: 'auto' */
  refreshStrategy?: RefreshStrategy

  /** Delay before re-prompting after defer, in ms. Default: 10 * 60 * 1000 (10 min) */
  remindDelay?: number

  /** Prefix for localStorage/sessionStorage keys. Default: 'CXKIT_VU_' */
  storagePrefix?: string

  /** Enable debug logging. Default: false */
  debug?: boolean

  /** Enable dev mock mode (use ?__mock_version_update=1). Default: false */
  devMock?: boolean

  /** Custom formatter for build time display */
  timeFormatter?: (buildTime: string) => string
}

// ─── Checker State ──────────────────────────────────────────────

export interface CheckerState {
  initialized: boolean
  checking: boolean
  hasPendingUpdate: boolean
  latestBuildId: string
  latestVersion: string
  latestBuildTime: string
  remindAt: number
}

// ─── Events ─────────────────────────────────────────────────────

export interface CheckerEventMap {
  'state-change': CheckerState
  'update-detected': VersionManifest
  'update-confirmed': VersionManifest
  'update-deferred': { manifest: VersionManifest; remindAt: number }
  'before-refresh': RefreshContext
  'error': Error
}

// ─── Checker Interface ──────────────────────────────────────────

export interface VersionChecker {
  /** Start polling and lifecycle listeners */
  start(): void

  /** Stop polling and listeners (can be restarted) */
  stop(): void

  /** Stop and clean up all resources */
  destroy(): void

  /** Trigger a single version check */
  check(): Promise<void>

  /** Confirm and apply the pending update */
  confirm(): Promise<void>

  /** Defer the update reminder */
  defer(duration?: number): void

  /** Get current readonly state snapshot */
  getState(): Readonly<CheckerState>

  /** Subscribe to events. Returns unsubscribe function */
  on<E extends keyof CheckerEventMap>(event: E, handler: (payload: CheckerEventMap[E]) => void): () => void

  /** Unsubscribe from events */
  off<E extends keyof CheckerEventMap>(event: E, handler: (payload: CheckerEventMap[E]) => void): void

  /** Update runtime environment info */
  setRuntimeEnv(env: Partial<VersionRuntimeEnv>): void
}
