import { forwardRef, useState } from 'react';
import { cn } from '../../foundations/utilities/cn';
import type { ImageProps } from './contracts';

export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  {
    src,
    alt,
    ratio,
    fit = 'cover',
    treatment = 'none',
    frame = 'none',
    caption,
    fallback,
    className,
    style,
    id,
    onError,
    ...img
  },
  ref,
) {
  const [failed, setFailed] = useState<string>();
  if (failed !== undefined && failed !== src) setFailed(undefined);
  const root: Record<string, unknown> = {};
  for (const key of Object.keys(img))
    if (key.startsWith('data-')) {
      root[key] = img[key as keyof typeof img];
      Reflect.deleteProperty(img, key);
    }
  const error = !src?.trim() || failed === src;
  const aspectRatio = typeof ratio === 'number' && ratio <= 0 ? undefined : ratio;
  return (
    <figure
      {...root}
      id={id}
      className={cn('au-image', className)}
      style={style}
      data-frame={frame}
    >
      <div
        className="au-image__surface"
        style={{ aspectRatio }}
        data-treatment={error ? 'none' : treatment}
      >
        {error ? (
          (fallback ?? <span>{alt}</span>)
        ) : (
          <>
            <img
              key={src}
              {...img}
              ref={ref}
              src={src}
              alt={alt}
              style={{ objectFit: fit, height: aspectRatio ? '100%' : undefined }}
              onError={(event) => {
                setFailed(src);
                onError?.(event);
              }}
            />
            {treatment !== 'none' && <span className="au-image__grain" aria-hidden />}
          </>
        )}
      </div>
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  );
});
