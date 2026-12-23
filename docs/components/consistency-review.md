# 全局接口一致性审查（Q1–Q18 修订后）

[组件手册](README.md) · [当前实现](inventory.md) · [待确认项](open-questions.md)

> 状态：阶段一审查报告。已按 2026-11-28 的 Q1–Q18 决策修订。
> 以下保留当时的审查结论。M1 已实现，本文中的停止点与待办仅供追溯。

## 1. 结论摘要

- 原始 56 个候选 + Q6 新增 `RadioGroup`，共 **57 个组件条目**：
  - **54 个公开草案**；
  - 3 个不公开：`ArchiveLabel`（并入 Tag）、`ImageLayer`（内部）、`PaperSheet`（内部）。
- `FilmFrame` 为公开候选，最终视觉待确认。
- Q1–Q18 的工程决策已落实；未解决的只剩**视觉取值**与少量实现细节。
- 四项视觉原型已完成并截图：状态色、Editorial Panel、Image Treatment、FilmFrame；见 `visual-specs/`。仍需人工批准。
- 未发现运行时循环依赖；`MenuEntry` 的类型归属已确定到中立内部模块。
- 当时的前置条件：需审核本修订，并确认状态色等视觉项。

## 2. 已落实的决策

| # | 决策 | 落实情况 |
| --- | --- | --- |
| Q1 | 浮层定位使用 `@floating-ui/react` | overlay-system、dependency-map、implementation-plan 已更新 |
| Q2 | 新增 status 色 Token | tokens.md 定义名称/用途；具体色值待确认 |
| Q3 | disabled/focus/z-index/motion Token | tokens.md 定义；尚未写入 CSS |
| Q4 | 删除 `tier`，Panel 用 `variant` | Panel、surface-system、rendering-system 已更新 |
| Q5 | Panel 默认无 hover | Panel `interactive` 默认 false |
| Q6 | RadioGroup + RadioGroupItem | form-system、radio.md、Table、依赖图、清单已更新 |
| Q7 | ToastProvider + useToast | toast.md、清单、导出类型已更新 |
| Q8 | ArchiveLabel 并入 Tag | Tag 增加 `variant="archive"`；ArchiveLabel 转为决策记录 |
| Q9 | ImageLayer/PaperSheet 内部；FilmFrame 公开候选 | 相关文档/依赖图/导出已更新 |
| Q10 | ArchiveMetadata 保留独立 | 状态改为已确认 |
| Q11 | FormField 点号复合 | form-system、form-field.md、api-conventions 已更新 |
| Q12 | 双轨事件 | api-conventions 与全部相关文档一致 |
| Q13 | 内部图标 + prefix/suffix | Input/NumberInput、api-conventions 已更新 |
| Q14 | 材质强度只限表面组件 | Panel/Card/Archive；基础控件无 |
| Q15 | cn/Primitive Token 不公开 | export-strategy 已更新 |
| Q16 | 功能域 + foundations 目录 | export-strategy、dependency-map、component-guidelines 已更新 |
| Q17 | 统一 SurfaceMaterial | Panel/PanelMaterial 引用已更新 |
| Q18 | 统一 tone | Badge/Alert/Toast/Button/ArchiveStamp/Timeline/Steps 已核对 |

## 3. 命名一致性

| 语义 | 统一名称 | 例外/说明 |
| --- | --- | --- |
| 尺寸 | `size` | Typography 用 `variant`；Table 用 `density`；Badge/Tag 等用子集 |
| 视觉变体 | `variant` | Panel `default/editorial`；Tag 增加 `archive` |
| 颜色语义 | `tone` | 状态 tone 使用 `FeedbackTone`；Timeline/Steps 用结构性 `status` |
| 材质 | `material` | 类型统一 `SurfaceMaterial` |
| 单选 | `RadioGroup` + `RadioGroupItem` | 不再有公开 `Radio` |
| 表单复合 | `FormField.Label/Control/Description/Error` | 唯一允许点号子组件的例外 |
| 其他复合 | 具名导出 | `TabsTrigger`、`AccordionTrigger`、`RadioGroupItem` |
| 图标槽 | `startIcon/endIcon`、`prefix/suffix`、`icon`、children | 按组件职责，见 api-conventions §10.4 |
| 事件 | 原生 `onChange` / `onValueChange` | 双轨制已确认 |
| Archive 标签 | `Tag variant="archive"` | ArchiveLabel 不再公开 |

已消除的命名问题：

- `RadioGroupLegend` 子组件已取消，改为 `RadioGroup.legend` prop。
- `PanelMaterial` 已统一为 `SurfaceMaterial`。
- `startAdornment/endAdornment` 已统一为 `prefix/suffix`。
- Panel `tier` 已删除。

## 4. 受控/非受控

| 状态 | 组件 | 受控 | 非受控 | 回调 |
| --- | --- | --- | --- | --- |
| value | Input/Textarea | 原生 `value` | `defaultValue` | 原生 `onChange` |
| checked | Checkbox/Switch | `checked` | `defaultChecked` | 原生 `onChange` |
| value | RadioGroup/Select/NumberInput/Slider/DatePicker/Tabs | `value` | `defaultValue` | `onValueChange` |
| open | Dialog/AlertDialog/Popover/DropdownMenu/Select/DatePicker/Tooltip/ContextMenu | `open` | `defaultOpen` | `onOpenChange` |
| expanded | Accordion/Tree | `value`/`expandedIds` | 对应 default | `onValueChange`/`onExpandedChange` |
| selection | Table | `selectedKeys` | `defaultSelectedKeys` | `onSelectionChange` |
| page | Pagination | `page` | `defaultPage` | `onPageChange` |
| sort | Table | `sort` | 无 | `onSortChange`（例外：数据排序归调用方） |
| current | Steps | `current` | 无 | `onStepClick`（例外：流程状态必须受控） |
| open item | NavigationMenu | `value` | `defaultValue` | `onValueChange`（例外：打开的是 item） |

统一规则：受控优先、不可运行时切换、`defaultX` 只读一次、受控不保存影子状态。未发现违反。

## 5. HTML 继承与 Ref

- 继承基线未变；新增/调整：
  - RadioGroup → `<fieldset>`；RadioGroupItem → `<label>` + 内部 `<input>`。
  - Input/NumberInput 的 `prefix` 已 `Omit` 原生 RDFa 字符串，重新声明为 ReactNode。
  - FormField 点号子组件不改变底层原生元素的继承。
- Ref 目标：
  - Input/Textarea/Checkbox/RadioGroupItem/Switch → 原生元素/input；
  - Select/DatePicker → 触发按钮；
  - Dialog → 内容容器；
  - Image → img；
  - Table → table；
  - FormField → 根容器。
- 混合 DOM 映射例外仍需测试：Input/NumberInput wrapper、Checkbox/RadioGroupItem/Switch label、Select/DatePicker trigger、Image figure。

## 6. 事件一致性

| 事件 | 范围 | 审查结果 |
| --- | --- | --- |
| 原生 `onClick/onFocus/onBlur` | 所有适用组件 | 保持原生签名 |
| 原生 `onChange` | Input/Textarea/Checkbox/Switch | 保持原生事件；RadioGroupItem 的 change 内部处理 |
| `onValueChange` | Select/NumberInput/Slider/DatePicker/RadioGroup/Tabs/Accordion | 值回调，无 details 对象 |
| `onOpenChange` | 浮层 | 一致 |
| `onSelect` | MenuEntry/Tree/NavigationMenu | 参数按组件职责不同，已在文档解释 |
| `onStepClick` / `onPageChange` / `onExpandedChange` | 专属 | 一致 |

未发现 `onChange` 双语义。`RadioGroupItem` 不再暴露原生 change；组级 `onValueChange` 是唯一公开入口。

## 7. 组合与职责

| 关系 | 决策 |
| --- | --- |
| Badge vs Tag | 保留：计数/状态 vs 内容分类；Tag archive 是分类预设 |
| Alert vs Toast | 保留：内联持久 vs 浮层瞬时 |
| Dialog vs AlertDialog | 保留：通用可关闭 vs 强制选择 |
| Tooltip vs Popover | 保留：不可交互文本 vs 任意内容 |
| DropdownMenu vs ContextMenu | 保留：trigger 打开 vs 指针位置打开；共享 MenuEntry |
| Menu vs NavigationMenu | 保留：命令菜单 vs 导航地标 |
| Panel vs Card | 保留：区域表面 vs 内容卡片 |
| Steps vs Timeline | 保留：流程阶段 vs 事件序列 |
| Empty vs Skeleton | 保留：无数据 vs 加载占位 |
| Descriptions vs ArchiveMetadata | 保留两者；ArchiveMetadata 独立公开，可复用实现（Q10） |
| Tag vs ArchiveLabel | 已合并（Q8） |
| Image vs ImageLayer | ImageLayer 内部化（Q9） |
| ArchiveCover vs FilmFrame | FilmFrame 公开候选；ArchiveCover 复用（Q9） |
| Panel vs PaperSheet | PaperSheet 内部化（Q9） |
| Radio 单独存在 | 不成立；RadioGroupItem 必须由 RadioGroup 管理（Q6） |
| Toast 单组件 | 不成立；ToastProvider + useToast（Q7） |

## 8. 依赖与循环

- 定位：`@floating-ui/react`；其余浮层能力内部封装（Q1）。
- 关键单向关系：
  - IconButton → Button；Button 当前使用内部 loading 指示器，Spinner 公开后替换；
  - RadioGroup → RadioGroupItem；
  - FormField → Slot，不 import 具体控件；
  - AlertDialog → Dialog 内部；Card → Panel；Table → Checkbox/RadioGroup；
  - ArchiveCard → Card/ArchiveMetadata；ArchivePanel → Panel/ArchiveHeader；ArchiveCover → Image/FilmFrame。
- `ImageLayer`/`PaperSheet` 不进入公开依赖图。
- `ArchiveLabel` 不进入依赖图。
- `MenuEntry` 类型必须放在 `src/foundations/interaction/menu/types.ts` 并由主入口导出；禁止 Menu 从 DropdownMenu 运行时导入。
- 未发现运行时循环。

## 9. Token 状态

### 已确认

- 状态色：`--au-color-status-{success|warning|danger|info}-{text|bg|border}`。
- disabled：`--au-color-text-disabled` / `--au-color-bg-disabled` / `--au-color-border-disabled`。
- focus：`--au-color-focus-ring` / `--au-focus-ring-width` / `--au-focus-ring-offset`。
- z-index：`--au-z-dropdown/modal/toast/tooltip`。
- motion：`--au-duration-fast/base/slow`、`--au-ease-standard/out`。
- 详见 `tokens.md`。

### 仍待确认

1. status 色的具体取值与明暗对比度。
2. disabled 文本透明度（草案 42%）的可读性。
3. Panel `editorial` 的视觉定义。
4. FilmFrame 的视觉形态。
5. Tag `archive` 的最终视觉。

**API 约束：** 状态色值未批准前，不得发布对应 tone 的最终视觉；不得用场景 Primitive 硬编码。

## 10. 与现有代码/文档的冲突

| # | 冲突 | 处理 |
| --- | --- | --- |
| C1 | `tier` | Q4 已删除；rendering-system 已改为 `variant="editorial"`；不再保留 |
| C2 | Panel 无条件 hover | Q5 已确认改为 `interactive` 默认 false |
| C3 | Panel 标题硬编码 h3 | 正式 API 增加 `headingLevel` |
| C4 | Panel 验证 API | 正式化；`title/footer/material/corners` 保留；`tier` 删除、hover 改变 |
| C5 | `PanelMaterial` | Q17 统一 `SurfaceMaterial`，无兼容别名；component-guidelines 已更新 |
| C6 | `cn` 公共导出 | Q15 移出公共 API；M1 前执行 |
| C7 | Playground 版本文案 v0.1.0 | 陈旧文案；不属于 API，可顺手更新 |
| C8 | `decoration` API | 仍未立项；`corners` 为过渡 |
| C9 | 状态色 | Q2 方向确认，色值待视觉批准；不得硬编码 |
| C10 | 图标 | Q13 内部图标集；不公开 Icon |
| C11 | 目录结构 | Q16 已确认目标结构；本阶段未移动文件 |
| C12 | 浮层依赖 | Q1 已确认 Floating UI；本阶段未安装 |

## 11. 组件覆盖与状态

### M1（10）

Button：已实现（M1）。IconButton、Typography、Badge、Tag、Divider、Spinner、Skeleton、Avatar、Tooltip：草案。

### M2（11）

Input、Textarea、Checkbox、RadioGroup、RadioGroupItem、Switch、Select、NumberInput、Slider、DatePicker、FormField：全部草案。RadioGroup/Item 已按 Q6 定名。

### M3（25）

Dialog、AlertDialog、Popover、DropdownMenu、ContextMenu、Toast、Alert、Progress、Accordion、Tabs、Breadcrumb、Pagination、Menu、NavigationMenu、Steps、Card、Panel、List、Table、Timeline、Empty、Descriptions、Image、Statistic、Tree：全部草案。
Toast 以 `ToastProvider` + `useToast` 为公开入口。

### M4（11 条目）

公开草案：ArchiveCard、ArchivePanel、ArchiveHeader、ArchiveMetadata、ArchiveStamp、ArchiveCover、ArchiveIndex、FilmFrame（公开候选）。
不公开：ArchiveLabel（并入 Tag）、ImageLayer（内部）、PaperSheet（内部）。

## 12. 仍需统一修订的事项

1. 状态色值确定后，统一更新所有 tone 文档与 tokens.md。
2. Panel `editorial` 视觉确定后，更新 Panel、surface-system、Playground。
3. FilmFrame 视觉确定后，决定正式公开或回退内部预设。
4. Tag `archive` 视觉确定后，更新 Tag 与 Archive 文档。
5. 实现 Floating UI 后，回填版本/兼容性说明。
6. M1 前执行 `cn`/Primitive Token 移出公共入口与目录迁移。

## 13. 结论

- 工程决策已基本收敛；组件职责、事件、受控、继承、依赖与导出规则一致。
- 剩余问题集中在**视觉取值**与实现细节，不再是结构性问题。
- 当前仍是接口设计阶段；等待审核与视觉项确认后，才可进入 M1。
