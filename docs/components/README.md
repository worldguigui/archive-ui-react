# 组件手册

[1.1.0 交互更新与布局示例](usage-1.1.md)

[进阶组件与组合示例](advanced.md)

[文档导航](../README.md) · [本地预览](../playground.md) · [完整清单与职责](inventory.md) · [公共 API 约定](api-conventions.md)

## 现在可用

[可折叠侧栏与多级导航](navigation/side-menu.md) · [动态标签页](navigation/tabs.md)

[新增 27 个通用组件与旧版迁移说明](common.md) · [工作台](http://localhost:5173/#components/container)

从 `archive-ui-react` 引入组件和类型，另引入一次 `archive-ui-react/style.css`。本地运行 `pnpm dev` 后可以直接打开下表中的预览链接。

| 组件与参数 | 适用场景 | 运行示例 |
| --- | --- | --- |
| [Button](general/button.md) | 有可见文本的操作/提交按钮 | [预览](http://localhost:5173/#components/button) |
| [IconButton](general/icon-button.md) | 纯图标操作，必须有可访问名称 | [预览](http://localhost:5173/#components/icon-button) |
| [Typography](general/typography.md) | 四角色字体与有限排版变体 | [预览](http://localhost:5173/#components/typography) |
| [Badge](general/badge.md) | 计数/圆点状态标记 | [预览](http://localhost:5173/#components/badge) |
| [Tag](general/tag.md) | 分类与筛选标签；含 `archive` 变体 | [预览](http://localhost:5173/#components/tag) |
| [Divider](general/divider.md) | 结构线/装饰线分隔 | [预览](http://localhost:5173/#components/divider) |
| [Spinner](general/spinner.md) | 不确定进度指示 | [预览](http://localhost:5173/#components/spinner) |
| [Skeleton](general/skeleton.md) | 加载占位骨架 | [预览](http://localhost:5173/#components/skeleton) |
| [Avatar](general/avatar.md) | 图片/首字母/错误回退的身份头像 | [预览](http://localhost:5173/#components/avatar) |
| [Tooltip](general/tooltip.md) | hover/focus 的补充文本浮层 | [预览](http://localhost:5173/#components/tooltip) |
| [Panel](data-display/panel.md) | 普通面板与出版物式面板 | [预览](http://localhost:5173/#components/panel) |

## M2 表单

[打开观测记录](http://localhost:5173/#components/form-field) · [Input](form/input.md) · [Textarea](form/textarea.md) · [Checkbox](form/checkbox.md) · [RadioGroup](form/radio.md) · [RadioGroupItem](form/radio.md) · [Switch](form/switch.md) · [Select](form/select.md) · [NumberInput](form/number-input.md) · [Slider](form/slider.md) · [DatePicker](form/date-picker.md) · [FormField](form/form-field.md)

## 反馈、导航与数据展示

[打开浮层演示](http://localhost:5173/#components/popover) · [Popover](feedback/popover.md) · [Dialog](feedback/dialog.md) · [AlertDialog](feedback/alert-dialog.md)

[录音目录](http://localhost:5173/#components/table) · [图像样张](http://localhost:5173/#components/card) · [沿岸观测档案](http://localhost:5173/#components/archive-header)

| 阶段 | 组件与参数 |
| --- | --- |
| M3 反馈与浮层 | [DropdownMenu](feedback/dropdown-menu.md) · [ContextMenu](feedback/context-menu.md) · [Toast](feedback/toast.md) · [Alert](feedback/alert.md) · [Progress](feedback/progress.md) · [Accordion](feedback/accordion.md) |
| M3 导航 | [Tabs](navigation/tabs.md) · [Breadcrumb](navigation/breadcrumb.md) · [Pagination](navigation/pagination.md) · [Menu](navigation/menu.md) · [NavigationMenu](navigation/navigation-menu.md) · [Steps](navigation/steps.md) |
| M3 数据展示 | [Card](data-display/card.md) · [Panel](data-display/panel.md) · [List](data-display/list.md) · [Table](data-display/table.md) · [Timeline](data-display/timeline.md) · [Empty](data-display/empty.md) · [Descriptions](data-display/descriptions.md) · [Image](data-display/image.md) · [Statistic](data-display/statistic.md) · [Tree](data-display/tree.md) |
| 装饰与目录 | [Cover](archive/archive-cover.md) · [Stamp](archive/archive-stamp.md) · [TableOfContents](archive/archive-index.md) · [FilmFrame](archive/film-frame.md) |
| 页面组合示例（包内不导出） | [卡片](archive/archive-card.md) · [卷宗](archive/archive-panel.md) · [题头](archive/archive-header.md) · [字段](archive/archive-metadata.md) |
| 合并或内部 | [ArchiveLabel](archive/archive-label.md) 并入 Tag，另有 [ImageLayer](archive/image-layer.md) 和 [PaperSheet](archive/paper-sheet.md) |

## 组件系统

[表单](systems/form-system.md) · [浮层](systems/overlay-system.md) · [导航](systems/navigation-system.md) · [数据展示](systems/data-display-system.md) · [表面与材质](systems/surface-system.md) · [档案](systems/archive-system.md)

开发前先读[工程决策](decisions-q1-q18.md)、[语义 Token](tokens.md) 和 [API 约定](api-conventions.md)。排期见[实施计划](implementation-plan.md)，视觉取值见[评审原型](visual-specs/README.md)和[待确认项](open-questions.md)。

<details>
<summary>工程索引与文档职责</summary>

| 文档 | 作用 |
| --- | --- |
| [decisions-q1-q18.md](./decisions-q1-q18.md) | **先读**。Q1–Q18 已确认决策与剩余待确认项 |
| [tokens.md](./tokens.md) | Q2/Q3 的 Token 增补规范、状态色取值与视觉待确认项 |
| [visual-specs/README.md](./visual-specs/README.md) | 状态色 / Editorial / Image Treatment / FilmFrame 视觉原型与截图 |
| [inventory.md](./inventory.md) | 57 个组件条目的类型、公开状态与一句话职责 |
| [api-conventions.md](./api-conventions.md) | 命名、通用属性、继承、Ref、受控、事件、样式扩展与公共类型 |
| [systems/form-system.md](./systems/form-system.md) | 表单控件共同模型、校验、ID 关联 |
| [systems/overlay-system.md](./systems/overlay-system.md) | 浮层基础设施、焦点、Portal、嵌套、关闭策略 |
| [systems/navigation-system.md](./systems/navigation-system.md) | 导航组件的模式选择与边界 |
| [systems/data-display-system.md](./systems/data-display-system.md) | 数据展示组件的组合与数据模型 |
| [systems/surface-system.md](./systems/surface-system.md) | 材质表面、强度参数、Panel/Card 边界 |
| [systems/archive-system.md](./systems/archive-system.md) | 档案特色组件与通用组件的边界 |
| [dependency-map.md](./dependency-map.md) | 分层、依赖图、循环依赖检查 |
| [export-strategy.md](./export-strategy.md) | 单包、目录、导出与构建策略 |
| [consistency-review.md](./consistency-review.md) | 全局接口一致性审查与冲突登记 |
| [open-questions.md](./open-questions.md) | 必须由人工确认的问题清单 |
| [implementation-plan.md](./implementation-plan.md) | M1–M4 实施顺序与基础设施前置项 |

</details>

<details>
<summary>Q1–Q18 范围决策、基础设施与草案阅读约定</summary>

### 4. Q1–Q18 范围决策

| 决策 | 对象 | 结果 |
| --- | --- | --- |
| 新增公开组件 | `RadioGroup` + `RadioGroupItem` | 已确认（Q6）；独立 `Radio` 不再公开 |
| 新增公开入口 | `ToastProvider` + `useToast` | 已确认（Q7）；支持 success/warning/error/info |
| 合并 | `ArchiveLabel` → `Tag variant="archive"` | 已确认（Q8） |
| 内部化 | `ImageLayer` | 已确认（Q9） |
| 内部化 | `PaperSheet` | 已确认（Q9） |
| 公开 | `FilmFrame` | M4 独立画框，也供 Cover 复用 |
| 已移入示例 | `ArchiveMetadata` | 通用字段使用 Descriptions 的 lined 变体 |
| 正式化既有组件 | `Panel` | 删除 `tier`，使用 `variant="default\|editorial"`；默认无 hover（Q4/Q5） |

### 5. 基础设施

M1 已实现 Tooltip 所需的定位、Portal、Escape、ref 合并与退出动画，以及 Tag 的关闭图标。后续里程碑按需完善其余能力。

1. 浮层定位：`@floating-ui/react`（Q1）；Portal/Dismiss/Focus/键盘由本库统一封装。
2. 状态语义 Token（Q2）与 disabled/focus/z-index/motion Token（Q3）：规范见 [tokens.md](./tokens.md)；明暗主题映射已落地。
3. 内部图标集（Q13）：chevron、check、close、plus/minus、calendar、arrow 等；不公开 Icon 组件。
4. 共享 hooks：`useControllableState`、`useId` 兼容封装、ref 合并、存在性动画。
5. 日期工具：仅在本地日历语义下解析 `YYYY-MM-DD`，不引入日期库。
6. 字体基线处理：`base.css` 对所有 `au-*` 应用 editorial 字体，表单/操作组件必须显式切换为 UI 角色。

### 6. 关于“最终 API”

M4 已实现。以下视觉细节可以继续评审。

- Tag `archive` variant 的最终视觉（Q8）。
- disabled 文本/背景/边框的对比度（Q3）。
- 所有“建议实现值”中的尺寸、间距、动画数值。

四项视觉原型（状态色 / Editorial / Image Treatment / FilmFrame）与截图已准备好，见 [visual-specs/README.md](./visual-specs/README.md)，其中状态色已经确认。

### 7. 文档约定

- 标有 **待确认** 的文档表示接口本身或组件存在性尚未定案。
- “必须 / 禁止”是设计约束；“建议 / 默认”是可被实现细节调整的约定。
- 示例仅用于说明 API 形状，不作为已实现能力的证明。
- 所有接口草案不使用 `any`；无法在草案阶段定型的值使用 `unknown` 并说明消费方责任。
- TypeScript 草案中的相对类型导入（如 `from '../api-conventions'`、`from './archive-metadata'`）只表示共享类型的来源，不代表最终源码路径；实现时应集中到内部共享类型模块并从主入口导出。

</details>
