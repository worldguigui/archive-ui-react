# 进阶组件

[图录](http://localhost:5173/#components) · [公开清单](inventory.md)

[SideMenu 与 Aside 联动](navigation/side-menu.md) · [手记示例](http://localhost:5173/#components/side-menu)

Select 与 DatePicker 的 required 参与浏览器原生约束验证。需要完全由 rules 校验时设置 Form noValidate。原生 reset 也会重置非受控的 Select 和 DatePicker。

## M5 · [征稿设置](http://localhost:5173/#components/input-group)

[完整示例](../../playground/src/pages/SubmissionDemo.tsx) · [选择器类型](../../src/components/form/types.ts) · [复合控件](../../src/components/controls)

小标题、字段和操作按阅读顺序排列。低对比的标签负责分组，展开后再显示筛选和细节。选中态保留勾选或文字，整张表单只突出一个提交动作。

- Form 的 rules 按字段名接收 FormData，返回错误字符串或 undefined，支持 Promise。提交时校验，失败显示提示。启用 rules 后 reset 重建非受控子树，受控值由应用在 onReset 更新。
- Select 用 searchable 搜索，选项的 group 标出连续分组。multiple 配合 values、defaultValues、onValuesChange。通过 FormData.getAll(name) 读取多选。Select 和 AutoComplete 的 loadOptions(query, signal) 异步返回各自的候选数组。AutoComplete 可用 renderOption 自定义内容。
- Cascader 用 searchable 搜索已加载的路径。hasChildren 标记待加载节点，loadChildren(option, path) 返回子项。multiple 允许逐条添加路径，paths、defaultPaths、onPathsChange 读写二维数组，提交时每条路径是一个 JSON 数组字符串。
- Upload 的 drag 开启拖放，showList 显示列表和本地图片缩略图。传入 request(file, progress, signal) 后点上传执行，进度为 0–100，Promise 拒绝后可重试，移除时中止。服务端负责校验文件。
- DatePicker 的 mode 可选 date、month、year，分别使用 YYYY-MM-DD、YYYY-MM、YYYY。月份和年份可用 min、max 限定范围。DateRangePicker 使用有序的两个日期或 null，以同名字段提交。DateTimePicker 使用本地 YYYY-MM-DDTHH:mm，min 和 max 限制日期。TimePicker 和 ColorPicker 通过 panel 开启附加调节，ColorPicker 的 swatches 接受六位十六进制色值。
- TreeSelect 传 nodes 并返回一个节点 id。Transfer 从 options 中移入、移出，返回字符串数组。Rate 用方向键评分，max 默认 5。三者均支持 value、defaultValue、onValueChange。InputGroup 将互相关联的输入与操作排在一起。

## M6 · [样张校阅](http://localhost:5173/#components/image-preview)

[完整示例](../../playground/src/pages/ReadingDemo.tsx) · [表格与树](../../src/components/data-display/contracts.ts) · [滚动视图](../../src/components/data-display/Virtual.tsx)

图片是阅读起点。表格用行线和数字对齐引导横向阅读，选中只强调行首。列表、表格和连续加载共用一个浏览区，避免三个滚动窗口并排。

- Table 列传 compare 开启本地排序，传 filter 配合表格 filters 按列筛选。仅传 sortable 时保留外部排序。fixed 取 start 或 end，同侧多列用 fixedOffset 指定累计宽度。renderExpanded 返回详情，展开状态可由 expandedKeys 与 onExpandedChange 控制。请使用稳定的 rowKey。
- Tree 的 query 搜索已加载节点并保留父路径，multiple 配合 selectedIds 和 onSelectionChange。hasChildren 标记懒加载节点，loadChildren(node) 在手动展开时返回子节点。
- VirtualList 和 VirtualTable 需要 aria-label、data、rowKey、height、rowHeight。高度用像素，行高固定，overscan 控制额外渲染的行数。列表提供 renderItem，表格提供 columns。虚拟表格仅展示数据，复杂交互请使用 Table。
- InfiniteScroll 传 height、hasMore 和异步 loadMore。距底部 threshold 像素时请求下一批，失败可手动重试。
- ImagePreview 传 images、open 和 onOpenChange，支持方向键换图、旋转、缩放。Watermark 用 text、angle、spacing 调整重复文字，仅作视觉标记。
- Tour 的 steps 每项传 title、description 和返回目标元素的 target 函数，open 和 onOpenChange 控制显示。Mentions 传 options 字符串列表，输入 @ 后用方向键选择、回车插入，prefixText 可改触发字符。

## M7 · [阅读布局](http://localhost:5173/#components/layout)

[完整示例](../../playground/src/pages/FrameDemo.tsx) · [布局类型与实现](../../src/components/layout/Frame.tsx)

页头和页脚用小号文字标出边界。侧栏只强调当前篇目的序号。标题、画稿与正文共用一条起始线。缩窄时先收拢导航，让正文继续占据主要空间。

- Layout 默认纵向，direction="horizontal" 适合并排放置 Aside 和 Main。空间不足时自动换行，可传 responsive={false} 保持横排。
- Header、Aside、Main、Footer 使用语义标签。Aside 的 width 设置宽度，collapsed 时可用 collapsedContent 显示精简内容。嵌入已有主区域时用 Main as="article" 或 as="section"。
- PageHeader 用 title、description、actions 组合标题区，level 表示标题层级。传入 onBack 显示返回操作，backLabel 提供可读名称。
- Affix 依附最近可滚动祖先，edge 可选 top 或 bottom，offset 以像素计。底部吸附需要先把内容放在容器下方。
- Resizable 按 axis 调整 width 或 height。size、defaultSize、min、max、step 均以像素计。用 onSizeChange 接收变化。拖动手柄或聚焦后按方向键调节，Home 和 End 到达边界。

## M8 · [字体与调色](http://localhost:5173/#components/font-scope)

[交互示例](../../playground/src/pages/ArtDemo.tsx) · [字体作用域](../../src/foundations/FontScope.tsx) · [图片配方](visual-specs/image-recipe.md)

先选预设，再看正文、标题、数值和控件的关系。勾选「整页试用」会同时改变图录中的其他组件。明暗主题各自记住当前页面会话中的选择。点击「查看排版」可验证弹窗。打开「减少动效」可查看静态状态。

### 应用接入

```tsx
import { FontScope, Button, type FontConfig } from 'archive-ui-react'
import 'archive-ui-react/style.css'

const config: FontConfig = {
  environment: 'production',
  byEnvironment: { development: 1, production: 2 }
}

export function App() {
  return (
    <FontScope {...config}>
      <Button>继续</Button>
      <FontScope preset={3} motion="reduced">局部正文</FontScope>
    </FontScope>
  )
}
```

后端可返回相同结构的 JSON，应用先校验再传入。也可以按当前主题从配置中取出对应的 byEnvironment。preset 优先于环境映射。未指定配置时继承外层，最外层及无效编号回到预设 1。resolveFontPreset(config) 可单独解析配置。库不会自行读取环境、发请求或切换主题。

| 编号 | 标题与正文优先字体 | 操作与数字 |
| --- | --- | --- |
| 预设 1 | Palatino、Georgia、宋体 | 系统 UI、等宽数字 |
| 预设 2 | Baskerville、Palatino、楷体 | Segoe UI、Consolas |
| 预设 3 | Georgia、Times New Roman、仿宋 | Arial、Courier New |
| 预设 4 | Gill Sans、Trebuchet MS、微软雅黑 | Trebuchet MS、Cascadia Mono |

字体栈使用设备已安装的字体，缺字或未安装时逐级回退，不从网络下载。组件通过 display、editorial、ui、numeric 四个角色取字。库内 Portal 继承声明处的预设和动效偏好。Toast 以 ToastProvider 的位置为准。

控件在 120 毫秒内回应悬停和选中，开关与弹层采用 180 毫秒的过渡。系统减少动态效果或外层 motion="reduced" 优先，关闭过渡、循环动画和轮播自动推进，手动操作保留。

## [背景图容器](http://localhost:5173/#components/image-background)

ImageBackground 把装饰图片放在内容背后，内容决定容器高度。minHeight 可设最小高度，overlay 可选 left、right、bottom 或 none。窄容器自动将有遮罩的内容移到底部。图片加载失败仍显示主题底色和子组件。treatment 复用 Image 调色配方。需要替代文本的正文图片请用 Image。

```tsx
<AU.ImageBackground src="/images/night.jpg" minHeight="24rem" overlay="left">
  <AU.Typography variant="heading">静默之后</AU.Typography>
  <AU.Button>进入</AU.Button>
</AU.ImageBackground>
``
