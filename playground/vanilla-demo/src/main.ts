import './style.css'
import typescriptLogo from './typescript.svg'
import viteLogo from '/vite.svg'
import { setupCounter } from './counter.ts'
import { mountVersionUpdateUI } from '@cxkit/version-vanilla'
import '@cxkit/version-vanilla/style.css'

declare const __APP_VERSION__: string;
declare const __APP_BUILD_ID__: string;

mountVersionUpdateUI({
  pollInterval: 10000,
  devMock: true,
  debug: true
})

document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
  <div>
    <a href="https://vite.dev" target="_blank">
      <img src="${viteLogo}" class="logo" alt="Vite logo" />
    </a>
    <a href="https://www.typescriptlang.org/" target="_blank">
      <img src="${typescriptLogo}" class="logo vanilla" alt="TypeScript logo" />
    </a>
    <h1>Vite + TypeScript + @cxkit</h1>
    <div class="card">
      <button id="counter" type="button"></button>
    </div>
    
    <div style="margin-top: 2rem; padding: 1rem; border: 1px solid #ccc; border-radius: 8px;">
      <h3>模拟版本更新测试</h3>
      <p>当前页面以 __APP_VERSION__ = ${__APP_VERSION__} 运行，buildId = ${__APP_BUILD_ID__}</p>
      <button onclick="window.location.search = '?__mock_version_update=1'">
        启用 DevMock 并模拟新版本
      </button>
    </div>
  </div>
`

setupCounter(document.querySelector<HTMLButtonElement>('#counter')!)
