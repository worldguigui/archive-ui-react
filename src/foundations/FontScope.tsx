import {
  useEffect,
  useState,
  createContext,
  forwardRef,
  useContext,
  type ReactNode,
  type HTMLAttributes,
  type ComponentProps,
} from 'react';
import { FloatingPortal } from '@floating-ui/react';
import { cn } from './utilities/cn';

export type FontPreset = 1 | 2 | 3 | 4;
export interface FontConfig {
  preset?: FontPreset;
  environment?: string;
  byEnvironment?: Readonly<Record<string, FontPreset>>;
}
export function resolveFontPreset({
  preset,
  environment,
  byEnvironment,
}: FontConfig = {}): FontPreset {
  const selected = preset ?? (environment ? byEnvironment?.[environment] : undefined);
  return selected === 2 || selected === 3 || selected === 4 ? selected : 1;
}
interface Scope {
  preset: FontPreset;
  motion: 'system' | 'reduced';
}
const Fonts = createContext<Scope | null>(null);
export interface FontScopeProps extends FontConfig, HTMLAttributes<HTMLDivElement> {
  motion?: Scope['motion'];
}
export const FontScope = forwardRef<HTMLDivElement, FontScopeProps>(function FontScope(
  { preset, environment, byEnvironment, motion, className, ...rest },
  ref,
) {
  const parent = useContext(Fonts);
  const selected = resolveFontPreset({
    preset: preset ?? (environment ? undefined : parent?.preset),
    environment,
    byEnvironment,
  });
  const preference = parent?.motion === 'reduced' ? 'reduced' : (motion ?? 'system');
  return (
    <Fonts.Provider value={{ preset: selected, motion: preference }}>
      <div
        {...rest}
        ref={ref}
        className={cn('au-font-scope', className)}
        data-au-font={selected}
        data-au-motion={preference}
      />
    </Fonts.Provider>
  );
});

// Portal 保留 React 上下文，在目标 DOM 重新建立字体变量的继承边界。
export function PortalScope({ children }: { children: ReactNode }) {
  const scope = useContext(Fonts);
  return scope ? (
    <div
      className="au-font-scope__portal"
      data-au-font={scope.preset}
      data-au-motion={scope.motion}
    >
      {children}
    </div>
  ) : (
    <>{children}</>
  );
}
export function ScopedPortal({ children, ...props }: ComponentProps<typeof FloatingPortal>) {
  return (
    <FloatingPortal {...props}>
      <PortalScope>{children}</PortalScope>
    </FloatingPortal>
  );
}

export function useReducedMotion() {
  const local = useContext(Fonts);
  const [reduce, set] = useState(false);
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!media) return;
    const update = () => set(media.matches);
    update();
    media.addEventListener?.('change', update);
    return () => media.removeEventListener?.('change', update);
  }, []);
  return reduce || local?.motion === 'reduced';
}
