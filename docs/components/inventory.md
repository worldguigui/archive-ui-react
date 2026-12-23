# 组件清单与职责定义

[组件手册](README.md) · [文档导航](../README.md)

> M1 已实现。M2–M4 为设计范围，Panel 另有验证版。
> 原始任务书 56 个候选；Q6 新增 `RadioGroup` 后共 **57 个条目**：
> **54 个公开或候选** + **3 个不公开条目**（ArchiveLabel 合并、ImageLayer/PaperSheet 内部化）。
> `FilmFrame` 为公开候选，最终视觉待确认。

## M1 · 基础组件（10）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Button | Primitive | **已实现（M1）** | 有可见文本的操作/提交按钮 | [button.md](./general/button.md) |
| IconButton | Primitive | **已实现（M1）** | 纯图标操作，必须有可访问名称 | [icon-button.md](./general/icon-button.md) |
| Typography | Foundation | **已实现（M1）** | 四角色字体与有限排版变体 | [typography.md](./general/typography.md) |
| Badge | Primitive | **已实现（M1）** | 计数/圆点状态标记 | [badge.md](./general/badge.md) |
| Tag | Primitive | **已实现（M1）** | 分类与筛选标签；含 `archive` 变体 | [tag.md](./general/tag.md) |
| Divider | Primitive | **已实现（M1）** | 结构线/装饰线分隔 | [divider.md](./general/divider.md) |
| Spinner | Primitive | **已实现（M1）** | 不确定进度指示 | [spinner.md](./general/spinner.md) |
| Skeleton | Primitive | **已实现（M1）** | 加载占位骨架 | [skeleton.md](./general/skeleton.md) |
| Avatar | Primitive | **已实现（M1）** | 图片/首字母/错误回退的身份头像 | [avatar.md](./general/avatar.md) |
| Tooltip | Composite | **已实现（M1）** | hover/focus 的补充文本浮层 | [tooltip.md](./general/tooltip.md) |

## M2 · 表单组件（11）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Input | Primitive | 公开草案 | 原生单行文本输入 + `prefix/suffix` | [input.md](./form/input.md) |
| Textarea | Primitive | 公开草案 | 原生多行文本输入 | [textarea.md](./form/textarea.md) |
| Checkbox | Primitive | 公开草案 | 布尔多选 + 半选 | [checkbox.md](./form/checkbox.md) |
| RadioGroup | Composite | 公开草案（Q6 新增） | 管理单选 name/value/键盘/状态 | [radio.md](./form/radio.md) |
| RadioGroupItem | Primitive | 公开草案（替代旧 Radio） | 组内互斥选项 | [radio.md](./form/radio.md) |
| Switch | Primitive | 公开草案 | 即时生效的开/关状态 | [switch.md](./form/switch.md) |
| Select | Composite | 公开草案 | 自定义外观的单选 listbox + 隐藏 input | [select.md](./form/select.md) |
| NumberInput | Primitive | 公开草案 | 数值输入/步进/边界 + `prefix/suffix` | [number-input.md](./form/number-input.md) |
| Slider | Primitive | 公开草案 | 单值范围选择 | [slider.md](./form/slider.md) |
| DatePicker | Composite | 公开草案 | 本地日历日期选择（`YYYY-MM-DD`） | [date-picker.md](./form/date-picker.md) |
| FormField | Composite | 公开草案 | `FormField.Label/Control/Description/Error` 关联 | [form-field.md](./form/form-field.md) |

## M3 · 反馈与浮层（9）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Dialog | Composite | 公开草案 | 通用模态对话框 | [dialog.md](./feedback/dialog.md) |
| AlertDialog | Composite | 公开草案 | 必须明确确认/取消的模态 | [alert-dialog.md](./feedback/alert-dialog.md) |
| Popover | Composite | 公开草案 | 非模态任意内容浮层 | [popover.md](./feedback/popover.md) |
| DropdownMenu | Composite | 公开草案 | trigger 打开的菜单浮层 | [dropdown-menu.md](./feedback/dropdown-menu.md) |
| ContextMenu | Composite | 公开草案 | 指针位置打开的菜单 | [context-menu.md](./feedback/context-menu.md) |
| Toast | Composite/System | 公开草案（Q7） | `ToastProvider` + `useToast` 通知队列 | [toast.md](./feedback/toast.md) |
| Alert | Composite | 公开草案 | 内联持久的提示/警告/错误 | [alert.md](./feedback/alert.md) |
| Progress | Primitive | 公开草案 | 确定/不确定进度 | [progress.md](./feedback/progress.md) |
| Accordion | Composite | 公开草案 | 可展开/收起的内容区块 | [accordion.md](./feedback/accordion.md) |

## M3 · 导航（6）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Tabs | Composite | 公开草案 | 同页互斥视图切换 | [tabs.md](./navigation/tabs.md) |
| Breadcrumb | Composite | 公开草案 | 层级路径导航 | [breadcrumb.md](./navigation/breadcrumb.md) |
| Pagination | Composite | 公开草案 | 数据集分页 | [pagination.md](./navigation/pagination.md) |
| Menu | Composite | 公开草案 | 常驻命令菜单 | [menu.md](./navigation/menu.md) |
| NavigationMenu | Composite | 公开草案 | 站点级导航 + 浮层面板 | [navigation-menu.md](./navigation/navigation-menu.md) |
| Steps | Composite | 公开草案 | 流程阶段与当前进度 | [steps.md](./navigation/steps.md) |

## M3 · 数据展示（10）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Card | Composite | 公开草案 | 媒体/标题/描述/操作的内容卡片 | [card.md](./data-display/card.md) |
| Panel | Composite | 验证版可用，正式版为草案 | 带材质/标题/页脚的区域表面 | [panel.md](./data-display/panel.md) |
| List | Composite | 公开草案 | 一维同构内容/链接列表 | [list.md](./data-display/list.md) |
| Table | Composite | 公开草案 | 二维数据、列定义、选择/排序状态 | [table.md](./data-display/table.md) |
| Timeline | Composite | 公开草案 | 时间序列事件 | [timeline.md](./data-display/timeline.md) |
| Empty | Primitive | 公开草案 | 无数据状态 | [empty.md](./data-display/empty.md) |
| Descriptions | Composite | 公开草案 | 标签—值对 | [descriptions.md](./data-display/descriptions.md) |
| Image | Primitive | 公开草案 | 比例/处理/图注/回退图片 | [image.md](./data-display/image.md) |
| Statistic | Composite | 公开草案 | 单值指标 + 格式化/趋势 | [statistic.md](./data-display/statistic.md) |
| Tree | Composite | 公开草案 | 层级展开/单选 | [tree.md](./data-display/tree.md) |

## M4 · 档案特色（11）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| ArchiveCard | Archive | 公开草案 | 固定档案字段的记录卡 | [archive-card.md](./archive/archive-card.md) |
| ArchivePanel | Archive | 公开草案 | 卷宗/章节容器 | [archive-panel.md](./archive/archive-panel.md) |
| ArchiveHeader | Archive | 公开草案 | 可复用档案头部 | [archive-header.md](./archive/archive-header.md) |
| ArchiveMetadata | Archive | 公开草案（Q10） | 独立档案字段键值组件；内部可复用 Descriptions | [archive-metadata.md](./archive/archive-metadata.md) |
| ArchiveStamp | Archive | 公开草案 | 状态印章 | [archive-stamp.md](./archive/archive-stamp.md) |
| ArchiveLabel | Archive | **不公开：并入 Tag** | 能力由 `Tag variant="archive"` 承载 | [archive-label.md](./archive/archive-label.md) |
| ArchiveCover | Archive | 公开草案 | 封面图 + 标题/印章/遮罩 | [archive-cover.md](./archive/archive-cover.md) |
| ArchiveIndex | Archive | 公开草案 | 编目索引/目录 | [archive-index.md](./archive/archive-index.md) |
| ImageLayer | Archive（视觉能力） | **不公开：内部** | 图片处理叠加层 | [image-layer.md](./archive/image-layer.md) |
| FilmFrame | Archive | **公开候选（视觉待确认）** | 胶片齿孔画框 + children 布局 | [film-frame.md](./archive/film-frame.md) |
| PaperSheet | Archive（视觉能力） | **不公开：内部** | paper 纸张表面预设 | [paper-sheet.md](./archive/paper-sheet.md) |

## 统计

| 类别 | 数量 |
| --- | --- |
| 原始候选 | 56 |
| Q6 新增 | 1（RadioGroup） |
| 文档条目总数 | 57 |
| 公开或候选 | 54（含 FilmFrame 公开候选） |
| 不公开条目 | 3（ArchiveLabel 合并；ImageLayer、PaperSheet 内部化） |

> `ToastProvider` + `useToast` 是 Toast 的公开入口，不额外计为两个组件条目。`RadioGroupItem` 替代原候选 `Radio`，`RadioGroup` 为 Q6 新增。

## 仍需视觉确认的条目

- FilmFrame：是否正式公开及视觉形态。
- Tag `variant="archive"`：最终视觉。
- Panel `variant="editorial"`：最终视觉。

状态色已确认，[查看取值与对比度](visual-specs/status-colors.md)。
