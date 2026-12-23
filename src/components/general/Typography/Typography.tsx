import { createElement, forwardRef, type HTMLAttributes } from 'react';
import type { Align } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

const tags = {
  display: 'h1',
  heading: 'h2',
  title: 'h3',
  body: 'p',
  caption: 'span',
  label: 'span',
  numeric: 'span',
} as const;
export type TypographyVariant = keyof typeof tags;
export type TypographyElement =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'p'
  | 'span'
  | 'div'
  | 'blockquote'
  | 'figcaption'
  | 'time'
  | 'label';

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  as?: TypographyElement;
  dateTime?: string;
  htmlFor?: string;
  tone?: 'primary' | 'secondary' | 'accent' | 'gold';
  align?: Align | 'justify';
  weight?: 'regular' | 'bold';
  italic?: boolean;
  truncate?: boolean | number;
}

export const Typography = /* @__PURE__ */ forwardRef<HTMLElement, TypographyProps>(
  function Typography(
    {
      variant = 'body',
      as = tags[variant],
      tone = 'primary',
      align = 'start',
      weight,
      italic,
      truncate,
      style,
      className,
      ...rest
    },
    ref,
  ) {
    const lines =
      typeof truncate === 'number' && Number.isFinite(truncate) ? Math.floor(truncate) : 0;
    if (import.meta.env.DEV && typeof truncate === 'number' && lines < 1)
      console.warn('Typography 的 truncate 需为正整数');
    return createElement(as, {
      ...rest,
      ref,
      style: lines > 0 ? { WebkitLineClamp: lines, ...style } : style,
      className: cn(
        'au-typography',
        `au-typography--${variant}`,
        `au-typography--${tone}`,
        `au-typography--${align}`,
        weight && `au-typography--${weight}`,
        italic && 'au-typography--italic',
        truncate === true && 'au-typography--truncate',
        lines > 0 && 'au-typography--clamp',
        className,
      ),
    });
  },
);
