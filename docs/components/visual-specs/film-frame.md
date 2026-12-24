# FilmFrame 视觉规范（原型候选）

[文档导航](../../README.md)

> M4 已公开 FilmFrame。下方保留尺寸原型，可与[实际画框](http://localhost:5173/#components/film-frame)对照。
> 截图：[film-frame.png](../assets/visual/film-frame.png)

![FilmFrame 尺寸与齿孔降级](../assets/visual/film-frame.png)

## 1. 定位

FilmFrame 为图片提供胶片摄影风格的外部承载框架。它**不处理图片**的颜色、颗粒和暗角；Image Treatment 与 FilmFrame 独立，可自由组合。

## 2. 截图观察

- No frame：同一张图片的未加框基准，用于判断画框是否压过主体。
- Large：左右齿孔、完整画框、清晰内边距、可选帧号；图片仍是主体。
- Medium：齿孔减少、保留边框与帧号。
- Small：隐藏帧号，减少齿孔，图片区域不被压缩。
- XSmall：退化为简单胶片边框，齿孔极简。
- 画框为低对比深色，不是厚重黑框；没有金属装饰；齿孔不抢主体。

## 3. 参数（原型）

| 项目 | 参数 |
| --- | --- |
| 画框背景 | `#151310` |
| 画框边框 | `1px solid rgba(232,224,209,0.15)` |
| 画框内边距 | 7px |
| 画框与齿孔间距 | 7px |
| 齿孔轨道宽 | 9px |
| 齿孔 | 9×14px，圆角 2px，`rgba(232,224,209,0.16)` |
| 图片内容区 | 内缩 5px；`aspect-ratio: 16/10` |
| 帧号 | 8px numeric，0.1em，`rgba(232,224,209,0.55)` |
| 外阴影 | `0 12px 28px rgba(0,0,0,0.28)`，仅画框，不作用于图片 |
| 尺寸 | lg / md / sm / xs（原型） |

## 4. 齿孔与降级

- 左右两侧排列；简洁圆角矩形；大小/间距统一。
- 与图片之间保留明确内边距；图片不得贴齿孔。
- Large：12 个/侧（原型），完整显示。
- Medium：9 个/侧，保留帧号。
- Small：6 个/侧，隐藏帧号；图片区域保持可读。
- XSmall：4 个/侧（实际可能视觉上仅保留 2 个），退化为简单边框；不出现拥挤/重叠。
- 小尺寸下不允许装饰把图片区域压到不可用。
- 编号是可选内容，不强制每张图显示。

## 5. API 影响

当前 FilmFrame 草案需要增加尺寸：

```tsx
export type FilmFrameSize = 'xs' | 'sm' | 'md' | 'lg';

export interface FilmFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: FilmFrameSize;      // 默认 md；控制齿孔/内缩/帧号降级
  frameNo?: string;          // 可选；小尺寸自动隐藏
  inset?: boolean;           // 默认 true；图片内缩
}
```

- `size` 是视觉尺寸，不是图片尺寸；由画框内部规则降级。
- `frameNo` 可选；组件不要求编号。
- V1 只做水平齿孔；`orientation`、`tone` 不作为公开 prop，待视觉确认后再加。
- 是否最终公开取决于视觉评审：若只是简单 CSS 装饰，回退为 `ArchiveCover frame="film"` 内部预设。

## 6. 与 Image Treatment 的组合

- FilmFrame 默认不套 treatment；图片保持原始色彩。
- 组合示例：`<FilmFrame><Image treatment="film" ... /></FilmFrame>` 由调用方决定。
- 不能把本画框的暗角/颗粒又叠加一次到已经 film 处理的图片上。
- ArchiveCover 的 `frame="film"` 复用 FilmFrame，但封面标题/印章不属于 FilmFrame。

## 7. Token / 资产关系

- 画框颜色以中性深色为主；原型使用局部常量，正式实现应映射到语义表面/边框 Token 或组件局部变量。
- 齿孔可用内部装饰 span 或 mask 资产；不得占用 `::before`/`::after` 材质槽。
- 不新增材质；FilmFrame 是 L4 构成，不继承 paper/film 表面纹理。
- 阴影应使用现有 shadow Token，不硬编码多套。

## 8. 尚存审美问题

1. 齿孔低对比度是否足够可辨（当前 0.16）。
2. 画框背景是否应更接近 charcoal，而非近黑。
3. Large 帧号位置与字号是否合适。
4. Small/XSmall 的齿孔降级是否仍像胶片，而不是普通边框。
5. 是否需要第二色调（如 gold）；当前不提供，避免未定义视觉值。
6. 最终是否公开，还是作为 ArchiveCover 内部预设。
