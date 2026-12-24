# 进阶组件

[图录](http://localhost:5173/#components) · [公开清单](inventory.md)

## M5 · [征稿设置](http://localhost:5173/#components/input-group)

[完整示例](../../playground/src/pages/SubmissionDemo.tsx) · [选择器类型](../../src/components/form/types.ts) · [复合控件](../../src/components/controls)

小标题、字段和操作按阅读顺序排列。低对比的标签负责分组，展开后再显示筛选和细节。选中态保留勾选或文字，整张表单只突出一个提交动作。

- Form 的 rules 按字段名接收 FormData，返回错误字符串或 undefined，支持 Promise。提交时校验，失败显示提示。启用 rules 后 reset 重建非受控子树，受控值由应用在 onReset 更新。
- Select 用 searchable 搜索，选项的 group 标出连续分组。multiple 配合 values、defaultValues、onValuesChange。通过 FormData.getAll(name) 读取多选。Select 和 AutoComplete 的 loadOptions(query, signal) 异步返回各自的候选数组。AutoComplete 可用 renderOption 自定义内容。
- Cascader 用 searchable 搜索已加载的路径。hasChildren 标记待加载节点，loadChildren(option, path) 返回子项。multiple 允许逐条添加路径，paths、defaultPaths、onPathsChange 读写二维数组，提交时每条路径是一个 JSON 数组字符串。
- Upload 的 drag 开启拖放，showList 显示列表和本地图片缩略图。传入 request(file, progress, signal) 后点上传执行，进度为 0–100，Promise 拒绝后可重试，移除时中止。服务端负责校验文件。
- DatePicker 的 mode 可选 date、month、year，分别使用 YYYY-MM-DD、YYYY-MM、YYYY。月份和年份可用 min、max 限定范围。DateRangePicker 使用有序的两个日期或 null，以同名字段提交。DateTimePicker 使用本地 YYYY-MM-DDTHH:mm，min 和 max 限制日期。TimePicker 和 ColorPicker 通过 panel 开启附加调节，ColorPicker 的 swatches 接受六位十六进制色值。
- TreeSelect 传 nodes 并返回一个节点 id。Transfer 从 options 中移入、移出，返回字符串数组。Rate 用方向键评分，max 默认 5。三者均支持 value、defaultValue、onValueChange。InputGroup 将互相关联的输入与操作排在一起。
