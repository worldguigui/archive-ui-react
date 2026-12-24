# 后续 M1–M4 实施建议（Q1–Q18 修订后）

> 本页保留阶段设计记录。当前公共 API 见[通用组件与迁移](common.md)。

[组件手册](README.md) · [当前实现](inventory.md) · [待确认项](open-questions.md)

**M4 结束时**　M1 至 M4 已实现。共 54 个公开条目，另有 3 项合并或保留为内部实现。见[统一图录](http://localhost:5173/#components)。

<details>
<summary>设计阶段的前置门槛与基础设施清单</summary>

## 1. 前置门槛（设计阶段）

在写第一个正式组件前：

1. 审核 `decisions-q1-q18.md`、`tokens.md`、`api-conventions.md`、`inventory.md`。
2. 审核四项视觉原型（`visual-specs/`）与截图；至少确认状态色（A1）与 Panel editorial（A2）。
3. 其他视觉项（Image Treatment、FilmFrame、Tag archive、disabled）可按里程碑推进。
4. 确认 M1 是否允许先以中性色交付，状态 tone 后置。
5. 完成 Phase 0 基础设施；不要求一次做完，但必须先于对应组件。
6. 执行 `src/foundations/` 目录迁移与 `cn`/Primitive Token 的公共导出清理（M1 前）。

## 2. Phase 0：基础设施

| 步骤 | 内容 | 依赖 | 产出 |
| --- | --- | --- | --- |
| 0.1 | `foundations/` 目录迁移：tokens/theme/icons/utilities/interaction | Q16 | 结构就位 |
| 0.2 | Token 落地：status（待 A1）、disabled、focus、z-index、motion | Q2/Q3 | CSS 变量 + 明暗映射 |
| 0.3 | TS Token 规则：只保留 semantic/typography/spacing 镜像 | Q15 | 公共导出清理 |
| 0.4 | 内部 Icons（chevron/check/close/plus/minus/calendar/arrow/error） | Q13 | 组件视觉一致 |
| 0.5 | `useControllableState`、`useId` 封装、ref 合并 | — | 受控基础 |
| 0.6 | `Slot`（单元素 clone） | 0.5 | FormField.Control |
| 0.7 | `OverlayPortal` + `Presence` | — | 浮层/Toast |
| 0.8 | `@floating-ui/react` 定位 + `DismissableLayer` | Q1 | Tooltip/Popover/Select/DatePicker/Menu |
| 0.9 | `FocusScope` + `LayerStack` | 0.7 | Dialog/AlertDialog/嵌套 |
| 0.10 | `RovingFocus` + `Typeahead` | — | Tabs/Menu/Tree |
| 0.11 | 日期工具（`YYYY-MM-DD` 本地日历） | — | DatePicker |
| 0.12 | 内部 Surface 机制 | — | Panel/Card/Archive |
| 0.13 | 测试工具（user-event）与 a11y 基线 | — | 键盘/焦点测试 |

约束：

- 0.2 的 status 色值必须在 A1 确认后写入；未确认前只建名称/结构，不填最终色值。
- 0.7–0.8 是 M1 Tooltip 的最低依赖；0.9 可在 M3 前完成，不阻塞 M1。
- 不把 Floating UI 的样式或组件直接暴露给调用方。
- `foundations/interaction` 不导出公共路径。
- 不为每个组件复制一套浮层/键盘逻辑。

</details>

## 3. M1 顺序（已完成）

| 顺序 | 组件 | 说明 |
| --- | --- | --- |
| 1 | Typography | 排版基线 |
| 2 | Divider、Spinner、Skeleton | 无状态/展示 |
| 3 | Button、IconButton | 均复用 Spinner |
| 4 | Badge、Tag、Avatar | Tag 含 archive variant；Badge 状态色已采用 A1 |
| 5 | Tooltip | 依赖 Floating UI 定位 |

M1 完成标准：

- 每个组件有 Playground 示例与测试。
- 受控/非受控、键盘、焦点、ARIA、reduced motion 覆盖。
- 中性色可先行；状态色未确认的组件不得声称最终视觉完成。
- `pnpm test` / `typecheck` / `lint` / `build` 实际通过。

## 4. M2 顺序（已完成）

1. Input、Textarea（`prefix/suffix`、DOM 映射）
2. Checkbox、Switch
3. RadioGroup + RadioGroupItem（Q6；原生 radio 键盘）
4. FormField（点号复合 + invalid 推断）
5. NumberInput（数值解析、`prefix/suffix`）
6. Slider
7. Select（Floating UI、listbox、隐藏 input）
8. DatePicker（浮层 + 日期工具）

注意：

- FormField 的点号子组件依赖类型合并；测试 `aria-describedby` 同时包含描述与错误。
- RadioGroupItem 的 change 内部处理；不暴露 `onChange`。
- Table 的单选依赖 RadioGroup/RadioGroupItem，在 M3 验证。
- Select/DatePicker/Slider 的隐藏 input 与表单 reset 行为需测试。

## 5. M3 顺序（已完成）

### 5.1 反馈与浮层

1. Popover（Floating UI 定位/dismiss）
2. Dialog（FocusScope/LayerStack）
3. AlertDialog（复用 Dialog）
4. DropdownMenu / ContextMenu / Menu（共享 menu-core；MenuEntry 放中立模块）
5. Toast（ToastProvider + useToast；便捷方法）
6. Alert、Progress、Accordion

### 5.2 导航

Tabs → Pagination → Breadcrumb → Steps → NavigationMenu（本地定位，不使用 Portal）。

### 5.3 数据展示

Panel（正式化：variant default/editorial、interactive 默认 false）→ Card → List → Descriptions → Empty → Timeline → Image → Statistic → Table → Tree。

- Table 依赖 Checkbox/RadioGroup；单选用 RadioGroupItem。
- Panel 的出版物式题头与 Image 的两种显示预设沿用现有美术方向。完整的白平衡与分层调色见[图片配方](visual-specs/image-recipe.md)。

## 6. M4 顺序（已完成）

1. ArchiveHeader、ArchiveMetadata、ArchiveStamp、ArchiveIndex
2. ArchiveCover（Image + treatment/overlay；frame="film" 复用 FilmFrame）
3. ArchiveCard（Card + ArchiveMetadata）
4. ArchivePanel（Panel + ArchiveHeader）
5. FilmFrame 独立导出，ArchiveCover 复用同一画框，四种尺寸见[底片样张](http://localhost:5173/#components/film-frame)。

已确认不实现：

- ArchiveLabel 独立组件（并入 Tag）
- ImageLayer 公开组件（内部）
- PaperSheet 公开组件（内部）

## M8 · 美术系统（已交付）

[字体与动效](advanced.md)支持预设 1 至预设 4、环境配置与浮层继承。[图像配方](visual-specs/image-recipe.md)供 Image 和 Cover 共用。

## 7. 每组件完成定义

- [ ] 与最终确认的 api-conventions 一致；无未登记别名。
- [ ] Props/事件/受控/Ref/DOM 映射有测试。
- [ ] 键盘、焦点、ARIA、禁用、加载、错误态有测试。
- [ ] 暗/亮主题、sm/md/lg、空/长/溢出内容有 Playground 示例并人工验收。
- [ ] 样式只用 Semantic Token；状态色使用已批准 Token。
- [ ] 材质槽位正确；装饰不占伪元素；隔离层叠上下文。
- [ ] 无新增未确认依赖；无内部实现泄漏到公共导出。
- [ ] `pnpm test` / `typecheck` / `lint` / `build` 实际通过并如实报告。
- [ ] 文档与 Playground 同步。
- [ ] 包产物在独立项目验证（根导入/类型/样式/资产）。

## 8. 测试策略

| 层级 | 工具 | 重点 |
| --- | --- | --- |
| 单元 | Vitest + Testing Library | 渲染、class、变体、受控、事件、DOM 映射 |
| 交互 | user-event（建议新增 dev dep） | 键盘、焦点、指针拖拽、选择 |
| 可访问性 | 人工 + 断言 | role/name/state、焦点陷阱、describedby |
| 浏览器 | Playwright | 浮层定位、焦点、主题切换 |
| 视觉 | Playground/截图 | 材质、亮暗主题、尺寸、状态矩阵 |
| 包 | pnpm pack + 独立项目 | 类型、CSS、资产、tree-shaking |

## 9. 风险登记

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| Floating UI 版本/兼容性 | 高 | 先做 PoC；只用于定位 |
| 状态色未定导致返工 | 高 | A1 优先确认；中性先行 |
| Panel editorial 视觉未定 | 中 | A2 确认后再实现 |
| FormField 自动 invalid 推断 | 中 | 仅直接子元素；SSR/条件测试 |
| Toast 计时/队列 | 中 | 剩余时间模型；Provider 卸载清理 |
| RadioGroupItem 隐藏 input 焦点 | 中 | 原生 radio 语义测试 |
| 泛型 Table 类型 | 中 | 独立类型设计 |
| 目录迁移影响测试/构建 | 中 | 单独提交；公共路径不变 |
| 表单库集成 | 中 | M2 早期验证 Controller/reset |
| 视觉对比度 | 中 | 两主题验收；状态色对比度检查 |

<details>
<summary>设计阶段审核顺序与停止点（历史）</summary>

## 10. 审核顺序

1. `decisions-q1-q18.md`
2. `tokens.md` A1/A5
3. `api-conventions.md`
4. `inventory.md` + `consistency-review.md`
5. `systems/form-system.md` + `systems/overlay-system.md`
6. `systems/archive-system.md`
7. M1 组件文档
8. 本实施计划

## 11. 设计阶段停止点（已结束）

- 不实现组件。
- 不修改 `src/`、Token 数值、材质、构建配置。
- 不安装依赖。
- 等待审核与视觉项确认后再进入 M1。

</details>
