# 阶段一视觉决策原型

> 日期：2026-11-29
> 状态：状态色已进入正式主题。其余三项均为评审原型。[返回组件手册](../README.md)

## 1. 原型入口

- Playground 页面：`playground/src/pages/VisualSpecPage.tsx`
- 原型样式：`playground/src/pages/visual-spec.css`
- 截图目录：[assets/visual](../assets/visual/)（完整页面：[overview.png](../assets/visual/overview.png)）
- 原型服务：`pnpm dev` → 顶部导航 **Visual Spec**

所有状态色、Editorial 参数、图片处理参数都是**页面局部原型值**，不修改 `src/styles` 中已冻结的 Token、材质或组件样式。

## 2. 四项决策文档

| 文档 | 内容 | 截图 |
| --- | --- | --- |
| [status-colors.md](./status-colors.md) | 状态色取值、明暗主题、对比度、Badge/Alert/Toast | [status-colors.png](../assets/visual/status-colors.png) |
| [panel-editorial.md](./panel-editorial.md) | Default vs Editorial 信息结构、排版参数 | [panel-editorial.png](../assets/visual/panel-editorial.png) |
| [image-treatment.md](./image-treatment.md) | Original / Archival / Film 成像差异 · [图片嵌入预案](image-recipe.md) | [image-treatment.png](../assets/visual/image-treatment.png) · [detail](../assets/visual/image-treatment-detail.png) |
| [film-frame.md](./film-frame.md) | 齿孔、内缩、帧号与小尺寸降级 | [film-frame.png](../assets/visual/film-frame.png) |

## 3. 总体原则

- 参考的是出版物式排版、图片优先、材质差异与信息节奏，不复制参考作品的图标、界面结构或素材。
- 状态色用于功能信息；Editorial 用于信息组织；Image Treatment 用于图片成像；FilmFrame 只提供外部承载框架。
- 四者互相独立：FilmFrame 不处理图片，Image Treatment 不提供容器，Editorial Panel 不依赖状态色。
- 图片素材为本次原型自制的 SVG 场景（人物/风景/插画），不包含第三方素材。

## 4. 已知边界

- 截图使用 Chromium、1440px 视口、1x/2x 两种比例；实际显示受系统字体与缩放影响。
- 原型中的 CSS filter 只用于视觉评审；正式实现需评估性能与资产化方案。
- Editorial 视觉、Image Treatment 强度、FilmFrame 形态均需人工确认后才能冻结。
