import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { VersionUpdateBanner } from '@cxkit/version-react'

declare const __APP_VERSION__: string;
declare const __APP_BUILD_ID__: string;

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <VersionUpdateBanner />
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React + @cxkit</h1>
      
      <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '8px' }}>
        <h3>模拟版本更新测试</h3>
        <p>当前页面以 __APP_VERSION__ = {__APP_VERSION__} 运行，buildId = {__APP_BUILD_ID__}</p>
        <button onClick={() => window.location.search = '?__mock_version_update=1'}>
          启用 DevMock 并模拟新版本
        </button>
      </div>

    </>
  )
}

export default App
