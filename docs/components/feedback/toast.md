# Toast

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：M3 已实现。[查看示例](http://localhost:5173/#components/toast) Q7 已确认：新增 `ToastProvider` + `useToast`。
> M3 反馈与浮层。Toast 展示项自身不作为独立公开组件。

在不打断当前操作的情况下，短暂提示操作结果或状态。它解决的是“操作成功/失败需要反馈，但不值得对话框”的问题。

- **使用场景**：保存成功、后台任务完成、可撤销操作、非阻塞错误。
- **不适用**：必须确认的决策（用 AlertDialog）；需要持续展示的页面级警告（用 Alert）；表单字段错误（用 FormField）；不可错过的关键错误（需持久 Alert/页面提示）。
- **区别**：Toast 是瞬时、叠加、可自动消失的；Alert 是内联持久的；Dialog 是模态的。

## 用法

```tsx
const toast = useToast();

toast.success('档案已归档');
toast.show({
  title: '归档失败',
  description: '网络连接中断，请稍后重试。',
  tone: 'danger',
  duration: 0,
});
toast.show({
  title: '已移入回收站',
  action: { label: '撤销', onClick: undo },
});
```

<details>
<summary>适用边界</summary>

- 不提供全局单例；必须由 `ToastProvider` 作用域管理。
- 每个 Provider 管理自己的队列；不跨 Provider 共享，不做跨路由持久化。
- 不内置撤销业务；`action` 只提供按钮，调用方实现撤销。
- 不阻塞交互、不抢焦点。
- 不做通知中心/历史记录；Toast 消失即丢失。
- 状态色依赖 `tokens.md` 的 status Token；Toast 与 Alert 共用明暗主题状态色。

</details>

## API

```ts
import type { ReactNode } from 'react';
import type { FeedbackTone } from '../api-conventions';

export interface ToastOptions {
  id?: string;
  description?: ReactNode;
  duration?: number;            // 默认 provider duration；0 = 持久
  dismissible?: boolean;        // 默认 true
  action?: { label: ReactNode; onClick: () => void };
  onClose?: () => void;
}

export interface ToastShowOptions extends ToastOptions {
  title: ReactNode;
  tone?: FeedbackTone;          // 默认 neutral；success/warning/danger/info 依赖 status Token
}

export interface ToastProviderProps {
  children: ReactNode;
  placement?: 'top-left' | 'top-right' | 'top-center'
    | 'bottom-left' | 'bottom-right' | 'bottom-center';
  max?: number;                 // 默认 5
  duration?: number;            // 默认 5000ms
  pauseOnHover?: boolean;       // 默认 true
  portalContainer?: HTMLElement | null;
}

export interface ToastApi {
  /** 通用入口，默认 neutral。 */
  show(options: ToastShowOptions): string;

  /** 以下方法以 message 为 title，tone 固定。 */
  success(message: ReactNode, options?: ToastOptions): string;
  warning(message: ReactNode, options?: ToastOptions): string;
  error(message: ReactNode, options?: ToastOptions): string;
  info(message: ReactNode, options?: ToastOptions): string;

  dismiss(id: string): void;
  clear(): void;
}

export function useToast(): ToastApi;
```

使用：

```tsx
<ToastProvider>
  <App />
</ToastProvider>
```

```tsx
const toast = useToast();

toast.success('保存成功');
toast.error('保存失败');
toast.warning('档案即将过期', { duration: 8000 });
toast.info('正在后台同步');
```

- `show` 返回稳定 id；相同 id 再次 show 更新原 Toast 并重置计时。
- `dismiss` 立即移除并触发 `onClose`；`clear` 移除全部。
- Provider 外部调用 `useToast`：开发环境报错，生产环境抛错（统一行为）。
- `error` 使用 `tone="danger"`；方法名保留用户语义 `error`，不暴露 `danger` 作为方法名。

## 行为与状态

- 自动消失：默认 5000ms；`duration=0` 持久；鼠标悬停/焦点在 Toast 内时暂停计时（`pauseOnHover`）。
- 手动关闭：`dismissible` 时提供关闭按钮。
- 队列：超过 `max` 时移除最旧的非持久 Toast；持久 Toast 不自动移除。
- 状态：Entering、Visible、Paused、Leaving、Removed。
- 同 id 更新：更新内容并重置计时，不新增第二条。
- 快速连续调用：队列/堆叠受 `max` 限制；不抖动。
- 异步：不等待 Promise；调用方在操作结果后调用。
- Provider 卸载：清理计时器与 DOM，不调用已卸载组件。

## 视觉

- 小尺寸 plain 表面、hairline 边框、`--au-shadow-deep`；宽度建议 320px。
- tone 通过状态标记/图标与文本共同表达，不能只靠颜色；使用 `--au-color-status-*`。
- 状态色原型见 [status-colors.md](../visual-specs/status-colors.md) 与 [截图](../assets/visual/status-colors.png)；取值已确认。
- 标题使用 UI 字体加粗；描述使用 secondary；action 为文字按钮或小 Button。
- 关闭按钮为 IconButton ghost；不占用标题空间。
- 进入/退出使用 `--au-duration-base`；尊重 reduced motion。
- 多个 Toast 堆叠间距一致；固定角落，不遮挡关键操作。
- 持久错误应同时在页面内保留可追溯信息；Toast 不是唯一错误说明。

## 组合与扩展

- 可撤销：`action={{ label: '撤销', onClick: undo }}`；可延长 duration。
- 错误：使用 `toast.error(...)`，仍建议页面内保留可追溯错误。
- 不使用 Toast 承载唯一必要信息。
- 不提供 `Toast` 展示组件给调用方；如确需自定义渲染，需另立 render API（当前不做）。
- 多个 Provider 时各自独立；调用方需避免重复通知。

## 无障碍

- Provider 渲染固定 live region；普通消息 `role="status"` / `aria-live="polite"`；危险消息可用 `role="alert"` / `assertive`（需避免同一条消息双重播报）。
- 每个 Toast 的标题是主要播报内容；描述可一并播报。
- 不抢焦点；操作按钮可通过键盘到达，但不自动聚焦。
- 关闭按钮有名称（“关闭通知”）；action 有清晰动作文本。
- 键盘用户不应因自动消失而无法操作：焦点进入时暂停计时。
- reduced motion：关闭位移动画；自动消失时间不缩短。
- live region 与 Toast 项分离；不要让每次 Toast 卸载都移除整个 region。

<details>
<summary>边界情况</summary>

- Provider 缺失：开发环境报错；不静默丢弃。
- id 重复：更新已有 Toast，重置计时；不堆叠两个同 id。
- duration 为负：按 0（持久）并警告。
- 标题为空：开发环境警告；Toast 不应无内容。
- 多条同时展示：max 限制；不覆盖关闭按钮。
- 页面失焦/后台标签：计时暂停或继续需统一；建议继续，但恢复时重新计算剩余时间。
- Provider 卸载：清理所有计时器，不调用已卸载组件。
- SSR：首次渲染不挂载 Portal/live region；水合后挂载。
- 多个 Provider：各自独立队列；不共享全局。
- 状态色未批准：不得发布 success/warning/error/info 的最终视觉；可先用 neutral 结构验证行为。

</details>

<details>
<summary>依赖与实现注意</summary>

- 依赖 OverlayPortal、LayerStack、IconButton、内部图标、Presence。
- live region 与 Toast 项分离；Provider 负责队列与计时，展示项内部化。
- 计时器使用可暂停的剩余时间，不使用简单 setTimeout 后无法恢复。
- 不把队列放进模块级全局变量；使用 Provider context。
- 状态色、z-index、motion 使用 `tokens.md` 的 Token；未落地前不得硬编码分散数值。

</details>
