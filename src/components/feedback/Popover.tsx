import { ScopedPortal } from '../../foundations/FontScope';
import {
  cloneElement,
  Fragment,
  forwardRef,
  isValidElement,
  useId,
  useRef,
  type HTMLProps,
  type Ref,
} from 'react';
import {
  arrow as alignArrow,
  autoUpdate,
  flip,
  offset as gap,
  shift,
  size,
  FloatingFocusManager,
  FloatingNode,
  FloatingOverlay,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useInteractions,
  useMergeRefs,
} from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { LayerRoot, useLayerPresence } from './Layer';
import type { PopoverProps } from './types';

export const Popover = forwardRef<HTMLDivElement, PopoverProps>(function Popover(props, ref) {
  const { trigger, children } = props;
  if (
    !isValidElement(trigger) ||
    trigger.type === Fragment ||
    children == null ||
    typeof children === 'boolean' ||
    (typeof children === 'string' && !children.trim())
  ) {
    if (import.meta.env.DEV) console.warn('Popover 需要单个可接收 ref 的触发元素和非空内容');
    return trigger;
  }
  return (
    <LayerRoot>
      <PopoverLayer {...props} ref={ref} />
    </LayerRoot>
  );
});

const PopoverLayer = forwardRef<HTMLDivElement, PopoverProps>(function PopoverLayer(
  {
    trigger,
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    placement = 'bottom-start',
    offset = 8,
    modal = false,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    arrow = true,
    matchTriggerWidth = false,
    initialFocusRef,
    portalContainer,
    className,
    ...aria
  },
  ref,
) {
  const [visible, set] = useValue(open, defaultOpen, onOpenChange);
  const id = useId();
  const parent = useFloatingParentNodeId();
  const nodeId = useFloatingNodeId();
  const arrowRef = useRef<HTMLSpanElement>(null);
  const {
    context,
    refs,
    elements,
    floatingStyles,
    middlewareData,
    placement: actual,
    isPositioned,
  } = useFloating({
    open: visible,
    onOpenChange: set,
    nodeId,
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      gap(offset),
      flip({ padding: 8, fallbackAxisSideDirection: 'start' }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ availableHeight, availableWidth, elements, rects }) {
          Object.assign(elements.floating.style, {
            width: matchTriggerWidth ? rects.reference.width + 'px' : '',
            maxWidth: Math.max(0, availableWidth) + 'px',
            '--au-popover-available': Math.max(0, availableHeight) + 'px',
          });
        },
      }),
      arrow && alignArrow({ element: arrowRef, padding: 8 }),
    ],
  });
  const click = useClick(context);
  const dismiss = useDismiss(context, {
    escapeKey: closeOnEscape,
    outsidePress: closeOnOutsideClick,
    bubbles: false,
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([click, dismiss]);
  const originalRef: Ref<HTMLElement> | undefined =
    Object.getOwnPropertyDescriptor(trigger.props, 'ref')?.value ??
    Object.getOwnPropertyDescriptor(trigger, 'ref')?.value;
  const reference = useMergeRefs([originalRef, refs.setReference]);
  const content = useMergeRefs([ref, refs.setFloating]);
  const present = useLayerPresence(visible, elements.floating);
  const position = middlewareData.arrow;
  if (import.meta.env.DEV && modal && !aria['aria-label'] && !aria['aria-labelledby'])
    console.warn('模态 Popover 需要 aria-label 或 aria-labelledby');
  return (
    <FloatingNode id={nodeId}>
      {cloneElement<HTMLProps<HTMLElement>>(trigger, {
        ...getReferenceProps(trigger.props),
        ref: reference,
        'aria-expanded': visible,
        'aria-controls': visible && elements.floating ? id : undefined,
        'aria-haspopup': modal ? 'dialog' : undefined,
      })}
      {present && (
        <ScopedPortal root={portalContainer ?? undefined}>
          {modal && (
            <FloatingOverlay
              lockScroll
              className="au-popover__overlay"
              data-state={visible ? 'open' : 'closed'}
            />
          )}
          <FloatingFocusManager
            context={context}
            disabled={!visible}
            modal={modal}
            initialFocus={initialFocusRef ?? (modal ? 0 : -1)}
            closeOnFocusOut={false}
            visuallyHiddenDismiss={modal ? '关闭' : false}
          >
            <div
              {...getFloatingProps()}
              {...(modal ? aria : {})}
              ref={content}
              id={id}
              role={modal ? 'dialog' : undefined}
              aria-modal={modal || undefined}
              className={cn('au-popover', 'au-material--plain', className)}
              data-nested={parent != null || undefined}
              data-side={actual.split('-')[0]}
              data-state={visible ? 'open' : 'closed'}
              style={{
                ...floatingStyles,
                opacity: visible && !isPositioned ? 0 : undefined,
              }}
            >
              <div className="au-popover__body">{children}</div>
              {arrow && (
                <span
                  aria-hidden="true"
                  className="au-popover__arrow"
                  ref={arrowRef}
                  style={{ left: position?.x, top: position?.y }}
                />
              )}
            </div>
          </FloatingFocusManager>
        </ScopedPortal>
      )}
    </FloatingNode>
  );
});
