import { it, expect, vi } from 'vitest';
import { act, render, fireEvent, screen } from '@testing-library/react';
import * as AU from '../../src';
it('公共入口没有档案业务组件，命名空间导入可用', () => {
  expect(Object.keys(AU).filter((key) => key.startsWith('Archive'))).toEqual([]);
  render(
    <AU.Container>
      <AU.Grid columns={3}>
        <AU.Row>
          <AU.Col span={12}>
            <AU.Flex>
              <AU.Space>
                <AU.Button>操作</AU.Button>
              </AU.Space>
            </AU.Flex>
          </AU.Col>
        </AU.Row>
      </AU.Grid>
    </AU.Container>,
  );
  expect(screen.getByRole('button').closest('.au-col')).toHaveStyle({ gridColumn: 'span 12' });
});
it('表单提交原生字段，附件由应用接收', () => {
  const finish = vi.fn(),
    files = vi.fn();
  render(
    <AU.Form onFinish={finish}>
      <AU.AutoComplete options={['一', '二']} name="q" defaultValue="一" />
      <AU.TimePicker name="time" defaultValue="08:15" />
      <AU.ColorPicker name="color" defaultValue="#112233" />
      <AU.Upload aria-label="附件" multiple onFilesChange={files} />
      <button>提交</button>
    </AU.Form>,
  );
  const file = new File(['test'], 'file.txt');
  fireEvent.change(screen.getByLabelText('附件'), { target: { files: [file] } });
  expect(files).toHaveBeenCalledWith([file]);
  fireEvent.click(screen.getByText('提交'));
  expect(Object.fromEntries(finish.mock.calls[0][0])).toEqual({
    q: '一',
    time: '08:15',
    color: '#112233',
  });
});
it('受控分段与折叠只发出请求', () => {
  const change = vi.fn();
  render(
    <>
      <AU.Segmented
        value="a"
        onValueChange={change}
        options={[
          { value: 'a', label: '甲' },
          { value: 'b', label: '乙' },
        ]}
      />
      <AU.Collapse title="标题" open={false} onOpenChange={change}>
        正文
      </AU.Collapse>
    </>,
  );
  fireEvent.click(screen.getByText('乙'));
  expect(change).toHaveBeenCalledWith('b');
  expect(screen.getByText('甲')).toBeChecked();
  fireEvent.click(screen.getByText('标题'));
  expect(change).toHaveBeenCalledWith(true);
  expect(screen.getByText('标题').parentElement).not.toHaveAttribute('open');
});
it('日历不抢焦点，禁用日期无法选择', () => {
  const pick = vi.fn();
  render(<AU.Calendar defaultValue="2024-02-28" max="2024-02-28" onValueChange={pick} />);
  expect(document.activeElement).toBe(document.body);
  fireEvent.click(screen.getByRole('gridcell', { name: '2024-02-29' }));
  expect(pick).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('gridcell', { name: '2024-02-27' }));
  expect(pick).toHaveBeenCalledWith('2024-02-27');
});
it('链接与图标语义，目录标记当前位置', () => {
  render(
    <>
      <AU.Link disabled href="#a">
        不可用
      </AU.Link>
      <AU.Icon label="收藏" />
      <AU.Anchor items={[{ label: '内容', href: '#x' }]} activeHref="#x" />
    </>,
  );
  expect(screen.getByText('不可用')).not.toHaveAttribute('href');
  expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'location');
  expect(screen.getByRole('img')).toHaveAccessibleName('收藏');
});

it('外部更新日历月份时显示新日期并保持页面焦点', () => {
  const view = render(<AU.Calendar value="2024-04-01" />);
  view.rerender(<AU.Calendar value="2025-09-20" />);
  expect(screen.getByRole('gridcell', { name: '2025-09-20' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  expect(document.activeElement).toBe(document.body);
});
it('通知不会因为其他字段重新渲染而延长，加载时屏蔽内容焦点', () => {
  vi.useFakeTimers();
  try {
    const item = <AU.Notification title="保存成功" defaultOpen duration={2000} />;
    const view = render(<div>{item}</div>);
    act(() => vi.advanceTimersByTime(1000));
    view.rerender(
      <div>
        <AU.Notification title="保存成功" defaultOpen duration={2000} />
        <AU.Loading>
          <button>下一步</button>
        </AU.Loading>
      </div>,
    );
    expect(screen.getByText('下一步').parentElement).toHaveAttribute('inert');
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.queryByText('保存成功')).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});
