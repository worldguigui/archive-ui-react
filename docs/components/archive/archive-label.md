# ArchiveLabel（已合并，不再公开）

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：**已按 Q8 决策并入 `Tag`，不再作为独立公开组件。**
> 本文件仅保留决策记录，不进入公开导出；在清单中只作为“不公开条目”出现。

## 决策

- ArchiveLabel 只是 Tag 的档案视觉预设，没有独立的数据结构、布局或交互职责。
- 能力并入 `Tag`：
  - `variant="archive"`：档案分类/编号的低装饰、细线视觉。
  - 编号文本通过 children 提供；使用 numeric 字体时由调用方包裹文本或使用样式。
  - 不保留 `code` 独立 prop；避免为一个变体增加专用字段。
- 不再导出 `ArchiveLabel` / `ArchiveLabelProps`；不留兼容别名。

## 使用方式

```tsx
<Tag variant="archive">AR-1972-031</Tag>
<Tag variant="archive" tone="gold">特藏</Tag>
```

- 档案编号建议不带 `onRemove`，保持不可交互。
- 状态（已归档/作废/机密）不使用 Tag，使用 `ArchiveStamp` 或 `Badge`。

## 相关文档

- [Tag](../general/tag.md)
- [ArchiveStamp](./archive-stamp.md)
- [决策 Q1–Q18](../decisions-q1-q18.md)
