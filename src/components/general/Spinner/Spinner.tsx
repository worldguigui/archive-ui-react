import { forwardRef, type HTMLAttributes } from 'react';
import type { Size } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

export interface SpinnerProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  size?: Size;
  tone?: 'current' | 'muted' | 'accent' | 'gold';
  label?: string;
}

export const Spinner = /* @__PURE__ */ forwardRef<HTMLSpanElement, SpinnerProps>(function Spinner(
  { size = 'md', tone = 'current', label, className, ...rest },
  ref,
) {
  const hidden = rest['aria-hidden'] === true || rest['aria-hidden'] === 'true';
  if (import.meta.env.DEV && hidden && label) console.warn('隐藏的 Spinner 会忽略 label');
  const text = label ?? rest['aria-label'] ?? '加载中';
  return (
    <span
      {...rest}
      ref={ref}
      className={cn('au-spinner', `au-spinner--${size}`, `au-spinner--${tone}`, className)}
      role={hidden ? undefined : 'status'}
      aria-live={hidden ? undefined : 'polite'}
      aria-label={hidden ? undefined : text}
    >
      {!hidden && <span className="au-spinner__label">{text}</span>}
    </span>
  );
});
