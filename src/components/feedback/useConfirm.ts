import { useEffect, useRef, useState } from 'react';
export function useConfirm(
  open: boolean,
  confirm: () => unknown,
  close: () => void,
  onError?: (error: unknown) => void,
) {
  const [busy, setBusy] = useState(false);
  const revision = useRef<symbol | null>(null);
  useEffect(() => {
    setBusy(false);
    return () => {
      revision.current = null;
    };
  }, [open]);
  function run() {
    if (busy) return;
    const token = Symbol();
    revision.current = token;
    const result = confirm();
    if (!result || typeof (result as PromiseLike<unknown>).then !== 'function') {
      close();
      return;
    }
    setBusy(true);
    Promise.resolve(result).then(
      () => {
        if (token === revision.current) {
          setBusy(false);
          close();
        }
      },
      (error) => {
        if (token === revision.current) {
          setBusy(false);
          if (onError) onError(error);
          else console.error(error);
        }
      },
    );
  }
  return { busy, run };
}
