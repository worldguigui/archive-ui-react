import {
  forwardRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type SyntheticEvent,
} from 'react';
import type { Size } from '../../../foundations/types';
import { cn } from '../../../foundations/utilities/cn';

export interface AvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  src?: string;
  alt?: string;
  name?: string;
  fallback?: ReactNode;
  size?: Size;
  shape?: 'circle' | 'square';
  onImageError?: (event: SyntheticEvent<HTMLImageElement>) => void;
}

const segmenter =
  typeof Intl.Segmenter === 'function'
    ? /* @__PURE__ */ new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;
function initials(name: string) {
  const words = name.trim().split(/\s+/, 2);
  const letters = words.map((word) => {
    const parts: string[] = [];
    for (const part of segmenter?.segment(word) ?? word) {
      parts.push(typeof part === 'string' ? part : part.segment);
      if (parts.length === 2) break;
    }
    return parts;
  });
  return (letters.length > 1 ? letters.map((word) => word[0]) : letters[0].slice(0, 2))
    .join('')
    .toUpperCase();
}

export const Avatar = /* @__PURE__ */ forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  {
    src,
    name = '',
    alt = name,
    fallback,
    size = 'md',
    shape = 'circle',
    onImageError,
    className,
    ...rest
  },
  ref,
) {
  const [image, setImage] = useState({ src, loaded: false, failed: false });
  if (image.src !== src) setImage({ src, loaded: false, failed: false });
  const loaded = image.loaded;
  const label = rest['aria-label'] ?? alt;
  const decorative = !label && !rest['aria-labelledby'];
  return (
    <span
      {...rest}
      ref={ref}
      className={cn('au-avatar', `au-avatar--${size}`, `au-avatar--${shape}`, className)}
      role={loaded || decorative ? rest.role : 'img'}
      aria-label={loaded ? rest['aria-label'] : label || undefined}
      aria-hidden={rest['aria-hidden'] ?? (decorative || undefined)}
    >
      {!loaded && (
        <span aria-hidden="true" className="au-avatar__fallback">
          {fallback ?? initials(name)}
        </span>
      )}
      {src && !image.failed && (
        <img
          key={src}
          src={src}
          decoding="async"
          alt={alt}
          hidden={!loaded}
          className="au-avatar__image"
          onLoad={() => setImage({ src, loaded: true, failed: false })}
          onError={(event) => {
            setImage({ src, loaded: false, failed: true });
            onImageError?.(event);
          }}
        />
      )}
    </span>
  );
});
