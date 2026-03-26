import { ref, readonly, computed, onUnmounted } from 'vue'
import {
  createVersionChecker,
  type CheckerOptions,
  type CheckerState,
  type VersionChecker
} from '@cxkit/version-core'

// ─── Types ──────────────────────────────────────────────────────

export type VersionUpdateAnchor = 'header' | 'right-edge'

export interface VersionUpdateTexts {
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
  indicatorText?: string
  indicatorTitle?: string
  cardTitle?: string
  cardMessage?: string
  buildTimeLabel?: string
  deferOptionText?: string
}

export interface VersionUpdateOptions extends CheckerOptions {
  /** UI anchor position. Default: 'header' */
  anchor?: VersionUpdateAnchor
  /** Show the update indicator. Default: true */
  enableIndicator?: boolean
  /** Custom texts or a resolver function */
  texts?: VersionUpdateTexts | (() => VersionUpdateTexts)
}

// ─── Default texts ──────────────────────────────────────────────

const DEFAULT_TEXTS: Required<VersionUpdateTexts> = {
  title: '版本更新提示',
  message: '检测到系统已有新版本发布。立即更新会刷新当前页面，稍后更新可在合适的时候再刷新。',
  confirmText: '立即更新',
  cancelText: '稍后更新',
  indicatorText: '立即更新',
  indicatorTitle: '检测到新版本，点击查看详情',
  cardTitle: '系统更新',
  cardMessage: '检测到系统已有新版本发布，建议在方便时刷新以获取最新功能与修复。',
  buildTimeLabel: '发布时间',
  deferOptionText: '2小时内不再提醒'
}

// ─── Shared instance ────────────────────────────────────────────

let sharedChecker: VersionChecker | null = null
let sharedOptions: VersionUpdateOptions = {}
const sharedTexts = ref<Required<VersionUpdateTexts>>({ ...DEFAULT_TEXTS })

const sharedState = ref<CheckerState>({
  initialized: false,
  checking: false,
  hasPendingUpdate: false,
  latestBuildId: '',
  latestVersion: '',
  latestBuildTime: '',
  remindAt: 0
})

const indicatorVisible = ref(false)

// ─── Text resolution ────────────────────────────────────────────

function resolveTexts(options: VersionUpdateOptions): Required<VersionUpdateTexts> {
  const input = typeof options.texts === 'function' ? options.texts() : options.texts
  return { ...DEFAULT_TEXTS, ...(input || {}) }
}

function syncTexts(): void {
  sharedTexts.value = resolveTexts(sharedOptions)
}

// ─── Public API ─────────────────────────────────────────────────

export function initVersionUpdate(options: VersionUpdateOptions = {}): void {
  if (sharedChecker) return

  sharedOptions = options
  syncTexts()

  const checker = createVersionChecker(options)

  checker.on('state-change', (state) => {
    sharedState.value = { ...state }
    indicatorVisible.value = state.hasPendingUpdate && (options.enableIndicator !== false)
  })

  sharedChecker = checker
  checker.start()
}

export function destroyVersionUpdate(): void {
  if (!sharedChecker) return
  sharedChecker.destroy()
  sharedChecker = null

  sharedState.value = {
    initialized: false,
    checking: false,
    hasPendingUpdate: false,
    latestBuildId: '',
    latestVersion: '',
    latestBuildTime: '',
    remindAt: 0
  }
  indicatorVisible.value = false
}

export function refreshVersionUpdateTexts(): void {
  syncTexts()
}

export function setVersionUpdateRuntimeEnv(env: CheckerOptions['runtimeEnv']): void {
  if (sharedChecker && env) {
    sharedChecker.setRuntimeEnv(env)
  }
}

export function confirmVersionUpdate(): Promise<void> {
  return sharedChecker?.confirm() ?? Promise.resolve()
}

export function deferVersionUpdate(duration?: number): void {
  sharedChecker?.defer(duration)
}

export function requestVersionUpdate(): void {
  void sharedChecker?.confirm()
}

export function useVersionUpdate() {
  return {
    // State (as individual computed refs)
    initialized: computed(() => sharedState.value.initialized),
    checking: computed(() => sharedState.value.checking),
    hasPendingUpdate: computed(() => sharedState.value.hasPendingUpdate),
    latestBuildId: computed(() => sharedState.value.latestBuildId),
    latestVersion: computed(() => sharedState.value.latestVersion),
    latestBuildTime: computed(() => sharedState.value.latestBuildTime),
    remindAt: computed(() => sharedState.value.remindAt),
    indicatorVisible: readonly(indicatorVisible),
    // Texts (as individual computed refs)
    title: computed(() => sharedTexts.value.title),
    message: computed(() => sharedTexts.value.message),
    confirmText: computed(() => sharedTexts.value.confirmText),
    cancelText: computed(() => sharedTexts.value.cancelText),
    indicatorText: computed(() => sharedTexts.value.indicatorText),
    indicatorTitle: computed(() => sharedTexts.value.indicatorTitle),
    cardTitle: computed(() => sharedTexts.value.cardTitle),
    cardMessage: computed(() => sharedTexts.value.cardMessage),
    buildTimeLabel: computed(() => sharedTexts.value.buildTimeLabel),
    deferOptionText: computed(() => sharedTexts.value.deferOptionText),
    // Options
    anchor: computed(() => sharedOptions.anchor ?? 'header'),
    // Actions
    confirmVersionUpdate,
    deferVersionUpdate,
    requestVersionUpdate,
    refreshVersionUpdateTexts
  }
}

export function getSharedChecker(): VersionChecker | null {
  return sharedChecker
}

export function getSharedOptions(): VersionUpdateOptions {
  return sharedOptions
}
