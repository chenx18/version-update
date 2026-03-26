import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { versionManifest } from '@cxkit/version-vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    versionManifest('1.0.0').plugin
  ],
  define: versionManifest('1.0.0').define
})
