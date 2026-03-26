import { describe, it, expect, beforeEach, vi, type MockInstance } from 'vitest'
import {
  clearPrefixedStorage,
  getStorageKey,
  persistVersion,
  getPersistedVersion,
  setRemindAt,
  getRemindAt,
  setPendingVersion,
  getPendingVersion,
  removePendingVersion,
  setReloadGuard,
  getReloadGuard,
  removeReloadGuard
} from '../src/storage'

describe('Storage Module', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    // Reset cookie
    document.cookie = 'app_version=; path=/; max-age=0'
  })

  it('getStorageKey should return correct key', () => {
    expect(getStorageKey(undefined, 'test')).toBe('CXKIT_VU_test')
    expect(getStorageKey('CUSTOM_', 'test')).toBe('CUSTOM_test')
  })

  it('clearPrefixedStorage should clear only prefixed items in both storages', () => {
    localStorage.setItem('CXKIT_VU_a', '1')
    localStorage.setItem('OTHER_a', '1')
    sessionStorage.setItem('CXKIT_VU_b', '2')
    sessionStorage.setItem('OTHER_b', '2')

    clearPrefixedStorage(undefined)

    expect(localStorage.getItem('CXKIT_VU_a')).toBeNull()
    expect(localStorage.getItem('OTHER_a')).toBe('1')
    expect(sessionStorage.getItem('CXKIT_VU_b')).toBeNull()
    expect(sessionStorage.getItem('OTHER_b')).toBe('2')
  })

  it('persistVersion/getPersistedVersion', () => {
    persistVersion(undefined, '1.2.3-abc')
    expect(getPersistedVersion(undefined)).toBe('1.2.3-abc')
    expect(document.cookie).toContain('app_version=1.2.3-abc')
  })

  it('setRemindAt/getRemindAt', () => {
    setRemindAt(undefined, 123456789)
    expect(getRemindAt(undefined)).toBe(123456789)

    setRemindAt(undefined, 0)
    expect(getRemindAt(undefined)).toBe(0)
  })

  it('pendingVersion operations', () => {
    setPendingVersion('CUSTOM_', 'build1')
    expect(getPendingVersion('CUSTOM_')).toBe('build1')

    removePendingVersion('CUSTOM_')
    expect(getPendingVersion('CUSTOM_')).toBeNull()
  })

  it('reloadGuard operations', () => {
    setReloadGuard(undefined, 'buildX')
    expect(getReloadGuard(undefined)).toBe('buildX')
    expect(sessionStorage.getItem('CXKIT_VU_reload_guard')).toBe('buildX')

    removeReloadGuard(undefined)
    expect(getReloadGuard(undefined)).toBeNull()
  })
})
