import { useSearch } from '../shared/useSearch';
import { Fragment, type KeyboardEvent } from 'react';
import { forwardRef, useState, useId, useRef, useEffect } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { Picker } from './Picker';
import { useValue } from './state';
import type { SelectProps } from './types';
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    options: source,
    searchable,
    loadOptions,
    multiple,
    values,
    defaultValues = [],
    onValuesChange,
    name,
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
  const [selected, set, resetSelected] = useValue(value, defaultValue, onValueChange);
  const [show, toggle, resetOpen] = useValue(open, defaultOpen, onOpenChange);

  const [many, update, resetMany] = useValue<readonly string[]>(values, defaultValues, (v) =>
    onValuesChange?.([...v]),
  );
  const [query, filter] = useState('');
  const remote = useSearch(query, show, loadOptions);
  const options = loadOptions
    ? remote.items
    : source.filter((o) =>
        String(o.textValue ?? o.label)
          .toLowerCase()
          .includes(query.toLowerCase()),
      );
  const cache = useRef(new Map<string, (typeof source)[number]>());
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  useEffect(() => {
    if (!show) filter('');
    else input.current?.focus();
  }, [show]);
  const label = (v: string) =>
    source.find((o) => o.value === v)?.label ??
    options.find((o) => o.value === v)?.label ??
    cache.current.get(v)?.label ??
    v;

  const enabled = options.map((_, i) => i).filter((i) => !options[i].disabled);
  const index = options.findIndex((o) => o.value === selected);
  if (import.meta.env.DEV) {
    if (!query && !loadOptions && selected != null && index < 0)
      console.warn('Select 未找到对应选项');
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

    const o = options[i];
    cache.current.set(o.value, o);
    if (multiple) {
      update(many.includes(o.value) ? many.filter((x) => x !== o.value) : [...many, o.value]);
      return;
    }
    set(o.value);
    trigger.current?.focus();
    toggle(false);
  }
  const merged = useMergeRefs([trigger, ref]);
  function keys(e: KeyboardEvent) {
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
    const query = (time - search.current.time < 600 ? search.current.text : '') + k.toLowerCase();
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
  }
  return (
    <>
      <Picker
        {...props}
        ref={merged}
        multiple={multiple}
        name={name}
        values={multiple ? many : undefined}
        resetField={() => {
          resetSelected();
          resetMany();
          resetOpen();
          filter('');
          move(-1);
        }}
        header={
          searchable || loadOptions ? (
            <input
              ref={input}
              className="au-select__search"
              role="combobox"
              aria-label="搜索选项"
              aria-controls={id}
              aria-expanded
              aria-activedescendant={active >= 0 ? optionId(active) : undefined}
              placeholder="搜索…"
              value={query}
              onChange={(e) => {
                filter(e.target.value);
                move(-1);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === 'Escape' || e.key === 'Tab') {
                  trigger.current?.focus();
                  toggle(false);
                } else if (['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) keys(e);
              }}
            />
          ) : null
        }
        kind="select"
        value={multiple ? (many[0] ?? null) : selected}
        display={
          multiple ? (
            many.length ? (
              <>
                {label(many[0])}
                {many.length > 1 ? ' +' + (many.length - 1) : ''}
              </>
            ) : (
              placeholder
            )
          ) : selected != null ? (
            label(selected)
          ) : (
            placeholder
          )
        }
        clearLabel={clearLabel}
        onClear={() => (multiple ? update([]) : set(null))}
        popupId={id}
        open={show}
        onOpenChange={toggle}
        active={active >= 0 ? optionId(active) : undefined}
        keys={keys}
      >
        {loadOptions && 'loading' in remote
          ? '搜索中…'
          : loadOptions && remote.error
            ? '搜索失败'
            : options.length === 0 && emptyText}
        {options.map((o, i) => (
          <Fragment key={o.value}>
            {o.group && options[i - 1]?.group !== o.group && (
              <div className="au-select__group" role="presentation">
                {o.group}
              </div>
            )}
            <div
              role="option"
              key={i}
              id={optionId(i)}
              aria-label={o.textValue}
              aria-selected={multiple ? many.includes(o.value) : index === i}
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
              {(multiple ? many.includes(o.value) : index === i) && <span aria-hidden> ✓</span>}
              {o.description && <div className="au-select__description">{o.description}</div>}
            </div>
          </Fragment>
        ))}
      </Picker>
    </>
  );
});
