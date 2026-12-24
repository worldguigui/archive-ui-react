import {
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
  type Key,
  type HTMLAttributes,
} from 'react';
import type { TableColumn } from './contracts';
import { cn } from '../../foundations/utilities/cn';
interface WindowProps<T> {
  data: readonly T[];
  rowKey: (row: T, index: number) => Key;
  height: number;
  rowHeight: number;
  overscan?: number;
  id?: string;
  className?: string;
  'aria-label': string;
}
export interface VirtualListProps<T> extends WindowProps<T> {
  renderItem: (row: T, index: number) => ReactNode;
}
export interface VirtualTableProps<T> extends WindowProps<T> {
  columns: readonly TableColumn<T>[];
}
function useWindow<T>({ data, height, rowHeight, overscan = 4 }: WindowProps<T>) {
  const [top, set] = useState(0);
  const size = Math.max(1, rowHeight);
  const count = Math.ceil(height / size);
  const spare = Math.max(0, Math.floor(overscan));
  const start = Math.max(0, Math.min(data.length - count, Math.floor(top / size)) - spare);
  const end = Math.min(data.length, start + count + 2 * spare + 1);
  return {
    set,
    size,
    start,
    items: data.slice(start, end),
    before: start * size,
    after: (data.length - end) * size,
  };
}
export function VirtualList<T>(props: VirtualListProps<T>) {
  const { rowKey, height, renderItem, data, className, id } = props;
  const { set, size, start, items, before, after } = useWindow(props);
  return (
    <div
      role="list"
      id={id}
      className={cn('au-virtual-list', 'au-scrollbar', className)}
      tabIndex={0}
      aria-label={props['aria-label']}
      style={{ height }}
      onScroll={(e) => set(e.currentTarget.scrollTop)}
    >
      <div role="presentation" style={{ paddingBlockStart: before, paddingBlockEnd: after }}>
        {items.map((item, i) => (
          <div
            className="au-virtual-list__row"
            key={rowKey(item, start + i)}
            role="listitem"
            aria-setsize={data.length}
            aria-posinset={start + i + 1}
            style={{ height: size }}
          >
            {renderItem(item, start + i)}
          </div>
        ))}
      </div>
    </div>
  );
}
export function VirtualTable<T>(props: VirtualTableProps<T>) {
  const { rowKey, height, columns, data, className, id } = props;
  const { set, size, start, items, before, after } = useWindow(props);
  const spacer = (height: number) =>
    height > 0 ? (
      <tr aria-hidden>
        <td colSpan={columns.length} style={{ height, padding: 0, border: 0 }} />
      </tr>
    ) : null;
  return (
    <div
      role="region"
      id={id}
      aria-label={props['aria-label']}
      className={cn('au-virtual-table', 'au-scrollbar', className)}
      tabIndex={0}
      style={{ height }}
      onScroll={(e) => set(e.currentTarget.scrollTop)}
    >
      <table
        className="au-table"
        data-sticky="true"
        aria-label={props['aria-label']}
        aria-rowcount={data.length + 1}
      >
        <thead>
          <tr aria-rowindex={1}>
            {columns.map((c) => (
              <th scope="col" key={c.id} style={{ width: c.width, textAlign: c.align }}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spacer(before)}
          {items.map((item, i) => (
            <tr key={rowKey(item, start + i)} aria-rowindex={start + i + 2}>
              {columns.map((c) => (
                <td style={{ textAlign: c.align }} key={c.id}>
                  <div style={{ height: size }}>{c.cell(item, start + i)}</div>
                </td>
              ))}
            </tr>
          ))}
          {spacer(after)}
        </tbody>
      </table>
    </div>
  );
}
export interface InfiniteScrollProps extends HTMLAttributes<HTMLDivElement> {
  hasMore: boolean;
  loadMore: () => Promise<void>;
  threshold?: number;
  height: number;
}
export function InfiniteScroll({
  children,
  height,
  threshold = 40,
  loadMore,
  hasMore,
  className,
  onScroll,
  ...props
}: InfiniteScrollProps) {
  const lock = useRef(false);
  const [state, set] = useState<'idle' | 'busy' | 'error'>('idle');
  const node = useRef<HTMLDivElement>(null);
  const next = useCallback(async () => {
    if (!hasMore || lock.current) return;
    lock.current = true;
    set('busy');
    try {
      await loadMore();
      set('idle');
    } catch {
      set('error');
    } finally {
      lock.current = false;
    }
  }, [hasMore, loadMore]);
  const lastHeight = useRef(-1);
  useEffect(() => {
    const el = node.current;
    if (
      el &&
      el.clientHeight &&
      el.scrollHeight <= el.clientHeight &&
      state === 'idle' &&
      lastHeight.current !== el.scrollHeight
    ) {
      lastHeight.current = el.scrollHeight;
      void next();
    }
  }, [children, state, height, next]);
  return (
    <div
      ref={node}
      role="region"
      tabIndex={0}
      {...props}
      className={cn('au-infinite-scroll', 'au-scrollbar', className)}
      style={{ height, ...props.style }}
      onScroll={(e) => {
        onScroll?.(e);
        const el = e.currentTarget;
        if (state === 'idle' && el.scrollHeight - el.scrollTop - el.clientHeight <= threshold)
          void next();
      }}
    >
      {children}
      {hasMore && (
        <button
          type="button"
          className="au-infinite-scroll__more"
          disabled={state === 'busy'}
          onClick={next}
        >
          {state === 'error' ? '加载失败，重试' : state === 'busy' ? '加载中…' : '加载更多'}
        </button>
      )}
    </div>
  );
}
