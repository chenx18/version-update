# Vue 3 支持 (`@cxkit/version-vue`)

专门为 Vue 3 开发者提供的极简接入层。利用了 Vue 的 `ref/reactive` 桥接 `@cxkit/version-core` 事件中心，实现开箱即用的更新响应。

## 快速接入组件

官方默认提供了一个样式美观、带一定动画交互的弹窗组件 `<VersionUpdateIndicator>`。

```vue
<!-- App.vue -->
<script setup lang="ts">
import { VersionUpdateIndicator } from '@cxkit/version-vue'
import '@cxkit/version-vue/style.css' // 引入默认样式
</script>

<template>
  <VersionUpdateIndicator 
    title="发现新版本" 
    message="为了保证能够使用最新功能，请刷新当前页面"
    cancelText="稍后再说"
    confirmText="立即体验"
  />
  <router-view />
</template>
```

> **注意**：组件只是 UI。在渲染它之前或同级文件中，你需要初始化监听 `initVersionUpdate(options)`。

```ts
// main.ts (或者根组件中)
import { initVersionUpdate } from '@cxkit/version-vue'

initVersionUpdate({
  pollInterval: 60 * 1000 * 5, // 每 5 分钟轮询一次
  devMock: true // 开启 URL '?__mock_version_update=1' 调试
})
```

## 使用 Composable (Hooks API)

如果你不喜欢默认的 UI 弹窗，想要用自己公司的组件库（如 ElementPlus、AntDesignVue）来开发提示框，你可以只使用内置的状态暴露函数：

```vue
<script setup>
import { useVersionUpdate, confirmVersionUpdate, deferVersionUpdate } from '@cxkit/version-vue'

// 该状态具备 Vue 3 的完全响应式
const state = useVersionUpdate()
</script>

<template>
  <el-dialog v-model="state.hasPendingUpdate" title="版本更新可用">
    <div>更新到了 v{{ state.latestVersion }}</div>
    
    <template #footer>
      <el-button @click="deferVersionUpdate">稍后提醒</el-button>
      <el-button type="primary" @click="confirmVersionUpdate">立即刷新</el-button>
    </template>
  </el-dialog>
</template>
```
