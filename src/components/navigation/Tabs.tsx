import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useLayoutEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { useValue } from '../../foundations/interaction/useValue';
import { cn } from '../../foundations/utilities/cn';
import { moveFocus } from '../shared/keyboard';
import type { TabsProps, TabsTriggerProps } from './contracts';
const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const Group = createContext<{
  id: string;
  selected?: string;
  focus?: string;
  setFocus: (id?: string) => void;
  select: (id: string) => void;
  keepMounted: boolean;
  axis: 'vertical' | 'horizontal';
  manual: boolean;
} | null>(null);
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  {
    value,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activationMode = 'automatic',
    keepMounted = false,
    variant = 'line',
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  const [selected, select] = useValue(value, defaultValue, (v) => {
    if (v !== undefined) onValueChange?.(v);
  });
  const [focus, setFocus] = useState<string>();
  const id = useId();
  return (
    <Group.Provider
      value={{
        id,
        selected,
        focus,
        setFocus,
        select,
        keepMounted,
        axis: orientation,
        manual: activationMode === 'manual',
      }}
    >
      <div
        {...rest}
        ref={ref}
        className={cn('au-tabs', 'au-tabs--' + variant, className)}
        data-size={size}
        data-axis={orientation}
      />
    </Group.Provider>
  );
});
export interface TabsListProps extends HTMLAttributes<HTMLDivElement> {
  overflow?: 'wrap' | 'scroll';
}
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, onBlur, overflow = 'wrap', ...rest },
  ref,
) {
  const g = useContext(Group)!;
  const list = useRef<HTMLDivElement>(null);
  const merged = useMergeRefs([list, ref]);
  const previous = useRef<string[]>([]);
  // 按实际 DOM 顺序处理条件渲染、禁用和删除。只在原选项消失时请求切换。
  useBrowserLayoutEffect(() => {
    const root = list.current!;
    const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>('[role=tab]:enabled'));
    const values = tabs.map((tab) => tab.dataset.value!);
    const old = previous.current;
    previous.current = values;
    const missing = (id?: string) => id !== undefined && old.includes(id) && !values.includes(id);
    const neighbour = (id: string) => tabs[Math.min(old.indexOf(id), tabs.length - 1)];
    const selected = tabs.find((tab) => tab.dataset.value === g.selected);
    const focused = tabs.find((tab) => tab.dataset.value === g.focus);
    const fallback = missing(g.selected) ? neighbour(g.selected!) : undefined;
    const entry = focused ?? selected ?? fallback ?? tabs[0];
    for (const tab of tabs) tab.tabIndex = tab === entry ? 0 : -1;
    if (fallback) g.select(fallback.dataset.value!);
    if (missing(g.focus)) {
      g.setFocus(undefined);
      if (
        root.ownerDocument.activeElement === root.ownerDocument.body ||
        root.contains(root.ownerDocument.activeElement)
      ) {
        neighbour(g.focus!)?.focus();
      }
    }
    if (overflow === 'scroll' && g.axis === 'horizontal' && entry) {
      const bounds = root.getBoundingClientRect();
      const item = entry.getBoundingClientRect();
      if (item.left < bounds.left) root.scrollLeft += item.left - bounds.left;
      else if (item.right > bounds.right) root.scrollLeft += item.right - bounds.right;
    }
  });
  return (
    <div
      {...rest}
      role="tablist"
      ref={merged}
      data-overflow={overflow}
      aria-orientation={g.axis}
      className={cn('au-tabs__list', className)}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) g.setFocus(undefined);
      }}
    />
  );
});
export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, className, onClick, onKeyDown, onFocus, onRemove, removeLabel, ...rest },
  ref,
) {
  const g = useContext(Group)!;
  const id = g.id + encodeURIComponent(value);
  const active = g.selected === value;
  const trigger = (
    <button
      {...rest}
      ref={ref}
      className={cn('au-tabs__trigger', className)}
      type="button"
      role="tab"
      id={id + '-tab'}
      data-value={value}
      aria-selected={active}
      aria-controls={active ? id + '-panel' : undefined}
      tabIndex={(g.focus ?? g.selected) === value && !rest.disabled ? 0 : -1}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented) g.select(value);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        g.setFocus(value);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (onRemove && e.key === 'Delete') {
          e.preventDefault();
          onRemove(value);
          return;
        }
        const next = moveFocus(
          e,
          Array.from(
            e.currentTarget
              .closest('[role=tablist]')!
              .querySelectorAll<HTMLElement>('[role=tab]:enabled'),
          ),
          g.axis,
        );
        if (next && !g.manual && next.dataset.value !== undefined) g.select(next.dataset.value);
      }}
    />
  );
  if (!onRemove) return trigger;
  return (
    <div className="au-tabs__item" role="presentation">
      {trigger}
      <button
        type="button"
        className="au-tabs__remove"
        disabled={rest.disabled}
        aria-label={
          removeLabel ?? '关闭 ' + (typeof rest.children === 'string' ? rest.children : value)
        }
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => {
          (e.currentTarget.previousElementSibling as HTMLElement).focus();
          onRemove(value);
        }}
      >
        ×
      </button>
    </div>
  );
});
export interface TabsContentProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
}
export const TabsContent = forwardRef<HTMLDivElement, TabsContentProps>(function TabsContent(
  { value, className, ...rest },
  ref,
) {
  const g = useContext(Group)!;
  const id = g.id + encodeURIComponent(value);
  const active = value === g.selected;
  const [visited, setVisited] = useState(false);
  useEffect(() => {
    if (g.keepMounted && active) setVisited(true);
    else if (!g.keepMounted) setVisited(false);
  }, [g.keepMounted, active]);
  return active || (g.keepMounted && visited) ? (
    <div
      tabIndex={0}
      {...rest}
      ref={ref}
      className={cn('au-tabs__content', className)}
      role="tabpanel"
      hidden={!active || rest.hidden}
      id={id + '-panel'}
      aria-labelledby={id + '-tab'}
    />
  ) : null;
});
