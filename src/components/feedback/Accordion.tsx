import {
  Children,
  isValidElement,
  forwardRef,
  useState,
  createContext,
  useContext,
  useId,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
} from 'react';
import { cn } from '../../foundations/utilities/cn';
import { moveFocus } from '../shared/keyboard';
import type { AccordionProps } from './contracts';
const Group = createContext<{
  expanded: string[];
  toggle: (value: string) => void;
  level: number;
  disabled?: boolean;
  locked: boolean;
} | null>(null);
const Item = createContext<{ open: boolean; id: string; value: string; disabled?: boolean } | null>(
  null,
);
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  const {
    value,
    defaultValue,
    onValueChange,
    type,
    collapsible,
    disabled,
    headingLevel = 3,
    className,
    ...rest
  } = props;
  if (import.meta.env.DEV) {
    const ids = new Set<string>();
    Children.forEach(props.children, (child) => {
      if (isValidElement<AccordionItemProps>(child) && child.type === AccordionItem) {
        if (ids.has(child.props.value))
          console.warn('AccordionItem 的 value 重复', child.props.value);
        ids.add(child.props.value);
      }
    });
  }
  const [local, set] = useState(defaultValue);
  const active = value === undefined ? local : value;
  const expanded = Array.isArray(active) ? active : active == null ? [] : [active];
  function toggle(id: string) {
    if (disabled) return;
    if (type === 'multiple') {
      const next = expanded.includes(id) ? expanded.filter((x) => x !== id) : [...expanded, id];
      if (value === undefined) set(next);
      onValueChange?.(next);
    } else {
      if (active === id && !collapsible) return;
      const next = active === id ? null : id;
      if (value === undefined) set(next);
      onValueChange?.(next);
    }
  }
  return (
    <Group.Provider
      value={{
        expanded,
        toggle,
        disabled,
        level: headingLevel,
        locked: type !== 'multiple' && !collapsible,
      }}
    >
      <div {...rest} className={cn('au-accordion', className)} ref={ref} />
    </Group.Provider>
  );
});
export interface AccordionItemProps extends HTMLAttributes<HTMLDivElement> {
  value: string;
  disabled?: boolean;
}
export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(function AccordionItem(
  { value, disabled, className, ...rest },
  ref,
) {
  const group = useContext(Group)!;
  const id = useId();
  return (
    <Item.Provider
      value={{
        id,
        value,
        disabled: disabled || group.disabled,
        open: group.expanded.includes(value),
      }}
    >
      <div {...rest} ref={ref} className={cn('au-accordion__item', className)} />
    </Item.Provider>
  );
});
export type AccordionTriggerProps = ButtonHTMLAttributes<HTMLButtonElement>;
export const AccordionTrigger = forwardRef<HTMLButtonElement, AccordionTriggerProps>(
  function AccordionTrigger({ className, onClick, onKeyDown, disabled, ...rest }, ref) {
    const { id, open, value, disabled: off } = useContext(Item)!;
    const group = useContext(Group)!;
    const Heading = ('h' + group.level) as 'h3';
    return (
      <Heading className="au-accordion__heading">
        <button
          {...rest}
          type="button"
          ref={ref}
          disabled={disabled || off}
          className={cn('au-accordion__trigger', className)}
          id={id}
          aria-expanded={open}
          aria-disabled={(group.locked && open) || undefined}
          aria-controls={id + '-content'}
          onClick={(e) => {
            onClick?.(e);
            if (!e.defaultPrevented) group.toggle(value);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (!e.defaultPrevented)
              moveFocus(
                e,
                Array.from(
                  e.currentTarget
                    .closest('.au-accordion')!
                    .querySelectorAll<HTMLElement>(
                      ':scope > .au-accordion__item > .au-accordion__heading > button:enabled',
                    ),
                ),
              );
          }}
        />
      </Heading>
    );
  },
);
export type AccordionContentProps = HTMLAttributes<HTMLDivElement>;
export const AccordionContent = forwardRef<HTMLDivElement, AccordionContentProps>(
  function AccordionContent({ className, ...rest }, ref) {
    const { id, open } = useContext(Item)!;
    return (
      <div
        {...rest}
        ref={ref}
        className={cn('au-accordion__content', className)}
        role="region"
        id={id + '-content'}
        aria-labelledby={id}
        hidden={!open}
      />
    );
  },
);
