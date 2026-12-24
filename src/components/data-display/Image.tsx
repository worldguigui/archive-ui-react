import { forwardRef, useState } from 'react';
import { cn } from '../../foundations/utilities/cn';
import type { ImageProps } from './contracts';

// 封面和独立图片共用同一个成像层。图注、题头与印章留在处理层外。
export const ImageSurface = forwardRef<HTMLImageElement, ImageProps>(function ImageSurface(
  { src, alt, ratio, fit = 'cover', treatment = 'none', fallback, onError, ...img },
  ref,
) {
  const [error, setFailed] = useState(!src?.trim());
  const aspectRatio = typeof ratio === 'number' && ratio <= 0 ? undefined : ratio;
  return (
    <div
      className="au-image__surface"
      data-error={error || undefined}
      style={{ aspectRatio }}
      data-treatment={error ? 'none' : treatment}
    >
      {error ? (
        (fallback ?? <span>{alt}</span>)
      ) : (
        <>
          <img
            {...img}
            ref={ref}
            src={src}
            alt={alt}
            style={{ objectFit: fit, height: aspectRatio ? '100%' : undefined }}
            onError={(event) => {
              setFailed(true);
              onError?.(event);
            }}
          />
          {treatment !== 'none' && <span className="au-image__grain" aria-hidden />}
        </>
      )}
    </div>
  );
});

export const Image = forwardRef<HTMLImageElement, ImageProps>(function Image(
  { id, className, style, frame = 'none', caption, ...img },
  ref,
) {
  const root: Record<string, unknown> = {};
  for (const key of Object.keys(img))
    if (key.startsWith('data-')) {
      root[key] = img[key as keyof typeof img];
      Reflect.deleteProperty(img, key);
    }
  return (
    <figure
      {...root}
      id={id}
      className={cn('au-image', className)}
      style={style}
      data-frame={frame}
    >
      <ImageSurface key={img.src} {...img} ref={ref} />
      {caption != null && <figcaption>{caption}</figcaption>}
    </figure>
  );
});
