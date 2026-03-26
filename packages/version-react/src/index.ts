export {
  initVersionUpdate,
  destroyVersionUpdate,
  useVersionUpdate,
  getSharedChecker
} from './hooks'

export { VersionUpdateBanner, type VersionUpdateBannerProps } from './VersionUpdateBanner'

export type {
  VersionManifest,
  VersionRuntimeEnv,
  RefreshStrategy,
  CheckerOptions,
  CheckerState,
  VersionChecker
} from '@cxkit/version-core'
