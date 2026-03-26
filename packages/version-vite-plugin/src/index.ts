import type { VersionBuildMeta, VersionManifestPluginOptions } from './types'
export type { VersionBuildMeta, VersionManifestPluginOptions } from './types'
import { createVersionManifestPlugin } from './version-manifest'
export { createVersionManifestPlugin }

/**
 * Create standardized build metadata for version tracking.
 *
 * @param version - Application version (e.g., from package.json)
 * @param buildTime - Build timestamp (defaults to current time)
 * @returns Version metadata with `define` entries for Vite config
 *
 * @example
 * ```ts
 * const meta = createVersionBuildMeta('1.0.0')
 * export default defineConfig({
 *   define: meta.define,
 *   plugins: [createVersionManifestPlugin(meta)]
 * })
 * ```
 */
export function createVersionBuildMeta(version: string, buildTime = new Date().toISOString()): VersionBuildMeta {
  const normalizedVersion = version || '0.0.0'
  const buildId = `${normalizedVersion}-${buildTime}`

  return {
    version: normalizedVersion,
    buildTime,
    buildId,
    define: {
      __APP_VERSION__: JSON.stringify(normalizedVersion),
      __APP_BUILD_TIME__: JSON.stringify(buildTime),
      __APP_BUILD_ID__: JSON.stringify(buildId)
    }
  }
}

/**
 * Shorthand: create metadata + plugin in one call.
 *
 * @example
 * ```ts
 * import { versionManifest } from '@cxkit/version-vite-plugin'
 * export default defineConfig({
 *   plugins: [versionManifest('1.0.0')]
 * })
 * ```
 */
export function versionManifest(version?: string, options?: VersionManifestPluginOptions) {
  const pkg = version || '0.0.0'
  const meta = createVersionBuildMeta(pkg)
  return {
    define: meta.define,
    plugin: createVersionManifestPlugin(meta, options)
  }
}
