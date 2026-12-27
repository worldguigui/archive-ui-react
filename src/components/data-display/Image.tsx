import { useMergeRefs } from '@floating-ui/react';
import { RecipeCanvas } from './RecipeCanvas';
import { forwardRef, useRef, useState } from 'react';
import { cn } from '../../foundations/utilities/cn';
import type { ImageProps } from './contracts';

// 封面和独立图片共用同一个成像层。图注、题头与印章留在处理层外。
export const ImageSurface = forwardRef<HTMLImageElement, ImageProps>(function ImageSurface(
  {
    src,
    alt,
    ratio,
    fit = 'cover',
    treatment = 'none',
    fallback,
    focalPoint,
    loadingPlaceholder,
    onLoad,
    onError,
    onTreatmentError,
    ...img
  },
  ref,
) {
  const [loaded, ready] = useState(false);
  const point = (v = 50) => (Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : 50);
  const x = point(focalPoint?.[0]),
    y = point(focalPoint?.[1]);
  const [error, setFailed] = useState(!src?.trim());
  const node = useRef<HTMLImageElement>(null);
  const merged = useMergeRefs([node, ref]);
  const custom = typeof treatment !== 'string';
  const aspectRatio = typeof ratio === 'number' && ratio <= 0 ? undefined : ratio;
  return (
    <div
      className="au-image__surface"
      data-error={error || undefined}
      style={{ aspectRatio }}
      data-treatment={error ? 'none' : custom ? 'recipe' : treatment}
    >
      {error ? (
        (fallback ?? <span>{alt}</span>)
      ) : (
        <>
          <img
            {...img}
            ref={merged}
            src={src}
            alt={alt}
            onLoad={(e) => {
              ready(true);
              onLoad?.(e);
            }}
            style={{
              objectPosition: focalPoint ? x + '% ' + y + '%' : undefined,
              objectFit: fit,
              height: aspectRatio ? '100%' : undefined,
            }}
            onError={(event) => {
              setFailed(true);
              onError?.(event);
            }}
          />
          {!loaded && loadingPlaceholder != null && (
            <div className="au-image__placeholder">{loadingPlaceholder}</div>
          )}
          {treatment !== 'none' && (
            <RecipeCanvas
              x={x}
              y={y}
              image={node}
              fit={fit}
              recipe={treatment}
              onError={onTreatmentError}
            />
          )}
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
