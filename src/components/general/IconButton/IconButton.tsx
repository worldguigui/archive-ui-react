import { forwardRef, type ReactNode } from 'react';
import { cn } from '../../../foundations/utilities/cn';
import { Button, type ButtonProps, type ButtonVariant } from '../Button';

export interface IconButtonProps extends Omit<
  ButtonProps,
  'loadingText' | 'startIcon' | 'endIcon' | 'fullWidth' | 'variant'
> {
  'aria-label': string;
  children: ReactNode;
  variant?: Exclude<ButtonVariant, 'link'>;
  shape?: 'square' | 'circle';
}

export const IconButton = /* @__PURE__ */ forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    {
      shape = 'square',
      variant = 'ghost',
      size = 'md',
      children,
      className,
      loading,
      disabled,
      ...rest
    },
    ref,
  ) {
    return (
      <Button
        {...rest}
        ref={ref}
        size={size}
        variant={variant}
        loading={loading}
        disabled={disabled}
        className={cn(
          'au-icon-button',
          `au-icon-button--${shape}`,
          `au-icon-button--${size}`,
          `au-icon-button--${variant}`,
          className,
        )}
      >
        {loading && !disabled ? null : (
          <span className="au-icon-button__icon" aria-hidden="true">
            {children}
          </span>
        )}
      </Button>
    );
  },
);
