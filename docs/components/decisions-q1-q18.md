# 阶段一决策记录（Q1–Q18）

[组件手册](README.md) · [当前实现](inventory.md) · [待确认项](open-questions.md)

> 日期：2026-11-28
> 状态：已接受。以下是当时的决策，M1 已采纳 A1 取值并完成基础组件，最新取值见[状态色](visual-specs/status-colors.md)。本记录覆盖 Q1–Q18 的工程决策；视觉取值仍待确认的部分单独列出。
> 本文件是 API 修订依据，不代表 Token 或组件代码已实现。

## 1. 决策总表

| # | 决策 | 状态 | 主要影响 |
| --- | --- | --- | --- |
| Q1 | 浮层定位采用 `@floating-ui/react`；Portal/Dismiss/Focus/键盘由本项目统一封装 | 已确定 | Tooltip、Popover、DropdownMenu、Select、DatePicker、NavigationMenu |
| Q2 | 新增 success / warning / danger / info 语义状态色 Token（text/bg/border） | 方向确定；具体色值待确认 | Badge、Alert、Toast、Button danger、ArchiveStamp、invalid 态 |
| Q3 | 新增 disabled / focus / z-index / motion Token | 已确定（技术命名与取值见 tokens.md） | 全部交互组件与浮层 |
| Q4 | 删除 `tier`，Panel 使用语义 `variant`；V1 仅 `default` / `editorial` | 已确定；editorial 视觉细节待确认 | Panel、ArchivePanel |
| Q5 | Panel 默认无 hover；仅 `interactive` 时有交互视觉 | 已确定 | Panel |
| Q6 | 新增 `RadioGroup` + `RadioGroupItem`；独立 `Radio` 不再公开 | 已确定 | M2、Table、导出、依赖 |
| Q7 | 新增 `ToastProvider` + `useToast`，支持 success/warning/error/info 便捷方法 | 已确定 | M3、导出、无障碍 |
| Q8 | `ArchiveLabel` 并入 `Tag variant="archive"`，不再独立公开 | 已确定 | Tag、M4、组件清单 |
| Q9 | ImageLayer 内部化；PaperSheet 内部化；FilmFrame 作为公开候选（视觉待确认） | 部分确定 | M4、ArchiveCover、导出 |
| Q10 | ArchiveMetadata 保留独立公开语义组件，可内部复用 Descriptions | 已确定 | M4、Descriptions |
| Q11 | FormField 采用复合组件 `FormField.Label/Control/Description/Error` | 已确定 | M2 全部表单 |
| Q12 | 原生事件与值型回调双轨制 | 已确定 | 全部交互组件 |
| Q13 | 内部统一图标集；不公开 Icon 组件；输入类使用 `prefix/suffix` | 已确定 | IconButton、Input、NumberInput、Dialog 等 |
| Q14 | 材质强度只用于 Card/Panel 等表面组件，Button/Input 不提供 | 已确定 | Panel、Card、Archive 表面 |
| Q15 | `cn` 不公开；Primitive TS Token 不公开，语义排版/间距 Token 作为工具镜像保留 | 已确定 | `src/index.ts` 导出策略 |
| Q16 | 按功能域组织组件；新增 `foundations/` 承载 Token/主题/图标/工具 | 已确定 | 仓库结构、导出 |
| Q17 | 统一使用 `SurfaceMaterial`，不保留 `PanelMaterial` 兼容层 | 已确定 | Panel、Surface、类型导出 |
| Q18 | 状态统一使用 `tone`；组件按职责支持子集；tone 必须依赖已批准的语义 Token | 已确定 | Badge/Tag/Alert/Toast/Button/ArchiveStamp 等 |

## 2. 关键实现结论

### Q1 浮层

- `@floating-ui/react` 只负责定位与相关基础能力；不引入其视觉组件或样式体系。
- 本项目保留：Portal、DismissableLayer、FocusScope、LayerStack、Presence、RovingFocus、Typeahead。
- M1 的 Tooltip 可以使用 Floating UI 定位 + 最小 Portal/Dismiss；完整浮层基础设施在 M3 前完善。
- Floating UI 的版本、license 与 peer 兼容性在引入时单独验证；本次不修改 `package.json`。

### Q2 状态色

- Token 名称：
  `--au-color-status-{success|warning|danger|info}-{text|bg|border}`。
- 取值必须来自既有视觉基线；当前无法完全确定的色值见 `tokens.md` 的方案 A/B，等待确认。
- 在状态色值批准前，**不得发布**带 success/warning/danger/info 的视觉实现；API 类型可以先行设计，但必须标记为未可用。

### Q3 通用 Token

- disabled：`--au-color-text-disabled`、`--au-color-bg-disabled`、`--au-color-border-disabled`。
- focus：`--au-color-focus-ring`、`--au-focus-ring-width`、`--au-focus-ring-offset`。
- z-index：`--au-z-dropdown`、`--au-z-modal`、`--au-z-toast`、`--au-z-tooltip`。
- motion：`--au-duration-fast/base/slow`、`--au-ease-standard/out`。
- 具体取值见 `tokens.md`；均为文档规范，尚未写入 CSS。

### Q4 / Q5 Panel

- 删除 `tier`；Panel 增加 `variant?: 'default' | 'editorial'`。
- `editorial` 的视觉差异（标题字号、留白、头部线条强度）需视觉确认；不能仅靠材质或 padding 表达。
- `interactive` 默认 `false`；只有 Panel 有明确交互职责时才开启，且仍需调用方提供可访问语义。
- 普通 Panel 不允许 hover 发光/可点击暗示。

### Q6 RadioGroup

- 公开：`RadioGroup`、`RadioGroupItem`。
- 不再公开独立 `Radio`；`RadioGroupItem` 脱离 Group 时开发环境警告。
- 不新增 Legend 子组件；`RadioGroup` 提供 `legend?: ReactNode`，或由 FormField 关联组标签。
- Table 单选使用 `RadioGroup` + `RadioGroupItem`。

### Q7 Toast

- 公开 `ToastProvider` 与 `useToast`。
- API：
  ```ts
  toast.success(message, options?)
  toast.warning(message, options?)
  toast.error(message, options?)
  toast.info(message, options?)
  toast.show({ title, tone, ...options })
  toast.dismiss(id)
  toast.clear()
  ```
- 每个 Provider 独立队列；不跨 Provider、不跨路由持久化。
- 必须支持自动关闭、手动关闭、队列、live region。

### Q8 Tag

- `Tag` 增加 `variant="archive"`；ArchiveLabel 不再独立公开。
- ArchiveLabel 的文档保留为“已合并”记录，不进入公开导出。
- Archive 分类/编号使用 `Tag variant="archive"`；编号可用 children 内的 numeric 文本表达。

### Q9 Archive 视觉能力

- `ImageLayer`：内部实现，不公开。
- `PaperSheet`：内部实现，不公开；对外使用 `Panel/Card material="paper"` + 未来装饰预设。
- `FilmFrame`：**公开候选**，因为它承载任意 children 并有独立画框布局（orientation/inset/frameNo）；最终视觉形态待确认。
- ArchiveCover 的 `frame="film"` 可内部复用 FilmFrame，但不因此改变其公开状态。

### Q10 ArchiveMetadata

- 保留独立公开组件与数据契约。
- 内部可复用 Descriptions 布局，但必须提供档案字段的视觉/结构语义；不能只是颜色不同的 Descriptions。

### Q11 FormField

- 使用 `FormField.Label` / `FormField.Control` / `FormField.Description` / `FormField.Error` 点号复合形式。
- `FormField` 生成并共享 IDs；`Control` 通过内部 Slot 注入 `id`、`aria-labelledby`、`aria-describedby`、`aria-invalid`、`required`。
- 错误状态：显式 `invalid` 优先；未提供时，如果存在非空的 `FormField.Error` 子元素，则推断为 invalid（直接子元素规则）。
- 不为所有表单控件引入额外上下文依赖；Slot 仅注入标准 props。

### Q12 事件

- 原生 DOM 事件：`onClick`、`onFocus`、`onBlur` 等保持 React 原生签名。
- 原生表单控件：`onChange(event)` 保留。
- 自定义值型组件：`onValueChange(value)`，不伪造 Event。
- 受控/非受控规则不变。

### Q13 图标

- 内部图标集统一尺寸、currentColor、描边与对齐；不公开 Icon 组件。
- 插槽：
  - Button：`startIcon` / `endIcon`。
  - IconButton：children。
  - Input / NumberInput：`prefix` / `suffix`。
  - Tag / Alert：`icon`。
- 图标默认 `aria-hidden="true"`；语义由文本或 `aria-label` 提供。

### Q14 材质

- `textureIntensity` / `lightingIntensity` 仅出现在 Panel、Card、ArchivePanel、ArchiveCard 等表面组件。
- Button、Input、Select、Table 等不提供材质强度参数。
- 不新增任意材质/图源/混合模式参数；只使用既有预设与强度。

### Q15 公共导出

- `cn` 移出公共 API。
- `primitives` 与 `ColorPrimitives` 移出公共 API。
- 保留 `semanticDark`、`semanticLight`、`typography`、`spacing` 及其类型，作为工具/主题脚本的只读镜像；CSS Variables 仍是唯一权威来源。
- 组件源码不得通过公共入口导入自身类型，使用内部共享类型模块。

### Q16 目录

目标结构（后续实现时迁移；本阶段不移动文件）：

```text
src/
├── foundations/
│   ├── tokens/        # Primitive/Semantic CSS Token + TS 镜像
│   ├── theme/         # data-theme 语义映射
│   ├── icons/         # 内部图标
│   ├── utilities/     # cn、hooks、ref、date、slot
│   └── interaction/   # overlay/focus/dismiss/layer/menu/roving/typeahead
├── components/
│   ├── general/
│   ├── form/
│   ├── feedback/
│   ├── navigation/
│   ├── data-display/
│   └── archive/
├── styles/            # base、materials、components CSS
├── assets/            # 运行时美术资源
└── index.ts
```

- `foundations/interaction` 是内部子域，不公开。
- 组件 CSS 继续放在 `src/styles/components/`，不分散到组件目录。
- Panel 放入 `components/data-display/Panel`。
- 不新增子路径导出。

### Q17 SurfaceMaterial

- 统一类型：`SurfaceMaterial = 'plain' | 'paper' | 'film'`。
- 删除 `PanelMaterial`；不保留别名。
- Panel/Card/Archive 表面均使用该类型。

### Q18 tone

- 状态色属性统一为 `tone`；取值按组件职责裁剪。
- 可用状态 tone 的组件：Badge、Alert、Toast、Button danger、IconButton danger、AlertDialog、ArchiveStamp。
- Tag 保持分类 tone（neutral/accent/gold）；archive variant 仍是分类，不是状态。
- Timeline/Steps 使用结构性 `status`（complete/current/error/pending），不使用 `tone` 作为唯一状态轴；它们的颜色由状态 Token 派生。
- 任何组件不得声明尚未有 Token 支撑的 tone。

## 3. 仍需确认的审美问题

见 `open-questions.md` 的“审美待确认”部分，当前至少包括：

1. 状态色的具体取值（方案 A/B 及明暗主题对比度）。
2. Panel `editorial` variant 的具体视觉定义。
3. FilmFrame 的最终视觉形态与是否正式公开。
4. disabled 文本/背景/边框的对比度与透明度。
5. Tag `archive` variant 的最终视觉（细线/等宽/编号呈现）。

## 4. 视觉方向输入（2026-11-29）

以下不是新 API 决策，而是本轮四项视觉评审的输入与原型状态：

- 状态色：success=Moss、warning=Antique Gold、danger=Oxide、info=Fog Blue；候选值、明暗对比与 Badge/Alert/Toast 截图见 `visual-specs/status-colors.md`，待批准。
- Panel Editorial：保留 `variant`，使用出版物式眉题/主标题/元信息/细线/留白；原型见 `visual-specs/panel-editorial.md`，待批准。
- Image Treatment：Archival 与 Film 使用不同成像逻辑；原型见 `visual-specs/image-treatment.md`，待批准。
- FilmFrame：公开候选；齿孔、内缩、帧号与尺寸降级原型见 `visual-specs/film-frame.md`，待批准。

## 5. 仍需解决的技术问题

1. Floating UI 的具体版本、tree-shaking 与 React 18 兼容性验证。
2. FormField 的“Error 子元素推断 invalid”在直接子元素规则下的实现与测试。
3. Toast 队列的计时暂停/恢复、同 id 更新与 Provider 卸载清理。
4. 泛型 Table 的 `forwardRef` 类型实现。
5. Token 落地顺序：先加 CSS 变量与 TS 镜像，再实现组件状态。
