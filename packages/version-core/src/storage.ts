const DEFAULT_PREFIX = 'CXKIT_VU_'

export function getStorageKey(prefix: string | undefined, name: string): string {
  return `${prefix ?? DEFAULT_PREFIX}${name}`
}

export function clearPrefixedStorage(prefix: string | undefined): void {
  const p = prefix ?? DEFAULT_PREFIX

  for (let i = localStorage.length - 1; i >= 0; i -= 1) {
    const key = localStorage.key(i)
    if (key && key.startsWith(p)) {
      localStorage.removeItem(key)
    }
  }

  for (let i = sessionStorage.length - 1; i >= 0; i -= 1) {
    const key = sessionStorage.key(i)
    if (key && key.startsWith(p)) {
      sessionStorage.removeItem(key)
    }
  }
}

export function persistVersion(prefix: string | undefined, buildId: string): void {
  localStorage.setItem(getStorageKey(prefix, 'version'), buildId)
  document.cookie = `app_version=${buildId}; path=/; max-age=31536000`
}

export function getPersistedVersion(prefix: string | undefined): string | null {
  return localStorage.getItem(getStorageKey(prefix, 'version'))
}

export function getRemindAt(prefix: string | undefined): number {
  return Number(localStorage.getItem(getStorageKey(prefix, 'version_remind_at')) || '0')
}

export function setRemindAt(prefix: string | undefined, timestamp: number): void {
  if (timestamp > 0) {
    localStorage.setItem(getStorageKey(prefix, 'version_remind_at'), String(timestamp))
  } else {
    localStorage.removeItem(getStorageKey(prefix, 'version_remind_at'))
  }
}

export function getPendingVersion(prefix: string | undefined): string | null {
  return localStorage.getItem(getStorageKey(prefix, 'pending_version'))
}

export function setPendingVersion(prefix: string | undefined, buildId: string): void {
  localStorage.setItem(getStorageKey(prefix, 'pending_version'), buildId)
}

export function removePendingVersion(prefix: string | undefined): void {
  localStorage.removeItem(getStorageKey(prefix, 'pending_version'))
}

export function getReloadGuard(prefix: string | undefined): string | null {
  return sessionStorage.getItem(getStorageKey(prefix, 'reload_guard'))
}

export function setReloadGuard(prefix: string | undefined, buildId: string): void {
  sessionStorage.setItem(getStorageKey(prefix, 'reload_guard'), buildId)
}

export function removeReloadGuard(prefix: string | undefined): void {
  sessionStorage.removeItem(getStorageKey(prefix, 'reload_guard'))
}

export function getConfirmedVersion(prefix: string | undefined): string | null {
  return localStorage.getItem(getStorageKey(prefix, 'confirmed_version'))
}

export function setConfirmedVersion(prefix: string | undefined, buildId: string): void {
  localStorage.setItem(getStorageKey(prefix, 'confirmed_version'), buildId)
}

export function removeConfirmedVersion(prefix: string | undefined): void {
  localStorage.removeItem(getStorageKey(prefix, 'confirmed_version'))
}
