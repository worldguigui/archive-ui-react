import {
  cloneElement,
  Fragment,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLProps,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import {
  arrow as arrowMiddleware,
  autoUpdate,
  flip,
  offset as gap,
  shift,
  useFloating,
  useMergeRefs,
} from '@floating-ui/react';
import type { Placement } from '../../../foundations/types';
import { OverlayPortal, useEscape, usePresence } from '../../../foundations/interaction/overlay';

export interface TooltipProps {
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  delay?: number;
  closeDelay?: number;
  placement?: Placement;
  offset?: number;
  arrow?: boolean;
  disabled?: boolean;
  portalContainer?: HTMLElement | null;
}

export function Tooltip({ trigger, children, ...props }: TooltipProps) {
  if (!isValidElement(trigger) || trigger.type === Fragment) {
    if (import.meta.env.DEV) console.warn('Tooltip 需要单个可接收 ref 的触发元素');
    return trigger;
  }
  if (
    children == null ||
    typeof children === 'boolean' ||
    (typeof children === 'string' && !children.trim())
  ) {
    if (import.meta.env.DEV) console.warn('Tooltip 需要非空内容');
    return trigger;
  }

  return (
    <TooltipContent {...props} trigger={trigger}>
      {children}
    </TooltipContent>
  );
}

function TooltipContent({
  disabled,
  trigger,
  children,
  open,
  defaultOpen,
  onOpenChange,
  delay = 300,
  closeDelay = 100,
  placement = 'top',
  offset = 6,
  arrow = true,
  portalContainer,
}: TooltipProps) {
  const id = useId();
  const [internal, setInternal] = useState(() => {
    if (import.meta.env.DEV && open !== undefined && defaultOpen !== undefined)
      console.warn('Tooltip 同时传入 open 和 defaultOpen 时以 open 为准');
    return defaultOpen ?? false;
  });
  const visible = !disabled && (open ?? internal);
  const arrowRef = useRef<HTMLSpanElement>(null);
  const {
    refs,
    elements,
    floatingStyles,
    middlewareData,
    placement: actual,
    isPositioned,
  } = useFloating<HTMLElement>({
    open: visible,
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      gap(offset),
      flip({ padding: 8, fallbackAxisSideDirection: 'start' }),
      shift({ padding: 8, crossAxis: true }),
      arrow && arrowMiddleware({ element: arrowRef, padding: 4 }),
    ],
  });
  const present = usePresence(visible, elements.floating);
  const triggerProps: HTMLProps<HTMLElement> = trigger.props;
  // React 18 的 ref 在元素上，React 19 将它放在 props 上。跳过开发模式的警告 getter。
  const originalRef: Ref<HTMLElement> | undefined =
    Object.getOwnPropertyDescriptor(trigger.props, 'ref')?.value ??
    Object.getOwnPropertyDescriptor(trigger, 'ref')?.value;
  const ref = useMergeRefs([originalRef, refs.setReference]);
  const target = elements.domReference;
  const container =
    portalContainer === undefined
      ? target?.ownerDocument.body
      : (portalContainer ?? target?.parentElement);
  const hovered = useRef(false);
  const focused = useRef(false);
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useCallback(() => {
    clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    setPending(false);
    if (disabled) {
      hovered.current = false;
      focused.current = false;
      setInternal(false);
    }
    return cancel;
  }, [cancel, visible, target, disabled]);
  const request = useCallback(
    (next: boolean, ms = 0) => {
      cancel();
      setPending(false);
      if (disabled || visible === next) return;
      const update = () => {
        setPending(false);
        if (open === undefined) setInternal(next);
        onOpenChange?.(next);
      };
      if (ms > 0) {
        setPending(true);
        timer.current = setTimeout(update, ms);
      } else update();
    },
    [cancel, visible, open, onOpenChange, disabled],
  );
  const dismiss = useCallback(() => request(false), [request]);
  useEscape(visible || pending ? target?.ownerDocument : undefined, dismiss);

  function enter() {
    if (disabled) return;
    hovered.current = true;
    request(true, delay);
  }
  function leave() {
    hovered.current = false;
    if (!focused.current) request(false, closeDelay);
  }

  const describedBy = [triggerProps['aria-describedby'], visible && container && id]
    .filter(Boolean)
    .join(' ');
  const side = actual.split('-')[0];
  const position = middlewareData.arrow;
  return (
    <>
      {cloneElement<HTMLProps<HTMLElement>>(trigger, {
        ref,
        'aria-describedby': describedBy || undefined,
        onMouseEnter: (event) => {
          triggerProps.onMouseEnter?.(event);
          if (!event.defaultPrevented) enter();
        },
        onMouseLeave: (event) => {
          triggerProps.onMouseLeave?.(event);
          leave();
        },
        onFocus: (event) => {
          triggerProps.onFocus?.(event);
          if (!disabled && !event.defaultPrevented) {
            focused.current = true;
            request(true);
          }
        },
        onBlur: (event) => {
          triggerProps.onBlur?.(event);
          focused.current = false;
          if (!hovered.current) request(false, event.relatedTarget ? 0 : closeDelay);
        },
      })}
      {present && target && (
        <OverlayPortal container={container ?? null}>
          <div
            ref={refs.setFloating}
            id={id}
            role="tooltip"
            className="au-tooltip"
            data-side={side}
            data-state={visible ? 'open' : 'closed'}
            aria-hidden={!visible || undefined}
            style={{
              ...floatingStyles,
              visibility: visible && !isPositioned ? 'hidden' : undefined,
            }}
            onMouseEnter={enter}
            onMouseLeave={leave}
          >
            {children}
            {arrow && (
              <span
                ref={arrowRef}
                className="au-tooltip__arrow"
                aria-hidden="true"
                style={{ left: position?.x, top: position?.y }}
              />
            )}
          </div>
        </OverlayPortal>
      )}
    </>
  );
}
