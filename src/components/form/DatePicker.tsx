import { Select } from './Select';
import { forwardRef, useId, useCallback, useRef, useState, type Ref } from 'react';
import { Picker } from './Picker';
import { useValue } from './state';
import type { DatePickerProps } from './types';

// 使用当地日历的正午进行加减，避免 UTC 字符串改变日期。
function date(y: number, m: number, d: number) {
  const day = new Date(2000, 0, 1, 12);
  day.setFullYear(y, m, d);
  return day;
}
function key(day: Date) {
  return (
    String(day.getFullYear()).padStart(4, '0') +
    '-' +
    String(day.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(day.getDate()).padStart(2, '0')
  );
}
function parse(s?: string | null) {
  if (!s || !/^\d{4}-\d\d-\d\d$/.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const day = date(y, m - 1, d);
  return y > 0 && key(day) === s ? day : null;
}
function add(d: Date, n: number) {
  return date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}
function jump(d: Date, n: number) {
  const y = d.getFullYear(),
    m = d.getMonth() + n;
  return date(y, m, Math.min(d.getDate(), date(y, m + 1, 0).getDate()));
}
function focusDay(day: HTMLButtonElement | null) {
  day?.focus({ preventScroll: true });
}
function DateView({
  inline,
  buttonRef: ref,
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  locale = 'zh-CN',
  weekStartsOn = 1,
  labels,
  clearLabel = labels?.clear ?? '清除日期',
  placeholder = '选择日期',
  min,
  max,
  disabledDate,
  ...props
}: DatePickerProps & { inline?: boolean; buttonRef?: Ref<HTMLButtonElement> }) {
  const touched = useRef(false);
  const [raw, set, resetValue] = useValue(value, defaultValue, onValueChange);
  const [show, toggle, resetOpen] = useValue(open, defaultOpen, onOpenChange);
  const selected = parse(raw);
  const today = new Date();
  const start = parse(min),
    end = parse(max);
  const reversed = start && end && start > end;
  if (import.meta.env.DEV) {
    if ((raw != null && !selected) || (min != null && !start) || (max != null && !end))
      console.warn('DatePicker 日期格式应为有效的 YYYY-MM-DD');
    if (reversed) console.warn('DatePicker min 不能大于 max');
  }
  const initial = selected ?? (start && start > today ? start : end && end < today ? end : today);
  const [cursor, move] = useState(initial);
  const [previousValue, remember] = useState(raw);
  if (inline && previousValue !== raw) {
    remember(raw);
    if (selected && key(selected) !== key(cursor)) move(selected);
  }

  const id = useId();
  const month = cursor.toLocaleDateString(locale, { year: 'numeric', month: 'long' });
  const offset = (d: Date) => (d.getDay() + 7 - weekStartsOn) % 7;
  const first = date(cursor.getFullYear(), cursor.getMonth(), 1);
  const base = add(first, -offset(first));
  const blocked = (d: Date) =>
    !!(
      (start && d < start) ||
      (end && d > end) ||
      d.getFullYear() < 1 ||
      d.getFullYear() > 9999 ||
      disabledDate?.(key(d))
    );

  function navigate(d: Date) {
    touched.current = key(cursor) !== key(d);
    if (d.getFullYear() > 0 && d.getFullYear() < 10000) move(d);
  }
  const dayRef = useCallback(
    (node: HTMLButtonElement | null) => {
      if (!inline || touched.current) {
        focusDay(node);
        if (node) touched.current = false;
      }
    },
    [inline],
  );
  const calendar = (
    <div className="au-date-picker__calendar">
      <div className="au-date-picker__header">
        <button
          type="button"
          aria-label={labels?.previousMonth ?? '上个月'}
          onClick={() => navigate(jump(cursor, -1))}
        >
          ‹
        </button>
        <span aria-live="polite">{month}</span>
        <button
          type="button"
          aria-label={labels?.nextMonth ?? '下个月'}
          onClick={() => navigate(jump(cursor, 1))}
        >
          ›
        </button>
      </div>
      {reversed && <div role="alert">最早日期晚于最晚日期</div>}
      <div
        role="grid"
        aria-label={month}
        onKeyDown={(e) => {
          const delta: Record<string, number> = {
            ArrowUp: -7,
            ArrowDown: 7,
            ArrowLeft: -1,
            ArrowRight: 1,
            Home: -offset(cursor),
            End: 6 - offset(cursor),
          };
          if (e.key in delta) {
            e.preventDefault();
            navigate(add(cursor, delta[e.key]));
          }
          if (e.key === 'PageUp' || e.key === 'PageDown') {
            e.preventDefault();
            navigate(jump(cursor, (e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1)));
          }
        }}
      >
        <div role="row">
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} role="columnheader">
              {add(base, i).toLocaleDateString(locale, { weekday: 'short' })}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, row) => (
          <div key={row} role="row">
            {Array.from({ length: 7 }, (_, col) => {
              const d = add(base, 7 * row + col);
              const s = key(d),
                active = key(cursor) === s,
                off = blocked(d);
              return (
                <button
                  key={col}
                  type="button"
                  role="gridcell"
                  aria-label={s}
                  aria-current={key(today) === s ? 'date' : undefined}
                  aria-disabled={off}
                  aria-selected={raw === s}
                  data-outside={d.getMonth() !== cursor.getMonth()}
                  ref={active ? dayRef : null}
                  tabIndex={active ? 0 : -1}
                  onClick={() => {
                    if (!off) {
                      if (inline) navigate(d);
                      set(s);
                      toggle(false);
                    }
                  }}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
  if (inline) return calendar;
  return (
    <Picker
      {...props}
      ref={ref}
      kind="date-picker"
      resetField={() => {
        resetValue();
        resetOpen();
      }}
      month={month}
      popupId={id}
      open={show}
      onOpenChange={(next) => {
        if (next) move(initial);
        toggle(next);
      }}
      value={selected ? raw : null}
      display={selected?.toLocaleDateString(locale) ?? placeholder}
      clearLabel={clearLabel}
      onClear={() => set(null)}
    >
      {calendar}
    </Picker>
  );
}

export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  { mode = 'date', ...props },
  ref,
) {
  if (mode !== 'date') {
    const { min, max, disabledDate, weekStartsOn: week, locale, labels, ...rest } = props;
    void week;
    void labels;
    const year =
      Number((props.value || props.defaultValue)?.slice(0, 4)) || new Date().getFullYear();
    const first = min
      ? +min.slice(0, 4)
      : Math.max(1, Math.min(year, max ? +max.slice(0, 4) : year) - 100);
    const last = max ? +max.slice(0, 4) : Math.min(9999, Math.max(first, year) + 20);
    const options = [];
    for (let y = first; y <= last; y++) {
      const group = String(y).padStart(4, '0');
      for (let m = 1; m <= (mode === 'month' ? 12 : 1); m++) {
        const v = mode === 'year' ? group : group + '-' + String(m).padStart(2, '0');
        if ((min && v < min.slice(0, v.length)) || (max && v > max.slice(0, v.length))) continue;
        options.push({
          value: v,
          label: v,
          group: mode === 'year' ? undefined : group,
          disabled: disabledDate?.(v),
        });
      }
    }
    return <Select {...rest} lang={locale} searchable ref={ref} options={options} />;
  }
  return <DateView {...props} buttonRef={ref} />;
});
export type CalendarProps = Pick<
  DatePickerProps,
  | 'value'
  | 'defaultValue'
  | 'onValueChange'
  | 'min'
  | 'max'
  | 'disabledDate'
  | 'weekStartsOn'
  | 'labels'
  | 'locale'
  | 'className'
  | 'id'
  | 'aria-label'
>;
export const Calendar = forwardRef<HTMLDivElement, CalendarProps>(function Calendar(
  { className, id, 'aria-label': label, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      aria-label={label ?? '日历'}
      id={id}
      className={['au-calendar', className].filter(Boolean).join(' ')}
    >
      <DateView {...props} inline />
    </div>
  );
});
