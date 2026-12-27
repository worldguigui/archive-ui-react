import { forwardRef, type HTMLAttributes, type CSSProperties } from 'react';
import { ImageSurface } from './Image';
import type { ImageProps } from './contracts';
import { cn } from '../../foundations/utilities/cn';

export interface ImageBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  src: string;
  focalPoint?: ImageProps['focalPoint'];
  contentPadding?: CSSProperties['padding'];
  overlay?: 'left' | 'right' | 'bottom' | 'none';
  minHeight?: CSSProperties['minHeight'];
  treatment?: ImageProps['treatment'];
  crossOrigin?: ImageProps['crossOrigin'];
  loading?: ImageProps['loading'];
  onTreatmentError?: ImageProps['onTreatmentError'];
  onImageError?: ImageProps['onError'];
}
export const ImageBackground = forwardRef<HTMLDivElement, ImageBackgroundProps>(
  function ImageBackground(
    {
      src,
      overlay = 'left',
      minHeight,
      focalPoint,
      contentPadding,
      treatment,
      crossOrigin,
      loading,
      onTreatmentError,
      onImageError,
      className,
      style,
      children,
      ...rest
    },
    ref,
  ) {
    return (
      <div
        {...rest}
        ref={ref}
        className={cn('au-image-background', className)}
        data-overlay={overlay}
        style={{ minHeight, ...style }}
      >
        {src && (
          <div aria-hidden className="au-image-background__art">
            <ImageSurface
              key={src}
              src={src}
              alt=""
              fit="cover"
              focalPoint={focalPoint}
              treatment={treatment}
              crossOrigin={crossOrigin}
              loading={loading}
              onTreatmentError={onTreatmentError}
              onError={onImageError}
            />
          </div>
        )}
        <div className="au-image-background__content" style={{ padding: contentPadding }}>
          {children}
        </div>
      </div>
    );
  },
);
