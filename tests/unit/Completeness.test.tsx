import { Form, FormField, Mentions, TimePicker } from '../../src';
import { StrictMode } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import {
  Accordion,
  AccordionItem,
  RadioGroupItem,
  Rate,
  Input,
  Tree,
  Table,
  AlertDialog,
  Dialog,
  Image,
} from '../../src';
it('越界评分仍有键盘入口', () => {
  render(<Rate defaultValue={99} />);
  const stars = screen.getAllByRole('radio');
  expect(stars[4].tabIndex).toBe(0);
  fireEvent.keyDown(stars[4], { key: 'ArrowLeft' });
  expect(stars[3]).toHaveFocus();
  expect(stars[3]).toBeChecked();
});
it('诊断重复值及脱离分组的单选项', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    render(
      <>
        <Accordion type="multiple">
          <AccordionItem value="a">甲</AccordionItem>
          <AccordionItem value="a">乙</AccordionItem>
        </Accordion>
        <RadioGroupItem value="b">丙</RadioGroupItem>
      </>,
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('AccordionItem'), 'a');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('RadioGroupItem'));
  } finally {
    warn.mockRestore();
  }
});
it('密码清空走输入事件并保留焦点', () => {
  const change = vi.fn();
  render(
    <Input
      aria-label="口令"
      type="password"
      defaultValue="abc"
      clearable
      showPassword
      showCount
      maxLength={8}
      onChange={change}
    />,
  );
  const input = screen.getByLabelText('口令');
  fireEvent.click(screen.getByText('显示密码'));
  expect(input).toHaveAttribute('type', 'text');
  fireEvent.click(screen.getByLabelText('清空输入'));
  expect(input).toHaveFocus();
  expect(input).toHaveValue('');
  expect(change).toHaveBeenCalledTimes(1);
  expect(screen.getByText('0/8')).toBeVisible();
});
it('初始展开仅加载一次', async () => {
  const load = vi.fn(async () => [{ id: 'b', label: '子节点' }]);
  render(
    <StrictMode>
      <Tree
        aria-label="目录"
        nodes={[{ id: 'a', label: '父节点', hasChildren: true }]}
        defaultExpandedIds={['a']}
        loadChildren={load}
      />
    </StrictMode>,
  );
  expect(await screen.findByText('子节点')).toBeVisible();
  expect(load).toHaveBeenCalledTimes(1);
});
it('本地先过滤再分页，远程保留整页', () => {
  const props = {
    columns: [
      {
        id: 'x',
        header: '名称',
        cell: (x: string) => x,
        filter: (x: string, q: string) => x.includes(q),
      },
    ],
    rowKey: (x: string) => x,
    filters: { x: '项' },
  };
  const view = render(
    <Table
      {...props}
      data={['甲', '乙项', '丙项']}
      pagination={{ pageSize: 1, showQuickJumper: true }}
    />,
  );
  expect(screen.getByText('乙项')).toBeVisible();
  const jump = screen.getByLabelText('跳转页码');
  fireEvent.change(jump, { target: { value: '9' } });
  fireEvent.keyDown(jump, { key: 'Enter' });
  expect(screen.getByText('丙项')).toBeVisible();
  view.rerender(
    <Table
      {...props}
      data={['远程']}
      pagination={{ remote: true, page: 2, total: 5, pageSize: 1 }}
    />,
  );
  expect(screen.getByText('远程')).toBeVisible();
});
it('确认拒绝后可重试', async () => {
  const fail = vi.fn(),
    change = vi.fn();
  const confirm = vi.fn().mockRejectedValueOnce('失败').mockResolvedValueOnce(undefined);
  render(
    <AlertDialog
      title="操作"
      defaultOpen
      confirmText="执行"
      onConfirm={confirm}
      onConfirmError={fail}
      onOpenChange={change}
    />,
  );
  const button = await screen.findByRole('button', { name: '执行' });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-disabled', 'true');
  expect(button).toHaveAttribute('aria-busy', 'true');
  fireEvent.click(button);
  expect(confirm).toHaveBeenCalledTimes(1);
  await waitFor(() => expect(fail).toHaveBeenCalledWith('失败'));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(button);
  await waitFor(() => expect(change).toHaveBeenCalledWith(false));
});
it('关闭拦截拒绝后仍可操作', async () => {
  const guard = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true),
    change = vi.fn();
  render(
    <Dialog title="编辑" defaultOpen beforeClose={guard} onOpenChange={change}>
      正文
    </Dialog>,
  );
  const close = await screen.findByRole('button', { name: '关闭' });
  fireEvent.click(close);
  await waitFor(() => expect(guard).toHaveBeenCalledWith('button'));
  expect(change).not.toHaveBeenCalled();
  fireEvent.click(close);
  await waitFor(() => expect(change).toHaveBeenCalledWith(false));
});
it('图像焦点限定在画面内，加载后移除占位', () => {
  render(<Image src="/a" alt="画" focalPoint={[-2, 120]} loadingPlaceholder="读取中" />);
  const img = screen.getByAltText('画');
  expect(img.style.objectPosition).toBe('0% 100%');
  expect(screen.getByText('读取中')).toBeVisible();
  fireEvent.load(img);
  expect(screen.queryByText('读取中')).toBeNull();
});

it('字段自动关联表单错误并在编辑时清除', async () => {
  render(
    <Form rules={{ title: () => '请填写标题' }}>
      <FormField>
        <FormField.Control>
          <Input name="title" aria-label="标题" />
        </FormField.Control>
      </FormField>
      <button>提交</button>
    </Form>,
  );
  fireEvent.click(screen.getByText('提交'));
  const input = screen.getByLabelText('标题');
  await waitFor(() => expect(input).toHaveAccessibleDescription('请填写标题'));
  fireEvent.change(input, { target: { value: '甲' } });
  expect(input).not.toHaveAttribute('aria-describedby');
});
it('中文组词回车不选取候选人', () => {
  render(<Mentions options={['小林']} />);
  const input = screen.getByRole('textbox');
  fireEvent.change(input, { target: { value: '@小' } });
  expect(screen.getByText('小林')).toBeVisible();
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
  expect(input).toHaveValue('@小');
});
it('整点约束拒绝分钟面板非法值', async () => {
  render(<TimePicker panel aria-label="开始" defaultValue="09:00" step={3600} />);
  fireEvent.click(screen.getByLabelText('调整时间'));
  fireEvent.change(await screen.findByRole('slider', { name: '分' }), { target: { value: '5' } });
  expect(screen.getByLabelText('开始')).toHaveValue('09:00');
});
