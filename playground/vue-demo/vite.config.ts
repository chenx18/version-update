import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { versionManifest } from '@cxkit/version-vite-plugin'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    versionManifest('1.0.0').plugin
  ],
  define: versionManifest('1.0.0').define
})
