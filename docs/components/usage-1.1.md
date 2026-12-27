# 1.1.0 使用与升级

## 工作台

短页让正文占满剩余空间，长页的页脚跟随内容滚动。Container 取消限宽与内边距，横纵间距分别引用已有令牌。工具条为竖向分隔线指定高度。简单排列一行操作时可直接使用 Space，需要换行、伸缩或主轴对齐时用 Flex。

```tsx
<Container maxWidth="none" padding="none">
  <Flex vertical style={{ minHeight: '100dvh' }}>
    <main style={{ flex: 1 }}>
      <Flex wrap align="center" style={{ rowGap: 'var(--au-space-sm)', columnGap: 'var(--au-space-md)' }}>
        <span>馆藏</span>
        <Divider orientation="vertical" style={{ height: '1em' }} />
        <Statistic value={1234567} formatter={v => new Intl.NumberFormat('zh-CN').format(Number(v))} />
      </Flex>
    </main>
    <Footer>馆藏目录</Footer>
  </Flex>
</Container>
```

Stamp 的 rotate 限定在 ±8°，超出范围会被截断。Panel 的 interactive 只负责视觉反馈，实际操作使用按钮或链接。

## 导航与列表

- [Aside 与 SideMenu](navigation/side-menu.md) 共用折叠状态。动态标签由应用维护数组，TabsTrigger 的 onRemove 支持删除键，Tabs 的 keepMounted 保留访问过的面板。参见[手记实现](../../playground/src/pages/SideMenuDemo.tsx)。
- Table 设置 `pagination={{ pageSize: 20, showQuickJumper: true }}` 后先过滤和排序，再取当前页。全选作用于本页可用行。远程分页使用下例，data 传当前页，应用负责查询、排序和筛选。切换容量会请求第一页，受控页码应同步更新。
- Tree 的 defaultExpandedIds 和 expandedIds 均可触发 loadChildren。节点需声明 hasChildren，尚未加载时省略 children。失败后收起再展开可重试。

```tsx
<Table
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  pagination={{
    remote: true, total, page, pageSize,
    onPageChange: setPage, pageSizeOptions: [10, 20, 50],
    onPageSizeChange: setPageSize, showQuickJumper: true,
  }}
/>
```

## 录入与反馈

- Input 的 clearable、showCount 和密码框的 showPassword 可独立开启。NumberInput 提交已接受的数字，避免把编辑中的临时字符串传入 FormData。
- Form 的 rules 按控件 name 匹配。FormField.Control 的直接子控件带有 name 时，错误会自动关联，显式 FormField.Error 文案优先。跨字段规则通过同一份 FormData 读取相关值。编辑会使未完成的异步校验失效。
- Dialog 的 beforeClose 接收 button、escape 或 outside，返回 false 或解析为 false 可阻止请求。外部直接改变 open 由应用控制。
- AlertDialog 和 Popconfirm 现在等待 onConfirm 返回的 Promise，成功才请求关闭。拒绝时保持打开，交给 onConfirmError 展示错误。需要自行管理关闭时请使用受控 open。相同 portalContainer 内的 Notification 自动堆叠。

```tsx
<AlertDialog
  defaultOpen title="保存修改" confirmText="保存"
  onConfirm={() => saveChanges()}
  onConfirmError={() => setError('保存失败，请重试')}
/>
```

## 图片

Image 的 loadingPlaceholder 在加载期间展示。Image 和 ImageBackground 使用百分比元组 `focalPoint={[25, 40]}` 指定水平与垂直焦点。背景内容区可设置 contentPadding。ImagePreview 的 images 可复用图片的 treatment、fallback 和 loadingPlaceholder。设置 loop={false} 可在首尾停止，actions 接收当前下标。

## 本轮边界

列宽拖动、多固定列偏移自动计算、树的父子级联、通用动态表单数组、命令式通知管理暂留待实际项目验证。保留现有材质与装饰限制，不扩展低频定制项。
