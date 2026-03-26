import type { VersionManifest, VersionRuntimeEnv } from './types'

const DEV_MOCK_QUERY_KEY = '__mock_version_update'

export function isDevMockEnabled(): boolean {
  return new URLSearchParams(window.location.search).get(DEV_MOCK_QUERY_KEY) === '1'
}

export function readGlobalString(
  name: '__APP_VERSION__' | '__APP_BUILD_ID__' | '__APP_BUILD_TIME__' | '__APP_BASE_URL__'
): string {
  const value = (globalThis as Record<string, unknown>)[name]
  return typeof value === 'string' ? value : ''
}

export function resolveRuntimeEnv(
  envOverride: VersionRuntimeEnv,
  devMock: boolean
): Required<VersionRuntimeEnv> {
  const DEV_MOCK_BUILD_ID = 'mock-current-build'
  const devMockEnabled = devMock && isDevMockEnabled()

  return {
    version: envOverride.version || readGlobalString('__APP_VERSION__'),
    buildId: devMockEnabled
      ? DEV_MOCK_BUILD_ID
      : envOverride.buildId || readGlobalString('__APP_BUILD_ID__'),
    buildTime: envOverride.buildTime || readGlobalString('__APP_BUILD_TIME__'),
    baseUrl: envOverride.baseUrl || readGlobalString('__APP_BASE_URL__')
  }
}

export function getActiveLocationHref(): string {
  const wujieLocation = (window as any).$wujie?.location
  if (wujieLocation && typeof wujieLocation.href === 'string') {
    return wujieLocation.href
  }
  return window.location.href
}

export function buildVersionManifestUrl(
  versionUrl: string | (() => string) | undefined,
  env: Required<VersionRuntimeEnv>
): string {
  const DEFAULT_VERSION_URL = 'version.json'
  const customVersionUrl = typeof versionUrl === 'function' ? versionUrl() : versionUrl
  const manifestUrl = customVersionUrl || DEFAULT_VERSION_URL
  const baseUrl = env.baseUrl
  const versionBase = baseUrl
    ? new URL(baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`, getActiveLocationHref())
    : new URL(getActiveLocationHref())
  const url = new URL(manifestUrl, versionBase.toString())
  url.searchParams.set('t', Date.now().toString())
  return url.toString()
}

export async function fetchVersionManifest(
  versionUrl: string | (() => string) | undefined,
  env: Required<VersionRuntimeEnv>,
  debugLog: (message: string, payload?: unknown) => void
): Promise<VersionManifest> {
  const requestUrl = buildVersionManifestUrl(versionUrl, env)
  debugLog('Requesting version manifest', { requestUrl })

  const response = await fetch(requestUrl, { cache: 'no-store' })

  if (!response.ok) {
    throw new Error(`Version manifest request failed: ${response.status}`)
  }

  const manifest = (await response.json()) as VersionManifest
  debugLog('Version manifest received', manifest)
  return manifest
}
