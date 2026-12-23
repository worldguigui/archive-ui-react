# FilmFrame

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：**Q9 已确认：公开候选组件；视觉原型已完成，最终形态待确认。**
> 原型见 [visual-specs/film-frame.md](../visual-specs/film-frame.md) 与 [截图](../assets/visual/film-frame.png)。
> 若视觉评审认为只是 CSS 装饰，可回退为 `ArchiveCover frame="film"` 内部预设。

## 1. 职责与判断

FilmFrame 在任意内容外绘制胶片齿孔画框与帧号，模拟底片条；同时提供 orientation / inset / frameNo 的布局契约。

Q9 判断依据：

- 它不是单纯的材质效果，而是可包裹任意内容的布局框架；具备独立内容承载能力。
- 它仍然高度视觉化，最终齿孔样式、留白、帧号排版需要视觉确认。
- 若只提供 `ArchiveCover frame="film"`，会限制它在海报、档案封面之外的使用；因此保留公开候选。

## 2. 使用边界

在任意展示内容外绘制胶片画框。它解决的是“展示位需要胶片叙事框架”的问题；不承担图片处理（treatment）、标题排版或交互。

**适用**：档案封面、展览海报位、影像展示。
**不适用**：普通内容容器（用 Panel/Card）、图片处理（用 Image/ArchiveCover treatment）、装饰边框（等待 decoration API）。

## 3. Props 草案

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | **必填** | 被框住的内容 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 画框尺寸与齿孔/帧号降级 |
| `frameNo` | `string` | — | 可选帧号；小尺寸自动隐藏 |
| `inset` | `boolean` | `true` | 内容是否内缩留出画框 |

```tsx
import type { HTMLAttributes, ReactNode } from 'react';

export type FilmFrameSize = 'xs' | 'sm' | 'md' | 'lg';

export interface FilmFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: FilmFrameSize;
  frameNo?: string;
  inset?: boolean;
}
```

V1 只做水平齿孔（左右两侧）。`orientation` 与 `tone="gold"` 暂不提供，待视觉规范确认后再加；不用未定义的视觉值占位。

## 4. 语义与风险

- 根节点是布局容器，不是图片；没有 role，语义由 children 决定。
- 齿孔资产需要在不同尺寸下保持比例；任意 children 可能破坏画框比例。
- 内容溢出/滚动时，画框如何裁剪需定义：V1 建议内容在画框内裁切，不允许画框随内容无限拉伸。
- `frameNo` 是叙事文本；默认作为纯装饰（aria-hidden），若承载信息需调用方提供可访问文本。
- ArchiveCover 内部可复用 FilmFrame；不得让两个入口产生不同视觉规则。

## 5. 视觉约束

- 齿孔条是 L4 构成资产，不继承面板材质纹理；不得占用 `::before` / `::after`。
- 画框背景近黑但非纯黑；边框低对比；不使用金属装饰。
- 图片与齿孔之间必须有明确内缩；不得让图片贴齿孔。
- 齿孔尺寸/间距统一；小尺寸按 `size` 降级，不能拥挤或重叠。
- frameNo 使用 numeric 字体，位置固定在图片下方/边缘；小尺寸隐藏。
- 不烘焙暗角；暗角属于图片处理层。
- 不播放胶片抖动动画；仪式性动效另立项。

具体原型参数见 [visual-specs/film-frame.md](../visual-specs/film-frame.md)：画框背景 `#151310`、边框 `1px rgba(232,224,209,.15)`、齿孔 `9×14px`、内缩 `5px`、帧号 `8px`。这些是候选值，不写入 Token。

## 6. 与 ArchiveCover 的关系

- `ArchiveCover frame="film"` 复用 FilmFrame，加载齿孔/画框资产。
- 两者共享同一视觉实现，避免两套齿孔规则。
- 资产路径与尺寸由视觉规范控制；调用方只选择 `frame` 预设或直接使用 FilmFrame。
- 画框与 `treatment="film"` 是正交的：可以只加画框不调色，也可以只调色不加画框；默认组合需视觉确认。
- FilmFrame 不处理图片颜色/颗粒/暗角；不得与 Image Treatment 混为一套参数。

## 7. 无障碍

- 装饰齿孔/画框 `aria-hidden`；frameNo 默认装饰性，若承载信息需调用方提供文本。
- children 的阅读顺序不受画框影响。
- 不添加 tabIndex；画框不可交互。
- 高对比模式下装饰可隐藏，但内容保留。

## 8. 边界情况

- 内容为空：仍绘制空画框；建议调用方避免。
- 超长内容：画框不无限拉伸；内部滚动/裁剪需定义。
- 极小尺寸：齿孔不可辨；低于阈值时隐藏装饰，只保留内容。
- 嵌套 FilmFrame：禁止；会造成双重画框。
- 打印：装饰资产可能失真；不承诺。

## 9. 结论与待确认

- Q9：**公开候选**，进入组件清单；最终视觉待确认后才算正式公开。
- 需要确认：齿孔形态、画框厚度、内容内缩量、帧号位置、竖版/横版规则、小尺寸降级。
- 若视觉评审认为它只是皮肤，可回退为 `ArchiveCover frame="film"` 内部预设，并从公开导出删除。
