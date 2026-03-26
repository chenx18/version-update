import type { RefreshContext, RefreshStrategy } from './types'
import { isDevMockEnabled } from './fetcher'

const APP_VERSION_QUERY_KEY = '__app_v'

function isEmbedded(): boolean {
  return Boolean((window as any).$wujie)
}

export function resolveRefreshStrategy(strategy: RefreshStrategy, embedded: boolean): Exclude<RefreshStrategy, 'auto'> {
  if (strategy === 'auto') {
    return embedded ? 'top' : 'self'
  }
  return strategy
}

function reloadSelf(buildId: string): void {
  const currentUrl = new URL(window.location.href)
  const currentVersion = currentUrl.searchParams.get(APP_VERSION_QUERY_KEY)

  if (currentVersion !== buildId) {
    currentUrl.searchParams.set(APP_VERSION_QUERY_KEY, buildId)
    window.location.replace(currentUrl.toString())
    return
  }

  window.location.reload()
}

function reloadTopWindow(): void {
  try {
    if (window.top && window.top !== window) {
      window.top.location.reload()
      return
    }
  } catch (error) {
    console.warn('[cxkit] Top window reload failed, falling back to current window', error)
  }

  window.location.reload()
}

export function buildRefreshContext(
  buildId: string,
  version: string,
  buildTime: string | undefined,
  strategy: RefreshStrategy
): RefreshContext {
  const embedded = isEmbedded()
  return {
    version,
    buildId,
    buildTime,
    isEmbedded: embedded,
    strategy: resolveRefreshStrategy(strategy, embedded)
  }
}

export function executeRefresh(
  context: RefreshContext,
  devMock: boolean,
  debugLog: (message: string, payload?: unknown) => void
): void {
  if (devMock && isDevMockEnabled()) {
    debugLog('Dev mock mode: intercepted real refresh', { buildId: context.buildId })
    return
  }

  if (context.strategy === 'custom') {
    console.warn('[cxkit] refreshStrategy is "custom" but no before-refresh handler prevented default. Falling back to auto.')
    if (context.isEmbedded) {
      reloadTopWindow()
    } else {
      reloadSelf(context.buildId)
    }
    return
  }

  if (context.strategy === 'top') {
    reloadTopWindow()
    return
  }

  reloadSelf(context.buildId)
}
