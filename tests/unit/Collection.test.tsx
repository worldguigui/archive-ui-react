import { createRef } from 'react';
import { screen, render, fireEvent, act } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import {
  ToastProvider,
  useToast,
  Alert,
  Progress,
  Accordion,
  AccordionTrigger,
  AccordionContent,
  AccordionItem,
  Pagination,
  Breadcrumb,
  Menu,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  Tree,
  Image,
  Card,
  Panel,
  List,
  Empty,
  Statistic,
  Timeline,
  Descriptions,
} from '../../src';
it('同名通知更新、悬停暂停、持久项和关闭回调', () => {
  vi.useFakeTimers();
  try {
    const close = vi.fn();
    function Sender() {
      const api = useToast();
      return (
        <>
          <button
            onClick={() => {
              api.info('常驻', { duration: 0 });
              api.success('完成', { id: 'x' });
              api.error('失败', { id: 'x', onClose: close });
            }}
          >
            发送
          </button>
          <button onClick={api.clear}>清空</button>
        </>
      );
    }
    render(
      <ToastProvider max={2} duration={1000}>
        <Sender />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('发送'));
    expect(screen.queryByText('完成')).toBeNull();
    act(() => vi.advanceTimersByTime(400));
    fireEvent.mouseEnter(screen.getByText('失败'));
    act(() => vi.advanceTimersByTime(2000));
    expect(close).not.toHaveBeenCalled();
    fireEvent.mouseLeave(screen.getByText('失败'));
    act(() => vi.advanceTimersByTime(601));
    expect(close).toHaveBeenCalledOnce();
    expect(screen.getByText('常驻')).toBeVisible();
    fireEvent.click(screen.getByText('清空'));
    expect(screen.queryByText('常驻')).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});
it('通知只请求关闭，进度钳制与不确定状态', () => {
  const dismiss = vi.fn();
  render(
    <>
      <Alert dismissible onDismiss={dismiss} title="保留" />
      <Progress value={9} max={5} label="进度" />
      <Progress indeterminate aria-label="等待" variant="ring" />
    </>,
  );
  fireEvent.click(screen.getByText('×'));
  expect(dismiss).toHaveBeenCalledOnce();
  expect(screen.getByText('保留')).toBeVisible();
  expect(screen.getByRole('progressbar', { name: '进度' })).toHaveAttribute('aria-valuenow', '5');
  expect(screen.getByRole('progressbar', { name: '等待' })).not.toHaveAttribute('aria-valuenow');
});
it('多项折叠、禁用与键盘跳转', () => {
  render(
    <Accordion type="multiple" defaultValue={['甲']}>
      {['甲', '乙', '丙'].map((value) => (
        <AccordionItem key={value} value={value} disabled={value === '乙'}>
          <AccordionTrigger>{value}</AccordionTrigger>
          <AccordionContent>{value}正文</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>,
  );
  fireEvent.keyDown(screen.getByText('甲'), { key: 'ArrowDown' });
  expect(screen.getByText('丙')).toHaveFocus();
  fireEvent.click(screen.getByText('丙'));
  expect(screen.getAllByRole('region')).toHaveLength(2);
});
it('手动选项卡移动焦点不切换内容', () => {
  render(
    <Tabs activationMode="manual" defaultValue="a">
      <TabsList>
        <TabsTrigger value="a">甲</TabsTrigger>
        <TabsTrigger value="b">乙</TabsTrigger>
      </TabsList>
      <TabsContent value="a">内容</TabsContent>
    </Tabs>,
  );
  fireEvent.keyDown(screen.getByText('甲'), { key: 'ArrowRight' });
  expect(screen.getByText('乙')).toHaveFocus();
  expect(screen.getByText('内容')).toBeVisible();
});
it('空分页、面包屑与常驻菜单', () => {
  const choose = vi.fn();
  render(
    <>
      <Pagination pageSize={10} total={0} showTotal />
      <Breadcrumb
        items={[
          { label: '来源', href: '/a' },
          { label: '当前', href: '/b' },
        ]}
      />
      <Menu entries={[{ id: 'x', label: '命令', onSelect: choose }]} />
    </>,
  );
  expect(screen.getByText('0–0 / 0')).toBeVisible();
  expect(screen.getByText('1')).toBeDisabled();
  expect(screen.getByText('当前')).toHaveAttribute('aria-current', 'page');
  fireEvent.click(screen.getByText('命令'));
  expect(choose).toHaveBeenCalledOnce();
});
it('编辑式面板标题层级和自定义题头，卡片选中态', () => {
  render(
    <>
      <Panel
        variant="editorial"
        headingLevel={2}
        title="卷一"
        eyebrow="卷首"
        meta="1900"
        textureIntensity={5}
      />
      <Panel header="替代" title="不显示" />
      <Card selected title="新卡" />
    </>,
  );
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('卷一');
  expect(
    screen.getByText('卷首').closest('section')?.style.getPropertyValue('--au-texture-scale'),
  ).toBe('2');
  expect(screen.queryByText('不显示')).toBeNull();
  expect(screen.getByRole('article')).toHaveAttribute('data-selected', 'true');
});
it('图片 ref 指向图片，失败后更换来源可恢复', () => {
  const ref = createRef<HTMLImageElement>();
  const view = render(<Image ref={ref} id="photo" src="a" alt="示例" fallback="无图" />);
  expect(ref.current?.closest('figure')).toHaveAttribute('id', 'photo');
  fireEvent.error(ref.current!);
  expect(screen.getByText('无图')).toBeVisible();
  view.rerender(<Image ref={ref} src="b" alt="示例" />);
  expect(ref.current).toHaveAttribute('src', 'b');
});
it('只选择可用行，保留其他页的选择', () => {
  const change = vi.fn();
  render(
    <Table
      columns={[{ id: 'a', header: '内容', cell: (r) => r }]}
      data={[1, 2]}
      rowKey={(r) => r}
      rowSelection="multiple"
      selectedKeys={[3]}
      getRowDisabled={(r) => r === 2}
      onSelectionChange={change}
    />,
  );
  fireEvent.click(screen.getByLabelText('全选当前页'));
  expect(change).toHaveBeenCalledWith([3, 1]);
  expect(screen.getByLabelText('全选当前页')).not.toBeChecked();
});
it('树选择与展开独立，禁用节点不会触发回调', () => {
  const pick = vi.fn();
  render(
    <Tree
      nodes={[{ id: '1', label: '卷', children: [{ id: '2', label: '页', disabled: true }] }]}
      onSelect={pick}
    />,
  );
  fireEvent.keyDown(screen.getByRole('treeitem'), { key: 'ArrowRight' });
  fireEvent.click(screen.getByText('页'));
  expect(pick).not.toHaveBeenCalled();
});
it('列表链接语义、空状态、时间和键值排版', () => {
  render(
    <>
      <List items={[{ id: 'a', href: '/a', disabled: true, title: '禁用' }]} />
      <List items={[]} empty={<Empty />} />
      <Timeline items={[{ title: '到达', timestamp: '午后', dateTime: '14:00' }]} />
      <Statistic value={3.5} precision={2} />
      <Descriptions items={[{ label: '经手人', children: '甲' }]} />
    </>,
  );
  expect(screen.queryByRole('link')).toBeNull();
  expect(screen.getByText('暂无内容')).toBeVisible();
  expect(screen.getByText('午后')).toHaveAttribute('dateTime', '14:00');
  expect(screen.getByText('3.50')).toBeVisible();
  expect(screen.getByText('经手人').tagName).toBe('DT');
});
