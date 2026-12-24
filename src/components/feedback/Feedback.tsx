import { forwardRef, useId } from 'react';
import { IconButton } from '../general';
import { cn } from '../../foundations/utilities/cn';
import type { ProgressProps, AlertProps } from './contracts';
export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'neutral',
    title,
    children,
    icon,
    action,
    dismissible,
    onDismiss,
    dismissLabel = '关闭',
    role = 'status',
    className,
    ...rest
  },
  ref,
) {
  return (
    <div {...rest} ref={ref} className={cn('au-alert', className)} data-tone={tone} role={role}>
      {icon != null && <span aria-hidden>{icon}</span>}
      <div className="au-alert__message">
        {title != null && <strong>{title}</strong>}
        {children}
      </div>
      {action}
      {dismissible && (
        <IconButton size="sm" aria-label={dismissLabel} onClick={onDismiss}>
          ×
        </IconButton>
      )}
    </div>
  );
});
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value = 0,
    max = 100,
    indeterminate = false,
    variant = 'bar',
    tone = 'neutral',
    size = 'md',
    label,
    showValue,
    formatValue,
    className,
    ...rest
  },
  ref,
) {
  const id = useId();
  const limit = Number.isFinite(max) && max > 0 ? max : 100;
  const v = Math.min(limit, Math.max(0, Number.isFinite(value) ? value : 0));
  const ratio = v / limit;
  const text = indeterminate
    ? undefined
    : (formatValue?.(v, limit) ?? Math.round(ratio * 100) + '%');
  return (
    <div
      ref={ref}
      aria-labelledby={label != null ? id : undefined}
      {...rest}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={indeterminate ? undefined : v}
      aria-valuetext={text}
      className={cn('au-progress', className)}
      data-size={size}
      data-tone={tone}
      data-busy={indeterminate}
    >
      {label != null && <span id={id}>{label}</span>}
      {variant === 'ring' ? (
        <svg aria-hidden viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" />
          <circle
            cx="20"
            cy="20"
            r="17"
            pathLength="100"
            strokeDasharray={(indeterminate ? 25 : ratio * 100) + ' 100'}
          />
        </svg>
      ) : (
        <div className="au-progress__rail">
          <div style={{ width: indeterminate ? '35%' : ratio * 100 + '%' }} />
        </div>
      )}
      {showValue && text && <span>{text}</span>}
    </div>
  );
});
