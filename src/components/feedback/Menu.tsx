import { ScopedPortal } from '../../foundations/FontScope';
import {
  forwardRef,
  cloneElement,
  useId,
  useRef,
  useState,
  useEffect,
  type HTMLProps,
  type Ref,
  type ReactNode,
} from 'react';
import {
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useInteractions,
  useDismiss,
  autoUpdate,
  offset,
  flip,
  shift,
  size,
  FloatingFocusManager,
  FloatingNode,
  useMergeRefs,
} from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { moveFocus, useTypeahead } from '../shared/keyboard';
import { LayerRoot } from './Layer';
import type { MenuProps, DropdownMenuProps, ContextMenuProps } from './contracts';

const Commands = forwardRef<HTMLDivElement, MenuProps & { afterSelect?: () => void }>(
  function Commands(
    {
      entries,
      afterSelect,
      orientation = 'vertical',
      size = 'md',
      loop = true,
      disabled,
      className,
      onKeyDown,
      ...rest
    },
    ref,
  ) {
    const search = useTypeahead();
    const [active, setActive] = useState('');
    const ids = entries.flatMap((e) =>
      e.type === 'radio-group'
        ? e.entries.filter((x) => !x.disabled).map((x) => JSON.stringify([e.id, x.value]))
        : e.type === 'label' || e.type === 'separator' || e.disabled
          ? []
          : [e.id],
    );
    const current = ids.includes(active) ? active : ids[0];
    function item(
      id: string,
      label: ReactNode,
      run: () => void,
      off?: boolean,
      text?: string,
      checked?: boolean,
      radio = false,
      danger = false,
    ) {
      return (
        <button
          type="button"
          key={id}
          className="au-menu__item"
          role={checked === undefined ? 'menuitem' : radio ? 'menuitemradio' : 'menuitemcheckbox'}
          aria-checked={checked}
          data-danger={danger || undefined}
          data-text={text}
          aria-label={text}
          disabled={disabled || off}
          tabIndex={id === current ? 0 : -1}
          onFocus={() => setActive(id)}
          onClick={run}
        >
          {checked !== undefined && <span aria-hidden>{checked ? '✓' : '○'}</span>}
          {label}
        </button>
      );
    }
    return (
      <div
        {...rest}
        role="menu"
        ref={ref}
        aria-orientation={orientation}
        aria-disabled={disabled}
        className={cn('au-menu', className)}
        data-size={size}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || disabled) return;
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLElement>('button[role^=menuitem]:enabled'),
          );
          moveFocus(e, items, orientation, loop);
          search(e, items);
        }}
      >
        {entries.map((entry, i) => {
          switch (entry.type) {
            case 'separator':
              return <div key={entry.id ?? i} role="separator" className="au-menu__rule" />;
            case 'label':
              return (
                <div key={entry.id ?? i} role="presentation" className="au-menu__label">
                  {entry.label}
                </div>
              );
            case 'radio-group':
              return (
                <div
                  key={entry.id}
                  role="group"
                  aria-label={typeof entry.label === 'string' ? entry.label : undefined}
                >
                  {entry.label && <div className="au-menu__label">{entry.label}</div>}
                  {entry.entries.map((x) =>
                    item(
                      JSON.stringify([entry.id, x.value]),
                      x.label,
                      () => entry.onValueChange(x.value),
                      x.disabled,
                      x.textValue,
                      entry.value === x.value,
                      true,
                    ),
                  )}
                </div>
              );
            case 'checkbox':
              return item(
                entry.id,
                entry.label,
                () => entry.onCheckedChange(!entry.checked),
                entry.disabled,
                entry.textValue,
                entry.checked,
              );
            default:
              return item(
                entry.id,
                <>
                  {entry.icon}
                  {entry.label}
                  {entry.shortcut && <kbd>{entry.shortcut}</kbd>}
                </>,
                () => {
                  entry.onSelect?.();
                  afterSelect?.();
                },
                entry.disabled,
                entry.textValue,
                undefined,
                false,
                entry.tone === 'danger',
              );
          }
        })}
      </div>
    );
  },
);
export const Menu = forwardRef<HTMLDivElement, MenuProps>(function Menu(props, ref) {
  return <Commands {...props} ref={ref} />;
});
type Props = DropdownMenuProps & {
  contextual?: boolean;
  anchorPoint?: ContextMenuProps['anchorPoint'];
};
const Popup = forwardRef<HTMLDivElement, Props>(function Popup(
  {
    trigger,
    entries,
    contextual,
    anchorPoint,
    open,
    defaultOpen = false,
    onOpenChange,
    placement = 'bottom-start',
    offset: distance = 4,
    disabled,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    closeOnSelect = true,
    loop,
    className,
    'aria-label': label,
    portalContainer,
  },
  ref,
) {
  const [visible, set] = useValue(open, defaultOpen, onOpenChange);
  const show = !!(visible && !disabled && entries.length);
  const [point, setPoint] = useState(anchorPoint);
  const last = useRef(false);
  const id = useId();
  const parent = useFloatingParentNodeId();
  const nodeId = useFloatingNodeId();
  const { refs, context, floatingStyles, elements } = useFloating({
    nodeId,
    open: show,
    onOpenChange: set,
    placement,
    strategy: 'fixed',
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(distance),
      flip({ padding: 8 }),
      shift({ padding: 8, crossAxis: true }),
      size({
        padding: 8,
        apply({ availableHeight, elements }) {
          elements.floating.style.maxHeight = Math.max(0, availableHeight) + 'px';
        },
      }),
    ],
  });
  const { getFloatingProps, getReferenceProps } = useInteractions([
    useDismiss(context, {
      escapeKey: closeOnEscape,
      outsidePress: closeOnOutsideClick,
      bubbles: false,
    }),
  ]);
  const x = anchorPoint?.x ?? point?.x,
    y = anchorPoint?.y ?? point?.y;
  const position = refs.setPositionReference;
  useEffect(() => {
    if (contextual && show)
      position({
        getBoundingClientRect: () => new DOMRect(x ?? innerWidth / 2, y ?? innerHeight / 2, 0, 0),
      });
  }, [contextual, show, x, y, position]);
  const original: Ref<HTMLElement> | undefined =
    Object.getOwnPropertyDescriptor(trigger.props, 'ref')?.value ??
    Object.getOwnPropertyDescriptor(trigger, 'ref')?.value;
  const merged = useMergeRefs([original, refs.setReference]);
  const content = useMergeRefs([ref, refs.setFloating]);
  const props: HTMLProps<HTMLElement> = trigger.props;
  const locked = disabled || !entries.length;
  return (
    <FloatingNode id={nodeId}>
      {cloneElement<HTMLProps<HTMLElement>>(trigger, {
        ...getReferenceProps(props),
        ref: merged,
        'aria-haspopup': 'menu',
        'aria-expanded': show,
        'aria-controls': show && elements.floating ? id : undefined,
        'aria-disabled': disabled || props['aria-disabled'],
        onClick: (e) => {
          if (!contextual && disabled) {
            e.preventDefault();
            return;
          }
          props.onClick?.(e);
          if (!contextual && !locked && !e.defaultPrevented) {
            last.current = false;
            set(!show);
          }
        },
        onContextMenu: (e) => {
          props.onContextMenu?.(e);
          if (contextual && !locked && !e.defaultPrevented) {
            e.preventDefault();
            e.currentTarget.focus();
            setPoint({ x: e.clientX, y: e.clientY });
            set(true);
          }
        },
        onKeyDown: (e) => {
          props.onKeyDown?.(e);
          if (locked || e.defaultPrevented) return;
          if (
            contextual
              ? e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)
              : ['ArrowDown', 'ArrowUp'].includes(e.key)
          ) {
            e.preventDefault();
            last.current = e.key === 'ArrowUp';
            if (contextual) {
              const rect = e.currentTarget.getBoundingClientRect();
              setPoint({ x: rect.left, y: rect.bottom });
            }
            set(true);
          }
        },
      })}
      {show && (
        <ScopedPortal root={portalContainer ?? undefined}>
          <FloatingFocusManager context={context} modal={false} initialFocus={0} closeOnFocusOut>
            <Commands
              {...getFloatingProps()}
              ref={content}
              id={id}
              className={cn('au-menu--popup', className)}
              data-nested={parent != null || undefined}
              style={floatingStyles}
              aria-label={
                label ??
                elements.domReference?.getAttribute('aria-label') ??
                elements.domReference?.textContent ??
                '操作'
              }
              loop={loop}
              entries={entries}
              afterSelect={() => {
                if (closeOnSelect) set(false);
              }}
              onFocus={(e) => {
                if (last.current) {
                  last.current = false;
                  const buttons = e.currentTarget.querySelectorAll<HTMLElement>('button:enabled');
                  buttons[buttons.length - 1]?.focus();
                }
              }}
            />
          </FloatingFocusManager>
        </ScopedPortal>
      )}
    </FloatingNode>
  );
});
export const DropdownMenu = forwardRef<HTMLDivElement, DropdownMenuProps>(
  function DropdownMenu(props, ref) {
    return (
      <LayerRoot>
        <Popup {...props} ref={ref} />
      </LayerRoot>
    );
  },
);
export const ContextMenu = forwardRef<HTMLDivElement, ContextMenuProps>(function ContextMenu(
  { children, ...props },
  ref,
) {
  return (
    <LayerRoot>
      <Popup {...props} contextual trigger={children} ref={ref} />
    </LayerRoot>
  );
});
