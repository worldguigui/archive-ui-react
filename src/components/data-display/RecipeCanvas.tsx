import { useEffect, useRef, type RefObject } from 'react';
import {
  createPixelTransform,
  resolveImageRecipe,
  type ImageRecipe,
  type ImagePreset,
  type ResolvedImageRecipe,
} from '../../foundations/imageRecipe';
import type { ImageProps } from './contracts';

interface Props {
  x: number;
  y: number;
  image: RefObject<HTMLImageElement | null>;
  recipe: ImageRecipe | ImagePreset;
  fit: ImageProps['fit'];
  onError?: ImageProps['onTreatmentError'];
}

function resolve(recipe: ImageRecipe | ImagePreset) {
  try {
    return { key: JSON.stringify(resolveImageRecipe(recipe)) };
  } catch (error) {
    return { error: String(error) };
  }
}
export function RecipeCanvas({ image, recipe, fit, x, y, onError }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const report = useRef(onError);
  const { key, error } = resolve(recipe);
  useEffect(() => {
    report.current = onError;
  }, [onError]);
  useEffect(() => {
    const root = canvas.current!.parentElement!;
    return () => {
      delete root.dataset.graded;
    };
  }, []);
  useEffect(() => {
    const target = canvas.current!,
      img = image.current!;
    const root = target.parentElement!;
    let frame = 0;
    function reset() {
      cancelAnimationFrame(frame);
      delete root.dataset.graded;
    }
    function fail(reason: unknown) {
      reset();
      const problem = reason instanceof Error ? reason : new Error(String(reason));
      if (report.current) report.current(problem);
      else if (import.meta.env.DEV) console.warn('Image 回退原图', problem.message);
    }
    if (!key) {
      fail(error);
      return;
    }
    const settings: ResolvedImageRecipe = JSON.parse(key);
    function draw() {
      cancelAnimationFrame(frame);
      const w = img.clientWidth,
        h = img.clientHeight;
      if (!img.complete || !img.naturalWidth || !w || !h) return;
      const scale = Math.min(
        window.devicePixelRatio || 1,
        Math.sqrt(2097152 / (w * h)),
        4096 / Math.max(w, h),
      );
      const width = Math.max(1, Math.round(w * scale)),
        height = Math.max(1, Math.round(h * scale));
      const buffer = document.createElement('canvas');
      buffer.width = width;
      buffer.height = height;
      try {
        const ctx = buffer.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
        if (!ctx) throw new Error('浏览器不支持 Canvas 2D');
        const a = w / img.naturalWidth,
          b = h / img.naturalHeight;
        const ratio =
          fit === 'none'
            ? 1
            : fit === 'contain'
              ? Math.min(a, b)
              : fit === 'scale-down'
                ? Math.min(1, a, b)
                : Math.max(a, b);
        const dw = fit === 'fill' ? width : (img.naturalWidth * ratio * width) / w;
        const dh = fit === 'fill' ? height : (img.naturalHeight * ratio * height) / h;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, ((width - dw) * x) / 100, ((height - dh) * y) / 100, dw, dh);
        const pixels = ctx.getImageData(0, 0, width, height);
        const transform = createPixelTransform(
          settings,
          settings.sharpness ? pixels.data.slice() : undefined,
        );
        let row = 0;
        function run() {
          const start = performance.now();
          do {
            const end = Math.min(height, row + 8);
            transform(pixels.data, width, height, row, end);
            row = end;
          } while (row < height && performance.now() - start < 7);
          if (row < height) frame = requestAnimationFrame(run);
          else {
            target.width = width;
            target.height = height;
            try {
              const output = target.getContext('2d');
              if (!output) throw new Error('无法显示调色结果');
              output.putImageData(pixels, 0, 0);
              root.dataset.graded = 'true';
            } catch (reason) {
              fail(reason);
            }
          }
        }
        frame = requestAnimationFrame(run);
      } catch (e) {
        fail(e);
      }
    }
    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(draw);
    observer?.observe(img);
    img.addEventListener('load', draw);
    if (!observer) draw();
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      img.removeEventListener('load', draw);
    };
  }, [image, key, error, fit, x, y]);
  return <canvas className="au-image__processed" aria-hidden ref={canvas} />;
}
