import { ScopedPortal } from '../../foundations/FontScope';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  useEffect,
  useId,
  type ReactNode,
} from 'react';
import { Button } from '../general';
import { Alert } from './Feedback';
import type { ToastApi, ToastProviderProps, ToastShowOptions, ToastOptions } from './contracts';
type Entry = ToastShowOptions & { id: string; duration: number };
const ToastContext = createContext<ToastApi | null>(null);
export function useToast() {
  const api = useContext(ToastContext);
  if (!api) throw new Error('useToast 需要 ToastProvider');
  return api;
}
function Notice({
  entry,
  dismiss,
  pause,
}: {
  entry: Entry;
  dismiss: ToastApi['dismiss'];
  pause: boolean;
}) {
  const [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false);
  const paused = focus || (pause && hover);
  const left = useRef(entry.duration);
  useEffect(() => {
    left.current = entry.duration;
  }, [entry]);
  useEffect(() => {
    if (paused || !entry.duration) return;
    const start = Date.now();
    const timer = setTimeout(() => dismiss(entry.id), Math.max(0, left.current));
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - start;
    };
  }, [entry, dismiss, paused]);
  return (
    <Alert
      className="au-toast"
      tone={entry.tone}
      title={entry.title}
      role={entry.tone === 'danger' ? 'alert' : 'status'}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
      dismissible={entry.dismissible ?? true}
      onDismiss={() => dismiss(entry.id)}
      action={
        entry.action && (
          <Button size="sm" variant="ghost" onClick={entry.action.onClick}>
            {entry.action.label}
          </Button>
        )
      }
    >
      {entry.description}
    </Alert>
  );
}
export function ToastProvider({
  children,
  placement = 'top-right',
  duration = 5000,
  max = 5,
  pauseOnHover = true,
  portalContainer,
}: ToastProviderProps) {
  const prefix = useId();
  const seq = useRef(0);
  const queue = useRef<Entry[]>([]);
  const [entries, render] = useState<Entry[]>([]);
  const update = useCallback((next: Entry[]) => {
    const removed = queue.current.filter((old) => !next.some((item) => item.id === old.id));
    queue.current = next;
    render(next);
    removed.forEach((item) => item.onClose?.());
  }, []);
  const dismiss = useCallback(
    (id: string) => update(queue.current.filter((item) => item.id !== id)),
    [update],
  );
  const api = useMemo<ToastApi>(() => {
    function show(options: ToastShowOptions) {
      const id = options.id ?? prefix + '-' + ++seq.current;
      const item = { ...options, id, duration: Math.max(0, options.duration ?? duration) };
      const next = queue.current.slice();
      const i = next.findIndex((row) => row.id === id);
      if (i >= 0) next[i] = item;
      else next.push(item);
      while (next.length > Math.max(1, max)) {
        const first = next.findIndex((row) => row.duration > 0);
        if (first < 0) break;
        next.splice(first, 1);
      }
      update(next);
      return id;
    }
    const send = (tone: ToastShowOptions['tone']) => (title: ReactNode, options?: ToastOptions) =>
      show({ ...options, title, tone });
    return {
      show,
      success: send('success'),
      warning: send('warning'),
      info: send('info'),
      error: send('danger'),
      dismiss,
      clear: () => update([]),
    };
  }, [dismiss, duration, max, prefix, update]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      <ScopedPortal root={portalContainer ?? undefined}>
        <div className="au-toast-region" data-placement={placement}>
          {entries.map((entry) => (
            <Notice key={entry.id} entry={entry} dismiss={dismiss} pause={pauseOnHover} />
          ))}
        </div>
      </ScopedPortal>
    </ToastContext.Provider>
  );
}
