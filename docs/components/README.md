# archive-ui-react 组件 API 设计（阶段一）

> 状态：**草案，等待人工审核**。本文档集是 M1–M4 的接口设计，不是已实现代码。
> 未经确认不得据此进入 M1 组件实现，也不得把草案中的类型当作已冻结的公共 API。

## 1. 本阶段的范围

- 原始任务书列出 56 个候选组件；Q6 新增 `RadioGroup` 后，文档共 **57 个组件条目**：
  - **54 个公开草案**；
  - 3 个不公开条目：`ArchiveLabel`（并入 Tag）、`ImageLayer`（内部）、`PaperSheet`（内部）。
- `FilmFrame` 为公开候选，最终视觉待确认；`Toast` 的公开入口为 `ToastProvider` + `useToast`，仍算一个组件条目。
- 只做职责、边界、Props、事件、状态、视觉映射、无障碍、依赖与导出设计。
- 不实现 React 组件，不修改 `src/` 下的代码、Token、材质或构建配置。
- 对现有工程与文档的冲突，只记录并给出建议，不擅自选定最终方案。

## 2. 阅读顺序

| 文档 | 作用 |
| --- | --- |
| [decisions-q1-q18.md](./decisions-q1-q18.md) | **先读**。Q1–Q18 已确认决策与剩余待确认项 |
| [tokens.md](./tokens.md) | Q2/Q3 的 Token 增补规范、状态色候选值与视觉待确认项 |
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

## 3. 组件目录

### M1 · 基础组件 `general/`

[Button](./general/button.md)（已实现 M1） ·
[IconButton](./general/icon-button.md) ·
[Typography](./general/typography.md) ·
[Badge](./general/badge.md) ·
[Tag](./general/tag.md) ·
[Divider](./general/divider.md) ·
[Spinner](./general/spinner.md) ·
[Skeleton](./general/skeleton.md) ·
[Avatar](./general/avatar.md) ·
[Tooltip](./general/tooltip.md)

### M2 · 表单组件 `form/`

[Input](./form/input.md) ·
[Textarea](./form/textarea.md) ·
[Checkbox](./form/checkbox.md) ·
[RadioGroup / RadioGroupItem](./form/radio.md) ·
[Switch](./form/switch.md) ·
[Select](./form/select.md) ·
[NumberInput](./form/number-input.md) ·
[Slider](./form/slider.md) ·
[DatePicker](./form/date-picker.md) ·
[FormField](./form/form-field.md)

### M3 · 交互、反馈与数据展示 `feedback/` `navigation/` `data-display/`

**反馈与浮层**：Dialog、AlertDialog、Popover、DropdownMenu、ContextMenu、Toast、Alert、Progress、Accordion
（见 [feedback/](./feedback/)）

**导航**：Tabs、Breadcrumb、Pagination、Menu、NavigationMenu、Steps
（见 [navigation/](./navigation/)）

**数据展示**：Card、Panel、List、Table、Timeline、Empty、Descriptions、Image、Statistic、Tree
（见 [data-display/](./data-display/)）

### M4 · 档案特色 `archive/`

公开：ArchiveCard、ArchivePanel、ArchiveHeader、ArchiveMetadata、ArchiveStamp、ArchiveCover、ArchiveIndex、FilmFrame（公开候选，视觉待确认）
合并/内部：ArchiveLabel（并入 Tag）、ImageLayer（内部）、PaperSheet（内部）
（见 [archive/](./archive/)）

## 4. Q1–Q18 范围决策

| 决策 | 对象 | 结果 |
| --- | --- | --- |
| 新增公开组件 | `RadioGroup` + `RadioGroupItem` | 已确认（Q6）；独立 `Radio` 不再公开 |
| 新增公开入口 | `ToastProvider` + `useToast` | 已确认（Q7）；支持 success/warning/error/info |
| 合并 | `ArchiveLabel` → `Tag variant="archive"` | 已确认（Q8） |
| 内部化 | `ImageLayer` | 已确认（Q9） |
| 内部化 | `PaperSheet` | 已确认（Q9） |
| 公开候选 | `FilmFrame` | Q9 部分确认；最终视觉待确认 |
| 保留独立公开 | `ArchiveMetadata` | 已确认（Q10）；内部可复用 Descriptions |
| 正式化既有组件 | `Panel` | 删除 `tier`，使用 `variant="default\|editorial"`；默认无 hover（Q4/Q5） |

## 5. 前置基础设施（不在本阶段实施）

已确认方向、仍需在实现前落地：

1. 浮层定位：`@floating-ui/react`（Q1）；Portal/Dismiss/Focus/键盘由本库统一封装。
2. 状态语义 Token（Q2）与 disabled/focus/z-index/motion Token（Q3）：规范见 [tokens.md](./tokens.md)；具体状态色值待视觉确认。
3. 内部图标集（Q13）：chevron、check、close、plus/minus、calendar、arrow 等；不公开 Icon 组件。
4. 共享 hooks：`useControllableState`、`useId` 兼容封装、ref 合并、存在性动画。
5. 日期工具：仅在本地日历语义下解析 `YYYY-MM-DD`，不引入日期库。
6. 字体基线处理：`base.css` 对所有 `au-*` 应用 editorial 字体，表单/操作组件必须显式切换为 UI 角色。

## 6. 关于“最终 API”

本阶段所有接口均为 **Draft**。以下内容已确定方向，但仍不能视为视觉/实现已完成：

- 状态色的具体取值与对比度（Q2；见 tokens.md §4）。
- Panel `editorial` 的具体视觉（Q4）。
- FilmFrame 的最终视觉形态与正式公开（Q9）。
- Tag `archive` variant 的最终视觉（Q8）。
- disabled 文本/背景/边框的对比度（Q3）。
- 所有“建议实现值”中的尺寸、间距、动画数值。

四项视觉原型（状态色 / Editorial / Image Treatment / FilmFrame）与截图已准备好，见 [visual-specs/README.md](./visual-specs/README.md)，等待人工确认后才冻结。

## 7. 文档约定

- 标有 **待确认** 的文档表示接口本身或组件存在性尚未定案。
- “必须 / 禁止”是设计约束；“建议 / 默认”是可被实现细节调整的约定。
- 示例仅用于说明 API 形状，不作为已实现能力的证明。
- 所有接口草案不使用 `any`；无法在草案阶段定型的值使用 `unknown` 并说明消费方责任。
- TypeScript 草案中的相对类型导入（如 `from '../api-conventions'`、`from './archive-metadata'`）只表示共享类型的来源，不代表最终源码路径；实现时应集中到内部共享类型模块并从主入口导出。
