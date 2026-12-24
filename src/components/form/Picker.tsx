import { ScopedPortal } from '../../foundations/FontScope';
import {
  forwardRef,
  useId,
  type ReactNode,
  type KeyboardEventHandler,
  type AriaAttributes,
} from 'react';
import {
  autoUpdate,
  flip,
  offset,
  shift,
  size as fit,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useDismiss,
  useInteractions,
  useMergeRefs,
  FloatingFocusManager,
} from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import type { SelectProps } from './types';

type Props = Omit<
  SelectProps,
  'options' | 'onValueChange' | 'placeholder' | 'defaultValue' | 'defaultOpen' | 'emptyText'
> & {
  header?: ReactNode;
  month?: string;
  kind: 'select' | 'date-picker';
  display: ReactNode;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onClear: () => void;
  active?: string;
  popupId: string;
  children: ReactNode;
  keys?: KeyboardEventHandler<HTMLButtonElement>;
};
export const Picker = forwardRef<HTMLButtonElement, Props>(function Picker(
  {
    header,
    multiple,
    month,
    kind,
    display,
    value,
    open,
    onOpenChange,
    onClear,
    active,
    popupId,
    children,
    keys,
    disabled,
    required,
    invalid,
    clearable,
    clearLabel,
    placement = 'bottom-start',
    portalContainer,
    closeOnOutsideClick = true,
    closeOnEscape = true,
    id,
    name,
    fullWidth,
    size = 'md',
    className,
    ...root
  },
  ref,
) {
  const nodeId = useFloatingNodeId();
  const parent = useFloatingParentNodeId();
  const list = kind === 'select';
  const show = open && !disabled;
  const uid = useId();
  const { refs, floatingStyles, context } = useFloating({
    nodeId,
    open: show,
    onOpenChange,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(6),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      fit({
        padding: 8,
        apply({ availableHeight, rects, elements }) {
          Object.assign(elements.floating.style, {
            maxHeight: 'min(24rem, ' + Math.max(0, availableHeight) + 'px)',
            minWidth: list ? 'min(' + rects.reference.width + 'px, calc(100vw - 16px))' : '',
          });
        },
      }),
    ],
  });
  const merged = useMergeRefs([ref, refs.setReference]);
  const dismiss = useDismiss(context, {
    bubbles: false,
    escapeKey: closeOnEscape,
    outsidePress: closeOnOutsideClick,
  });
  const { getReferenceProps, getFloatingProps } = useInteractions([dismiss]);
  const aria: AriaAttributes = {};
  for (const key of Object.keys(root))
    if (key.startsWith('aria-')) {
      Object.assign(aria, { [key]: root[key as keyof typeof root] });
      Reflect.deleteProperty(root, key);
    }
  const content = (
    <div
      ref={refs.setFloating}
      style={floatingStyles}
      {...getFloatingProps()}
      className="au-picker__popup"
      data-nested={parent != null || undefined}
      role={header ? 'presentation' : list ? 'listbox' : 'dialog'}
      aria-multiselectable={(!header && multiple) || undefined}
      id={header ? undefined : popupId}
      aria-labelledby={
        month
          ? undefined
          : (aria['aria-labelledby'] ?? (aria['aria-label'] ? undefined : (id ?? uid)))
      }
      aria-label={month ?? aria['aria-label']}
    >
      {header}
      {header ? (
        <div
          role="listbox"
          id={popupId}
          aria-label={aria['aria-label'] ?? '选项'}
          aria-multiselectable={multiple}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </div>
  );
  return (
    <div
      {...root}
      className={cn('au-' + kind, 'au-picker', className)}
      data-wide={fullWidth}
      data-size={size}
    >
      <button
        type="button"
        className="au-picker__trigger"
        ref={merged}
        id={id ?? uid}
        role={list ? 'combobox' : undefined}
        aria-haspopup={list ? 'listbox' : 'dialog'}
        aria-controls={show ? popupId : undefined}
        aria-expanded={show}
        aria-activedescendant={show ? active : undefined}
        aria-invalid={invalid}
        aria-required={required}
        {...aria}
        disabled={disabled}
        {...getReferenceProps({ onClick: () => onOpenChange(!show), onKeyDown: keys })}
      >
        <span className="au-picker__value" data-empty={value == null}>
          {display}
        </span>
        <span aria-hidden>{list ? '⌄' : '▦'}</span>
      </button>
      {clearable && value != null && (
        <button
          className="au-picker__clear"
          type="button"
          aria-label={clearLabel}
          disabled={disabled}
          onClick={() => {
            onClear();
            onOpenChange(false);
            (refs.domReference.current as HTMLElement | null)?.focus();
          }}
        >
          ×
        </button>
      )}
      {name && <input type="hidden" name={name} value={value ?? ''} disabled={disabled} />}
      {show && (
        <ScopedPortal root={portalContainer ?? undefined}>
          {list ? (
            content
          ) : (
            <FloatingFocusManager context={context} modal={false} initialFocus={-1}>
              {content}
            </FloatingFocusManager>
          )}
        </ScopedPortal>
      )}
    </div>
  );
});
