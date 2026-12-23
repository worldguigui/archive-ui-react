import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { CloseIcon } from '../../../foundations/icons/CloseIcon';
import type { AccentTone } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

export interface TagProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'outline' | 'solid' | 'ghost' | 'archive';
  tone?: AccentTone;
  size?: 'sm' | 'md';
  icon?: ReactNode;
  onRemove?: MouseEventHandler<HTMLButtonElement>;
  removeLabel?: string;
  disabled?: boolean;
}

export const Tag = /* @__PURE__ */ forwardRef<HTMLSpanElement, TagProps>(function Tag(
  {
    variant = 'outline',
    tone = 'neutral',
    size = 'md',
    icon,
    onRemove,
    removeLabel,
    disabled,
    children,
    className,
    ...rest
  },
  ref,
) {
  const text = typeof children === 'string' || typeof children === 'number';
  if (import.meta.env.DEV) {
    if (disabled && !onRemove) console.warn('Tag 仅能禁用移除按钮');
    if (onRemove && !text && !removeLabel) console.warn('非文本 Tag 需提供 removeLabel');
  }
  return (
    <span
      {...rest}
      ref={ref}
      className={cn(
        'au-tag',
        `au-tag--${variant}`,
        `au-tag--${size}`,
        `au-tag--${tone}`,
        className,
      )}
    >
      {icon != null && (
        <span className="au-tag__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="au-tag__label">{children}</span>
      {onRemove && (
        <button
          className="au-tag__remove"
          type="button"
          disabled={disabled}
          aria-label={removeLabel ?? (text ? `移除：${children}` : '移除')}
          onClick={onRemove}
        >
          <CloseIcon />
        </button>
      )}
    </span>
  );
});
