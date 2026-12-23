# Panel

[组件手册](../README.md) / [完整清单](../inventory.md) / [本地预览](http://localhost:5173/#components/panel)

> 状态：接口草案，待评审。M3 数据展示 / 表面容器。
> [现有验证组件](../../../src/components/data-display/Panel/Panel.tsx) 支持 title、footer、material、corners、children 和原生 section 属性。下方为 M3 正式版草案，差异见[一致性审查](../consistency-review.md)。

```tsx
<Panel title="卷宗" material="paper" corners footer="档案编号 001">内容区域</Panel>
```

通用表面容器：提供材质、标题栏、内容区与页脚，承担页面分区与档案表面视觉。它解决的是“内容需要一个有边界、有材质、有层级标题的容器”的问题。

- **使用场景**：页面分区、侧栏、档案内容块、带标题的列表容器。
- **不适用**：带媒体/操作的内容卡片（用 Card）；档案记录（用 ArchivePanel/ArchiveCard）；浮层（用 Dialog/Popover）；纯布局网格（用普通 div）。
- **区别**：Panel 是区域容器；Card 是内容卡片；ArchivePanel 是档案卷宗容器。

## 预期用法

```tsx
<Panel title="馆藏摘要" footer="AR-1972-031">
  <Typography variant="body">...</Typography>
</Panel>

<Panel
  variant="editorial"
  eyebrow={<>ARCHIVE / 1972<span>VOL. 03</span></>}
  title="雨夜来信"
  meta="AR-1972-031 · 1972.11.03 · PRIVATE CORRESPONDENCE"
  footer={<>最后复核 1984.06.17<span>ARCHIVE DEPT.</span></>}
>
  ...
</Panel>

<Panel title="来源说明" material="paper" corners padding="lg" headingLevel={2}>
  ...
</Panel>

<Panel header={<CustomHeader />} bordered={false} elevation="none">
  ...
</Panel>
```

<details>
<summary>适用边界</summary>

- 不提供媒体槽、操作区、可点击行为；这些属于 Card。
- 不自动设置标题层级语义以外的布局；不负责页面网格。
- 不提供任意材质自定义；只能选择 `plain/paper/film` 预设与强度。
- Q4 已确认：删除含义模糊的 `tier`；视觉差异使用 `variant`。V1 只保留 `default` / `editorial` 两个变体，editorial 的具体视觉待确认。
- `corners` 是装饰 API 前的过渡开关，不是完整装饰系统。

</details>

## Props

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `title` | `ReactNode` | — | 标题；`Omit` 原生 title |
| `subtitle` | `ReactNode` | — | 标题旁/下方辅助文本 |
| `eyebrow` | `ReactNode` | — | editorial 专用栏目/辅助标题；default 不渲染 |
| `meta` | `ReactNode` | — | editorial 专用编号/日期/分类行；default 不渲染 |
| `header` | `ReactNode` | — | 完全自定义头部；提供时忽略 title/subtitle/eyebrow/meta |
| `footer` | `ReactNode` | — | 底部区域 |
| `children` | `ReactNode` | — | 内容 |
| `variant` | `'default' \| 'editorial'` | `'default'` | 视觉结构变体；editorial 视觉细节待确认 |
| `material` | `SurfaceMaterial` | `'plain'` | 材质预设 |
| `padding` | `'none' \| 'sm' \| 'md' \| 'lg'` | `'md'` | 内容区留白 |
| `bordered` | `boolean` | `true` | hairline 边框 |
| `elevation` | `'none' \| 'soft' \| 'deep'` | `'soft'` | 阴影层级 |
| `corners` | `boolean` | `false` | 四角装饰（过渡 API） |
| `interactive` | `boolean` | `false` | 启用 hover 边框提亮/暖光；不添加交互语义 |
| `as` | `'section' \| 'article' \| 'div' \| 'aside'` | `'section'` | 根语义 |
| `headingLevel` | `HeadingLevel` | `3` | 标题标签级别 |
| `textureIntensity` | `number` | `1` | 0–2 纹理强度 |
| `lightingIntensity` | `number` | `1` | 0–2 光影强度 |

<details>
<summary>展开 TypeScript 定义</summary>

```tsx
import type { HTMLAttributes, ReactNode } from 'react';
import type { HeadingLevel, SurfaceMaterial } from '../api-conventions';

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  meta?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  variant?: 'default' | 'editorial';
  material?: SurfaceMaterial;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  elevation?: 'none' | 'soft' | 'deep';
  corners?: boolean;
  interactive?: boolean;
  as?: 'section' | 'article' | 'div' | 'aside';
  headingLevel?: HeadingLevel;
  textureIntensity?: number;
  lightingIntensity?: number;
}
```

</details>

## 事件与状态

- 无自定义事件；原生事件透传到根。
- 状态：Default、Hover（仅 `interactive`）、Focus-within（仅 `interactive`）、Selected（无内置；由调用方样式）。
- 不提供 disabled/loading；内容加载用 Skeleton/Spinner。
- Q5 已确认：普通 Panel 默认无 hover；`interactive` 默认 `false`。只有 Panel 明确承担交互职责时才开启，且仍不添加 role/tabIndex/键盘行为；可点击内容应使用 Card + 链接/按钮或自行提供语义。

## 视觉

- 三材质与强度规则见 `surface-system.md`；默认 plain。
- `paper` 适合档案内容、信件；`film` 只用于展示型表面，长正文禁用。
- `variant="default"`：功能型面板，18px padding、18px 标题、13px/1.75 正文；结构简单。
- `variant="editorial"`：出版物式面板，24/26px padding、9px 栏目眉题、30px 主标题、9px numeric 元信息、1px 蚀刻分隔线、13px/1.8 正文、可选旁注与页脚。
- editorial 不使用金角、印章、厚边框或外阴影；不用颜色差异冒充排版差异。
- 参数与截图见 [visual-specs/panel-editorial.md](../visual-specs/panel-editorial.md)。
- 标题使用 display 字体/古金或主文本；subtitle 使用 caption/secondary。
- 头部与内容之间用结构线/蚀刻线分隔；页脚使用 UI/caption 字体。
- `elevation` 只映射 `--au-shadow-soft/deep`；`none` 不使用阴影。
- 嵌套 Panel 不得重复高强度材质；内层应降为 plain 或由视觉规范决定。
- 正式 API 默认无 hover 发光；`interactive` 才启用，Q5 已确认。

## 组合与扩展

- 与 FormField、Table、List、Empty 自由组合；不内置内容布局。
- 需要媒体/操作/链接卡片时改用 Card；需要档案编号/分类/印章时改用 ArchivePanel。
- 不提供 `headerActions`；用 `header` 自定义或在内容中组合。
- 不提供任意装饰 props；等待 decoration API。

## 无障碍

- 根默认 `<section>`；可作为 landmark，但必须有可访问名称（标题或 aria-label）。
- 标题渲染为 `h{headingLevel}`，不得跳级；调用方负责页面大纲。
- `title` 存在时生成 `aria-labelledby`；自定义 `header` 时由调用方负责。
- `footer` 是 `<footer>`；不要在一个页面重复使用过多 landmark（section 无名称时不会成为 landmark）。
- 装饰角饰 `aria-hidden`。
- `interactive` 不改变语义；不要让用户误以为可点击。

<details>
<summary>边界情况</summary>

- `header` 与 `title`/`eyebrow`/`meta` 同时提供：header 优先，开发环境警告。
- `eyebrow`/`meta` 在 default variant 下不渲染，开发环境提示；不要让 default 变成半个 editorial。
- 空标题：不渲染 header 区域；不要渲染空 header。
- 内容为空：允许，但空容器没有提示；需要 Empty。
- 超长标题：换行；不挤压关闭/操作（Panel 无操作）。
- film + 长正文：可读性风险；文档禁止用于长正文，不强制运行时报错。
- 强度越界/NaN：钳制 0–2 并警告。
- 嵌套 Panel：内层材质默认降级由调用方负责；组件不自动改 material。
- 无边框 + corners：角饰仍可显示，但可能悬空；需视觉确认。

</details>

<details>
<summary>依赖与实现注意</summary>

- 无组件依赖；共享内部 Surface 绘制机制（建议）。
- 必须复用现有槽位结构（Base/Texture/Lighting），不得为 Panel 重写一套材质。
- `title` 已 Omit 原生属性；不要同时暴露原生 title tooltip。
- `tier` 已删除（Q4）；不要恢复该名称。`variant="editorial"` 已有原型，最终视觉仍待人工确认。
- `corners` 未来迁移到 decoration API，需保留兼容策略。

</details>
