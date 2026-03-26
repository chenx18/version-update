import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { resolveRuntimeEnv, fetchVersionManifest, buildVersionManifestUrl, isDevMockEnabled } from '../src/fetcher'

describe('Fetcher Module', () => {
  const defaultGlobal = globalThis as Record<string, any>

  beforeEach(() => {
    // Clean up globals
    delete defaultGlobal.__APP_VERSION__
    delete defaultGlobal.__APP_BUILD_ID__
    delete defaultGlobal.__APP_BUILD_TIME__
    delete defaultGlobal.__APP_BASE_URL__
    // Clean location mock
    Object.defineProperty(window, 'location', {
      value: new URL('http://localhost:3000/path/page.html'),
      writable: true
    })
    vi.stubGlobal('fetch', vi.fn())
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('resolveRuntimeEnv', () => {
    it('should read from globals if override is undefined', () => {
      defaultGlobal.__APP_VERSION__ = '1.0.0'
      defaultGlobal.__APP_BUILD_ID__ = 'b1'
      
      const env = resolveRuntimeEnv({}, false)
      expect(env.version).toBe('1.0.0')
      expect(env.buildId).toBe('b1')
      expect(env.buildTime).toBe('')
    })

    it('should prefer override over globals', () => {
      defaultGlobal.__APP_VERSION__ = '1.0.0'
      const env = resolveRuntimeEnv({ version: '2.0.0' }, false)
      expect(env.version).toBe('2.0.0')
    })

    it('should use dev mock build id if mock enabled', () => {
      window.location.search = '?__mock_version_update=1'
      const env = resolveRuntimeEnv({ buildId: 'real-build' }, true)
      expect(env.buildId).toBe('mock-current-build')
    })
  })

  describe('buildVersionManifestUrl', () => {
    it('should resolve relative to baseUrl if provided', () => {
      const env = { version: '', buildId: '', buildTime: '', baseUrl: '/app/' }
      const url = buildVersionManifestUrl('version.json', env)
      const parsed = new URL(url)
      expect(parsed.pathname).toBe('/app/version.json')
      expect(url).toContain('?t=') // Timestamp cache busting
    })

    it('should resolve relative to active location if baseUrl is missing', () => {
      const env = { version: '', buildId: '', buildTime: '', baseUrl: '' }
      const url = buildVersionManifestUrl('version.json', env)
      expect(new URL(url).pathname).toBe('/path/version.json')
    })

    it('should support function versionUrl', () => {
      const env = { version: '', buildId: '', buildTime: '', baseUrl: '' }
      const url = buildVersionManifestUrl(() => 'custom.json', env)
      expect(new URL(url).pathname).toBe('/path/custom.json')
    })
  })

  describe('fetchVersionManifest', () => {
    it('should return parsed json on success', async () => {
      const mockObj = { buildId: 'remote-1', version: '2.0', buildTime: 'now' }
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: true,
        json: async () => mockObj
      } as Response)

      const result = await fetchVersionManifest('version.json', { version: '', buildId: '', buildTime: '', baseUrl: '' }, vi.fn())
      expect(result).toEqual(mockObj)
      expect(fetch).toHaveBeenCalledTimes(1)
    })

    it('should throw on non-200 responses', async () => {
      vi.mocked(fetch).mockResolvedValueOnce({
        ok: false,
        status: 404
      } as Response)

      await expect(
        fetchVersionManifest('version.json', { version: '', buildId: '', buildTime: '', baseUrl: '' }, vi.fn())
      ).rejects.toThrow('Version manifest request failed: 404')
    })
  })
})
