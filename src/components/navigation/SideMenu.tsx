import { forwardRef, useContext, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useValue } from '../../foundations/interaction/useValue';
import { cn } from '../../foundations/utilities/cn';
import { Tooltip } from '../general';
import { AsideCollapsed } from '../layout/Aside';
import { moveFocus, useTypeahead } from '../shared/keyboard';

export interface SideMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  href?: string;
  children?: readonly SideMenuItem[];
}

export interface SideMenuProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'defaultValue'
> {
  items: readonly SideMenuItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  collapsed?: boolean;
}

function ancestors(items: readonly SideMenuItem[], selected: string): string[] | undefined {
  for (const item of items) {
    if (item.id === selected) return [];
    const path = item.children && ancestors(item.children, selected);
    if (path) return [item.id, ...path];
  }
}

const enabled = '.au-side-menu__item:not(:disabled)';

export const SideMenu = forwardRef<HTMLElement, SideMenuProps>(function SideMenu(
  {
    items,
    value,
    defaultValue = null,
    onValueChange,
    expandedIds,
    defaultExpandedIds,
    onExpandedChange,
    collapsed,
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const inherited = useContext(AsideCollapsed);
  const compact = collapsed ?? inherited;
  const prefix = useId();
  const search = useTypeahead();
  const [selected, select] = useValue(value, defaultValue, (v) => {
    if (v !== null) onValueChange?.(v);
  });
  const path = selected == null ? [] : (ancestors(items, selected) ?? []);
  const [expanded, expand] = useValue<readonly string[]>(
    expandedIds,
    defaultExpandedIds ?? path,
    (ids) => onExpandedChange?.([...ids]),
  );
  function toggle(id: string) {
    expand(expanded.includes(id) ? expanded.filter((key) => key !== id) : [...expanded, id]);
  }

  function renderItems(list: readonly SideMenuItem[], id?: string) {
    return (
      <ul className="au-side-menu__list" id={id}>
        {list.map((item) => {
          const branch = !!item.children?.length;
          const open = branch && !item.disabled && expanded.includes(item.id);
          const panel = prefix + '-' + encodeURIComponent(item.id);
          const active = !branch && selected === item.id;
          const props = {
            className: 'au-side-menu__item',
            'aria-label': item.label,
            'aria-current': active ? ('page' as const) : undefined,
            'data-text': item.label,
            'data-id': item.id,
            'data-ancestor': path.includes(item.id) || undefined,
          };
          const content = (
            <>
              {(compact || item.icon != null) && (
                <span className="au-side-menu__icon" aria-hidden>
                  {item.icon ?? Array.from(item.label.trim())[0] ?? '·'}
                </span>
              )}
              {!compact && <span className="au-side-menu__text">{item.label}</span>}
              {branch && (
                <span aria-hidden className="au-side-menu__arrow">
                  {open ? '⌄' : '›'}
                </span>
              )}
            </>
          );
          const trigger =
            !branch && item.href && !item.disabled ? (
              <a
                {...props}
                href={item.href}
                onClick={(e) => {
                  if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey)
                    select(item.id);
                }}
              >
                {content}
              </a>
            ) : (
              <button
                {...props}
                type="button"
                disabled={item.disabled}
                aria-expanded={branch ? open : undefined}
                aria-controls={open ? panel : undefined}
                onClick={() => (branch ? toggle(item.id) : select(item.id))}
              >
                {content}
              </button>
            );
          return (
            <li key={item.id}>
              <Tooltip trigger={trigger} placement="right" disabled={!compact || item.disabled}>
                {item.label}
              </Tooltip>
              {open && renderItems(item.children!, panel)}
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <nav
      aria-label="侧边导航"
      {...rest}
      ref={ref}
      className={cn('au-side-menu', className)}
      data-collapsed={compact}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented || e.nativeEvent.isComposing) return;
        const target = e.target as HTMLElement;
        if (!target.matches(enabled)) return;
        const open = target.getAttribute('aria-expanded');
        const group = target.parentElement!.parentElement!;
        const parent = group.previousElementSibling as HTMLElement | null;
        if (e.key === 'ArrowRight' && open != null) {
          e.preventDefault();
          if (open === 'false') toggle(target.dataset.id!);
          else target.nextElementSibling?.querySelector<HTMLElement>(enabled)?.focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'Escape') {
          const closeSelf = open === 'true';
          if (!closeSelf && !parent) return;
          e.preventDefault();
          e.stopPropagation();
          if (closeSelf) toggle(target.dataset.id!);
          else {
            parent!.focus();
            if (e.key === 'Escape') toggle(parent!.dataset.id!);
          }
        } else {
          const nodes = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(enabled));
          moveFocus(e, nodes, 'vertical', false);
          search(e, nodes);
        }
      }}
    >
      {renderItems(items)}
    </nav>
  );
});
