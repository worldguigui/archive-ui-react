# PaperSheet（内部能力，不公开）

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：**Q9 已确认内部化。** 不导出、不进入公开组件清单。

## 1. 结论

PaperSheet 本质是“paper 材质 + 撕边/折痕/压印的表面预设”，没有独立于 Panel/Card 的信息结构或行为。它作为表面/装饰能力存在。

- 不公开组件、不公开 Props。
- 对外能力：`Panel` / `Card` / `ArchivePanel` 的 `material="paper"` 与强度参数。
- 撕边/折痕等待 decoration API 统一立项；不在本阶段实现。
- 不以 PaperSheet 增加第三套容器 API。

## 2. 内部职责

- 复用现有 `.au-material--paper` 与三槽位（Base/Texture/Lighting）。
- 可承载未来撕边/折痕的 L4 构成资产（待立项）。
- 不负责页面布局、交互或内容语义。

## 3. 约束

- 必须复用现有 paper 材质类，不另写一套纸张纹理。
- 装饰不占 `::before`/`::after`；不继承纸张纹理。
- 纹理/光影强度通过局部 `--au-texture-scale` / `--au-lighting-scale` 控制。
- 强撕边仅用于低密度展示区；正文/表单区不得使用。
- 不烘焙暗角；暗角归 L3。

## 4. 未来入口

如果 decoration API 立项，撕边/折痕作为 `decoration` 预设或 Panel/Card 的表面变体提供；不恢复 PaperSheet 作为公开组件，除非出现独立的版式/布局需求。

## 5. 相关

- [Panel](../data-display/panel.md)
- [Card](../data-display/card.md)
- [Surface System](../systems/surface-system.md)
- [决策 Q1–Q18](../decisions-q1-q18.md)
