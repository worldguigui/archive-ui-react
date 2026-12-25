# plain 材质规范

[文档导航](../README.md) · [样张](../components/assets/visual/material-plain.png) · [档位依据](../decisions/010-哑光和胶片的纹理强度.md)

> 哑光底材 · 强度等级 0–1 · 功能面板、密集信息区用。
> 类定义：`src/styles/materials/plain.css`

## 视觉目标

哑光面沿用[组件的明暗关系](../decisions/008-插画与组件的明暗关系.md)，保留各向同性微颗粒和低频纵深。
区别于 paper / film 的锚点：无身份色温、无结构叙事、无光照响应——
"看不见的材质"，克制即其身份。

## 参数总表

| 参数 | 值 | 权威来源 |
| --- | --- | --- |
| 基色 | `--au-color-ground`（无环境色时暗 `#292825` / 亮 `#faf5ec`） | 语义层（主题） |
| 氛围层（L1 子层） | `--au-surface-light`，沿 122° 由亮到暗，日景减轻阴影 | 语义层（主题） |
| 纹理资产 | `plain-matte.svg`（512 可平铺，双层：纵深斑驳 + gamma 压制微颗粒） | tokens 登记 |
| 显示形态 | 固有尺寸 · `repeat` | 入口默认 |
| 纹理档位 | `暗 0.24 / 亮 0.16 × --au-texture-scale` | 主题档位 |
| 混合模式 | `normal`（alpha 调制层） | 入口默认 |
| 暗角 | `0`（无光照响应） | 材质类 |

## 消费入口

```
--au-material-base              ← 语义层 ground
--au-material-atmosphere-image  ← 纵深渐变
--au-material-grain-image       ← --au-texture-plain-grain-image
--au-texture-grain-opacity      ← 暗 0.24 / 亮 0.16 × scale
--au-material-vignette-opacity  ← 0
```

## 组合与边界

- 密集信息区（表格、表单）默认材质；配装饰趋零（维度 07 高密度区规范）；
- 作为"构成先行"的中性画布：构成稿与维度归因实验均以 plain 为基座。
