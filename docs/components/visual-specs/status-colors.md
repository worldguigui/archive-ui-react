# 状态色视觉规范（M1）

[文档导航](../../README.md)

> 状态：明暗两套取值已确认并写入主题 Token。
> 截图：[status-colors.png](../assets/visual/status-colors.png)

![状态色暗/亮主题对比](../assets/visual/status-colors.png)

## 1. 语义方向（已确认）

| 语义 | 色彩方向 | 用途 |
| --- | --- | --- |
| success | Moss | 成功、正常、完成 |
| warning | Antique Gold | 警告、待处理、需要注意 |
| danger | Oxide | 错误、危险、失败 |
| info | Fog Blue | 信息、说明、通知 |

约束：

- 低至中等饱和度；不使用荧光绿、艳黄、纯红、亮蓝。
- Moss 与 Antique Gold 必须有明显色相差异。
- Oxide 偏锈红/砖红；Fog Blue 偏灰蓝。
- 优先小面积：图标、文字、边框、浅色背景；不默认大面积高饱和填充。
- 不能只靠颜色表达状态；必须有文字或图标。

## 2. 取值（暗色主题）

| 语义 | text | bg | border | text/bg | text/panel | border/panel |
| --- | --- | --- | --- | --- | --- | --- |
| success | `#C3CBB4` | `#2B3228` | `#7C8A68` | 7.88 | 9.33 | 4.24 |
| warning | `#D8B77F` | `#3A2F22` | `#B18A55` | 6.83 | 8.20 | 4.95 |
| danger | `#E09A7C` | `#3B2621` | `#B25C3E` | 6.12 | 6.77 | 3.35 |
| info | `#AFC2CC` | `#28323A` | `#6F8797` | 7.10 | 8.50 | 4.16 |

- panel 基准：`--au-color-bg-elevated`（`#29221E`）。
- text/bg 与 text/panel 均 ≥ 4.5；border/panel 均 ≥ 3。

## 3. 取值（亮色主题）

| 语义 | text | bg | border | text/bg | text/panel | border/panel |
| --- | --- | --- | --- | --- | --- | --- |
| success | `#4E5B42` | `#E8ECDF` | `#7A8767` | 6.03 | 6.54 | 3.46 |
| warning | `#7A5A28` | `#F4EAD8` | `#8A6B3E` | 5.30 | 5.71 | 4.46 |
| danger | `#8C3E26` | `#F4E4DC` | `#B25C3E` | 5.99 | 6.70 | 4.22 |
| info | `#3F5563` | `#E6EDF0` | `#6F8797` | 6.59 | 7.05 | 3.39 |

- panel 基准：`--au-color-bg-elevated`（`#F8F3E7`）。
- 亮色主题没有直接反转暗色值；text 与 `--au-ink-black` 成比例压深，bg 为低饱和浅色。

## 4. 与 Token 的关系

正式语义名：

```text
--au-color-status-success-text / -bg / -border
--au-color-status-warning-text / -bg / -border
--au-color-status-danger-text / -bg / -border
--au-color-status-info-text / -bg / -border
```

- 源色关系：success ← Moss；warning ← Antique Gold；danger ← Oxide；info ← Fog Blue。
- 明暗主题分别映射，不共享同一组值。
- 不直接用 Primitive 作为组件颜色；必须经过 Semantic 层。
- 与 `--au-color-accent-primary`（Oxide）和 `--au-color-accent-gold`（Gold）同源，因此状态与强调色的区分依赖上下文、文案、图标和面积，不能只靠色相。

## 5. Disabled 检查

截图底部包含禁用按钮与禁用字段：

| 主题 | text | bg | border | text/bg |
| --- | --- | --- | --- | --- |
| 暗 | `#8B8377` | `#211D1A` | `#3A332E` | 4.47 |
| 亮 | `#766A59` | `#EDE6D7` | `#C9BCA6` | 4.25 |

- 禁用态仍保留可读文本，不采用“灰到看不见”的做法。
- 禁用态不使用 danger 色，避免“禁用但仍像错误”。
- 该组值已写入 `--au-color-*-disabled`。

## 6. 组件映射

| 组件 | 用法 | 截图覆盖 |
| --- | --- | --- |
| Badge | `tone="success/warning/danger/info"`，小面积描边/浅底 | 是 |
| Alert | 左侧状态标记 + 标题/正文，浅色背景 | 是 |
| Toast | 左侧细线/图标 + 标题/描述 | 是 |
| Input/Select/DatePicker | `invalid` 使用 danger 子集 | 否 |
| ArchiveStamp | 印章“作废/拒绝”使用 danger 子集 | 否 |
| Button/IconButton | `tone="danger"` 使用 danger 子集 | 否 |

**Tag 不使用状态 tone**；Tag 的 tone 仍是分类/强调。状态使用 Badge/Alert/Toast/ArchiveStamp。

## 7. 验收检查

- [ ] 暗/亮主题下 text/bg 对比度 ≥ 4.5；border 可见。
- [ ] Success 与 Warning 在缩略图尺寸仍可区分。
- [ ] Danger 不呈现纯红；Info 不呈现科技亮蓝。
- [ ] 状态不只依赖颜色；有标题/图标。
- [ ] 小面积使用；没有大面积高饱和填充。
- [ ] Disabled 状态不误用 danger。

## 8. 原型评审问题（历史）

1. 是否接受 Moss / Fog Blue 作为小面积状态色（现有规范把它们归为场景色）。
2. 亮色 warning 的 border 是否足够明显（当前 `#8A6B3E`，对比度 4.46）。
3. 暗色 danger border 对比度 3.35，是否偏弱。
4. 状态浅底在亮色主题是否过于“粉彩”。
5. 是否需要为状态色提供独立 hover/active 值（当前未定义）。
