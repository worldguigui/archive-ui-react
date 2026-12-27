import { createContext, useEffect, type RefObject } from 'react';
export { useValue } from '../../foundations/interaction/useValue';

export const FormErrors = createContext<ReadonlyMap<string, string>>(new Map());
export const FormChange = createContext<(() => void) | null>(null);

export function useFormReset(
  node: RefObject<HTMLInputElement | HTMLButtonElement>,
  reset: () => void,
) {
  useEffect(() => {
    const form = node.current?.form;
    if (!form) return;
    function onReset(event: Event) {
      // 等待宿主的 onReset 决定是否取消这次重置。
      queueMicrotask(() => {
        if (!event.defaultPrevented && node.current?.form === form) reset();
      });
    }
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, [node, reset]);
}
export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
