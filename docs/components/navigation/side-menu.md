# SideMenu 与 Aside

[手记示例](http://localhost:5173/#components/side-menu) · [完整代码](../../../playground/src/pages/SideMenuDemo.tsx)

```tsx
import { Aside, SideMenu } from 'archive-ui-react';
import 'archive-ui-react/style.css';

const items = [
  { id: 'home', label: '首页', icon: '⌂', href: '/' },
  { id: 'notes', label: '手记', children: [{ id: 'draft', label: '草稿' }] },
];

export function Navigation() {
  return (
    <Aside collapsible width={240} collapsedWidth={64} breakpoint={720}>
      <SideMenu items={items} defaultValue="draft" />
    </Aside>
  );
}
```

- 仅开启 collapsible 时有内置按钮。defaultCollapsed 设置初始状态，collapsed 外控时需要响应 onCollapse(next, reason)。reason 为 trigger 或 breakpoint。断点单位 px，退出窄屏时恢复原偏好。可传 collapseLabel、expandLabel。
- 默认折叠宽度 4rem，最小保留按钮空间。父级 Grid 使用 auto 轨道。默认保留子树，指定 collapsedContent 则用替代内容。旧版未启用 collapsible 时收起且无替代内容仍隐藏整栏。
- 每项 id 全树唯一，label 为字符串。可选 icon、disabled、href、children。分支控制展开，叶节点可为链接或按钮。折叠时图标或首字配合 Tooltip。独立使用可传 collapsed。
- 当前项用 value、defaultValue 和 onValueChange(id)。展开路径用 expandedIds、defaultExpandedIds 和 onExpandedChange(ids)。未指定展开列表时初始展开选中项的祖先。
- 上下键和 Home、End 移动焦点，右键展开或进入子级，左键收起或返回父级，Escape 收起当前分支或父级。保留原生链接和按钮的键盘激活方式。
