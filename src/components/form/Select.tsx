import { forwardRef, useState, useId, useRef, useEffect } from 'react';
import { Picker } from './Picker';
import { useValue } from './state';
import type { SelectProps } from './types';
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    options,
    value,
    defaultValue = null,
    onValueChange,
    open,
    defaultOpen = false,
    onOpenChange,
    placeholder = '请选择',
    emptyText = '无可选项',
    clearLabel = '清除选择',
    ...props
  },
  ref,
) {
  const [selected, set] = useValue(value, defaultValue, onValueChange);
  const [show, toggle] = useValue(open, defaultOpen, onOpenChange);
  const id = useId();
  const enabled = options.map((_, i) => i).filter((i) => !options[i].disabled);
  const index = options.findIndex((o) => o.value === selected);
  if (import.meta.env.DEV) {
    if (selected != null && index < 0) console.warn('Select 未找到对应选项');
    if (new Set(options.map((o) => o.value)).size !== options.length)
      console.warn('Select 选项值重复');
    if (options.some((o) => typeof o.label !== 'string' && !o.textValue))
      console.warn('Select 非文本选项需要 textValue');
  }
  const [highlight, move] = useState(-1);
  const active = enabled.includes(highlight)
    ? highlight
    : enabled.includes(index)
      ? index
      : (enabled[0] ?? -1);
  const search = useRef({ text: '', time: 0 });
  const optionId = (i: number) => id + '-' + i;
  useEffect(() => {
    if (show && active >= 0)
      document.getElementById(id + '-' + active)?.scrollIntoView?.({ block: 'nearest' });
    if (!show) {
      move(-1);
      search.current.text = '';
    }
  }, [active, id, show]);
  function pick(i: number) {
    if (!enabled.includes(i)) return;
    set(options[i].value);
    toggle(false);
  }
  return (
    <Picker
      {...props}
      ref={ref}
      kind="select"
      value={selected}
      display={options[index]?.label ?? placeholder}
      clearLabel={clearLabel}
      onClear={() => set(null)}
      popupId={id}
      open={show}
      onOpenChange={toggle}
      active={active >= 0 ? optionId(active) : undefined}
      keys={(e) => {
        const k = e.key;
        if (k === 'Tab') {
          toggle(false);
          return;
        }
        if (k === 'Enter' || k === ' ') {
          e.preventDefault();
          if (show) pick(active);
          else toggle(true);
          return;
        }
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(k)) {
          e.preventDefault();
          toggle(true);
          if (k === 'Home' || k === 'End' || (!show && index < 0))
            move(enabled[k === 'End' || k === 'ArrowUp' ? enabled.length - 1 : 0] ?? -1);
          else if (show)
            move(enabled[enabled.indexOf(active) + (k === 'ArrowDown' ? 1 : -1)] ?? active);
          return;
        }
        if (k.length !== 1 || e.ctrlKey || e.altKey || e.metaKey) return;
        const time = Date.now();
        const query =
          (time - search.current.time < 600 ? search.current.text : '') + k.toLowerCase();
        search.current = { text: query, time };
        const match = enabled.find((i) =>
          String(options[i].textValue ?? options[i].label)
            .toLowerCase()
            .startsWith(query),
        );
        if (match !== undefined) {
          toggle(true);
          move(match);
        }
      }}
    >
      {options.length === 0 && emptyText}
      {options.map((o, i) => (
        <div
          role="option"
          key={i}
          id={optionId(i)}
          aria-label={o.textValue}
          aria-selected={index === i}
          aria-disabled={o.disabled}
          data-active={active === i}
          className="au-select__option"
          onMouseDown={(e) => e.preventDefault()}
          onMouseMove={() => {
            if (!o.disabled) move(i);
          }}
          onClick={() => pick(i)}
        >
          {o.label}
          {index === i && <span aria-hidden> ✓</span>}
          {o.description && <div className="au-select__description">{o.description}</div>}
        </div>
      ))}
    </Picker>
  );
});
