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
