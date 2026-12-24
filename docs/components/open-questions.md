# 待确认项

> 本页保留阶段设计记录。当前公共 API 见[通用组件与迁移](common.md)。

[组件手册](README.md) · [工程决策](decisions-q1-q18.md) · [评审原型](visual-specs/README.md)

M1 至 M4 已实现。当前实现沿用现有视觉方向，Panel 提供出版物式排版，Image 提供两种可选处理，FilmFrame 独立导出。ArchiveCard 的 selected 只表示视觉状态，点击行为由应用提供。下面保留设计阶段的问题与评审依据，实际范围以[组件清单](inventory.md)为准。

<details>
<summary>已确认的 Q1–Q18 与 A1 状态色评审依据</summary>

## 1. 已确认，不再询问

以下问题已关闭：

- Q1 浮层定位：`@floating-ui/react`。
- Q2 状态色 Token：明暗取值均已确认，见 A1。
- Q3 disabled/focus/z-index/motion Token：命名与用途确认。
- Q4 Panel `tier`：删除，改用 `variant`；视觉见 §2 A2。
- Q5 Panel 默认无 hover；`interactive` 显式开启。
- Q6 `RadioGroup` + `RadioGroupItem`；独立 `Radio` 不公开。
- Q7 `ToastProvider` + `useToast`；成功/警告/错误/信息便捷方法。
- Q8 `ArchiveLabel` 并入 `Tag variant="archive"`。
- Q9 `ImageLayer`/`PaperSheet` 内部化；`FilmFrame` 公开候选。
- Q10 `ArchiveMetadata` 保留独立公开。
- Q11 FormField 点号复合。
- Q12 原生事件 / `onValueChange` 双轨制。
- Q13 内部图标集；不公开 Icon。
- Q14 材质强度仅限表面组件。
- Q15 `cn`/Primitive Token 不公开；语义/排版/间距 Token 保留。
- Q16 按功能域与 `foundations/` 组织。
- Q17 统一 `SurfaceMaterial`。
- Q18 统一 `tone`；状态必须依赖已批准 Token。

## 已关闭的视觉问题

### A1 状态色的具体取值（已批准）

- 现状：已完成原型与截图；候选值见 [status-colors.md](./visual-specs/status-colors.md)，截图为 [status-colors.png](./assets/visual/status-colors.png)。
- 原评审项：
  1. 是否批准暗/亮两套候选值（文字对比度 ≥4.5；border/panel ≥3）。
  2. 是否允许场景色（moss / fog-blue）用于小面积状态语义？
  3. success 与 warning 的色相区分是否足够（green vs gold）？
  4. 暗色 danger border（3.35）与亮色 warning border（4.46）是否足够明显。
- 影响：Badge、Alert、Toast、Button danger、ArchiveStamp、所有 invalid 态、Timeline/Steps 状态。
- 原限制：可以验证中性结构与交互，但不得发布状态色视觉。

</details>

## 视觉与产品

### A2 Panel `editorial` variant 的视觉

- 现状：已完成原型与截图（default vs editorial，暗/亮）；见 [panel-editorial.md](./visual-specs/panel-editorial.md)。
- 需要确认：30px 主标题、9px 眉题/元信息、24/26px 内边距、蚀刻分隔线、可选旁注/页脚是否接受；`eyebrow`/`meta` props 是否保留。
- 影响：Panel、ArchivePanel、Playground。
- 未确认前：default 可先实现；editorial 不得以“padding 更大”草率交付。

### A3 FilmFrame 的视觉与最终公开

- 现状：已完成大/中/小/极小尺寸原型；见 [film-frame.md](./visual-specs/film-frame.md) 与 [截图](./assets/visual/film-frame.png)。
- 需要确认：齿孔低对比度（0.16）、近黑画框（`#151310`）、内缩 5px、帧号位置、小尺寸降级是否接受；是否正式公开。
- 影响：FilmFrame、ArchiveCover `frame="film"`、导出清单。
- 未确认前：可保留候选，不发布最终视觉；若评审认为只是皮肤，可回退为内部预设。

### A4 Tag `archive` variant 的视觉

- 现状：已在 Tag 中提供单侧强调线与等宽编号，可在 [组件图录](http://localhost:5173/#components/tag) 查看。
- 需要确认：细线/下划线、背景、等宽编号、与普通 outline 的区分度；是否需要单独的“编号”排版。
- 影响：Tag、ArchiveCard/Header/Cover 的编号与分类。
- 未确认前：不得让 archive variant 只是换一个颜色。

### A5 Disabled 的对比度

- 现状：主题已应用原型的禁用态映射，原型底部可对照按钮与字段；暗 `#8B8377` / `#211D1A`（4.47），亮 `#766A59` / `#EDE6D7`（4.25）。
- 需要确认：该可读性是否足够；是否接受禁用态仍保持接近 4.5 的文本对比度。
- 影响：全部控件与菜单禁用项。
- 未确认前：可用该组值做结构验证，但不能作为最终视觉验收。

### A6 图片处理预设

- 现状：已完成人物/风景/插画三类图片的 Original / Archival / Film 对比；见 [image-treatment.md](./visual-specs/image-treatment.md) 与 [2x 细节](./assets/visual/image-treatment-detail.png)。
- 需要确认：Archival 的 sepia+纸张色调是否仍偏暖；Film 的暗角/颗粒/高光光晕强度；是否允许 CSS filter 进入正式实现。
- 验证限制：本轮使用自制 SVG 场景，真实照片（尤其肤色/高光）仍需补充素材复核。
- 影响：Image、ArchiveCover、ArchiveCard 封面。
- 未确认前：Image 只实现无处理/基础样式，不冒充完整 treatment。

### A7 ArchiveCard 的点击/选中行为

- 现状：ArchiveCard 不内置链接/点击；selected 只是视觉。
- 需要确认：是否存在“整卡可点击”的高频需求；若存在，是包裹链接还是提供内置 link 模式。
- 影响：ArchiveCard、列表网格、无障碍。
- 未确认前：保持纯展示 + 调用方包裹。

## 工程事项

以下不需要视觉确认，由实现时按成熟实践处理，并记录依据：

1. 已验证 `@floating-ui/react` 0.27.20（MIT）的 React 18 兼容性与按需移除。
2. FormField 的“非空 Error 直接子元素推断 invalid”在 SSR/条件渲染下的实现与测试。
3. Toast 队列的暂停/恢复、同 id 更新、Provider 卸载清理。
4. 泛型 Table 的 `forwardRef` 类型实现。
5. 语义 Token 的 TS 镜像生成方式（手写 vs 脚本生成）；CSS Variables 仍是权威来源。
6. `foundations/` 与 `Panel` 已按域迁移，提交顺序由维护者管理。
7. RadioGroup 的隐藏 input、name、表单提交与 ref 行为。
8. NavigationMenu 本地定位在 `overflow` 容器中的裁切风险；是否需要未来 Portal 作为 opt-in。
9. 表单库集成（react-hook-form Controller / 原生表单 reset）的实际验证。
10. 测试工具（`@testing-library/user-event`）与截图回归的引入。

<details>
<summary>设计阶段记录 · 当时的前置门槛、审核顺序与停止点</summary>

## 4. 进入 M1 的门槛

建议：

1. 审核本修订与 `decisions-q1-q18.md`。
2. 至少确认 A1（状态色）与 A2（Panel editorial）；其他视觉项可按里程碑推进。
3. 确认 M1 是否允许先以中性色实现 Badge/Tag/Alert 等，状态 tone 后置。
4. 完成 Phase 0 基础设施：Floating UI 定位、内部图标、hooks、Token 落地。

M1 的 Typography / Divider / Spinner / Skeleton / Button / IconButton / Avatar 等不依赖状态色，可在 A1 确认前先行实现；Badge 的状态 tone 与 Alert 的状态视觉必须等 A1。

## 5. 建议审核顺序

1. `decisions-q1-q18.md`
2. `tokens.md`（重点 A1/A5）
3. `api-conventions.md`
4. `inventory.md` + `consistency-review.md`
5. `systems/form-system.md`（RadioGroupItem/FormField）
6. `systems/overlay-system.md`（Floating UI）
7. `systems/archive-system.md`（Tag/FilmFrame/PaperSheet）
8. M1 组件文档
9. `implementation-plan.md`

## 6. 设计阶段结束时的状态

- 仍处于接口设计阶段。
- 不实现组件、不修改 `src/`、不安装依赖、不修改 Token 数值。
- 等待维护者审核与视觉项确认。

</details>
