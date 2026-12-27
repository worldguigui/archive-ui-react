# 组件清单与职责定义

[组件手册](README.md) · [文档导航](../README.md)

> 当前共 101 个公开条目。原来的档案业务组件保留为页面示例。见[迁移指南](common.md)。

## [SideMenu · 可折叠导航](navigation/side-menu.md)（1）

## [M5 · 复合表单](advanced.md)（6）

DateRangePicker、DateTimePicker、TreeSelect、Transfer、Rate、InputGroup

## [M6 · 数据与交互](advanced.md)（7）

VirtualList、VirtualTable、InfiniteScroll、ImagePreview、Watermark、Tour、Mentions

## [M7 · 应用布局](advanced.md)（8）

Layout、Header、Aside、Main、Footer、PageHeader、Affix、Resizable

## [M8 · 美术系统](advanced.md)（1）

FontScope

## [背景图容器](advanced.md)（1）

ImageBackground

## 通用扩展（27）

- 布局（8）　Container、Flex、Space、Grid、Row、Col、Scrollbar、Splitter
- 输入与选择（8）　Form、AutoComplete、Upload、TimePicker、ColorPicker、Cascader、Segmented、Calendar
- 展示与导航（7）　Link、Icon、Anchor、BackTop、Carousel、Collapse、Drawer
- 反馈（4）　Loading、Notification、Result、Popconfirm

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
| Input | Primitive | 已实现 | 原生单行文本输入 + `prefix/suffix` | [input.md](./form/input.md) |
| Textarea | Primitive | 已实现 | 原生多行文本输入 | [textarea.md](./form/textarea.md) |
| Checkbox | Primitive | 已实现 | 布尔多选 + 半选 | [checkbox.md](./form/checkbox.md) |
| RadioGroup | Composite | 已实现（Q6 新增） | 管理单选 name/value/键盘/状态 | [radio.md](./form/radio.md) |
| RadioGroupItem | Primitive | 已实现（替代旧 Radio） | 组内互斥选项 | [radio.md](./form/radio.md) |
| Switch | Primitive | 已实现 | 即时生效的开/关状态 | [switch.md](./form/switch.md) |
| Select | Composite | 已实现 | 自定义外观的单选 listbox + 隐藏 input | [select.md](./form/select.md) |
| NumberInput | Primitive | 已实现 | 数值输入/步进/边界 + `prefix/suffix` | [number-input.md](./form/number-input.md) |
| Slider | Primitive | 已实现 | 单值范围选择 | [slider.md](./form/slider.md) |
| DatePicker | Composite | 已实现 | 本地日历日期选择（`YYYY-MM-DD`） | [date-picker.md](./form/date-picker.md) |
| FormField | Composite | 已实现 | `FormField.Label/Control/Description/Error` 关联 | [form-field.md](./form/form-field.md) |

## M3 · 反馈与浮层（9）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Dialog | Composite | 已实现 | 通用模态对话框 | [dialog.md](./feedback/dialog.md) |
| AlertDialog | Composite | 已实现 | 必须明确确认/取消的模态 | [alert-dialog.md](./feedback/alert-dialog.md) |
| Popover | Composite | 已实现 | 非模态任意内容浮层 | [popover.md](./feedback/popover.md) |
| DropdownMenu | Composite | 已实现 | trigger 打开的菜单浮层 | [dropdown-menu.md](./feedback/dropdown-menu.md) |
| ContextMenu | Composite | 已实现 | 指针位置打开的菜单 | [context-menu.md](./feedback/context-menu.md) |
| Toast | Composite/System | 已实现（Q7） | `ToastProvider` + `useToast` 通知队列 | [toast.md](./feedback/toast.md) |
| Alert | Composite | 已实现 | 内联持久的提示/警告/错误 | [alert.md](./feedback/alert.md) |
| Progress | Primitive | 已实现 | 确定/不确定进度 | [progress.md](./feedback/progress.md) |
| Accordion | Composite | 已实现 | 可展开/收起的内容区块 | [accordion.md](./feedback/accordion.md) |

## M3 · 导航（6）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Tabs | Composite | 已实现 | 同页互斥视图切换 | [tabs.md](./navigation/tabs.md) |
| Breadcrumb | Composite | 已实现 | 层级路径导航 | [breadcrumb.md](./navigation/breadcrumb.md) |
| Pagination | Composite | 已实现 | 数据集分页 | [pagination.md](./navigation/pagination.md) |
| Menu | Composite | 已实现 | 常驻命令菜单 | [menu.md](./navigation/menu.md) |
| NavigationMenu | Composite | 已实现 | 站点级导航 + 浮层面板 | [navigation-menu.md](./navigation/navigation-menu.md) |
| Steps | Composite | 已实现 | 流程阶段与当前进度 | [steps.md](./navigation/steps.md) |

## M3 · 数据展示（10）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| Card | Composite | 已实现 | 媒体/标题/描述/操作的内容卡片 | [card.md](./data-display/card.md) |
| Panel | Composite | 已实现 | 带材质/标题/页脚的区域表面 | [panel.md](./data-display/panel.md) |
| List | Composite | 已实现 | 一维同构内容/链接列表 | [list.md](./data-display/list.md) |
| Table | Composite | 已实现 | 二维数据、列定义、选择/排序状态 | [table.md](./data-display/table.md) |
| Timeline | Composite | 已实现 | 时间序列事件 | [timeline.md](./data-display/timeline.md) |
| Empty | Primitive | 已实现 | 无数据状态 | [empty.md](./data-display/empty.md) |
| Descriptions | Composite | 已实现 | 标签—值对 | [descriptions.md](./data-display/descriptions.md) |
| Image | Primitive | 已实现 | 比例/处理/图注/回退图片 | [image.md](./data-display/image.md) |
| Statistic | Composite | 已实现 | 单值指标 + 格式化/趋势 | [statistic.md](./data-display/statistic.md) |
| Tree | Composite | 已实现 | 层级展开/单选 | [tree.md](./data-display/tree.md) |

## 装饰与目录（4 个公开组件，另列页面示例与内部实现）

| 组件 | 类型 | 公开状态 | 核心职责 | 文档 |
| --- | --- | --- | --- | --- |
| ArchiveCard | 页面示例 | 不导出 | 固定档案字段的记录卡 | [archive-card.md](./archive/archive-card.md) |
| ArchivePanel | 页面示例 | 不导出 | 卷宗/章节容器 | [archive-panel.md](./archive/archive-panel.md) |
| ArchiveHeader | 页面示例 | 不导出 | 可复用档案头部 | [archive-header.md](./archive/archive-header.md) |
| ArchiveMetadata | 页面示例 | 不导出 | 独立档案字段键值组件；内部可复用 Descriptions | [archive-metadata.md](./archive/archive-metadata.md) |
| Stamp | 装饰与目录 | 已实现 | 状态印章 | [archive-stamp.md](./archive/archive-stamp.md) |
| ArchiveLabel | Archive | **不公开：并入 Tag** | 能力由 `Tag variant="archive"` 承载 | [archive-label.md](./archive/archive-label.md) |
| Cover | 装饰与目录 | 已实现 | 封面图 + 标题/印章/遮罩 | [archive-cover.md](./archive/archive-cover.md) |
| TableOfContents | 装饰与目录 | 已实现 | 编目索引/目录 | [archive-index.md](./archive/archive-index.md) |
| ImageLayer | Archive（视觉能力） | **不公开：内部** | 图片处理叠加层 | [image-layer.md](./archive/image-layer.md) |
| FilmFrame | 装饰与目录 | 已实现 | 胶片齿孔画框 + children 布局 | [film-frame.md](./archive/film-frame.md) |
| PaperSheet | Archive（视觉能力） | **不公开：内部** | paper 纸张表面预设 | [paper-sheet.md](./archive/paper-sheet.md) |

## 统计

| 类别 | 数量 |
| --- | --- |
| 原始候选 | 56 |
| Q6 新增 | 1（RadioGroup） |
| M1–M4 原始文档条目 | 57 |
| 公开条目 | 101（新增 SideMenu 1、基础 10、表单 11、反馈导航与数据 25、装饰与目录 4、通用扩展 27、背景图容器 1、M5 共 6、M6 共 7、M7 共 8、M8 共 1） |
| 仅页面示例 | 4 |
| 合并或内部 | 3（ArchiveLabel 合并；ImageLayer、PaperSheet 内部化） |

> `ToastProvider` + `useToast` 是 Toast 的公开入口，不额外计为两个组件条目。`RadioGroupItem` 替代原候选 `Radio`，`RadioGroup` 为 Q6 新增。

## 仍需视觉确认的条目

- Tag `variant="archive"`：最终视觉。

状态色已确认，[查看取值与对比度](visual-specs/status-colors.md)。
