import { createRef } from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Button, Tooltip } from '../../src';

describe('Tooltip', () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it('保留原始 ref、焦点事件和描述，Escape 收起后不移动焦点', async () => {
    const ref = createRef<HTMLButtonElement>();
    const focus = vi.fn();
    const { container } = render(
      <Tooltip
        trigger={
          <Button ref={ref} onFocus={focus} aria-describedby="other">
            查看
          </Button>
        }
      >
        补充说明
      </Tooltip>,
    );
    const button = screen.getByRole('button', { name: '查看' });
    expect(ref.current).toBe(button);
    await act(async () => button.focus());
    const tip = await screen.findByRole('tooltip');
    expect(tip).toHaveClass('au-tooltip');
    expect(tip).toHaveTextContent('补充说明');
    expect(container).not.toContainElement(tip);
    expect(button).toHaveAttribute('aria-describedby', 'other ' + tip.id);
    expect(focus).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(button, { key: 'Escape' });
    expect(button).toHaveFocus();
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(button).toHaveAttribute('aria-describedby', 'other');
  });
  it('受控时只请求更新，支持自定义挂载节点和无箭头', async () => {
    const change = vi.fn();
    const portal = document.createElement('section');
    document.body.appendChild(portal);
    try {
      const { rerender } = render(
        <Tooltip
          trigger={<button>操作</button>}
          portalContainer={portal}
          arrow={false}
          open
          onOpenChange={change}
        >
          说明
        </Tooltip>,
      );
      const tip = await screen.findByRole('tooltip');
      expect(portal).toContainElement(tip);
      expect(tip.querySelector('.au-tooltip__arrow')).toBeNull();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(change).toHaveBeenCalledWith(false);
      expect(tip).toBeInTheDocument();
      rerender(
        <Tooltip trigger={<button>操作</button>} open={false} onOpenChange={change}>
          说明
        </Tooltip>,
      );
      await waitFor(() => expect(tip).not.toBeInTheDocument());
      fireEvent.focus(screen.getByRole('button'));
      expect(change).toHaveBeenLastCalledWith(true);
      expect(screen.queryByRole('tooltip')).toBeNull();
    } finally {
      portal.remove();
    }
  });
  it('快速离开与卸载均会取消等待，重新移入取消延迟关闭', async () => {
    vi.useFakeTimers();
    const change = vi.fn();
    const enter = vi.fn();
    const { unmount } = render(
      <Tooltip
        trigger={<button onMouseEnter={enter}>悬停</button>}
        delay={50}
        closeDelay={25}
        onOpenChange={change}
      >
        提示
      </Tooltip>,
    );
    const button = screen.getByRole('button');
    fireEvent.mouseEnter(button);
    fireEvent.mouseLeave(button);
    await act(() => vi.advanceTimersByTimeAsync(60));
    expect(change).not.toHaveBeenCalled();
    fireEvent.mouseEnter(button);
    await act(() => vi.advanceTimersByTimeAsync(50));
    expect(change).toHaveBeenCalledWith(true);
    expect(enter).toHaveBeenCalledTimes(2);
    fireEvent.mouseLeave(button);
    fireEvent.mouseEnter(button);
    await act(() => vi.advanceTimersByTimeAsync(30));
    expect(change).toHaveBeenCalledTimes(1);
    fireEvent.mouseLeave(button);
    await act(() => vi.advanceTimersByTimeAsync(25));
    expect(change).toHaveBeenLastCalledWith(false);
    fireEvent.mouseEnter(button);
    unmount();
    await vi.runAllTimersAsync();
    expect(change).toHaveBeenCalledTimes(2);
  });
  it('禁用和空内容不产生悬空关联', () => {
    const change = vi.fn();
    const trigger = <button>禁用</button>;
    const { rerender } = render(
      <Tooltip disabled trigger={trigger} defaultOpen onOpenChange={change}>
        提示
      </Tooltip>,
    );
    fireEvent.focus(screen.getByRole('button'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(change).not.toHaveBeenCalled();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      rerender(
        <Tooltip trigger={trigger} open>
          {null}
        </Tooltip>,
      );
      expect(warning).toHaveBeenCalled();
      expect(screen.getByRole('button')).not.toHaveAttribute('aria-describedby');
    } finally {
      warning.mockRestore();
    }
  });
});
