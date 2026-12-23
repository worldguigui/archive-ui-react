import { forwardRef, type HTMLAttributes } from 'react';
import type { FeedbackTone } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  count?: number;
  max?: number;
  showZero?: boolean;
  dot?: boolean;
  tone?: FeedbackTone;
  size?: 'sm' | 'md';
  label?: string;
}

export const Badge = /* @__PURE__ */ forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  {
    count,
    max = 99,
    showZero,
    dot,
    tone = 'neutral',
    size = 'md',
    label,
    children,
    className,
    ...rest
  },
  ref,
) {
  const attached = children != null && typeof children !== 'boolean';
  const value = Math.max(0, Math.floor(count ?? 0));
  const limit = Number.isFinite(max) ? Math.max(0, Math.floor(max)) : 99;
  const visible = dot || (Number.isFinite(count) && (value > 0 || showZero));
  if (import.meta.env.DEV) {
    if (dot && !label?.trim()) console.warn('圆点 Badge 需要 label');
    if (dot && count !== undefined) console.warn('圆点 Badge 会忽略 count');
    if (!dot && count !== undefined && (!Number.isFinite(count) || count < 0))
      console.warn('Badge 的 count 应为非负有限数字');
  }
  if (!visible && !attached) return null;
  const description = dot ? label?.trim() : label ? `${label} ${value}` : undefined;
  const mark = visible ? (
    <span
      className="au-badge__mark"
      role={description ? 'img' : undefined}
      aria-label={description || undefined}
      aria-hidden={(dot && !description) || undefined}
    >
      {dot ? null : value > limit || limit === 0 ? `${limit}+` : value}
    </span>
  ) : null;
  return (
    <span
      {...rest}
      ref={ref}
      className={cn(
        'au-badge',
        `au-badge--${size}`,
        `au-badge--${tone}`,
        dot && 'au-badge--dot',
        attached && 'au-badge--attached',
        className,
      )}
    >
      {children}
      {mark}
    </span>
  );
});
