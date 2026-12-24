# Image Treatment 视觉规范（原型候选）

[文档导航](../../README.md)

> 当前实现见 [M8 调色配方](image-recipe.md)。下方截图、数值及审美问题为历史原型记录。[查看图录](http://localhost:5173/#components/card)。下方保留原型参数作为对照。
> 全图：[image-treatment.png](../assets/visual/image-treatment.png)
> 2x 细节：[image-treatment-detail.png](../assets/visual/image-treatment-detail.png)

![Original / Archival / Film 对比](../assets/visual/image-treatment.png)

![人物处理 2x 细节](../assets/visual/image-treatment-detail.png)

[外部调色参数与可复现配方](image-recipe.md) 已在 M8 实现。以下原型数值仅供视觉对照，不能直接充当白平衡或调色算法。

## 1. 成像逻辑

### Archival

经过时间保存、整理、扫描或印刷的档案图像。

- 轻微降低饱和度，保留原图主要色彩。
- 对比度略柔和，不丢主体细节。
- 颗粒极轻，模拟纸面/扫描肌理。
- **默认无暗角**。
- 极轻纸张色调，但不做统一黄褐滤镜。
- 不做严重做旧。

### Film

胶片摄影与光学成像。

- 允许轻微色偏，但不统一强制偏暖。
- 保留摄影明暗与高光关系。
- 颗粒比 Archival 明显，但细腻。
- 轻微暗角；可非常克制的高光光晕。
- 不做夸张漏光、划痕、厚遮罩。
- 不用大颗粒噪点模拟廉价胶片。

## 2. 原型参数

| 项目 | Original | Archival | Film |
| --- | --- | --- | --- |
| 色彩 | 原图 | `saturate(0.86)` + `sepia(0.06)` | `saturate(1.02)` + 轻微冷暖分层 |
| 对比 | 原图 | `contrast(0.95)` | `contrast(1.08)` |
| 亮度 | 原图 | `brightness(1.02)` | `brightness(0.97)` |
| 颗粒 | 无 | opacity `0.07` | opacity `0.16` |
| 纸张色调 | 无 | `rgba(213,198,167,0.10)` soft-light | 无 |
| 暗角 | 无 | **关闭** | 径向 rgba(6,5,4,0.24)，opacity 0.9 |
| 高光光晕 | 无 | 无 | 径向 rgba(255,238,205,0.12)，opacity 0.5 |
| 冷暖分层 | 无 | 无 | 顶部暖、底部冷，soft-light |

Film 的冷暖分层是“允许轻微色偏”，不是统一暖化：

```css
linear-gradient(
  180deg,
  rgba(255, 226, 183, 0.10),
  rgba(0, 0, 0, 0) 34%,
  rgba(39, 71, 78, 0.16)
);
```

颗粒使用原型资产 `/prototype/grain.svg`；正式实现应使用专用的细颗粒资产，不得把大颗粒噪点当胶片。

## 3. 截图观察

- Portrait：Archival 保留肤色与窗光，仅更柔；Film 有轻微暗角、冷暗部与暖高光，肤色没有被整体染黄。
- Landscape：Archival 的天空仍保留暖金/灰蓝关系；Film 对比更强，暗部略冷，暗角存在但不过度。
- Illustration：Archival 的米色/墨绿仍保留；Film 的色偏不破坏插画本身的色块设计。
- 三种图片都没有出现统一棕色遮罩或严重做旧。

## 4. API 映射

```tsx
<Image src={src} alt={alt} treatment="none" | "archival" | "film" />
```

- `treatment="none"` 必须可用；不强制所有图片处理。
- 角色立绘、插画、章节海报默认 `none`，由调用方显式选择。
- `ArchiveCover` 可使用同一 treatment 预设，但它的标题/印章/遮罩属于封面组合，不属于成像处理。
- `FilmFrame` 不处理图片；与 treatment 自由组合。
- `PaperSheet` 不是图片处理；不得混用。

## 5. Token / 资产关系

- 不新增颜色 Token；处理参数属于图片处理预设，不是主题色。
- 颗粒、暗角、光晕应资产化或使用轻量叠加；原型 CSS filter 仅用于评审。
- 正式实现需验证：
  - 性能（大图、滚动、列表）；
  - 与 SSR/无 JS 的兼容；
  - 打印/导出时的保真；
  - 暗色主题下的可读性；
  - 是否需要在构建期生成处理后的资产（若图片由库内管理）。
- 不把处理效果与 FilmFrame 边框混为一套变量。

## 6. 使用限制

- 不破坏原图；调用方始终可以关闭。
- 不强制统一色调；不同图片保留自身色彩。
- 不对立绘/海报做默认降饱和。
- 纹理/暗角/色调职责分离：颗粒归纹理层、暗角归光影层、色偏归色彩层。
- 不使用大面积运行时滤镜；若性能不达标，改用资产化或 CSS 叠加更轻的方案。

## 7. 验证限制

本轮原型使用自制的 SVG 人物/风景/插画，不含第三方照片。它能验证色彩、颗粒、暗角与成像逻辑，但**不能替代真实摄影素材的肤色、高光、阴影验收**。正式实现前需补充至少一组真实照片（人物/风景）复核。

## 8. 尚存审美问题

1. Film 的暗角 0.24/0.9 是否偏重。
2. Film 颗粒 0.16 是否足够可感；是否需要更细的专用颗粒资产。
3. Archival 的 sepia 0.06 + 纸张色调是否仍偏暖。
4. 高光光晕是否需要默认关闭。
5. 三类图片中最容易“过度处理”的是人物肤色；是否需要额外的肤色保护策略。
6. 正式实现是否允许 CSS filter，还是必须资产化。
