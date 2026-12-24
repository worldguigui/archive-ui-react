import { forwardRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { Select } from '../form';
import { moveFocus } from '../shared/keyboard';
export * from './Form';
export * from './Upload';
export * from './Pickers';
export * from './Options';
export * from './Suggest';
export interface Choice {
  label: ReactNode;
  value: string;
  disabled?: boolean;
}
export interface CascadeOption extends Choice {
  hasChildren?: boolean;
  textValue?: string;
  children?: readonly CascadeOption[];
}
export interface CascaderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'children'
> {
  options: readonly CascadeOption[];
  name?: string;
  disabled?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  labels?: string[];
  searchable?: boolean;
  multiple?: boolean;
  paths?: readonly string[][];
  defaultPaths?: readonly string[][];
  onPathsChange?: (paths: string[][]) => void;
  loadChildren?: (option: CascadeOption, path: string[]) => Promise<readonly CascadeOption[]>;
}
export const Cascader = forwardRef<HTMLDivElement, CascaderProps>(function Cascader(
  {
    options,
    name,
    labels,
    searchable,
    multiple,
    paths,
    defaultPaths = [],
    onPathsChange,
    loadChildren,
    disabled,
    value,
    defaultValue = [],
    onValueChange,
    className,
    ...rest
  },
  ref,
) {
  const [path, set] = useValue(value, defaultValue, onValueChange);

  const [chosen, update] = useValue<readonly string[][]>(paths, defaultPaths, (v) =>
    onPathsChange?.([...v]),
  );
  const [loaded, save] = useState<Record<string, readonly CascadeOption[]>>({});
  const [pending, status] = useState('');
  const [error, fail] = useState('');
  const key = JSON.stringify(path);
  async function load(o: CascadeOption, next: string[]) {
    const k = JSON.stringify(next);
    if (!loadChildren || !o.hasChildren || o.children || loaded[k]) return;
    status(k);
    fail('');
    try {
      const children = await loadChildren(o, next);
      save((old) => ({ ...old, [k]: children }));
    } catch {
      fail(k);
    } finally {
      status((old) => (old === k ? '' : old));
    }
  }
  const matches: { label: string; value: string; disabled?: boolean }[] = [];
  function walk(
    list: readonly CascadeOption[],
    prefix: string[] = [],
    names: string[] = [],
    off = false,
  ) {
    for (const o of list) {
      const p = [...prefix, o.value],
        v = JSON.stringify(p),
        label = [...names, o.textValue ?? String(o.label)];
      const children = o.children ?? loaded[v];
      if (children?.length) walk(children, p, label, off || o.disabled);
      else if (!o.hasChildren || children)
        matches.push({ value: v, label: label.join(' / '), disabled: off || o.disabled });
    }
  }
  if (searchable || multiple) walk(options);
  const levels = [];
  let items: readonly CascadeOption[] | undefined = options;
  for (let i = 0; items?.length && i <= path.length; i++) {
    const selected: CascadeOption | undefined = items.find((x) => x.value === path[i]);
    const choices: readonly CascadeOption[] = items;
    levels.push(
      <Select
        key={JSON.stringify(path.slice(0, i))}
        name={multiple ? undefined : name}
        searchable={searchable}
        disabled={disabled}
        aria-label={labels?.[i] ?? '第 ' + (i + 1) + ' 级'}
        options={[...items]}
        value={selected?.value ?? null}
        onValueChange={(next) => {
          const p = path.slice(0, i);
          if (next !== null) {
            p.push(next);
            void load(
              choices.find((o) => o.value === next)!,
              p,
            );
          }
          set(p);
        }}
      />,
    );
    items = selected?.children ?? loaded[JSON.stringify(path.slice(0, i + 1))];
  }
  return (
    <div {...rest} ref={ref} role="group" className={cn('au-cascader', className)}>
      {searchable && (
        <Select
          searchable
          aria-label="搜索路径"
          placeholder="搜索路径"
          disabled={disabled}
          options={matches}
          value={null}
          onValueChange={(v) => {
            if (v) set(JSON.parse(v));
          }}
        />
      )}
      {levels}
      {pending === key && <span role="status">加载中…</span>}
      {error === key && <span role="alert">加载失败，请重新选择</span>}
      {multiple && (
        <>
          <button
            type="button"
            disabled={
              disabled ||
              !matches.some((x) => x.value === key && !x.disabled) ||
              chosen.some((p) => JSON.stringify(p) === key)
            }
            onClick={() => update([...chosen, path])}
          >
            添加路径
          </button>
          {chosen.map((p) => {
            const k = JSON.stringify(p);
            return (
              <span key={k}>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => update(chosen.filter((x) => x !== p))}
                >
                  {matches.find((m) => m.value === k)?.label ?? p.join('/')} ×
                </button>
                {name && <input type="hidden" name={name} disabled={disabled} value={k} />}
              </span>
            );
          })}
        </>
      )}
    </div>
  );
});
export interface SegmentedProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'children'
> {
  options: readonly Choice[];
  name?: string;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export const Segmented = forwardRef<HTMLDivElement, SegmentedProps>(function Segmented(
  { options, name, disabled, value, defaultValue, onValueChange, className, ...rest },
  ref,
) {
  const first = options.find((x) => !x.disabled)?.value;
  const [current, set] = useValue(value, defaultValue ?? first, (v) => {
    if (v !== undefined) onValueChange?.(v);
  });
  const active = options.some((x) => x.value === current && !x.disabled) ? current : first;
  return (
    <div {...rest} ref={ref} role="radiogroup" className={cn('au-segmented', className)}>
      {options.map((o) => (
        <button
          role="radio"
          type="button"
          key={o.value}
          disabled={disabled || o.disabled}
          aria-checked={current === o.value}
          tabIndex={active === o.value ? 0 : -1}
          onClick={() => set(o.value)}
          onKeyDown={(e) => {
            const list = Array.from(
              e.currentTarget.parentElement!.querySelectorAll<HTMLElement>('button:enabled'),
            );
            moveFocus(
              e,
              list,
              ['ArrowUp', 'ArrowDown'].includes(e.key) ? 'vertical' : 'horizontal',
            )?.click();
          }}
        >
          {o.label}
        </button>
      ))}
      {name && <input type="hidden" name={name} disabled={disabled} value={current ?? ''} />}
    </div>
  );
});

export * from './Mentions';
