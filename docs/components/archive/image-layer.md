# ImageLayer（内部能力，不公开）

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：**Q9 已确认内部化。** 不导出、不进入公开组件清单。

## 1. 结论

ImageLayer 只是“图片 + 档案处理叠加层（暗角/颗粒/色调/遮罩）”，没有独立语义。它作为 `Image` 与 `ArchiveCover` 的内部渲染机制存在。

- 不公开组件、不公开 Props。
- 不提供独立 npm 子路径。
- 对外能力：`Image treatment="archival" | "film"`、`ArchiveCover treatment` / `overlay`。
- 不因为材质系统而暴露内部图层。

[可复现调色配方](../visual-specs/image-recipe.md) 由 Image 和 Cover 接收参数，内部图层仍不对外暴露。

## 2. 内部职责

- 承载图片与处理层，供 Image / ArchiveCover 复用。
- 处理层包括：色调/暗角/颗粒/可读性遮罩（具体参数由视觉规范与资产决定）。
- 不承担 caption/标题/印章布局；这些由上层组件负责。
- 处理层 `aria-hidden` 且 `pointer-events: none`。

## 3. 内部契约（不承诺稳定）

```ts
interface ImageTreatmentLayerProps {
  treatment: 'none' | 'archival' | 'film';
  overlay: 'none' | 'gradient' | 'solid';
  children?: ReactNode;   // 仅 ArchiveCover 使用
}
```

- 只在本库内部导入。
- 不写入公共类型导出。
- 不为测试之外的调用方提供扩展点。

## 4. 约束

- 不使用大面积运行时 CSS 滤镜；优先资产化或轻量叠加。
- 不占用面板材质槽；图片处理与面板材质是两套维度。
- 处理层不得改变图片的替代文本语义；alt 由 Image/ArchiveCover 管理。
- 明暗主题下的色调/遮罩需分别验证。

## 5. 相关

- [Image](../data-display/image.md)
- [ArchiveCover](./archive-cover.md)
- [决策 Q1–Q18](../decisions-q1-q18.md)
