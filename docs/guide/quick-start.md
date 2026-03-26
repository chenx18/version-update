# 快速开始

`@cxkit` 将检查逻辑（运行时）和构建元数据注入（构建时）完全分离开来，使得其拥有了对任何前端框架和构建工具最大的兼容性。

## 1. 安装构建层插件 (Vite)

首先，无论是 React、Vue 还是 Vanilla 环境，你都需要在 Vite 中配置元数据注入。这会在你每次执行 `vite build` 时生成一个 `version.json`，并把环境变量注入进去。

::: code-group
```bash [npm]
npm install -D @cxkit/version-vite-plugin
```
```bash [pnpm]
pnpm add -D @cxkit/version-vite-plugin
```
```bash [yarn]
yarn add -D @cxkit/version-vite-plugin
```
:::

在你的 `vite.config.ts` 中引入并使用插件：

```ts
import { defineConfig } from 'vite'
import { versionManifest } from '@cxkit/version-vite-plugin'
import packageJson from './package.json'

export default defineConfig({
  plugins: [
    // 传入版本号即可工作（推荐直接传 package.json 的 version）
    versionManifest(packageJson.version).plugin
  ],
  // 注入运行时所需的宏 __APP_VERSION__ 等
  define: versionManifest(packageJson.version).define
})
```

## 2. 安装运行时环境

你的项目用什么写的，就安装哪一个：

::: code-group
```bash [Vue 3]
npm install @cxkit/version-vue
```
```bash [React]
npm install @cxkit/version-react
```
```bash [原生 JS]
npm install @cxkit/version-vanilla
```
:::

## 3. 下一步

请根据你当前的技术栈，查阅对应的适配器文档：
- [Vue 3 接入指南](./vue)
- [React 接入指南](./react)
- [Vanilla JS 接入指南](./vanilla)
- 如果你需要底层高度定制化的功能，请参考 [Core 核心库](./core) API。
