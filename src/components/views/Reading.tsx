import { ScopedPortal } from '../../foundations/FontScope';
import { useState, useEffect, useId, type HTMLAttributes, type ReactNode } from 'react';
import {
  autoUpdate,
  flip,
  shift,
  offset,
  useFloating,
  useDismiss,
  useInteractions,
  FloatingFocusManager,
} from '@floating-ui/react';
import { Dialog } from '../feedback';
import { Button } from '../general';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { ImageSurface } from '../data-display/Image';
import type { ImageProps } from '../data-display/contracts';
export interface ImagePreviewProps {
  loop?: boolean;
  actions?: (index: number) => ReactNode;
  images: readonly Pick<
    ImageProps,
    | 'src'
    | 'alt'
    | 'treatment'
    | 'fallback'
    | 'loadingPlaceholder'
    | 'crossOrigin'
    | 'onTreatmentError'
  >[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
}
export function ImagePreview({
  images,
  loop = true,
  actions,
  open,
  onOpenChange,
  index,
  defaultIndex = 0,
  onIndexChange,
}: ImagePreviewProps) {
  const [current, set] = useValue(index, defaultIndex, onIndexChange);
  const [scale, zoom] = useState(1);
  const [angle, rotate] = useState(0);
  const selected = Math.max(0, Math.min(images.length - 1, current));
  useEffect(() => {
    zoom(1);
    rotate(0);
  }, [selected, open]);
  if (!images.length) return null;
  function step(by: number) {
    if (!loop && (selected + by < 0 || selected + by >= images.length)) return;
    set((selected + by + images.length) % images.length);
  }
  return (
    <Dialog
      size="lg"
      open={open}
      onOpenChange={onOpenChange}
      title={'图像预览 · ' + (selected + 1) + ' / ' + images.length}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      }}
    >
      <div className="au-image-preview" tabIndex={0}>
        <div style={{ width: scale * 100 + '%', height: scale * 100 + '%' }}>
          <div
            className="au-image-preview__frame"
            data-quarter={angle % 180 !== 0}
            style={{ transform: 'rotate(' + angle + 'deg)' }}
          >
            <ImageSurface
              data-quarter={angle % 180 !== 0}
              key={images[selected].src}
              {...images[selected]}
              fit="contain"
            />
          </div>
        </div>
      </div>
      <div className="au-image-preview__bar">
        <Button
          size="sm"
          variant="ghost"
          disabled={images.length === 1 || (!loop && selected === 0)}
          onClick={() => step(-1)}
        >
          上一幅
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={scale <= 0.5}
          onClick={() => zoom(scale - 0.25)}
        >
          缩小
        </Button>
        <output>{scale * 100}%</output>
        <Button size="sm" variant="ghost" disabled={scale >= 4} onClick={() => zoom(scale + 0.25)}>
          放大
        </Button>
        <Button size="sm" variant="ghost" onClick={() => rotate((angle + 90) % 360)}>
          旋转
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={images.length === 1 || (!loop && selected === images.length - 1)}
          onClick={() => step(1)}
        >
          下一幅
        </Button>
        {actions?.(selected)}
      </div>
    </Dialog>
  );
}
export interface WatermarkProps extends HTMLAttributes<HTMLDivElement> {
  text: string;
  angle?: number;
  spacing?: number;
}
export function Watermark({
  text,
  children,
  className,
  angle = -24,
  spacing = 180,
  ...rest
}: WatermarkProps) {
  const id = 'mark' + useId().replace(/:/g, '');
  const size = Math.max(20, spacing);
  return (
    <div {...rest} className={cn('au-watermark', className)}>
      {children}
      <svg aria-hidden className="au-watermark__layer" width="100%" height="100%">
        <defs>
          <pattern
            id={id}
            patternUnits="userSpaceOnUse"
            width={size}
            height={size / 2}
            patternTransform={'rotate(' + angle + ')'}
          >
            <text x={size / 2} textAnchor="middle" y={size / 4} fill="currentColor">
              {text}
            </text>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
      </svg>
    </div>
  );
}
export interface TourStep {
  title: ReactNode;
  description: ReactNode;
  target: () => HTMLElement | null;
}
export interface TourProps {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  steps: readonly TourStep[];
  onFinish?: () => void;
}
export function Tour({ open, onOpenChange, steps, onFinish }: TourProps) {
  const [index, set] = useState(0);
  const id = useId();
  const step = steps[index];
  const { refs, context, floatingStyles } = useFloating({
    open,
    onOpenChange,
    whileElementsMounted: autoUpdate,
    placement: 'bottom-start',
    middleware: [offset(10), flip(), shift({ padding: 10 })],
  });
  const { getFloatingProps } = useInteractions([useDismiss(context)]);
  useEffect(() => {
    if (!open) {
      set(0);
      return;
    }
    const target = step?.target();
    if (!target) {
      onOpenChange(false);
      return;
    }
    refs.setReference(target);
    target.scrollIntoView?.({ block: 'nearest' });
    target.classList.add('au-tour__target');
    return () => target.classList.remove('au-tour__target');
  }, [step, open, refs, onOpenChange]);
  if (!open || !step) return null;
  return (
    <ScopedPortal>
      <FloatingFocusManager context={context}>
        <div
          {...getFloatingProps()}
          role="dialog"
          aria-labelledby={id}
          ref={refs.setFloating}
          className="au-tour au-picker__popup"
          style={floatingStyles}
        >
          <div id={id} aria-live="polite">
            {index + 1} / {steps.length} {step.title}
          </div>
          <p>{step.description}</p>
          <div className="au-tour__bar">
            <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
              退出引导
            </Button>
            <Button variant="ghost" size="sm" disabled={!index} onClick={() => set(index - 1)}>
              上一步
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (index + 1 < steps.length) set(index + 1);
                else {
                  onOpenChange(false);
                  onFinish?.();
                }
              }}
            >
              {index + 1 < steps.length ? '下一步' : '完成'}
            </Button>
          </div>
        </div>
      </FloatingFocusManager>
    </ScopedPortal>
  );
}
