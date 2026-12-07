import { Button, Panel } from 'archive-ui-react';

export function ComponentsPage() {
  return (
    <div className="pg-page">
      <h2 className="pg-heading">Components</h2>
      <div className="pg-grid">
        <Panel title="基础 Panel">
          <p>最小验证组件：标题 + 内容 + 底部区域。</p>
        </Panel>
        <Panel title="带 Footer" footer="archive-ui-react v0.1.0">
          <p>通过 footer 属性渲染底部说明区域。</p>
        </Panel>
        <Panel title="纸面材质" material="paper" corners>
          <p>material="paper" 叠加纸张纹理，corners 显示四角装饰。</p>
        </Panel>
        <Panel>
          <p>无标题的纯内容面板。</p>
        </Panel>
      </div>

      <h3 className="pg-subheading">Button</h3>
      <div className="pg-grid">
        <Panel title="Button 变体" footer="solid / outline / ghost / link">
          <div className="pg-toolbar" style={{ flexWrap: 'wrap' }}>
            <Button>开启档案</Button>
            <Button variant="outline" tone="gold">
              导出
            </Button>
            <Button variant="ghost">取消</Button>
            <Button variant="link">查看索引</Button>
          </div>
        </Panel>

        <Panel title="Button 尺寸与状态" footer="sm / md / lg · loading / disabled">
          <div className="pg-toolbar" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
            <Button size="sm">小号</Button>
            <Button size="md">中号</Button>
            <Button size="lg">大号</Button>
          </div>
          <div className="pg-toolbar" style={{ flexWrap: 'wrap' }}>
            <Button tone="accent">主操作</Button>
            <Button tone="danger">删除</Button>
            <Button loading loadingText="归档中">
              提交
            </Button>
            <Button disabled>不可用</Button>
          </div>
        </Panel>
      </div>
    </div>
  );
}
