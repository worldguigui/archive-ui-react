import { it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import * as AU from '../../src';
it('上传失败后允许重试', async () => {
  const request = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValueOnce(undefined);
  render(<AU.Upload request={request} aria-label="附件" />);
  fireEvent.change(screen.getByLabelText('附件'), {
    target: { files: [new File(['a'], 'a.txt')] },
  });
  fireEvent.click(screen.getByText('上传'));
  fireEvent.click(await screen.findByText('重试'));
  expect(await screen.findByText('已上传')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(2);
});
it('级联异步加载后可提交完整多选路径', async () => {
  render(
    <form aria-label="选择">
      <AU.Cascader
        options={[{ label: '甲', value: 'a', hasChildren: true }]}
        multiple
        name="paths"
        loadChildren={async () => [{ label: '乙', value: 'b' }]}
      />
    </form>,
  );
  fireEvent.click(screen.getByRole('combobox'));
  fireEvent.click(await screen.findByText('甲'));
  fireEvent.click(await screen.findByLabelText('第 2 级'));
  fireEvent.click(await screen.findByText('乙'));
  fireEvent.click(screen.getByText('添加路径'));
  expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('paths')).toBe('["a","b"]');
});
it('日期范围、月份和时间按本地格式提交', () => {
  render(
    <form aria-label="日期">
      <AU.DatePicker mode="month" min="2026-01" max="2026-12" defaultValue="2026-08" name="m" />
      <AU.DateRangePicker name="r" defaultValue={['2026-08-02', '2026-09-01']} />
      <AU.DateTimePicker name="d" defaultValue="2026-09-02T12:30" />
    </form>,
  );
  const data = new FormData(screen.getByRole('form') as HTMLFormElement);
  expect([...data.values()]).toEqual(['2026-08', '2026-08-02', '2026-09-01', '2026-09-02T12:30']);
});

it('排序、筛选和展开以稳定行键关联', () => {
  const data = [4, 2, 1];
  render(
    <AU.Table
      rowKey={(r) => r}
      data={data}
      columns={[
        {
          id: 'x',
          header: '排序',
          cell: (x) => x,
          compare: (a, b) => a - b,
          filter: (v, q) => v > +q,
        },
      ]}
      filters={{ x: '1' }}
      renderExpanded={(v) => '详情' + v}
    />,
  );
  fireEvent.click(screen.getByText('排序'));
  expect(screen.getAllByRole('row')).toHaveLength(3);
  fireEvent.click(screen.getByLabelText('第 1 行详情'));
  expect(screen.getByText('详情2')).toBeVisible();
  fireEvent.click(screen.getByText('排序'));
  expect(screen.getByText('详情2').closest('tr')?.previousElementSibling).toHaveTextContent('2');
});
it('搜索树保留命中的父节点', () => {
  render(
    <AU.Tree
      query="雨"
      nodes={[
        {
          id: 'a',
          label: '天气',
          children: [
            { id: 'b', label: '雨' },
            { id: 'c', label: '晴' },
          ],
        },
      ]}
    />,
  );
  expect(screen.getAllByRole('treeitem')).toHaveLength(2);
  expect(screen.queryByText('晴')).toBeNull();
});

it('布局保持语义与可控尺寸', () => {
  const onSizeChange = vi.fn(),
    onBack = vi.fn();
  render(
    <AU.Layout>
      <AU.Header>抬头</AU.Header>
      <AU.Aside collapsed collapsedContent="简目">
        章节
      </AU.Aside>
      <AU.Main>
        <AU.PageHeader title="手记" onBack={onBack} />
        <AU.Resizable size={210} max={215} onSizeChange={onSizeChange}>
          <AU.Affix edge="bottom" offset={8}>
            提示
          </AU.Affix>
        </AU.Resizable>
      </AU.Main>
      <AU.Footer>页脚</AU.Footer>
    </AU.Layout>,
  );
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading'));
  expect(screen.getByRole('complementary')).toHaveTextContent('简目');
  expect(screen.getByText('提示')).toHaveStyle({ bottom: '8px' });
  fireEvent.click(screen.getByRole('button', { name: '返回' }));
  expect(onBack).toHaveBeenCalledOnce();
  fireEvent.keyDown(screen.getByRole('separator'), { key: 'ArrowRight' });
  expect(onSizeChange).toHaveBeenCalledWith(215);
  expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '210');
});
it('选择器必填、原生重置与规则错误聚焦', async () => {
  const { container, rerender } = render(
    <AU.Form rules={{ s: (d) => (d.get('s') ? undefined : '尚未选择') }}>
      <AU.Select name="s" options={[{ label: '甲', value: 'a' }]} />
      <button>保存</button>
    </AU.Form>,
  );
  fireEvent.click(screen.getByText('保存'));
  await screen.findByRole('alert');
  expect(screen.getByRole('combobox')).toHaveFocus();
  fireEvent.click(screen.getByRole('combobox'));
  fireEvent.click(await screen.findByRole('option', { name: '甲' }));
  expect(screen.queryByRole('alert')).toBeNull();
  rerender(
    <AU.Form>
      <AU.Select required name="s" options={[{ label: '甲', value: 'a' }]} />
      <AU.DatePicker required name="d" defaultValue="2026-05-01" />
      <button type="reset">重置</button>
    </AU.Form>,
  );
  const form = container.querySelector('form')!;
  expect(form.checkValidity()).toBe(true);
  fireEvent.click(screen.getByText('重置'));
  await screen.findByText('请选择');
  expect(form.matches(':invalid')).toBe(true);
  expect(new FormData(form).get('s')).toBe('');
});
