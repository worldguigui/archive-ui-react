# Panel Editorial 视觉规范（原型候选）

[文档导航](../../README.md)

> M3 已实现。[查看图录](http://localhost:5173/#components/card)。下方保留原型参数作为对照。
> 截图：[panel-editorial.png](../assets/visual/panel-editorial.png)

![Default 与 Editorial 对比](../assets/visual/panel-editorial.png)

## 1. 定位

`Panel variant="editorial"` 是具有出版物式排版结构的信息容器，用于档案报告、信息摘要、数据记录、专题内容。

它和 Default 的区别来自**内容组织与留白节奏**，不是换颜色、加角饰或加阴影。

## 2. 截图观察

- Default：18px 内边距、18px 标题、单一正文区、底部一条细线；结构简单，不强调出版物层级。
- Editorial：栏目眉题 + 主标题 + 编号/日期/分类元信息 + 蚀刻分隔线 + 正文 + 保存状况旁注 + 页脚。
- 两者使用同一表面色系；Editorial 使用 `bg-elevated` 与更宽的 24/26px 内边距，但没有金角、印章、厚边框或外阴影。
- 暗色与亮色主题均保持相同的信息层级，只做主题映射。

## 3. Editorial 结构

| 区域 | 内容 | 视觉参数（原型） |
| --- | --- | --- |
| Eyebrow | 栏目/英文/年份 | 9px / numeric / 0.2em / uppercase / accent-gold |
| Title | 主标题 | 30px / display / 600 / 1.1 / 0.03em |
| Meta | 编号、日期、分类 | 9px / numeric / 0.12em / uppercase / secondary |
| Rule | 细分隔线 | 1px / `--au-gradient-etch-line` / 0.75 opacity |
| Body | 正文 | 13px / editorial / 1.8 / secondary |
| Note | 保存状况等辅助信息 | 10px / UI / 左侧 1px metal 线 / secondary |
| Footer | 复核日期、部门 | 9px / numeric / 0.1em / 上方 hairline |

Default 参数：

- 18px padding；18px title；13px/1.75 body；10px numeric footer；无 eyebrow/meta/note。
- 相同 hairline 边框与底部结构线，不使用额外装饰。

## 4. 可选性

- 不强制每个 Editorial Panel 都显示英文眉题、编号或日期。
- 没有 eyebrow/meta 时，标题与正文仍然成立；留白相应收紧。
- 不强制底部 note/footer；没有时内容直接结束。
- 不使用固定模板填充空洞字段。

## 5. API 映射

现有 Panel 草案：

```tsx
<Panel
  variant="editorial"
  eyebrow="ARCHIVE / 1972"
  title="雨夜来信"
  meta="AR-1972-031 · 1972.11.03 · PRIVATE CORRESPONDENCE"
  footer="最后复核 1984.06.17"
>
  ...
</Panel>
```

建议新增两个可选 prop：

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `eyebrow` | `ReactNode` | 仅 editorial 渲染；栏目/辅助标题 |
| `meta` | `ReactNode` | 仅 editorial 渲染；编号/日期/分类行 |

- `title`、`subtitle`、`children`、`footer` 保持现有语义。
- `header` 仍可完全覆盖头部；提供 header 时忽略 eyebrow/title/meta。
- `eyebrow`/`meta` 在 default variant 下不渲染，开发环境提示；避免把 default 变成“半个 editorial”。
- 不新增 `template`、`layout`、`ornament` 等模板化 props。

## 6. Token 关系

- 表面：`--au-color-bg-elevated`（editorial）/ `--au-color-bg-surface`（default）。
- 边框：`--au-color-border-subtle` hairline。
- 分隔：`--au-gradient-etch-line`（已有，不新增）。
- 文字：`--au-color-text-primary`、`--au-color-text-secondary`、`--au-color-accent-gold`。
- 间距：原型 px 值需在实现时映射到 spacing Token 或组件局部变量；不新增全局排版 Token 之前，不得把 30px 等硬编码散落到组件。
- 不使用 paper/film 强材质；Editorial 是信息组织，不是展示海报。

## 7. 尚存审美问题

1. 30px 主标题在窄容器中是否过大；是否需要 `size` 或容器查询。
2. Eyebrow 的 gold 是否过强；是否需要 secondary 默认。
3. Note 的左侧 metal 线是否保留。
4. Footer 的双端信息（日期/部门）是否必要。
5. Default 与 Editorial 使用不同背景层级（surface/elevated）是否合适，还是应保持同层级仅靠排版区分。
6. 是否真的需要 `eyebrow` / `meta` props，还是应由 `header` 插槽组合。
