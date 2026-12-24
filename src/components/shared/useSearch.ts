import { useEffect, useState } from 'react';
export type SearchLoader<T> = (query: string, signal: AbortSignal) => Promise<readonly T[]>;
export function useSearch<T>(query: string, open: boolean, load?: SearchLoader<T>) {
  const [result, set] = useState<{ query: string; items: readonly T[]; error?: boolean }>();
  useEffect(() => {
    if (!open || !load) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const items = await load(query, controller.signal);
        if (!controller.signal.aborted) set({ query, items });
      } catch {
        if (!controller.signal.aborted) set({ query, items: [], error: true });
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, open, load]);
  return result?.query === query ? result : { items: [], error: false, loading: true };
}
