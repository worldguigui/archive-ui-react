import { Checkbox } from '../form';
import { useState, type HTMLAttributes } from 'react';
import { useValue } from '../../foundations/interaction/useValue';
import { cn } from '../../foundations/utilities/cn';
import { Popover } from '../feedback';
import { Tree, type TreeNode } from '../data-display';
import type { Choice } from './index';
export type InputGroupProps = HTMLAttributes<HTMLDivElement>;
export function InputGroup({ className, ...props }: InputGroupProps) {
  return <div role="group" {...props} className={cn('au-input-group', className)} />;
}
interface Base {
  disabled?: boolean;
  name?: string;
  id?: string;
  'aria-label'?: string;
  className?: string;
}
export interface RateProps extends Base {
  max?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
}
export function Rate({
  max = 5,
  value,
  defaultValue = 0,
  onValueChange,
  name,
  disabled,
  className,
  ...rest
}: RateProps) {
  max = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 5;
  const [raw, set] = useValue(value, defaultValue, onValueChange);
  const score = Number.isFinite(raw) ? Math.max(0, Math.min(max, Math.round(raw))) : 0;
  return (
    <div role="radiogroup" aria-label="评分" {...rest} className={cn('au-rate', className)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          disabled={disabled}
          aria-label={n + ' 分'}
          aria-checked={n === score}
          tabIndex={n === (score || 1) ? 0 : -1}
          data-lit={score >= n}
          onClick={() => set(n)}
          onKeyDown={(e) => {
            const next = (
              {
                ArrowLeft: n - 1,
                ArrowRight: n + 1,
                ArrowUp: n - 1,
                ArrowDown: n + 1,
                Home: 1,
                End: max,
              } as Record<string, number>
            )[e.key];
            if (next === undefined) return;
            e.preventDefault();
            const v = Math.max(1, Math.min(next, max));
            set(v);
            (e.currentTarget.parentElement?.children[v - 1] as HTMLElement)?.focus();
          }}
        >
          {score >= n ? '✦' : '✧'}
        </button>
      ))}
      {name && <input type="hidden" disabled={disabled} name={name} value={score} />}
    </div>
  );
}
export interface TransferProps extends Base {
  options: readonly Choice[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (v: string[]) => void;
}
export function Transfer({
  options,
  value,
  defaultValue = [],
  onValueChange,
  name,
  disabled,
  className,
  ...rest
}: TransferProps) {
  const [chosen, set] = useValue<readonly string[]>(value, defaultValue, (v) =>
    onValueChange?.([...v]),
  );
  const [checked, check] = useState<string[]>([]);
  return (
    <div role="group" {...rest} className={cn('au-transfer', className)}>
      {[false, true].map((right) => {
        const items = options.filter((o) => chosen.includes(o.value) === right);
        const marked = items
          .filter((o) => !o.disabled && checked.includes(o.value))
          .map((o) => o.value);
        return (
          <fieldset key={String(right)} disabled={disabled}>
            <legend>
              {right ? '已选' : '可选'} · {items.length}
            </legend>
            <div>
              {items.map((o) => (
                <Checkbox
                  key={o.value}
                  size="sm"
                  disabled={o.disabled}
                  checked={checked.includes(o.value)}
                  onChange={(e) =>
                    check(
                      e.target.checked
                        ? [...checked, o.value]
                        : checked.filter((x) => x !== o.value),
                    )
                  }
                >
                  {o.label}
                </Checkbox>
              ))}
            </div>
            <button
              type="button"
              disabled={!marked.length}
              onClick={() => {
                set(right ? chosen.filter((x) => !marked.includes(x)) : [...chosen, ...marked]);
                check(checked.filter((x) => !marked.includes(x)));
              }}
            >
              {right ? '← 移出' : '移入 →'}
            </button>
          </fieldset>
        );
      })}
      {name &&
        chosen.map((v) => (
          <input key={v} type="hidden" name={name} disabled={disabled} value={v} />
        ))}
    </div>
  );
}
export interface TreeSelectProps extends Base {
  nodes: readonly TreeNode[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (v: string) => void;
  placeholder?: string;
}
export function TreeSelect({
  nodes,
  value,
  defaultValue = null,
  onValueChange,
  placeholder = '选择节点',
  name,
  disabled,
  className,
  ...rest
}: TreeSelectProps) {
  const [current, set] = useValue(value, defaultValue, (v) => {
    if (v !== null) onValueChange?.(v);
  });
  const [open, show] = useState(false);
  function find(items: readonly TreeNode[]): TreeNode | undefined {
    for (const n of items) {
      if (n.id === current) return n;
      const match = n.children && find(n.children);
      if (match) return match;
    }
  }
  return (
    <>
      <Popover
        open={open}
        onOpenChange={show}
        matchTriggerWidth
        trigger={
          <button
            type="button"
            disabled={disabled}
            {...rest}
            className={cn('au-tree-select', 'au-picker__trigger', className)}
          >
            {find(nodes)?.label ?? placeholder}
            <span aria-hidden>⌄</span>
          </button>
        }
      >
        <Tree
          nodes={nodes}
          selectedId={current}
          onSelect={(id) => {
            set(id);
            show(false);
          }}
        />
      </Popover>
      {name && <input type="hidden" name={name} disabled={disabled} value={current ?? ''} />}
    </>
  );
}
