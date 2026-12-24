import { forwardRef, useEffect, useId, useRef } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { moveFocus } from '../shared/keyboard';
import type { NavigationMenuProps } from './contracts';
export const NavigationMenu = forwardRef<HTMLElement, NavigationMenuProps>(function NavigationMenu(
  {
    items,
    value,
    defaultValue = null,
    onValueChange,
    orientation = 'horizontal',
    align = 'start',
    delayDuration = 100,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    onSelect,
    className,
    onKeyDown,
    onBlur,
    ...rest
  },
  ref,
) {
  const [active, set] = useValue(value, defaultValue, onValueChange);
  const nav = useRef<HTMLElement>(null);
  const merged = useMergeRefs([nav, ref]);
  const base = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const clear = () => clearTimeout(timer.current);
  const enter = useRef(false);
  const pressing = useRef(false);
  useEffect(() => clear, []);
  useEffect(() => {
    const root = nav.current;
    if (!root || !active) return;
    if (enter.current) {
      enter.current = false;
      root
        .querySelector<HTMLElement>(
          '.au-navigation-menu__panel :is(a[href],button:enabled,input:enabled,[tabindex="0"])',
        )
        ?.focus();
    }
    function outside(e: PointerEvent) {
      if (!root?.contains(e.target as Node) && closeOnOutsideClick) {
        clear();
        set(null);
      }
    }
    root.ownerDocument.addEventListener('pointerdown', outside);
    return () => root.ownerDocument.removeEventListener('pointerdown', outside);
  }, [active, set, closeOnOutsideClick]);
  return (
    <nav
      {...rest}
      ref={merged}
      className={cn('au-navigation-menu', className)}
      data-axis={orientation}
      data-align={align}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) {
          clear();
          set(null);
        }
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === 'Escape' && active && closeOnEscape) {
          e.preventDefault();
          e.stopPropagation();
          clear();
          e.currentTarget.querySelector<HTMLElement>('[aria-expanded=true]')?.focus();
          set(null);
          return;
        }
        if (!(e.target as HTMLElement).closest('.au-navigation-menu__panel'))
          moveFocus(
            e,
            Array.from(
              e.currentTarget.querySelectorAll<HTMLElement>(
                ':scope>ul>li>:is(a[href],button:enabled)',
              ),
            ),
            orientation,
          );
      }}
    >
      <ul>
        {items.map((item, i) => {
          const has = item.content != null;
          const expanded = has && item.id === active && !item.disabled;
          const id = base + '-' + i;
          return (
            <li
              key={item.id}
              onPointerEnter={(e) => {
                clear();
                if (e.pointerType === 'mouse' && !item.disabled)
                  timer.current = setTimeout(() => set(has ? item.id : null), delayDuration);
              }}
              onPointerLeave={(e) => {
                clear();
                if (e.pointerType === 'mouse' && !e.currentTarget.contains(document.activeElement))
                  timer.current = setTimeout(() => set(null), delayDuration);
              }}
            >
              {!has && item.href ? (
                <a
                  onFocus={() => {
                    clear();
                    set(null);
                  }}
                  href={item.disabled ? undefined : item.href}
                  aria-disabled={item.disabled}
                  aria-current={item.active ? 'page' : undefined}
                  onClick={(e) => {
                    if (!item.disabled) {
                      item.onClick?.(e);
                      if (!e.defaultPrevented) onSelect?.(item);
                    }
                  }}
                >
                  {item.label}
                </a>
              ) : (
                <button
                  type="button"
                  disabled={item.disabled}
                  onPointerDown={() => {
                    pressing.current = true;
                  }}
                  onPointerUp={() => {
                    pressing.current = false;
                  }}
                  onPointerCancel={() => {
                    pressing.current = false;
                  }}
                  onFocus={() => {
                    clear();
                    if (!pressing.current) set(has ? item.id : null);
                  }}

                  aria-current={item.active ? 'page' : undefined}
                  aria-expanded={has ? expanded : undefined}
                  aria-controls={expanded ? id : undefined}
                  onKeyDown={(e) => {
                    if (
                      has &&
                      ((e.key === 'ArrowDown' && orientation === 'horizontal') ||
                        e.key === 'Enter' ||
                        e.key === ' ')
                    ) {
                      e.preventDefault();
                      clear();
                      if (expanded)
                        e.currentTarget.nextElementSibling
                          ?.querySelector<HTMLElement>(
                            'a[href],button:enabled,input:enabled,[tabindex="0"]',
                          )
                          ?.focus();
                      else {
                        enter.current = true;
                        set(item.id);
                      }
                    }
                  }}
                  onClick={() => {
                    clear();
                    if (has) set(expanded ? null : item.id);
                    else {
                      set(null);
                      onSelect?.(item);
                    }
                  }}
                >
                  {item.label}
                  {has && <span aria-hidden> ﹀</span>}
                </button>
              )}
              {expanded && (
                <div className="au-navigation-menu__panel" id={id}>
                  {item.content}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
});
