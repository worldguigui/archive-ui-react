import { forwardRef, useRef } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { useValue, clamp } from './state';
import type { SliderProps } from './types';
export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    marks = [],
    name,
    disabled,
    invalid,
    showValue,
    size = 'md',
    formatValue = String,
    onValueChange,
    onValueCommit,
    className,
    onKeyDown,
    onKeyUp,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onBlur,
    ...rest
  },
  ref,
) {
  if (!(step > 0) || !Number.isFinite(step)) {
    if (import.meta.env.DEV) console.warn('Slider step 应为有限正数');
    step = 1;
  }
  if (import.meta.env.DEV && !(max > min)) console.warn('Slider max 应大于 min');
  if (!(max > min)) max = min + step;
  const [current, set] = useValue(value, defaultValue ?? min, onValueChange);
  const track = useRef<HTMLDivElement>(null);
  const pending = useRef<number | null>(null);
  const pointer = useRef<number | null>(null);
  const snap = (v: number) =>
    v >= max
      ? max
      : clamp(Number((min + Math.round((v - min) / step) * step).toPrecision(14)), min, max);
  const now = snap(current);
  function change(raw: number) {
    const next = snap(raw);
    if (next !== (pending.current ?? now)) {
      pending.current = next;
      set(next);
    }
  }
  function position(x: number) {
    const rect = track.current!.getBoundingClientRect();
    if (rect.width) change(min + ((max - min) * (x - rect.left)) / rect.width);
  }
  function commit() {
    const next = pending.current;
    pending.current = null;
    pointer.current = null;
    if (!disabled && next !== null) onValueCommit?.(next);
  }
  const percent = (n: number) => (100 * (n - min)) / (max - min) + '%';
  const moves: Record<string, number> = {
    ArrowUp: step,
    ArrowRight: step,
    ArrowDown: -step,
    ArrowLeft: -step,
    PageUp: 10 * step,
    PageDown: -10 * step,
  };
  return (
    <div
      tabIndex={disabled ? -1 : 0}
      {...rest}
      className={cn('au-slider', className)}
      ref={ref}
      role="slider"
      data-size={size}
      aria-valuenow={now}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={formatValue(now)}
      aria-invalid={rest['aria-invalid'] ?? invalid}
      aria-disabled={disabled}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (disabled || e.defaultPrevented) return;
        const n =
          e.key === 'Home'
            ? min
            : e.key === 'End'
              ? max
              : e.key in moves
                ? now + moves[e.key]
                : null;
        if (n !== null) {
          e.preventDefault();
          change(n);
        }
      }}
      onKeyUp={(e) => {
        onKeyUp?.(e);
        if (e.key in moves || e.key === 'Home' || e.key === 'End') commit();
      }}
      onBlur={(e) => {
        commit();
        onBlur?.(e);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (disabled || e.defaultPrevented || e.button !== 0) return;
        e.currentTarget.focus();
        pointer.current = e.pointerId;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        position(e.clientX);
      }}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!disabled && pointer.current === e.pointerId) position(e.clientX);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        if (pointer.current === e.pointerId) commit();
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        pointer.current = null;
        pending.current = null;
      }}
    >
      <div className="au-slider__track" aria-hidden ref={track}>
        <span className="au-slider__fill" style={{ width: percent(now) }} />
        {marks
          .filter(
            (m, i) =>
              m.value >= min &&
              m.value <= max &&
              marks.findIndex((mark) => mark.value === m.value) === i,
          )
          .map((m) => (
            <span className="au-slider__mark" style={{ left: percent(m.value) }} key={m.value}>
              {m.label}
            </span>
          ))}
      </div>
      {showValue && (
        <span className="au-slider__value" aria-hidden>
          {formatValue(now)}
        </span>
      )}
      {name && <input type="hidden" name={name} disabled={disabled} value={now} />}
    </div>
  );
});
