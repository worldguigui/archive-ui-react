import { useMergeRefs } from '@floating-ui/react';
import { useFormReset } from './state';
import { forwardRef, useState, useRef } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue, clamp } from './state';
import type { InputProps, TextareaProps, NumberInputProps } from './types';
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    size = 'md',
    invalid,
    fullWidth,
    prefix,
    suffix,
    className,
    style,
    type = 'text',
    clearable,
    showPassword,
    showCount,
    ...rest
  },
  ref,
) {
  const node = useRef<HTMLInputElement>(null);
  const merged = useMergeRefs([ref, node]);
  const [visible, reveal] = useState(false);
  const [local, setLocal] = useState(rest.defaultValue ?? '');
  const text = rest.value ?? local;
  useFormReset(node, () => {
    setLocal(rest.defaultValue ?? '');
    reveal(false);
  });
  if (import.meta.env.DEV && invalid !== undefined && rest['aria-invalid'] !== undefined)
    console.warn('Input 优先使用 aria-invalid');
  return (
    <div className={cn('au-input', className)} data-size={size} data-wide={fullWidth} style={style}>
      {prefix}
      <input
        className="au-input__control"
        ref={merged}
        type={visible && type === 'password' && showPassword ? 'text' : type}
        aria-invalid={invalid}
        {...rest}
        onChange={(e) => {
          if (clearable || showCount) setLocal(e.target.value);
          rest.onChange?.(e);
        }}
      />
      {showCount && (
        <span className="au-input__count">
          {text.length}
          {rest.maxLength != null && '/' + rest.maxLength}
        </span>
      )}
      {clearable && text && !rest.disabled && !rest.readOnly && (
        <button
          type="button"
          className="au-input__action"
          aria-label="清空输入"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const field = node.current!;
            field.focus();
            Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
              field,
              '',
            );
            field.dispatchEvent(new Event('input', { bubbles: true }));
          }}
        >
          ×
        </button>
      )}
      {showPassword && type === 'password' && (
        <button
          type="button"
          className="au-input__action"
          disabled={rest.disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => reveal(!visible)}
        >
          {visible ? '隐藏密码' : '显示密码'}
        </button>
      )}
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
    name,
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
  const [current, set, reset] = useValue(value, defaultValue, onValueChange);
  const input = useRef<HTMLInputElement>(null);
  const merged = useMergeRefs([input, ref]);
  useFormReset(input, () => {
    reset();
    edit(null);
  });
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
  // 编辑文本可包含负号、未完成的小数或被受控方拒绝的值。表单只读取已接受的数值。
  const committed =
    current == null || !Number.isFinite(current)
      ? null
      : clampOnBlur
        ? bound(current)
        : round(current);
  const submitValue = String(committed ?? '');
  const useMirror = !!name && text !== submitValue;
  function commit() {
    edit(null);
    if (!readOnly && !disabled && committed !== null) set(committed);
  }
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
        ref={merged}
        data-au-field={name}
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
        name={useMirror ? undefined : name}
        value={text}
        onChange={(e) => {
          const s = e.target.value;
          const target = parse(s);
          edit({ text: s, source: current, target });
          if (target !== null || (!s && allowEmpty)) set(target);
        }}
        onBlur={(e) => {
          commit();
          e.currentTarget.value =
            value === undefined && !readOnly ? submitValue : String(current ?? '');
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || readOnly || e.nativeEvent.isComposing) return;
          if (e.key === 'Enter') commit();
          if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
            e.preventDefault();
            adjust((e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1));
          }
        }}
      />
      {useMirror && (
        <input type="hidden" name={name} form={rest.form} disabled={disabled} value={submitValue} />
      )}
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
