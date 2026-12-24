import {
  ArchiveHeader,
  ArchiveCard,
  ArchiveMetadata,
  ArchivePanel,
} from '../../playground/src/pages/ArchiveRecords';
import { createRef } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import { Cover, Stamp, TableOfContents, FilmFrame } from '../../src';
it('记录题头把编号、日期、标题和操作交给语义化元素', () => {
  const ref = createRef<HTMLElement>();
  const onClick = vi.fn();
  render(
    <ArchiveHeader
      title="听写"
      archiveNo="AR–02"
      headingLevel={4}
      ref={ref}
      date={<time dateTime="1999">1999</time>}
      actions={<button onClick={onClick}>借阅</button>}
    />,
  );
  expect(ref.current?.tagName).toBe('HEADER');
  expect(screen.getByRole('heading', { level: 4 })).toHaveTextContent('听写');
  expect(ref.current).toContainElement(screen.getByText('AR–02'));
  fireEvent.click(screen.getByRole('button'));
  expect(onClick).toHaveBeenCalledOnce();
});
it('记录标题为区域命名，多卷不重复 ID，材质和强度独立', () => {
  render(
    <>
      <ArchivePanel
        title="签收"
        archiveNo="001"
        textureIntensity={0}
        lightingIntensity={1.5}
        footer="页尾"
      >
        正文
      </ArchivePanel>
      <ArchivePanel title="提交" archiveNo="002" material="plain" headingLevel={3} />
    </>,
  );
  const panel = screen.getByRole('region', { name: '签收' });
  expect(panel).toHaveClass('au-material--paper');
  expect(panel.style.getPropertyValue('--au-texture-scale')).toBe('0');
  expect(panel.style.getPropertyValue('--au-lighting-scale')).toBe('1.5');
  expect(panel).toHaveAttribute('aria-labelledby', screen.getByRole('heading', { level: 2 }).id);
  expect(panel.querySelector('header header')).toBeNull();
  expect(screen.getByRole('region', { name: '提交' })).toHaveClass('au-material--plain');
  expect(screen.getByRole('heading', { level: 3 }).id).not.toBe(
    screen.getByRole('heading', { level: 2 }).id,
  );
});
it('记录字段保留长文本和链接语义，关闭分隔线', () => {
  const ref = createRef<HTMLDListElement>();
  render(
    <ArchiveMetadata
      ref={ref}
      items={[{ label: '附件', value: <a href="#a">听写稿</a> }]}
      separated={false}
      labelWidth={88}
    />,
  );
  expect(ref.current).toHaveAttribute('data-separated', 'false');
  expect(screen.getByRole('term')).toHaveStyle({ width: '88px' });
  expect(screen.getByRole('definition')).toContainElement(screen.getByRole('link'));
});
it('印章钳制角度，仅装饰性印章对读屏隐藏', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    render(
      <>
        <Stamp label="作废" date="12.31" rotate={-30} variant="block" tone="danger" />
        <Stamp label="副本" decorative />
      </>,
    );
    const stamp = screen.getByText('作废').parentElement!;
    expect(stamp).toHaveAttribute('data-tone', 'danger');
    expect(stamp.style.rotate).toBe('-8deg');
    expect(warn).toHaveBeenCalled();
    expect(stamp).not.toHaveAttribute('aria-hidden');
    expect(screen.getByText('副本').parentElement).toHaveAttribute('aria-hidden', 'true');
  } finally {
    warn.mockRestore();
  }
});
it('索引按标题命名，只有带地址的项可导航', () => {
  render(
    <TableOfContents
      title="总目"
      variant="numbered"
      entries={[
        { id: 'a', label: '卷首', href: '#a', active: true },
        { id: 'b', label: '附注', level: 1, locator: '024' },
      ]}
    />,
  );
  expect(screen.getByRole('navigation')).toHaveAccessibleName('总目');
  expect(screen.getByRole('link')).toHaveAttribute('aria-current', 'page');
  expect(screen.getByText('附注').closest('a')).toBeNull();
  expect(screen.getByText('02')).toBeVisible();
});
it('封面复用图片处理，失败回退、更换图源和加载事件', () => {
  const load = vi.fn(),
    error = vi.fn();
  const props = {
    alt: '电台',
    title: '海上',
    caption: '第一张',
    fallback: '图片缺失',
    onLoad: load,
    onError: error,
  };
  const view = render(<Cover {...props} src="a.png" treatment="film" frame="film" />);
  const img = screen.getByRole('img');
  expect(img).toHaveAttribute('loading', 'lazy');
  expect(img.parentElement).toHaveAttribute('data-treatment', 'film');
  expect(view.container.querySelectorAll('figure')).toHaveLength(1);
  expect(screen.getByText('第一张').tagName).toBe('FIGCAPTION');
  expect(img.parentElement).not.toContainElement(screen.getByText('海上'));
  fireEvent.error(img);
  expect(error).toHaveBeenCalledOnce();
  expect(screen.getByText('图片缺失')).toBeVisible();
  view.rerender(<Cover {...props} src="b.png" />);
  fireEvent.load(screen.getByRole('img'));
  expect(load).toHaveBeenCalledOnce();
  expect(screen.getByRole('img').parentElement).toHaveAttribute('data-treatment', 'none');
});
it('记录卡片以文章呈现，不留空封面，选中不伪造按钮', () => {
  const props = { archiveNo: 'A3', title: '补录' };
  const view = render(<ArchiveCard {...props} metadata={[]} selected />);
  const card = screen.getByRole('article');
  expect(card).toHaveClass('au-material--paper');
  expect(card.querySelector('.au-card__media,dl')).toBeNull();
  expect(screen.queryByRole('button')).toBeNull();
  view.rerender(
    <ArchiveCard
      {...props}
      orientation="horizontal"
      cover="扉页"
      metadata={[{ label: '附件', value: '副本' }]}
    />,
  );
  expect(card).toHaveAttribute('data-axis', 'horizontal');
  expect(screen.getByRole('definition')).toHaveTextContent('副本');
});
it.each([
  ['xs', 0],
  ['sm', 6],
  ['md', 9],
  ['lg', 12],
] as const)('胶片框 %s 尺寸下的齿孔数量', (size, count) => {
  const view = render(
    <FilmFrame size={size} frameNo="013" inset={false}>
      <button>打开底片</button>
    </FilmFrame>,
  );
  expect(view.container.querySelectorAll('.au-film-frame__rail > span')).toHaveLength(count * 2);
  expect(screen.getByText('013')).toHaveAttribute('aria-hidden', 'true');
  expect(screen.getByRole('button')).toBeVisible();
});
