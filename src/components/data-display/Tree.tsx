import { forwardRef, useState } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { moveFocus, useTypeahead } from '../shared/keyboard';
import type { TreeProps, TreeNode } from './contracts';
export const Tree = forwardRef<HTMLDivElement, TreeProps>(function Tree(
  {
    nodes,
    expandedIds,
    defaultExpandedIds = [],
    onExpandedChange,
    selectedId,
    defaultSelectedId = null,
    onSelect,
    disabled,
    empty,
    className,
    ...rest
  },
  ref,
) {
  const [expanded, expand] = useValue<readonly string[]>(expandedIds, defaultExpandedIds, (x) =>
    onExpandedChange?.([...x]),
  );
  const [selected, set] = useValue(selectedId, defaultSelectedId);
  const [focus, setFocus] = useState<string>();
  const search = useTypeahead();
  const visible: { node: TreeNode; level: number; pos: number; size: number; parent?: string }[] =
    [];
  function visit(list: readonly TreeNode[], level = 1, parent?: string) {
    list.forEach((node, i) => {
      visible.push({ node, level, pos: i + 1, size: list.length, parent });
      if (node.children?.length && expanded.includes(node.id))
        visit(node.children, level + 1, node.id);
    });
  }
  visit(nodes);
  const enabled = visible.filter((r) => !r.node.disabled);
  const active =
    enabled.find((x) => x.node.id === focus) ??
    enabled.find((x) => x.node.id === selected) ??
    enabled[0];
  return (
    <div
      {...rest}
      role="tree"
      aria-disabled={disabled}
      ref={ref}
      className={cn('au-tree', className)}
    >
      {!visible.length && empty}
      {visible.map((entry) => {
        const { node, level, pos, size, parent } = entry;
        const { id, children } = node;
        const off = node.disabled || disabled;
        const branch = !!children?.length;
        const open = expanded.includes(id);
        function toggle() {
          if (branch && !off)
            expand(open ? expanded.filter((key) => key !== id) : [...expanded, id]);
        }
        function choose() {
          if (!off) {
            set(id);
            onSelect?.(id, node);
          }
        }
        return (
          <div
            className="au-tree__item"
            key={id}
            role="treeitem"
            data-text={node.textValue ?? (typeof node.label === 'string' ? node.label : undefined)}
            style={{ paddingInlineStart: 'calc(' + level + ' * var(--au-space-md))' }}
            aria-selected={selected === id}
            aria-level={level}
            aria-setsize={size}
            aria-posinset={pos}
            aria-disabled={off}
            aria-expanded={branch ? open : undefined}
            tabIndex={!off && entry === active ? 0 : -1}
            onFocus={() => setFocus(id)}
            onClick={(e) => {
              if (!off) {
                e.currentTarget.focus();
                choose();
              }
            }}
            onKeyDown={(e) => {
              if (off) return;
              const items = Array.from(
                e.currentTarget.parentElement!.querySelectorAll<HTMLElement>(
                  ':scope > [role=treeitem]:not([aria-disabled=true])',
                ),
              );
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const right = e.key === 'ArrowRight';
                if (branch && right !== open) toggle();
                else if (right && branch) items[enabled.findIndex((r) => r.parent === id)]?.focus();
                else if (!right && parent)
                  items[enabled.findIndex((r) => r.node.id === parent)]?.focus();
              } else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                choose();
              } else {
                moveFocus(e, items, 'vertical', false);
                search(e, items);
              }
            }}
          >
            <span
              aria-hidden
              onClick={(e) => {
                if (branch && !off) {
                  e.stopPropagation();
                  e.currentTarget.parentElement?.focus();
                  toggle();
                }
              }}
            >
              {branch ? (open ? '⌄' : '›') : ''}
            </span>
            {node.icon}
            {node.label}
          </div>
        );
      })}
    </div>
  );
});
