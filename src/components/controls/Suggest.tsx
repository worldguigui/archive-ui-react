import { forwardRef, useId, useRef, useState, type ReactNode } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { Input, type InputProps } from '../form';
import { useSearch, type SearchLoader } from '../shared/useSearch';
import { cn } from '../../foundations/utilities/cn';
export interface AutoCompleteProps extends Omit<InputProps, 'list'> {
  options: readonly string[];
  loadOptions?: SearchLoader<string>;
  renderOption?: (value: string) => ReactNode;
  onValueChange?: (value: string) => void;
}
export const AutoComplete = forwardRef<HTMLInputElement, AutoCompleteProps>(function AutoComplete(
  {
    options,
    renderOption,
    loadOptions,
    onValueChange,
    className,
    onFocus,
    onBlur,
    onChange,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const id = useId();
  const node = useRef<HTMLInputElement>(null);
  const merged = useMergeRefs([ref, node]);
  const [open, show] = useState(false);
  const [query, filter] = useState('');
  const [index, move] = useState(0);
  const remote = useSearch(query, open, loadOptions);
  const list = [
    ...new Set(
      loadOptions
        ? remote.items
        : options.filter((x) => x.toLowerCase().includes(query.toLowerCase())),
    ),
  ];
  function choose(value: string) {
    const input = node.current!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
    show(false);
  }
  return (
    <div className="au-suggest">
      <Input
        {...rest}
        autoComplete="off"
        ref={merged}
        className={cn('au-auto-complete', className)}
        role="combobox"
        aria-autocomplete="list"
        aria-controls={open ? id : undefined}
        aria-expanded={open}
        aria-activedescendant={open && list[index] ? id + index : undefined}
        onFocus={(e) => {
          onFocus?.(e);
          filter(e.currentTarget.value);
          show(!rest.readOnly);
          move(0);
        }}
        onBlur={(e) => {
          onBlur?.(e);
          show(false);
        }}
        onChange={(e) => {
          onChange?.(e);
          filter(e.currentTarget.value);
          onValueChange?.(e.currentTarget.value);
          show(true);
          move(0);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.nativeEvent.isComposing || rest.readOnly) return;
          if (e.key === 'Escape') show(false);
          if (open && e.key === 'Enter' && list[index]) {
            e.preventDefault();
            choose(list[index]);
          }
          if (list.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            show(true);
            const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
            move(next);
            document.getElementById(id + next)?.scrollIntoView?.({ block: 'nearest' });
          }
        }}
      />
      {open && (
        <div className="au-suggest__list au-picker__popup" id={id} role="listbox">
          {list.length === 0 &&
            (loadOptions && 'loading' in remote
              ? '搜索中…'
              : remote.error
                ? '搜索失败'
                : '暂无匹配')}
          {list.map((value, i) => (
            <div
              key={value}
              id={id + i}
              role="option"
              aria-selected={index === i}
              className="au-select__option"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(value)}
            >
              {renderOption?.(value) ?? value}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
