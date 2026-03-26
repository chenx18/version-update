export {
  initVersionUpdate,
  destroyVersionUpdate,
  confirmVersionUpdate,
  deferVersionUpdate,
  requestVersionUpdate,
  useVersionUpdate,
  refreshVersionUpdateTexts,
  setVersionUpdateRuntimeEnv,
  getSharedChecker
} from './composable'

export type {
  VersionUpdateAnchor,
  VersionUpdateTexts,
  VersionUpdateOptions
} from './composable'

export { default as VersionUpdateIndicator } from './VersionUpdateIndicator.vue'

// Re-export core types for convenience
export type {
  VersionManifest,
  VersionRuntimeEnv,
  RefreshStrategy,
  CheckerOptions,
  CheckerState,
  VersionChecker
} from '@cxkit/version-core'
