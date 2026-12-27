import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Aside, SideMenu, Tabs, TabsContent, TabsList, TabsTrigger } from '../../src';

const items = [
  { id: 'home', label: '首页', href: '#home', icon: 'H' },
  {
    id: 'group',
    label: '文稿',
    children: [
      { id: 'blocked', label: '已锁定', disabled: true },
      { id: 'book', label: '样本' },
    ],
  },
];

it('旧版隐藏和替代内容不增加触发器', () => {
  const { container, rerender } = render(<Aside collapsed>原文</Aside>);
  expect(container.querySelector('aside')).toHaveAttribute('hidden');
  rerender(
    <Aside collapsed collapsedContent="摘要">
      原文
    </Aside>,
  );
  expect(screen.getByRole('complementary')).toHaveTextContent('摘要');
  expect(screen.queryByRole('button')).toBeNull();
});
it('折叠时保留选中路径、焦点和原菜单，展开后禁用项不可选', () => {
  const changed = vi.fn();
  render(
    <Aside collapsible width={240} collapsedWidth={64} defaultCollapsed onCollapse={changed}>
      <SideMenu items={items} defaultValue="book" />
    </Aside>,
  );
  const aside = screen.getByRole('complementary');
  const trigger = screen.getByRole('button', { name: '展开侧栏' });
  const entry = screen.getByRole('button', { name: '样本' });
  expect(aside).toHaveStyle({ width: '64px' });
  expect(entry).toHaveAttribute('aria-current', 'page');
  expect(entry).toHaveTextContent('样');
  act(() => trigger.focus());
  fireEvent.click(trigger);
  expect(trigger).toHaveFocus();
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  expect(aside).toHaveStyle({ width: '240px' });
  expect(entry).toHaveTextContent('样本');
  expect(changed).toHaveBeenCalledExactlyOnceWith(false, 'trigger');
  const group = screen.getByRole('button', { name: '文稿' });
  fireEvent.keyDown(group, { key: 'ArrowRight' });
  expect(entry).toHaveFocus();
  fireEvent.keyDown(entry, { key: 'Escape' });
  expect(group).toHaveFocus();
  expect(group).toHaveAttribute('aria-expanded', 'false');
  fireEvent.keyDown(group, { key: 'ArrowRight' });
  expect(screen.getByRole('button', { name: '已锁定' })).toBeDisabled();
  fireEvent.keyDown(group, { key: 'Home' });
  expect(screen.getByRole('link', { name: '首页' })).toHaveFocus();
});
it('受控折叠、选中、分支展开均只发出请求', () => {
  const collapse = vi.fn(),
    select = vi.fn(),
    expand = vi.fn();
  render(
    <Aside collapsible collapsed={false} onCollapse={collapse}>
      <SideMenu
        items={items}
        value={null}
        expandedIds={[]}
        onValueChange={select}
        onExpandedChange={expand}
      />
    </Aside>,
  );
  const trigger = screen.getByRole('button', { name: '收起侧栏' });
  fireEvent.click(trigger);
  expect(collapse).toHaveBeenCalledExactlyOnceWith(true, 'trigger');
  expect(trigger).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(screen.getByText('文稿'));
  expect(expand).toHaveBeenCalledExactlyOnceWith(['group']);
  expect(screen.queryByText('样本')).toBeNull();
  const link = screen.getByRole('link');
  fireEvent.click(link, { ctrlKey: true });
  expect(select).not.toHaveBeenCalled();
  fireEvent.click(link);
  expect(select).toHaveBeenCalledExactlyOnceWith('home');
  expect(link).not.toHaveAttribute('aria-current');
});
it('跨断点恢复用户偏好，严格模式不重复通知，卸载后解绑', () => {
  let matches = true;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', () => ({
    get matches() {
      return matches;
    },
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  }));
  try {
    const changed = vi.fn();
    const { unmount } = render(<Aside collapsible breakpoint={700} onCollapse={changed} />, {
      reactStrictMode: true,
    });
    const resize = (small: boolean) =>
      act(() => {
        matches = small;
        listeners.forEach((fn) => fn());
      });
    expect(changed).toHaveBeenCalledExactlyOnceWith(true, 'breakpoint');
    resize(false);
    expect(changed).toHaveBeenLastCalledWith(false, 'breakpoint');
    fireEvent.click(screen.getByRole('button', { name: '收起侧栏' }));
    resize(true);
    fireEvent.click(screen.getByRole('button', { name: '展开侧栏' }));
    resize(false);
    expect(changed).toHaveBeenCalledTimes(5);
    expect(screen.getByRole('button', { name: '展开侧栏' })).toBeVisible();
    unmount();
    expect(listeners.size).toBe(0);
  } finally {
    vi.unstubAllGlobals();
  }
});
it('标签列表未选中时保留一个键盘入口，删除当前页后跳过禁用项', () => {
  const change = vi.fn();
  const tabs = (names: string[]) => (
    <Tabs onValueChange={change}>
      <TabsList>
        {names.map((name) => (
          <TabsTrigger key={name} value={name} disabled={name === 'b'}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {names.map((name) => (
        <TabsContent key={name} value={name}>
          {name} 页
        </TabsContent>
      ))}
    </Tabs>
  );
  const { rerender } = render(tabs(['a', 'b', 'c']));
  expect(screen.getAllByRole('tab').map((x) => x.tabIndex)).toEqual([0, -1, -1]);
  const a = screen.getByRole('tab', { name: 'a' });
  act(() => a.focus());
  fireEvent.click(a);
  rerender(tabs(['b', 'c']));
  expect(change.mock.calls).toEqual([['a'], ['c']]);
  expect(screen.getByRole('tab', { name: 'c' })).toHaveFocus();
  expect(screen.getByRole('tabpanel')).toHaveTextContent('c 页');
});
it('受控删除只建议相邻项，未访问内容不挂载，保留面板隐藏后不抢键盘焦点', () => {
  const request = vi.fn(),
    remove = vi.fn();
  const tabs = (v: string, show = true) => (
    <Tabs value={v} onValueChange={request} keepMounted>
      <TabsList>
        {show && (
          <TabsTrigger value="a" onRemove={remove}>
            甲
          </TabsTrigger>
        )}
        <TabsTrigger value="b">乙</TabsTrigger>
      </TabsList>
      {show && (
        <TabsContent value="a">
          <input aria-label="草稿" />
        </TabsContent>
      )}
      <TabsContent value="b">第二页</TabsContent>
    </Tabs>
  );
  const { rerender } = render(tabs('a'));
  expect(screen.queryByText('第二页')).toBeNull();
  fireEvent.change(screen.getByLabelText('草稿'), { target: { value: '内容' } });
  rerender(tabs('b'));
  expect(screen.getByLabelText('草稿')).not.toBeVisible();
  rerender(tabs('a'));
  expect(within(screen.getByRole('tabpanel')).getByLabelText('草稿')).toHaveValue('内容');
  fireEvent.keyDown(screen.getByRole('tab', { name: '甲' }), { key: 'Delete' });
  expect(remove).toHaveBeenCalledExactlyOnceWith('a');
  rerender(tabs('a', false));
  expect(request).toHaveBeenCalledExactlyOnceWith('b');
  expect(screen.getByRole('tab')).toHaveAttribute('aria-selected', 'false');
  expect(screen.getByRole('tab').tabIndex).toBe(0);
});
