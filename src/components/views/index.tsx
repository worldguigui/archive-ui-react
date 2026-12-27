import { useConfirm } from '../feedback/useConfirm';
import { ScopedPortal, useReducedMotion } from '../../foundations/FontScope';
import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  useId,
  Children,
  type HTMLAttributes,
  type ReactNode,
  type AnchorHTMLAttributes,
  type DetailsHTMLAttributes,
  type SVGProps,
  type ButtonHTMLAttributes,
} from 'react';
import {
  Dialog,
  Popover,
  Alert,
  type AlertProps,
  type DialogProps,
  type PopoverProps,
} from '../feedback';
import { Button, Spinner } from '../general';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
type Box = HTMLAttributes<HTMLDivElement>;
export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { disabled?: boolean };
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { disabled, className, href, onClick, ...rest },
  ref,
) {
  return (
    <a
      {...rest}
      ref={ref}
      className={cn('au-link', className)}
      aria-disabled={disabled}
      href={disabled ? undefined : href}
      onClick={disabled ? undefined : onClick}
    />
  );
});
export interface IconProps extends SVGProps<SVGSVGElement> {
  label?: string;
}
export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
  { label, className, ...rest },
  ref,
) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      width="1em"
      height="1em"
      {...rest}
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      className={cn('au-icon', className)}
    />
  );
});
export interface BackTopProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  threshold?: number;
  target?: HTMLElement | null;
}
export const BackTop = forwardRef<HTMLButtonElement, BackTopProps>(function BackTop(
  { target, threshold = 300, onClick, className, children = '↑', ...rest },
  ref,
) {
  const [show, set] = useState(false);
  useEffect(() => {
    const el = target ?? window;
    function scroll() {
      set((target?.scrollTop ?? window.scrollY) >= threshold);
    }
    scroll();
    el.addEventListener('scroll', scroll);
    return () => el.removeEventListener('scroll', scroll);
  }, [target, threshold]);
  return show ? (
    <Button
      ref={ref}
      aria-label="返回顶部"
      {...rest}
      className={cn('au-back-top', className)}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) (target ?? window).scrollTo({ top: 0 });
      }}
    >
      {children}
    </Button>
  ) : null;
});
export interface AnchorProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: readonly { href: string; label: ReactNode }[];
  activeHref?: string;
}
export const Anchor = forwardRef<HTMLElement, AnchorProps>(function Anchor(
  { items, activeHref, className, ...rest },
  ref,
) {
  const [hash, set] = useState('');
  useEffect(() => {
    const update = () => set(window.location.hash);
    update();
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  return (
    <nav aria-label="页内导航" {...rest} ref={ref} className={cn('au-anchor', className)}>
      {items.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={i.href === (activeHref ?? hash) ? 'location' : undefined}
        >
          {i.label}
        </Link>
      ))}
    </nav>
  );
});
export interface DrawerProps extends DialogProps {
  side?: 'left' | 'right' | 'bottom' | 'top';
}
export const Drawer = forwardRef<HTMLDivElement, DrawerProps>(function Drawer(
  { side = 'right', className, ...rest },
  ref,
) {
  return (
    <Dialog {...rest} ref={ref} className={cn('au-drawer', 'au-drawer--' + side, className)} />
  );
});
export interface CollapseProps extends Omit<DetailsHTMLAttributes<HTMLDetailsElement>, 'title'> {
  title: ReactNode;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
export const Collapse = forwardRef<HTMLDetailsElement, CollapseProps>(function Collapse(
  { title, open, defaultOpen = false, onOpenChange, className, children, ...rest },
  ref,
) {
  const [show, set] = useValue(open, defaultOpen, onOpenChange);
  return (
    <details {...rest} ref={ref} className={cn('au-collapse', className)} open={show}>
      <summary
        onClick={(e) => {
          e.preventDefault();
          set(!show);
        }}
      >
        {title}
      </summary>
      {children}
    </details>
  );
});
export interface CarouselProps extends Box {
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (n: number) => void;
  loop?: boolean;
  interval?: number;
}
export const Carousel = forwardRef<HTMLDivElement, CarouselProps>(function Carousel(
  {
    children,
    index,
    defaultIndex = 0,
    onIndexChange,
    loop = true,
    interval = 0,
    className,
    ...rest
  },
  ref,
) {
  const reduced = useReducedMotion();
  const slides = Children.toArray(children),
    count = slides.length;
  const [value, set] = useValue(index, defaultIndex, onIndexChange);
  const advance = useRef(set);
  useEffect(() => {
    advance.current = set;
  });
  const [hover, pause] = useState(false),
    [stopped, stop] = useState(false);
  const at = Math.max(0, Math.min(count - 1, value));
  function change(n: number) {
    if (count > 1) set(loop ? (n + count) % count : Math.min(count - 1, Math.max(0, n)));
  }
  useEffect(() => {
    if (reduced || interval <= 0 || hover || stopped || count < 2 || (!loop && at === count - 1))
      return;
    const timer = setTimeout(() => advance.current((at + 1) % count), interval);
    return () => clearTimeout(timer);
  }, [interval, hover, stopped, count, loop, at, reduced]);
  return (
    <div
      role="region"
      aria-roledescription="轮播"
      {...rest}
      ref={ref}
      className={cn('au-carousel', className)}
      onMouseEnter={(e) => {
        pause(true);
        rest.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        pause(false);
        rest.onMouseLeave?.(e);
      }}
      onFocus={(e) => {
        if (interval > 0 && !reduced && !e.currentTarget.contains(e.relatedTarget)) stop(true);
        rest.onFocus?.(e);
      }}
    >
      <div aria-live={stopped || reduced || !interval ? 'polite' : 'off'}>{slides[at]}</div>
      {count > 1 && (
        <div className="au-carousel__controls">
          <Button
            size="sm"
            variant="ghost"
            aria-label="上一张"
            disabled={!loop && !at}
            onClick={() => change(at - 1)}
          >
            ‹
          </Button>
          {at + 1} / {count}
          <Button
            size="sm"
            variant="ghost"
            aria-label="下一张"
            disabled={!loop && at === count - 1}
            onClick={() => change(at + 1)}
          >
            ›
          </Button>
          {interval > 0 && !reduced && (
            <Button variant="ghost" onClick={() => stop(!stopped)}>
              {stopped ? '播放' : '暂停'}
            </Button>
          )}
        </div>
      )}
    </div>
  );
});
export interface LoadingProps extends Box {
  active?: boolean;
  label?: ReactNode;
}
export const Loading = forwardRef<HTMLDivElement, LoadingProps>(function Loading(
  { active = true, label = '加载中', className, children, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} className={cn('au-loading', className)} aria-busy={active}>
      <div
        ref={(node) => {
          node?.toggleAttribute('inert', active);
        }}
      >
        {children}
      </div>
      {active && (
        <div role="status" className="au-loading__mask">
          <Spinner aria-hidden />
          {label}
        </div>
      )}
    </div>
  );
});
export interface ResultProps extends Omit<Box, 'title' | 'role'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  tone?: AlertProps['tone'];
}
export const Result = forwardRef<HTMLDivElement, ResultProps>(function Result(
  { title, description, icon, action, tone, className, children, ...rest },
  ref,
) {
  return (
    <Alert
      {...rest}
      ref={ref}
      className={cn('au-result', className)}
      tone={tone}
      title={title}
      icon={icon}
      action={action}
    >
      {description}
      {children}
    </Alert>
  );
});
export interface NotificationProps extends AlertProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  duration?: number;
  portalContainer?: HTMLElement | null;
}
export function Notification({
  open,
  defaultOpen = false,
  onOpenChange,
  duration = 0,
  portalContainer,
  className,
  onDismiss,
  ...rest
}: NotificationProps) {
  const [show, set] = useValue(open, defaultOpen, onOpenChange);
  const [hover, hovering] = useState(false);
  const [focus, focusing] = useState(false);
  const [region, setRegion] = useState<HTMLElement | null>(null);
  useEffect(() => {
    if (!show) return;
    const root = portalContainer ?? document.body;
    let stack = root.querySelector<HTMLElement>(':scope > .au-notification-region');
    if (!stack) {
      stack = root.ownerDocument.createElement('div');
      stack.className = 'au-toast-region au-notification-region';
      stack.dataset.placement = 'top-right';
      root.append(stack);
    }
    setRegion(stack);
    const target = stack;
    return () => {
      setRegion(null);
      queueMicrotask(() => {
        if (!target.childElementCount) target.remove();
      });
    };
  }, [show, portalContainer]);
  const paused = hover || focus;
  const close = useRef(set);
  useEffect(() => {
    close.current = set;
  });
  useEffect(() => {
    if (!show) {
      hovering(false);
      focusing(false);
    }
  }, [show]);
  useEffect(() => {
    if (!show || duration <= 0 || paused) return;
    const timer = setTimeout(() => close.current(false), duration);
    return () => clearTimeout(timer);
  }, [show, duration, paused]);
  return show && region ? (
    <ScopedPortal root={region}>
      <div
        onMouseEnter={() => hovering(true)}
        onMouseLeave={() => hovering(false)}
        onFocus={() => focusing(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) focusing(false);
        }}
      >
        <Alert
          dismissible
          {...rest}
          className={cn('au-notification', 'au-toast', className)}
          onDismiss={(e) => {
            onDismiss?.(e);
            if (!e.defaultPrevented) {
              set(false);
            }
          }}
        />
      </div>
    </ScopedPortal>
  ) : null;
}
export interface PopconfirmProps extends Omit<PopoverProps, 'children'> {
  title: ReactNode;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onConfirmError?: (error: unknown) => void;
  onCancel?: () => void;
}
export function Popconfirm({
  title,
  confirmText = '确认',
  cancelText = '取消',
  onConfirm,
  onConfirmError,
  onCancel,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
  ...rest
}: PopconfirmProps) {
  const [show, set] = useValue(open, defaultOpen, onOpenChange);
  const { busy, run } = useConfirm(show, onConfirm, () => set(false), onConfirmError);
  const id = useId();
  return (
    <Popover
      modal
      aria-labelledby={id}
      {...rest}
      open={show}
      onOpenChange={busy ? undefined : set}
      className={cn('au-popconfirm', className)}
    >
      <div id={id}>{title}</div>
      <div className="au-popconfirm__actions">
        <Button
          variant="ghost"
          disabled={busy}
          onClick={() => {
            if (busy) return;
            onCancel?.();
            set(false);
          }}
        >
          {cancelText}
        </Button>
        <Button loading={busy} onClick={run}>
          {confirmText}
        </Button>
      </div>
    </Popover>
  );
}

export * from './Reading';
