import { createContext, forwardRef, useContext, useId, useState, type HTMLAttributes } from 'react';
import { useValue } from '../../foundations/interaction/useValue';
import { cn } from '../../foundations/utilities/cn';
import { moveFocus } from '../shared/keyboard';
import type { TabsProps, TabsTriggerProps } from './contracts';
const Group = createContext<{
  id: string;
  selected?: string;
  focus?: string;
  setFocus: (id: string) => void;
  select: (id: string) => void;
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
export type TabsListProps = HTMLAttributes<HTMLDivElement>;
export const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList(
  { className, onBlur, ...rest },
  ref,
) {
  const g = useContext(Group)!;
  return (
    <div
      {...rest}
      role="tablist"
      ref={ref}
      aria-orientation={g.axis}
      className={cn('au-tabs__list', className)}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) g.setFocus('');
      }}
    />
  );
});
export const TabsTrigger = forwardRef<HTMLButtonElement, TabsTriggerProps>(function TabsTrigger(
  { value, className, onClick, onKeyDown, onFocus, ...rest },
  ref,
) {
  const g = useContext(Group)!;
  const id = g.id + encodeURIComponent(value);
  const active = g.selected === value;
  return (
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
      tabIndex={(g.focus || g.selected) === value || (!g.focus && !g.selected) ? 0 : -1}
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
  return value === g.selected ? (
    <div
      tabIndex={0}
      {...rest}
      ref={ref}
      className={cn('au-tabs__content', className)}
      role="tabpanel"
      id={id + '-panel'}
      aria-labelledby={id + '-tab'}
    />
  ) : null;
});
