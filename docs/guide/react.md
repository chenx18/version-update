# React 支持 (`@cxkit/version-react`)

对于 React，我们利用了 React 18 官方标准的 `useSyncExternalStore` 进行了事件状态接入。这避免了你在组件生命周期中自己绑定繁杂的 EventEmitter 事件，保证了渲染一致性。

## 快速接入组件

官方默认提供了一个样式美观的无状态弹窗组件 `<VersionUpdateBanner>`。你只需要把它挂载在全局应用的 Layout 层下即可。

```tsx
// App.tsx
import { initVersionUpdate, VersionUpdateBanner } from '@cxkit/version-react'

// 初始化全局单例轮询
initVersionUpdate({
  pollInterval: 60 * 1000 * 5, // 每 5 分钟轮询一次
  devMock: true
})

function App() {
  return (
    <>
      <VersionUpdateBanner 
        title="发现新版本可用"
        confirmText="马上更新"
        cancelText="稍后"
      />
      
      {/* 你的路由页面 */}
    </>
  )
}

export default App
```

## 使用 Hooks API

如果你想使用 Material-UI、AntDesign 等第三方或自制弹窗设计 UI，你可以通过解构内部钩子来实现绝对自由的渲染。

```tsx
import { useVersionUpdate } from '@cxkit/version-react'
import { Modal, Button } from 'antd'

function CustomUpdateModal() {
  const { hasPendingUpdate, latestVersion, confirm, defer } = useVersionUpdate()

  return (
    <Modal
      title="版本更新提示"
      open={hasPendingUpdate}
      footer={[
        <Button key="defer" onClick={() => defer()}>稍后</Button>,
        <Button key="confirm" type="primary" onClick={confirm}>立即更新</Button>
      ]}
      closable={false}
    >
      <p>当前系统发现新版本发布：v{latestVersion}</p>
      <p>点击「立即更新」以获取最新体验。</p>
    </Modal>
  )
}
```
