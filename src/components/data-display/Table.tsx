import { forwardRef, type ForwardedRef, type ReactElement, type RefAttributes } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { Checkbox, RadioGroup, RadioGroupItem } from '../form';
import { Spinner } from '../general';
import type { TableProps, TableKey } from './contracts';

function TableInner<Row>(
  {
    columns,
    data,
    rowKey,
    caption,
    density = 'md',
    variant = 'plain',
    stickyHeader,
    loading,
    loadingText = '加载中',
    empty,
    rowSelection = 'none',
    selectedKeys,
    defaultSelectedKeys = [],
    onSelectionChange,
    sort,
    onSortChange,
    onRowClick,
    getRowDisabled,
    getRowLabel,
    rowClassName,
    className,
    ...rest
  }: TableProps<Row>,
  ref: ForwardedRef<HTMLTableElement>,
) {
  const [selected, set] = useValue<readonly TableKey[]>(selectedKeys, defaultSelectedKeys, (next) =>
    onSelectionChange?.([...next]),
  );
  const rows = data.map((row, i) => ({
    row,
    key: rowKey(row, i),
    disabled: getRowDisabled?.(row) ?? false,
  }));
  const multiple = rowSelection === 'multiple';
  const keys = rows.filter((row) => !row.disabled).map((x) => x.key);
  const count = keys.filter((key) => selected.includes(key)).length;
  const selection = rowSelection !== 'none';
  const table = (
    <div
      className="au-table__scroll"
      tabIndex={0}
      role="region"
      aria-label={typeof caption === 'string' ? caption : '表格滚动区域'}
    >
      <table
        {...rest}
        ref={ref}
        className={cn('au-table', 'au-table--' + variant, className)}
        data-size={density}
        data-sticky={stickyHeader}
        aria-busy={loading}
      >
        {caption != null && <caption>{caption}</caption>}
        {columns.length > 0 && (
          <thead>
            <tr>
              {selection && (
                <th scope="col">
                  {multiple ? (
                    <Checkbox
                      aria-label="全选当前页"
                      disabled={loading || !keys.length}
                      checked={!!keys.length && keys.length === count}
                      indeterminate={count > 0 && count < keys.length}
                      onChange={(e) =>
                        set(
                          e.target.checked
                            ? [...new Set([...selected, ...keys])]
                            : selected.filter((key) => !keys.includes(key)),
                        )
                      }
                    />
                  ) : (
                    '选择'
                  )}
                </th>
              )}
              {columns.map((col) => {
                const direction = sort?.columnId === col.id ? sort.direction : null;
                return (
                  <th
                    key={col.id}
                    scope="col"
                    className={col.headerClassName}
                    aria-sort={
                      direction === 'asc'
                        ? 'ascending'
                        : direction === 'desc'
                          ? 'descending'
                          : undefined
                    }
                    style={{ width: col.width, minWidth: col.minWidth, textAlign: col.align }}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() =>
                          onSortChange?.(
                            direction === 'desc'
                              ? null
                              : { columnId: col.id, direction: direction ? 'desc' : 'asc' },
                          )
                        }
                      >
                        {col.header}
                        <span aria-hidden>
                          {direction === 'asc' ? ' ↑' : direction ? ' ↓' : ' ↕'}
                        </span>
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
        )}
        <tbody>
          {loading || !rows.length || !columns.length ? (
            <tr>
              <td colSpan={Math.max(1, columns.length + Number(selection))}>
                {loading ? (
                  <span role="status">
                    <Spinner aria-hidden /> {loadingText}
                  </span>
                ) : (
                  (empty ?? '暂无数据')
                )}
              </td>
            </tr>
          ) : (
            rows.map(({ row, key, disabled }, i) => {
              const checked = selection && selected.includes(key);
              const label = getRowLabel?.(row, i) ?? '选择第 ' + (i + 1) + ' 行';
              return (
                <tr
                  key={JSON.stringify(key)}
                  data-selected={checked}
                  data-interactive={selection || !!onRowClick}
                  className={rowClassName?.(row, i)}
                  aria-disabled={disabled}
                  onClick={(e) => {
                    if (!disabled) onRowClick?.(row, e);
                  }}
                >
                  {selection && (
                    <td onClick={(e) => e.stopPropagation()}>
                      {multiple ? (
                        <Checkbox
                          aria-label={label}
                          checked={checked}
                          disabled={disabled}
                          onChange={() =>
                            set(checked ? selected.filter((x) => x !== key) : [...selected, key])
                          }
                        />
                      ) : (
                        <RadioGroupItem
                          aria-label={label}
                          value={JSON.stringify(key)}
                          disabled={disabled}
                        />
                      )}
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.id} className={col.className} style={{ textAlign: col.align }}>
                      {col.cell(row, i)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
  return rowSelection === 'single' ? (
    <RadioGroup
      aria-label="选择记录"
      className="au-table__single"
      value={JSON.stringify(selected[0]) ?? ''}
      onValueChange={(s) => set([JSON.parse(s)])}
    >
      {table}
    </RadioGroup>
  ) : (
    table
  );
}
export const Table = forwardRef(TableInner) as <Row>(
  props: TableProps<Row> & RefAttributes<HTMLTableElement>,
) => ReactElement;
