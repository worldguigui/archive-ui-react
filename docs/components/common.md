# 通用组件与迁移

[工作台示例](http://localhost:5173/#components/container) · [示例源码](../../playground/src/pages/StudioDemo.tsx) · [全部组件](README.md)

## 从档案版迁移

这是一次不兼容的公共 API 调整。原有档案页面及其直达链接仍在 Playground。业务字段由页面决定，通用库只负责布局、交互与呈现。

| 旧导出 | 新用法 |
| --- | --- |
| ArchiveHeader | 用 Flex、Typography 和 Tag 排列标题、日期和操作 |
| ArchivePanel | Panel 的 header 放题头，footer 放页脚，material 可选 paper |
| ArchiveCard | Card 的 media、actions 和 children 放封面、操作和字段 |
| ArchiveMetadata | Descriptions 设置 variant="lined"、columns={2}，将每项的 value 改为 children。separated 控制分隔线 |
| ArchiveIndex | TableOfContents，类型改为 TableOfContentsProps 和 TableOfContentsEntry |
| ArchiveCover | Cover，类型改为 CoverProps |
| ArchiveStamp | Stamp，类型改为 StampProps |
| FilmFrame | 仍可直接使用 |

需要完整的档案示例时参阅 [ArchiveRecords](../../playground/src/pages/ArchiveRecords.tsx)。对应的 Archive 前缀类型也已移出包入口。请使用 className 定制样式，不要依赖原先的档案内部类名。

## 布局

[打开示例](http://localhost:5173/#components/splitter) · [布局类型](../../src/components/layout/index.tsx)

| 组件 | 用法 |
| --- | --- |
| Container | 居中限宽，maxWidth 可传 CSS 长度，padding 默认为 md |
| Flex、Space | vertical 切换主轴，wrap 换行，align、justify 对齐。Space 默认居中、换行，间距 sm |
| Grid | columns 传等宽列数或 CSS 轨道表达式，例如 repeat(auto-fit,minmax(min(100%,18rem),1fr)) |
| Row、Col | 24 栅格，Row 的 gutter 设置间距，Col 的 span 和 offset 分别表示列宽和起始偏移 |
| Scrollbar | maxHeight 限高，保留原生滚动与键盘焦点 |
| Splitter | 两个子元素。value、defaultValue、min、max 为首区百分比。拖动、方向键或 Home / End 改变比例，onValueChange 接收结果 |

间距接受 none、xs、sm、md、lg、xl 或像素数。

## 表单与选择

[打开示例](http://localhost:5173/#components/form) · [表单类型](../../src/components/controls/index.tsx)

- Form 保留浏览器表单验证。提供 onFinish 时阻止默认提交，回调接收 FormData。字段需要 name。可用 rules 增加异步校验。自定义受控字段由应用重置。
- AutoComplete 接收字符串 options，支持自定义候选项和异步搜索。TimePicker 与 ColorPicker 透传原生输入属性。选择器外观和时间格式取决于浏览器。
- Upload 支持 accept、multiple、onFilesChange。默认交付 File 数组，可选用 request 处理上传。见[进阶组件](advanced.md)。
- Cascader 按 options.children 逐级展开。value 是路径数组。切换上级会清除原下级。提交时用 FormData.getAll(name) 取各级值。
- Segmented 是单选分段控件，options 的每项包含 value、label 和可选的 disabled。支持方向键切换。
- Calendar 是内联日历。与 DatePicker 共用 YYYY-MM-DD、min、max、disabledDate、locale 与 weekStartsOn。选择变化通过 onValueChange 返回。

## 展示、导航与反馈

[打开示例](http://localhost:5173/#components/carousel) · [类型定义](../../src/components/views/index.tsx)

| 组件 | 用法 |
| --- | --- |
| Carousel | 每个子元素是一页。index 从 0 开始，支持 defaultIndex、loop、onIndexChange。interval 为毫秒，默认不自动播放 |
| Collapse | 单个可折叠区域，title 是摘要，open 或 defaultOpen 控制展开。多个联动项使用 Accordion |
| Icon、Link | Icon 接收 SVG 子元素，含义图标提供 label。Link 支持 disabled |
| Anchor、BackTop | Anchor 接收 href、label 列表，按 URL 片段标记当前位置。BackTop 默认监听页面，也能指定 target 和 threshold |
| Drawer | 沿用 Dialog 的焦点、遮罩和关闭设置，side 可选四边 |
| Loading、Result | active 控制加载遮罩。结果区支持 title、description、icon、action、tone |
| Notification | 单条浮动通知。open 或 defaultOpen 控制显示，duration 为毫秒，0 表示保留。消息队列仍使用 ToastProvider |
| Popconfirm | trigger 接收一个可聚焦元素，title 说明后果，onConfirm 和 onCancel 响应按钮操作。重要决策使用 AlertDialog |
