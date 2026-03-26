import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initVersionUpdate } from '@cxkit/version-react'

initVersionUpdate({
  pollInterval: 10000,
  devMock: true,
  debug: true
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
