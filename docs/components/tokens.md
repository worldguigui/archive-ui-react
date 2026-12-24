# 阶段一 Token 增补规范

[组件手册](README.md) · [当前实现](inventory.md) · [待确认项](open-questions.md)

> Q2、Q3 已落地。明暗主题取值见 `src/foundations/theme/default.css`，语义颜色镜像见 `src/foundations/tokens/colors.ts`。

## 1. 分层与命名

沿用现有三层：Primitive（原始值）→ Semantic（用途映射）→ Component（组件引用）。

新增 Token 全部属于 **Semantic 层**，命名沿用 `--au-{类别}-{名称}`：

```text
--au-color-status-{success|warning|danger|info}-{text|bg|border}
--au-color-text-disabled
--au-color-bg-disabled
--au-color-border-disabled
--au-color-focus-ring
--au-focus-ring-width
--au-focus-ring-offset
--au-z-dropdown
--au-z-modal
--au-z-toast
--au-z-tooltip
--au-duration-fast
--au-duration-base
--au-duration-slow
--au-ease-standard
--au-ease-out
```

规则：

- 组件只引用 Semantic 层；不得直接使用 `--au-moss` / `--au-fog-blue` / `--au-wine` 等 Primitive。
- 状态色必须提供 `text` / `bg` / `border` 三件套，避免组件自行拼透明度。
- 每个 Token 必须有明暗主题两套映射。
- 不新增任意状态色 prop；组件只消费固定 tone。

### 排版与控件

- [文字角色](../../src/foundations/tokens/typography.css) 决定标题、标签的字距和行高。
- [主题](../../src/foundations/theme/default.css) 通过 `--au-color-action-bg` 与 `--au-color-action-text` 反转纸墨明度，通过 `--au-color-action-accent`、`--au-color-action-on-accent` 和 `--au-color-action-gold` 定义强调按钮。
- `--au-color-rule` 表示结构线，`--au-color-keyline` 表示次级细线，`--au-color-selected` 表示选中底色，`--au-control-inset` 定义选中下沿的粗细。混色由 CSS 依据主题变量计算。
- [插画与组件的明暗关系](../decisions/008-插画与组件的明暗关系.md) 规定了哑光底、边线和交互的分工。表面用 `--au-color-ground` 与 `--au-surface-light`，外围细线用 `--au-color-contour`，辅助线用 `--au-color-guide`，悬停时使用 `--au-color-hover` 与 `--au-light-edge`。

## 2. 状态色（Q2）

### 2.1 结构

```css
:root {
  --au-color-status-success-text: …;
  --au-color-status-success-bg: …;
  --au-color-status-success-border: …;

  --au-color-status-warning-text: …;
  --au-color-status-warning-bg: …;
  --au-color-status-warning-border: …;

  --au-color-status-danger-text: …;
  --au-color-status-danger-bg: …;
  --au-color-status-danger-border: …;

  --au-color-status-info-text: …;
  --au-color-status-info-bg: …;
  --au-color-status-info-border: …;
}

[data-theme='light'] {
  /* 同名重新映射 */
}
```

### 2.2 原型方案：既有色板派生（M1 已确认）

不新增原始色相，以现有 Primitive 为源，做明暗主题下的文本提亮/压深与低饱和表面。视觉截图为 [status-colors.png](./assets/visual/status-colors.png)，完整对比见 [status-colors.md](./visual-specs/status-colors.md)。

| 状态 | 源色 | 语义依据 | 风险 |
| --- | --- | --- | --- |
| success | `--au-moss` #58604B | 现有唯一的绿色；用于“完成/通过” | 设计规范将 moss 定位为场景色；仅用于小面积状态标记 |
| warning | `--au-antique-gold` #B18A55 | 古金=警示/待处理 | 与 accent gold 可能混淆 |
| danger | `--au-oxide` #A65332 | 设计规范中 error/锈红 | 与 accent primary 同源，需靠上下文区分 |
| info | `--au-fog-blue` #667B89 | 现有唯一的冷色信息色 | 设计规范将 fog-blue 定位为场景色 |

#### 暗色主题取值

| 状态 | text | bg | border |
| --- | --- | --- | --- |
| success | `#C3CBB4` | `#2B3228` | `#7C8A68` |
| warning | `#D8B77F` | `#3A2F22` | `#B18A55` |
| danger | `#E09A7C` | `#3B2621` | `#B25C3E` |
| info | `#AFC2CC` | `#28323A` | `#6F8797` |

#### 亮色主题取值

| 状态 | text | bg | border |
| --- | --- | --- | --- |
| success | `#4E5B42` | `#E8ECDF` | `#7A8767` |
| warning | `#7A5A28` | `#F4EAD8` | `#8A6B3E` |
| danger | `#8C3E26` | `#F4E4DC` | `#B25C3E` |
| info | `#3F5563` | `#E6EDF0` | `#6F8797` |

以上值已确认，在源色基础上针对 4.5:1 文本对比度做了微调；对比度数据见视觉规范。实现时仍使用语义变量，不直接写这些 hex。

### 2.3 备选：新增状态色相

如果上述候选的对比度/语义区分仍不达标，需要新增独立的 success/warning/info 语义色相（仍从现有视觉基因派生，不作为 Primitive 色板扩张）。这属于新的视觉取值，必须由维护者确认后才能写入。

### 2.4 使用边界

- 状态色只用于小面积：徽标、标签、图标、边框、提示条、印章；不得做成大面积背景或彩色渐变。
- 同一视图只允许一个状态主角；错误/警告优先级高于装饰强调。
- success/warning/danger/info 的 API 可用性以本 Token 批准为前提；未批准前组件不得发布对应视觉。
- Tag 的 `tone` 仍表示分类（neutral/accent/gold）；状态请使用 Badge/Alert/Toast/ArchiveStamp。

## 3. 通用交互 Token（Q3）

### 3.1 Disabled

禁用态取值（截图见 `visual-specs/status-colors.md`）：

| 主题 | `--au-color-text-disabled` | `--au-color-bg-disabled` | `--au-color-border-disabled` | text/bg |
| --- | --- | --- | --- | --- |
| 暗 | `#8B8377` | `#211D1A` | `#3A332E` | 4.47 |
| 亮 | `#766A59` | `#EDE6D7` | `#C9BCA6` | 4.25 |

- 不使用单一 opacity 推导；明暗主题分别保存值。
- 禁用文本保持可读，但视觉上低于正常文本。
- 禁用态同时移除 glow、hover、cursor 提示；不得只降低透明度。
- 状态色（danger）在禁用态不使用，避免“禁用但仍像错误”。

### 3.2 Focus

```css
:root {
  --au-color-focus-ring: var(--au-color-border-lit);
  --au-focus-ring-width: 2px;
  --au-focus-ring-offset: 2px;
}
```

- 焦点环颜色复用既有“被光照亮的线条”，不新增色相。
- 推荐组合：`box-shadow: 0 0 0 var(--au-focus-ring-width) var(--au-color-focus-ring)`；可按组件叠加 `--au-glow-gold`，但不得替代可见轮廓。
- 仅 `:focus-visible` 使用；鼠标点击不应出现持久焦点环。
- 焦点环不得被 `overflow: hidden` 裁切；容器需要预留空间或使用 inset 变体（内部实现决定）。
- 浮层内容、菜单项、日期格、树节点都必须有焦点可见性。

### 3.3 Z-index

```css
:root {
  --au-z-dropdown: 1000;
  --au-z-modal: 2000;
  --au-z-toast: 3000;
  --au-z-tooltip: 4000;
}
```

- 组件不使用任意数字；嵌套浮层由 `LayerStack` 在基础层级上递增，不直接写死。
- Toast 高于 Modal，但不得遮挡模态的必要操作；若需要，Toast 在 Modal 内单独渲染。
- Tooltip 最高，保证不被浮层裁切；但 Tooltip 不应出现在 Modal 之外遮挡内容。

### 3.4 Motion

```css
:root {
  --au-duration-fast: 120ms;
  --au-duration-base: 180ms;
  --au-duration-slow: 260ms;
  --au-ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --au-ease-out: cubic-bezier(0, 0, 0.2, 1);
}
```

- `--au-transition-base: 180ms ease` 使用 `var(--au-duration-base) ease`。
- 交互反馈使用 fast；浮层/展开使用 base；大幅过渡使用 slow。
- `prefers-reduced-motion` 时禁止位移/缩放/旋转，保留即时状态变化；不得把加载动画完全移除导致无反馈。
- 不使用弹跳/过冲缓动；保持克制。

## 4. 验收

明暗两套状态色均采用[视觉规范](visual-specs/status-colors.md)中的取值。使用 Playground Components 检查实际的 Badge、Button 与 IconButton。
