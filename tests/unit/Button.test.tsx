import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../../src/components/general/Button';

describe('Button', () => {
  it('渲染文本并应用默认样式 class', () => {
    render(<Button>提交</Button>);
    const button = screen.getByRole('button', { name: '提交' });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass(
      'au-button',
      'au-button--solid',
      'au-button--neutral',
      'au-button--md',
    );
  });

  it('默认 type 为 button，并允许覆盖为 submit', () => {
    const { rerender } = render(<Button>保存</Button>);
    expect(screen.getByRole('button', { name: '保存' })).toHaveAttribute('type', 'button');

    rerender(<Button type="submit">保存</Button>);
    expect(screen.getByRole('button', { name: '保存' })).toHaveAttribute('type', 'submit');
  });

  it('应用 variant、tone、size 与 fullWidth', () => {
    render(
      <Button variant="outline" tone="gold" size="sm" fullWidth>
        导出
      </Button>,
    );
    expect(screen.getByRole('button', { name: '导出' })).toHaveClass(
      'au-button--outline',
      'au-button--gold',
      'au-button--sm',
      'au-button--full-width',
    );
  });

  it('合并 className 并透传原生属性', () => {
    render(
      <Button className="custom-button" data-testid="archive-button" name="archive">
        打开
      </Button>,
    );
    const button = screen.getByTestId('archive-button');
    expect(button).toHaveClass('custom-button');
    expect(button).toHaveAttribute('name', 'archive');
  });

  it('转发 ref 到原生 button', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>按钮</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toHaveTextContent('按钮');
  });

  it('触发 onClick', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>执行</Button>);
    fireEvent.click(screen.getByRole('button', { name: '执行' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('loading 时显示指示器、设置 aria 状态并阻止点击', () => {
    const onClick = vi.fn();
    render(
      <Button loading loadingText="提交中" onClick={onClick}>
        提交
      </Button>,
    );
    const button = screen.getByRole('button', { name: '提交中' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveClass('au-button--loading');
    expect(button.querySelector('.au-button__spinner')).toBeInTheDocument();
    expect(screen.queryByText('提交')).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('loading 未提供 loadingText 时保留原文本', () => {
    render(<Button loading>提交</Button>);
    expect(screen.getByRole('button', { name: '提交' })).toHaveClass('au-button--loading');
  });

  it('disabled 使用原生禁用语义并阻止点击', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        不可用
      </Button>,
    );
    const button = screen.getByRole('button', { name: '不可用' });
    expect(button).toBeDisabled();
    expect(button).toHaveClass('au-button--solid');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('disabled 优先于 loading，不显示进行中指示器', () => {
    render(
      <Button disabled loading>
        不可用
      </Button>,
    );
    const button = screen.getByRole('button', { name: '不可用' });
    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute('aria-busy');
    expect(button.querySelector('.au-button__spinner')).not.toBeInTheDocument();
  });

  it('装饰图标不进入可访问名称', () => {
    render(
      <Button startIcon={<span data-testid="start" />} endIcon={<span data-testid="end" />}>
        图标按钮
      </Button>,
    );
    const button = screen.getByRole('button', { name: '图标按钮' });
    expect(button.querySelectorAll('.au-button__icon')).toHaveLength(2);
    expect(screen.getByTestId('start').parentElement).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('end').parentElement).toHaveAttribute('aria-hidden', 'true');
  });
});
