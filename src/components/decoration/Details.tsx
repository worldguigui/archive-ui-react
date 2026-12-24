import { forwardRef, useId } from 'react';
import { cn } from '../../foundations/utilities/cn';
import type { StampProps, TableOfContentsProps } from './contracts';

export const Stamp = forwardRef<HTMLSpanElement, StampProps>(function Stamp(
  {
    label,
    date,
    tone = 'accent',
    variant = 'ring',
    size = 'md',
    rotate = 0,
    decorative,
    className,
    style,
    ...rest
  },
  ref,
) {
  const angle = Number.isFinite(rotate) ? Math.min(8, Math.max(-8, rotate)) : 0;
  if (import.meta.env.DEV) {
    if (angle !== rotate) console.warn('Stamp 旋转角度限定在 ±8°');
    if (label == null || (typeof label === 'string' && !label.trim()))
      console.error('Stamp 需要可读标签');
  }
  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden={decorative || rest['aria-hidden']}
      className={cn('au-stamp', 'au-stamp--' + variant, className)}
      data-tone={tone}
      data-size={size}
      style={{ ...style, rotate: angle + 'deg' }}
    >
      <span className="au-stamp__label">{label}</span>
      {date != null && <span className="au-stamp__date">{date}</span>}
    </span>
  );
});

export const TableOfContents = forwardRef<HTMLElement, TableOfContentsProps>(
  function TableOfContents(
    { entries, title, variant = 'dotted', size = 'md', headingLevel = 4, className, ...rest },
    ref,
  ) {
    const id = useId();
    const Title = ('h' + headingLevel) as 'h4';
    if (!entries.length) {
      if (import.meta.env.DEV) console.warn('TableOfContents 索引为空');
      return null;
    }
    if (import.meta.env.DEV && title == null && !rest['aria-label'] && !rest['aria-labelledby'])
      console.warn('TableOfContents 需要目录名称');
    return (
      <nav
        {...rest}
        ref={ref}
        aria-labelledby={title != null ? id : rest['aria-labelledby']}
        data-size={size}
        className={cn('au-table-of-contents', 'au-table-of-contents--' + variant, className)}
      >
        {title != null && (
          <Title id={id} className="au-table-of-contents__title">
            {title}
          </Title>
        )}
        <ol>
          {entries.map(({ id, label, number, locator, level = 0, href, active }, i) => {
            const no =
              number ?? (variant === 'numbered' ? String(i + 1).padStart(2, '0') : undefined);
            return (
              <li
                key={id}
                data-active={active}
                style={{
                  paddingInlineStart:
                    'min(30%, calc(' + Math.max(0, Math.floor(level)) + ' * var(--au-space-md)))',
                }}
              >
                {no != null && <span className="au-table-of-contents__number">{no}</span>}
                {href ? (
                  <a href={href} aria-current={active ? 'page' : undefined}>
                    {label}
                  </a>
                ) : (
                  <span className="au-table-of-contents__text">{label}</span>
                )}
                {locator != null && (
                  <>
                    <span className="au-table-of-contents__leader" aria-hidden />
                    <span className="au-table-of-contents__locator">{locator}</span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);
