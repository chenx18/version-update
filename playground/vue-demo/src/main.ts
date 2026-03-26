import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { initVersionUpdate } from '@cxkit/version-vue'

initVersionUpdate({
  pollInterval: 10000, // 10s for demo
  devMock: true,
  debug: true
})

createApp(App).mount('#app')
