import { forwardRef } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import type { BreadcrumbProps, StepsProps, PaginationProps } from './contracts';
export const Breadcrumb = forwardRef<HTMLElement, BreadcrumbProps>(function Breadcrumb(
  { items, separator = '/', className, ...rest },
  ref,
) {
  const current = items.findIndex((x) => x.current);
  return (
    <nav aria-label="面包屑" {...rest} ref={ref} className={cn('au-breadcrumb', className)}>
      <ol>
        {items.map((item, i) => {
          const active = (current < 0 ? items.length - 1 : current) === i;
          const label = (
            <>
              {item.icon && <span aria-hidden>{item.icon}</span>}
              {item.label}
            </>
          );
          return (
            <li key={item.id ?? i}>
              {i > 0 && <span aria-hidden>{separator}</span>}
              {item.href && !active ? (
                <a href={item.href} onClick={item.onClick}>
                  {label}
                </a>
              ) : (
                <span aria-current={active ? 'page' : undefined}>{label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
export const Steps = forwardRef<HTMLOListElement, StepsProps>(function Steps(
  {
    items,
    current,
    onStepClick,
    clickable = false,
    orientation = 'horizontal',
    size = 'md',
    statusLabels,
    className,
    ...rest
  },
  ref,
) {
  const index = Math.min(items.length - 1, Math.max(0, current));
  const labels = {
    complete: '已完成',
    active: '进行中',
    pending: '未开始',
    error: '错误',
    ...statusLabels,
  };
  return (
    <ol
      {...rest}
      ref={ref}
      className={cn('au-steps', className)}
      data-size={size}
      data-axis={orientation}
    >
      {items.map((item, i) => {
        const status = item.status ?? (i < index ? 'complete' : i === index ? 'active' : 'pending');
        const content = (
          <>
            <span aria-hidden>{item.icon ?? String(i + 1).padStart(2, '0')}</span>
            <span className="au-steps__status">{labels[status]}</span>
            {item.title}
            {item.description && <small>{item.description}</small>}
          </>
        );
        return (
          <li
            key={item.id ?? i}
            aria-current={i === index ? 'step' : undefined}
            data-status={status}
          >
            {clickable ? (
              <button type="button" disabled={item.disabled} onClick={() => onStepClick?.(i, item)}>
                {content}
              </button>
            ) : (
              <div>{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
});
export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  {
    total,
    pageSize,
    pageSizeOptions,
    onPageSizeChange,
    showQuickJumper,
    page,
    defaultPage = 1,
    onPageChange,
    siblingCount = 1,
    boundaryCount = 1,
    disabled,
    showFirstLast,
    showTotal,
    size = 'md',
    labels,
    className,
    ...rest
  },
  ref,
) {
  const [value, set] = useValue(page, defaultPage, onPageChange);
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const per = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : 1;
  const end = Math.max(1, Math.ceil(count / per));
  const at = Math.max(1, Math.min(end, Math.floor(value) || 1));
  const range: [number, number] = [count ? (at - 1) * per + 1 : 0, Math.min(count, at * per)];
  const pages = new Set<number>();
  function add(start: number, stop: number) {
    for (let n = Math.max(1, Math.ceil(start)); n <= Math.min(stop, end); n++) pages.add(n);
  }
  add(1, boundaryCount);
  add(at - Math.max(0, siblingCount), at + Math.max(0, siblingCount));
  add(end - boundaryCount + 1, end);
  const buttons = [];
  function button(key: string, n: number, text: string, label: string, numeric = false) {
    buttons.push(
      <button
        key={key}
        type="button"
        disabled={disabled || !count || n < 1 || n > end || (!numeric && n === at)}
        aria-current={numeric && at === n ? 'page' : undefined}
        aria-label={label}
        onClick={() => set(n)}
      >
        {text}
      </button>,
    );
  }
  function number(n: number) {
    button('n' + n, n, String(n), labels?.page?.(n) ?? '第 ' + n + ' 页', true);
  }
  if (showFirstLast) button('first', 1, '«', labels?.first ?? '首页');
  button('prev', at - 1, '‹', labels?.previous ?? '上一页');
  let prev = 0;
  for (const n of [...pages].sort((a, b) => a - b)) {
    if (n - prev === 2) number(prev + 1);
    else if (n - prev > 2)
      buttons.push(
        <span key={'gap' + n} aria-hidden>
          …
        </span>,
      );
    number(n);
    prev = n;
  }
  if (prev < end)
    buttons.push(
      <span key="end" aria-hidden>
        …
      </span>,
    );
  button('next', at + 1, '›', labels?.next ?? '下一页');
  if (showFirstLast) button('last', end, '»', labels?.last ?? '末页');
  return (
    <nav
      aria-label={labels?.navigation ?? '分页'}
      {...rest}
      className={cn('au-pagination', className)}
      ref={ref}
      data-size={size}
    >
      {showTotal && (
        <span>
          {typeof showTotal === 'function'
            ? showTotal(count, range)
            : range.join('–') + ' / ' + count}
        </span>
      )}
      {buttons}
      {pageSizeOptions?.length && onPageSizeChange ? (
        <select
          className="au-pagination__size"
          aria-label="每页条数"
          value={per}
          disabled={disabled}
          onChange={(e) => {
            onPageSizeChange(Number(e.target.value));
            set(1);
          }}
        >
          {Array.from(new Set([...pageSizeOptions, per]))
            .filter((n) => Number.isInteger(n) && n > 0)
            .map((n) => (
              <option key={n} value={n}>
                {n} 条/页
              </option>
            ))}
        </select>
      ) : null}
      {showQuickJumper && (
        <label>
          跳至{' '}
          <input
            className="au-pagination__jump"
            aria-label="跳转页码"
            inputMode="numeric"
            disabled={disabled}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault();
                const n = Number(e.currentTarget.value);
                if (e.currentTarget.value.trim() && Number.isInteger(n))
                  set(Math.max(1, Math.min(end, n)));
                e.currentTarget.value = '';
              }
            }}
          />
        </label>
      )}
    </nav>
  );
});
