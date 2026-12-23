import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { Align, Orientation } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

export interface DividerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  orientation?: Orientation;
  variant?: 'solid' | 'dashed' | 'dotted' | 'etch';
  tone?: 'subtle' | 'metal' | 'accent';
  thickness?: 'hairline' | 'normal' | 'emphasis';
  label?: ReactNode;
  labelPosition?: Align;
  decorative?: boolean;
}

export const Divider = /* @__PURE__ */ forwardRef<HTMLDivElement, DividerProps>(function Divider(
  {
    orientation = 'horizontal',
    variant = 'solid',
    tone = 'subtle',
    thickness = 'hairline',
    label,
    labelPosition = 'center',
    decorative,
    className,
    ...rest
  },
  ref,
) {
  const labeled = label != null && typeof label !== 'boolean' && label !== '';
  const vertical = orientation === 'vertical';
  if (import.meta.env.DEV && vertical && labeled) console.warn('垂直 Divider 会忽略 label');
  const line = <span aria-hidden="true" className="au-divider__line" />;
  return (
    <div
      {...rest}
      ref={ref}
      role={decorative ? undefined : 'separator'}
      aria-hidden={decorative || rest['aria-hidden']}
      aria-orientation={decorative ? undefined : orientation}
      data-orientation={orientation}
      className={cn(
        'au-divider',
        `au-divider--${orientation}`,
        `au-divider--${variant}`,
        `au-divider--${tone}`,
        `au-divider--${thickness}`,
        labeled && !vertical && `au-divider--${labelPosition}`,
        className,
      )}
    >
      {line}
      {labeled && !vertical && (
        <>
          <span className="au-divider__label">{label}</span>
          {line}
        </>
      )}
    </div>
  );
});
