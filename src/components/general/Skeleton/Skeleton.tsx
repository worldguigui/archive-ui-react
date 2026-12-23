import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '../../../foundations/utilities/cn';

export interface SkeletonProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  variant?: 'text' | 'rect' | 'circle';
  width?: string | number;
  height?: string | number;
  lines?: number;
  animation?: 'pulse' | 'none';
}

export const Skeleton = /* @__PURE__ */ forwardRef<HTMLDivElement, SkeletonProps>(function Skeleton(
  { variant = 'text', width, height, lines = 1, animation = 'pulse', className, style, ...rest },
  ref,
) {
  const text = variant === 'text';
  const circle = variant === 'circle';
  if (text && (!Number.isFinite(lines) || lines < 1)) {
    if (import.meta.env.DEV) console.warn('Skeleton 的 lines 需为正整数');
    return null;
  }
  return (
    <div
      aria-hidden="true"
      {...rest}
      ref={ref}
      style={{
        width: circle ? (width ?? height) : width,
        height: variant === 'rect' ? height : undefined,
        ...style,
      }}
      className={cn(
        'au-skeleton',
        `au-skeleton--${variant}`,
        `au-skeleton--${animation}`,
        className,
      )}
    >
      {text &&
        Array.from({ length: Math.floor(lines) }, (_, i) => (
          <span key={i} className="au-skeleton__line" style={{ height }} />
        ))}
    </div>
  );
});
