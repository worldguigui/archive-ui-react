import { forwardRef, useRef, type ReactNode, type HTMLAttributes, type CSSProperties } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { Button } from '../general';
type Box = HTMLAttributes<HTMLDivElement>;
export interface LayoutProps extends Box {
  direction?: 'horizontal' | 'vertical';
  responsive?: boolean;
}
export const Layout = forwardRef<HTMLDivElement, LayoutProps>(function Layout(
  { direction = 'vertical', responsive = true, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      {...rest}
      className={cn('au-layout', className)}
      data-direction={direction}
      data-responsive={responsive}
    />
  );
});
export type HeaderProps = HTMLAttributes<HTMLElement>;
export const Header = forwardRef<HTMLElement, HeaderProps>(function Header(
  { className, ...rest },
  ref,
) {
  return <header {...rest} ref={ref} className={cn('au-header', className)} />;
});
export type FooterProps = HTMLAttributes<HTMLElement>;
export const Footer = forwardRef<HTMLElement, FooterProps>(function Footer(
  { className, ...rest },
  ref,
) {
  return <footer {...rest} ref={ref} className={cn('au-footer', className)} />;
});
export interface MainProps extends HTMLAttributes<HTMLElement> {
  as?: 'main' | 'section' | 'article';
}
export const Main = forwardRef<HTMLElement, MainProps>(function Main(
  { as: Tag = 'main', className, ...rest },
  ref,
) {
  return <Tag {...rest} ref={ref} className={cn('au-main', className)} />;
});
export interface AsideProps extends HTMLAttributes<HTMLElement> {
  width?: CSSProperties['width'];
  collapsed?: boolean;
  collapsedContent?: ReactNode;
}
export const Aside = forwardRef<HTMLElement, AsideProps>(function Aside(
  { width, collapsed, collapsedContent, className, style, children, ...rest },
  ref,
) {
  return (
    <aside
      {...rest}
      ref={ref}
      className={cn('au-aside', className)}
      data-collapsed={collapsed}
      hidden={rest.hidden || (!!collapsed && collapsedContent == null)}
      style={{ width: collapsed ? undefined : width, ...style }}
    >
      {collapsed ? collapsedContent : children}
    </aside>
  );
});
export interface PageHeaderProps extends Omit<HeaderProps, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}
export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  {
    title,
    description,
    actions,
    onBack,
    backLabel = '返回',
    level = 1,
    children,
    className,
    ...rest
  },
  ref,
) {
  const Heading = ('h' + level) as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return (
    <header {...rest} ref={ref} className={cn('au-page-header', className)}>
      {onBack && (
        <Button size="sm" variant="ghost" onClick={onBack}>
          <span aria-hidden>← </span>
          {backLabel}
        </Button>
      )}
      <div className="au-page-header__body">
        <Heading className="au-page-header__title">{title}</Heading>
        {description && <div className="au-page-header__description">{description}</div>}
        {children}
      </div>
      {actions && <div className="au-page-header__actions">{actions}</div>}
    </header>
  );
});
export interface AffixProps extends Box {
  edge?: 'top' | 'bottom';
  offset?: number;
}
export const Affix = forwardRef<HTMLDivElement, AffixProps>(function Affix(
  { edge = 'top', offset = 0, className, style, ...rest },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-affix', className)}
      style={{ [edge]: offset, ...style }}
    />
  );
});
export interface ResizableProps extends Box {
  axis?: 'width' | 'height';
  size?: number;
  defaultSize?: number;
  min?: number;
  max?: number;
  step?: number;
  onSizeChange?: (size: number) => void;
  label?: string;
  disabled?: boolean;
}
export const Resizable = forwardRef<HTMLDivElement, ResizableProps>(function Resizable(
  {
    axis = 'width',
    size,
    defaultSize = 320,
    min = 100,
    max = 960,
    step = 10,
    onSizeChange,
    label = '调整尺寸',
    disabled,
    children,
    style,
    className,
    ...rest
  },
  ref,
) {
  const [value, set] = useValue(size, defaultSize, onSizeChange);
  const lower = Math.max(0, min),
    upper = Math.max(max, lower);
  const bound = (n: number) => Math.max(lower, Math.min(upper, Math.round(n)));
  const current = bound(value);
  const drag = useRef<{ pointer: number; start: number; extent: number; direction: number } | null>(
    null,
  );
  const width = axis === 'width';
  return (
    <div
      {...rest}
      ref={ref}
      data-axis={axis}
      className={cn('au-resizable', className)}
      style={{ [axis]: current, ...style }}
    >
      <div className="au-resizable__content">{children}</div>
      <div
        role="separator"
        aria-label={label}
        aria-disabled={disabled}
        aria-valuemin={lower}
        aria-valuemax={upper}
        aria-valuenow={current}
        aria-valuetext={current + ' px'}
        aria-orientation={width ? 'vertical' : 'horizontal'}
        tabIndex={disabled ? -1 : 0}
        className="au-resizable__handle"
        onKeyDown={(e) => {
          if (disabled) return;
          const delta =
            width && getComputedStyle(e.currentTarget).direction === 'rtl' ? -step : step;
          const next = (
            {
              Home: lower,
              End: upper,
              [width ? 'ArrowLeft' : 'ArrowUp']: current - delta,
              [width ? 'ArrowRight' : 'ArrowDown']: current + delta,
            } as Record<string, number>
          )[e.key];
          if (next !== undefined) {
            e.preventDefault();
            set(bound(next));
          }
        }}
        onPointerDown={(e) => {
          if (disabled || e.button !== 0 || !e.isPrimary) return;
          const handle = e.currentTarget;
          drag.current = {
            pointer: e.pointerId,
            start: width ? e.clientX : e.clientY,
            extent: handle.parentElement!.getBoundingClientRect()[axis],
            direction: width && getComputedStyle(handle).direction === 'rtl' ? -1 : 1,
          };
          handle.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!disabled && d?.pointer === e.pointerId)
            set(bound(d.extent + ((width ? e.clientX : e.clientY) - d.start) * d.direction));
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      />
    </div>
  );
});
