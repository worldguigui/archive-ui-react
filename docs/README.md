# 文档导航

[项目首页](../README.md) · [运行 Playground](playground.md) · [查看组件](components/README.md) · [完整清单](components/inventory.md)

先按要做的事选入口。**已实现**可直接导入，**验证组件**用于测试工程链路，**草案**和**原型**只描述候选方案。

| 我想做什么 | 从这里开始 | 继续查阅 |
| --- | --- | --- |
| 看样式、试交互 | [启动与页面说明](playground.md) | [M1 示例与参数](components/README.md) |
| 在项目中接入 | [安装与使用](../README.md) | [主题和 Token](components/tokens.md) · [包结构](architecture.md) |
| 调整颜色、字体和版面 | [设计语言](design-system.md) | [视觉评审与截图](components/visual-specs/README.md) |
| 调整纹理和照明 | [五层渲染模型](rendering-system.md) | [哑光](materials/plain.md) · [纸面](materials/paper.md) · [胶片](materials/film.md) |
| 开发和测试组件 | [开发流程](development.md) · [组件规范](component-guidelines.md) | [API 约定](components/api-conventions.md) · [依赖图](components/dependency-map.md) · [导出策略](components/export-strategy.md) |
| 确认后续范围 | [里程碑](components/implementation-plan.md) | [待确认项](components/open-questions.md) · [组件系统](components/README.md#组件系统) |

## 决策与历史

需要追溯原因时再读这些记录。历史文档中的进度描述以当时为准，当前能力见[组件清单](components/inventory.md)，实际导出见[源码入口](../src/index.ts)。

- 渲染与材质　[001 五层模型](decisions/001-五层渲染模型与构成材质解耦.md) · [002 主题与图源](decisions/002-材质基色与主题成对图源归主题层.md) · [003 胶片混合](decisions/003-film真实乳剂位图与multiply混合.md)
- 装饰与视觉　[004 装饰层](decisions/004-装饰走L4构成体系不占伪元素槽.md) · [005 视觉基线](decisions/005-视觉基线冻结决议.md) · [006 排版与操作层次](decisions/006-排版与操作层次.md)
- 组件范围　[Q1–Q18 工程决策](components/decisions-q1-q18.md) · [设计阶段一致性审查](components/consistency-review.md) · [版本变更](../README.md#版本变更)
