import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Avatar, Badge, Divider, IconButton, Skeleton, Spinner, Tag, Typography } from '../../src';

describe('Typography', () => {
  it.each(['display', 'heading', 'title', 'body', 'caption', 'label', 'numeric'] as const)(
    '映射 %s 的默认标签',
    (variant) => {
      const tags = {
        display: 'H1',
        heading: 'H2',
        title: 'H3',
        body: 'P',
        caption: 'SPAN',
        label: 'SPAN',
        numeric: 'SPAN',
      };
      render(<Typography variant={variant}>记录</Typography>);
      const el = screen.getByText('记录');
      expect(el.tagName).toBe(tags[variant]);
      expect(el).toHaveClass('au-typography', `au-typography--${variant}`);
    },
  );
  it('转发语义标签、完整文本和行数', () => {
    const ref = createRef<HTMLElement>();
    const { rerender } = render(
      <Typography
        as="time"
        dateTime="1999"
        weight="bold"
        italic
        ref={ref}
        tone="gold"
        className="sample"
        truncate={2}
      >
        长文本
      </Typography>,
    );
    expect(ref.current).toHaveClass(
      'au-typography--gold',
      'sample',
      'au-typography--bold',
      'au-typography--italic',
      'au-typography--clamp',
    );
    expect(ref.current).toHaveAttribute('datetime', '1999');
    expect(ref.current?.style.webkitLineClamp).toBe('2');
    rerender(<Typography truncate>长文本</Typography>);
    expect(screen.getByText('长文本')).toHaveClass('au-typography--truncate');
  });
});

describe('Divider', () => {
  it.each(['solid', 'dashed', 'dotted', 'etch'] as const)('支持带标签的 %s 分隔线', (variant) => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Divider
        ref={ref}
        variant={variant}
        label="附录"
        className="line"
        id="line"
        labelPosition="end"
      />,
    );
    expect(ref.current).toBe(screen.getByRole('separator'));
    expect(ref.current).toHaveAttribute('id', 'line');
    expect(ref.current).toHaveAttribute('aria-orientation', 'horizontal');
    expect(ref.current).toHaveTextContent('附录');
    expect(ref.current).toHaveClass(
      'au-divider',
      'line',
      'au-divider--end',
      `au-divider--${variant}`,
    );
  });
  it('垂直分隔符和装饰线的语义不同', () => {
    const { rerender, container } = render(<Divider orientation="vertical" />);
    expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    rerender(<Divider decorative />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstChild).not.toHaveAttribute('role');
  });
});

describe('Spinner', () => {
  it('独立状态可读，装饰模式不重复播报', () => {
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = render(
      <Spinner ref={ref} id="sync" size="lg" className="sample" tone="accent" label="同步中" />,
    );
    expect(ref.current).toBe(screen.getByRole('status', { name: '同步中' }));
    expect(ref.current).toHaveTextContent('同步中');
    expect(ref.current).toHaveClass('sample', 'au-spinner', 'au-spinner--accent', 'au-spinner--lg');
    expect(ref.current).toHaveAttribute('aria-live', 'polite');
    expect(ref.current).toHaveAttribute('id', 'sync');
    rerender(<Spinner ref={ref} aria-hidden />);
    expect(ref.current).not.toHaveAttribute('role');
    expect(ref.current).toBeEmptyDOMElement();
  });
});

describe('Skeleton', () => {
  it('按行设置高度，矩形和圆形忽略行数', () => {
    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <Skeleton ref={ref} className="sample" id="box" lines={3} height={14} width="80%" />,
    );
    expect(ref.current).toHaveClass(
      'au-skeleton',
      'sample',
      'au-skeleton--text',
      'au-skeleton--pulse',
    );
    expect(ref.current).toHaveAttribute('id', 'box');
    expect(ref.current).toHaveAttribute('aria-hidden', 'true');
    expect(ref.current).toHaveStyle({ width: '80%' });
    expect(ref.current?.children).toHaveLength(3);
    expect(ref.current?.firstChild).toHaveStyle({ height: '14px' });
    rerender(<Skeleton ref={ref} variant="rect" animation="none" height={80} />);
    expect(ref.current).toHaveStyle({ height: '80px' });
    expect(ref.current).toHaveClass('au-skeleton--rect', 'au-skeleton--none');
    rerender(<Skeleton ref={ref} variant="circle" width={36} height={78} lines={3} />);
    expect(ref.current).toHaveClass('au-skeleton--circle');
    expect(ref.current?.style.height).toBe('');
    expect(ref.current).toHaveStyle({ width: '36px' });
    expect(ref.current).toBeEmptyDOMElement();
  });
});

describe('IconButton', () => {
  it.each(['ghost', 'outline', 'solid'] as const)('保留原生按钮行为和名称 %s', (variant) => {
    const ref = createRef<HTMLButtonElement>();
    const click = vi.fn();
    const { rerender } = render(
      <IconButton
        ref={ref}
        className="sample"
        aria-label="关闭"
        shape="circle"
        variant={variant}
        onClick={click}
      >
        叉
      </IconButton>,
    );
    const button = screen.getByRole('button', { name: '关闭' });
    expect(ref.current).toBe(button);
    expect(button).toHaveClass(
      'au-icon-button',
      'sample',
      'au-icon-button--circle',
      `au-icon-button--${variant}`,
    );
    expect(button).toHaveAttribute('type', 'button');
    expect(screen.getByText('叉')).toHaveAttribute('aria-hidden', 'true');
    fireEvent.click(button);
    button.focus();
    rerender(
      <IconButton loading aria-label="关闭" onClick={click}>
        叉
      </IconButton>,
    );
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button.querySelector('.au-spinner')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText('叉')).toBeNull();
    fireEvent.click(button);
    rerender(
      <IconButton disabled loading aria-label="关闭" onClick={click}>
        叉
      </IconButton>,
    );
    expect(button).toBeDisabled();
    expect(button.querySelector('.au-spinner')).toBeNull();
    fireEvent.click(button);
    expect(click).toHaveBeenCalledTimes(1);
  });
});

describe('Badge', () => {
  it('计数向下取整，溢出时保留准确描述', () => {
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = render(
      <Badge count={101.9} label="未读" id="count" ref={ref} className="sample" tone="info" />,
    );
    expect(ref.current).toHaveClass('sample', 'au-badge', 'au-badge--info');
    expect(ref.current).toHaveAttribute('id', 'count');
    expect(screen.getByRole('img', { name: '未读 101' })).toHaveTextContent('99+');
    rerender(<Badge count={0} />);
    expect(screen.queryByText('0')).toBeNull();
    rerender(<Badge count={0} showZero />);
    expect(screen.getByText('0')).toBeVisible();
  });
  it('圆点和子元素各自保留可访问名称，隐藏计数仍保留子元素', () => {
    const { rerender } = render(
      <Badge dot label="在线" tone="success">
        <button>记录</button>
      </Badge>,
    );
    expect(screen.getByRole('img', { name: '在线' })).toBeVisible();
    const button = screen.getByRole('button', { name: '记录' });
    rerender(
      <Badge count={0}>
        <button>记录</button>
      </Badge>,
    );
    expect(button).toBeVisible();
    expect(screen.queryByRole('img')).toBeNull();
  });
});

describe('Tag', () => {
  it.each(['outline', 'ghost', 'solid', 'archive'] as const)('移除 %s 只发出事件', (variant) => {
    const ref = createRef<HTMLSpanElement>();
    const remove = vi.fn();
    const { rerender } = render(
      <Tag className="sample" id="tag" variant={variant} ref={ref} onRemove={remove} icon="☆">
        机密
      </Tag>,
    );
    expect(ref.current).toHaveClass('au-tag', 'sample', `au-tag--${variant}`);
    expect(ref.current).toHaveAttribute('id', 'tag');
    expect(screen.getByText('☆')).toHaveAttribute('aria-hidden', 'true');
    const button = screen.getByRole('button', { name: '移除：机密' });
    expect(button).toHaveAttribute('type', 'button');
    fireEvent.click(button);
    expect(remove).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }));
    expect(screen.getByText('机密')).toBeVisible();
    rerender(
      <Tag disabled onRemove={remove} removeLabel="删除分类">
        机密
      </Tag>,
    );
    const disabled = screen.getByRole('button', { name: '删除分类' });
    expect(disabled).toBeDisabled();
    fireEvent.click(disabled);
    expect(remove).toHaveBeenCalledTimes(1);
    rerender(<Tag>机密</Tag>);
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('Avatar', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['张岱', '张岱'],
    ['Verne', 'VE'],
    ['👩‍🎨林月', '👩‍🎨林'],
  ])('生成 %s 的缩写', (name, expected) => {
    render(<Avatar name={name} />);
    expect(screen.getByRole('img', { name }).textContent).toBe(expected);
  });
  it('加载失败后重试新地址，纯装饰不朗读', () => {
    const error = vi.fn();
    const ref = createRef<HTMLSpanElement>();
    const { rerender } = render(
      <Avatar
        src="one"
        name="设计组"
        ref={ref}
        id="avatar"
        className="sample"
        shape="square"
        onImageError={error}
      />,
    );
    expect(ref.current).toHaveClass('au-avatar', 'sample', 'au-avatar--square');
    expect(ref.current).toHaveAttribute('id', 'avatar');
    fireEvent.error(screen.getByAltText('设计组'));
    expect(error).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('img', { name: '设计组' })).toHaveTextContent('设计');
    rerender(<Avatar src="two" name="设计组" alt="组长" fallback="?" />);
    expect(screen.getByText('?')).toBeVisible();
    const image = screen.getByAltText('组长');
    fireEvent.load(image);
    expect(screen.getByRole('img', { name: '组长' })).toBe(image);
    expect(screen.queryByText('?')).toBeNull();
    rerender(<Avatar name="设计组" alt="" />);
    expect(screen.queryByRole('img')).toBeNull();
  });
});
