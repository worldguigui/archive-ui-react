import { forwardRef } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { ImageSurface } from '../data-display/Image';
import type { FilmFrameProps, ArchiveCoverProps } from './contracts';

export const FilmFrame = forwardRef<HTMLDivElement, FilmFrameProps>(function FilmFrame(
  { size = 'md', frameNo, inset = true, children, className, ...rest },
  ref,
) {
  const count = { xs: 0, sm: 6, md: 9, lg: 12 }[size];
  const rail =
    count > 0 ? (
      <span className="au-film-frame__rail" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} />
        ))}
      </span>
    ) : null;
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-film-frame', className)}
      data-size={size}
      data-inset={inset}
    >
      {rail}
      <div className="au-film-frame__content">{children}</div>
      {rail}
      {frameNo && (
        <span className="au-film-frame__number" aria-hidden>
          {frameNo}
        </span>
      )}
    </div>
  );
});

function coverRatio(value: number | string) {
  const parts = String(value).split('/').map(Number);
  if (parts.length <= 2 && parts.every((n) => Number.isFinite(n) && n > 0))
    return parts[0] / (parts[1] ?? 1);
  if (import.meta.env.DEV) console.warn('ArchiveCover 宽高比无效，回退到 4/3');
  return 4 / 3;
}

export const ArchiveCover = forwardRef<HTMLElement, ArchiveCoverProps>(function ArchiveCover(
  {
    src,
    alt,
    title,
    subtitle,
    caption,
    label,
    stamp,
    treatment = 'none',
    overlay = 'gradient',
    frame = 'none',
    ratio = '4/3',
    fit = 'cover',
    loading = 'lazy',
    fallback,
    onLoad,
    onError,
    headingLevel = 3,
    className,
    ...rest
  },
  ref,
) {
  const Heading = ('h' + headingLevel) as 'h3';
  const heading = title != null || subtitle != null;
  const surface = (
    <div className="au-archive-cover__surface" data-overlay={overlay}>
      <ImageSurface
        key={src}
        {...{ src, alt, treatment, fit, loading, onLoad, onError }}
        ratio={coverRatio(ratio)}
        fallback={fallback ?? (alt || '封面暂不可用')}
      />
      {(heading || label != null || stamp != null) && (
        <div className="au-archive-cover__copy">
          {(label != null || stamp != null) && (
            <div className="au-archive-cover__marks">
              {label != null && <span>{label}</span>}
              {stamp}
            </div>
          )}
          {heading && (
            <div className="au-archive-cover__heading">
              {title != null && <Heading>{title}</Heading>}
              {subtitle != null && <div>{subtitle}</div>}
            </div>
          )}
        </div>
      )}
    </div>
  );
  return (
    <figure {...rest} ref={ref} className={cn('au-archive-cover', className)}>
      {frame === 'film' ? <FilmFrame>{surface}</FilmFrame> : surface}
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  );
});
