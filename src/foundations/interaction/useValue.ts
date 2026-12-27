import { useState } from 'react';
export function useValue<T>(value: T | undefined, initial: T, change?: (v: T) => void) {
  const [local, setLocal] = useState(initial);
  const current = value === undefined ? local : value;
  return [
    current,
    (next: T) => {
      if (Object.is(current, next)) return;
      if (value === undefined) setLocal(next);
      change?.(next);
    },
    () => {
      if (value === undefined) setLocal(initial);
    },
  ] as const;
}
