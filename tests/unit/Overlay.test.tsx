import { createRef } from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Popover, Dialog, AlertDialog, Button } from '../../src';
it('Popover 合并触发器 ref 与点击事件，遵守受控值', async () => {
  const trigger = createRef<HTMLButtonElement>();
  const content = createRef<HTMLDivElement>();
  const clicked = vi.fn();
  const change = vi.fn();
  render(
    <Popover
      ref={content}
      open
      trigger={
        <Button ref={trigger} onClick={clicked}>
          台站
        </Button>
      }
      onOpenChange={change}
    >
      海岸
    </Popover>,
  );
  expect(trigger.current).toBe(screen.getByRole('button', { name: '台站' }));
  fireEvent.click(trigger.current!);
  expect(clicked).toHaveBeenCalledOnce();
  expect(change).toHaveBeenCalledExactlyOnceWith(false);
  expect(content.current).toContainElement(await screen.findByText('海岸'));
});
it('模态 Popover 声明关联和名称', async () => {
  const view = render(
    <Popover modal defaultOpen aria-label="筛选" trigger={<button>打开</button>}>
      <button>清空</button>
    </Popover>,
  );
  const panel = await screen.findByRole('dialog', { name: '筛选' });
  expect(panel).toHaveAttribute('aria-modal', 'true');
  expect(view.container.querySelector('button')).toHaveAttribute('aria-controls', panel.id);
});
it('Dialog 使用指定容器、标题描述、透传属性和关闭请求', async () => {
  const ref = createRef<HTMLDivElement>();
  const change = vi.fn();
  const target = document.createElement('div');
  document.body.append(target);
  const view = render(
    <Dialog
      portalContainer={target}
      ref={ref}
      open
      title="编辑"
      description="本地"
      size="lg"
      className="custom"
      id="edit"
      onOpenChange={change}
    >
      内容
    </Dialog>,
  );
  try {
    const dialog = await screen.findByRole('dialog', { name: '编辑' });
    expect(dialog).toHaveAccessibleDescription('本地');
    expect(dialog).toBe(ref.current);
    expect(dialog).toHaveClass('custom', 'au-dialog--lg');
    expect(dialog.id).toBe('edit');
    expect(target).toContainElement(dialog);
    fireEvent.click(screen.getByRole('button', { name: '关闭' }));
    expect(change).toHaveBeenCalledExactlyOnceWith(false);
    expect(dialog).toBeInTheDocument();
  } finally {
    view.unmount();
    target.remove();
  }
});
it('确认时先通知再请求关闭，快速双击只触发一次', async () => {
  const confirm = vi.fn();
  const change = vi.fn();
  render(
    <AlertDialog
      open
      title="确定删除？"
      confirmText="删除"
      onConfirm={confirm}
      onOpenChange={change}
    />,
  );
  const button = await screen.findByRole('button', { name: '删除' });
  fireEvent.click(button, { detail: 1 });
  fireEvent.click(button, { detail: 2 });
  expect(confirm).toHaveBeenCalledOnce();
  expect(change).toHaveBeenCalledExactlyOnceWith(false);
  expect(confirm.mock.invocationCallOrder[0]).toBeLessThan(change.mock.invocationCallOrder[0]);
});
it('等待确认时阻止取消和重复操作，允许取消时 Escape 触发回调', async () => {
  const confirm = vi.fn();
  const cancel = vi.fn();
  const props = {
    title: '发布？',
    confirmText: '发布',
    onConfirm: confirm,
    onCancel: cancel,
    defaultOpen: true,
    closeOnEscape: true,
  };
  const view = render(<AlertDialog {...props} loading />);
  const dialog = await screen.findByRole('alertdialog');
  expect(dialog).toHaveAttribute('aria-busy', 'true');
  expect(screen.getByRole('button', { name: '取消' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: '发布' }));
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(confirm).not.toHaveBeenCalled();
  expect(cancel).not.toHaveBeenCalled();
  view.rerender(<AlertDialog {...props} />);
  fireEvent.keyDown(dialog, { key: 'Escape' });
  expect(cancel).toHaveBeenCalledOnce();
  await waitFor(() => expect(dialog).not.toBeInTheDocument());
});
