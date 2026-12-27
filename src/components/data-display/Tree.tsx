import { forwardRef, useState, useEffect, useRef } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { moveFocus, useTypeahead } from '../shared/keyboard';
import type { TreeProps, TreeNode } from './contracts';
export const Tree = forwardRef<HTMLDivElement, TreeProps>(function Tree(
  {
    nodes,
    query,
    multiple,
    selectedIds,
    defaultSelectedIds = [],
    onSelectionChange,
    loadChildren,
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

  const [many, update] = useValue<readonly string[]>(selectedIds, defaultSelectedIds, (v) =>
    onSelectionChange?.([...v]),
  );
  const [cache, save] = useState(new Map<string, TreeNode[]>());
  const [requests, status] = useState(new Map<string, string>());
  const pending = useRef(new Set<string>());
  async function fetchBranch(node: TreeNode) {
    if (
      !node.hasChildren ||
      !loadChildren ||
      node.children ||
      cache.has(node.id) ||
      pending.current.has(node.id)
    )
      return;
    pending.current.add(node.id);
    status((prev) => new Map(prev).set(node.id, 'pending'));
    try {
      const children = await loadChildren(node);
      save((prev) => new Map(prev).set(node.id, children));
      status((prev) => new Map(prev).set(node.id, 'done'));
    } catch {
      status((prev) => new Map(prev).set(node.id, 'error'));
    } finally {
      pending.current.delete(node.id);
    }
  }
  const term = query?.trim().toLowerCase();
  function filtered(list: readonly TreeNode[]): TreeNode[] {
    return list.flatMap((n) => {
      const children = filtered(n.children ?? cache.get(n.id) ?? []);
      return children.length ||
        String(n.textValue ?? n.label)
          .toLowerCase()
          .includes(term!)
        ? [{ ...n, children }]
        : [];
    });
  }
  const visible: { node: TreeNode; level: number; pos: number; size: number; parent?: string }[] =
    [];
  function visit(list: readonly TreeNode[], level = 1, parent?: string) {
    list.forEach((node, i) => {
      visible.push({ node, level, pos: i + 1, size: list.length, parent });
      const children = node.children ?? cache.get(node.id);
      if (children?.length && (term || expanded.includes(node.id)))
        visit(children, level + 1, node.id);
    });
  }
  visit(term ? filtered(nodes) : nodes);
  const previous = useRef(new Set<string>());
  useEffect(() => {
    const active = new Set<string>();
    if (!disabled && !term)
      for (const { node } of visible) {
        if (
          node.disabled ||
          !expanded.includes(node.id) ||
          !node.hasChildren ||
          node.children ||
          !loadChildren
        )
          continue;
        active.add(node.id);
        if (!previous.current.has(node.id)) void fetchBranch(node);
      }
    previous.current = active;
  });
  const enabled = visible.filter((r) => !r.node.disabled);
  const active =
    enabled.find((x) => x.node.id === focus) ??
    enabled.find((x) => x.node.id === selected) ??
    enabled[0];
  return (
    <div
      {...rest}
      role="tree"
      aria-multiselectable={multiple}
      aria-disabled={disabled}
      ref={ref}
      className={cn('au-tree', className)}
    >
      {!visible.length && empty}
      {visible.map((entry) => {
        const { node, level, pos, size, parent } = entry;
        const { id } = node;
        const children = node.children ?? cache.get(id);
        const off = node.disabled || disabled;
        const branch = !!children?.length || (!children && !!node.hasChildren && !!loadChildren);
        const open = !!term || expanded.includes(id);
        function toggle() {
          if (branch && !off && !term)
            expand(open ? expanded.filter((key) => key !== id) : [...expanded, id]);
        }
        function choose() {
          if (!off) {
            if (multiple) update(many.includes(id) ? many.filter((x) => x !== id) : [...many, id]);
            else set(id);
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
            aria-selected={multiple ? many.includes(id) : selected === id}
            aria-busy={requests.get(id) === 'pending'}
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
            {multiple && many.includes(id) && <span aria-hidden>✓</span>}
            {open && requests.get(id) === 'pending' && ' 加载中…'}
            {open && requests.get(id) === 'error' && (
              <span role="alert">加载失败，请收起后重试</span>
            )}
          </div>
        );
      })}
    </div>
  );
});
