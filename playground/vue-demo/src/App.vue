<script setup lang="ts">
import HelloWorld from './components/HelloWorld.vue'
import { VersionUpdateIndicator } from '@cxkit/version-vue'
import '@cxkit/version-vue/style.css'
</script>

<template>
  <VersionUpdateIndicator />
  <div>
    <a href="https://vite.dev" target="_blank">
      <img src="/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>
  </div>
  <HelloWorld msg="Vite + Vue + @cxkit" />
  <div style="margin-top: 2rem; padding: 1rem; border: 1px solid #ccc; border-radius: 8px;">
    <h3>模拟版本更新测试</h3>
    <p>当前页面以 __APP_VERSION__ = {{ __APP_VERSION__ }} 运行，buildId = {{ __APP_BUILD_ID__ }}</p>
    <button @click="() => window.location.search = '?__mock_version_update=1'">
      启用 DevMock 并模拟新版本
    </button>
  </div>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
