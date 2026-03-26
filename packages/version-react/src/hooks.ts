import { createVersionChecker, type CheckerOptions, type CheckerState, type VersionChecker } from '@cxkit/version-core'
import { useState, useEffect, useCallback, useSyncExternalStore } from 'react'

let sharedChecker: VersionChecker | null = null

export function initVersionUpdate(options: CheckerOptions = {}): void {
  if (sharedChecker) return
  sharedChecker = createVersionChecker(options)
  sharedChecker.start()
}

export function destroyVersionUpdate(): void {
  if (sharedChecker) {
    sharedChecker.destroy()
    sharedChecker = null
  }
}

export function getSharedChecker(): VersionChecker | null {
  return sharedChecker
}

const emptyState: CheckerState = {
  initialized: false,
  checking: false,
  hasPendingUpdate: false,
  latestBuildId: '',
  latestVersion: '',
  latestBuildTime: '',
  remindAt: 0
}

export function useVersionUpdate() {
  const [checker, setChecker] = useState<VersionChecker | null>(sharedChecker)

  // Ensure we pick up the checker if it was initialized after mount
  useEffect(() => {
    if (!checker && sharedChecker) {
      setChecker(sharedChecker)
    }
  }, [checker])

  const subscribe = useCallback((onStoreChange: () => void) => {
    if (!checker) return () => {}
    return checker.on('state-change', onStoreChange)
  }, [checker])

  const getSnapshot = useCallback(() => {
    if (!checker) return emptyState
    return checker.getState()
  }, [checker])

  // useSyncExternalStore is perfect for subscribing to our EventEmitter state
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)

  const confirm = useCallback(() => {
    void checker?.confirm()
  }, [checker])

  const defer = useCallback((duration?: number) => {
    checker?.defer(duration)
  }, [checker])

  const check = useCallback(() => {
    void checker?.check()
  }, [checker])

  return {
    ...state,
    confirm,
    defer,
    check,
    isInitialized: !!checker
  }
}
