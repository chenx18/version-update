# 原生 JS 支持 (`@cxkit/version-vanilla`)

如果是用老款构建工具（甚至 Gulp）和一些传统的非主流框架（如 jq 面条代码引擎）构建的页面，或是简单的原生 HTML 项目，甚至某些特殊的微前端架构等，原生 `@cxkit/version-vanilla` 非常适合你。它直接操作原生 DOM 处理更新悬浮窗。

## 使用方法

在你的入口配置你的选项信息。

```ts
import { mountVersionUpdateUI } from '@cxkit/version-vanilla'
import '@cxkit/version-vanilla/style.css' // （如需自定义 UI 可以不引入）

mountVersionUpdateUI({
  // options 同 core 的选项参数一致，还包含如下定制
  title: '发现新版本',
  message: '我们已向生产服务器发布新的内容代码，由于浏览器存在缓存机制，建议点击立即更新。',
  confirmText: '刷新内容',
  cancelText: '取消',
  pollInterval: 1000 * 60 * 60, // 仅1小时查一次
  devMock: true
})
```

`mountVersionUpdateUI()` 内部会自动生成基于原生 DOM 元素插入至 `document.body` 的卡片，其包含动画及基本 CSS。卡片会自动被绑定和隐藏状态逻辑。

如果你只需要挂载状态不在视图上输出样式信息：

```ts
import { createVersionChecker } from '@cxkit/version-core'

const checker = createVersionChecker({ pollInterval: 60000 });
checker.on('update-detected', (manifest) => {
  if (confirm("系统有新版本发布，是否要更新体验？")) {
    window.location.reload();
  } else {
    checker.defer(); // 稍后再提醒
  }
});

checker.start();
```
