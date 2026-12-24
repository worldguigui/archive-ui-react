import { forwardRef, useId } from 'react';
import { cn } from '../../foundations/utilities/cn';
import type { ArchiveStampProps, ArchiveIndexProps } from './contracts';

export const ArchiveStamp = forwardRef<HTMLSpanElement, ArchiveStampProps>(function ArchiveStamp(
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
    if (angle !== rotate) console.warn('ArchiveStamp 旋转角度限定在 ±8°');
    if (label == null || (typeof label === 'string' && !label.trim()))
      console.error('ArchiveStamp 需要可读标签');
  }
  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden={decorative || rest['aria-hidden']}
      className={cn('au-archive-stamp', 'au-archive-stamp--' + variant, className)}
      data-tone={tone}
      data-size={size}
      style={{ ...style, rotate: angle + 'deg' }}
    >
      <span className="au-archive-stamp__label">{label}</span>
      {date != null && <span className="au-archive-stamp__date">{date}</span>}
    </span>
  );
});

export const ArchiveIndex = forwardRef<HTMLElement, ArchiveIndexProps>(function ArchiveIndex(
  { entries, title, variant = 'dotted', size = 'md', headingLevel = 4, className, ...rest },
  ref,
) {
  const id = useId();
  const Title = ('h' + headingLevel) as 'h4';
  if (!entries.length) {
    if (import.meta.env.DEV) console.warn('ArchiveIndex 索引为空');
    return null;
  }
  if (import.meta.env.DEV && title == null && !rest['aria-label'] && !rest['aria-labelledby'])
    console.warn('ArchiveIndex 需要目录名称');
  return (
    <nav
      {...rest}
      ref={ref}
      aria-labelledby={title != null ? id : rest['aria-labelledby']}
      data-size={size}
      className={cn('au-archive-index', 'au-archive-index--' + variant, className)}
    >
      {title != null && (
        <Title id={id} className="au-archive-index__title">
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
              {no != null && <span className="au-archive-index__number">{no}</span>}
              {href ? (
                <a href={href} aria-current={active ? 'page' : undefined}>
                  {label}
                </a>
              ) : (
                <span className="au-archive-index__text">{label}</span>
              )}
              {locator != null && (
                <>
                  <span className="au-archive-index__leader" aria-hidden />
                  <span className="au-archive-index__locator">{locator}</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
});
