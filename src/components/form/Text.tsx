import { forwardRef, useState } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue, clamp } from './state';
import type { InputProps, TextareaProps, NumberInputProps } from './types';
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { size = 'md', invalid, fullWidth, prefix, suffix, className, style, type = 'text', ...rest },
  ref,
) {
  if (import.meta.env.DEV && invalid !== undefined && rest['aria-invalid'] !== undefined)
    console.warn('Input 优先使用 aria-invalid');
  return (
    <div className={cn('au-input', className)} data-size={size} data-wide={fullWidth} style={style}>
      {prefix}
      <input className="au-input__control" ref={ref} type={type} aria-invalid={invalid} {...rest} />
      {suffix}
    </div>
  );
});
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { size = 'md', invalid, fullWidth, resize = 'vertical', rows = 3, className, style, ...rest },
  ref,
) {
  return (
    <textarea
      className={cn('au-textarea', className)}
      ref={ref}
      data-size={size}
      data-wide={fullWidth}
      rows={rows}
      style={{ resize, ...style }}
      aria-invalid={invalid}
      {...rest}
    />
  );
});
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    size = 'md',
    invalid,
    fullWidth,
    prefix,
    suffix,
    className,
    style,
    value,
    defaultValue = null,
    onValueChange,
    min,
    max,
    step = 1,
    precision,
    allowEmpty = true,
    clampOnBlur = true,
    stepper = true,
    incrementLabel = '增加',
    decrementLabel = '减少',
    onBlur,
    onKeyDown,
    disabled,
    readOnly,
    ...rest
  },
  ref,
) {
  if (min != null && max != null && min > max) {
    if (import.meta.env.DEV) console.warn('NumberInput min 不能大于 max');
    max = min;
  }
  const [current, set] = useValue(value, defaultValue, onValueChange);
  const [draft, edit] = useState<{
    text: string;
    source: number | null;
    target: number | null;
  } | null>(null);
  const text =
    draft && (draft.source === current || draft.target === current)
      ? draft.text
      : String(current ?? '');
  const round = (v: number) =>
    precision == null ? Number(v.toPrecision(15)) : Number(v.toFixed(clamp(precision, 0, 15)));
  const bound = (v: number) => clamp(round(v), min ?? -Infinity, max ?? Infinity);
  const parse = (s: string) =>
    /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s) && Number.isFinite(Number(s)) ? round(Number(s)) : null;
  function adjust(direction: number) {
    if (readOnly || disabled || step <= 0) return;
    const n = bound((current ?? 0) + step * direction);
    if (Number.isFinite(n)) {
      edit(null);
      set(n);
    }
  }
  return (
    <div
      className={cn('au-number-input', className)}
      data-size={size}
      data-wide={fullWidth}
      style={style}
    >
      {prefix}
      <input
        ref={ref}
        className="au-number-input__control"
        role="spinbutton"
        inputMode="decimal"
        aria-invalid={invalid}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current ?? undefined}
        disabled={disabled}
        readOnly={readOnly}
        {...rest}
        value={text}
        onChange={(e) => {
          const s = e.target.value;
          const target = parse(s);
          edit({ text: s, source: current, target });
          if (target !== null || (!s && allowEmpty)) set(target);
        }}
        onBlur={(e) => {
          const n = parse(text);
          const next = n === null ? current : clampOnBlur ? bound(n) : n;
          edit(null);
          if (n !== null) set(next);
          e.currentTarget.value = String((value === undefined ? next : current) ?? '');
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!e.defaultPrevented && !readOnly && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            adjust((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
          }
        }}
      />
      {suffix}
      {stepper &&
        [-1, 1].map((d) => (
          <button
            type="button"
            className="au-number-input__step"
            key={d}
            disabled={
              disabled ||
              readOnly ||
              step <= 0 ||
              (current !== null &&
                (d < 0 ? current <= (min ?? -Infinity) : current >= (max ?? Infinity)))
            }
            aria-label={d < 0 ? decrementLabel : incrementLabel}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => adjust(d)}
          >
            {d < 0 ? '−' : '+'}
          </button>
        ))}
    </div>
  );
});
