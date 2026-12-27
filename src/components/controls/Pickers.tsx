import { forwardRef, useRef, type InputHTMLAttributes, type ForwardedRef } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { Popover } from '../feedback';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { DatePicker, type DatePickerProps } from '../form';
type Native = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'children'>;
export interface TimePickerProps extends Native {
  panel?: boolean;
}
export interface ColorPickerProps extends Native {
  panel?: boolean;
  swatches?: readonly string[];
}
function Field({
  kind,
  inputRef,
  panel,
  swatches,
  className,
  ...props
}: ColorPickerProps & { kind: 'color' | 'time'; inputRef: ForwardedRef<HTMLInputElement> }) {
  const input = useRef<HTMLInputElement>(null);
  const ref = useMergeRefs([inputRef, input]);
  const field = (
    <input {...props} ref={ref} type={kind} className={cn('au-' + kind + '-picker', className)} />
  );
  if (!panel) return field;
  function write(value: string) {
    const node = input.current!;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    const previous = node.value;
    setter?.call(node, value);
    if (!node.validity.valid) {
      setter?.call(node, previous);
      return;
    }
    node.dispatchEvent(new Event('input', { bubbles: true }));
    node.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const title = kind === 'time' ? '调整时间' : '调整颜色';
  return (
    <div className="au-input-group">
      {field}
      <Popover
        aria-label={title}
        trigger={
          <button type="button" aria-label={title} disabled={props.disabled || props.readOnly}>
            ···
          </button>
        }
      >
        <Channels kind={kind} read={() => input.current?.value} write={write} swatches={swatches} />
      </Popover>
    </div>
  );
}
function Channels({
  kind,
  read,
  write,
  swatches,
}: {
  kind: 'time' | 'color';
  read: () => string | undefined;
  write: (v: string) => void;
  swatches?: readonly string[];
}) {
  const color = kind === 'color';
  const [current, set] = useValue<string>(undefined, read() || (color ? '#000000' : '00:00'));
  const parts = color
    ? [1, 3, 5].map((i) => parseInt(current.slice(i, i + 2), 16))
    : current.split(':').map(Number);
  function apply(next: string) {
    write(next);
    set(read() || current);
  }
  return (
    <div className="au-channels">
      {color && <div style={{ backgroundColor: current }} className="au-channels__sample" />}
      {(color ? ['红', '绿', '蓝'] : ['时', '分']).map((label, i) => (
        <label key={label}>
          {label}
          <input
            type="range"
            aria-label={label}
            min={0}
            max={color ? 255 : i ? 59 : 23}
            value={parts[i]}
            onChange={(e) => {
              parts[i] = +e.currentTarget.value;
              apply(
                (color ? '#' : '') +
                  parts
                    .map((n) => n.toString(color ? 16 : 10).padStart(2, '0'))
                    .join(color ? '' : ':'),
              );
            }}
          />
          <output>{String(parts[i]).padStart(2, '0')}</output>
        </label>
      ))}
      {color && (
        <div>
          {swatches?.map((s) => (
            <button
              type="button"
              key={s}
              aria-label={s}
              style={{ backgroundColor: s }}
              onClick={() => apply(s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>((props, ref) => (
  <Field {...props} kind="time" inputRef={ref} />
));
export const ColorPicker = forwardRef<HTMLInputElement, ColorPickerProps>((props, ref) => (
  <Field {...props} kind="color" inputRef={ref} />
));
type Pair = [string | null, string | null];
export interface DateRangePickerProps extends Pick<
  DatePickerProps,
  'min' | 'max' | 'disabled' | 'disabledDate' | 'clearable' | 'locale' | 'className' | 'id'
> {
  value?: Pair;
  defaultValue?: Pair;
  onValueChange?: (value: Pair) => void;
  name?: string;
}
export function DateRangePicker({
  value,
  defaultValue = [null, null],
  onValueChange,
  name,
  id,
  className,
  ...props
}: DateRangePickerProps) {
  const [[a, b], set] = useValue(value, defaultValue, onValueChange);
  return (
    <div
      className={cn('au-date-range-picker', className)}
      id={id}
      role="group"
      aria-label="日期范围"
    >
      <DatePicker
        {...props}
        name={name}
        aria-label="开始日期"
        placeholder="开始日期"
        value={a}
        max={b ?? props.max}
        onValueChange={(v) => set([v, b])}
      />
      <span>至</span>
      <DatePicker
        {...props}
        name={name}
        aria-label="结束日期"
        placeholder="结束日期"
        value={b}
        min={a ?? props.min}
        onValueChange={(v) => set([a, v])}
      />
    </div>
  );
}
export interface DateTimePickerProps extends Omit<
  DateRangePickerProps,
  'value' | 'defaultValue' | 'onValueChange'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export function DateTimePicker({
  value,
  defaultValue = '',
  onValueChange,
  name,
  id,
  className,
  ...props
}: DateTimePickerProps) {
  const [current, set] = useValue(value, defaultValue, onValueChange);
  const [date, time = '00:00'] = current.split('T');
  return (
    <div
      role="group"
      aria-label="日期时间"
      id={id}
      className={cn('au-date-time-picker', className)}
    >
      <DatePicker
        {...props}
        aria-label="日期"
        value={date || null}
        onValueChange={(v) => set(v ? v + 'T' + time : '')}
      />
      <TimePicker
        panel
        aria-label="时间"
        disabled={!date || props.disabled}
        value={time}
        onChange={(e) => set(date + 'T' + (e.currentTarget.value || '00:00'))}
      />
      {name && <input type="hidden" name={name} disabled={props.disabled} value={current} />}
    </div>
  );
}
