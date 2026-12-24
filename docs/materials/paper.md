# 纸面 · 细纤维书纸

[文档导航](../README.md) · [设计依据](../decisions/009-纸面纤维与照明.md) · [在线校准](http://localhost:5173/#materials) · [样张截图](../components/assets/visual/paper.png)

用于有连续正文的信件、手记与编辑卡片。标题和首段应比纸纹更先进入视线。密集操作区优先用 [plain](plain.md)，胶片影像另见 [film](film.md)。

```tsx
<Panel material="paper" title="海岸台的夜班记录">
  我走到窗边，海面只剩一盏灯。
</Panel>
```

## 纸面怎样形成

| 层次 | 实际配置 | 来源 |
| --- | --- | --- |
| L1 基色 | 暗色 `#332a23`，亮色 `#ece1c6` | 主题的 `--au-material-paper-base` |
| L1 环境光 | 122° 宽幅侧光。暗纸偏暖，过渡到冷灰。亮纸保留暖白，边缘略冷 | 主题的 `--au-surface-paper-light` |
| L2 纸纹 | [paper-grain.svg](../../src/assets/textures/paper-grain.svg)，512 × 512，透明、固有尺寸、repeat、normal | `--au-texture-grain-image` |
| L2 强度 | `--au-texture-paper-grain-opacity` × `--au-texture-scale`，默认 0.55 × 1 | 材质档位与响应系数 |
| L3 边缘衰减 | 椭圆中心位于 46% 42%，暗纸与亮纸分别使用不同深度的外缘色 | 主题的 `--au-gradient-paper-falloff` |
| L3 强度 | `--au-material-paper-vignette-opacity` × `--au-lighting-scale`，默认 0.38 × 1 | 材质档位与响应系数 |
| L4 文字与角饰 | 文字保持清晰，传入 `corners` 可选配角饰 | Panel |

[主题](../../src/foundations/theme/default.css) 决定色温和光照。[纸面材质类](../../src/styles/materials/paper.css) 只映射变量。Panel 使用 `::before` 绘制透明纸纹、`::after` 绘制边缘衰减。纹理与暗角归零后仍有底色和环境光。

## 纹理与复查

纹理由三组可平铺的 SVG 噪声合成。纸浆给出缓慢起伏，短纤维略有方向，细颗粒打散规则横纹。每一组从同一噪声场分别取亮部与暗部，固定种子 13、37、73。相同的透明纹理可铺在两种纸色上，无需对文字或整张卡片施加滤镜。

1. 运行 `pnpm dev`，进入 **Materials → 书纸**。两张样张共用同一段文字，默认强度与 `Panel` 相同。
2. 依次将纹理、暗角归零，检查正文、页脚和角落。点 **恢复默认强度** 后对照 [组件图录的 Panel](http://localhost:5173/#components/panel)。
3. 在 Render Lab 的槽位解构区查看无字色块。样品区的中调羊皮纸 `#6e5a3c` 仅作 [005 · C3](../decisions/005-视觉基线冻结决议.md) 对照。
