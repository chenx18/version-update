import { describe, it, expect, beforeEach, vi, type MockInstance } from 'vitest'
import { createVersionChecker } from '../src/checker'
import * as fetcher from '../src/fetcher'
import * as storage from '../src/storage'
import * as refresh from '../src/refresh'
import type { VersionManifest, CheckerOptions } from '../src/types'

vi.mock('../src/fetcher', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../src/fetcher')>()
  return { ...mod, fetchVersionManifest: vi.fn(), resolveRuntimeEnv: vi.fn() }
})

vi.mock('../src/storage', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../src/storage')>()
  return {
    ...mod,
    getPersistedVersion: vi.fn(),
    persistVersion: vi.fn(),
    clearPrefixedStorage: vi.fn(),
    getRemindAt: vi.fn(),
    setRemindAt: vi.fn(),
    getPendingVersion: vi.fn(),
    setPendingVersion: vi.fn(),
    removePendingVersion: vi.fn(),
    getReloadGuard: vi.fn(),
    setReloadGuard: vi.fn(),
    removeReloadGuard: vi.fn()
  }
})

vi.mock('../src/refresh', async (importOriginal) => {
  const mod = await importOriginal<typeof import('../src/refresh')>()
  return { ...mod, executeRefresh: vi.fn() }
})

describe('Checker Factory', () => {
  const mockOptions: CheckerOptions = {
    pollInterval: 100,
    remindDelay: 100,
    runtimeEnv: { buildId: 'local-1' }
  }

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'info').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('Initialization', () => {
    it('should create checker without starting', () => {
      const checker = createVersionChecker(mockOptions)
      expect(checker.getState().initialized).toBe(false)
      expect(checker.getState().checking).toBe(false)
    })

    it('start() should sync local version and trigger check', () => {
      vi.mocked(fetcher.resolveRuntimeEnv).mockReturnValue({
        buildId: 'local-1', version: '1.0', buildTime: 'now', baseUrl: ''
      })
      vi.mocked(storage.getPersistedVersion).mockReturnValue('old-1')

      const checker = createVersionChecker(mockOptions)
      checker.start()

      expect(checker.getState().initialized).toBe(true)
      expect(storage.clearPrefixedStorage).toHaveBeenCalledTimes(1)
      expect(storage.persistVersion).toHaveBeenCalledWith(undefined, 'local-1')
      expect(fetcher.fetchVersionManifest).toHaveBeenCalled()
      
      checker.destroy()
    })
  })

  describe('Version Check Logic', () => {
    it('should do nothing if remote matches local', async () => {
      vi.mocked(fetcher.resolveRuntimeEnv).mockReturnValue({
        buildId: 'local-1', version: '', buildTime: '', baseUrl: ''
      })
      vi.mocked(fetcher.fetchVersionManifest).mockResolvedValue({
        buildId: 'local-1'
      })

      const checker = createVersionChecker(mockOptions)
      await checker.check()

      expect(storage.removePendingVersion).toHaveBeenCalled()
      expect(checker.getState().hasPendingUpdate).toBe(false)
    })

    it('should trigger update-detected on new version', async () => {
      vi.mocked(fetcher.resolveRuntimeEnv).mockReturnValue({
        buildId: 'local-1', version: '', buildTime: '', baseUrl: ''
      })
      vi.mocked(fetcher.fetchVersionManifest).mockResolvedValue({
        buildId: 'remote-1', version: '2.0', buildTime: 'now'
      })
      vi.mocked(storage.getReloadGuard).mockReturnValue(null)
      vi.mocked(storage.getRemindAt).mockReturnValue(0)

      const checker = createVersionChecker(mockOptions)
      const detectedSpy = vi.fn()
      checker.on('update-detected', detectedSpy)

      await checker.check()

      expect(storage.setReloadGuard).toHaveBeenCalledWith(undefined, 'remote-1')
      expect(storage.setPendingVersion).toHaveBeenCalledWith(undefined, 'remote-1')
      expect(detectedSpy).toHaveBeenCalledWith({ buildId: 'remote-1', version: '2.0', buildTime: 'now' })
      expect(checker.getState().hasPendingUpdate).toBe(true)
      expect(checker.getState().latestBuildId).toBe('remote-1')
    })
  })

  describe('Confirm and Defer', () => {
    it('confirm() should emit events and trigger refresh', async () => {
      const checker = createVersionChecker()
      const confirmSpy = vi.fn()
      const beforeRefreshSpy = vi.fn()

      checker.on('update-confirmed', confirmSpy)
      checker.on('before-refresh', beforeRefreshSpy)

      // force state
      Object.assign(checker.getState(), { hasPendingUpdate: true, latestBuildId: 'remote-1' })
      // dirty patch since getState() returns a snapshot, we need to trick the internal state
      // actually we can't easily, so we must trigger a check
      vi.mocked(fetcher.resolveRuntimeEnv).mockReturnValue({ buildId: 'local-1', version: '', buildTime: '', baseUrl: '' })
      vi.mocked(fetcher.fetchVersionManifest).mockResolvedValue({ buildId: 'remote-1' })
      await checker.check()

      await checker.confirm()

      expect(confirmSpy).toHaveBeenCalled()
      expect(beforeRefreshSpy).toHaveBeenCalled()
      expect(refresh.executeRefresh).toHaveBeenCalled()
      expect(storage.removePendingVersion).toHaveBeenCalled()
    })

    it('defer() should set remind cooldown', async () => {
      const checker = createVersionChecker({ remindDelay: 5000 })
      
      vi.mocked(fetcher.resolveRuntimeEnv).mockReturnValue({ buildId: 'local-1', version: '', buildTime: '', baseUrl: '' })
      vi.mocked(fetcher.fetchVersionManifest).mockResolvedValue({ buildId: 'remote-1' })
      await checker.check()

      const deferSpy = vi.fn()
      checker.on('update-deferred', deferSpy)

      checker.defer()

      expect(storage.setRemindAt).toHaveBeenCalled()
      expect(deferSpy).toHaveBeenCalled()
      expect(checker.getState().remindAt).toBeGreaterThan(0)
    })
  })
})
