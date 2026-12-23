# Button

[组件手册](../README.md) / [完整清单](../inventory.md) / [本地预览](http://localhost:5173/#components/button)

> 状态：已实现（M1），示例见 Playground Components。
> 实现：`src/components/general/Button/`；样式：`src/styles/components/button.css`；示例：Playground Components。

带文字标签的操作按钮，可提交或重置表单。实色、结构线和金属高光体现操作层级。

- **使用场景**：主/次操作、表单提交、工具栏动作、对话框操作区。
- **不适用**：只有图标的按钮（用 IconButton）；页面导航（用链接或 NavigationMenu）；切换状态（用 Switch / Tabs）。
- **设计依据**：design-system 维度 01/03/09；交互状态基线；`--au-*` 语义 Token。

## 示例

```tsx
<Button onClick={openArchive}>开启档案</Button>
<Button variant="outline" tone="gold" startIcon={<ArchiveGlyph />}>导出</Button>
<Button variant="ghost" size="sm">取消</Button>
<Button loading loadingText="归档中">提交</Button>
<Button fullWidth type="submit">保存卷宗</Button>
```

<details>
<summary>适用边界</summary>

- Button 不内置图标库；图标通过 `startIcon` / `endIcon` 由调用方提供。
- Button 不管理异步请求；`loading` 只表达状态并阻止重复点击。
- Button 不负责跳转；需要链接时使用 `<a>` 或由调用方组合，不提供 `href`。
- 与 IconButton 的区别是可见文本标签；IconButton 是纯图标且必须提供可访问名称。

</details>

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `variant` | `'solid' \| 'outline' \| 'ghost' \| 'link'` | `'solid'` | 视觉强调层级 |
| `tone` | `AccentTone \| 'danger'` | `'neutral'` | 颜色语义；`danger` 使用 `tokens.md` 的 status Token |
| `size` | `Size` | `'md'` | 32 / 40 / 48 高 |
| `disabled` | `boolean` | `false` | 原生 disabled |
| `loading` | `boolean` | `false` | 进行中；阻止激活，保留焦点与 `aria-busy` |
| `loadingText` | `string` | — | 有值时替换可见文本；无值时保留原文并显示 Spinner |
| `startIcon` / `endIcon` | `ReactNode` | — | 图标槽，装饰性 |
| `fullWidth` | `boolean` | `false` | 占满父容器 |
| `type` | `'button' \| 'submit' \| 'reset'` | `'button'` | 防止误提交表单 |

其余原生属性（`onClick`、`form`、`aria-*`、`name`、`value` 等）透传到 `<button>`。

<details>
<summary>展开 TypeScript 定义</summary>

```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { AccentTone, Size } from '../api-conventions';

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'link';
export type ButtonTone = AccentTone | 'danger';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  fullWidth?: boolean;
}
```

</details>

## 事件与状态

- `onClick`：原生事件；在 `disabled` 或 `loading` 时不触发（组件内部守卫）。
- 无自定义事件；不提供 `onLoadingChange`。
- 适用状态：Default、Hover、Focus-visible、Active、Disabled、Loading。
- Loading 与 Disabled 不同：Loading 保持焦点与可发现性，`aria-busy="true"`、`aria-disabled="true"`，不设置原生 `disabled`。
- 快速重复点击：Loading 由调用方控制；组件在 `loading` 为真时忽略点击。

## 视觉

- `solid`：纸墨反差底色、细边与内侧压线，悬停时提亮轮廓并叠加克制暖光。
- `outline`：透明底 + 边框；`ghost`：无边框，hover 显示表面色；`link`：无背景，以下划线/字重表达。
- tone 调整文字、边框与实色按钮的底色，不使用大面积填充渐变；`danger` 使用 `--au-color-status-danger-*`。
- 字号使用 UI 字体；标签字距略增（label 角色），数字/编号用 numeric 由内容决定。
- 尺寸为建议值：sm 32 / md 40 / lg 48；触屏场景通过外层内边距补足命中区。

## 组合与扩展

- 图标与文字自由组合；不提供 `iconOnly` 模式。
- 外观定制通过 `className` / `data-*`；不提供内部 CSS 变量契约。
- 不提供 `asChild`；需要链接外观时用 `<a className="au-button ...">` 不可靠，建议等待官方 `ButtonLink` 或使用容器组合（待确认）。

## 无障碍

- 原生 `<button>`；`type` 默认 `button`，避免在表单中意外提交。
- 纯文本标签即名称；图标必须 `aria-hidden`。
- focus-visible 必须可见；禁用态不得仅靠降低透明度导致不可读。
- Loading 状态通过 `aria-busy` 与可见 Spinner 共同表达；`loadingText` 改变可见文本时不得丢失原按钮含义（调用方负责）。
- 图标与文字之间的间距不通过空格字符实现。

<details>
<summary>边界情况</summary>

- 空 children 且无图标：允许但应配套 `aria-label`；开发环境建议警告。
- 超长文本：不换行挤压布局，默认单行省略并保留 `title` 由调用方提供；`fullWidth` 时允许换行由调用方覆盖。
- `loading` 与 `disabled` 同时为真：以 disabled 为准，不显示 Spinner 动画的交互承诺。
- 快速连点：loading 守卫；非 loading 的原生按钮不自动防抖。
- 图标改变尺寸时不得改变按钮高度。

</details>

<details>
<summary>依赖与实现注意</summary>

- loading 指示器复用 Spinner。
- 依赖内部 `cn`；不依赖 Tooltip / IconButton。
- `danger` 使用 `--au-color-status-danger-*`。
- Spinner 必须 `aria-hidden` 或由 Button 统一声明 `aria-busy`，避免重复播报。
- 不硬编码颜色；hover 光效使用 `--au-glow-gold`，禁止彩色渐变。

</details>
