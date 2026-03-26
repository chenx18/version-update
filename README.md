# @cxkit

> 不打断用户的前端版本更新通知库。构建层 + 运行时核心 + 多框架 UI，极简接入。

## 🎯 核心特性

- **架构解耦**：构建时（Vite 插件）与运行时（Core）完全分离，按需引入。
- **无感更新**：支持"稍后提醒"、冷却期，不强制刷新用户正在操作的页面。
- **框架无关**：同时支持 Vue 3、React 和 原生 JavaScript。
- **微前端支持**：内置 Wujie 等沙箱环境支持，自动刷新顶层或子应用。
- **极简接入**：最少只需配置 2 行代码即可拥有完整的更新提示及交互流程。

## 📦 包结构

| 包名 | 说明 |
|------|------|
| `@cxkit/version-core` | 无依赖的运行时核心（轮询、状态、缓存调度） |
| `@cxkit/version-vite-plugin` | Vite 插件（生成 version.json 并注入构建宏） |
| `@cxkit/version-vue` | Vue 3 适配层（含 UI 组件与 Context 桥接） |
| `@cxkit/version-react` | React 适配层（含 UI 组件与 Hooks） |
| `@cxkit/version-vanilla` | 原生 JS 适配层（纯 DOM 实现组件） |

## 🚀 快速接入

### Vue 3 项目

```bash
npm install -D @cxkit/version-vite-plugin
npm install @cxkit/version-vue
```

1. **配置 Vite 插件** (`vite.config.ts`)
```ts
import { defineConfig } from 'vite'
import { versionManifest } from '@cxkit/version-vite-plugin'

export default defineConfig({
  plugins: [
    versionManifest('1.0.0').plugin
  ]
})
```

2. **初始化服务** (`main.ts`)
```ts
import { initVersionUpdate } from '@cxkit/version-vue'
initVersionUpdate()
```

3. **使用组件** (`App.vue`)
```vue
<script setup>
import { VersionUpdateIndicator } from '@cxkit/version-vue'
import '@cxkit/version-vue/style.css'
</script>

<template>
  <VersionUpdateIndicator />
  <router-view />
</template>
```

详细文档及 React/Vanilla 的接入方式，请参见各子包或官方文档。

## 📄 License
MIT License © 2026 chenx18_cn
