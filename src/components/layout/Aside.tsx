import {
  createContext,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '../../foundations/utilities/cn';
import { IconButton } from '../general';

export const AsideCollapsed = createContext(false);

export interface AsideProps extends HTMLAttributes<HTMLElement> {
  width?: CSSProperties['width'];
  collapsed?: boolean;
  collapsedContent?: ReactNode;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  collapsedWidth?: CSSProperties['width'];
  /** 视口宽度不超过该值（px）时暂时收起，离开时恢复。 */
  breakpoint?: number;
  onCollapse?: (collapsed: boolean, reason: 'trigger' | 'breakpoint') => void;
  collapseLabel?: string;
  expandLabel?: string;
}

export const Aside = forwardRef<HTMLElement, AsideProps>(function Aside(
  {
    width,
    collapsed,
    collapsedContent,
    collapsible = false,
    defaultCollapsed = false,
    collapsedWidth = 'var(--au-aside-collapsed-width)',
    breakpoint,
    onCollapse,
    collapseLabel = '收起侧栏',
    expandLabel = '展开侧栏',
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const id = useId();
  const [local, setLocal] = useState(defaultCollapsed);
  const compact = collapsed ?? (collapsible && local);
  const current = useRef(compact);
  const request = useRef(onCollapse);
  const controlled = collapsed !== undefined;

  useEffect(() => {
    current.current = compact;
    request.current = onCollapse;
  }, [compact, onCollapse]);

  // 断点内仍可手动展开。只在进入断点时保存宽屏偏好。
  const limit = collapsible ? breakpoint : undefined;
  const wide = useRef<boolean>();
  useEffect(() => {
    const media =
      limit !== undefined && limit > 0 && typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: ' + limit + 'px)')
        : undefined;
    function sync() {
      const narrow = media?.matches ?? false;
      if (narrow === (wide.current !== undefined)) return;
      const next = narrow || !!wide.current;
      wide.current = narrow ? current.current : undefined;
      if (next === current.current) return;
      if (!controlled) setLocal(next);
      request.current?.(next, 'breakpoint');
    }
    sync();
    media?.addEventListener('change', sync);
    return () => media?.removeEventListener('change', sync);
  }, [limit, controlled]);

  if (!collapsible) {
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
  }
  return (
    <aside
      {...rest}
      ref={ref}
      className={cn('au-aside', 'au-aside--collapsible', className)}
      data-collapsed={compact}
      style={{ width: compact ? collapsedWidth : width, ...style }}
    >
      <div className="au-aside__toolbar">
        <IconButton
          size="sm"
          aria-label={compact ? expandLabel : collapseLabel}
          aria-expanded={!compact}
          aria-controls={id}
          onClick={() => {
            if (!controlled) setLocal(!compact);
            onCollapse?.(!compact, 'trigger');
          }}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor">
            <path d="M1.5 2.5h15v13h-15zM6 3v12" />
            <path d={compact ? 'M10 6l3 3-3 3' : 'M13 6l-3 3 3 3'} />
          </svg>
        </IconButton>
      </div>
      <div id={id} className="au-aside__content">
        <AsideCollapsed.Provider value={compact}>
          {compact && collapsedContent != null ? collapsedContent : children}
        </AsideCollapsed.Provider>
      </div>
    </aside>
  );
});
