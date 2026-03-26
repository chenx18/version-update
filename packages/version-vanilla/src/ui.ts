import { createVersionChecker, type CheckerOptions, type VersionChecker } from '@cxkit/version-core'

export interface VanillaUIOptions extends CheckerOptions {
  container?: HTMLElement
  title?: string
  message?: string
  confirmText?: string
  cancelText?: string
}

const DEFAULT_TITLE = '发现新版本'
const DEFAULT_MESSAGE = '系统已有新版本发布，建议立即刷新以获取最新体验。'
const DEFAULT_CONFIRM = '立即更新'
const DEFAULT_CANCEL = '稍后提醒'

/**
 * Mount a version update notification UI using plain DOM APIs.
 * 
 * @param options Configuration for the checker and UI texts
 * @returns The Vanilla UI instance with a destroy method
 */
export function mountVersionUpdateUI(options: VanillaUIOptions = {}): { destroy: () => void; checker: VersionChecker } {
  const container = options.container || document.body
  const checker = createVersionChecker(options)

  let panelEl: HTMLDivElement | null = null

  function createPanel() {
    if (panelEl) return

    panelEl = document.createElement('div')
    panelEl.className = 'cxkit-vanilla-banner'

    const titleEl = document.createElement('h3')
    titleEl.className = 'cxkit-vanilla-title'
    titleEl.textContent = options.title || DEFAULT_TITLE
    
    // We update the title later with version if available

    const msgEl = document.createElement('p')
    msgEl.className = 'cxkit-vanilla-message'
    msgEl.textContent = options.message || DEFAULT_MESSAGE

    const actionsEl = document.createElement('div')
    actionsEl.className = 'cxkit-vanilla-actions'

    const cancelBtn = document.createElement('button')
    cancelBtn.className = 'cxkit-vanilla-btn cxkit-vanilla-btn--secondary'
    cancelBtn.textContent = options.cancelText || DEFAULT_CANCEL
    cancelBtn.onclick = () => {
      checker.defer()
      removePanel()
    }

    const confirmBtn = document.createElement('button')
    confirmBtn.className = 'cxkit-vanilla-btn cxkit-vanilla-btn--primary'
    confirmBtn.textContent = options.confirmText || DEFAULT_CONFIRM
    confirmBtn.onclick = () => {
      removePanel()
      void checker.confirm()
    }

    actionsEl.appendChild(cancelBtn)
    actionsEl.appendChild(confirmBtn)

    panelEl.appendChild(titleEl)
    panelEl.appendChild(msgEl)
    panelEl.appendChild(actionsEl)

    container.appendChild(panelEl)
  }

  function removePanel() {
    if (panelEl && panelEl.parentNode) {
      panelEl.parentNode.removeChild(panelEl)
    }
    panelEl = null
  }

  const unsubscribe = checker.on('state-change', (state) => {
    if (state.hasPendingUpdate) {
      createPanel()
      // update title with version if wanted
      if (panelEl && state.latestVersion) {
        const titleEl = panelEl.querySelector('.cxkit-vanilla-title')
        if (titleEl) {
          titleEl.innerHTML = `${options.title || DEFAULT_TITLE} <span class="cxkit-vanilla-version">v${state.latestVersion}</span>`
        }
      }
    } else {
      removePanel()
    }
  })

  checker.start()

  return {
    destroy: () => {
      unsubscribe()
      checker.destroy()
      removePanel()
    },
    checker
  }
}
