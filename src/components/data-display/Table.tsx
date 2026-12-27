import {
  Fragment,
  forwardRef,
  type ForwardedRef,
  type ReactElement,
  type RefAttributes,
} from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { Checkbox, RadioGroup, RadioGroupItem } from '../form';
import { Pagination } from '../navigation/Navigation';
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
    sort: controlledSort,
    filters,
    pagination,
    renderExpanded,
    expandedKeys,
    defaultExpandedKeys = [],
    onExpandedChange,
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

  const [sort, sortBy] = useValue(controlledSort, null, onSortChange);
  const [expanded, expand] = useValue<readonly TableKey[]>(expandedKeys, defaultExpandedKeys, (v) =>
    onExpandedChange?.([...v]),
  );
  const compare = columns.find((c) => c.id === sort?.columnId)?.compare;
  const all = data
    .map((row, i) => ({
      row,
      key: rowKey(row, i),
      disabled: getRowDisabled?.(row) ?? false,
    }))
    .filter(
      ({ row }) =>
        pagination?.remote ||
        columns.every((c) => !c.filter || !filters?.[c.id] || c.filter(row, filters[c.id])),
    );
  if (!pagination?.remote && sort && compare)
    all.sort((a, b) => compare(a.row, b.row) * (sort.direction === 'asc' ? 1 : -1));
  const {
    remote,
    total: remoteTotal,
    pageSize = 10,
    page,
    defaultPage = 1,
    onPageChange,
    ...controls
  } = pagination ?? {};
  const [current, go] = useValue(page, defaultPage, onPageChange);
  const per = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 1;
  const total = remote ? (remoteTotal ?? all.length) : all.length;
  const at = Math.max(1, Math.min(Math.floor(current) || 1, Math.ceil(total / per)));
  const rows = !pagination || remote ? all : all.slice((at - 1) * per, at * per);
  const selectedSet = new Set(selected);
  const span = Math.max(
    1,
    columns.length + Number(!!renderExpanded) + Number(rowSelection !== 'none'),
  );
  const multiple = rowSelection === 'multiple';
  const keys = rows.filter((row) => !row.disabled).map((x) => x.key);
  const count = keys.filter((key) => selectedSet.has(key)).length;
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
              {renderExpanded && <th scope="col">详情</th>}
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
                    data-fixed={col.fixed}
                    className={col.headerClassName}
                    aria-sort={
                      direction === 'asc'
                        ? 'ascending'
                        : direction === 'desc'
                          ? 'descending'
                          : undefined
                    }
                    style={{
                      insetInlineStart: col.fixed === 'start' ? (col.fixedOffset ?? 0) : undefined,
                      insetInlineEnd: col.fixed === 'end' ? (col.fixedOffset ?? 0) : undefined,
                      width: col.width,
                      minWidth: col.minWidth,
                      textAlign: col.align,
                    }}
                  >
                    {col.sortable || col.compare ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() =>
                          sortBy(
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
              <td colSpan={span}>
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
              const checked = selection && selectedSet.has(key);
              const label = getRowLabel?.(row, i) ?? '选择第 ' + (i + 1) + ' 行';
              const open = expanded.includes(key);
              return (
                <Fragment key={JSON.stringify(key)}>
                  <tr
                    data-selected={checked}
                    data-interactive={selection || !!onRowClick}
                    className={rowClassName?.(row, i)}
                    aria-disabled={disabled}
                    onClick={(e) => {
                      if (!disabled) onRowClick?.(row, e);
                    }}
                  >
                    {renderExpanded && (
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className="au-table__expand"
                          disabled={disabled}
                          aria-expanded={open}
                          aria-label={'第 ' + (i + 1) + ' 行详情'}
                          onClick={() =>
                            expand(open ? expanded.filter((k) => k !== key) : [...expanded, key])
                          }
                        >
                          {open ? '−' : '+'}
                        </button>
                      </td>
                    )}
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
                      <td
                        key={col.id}
                        className={col.className}
                        data-fixed={col.fixed}
                        style={{
                          insetInlineStart:
                            col.fixed === 'start' ? (col.fixedOffset ?? 0) : undefined,
                          insetInlineEnd: col.fixed === 'end' ? (col.fixedOffset ?? 0) : undefined,
                          textAlign: col.align,
                        }}
                      >
                        {col.cell(row, i)}
                      </td>
                    ))}
                  </tr>
                  {renderExpanded && open && (
                    <tr>
                      <td colSpan={span}>{renderExpanded(row)}</td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
  const content =
    rowSelection === 'single' ? (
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
  return pagination ? (
    <>
      {content}
      <Pagination
        {...controls}
        pageSize={per}
        total={total}
        page={at}
        onPageChange={go}
        disabled={loading || pagination.disabled}
      />
    </>
  ) : (
    content
  );
}
export const Table = forwardRef(TableInner) as <Row>(
  props: TableProps<Row> & RefAttributes<HTMLTableElement>,
) => ReactElement;
