# Core 核心库 (`@cxkit/version-core`)

所有适配器底层的核心逻辑都在此包中处理，没有任何框架依赖。你完全可以直接使用 `@cxkit/version-core` 编写适合你们公司内部定制框架的提示逻辑。

## 核心接口 `CheckerOptions`

使用 `createVersionChecker(options)` 初始化监听时，可接收的配置对象：

```ts
export interface CheckerOptions {
  /** 
   * 轮询检查的时间间隔，单位：毫秒
   * @default 300000 (5分钟) 
   */
  pollInterval?: number

  /**
   * 稍后提醒的延迟时间，单位：毫秒
   * @default 3600000 (1小时)
   */
  remindDelay?: number

  /** 
   * 指定 version.json 所在的外部基地址。
   * 用来解决在子路由下获取不到网站根目录资源的问题。
   */
  baseUrl?: string

  /**
   * 是否开启开发环境的 Mock 模式（拦截 ?__mock_version_update=1 参数）
   * @default false
   */
  devMock?: boolean

  /**
   * 刷新页面的策略
   * @default 'auto'
   */
  refreshStrategy?: RefreshStrategy

  /**
   * 获取 version.json 详细地址的自定义推导函数
   */
  versionUrl?: (env: VersionRuntimeEnv) => string
}
```

## 核心事件订阅

`VersionChecker` 是一个典型的事件总线。它包含状态机和轮询定时器。

```ts
const checker = createVersionChecker({ pollInterval: 60000 });

// 数据发生任何变化时（有新版本、初始化成功等），都会派发 state-change
checker.on('state-change', (state) => {
  console.log("当前检查状态: ", state.checking);
  console.log("是否有新版: ", state.hasPendingUpdate);
  console.log("最新版本号: ", state.latestVersion);
});

// 当明确发现了新版本时触发
checker.on('update-detected', (manifest) => {
  console.log('检测到新发版:', manifest.buildId, manifest.version);
});

checker.start();
```

## 方法调用

你可以控制它的流程：
- `checker.check()`: 立即强制执行一次 fetch 检查动作。
- `checker.confirm()`: 接受更新，通常这意味着它将重写 storage 状态并触发 `location.reload()` 策略。
- `checker.defer(delay?)`: 稍后提醒。通过设置缓存标记，在指定的 `remindDelay` 时间内，`hasPendingUpdate` 都会被计算为 false，以确保弹窗不会烦扰用户。
- `checker.destroy()`: 卸载相关的轮询器与事件绑定。
