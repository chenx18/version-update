export interface VersionBuildMeta {
  version: string
  buildTime: string
  buildId: string
  define: Record<string, string>
}

export interface VersionManifestPluginOptions {
  /** Output filename. Default: 'version.json' */
  fileName?: string
  /** Pretty-print the manifest. Default: true */
  pretty?: boolean
  /** Inject runtime globals via <script> tag. Default: true */
  injectRuntimeGlobals?: boolean
}
