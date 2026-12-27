import { forwardRef, useRef, type HTMLAttributes, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import type { Orientation } from '../../foundations/types';
type Box = HTMLAttributes<HTMLDivElement>;
export type Gap = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number;
function space(gap: Gap) {
  return typeof gap === 'number' ? gap : gap === 'none' ? 0 : 'var(--au-space-' + gap + ')';
}
export interface ContainerProps extends Box {
  maxWidth?: CSSProperties['maxWidth'];
  padding?: Gap;
}
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  { maxWidth, padding = 'md', style, className, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-container', className)}
      style={{ maxWidth, padding: space(padding), ...style }}
    />
  );
});
export interface FlexProps extends Box {
  gap?: Gap;
  vertical?: boolean;
  wrap?: boolean;
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
}
export const Flex = forwardRef<HTMLDivElement, FlexProps>(function Flex(
  { gap = 'none', vertical, wrap, align, justify, className, style, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-flex', className)}
      style={{
        gap: space(gap),
        flexDirection: vertical ? 'column' : 'row',
        flexWrap: wrap ? 'wrap' : 'nowrap',
        alignItems: align,
        justifyContent: justify,
        ...style,
      }}
    />
  );
});
export type SpaceProps = FlexProps;
export const Space = forwardRef<HTMLDivElement, SpaceProps>(function Space(
  { className, ...rest },
  ref,
) {
  return (
    <Flex gap="sm" align="center" wrap {...rest} ref={ref} className={cn('au-space', className)} />
  );
});
export interface GridProps extends Box {
  columns?: number | string;
  gap?: Gap;
}
export const Grid = forwardRef<HTMLDivElement, GridProps>(function Grid(
  { columns = 2, gap = 'md', style, className, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      className={cn('au-grid', className)}
      ref={ref}
      style={{
        gridTemplateColumns:
          typeof columns === 'number'
            ? 'repeat(' + Math.max(1, Math.floor(columns)) + ', minmax(0,1fr))'
            : columns,
        gap: space(gap),
        ...style,
      }}
    />
  );
});
export interface RowProps extends Box {
  gutter?: Gap;
}
export const Row = forwardRef<HTMLDivElement, RowProps>(function Row(
  { gutter, className, style, ...rest },
  ref,
) {
  return (
    <Grid
      {...rest}
      columns={24}
      gap={0}
      style={
        {
          '--au-row-gutter': typeof gutter === 'number' ? gutter + 'px' : space(gutter ?? 0),
          rowGap: 'var(--au-row-gutter)',
          ...style,
        } as CSSProperties
      }
      ref={ref}
      className={cn('au-row', className)}
    />
  );
});
export interface ColProps extends Box {
  span?: number;
  offset?: number;
}
export const Col = forwardRef<HTMLDivElement, ColProps>(function Col(
  { span = 24, offset = 0, className, style, ...rest },
  ref,
) {
  const start = Math.min(23, Math.max(0, Math.floor(offset)));
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-col', className)}
      style={{
        gridColumn:
          (start ? start + 1 + ' / ' : '') +
          'span ' +
          Math.min(24 - start, Math.max(1, Math.floor(span))),
        ...style,
      }}
    />
  );
});
export interface ScrollbarProps extends Box {
  maxHeight?: CSSProperties['maxHeight'];
}
export const Scrollbar = forwardRef<HTMLDivElement, ScrollbarProps>(function Scrollbar(
  { maxHeight, className, style, ...rest },
  ref,
) {
  return (
    <div
      tabIndex={0}
      {...rest}
      className={cn('au-scrollbar', className)}
      ref={ref}
      style={{ maxHeight, ...style }}
    />
  );
});
export interface SplitterProps extends Omit<Box, 'children' | 'defaultValue'> {
  children: [ReactNode, ReactNode];
  orientation?: Orientation;
  value?: number;
  defaultValue?: number;
  onValueChange?: (percent: number) => void;
  min?: number;
  max?: number;
  label?: string;
}
export const Splitter = forwardRef<HTMLDivElement, SplitterProps>(function Splitter(
  {
    children,
    orientation = 'horizontal',
    value,
    defaultValue = 50,
    onValueChange,
    min = 10,
    max = 90,
    label = '调整分区',
    className,
    ...rest
  },
  ref,
) {
  const [v, set] = useValue(value, defaultValue, onValueChange);
  const vertical = orientation === 'vertical';
  const drag = useRef<number>();
  const lower = Math.max(0, Math.min(100, min)),
    upper = Math.max(lower, Math.min(100, max));
  const bound = (x: number) => Math.min(upper, Math.max(lower, x));
  const now = bound(v);
  return (
    <div {...rest} ref={ref} className={cn('au-splitter', className)} data-axis={orientation}>
      <div style={{ flexGrow: now }}>{children[0]}</div>
      <span
        className="au-splitter__handle"
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={vertical ? 'horizontal' : 'vertical'}
        aria-valuemin={lower}
        aria-valuemax={upper}
        aria-valuenow={now}
        onKeyDown={(e) => {
          const keys: Record<string, number> = {
            Home: lower,
            End: upper,
            [vertical ? 'ArrowDown' : 'ArrowRight']: now + 1,
            [vertical ? 'ArrowUp' : 'ArrowLeft']: now - 1,
          };
          if (keys[e.key] != null) {
            e.preventDefault();
            set(bound(keys[e.key]));
          }
        }}
        onPointerDown={(e) => {
          if (e.button === 0) {
            drag.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onLostPointerCapture={() => {
          drag.current = undefined;
        }}
        onPointerMove={(e) => {
          if (drag.current !== e.pointerId) return;
          const rect = e.currentTarget.parentElement!.getBoundingClientRect();
          const extent = vertical ? rect.height : rect.width;
          if (extent)
            set(
              bound(
                Math.round(
                  (100 * (vertical ? e.clientY - rect.top : e.clientX - rect.left)) / extent,
                ),
              ),
            );
        }}
      />
      <div style={{ flexGrow: 100 - now }}>{children[1]}</div>
    </div>
  );
});

export * from './Frame';
export { Aside, type AsideProps } from './Aside';
