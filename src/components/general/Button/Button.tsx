import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { cn } from '../../../foundations/utilities/cn';
import type { AccentTone, Size } from '../../../foundations/types';
import { Spinner } from '../Spinner';

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'link';
export type ButtonTone = AccentTone | 'danger';
export type ButtonSize = Size;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 视觉强调层级。 */
  variant?: ButtonVariant;
  /** 颜色语义；danger 依赖状态 Token。 */
  tone?: ButtonTone;
  /** 控件高度。 */
  size?: ButtonSize;
  /** 进行中：显示指示器、阻止激活，但保留焦点。 */
  loading?: boolean;
  /** loading 时替换可见文本；未提供时保留原文本。 */
  loadingText?: string;
  /** 前置图标槽，装饰性。 */
  startIcon?: ReactNode;
  /** 后置图标槽，装饰性。 */
  endIcon?: ReactNode;
  /** 占满父容器。 */
  fullWidth?: boolean;
}

/**
 * Button：档案编辑语气的操作按钮。
 * 不负责异步请求；loading 只表达状态并阻止重复激活。
 */
export const Button = /* @__PURE__ */ forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'solid',
    tone = 'neutral',
    size = 'md',
    loading = false,
    loadingText,
    startIcon,
    endIcon,
    fullWidth = false,
    type = 'button',
    disabled = false,
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  const busy = loading && !disabled;

  const handleClick: MouseEventHandler<HTMLButtonElement> = (event) => {
    if (busy) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled}
      data-disabled={disabled || undefined}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
      className={cn(
        'au-button',
        `au-button--${variant}`,
        `au-button--${tone}`,
        `au-button--${size}`,
        fullWidth && 'au-button--full-width',
        busy && 'au-button--loading',
        className,
      )}
      onClick={handleClick}
    >
      {busy && <Spinner size="sm" className="au-button__spinner" aria-hidden="true" />}
      {!busy && startIcon && (
        <span className="au-button__icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      {(children != null || (busy && loadingText !== undefined)) && (
        <span className="au-button__label">
          {busy && loadingText !== undefined ? loadingText : children}
        </span>
      )}
      {!busy && endIcon && (
        <span className="au-button__icon" aria-hidden="true">
          {endIcon}
        </span>
      )}
    </button>
  );
});
