import { type ReactNode, useEffect } from 'react';
import { FloatingTree, useFloatingTree } from '@floating-ui/react';
import { usePresence } from '../../foundations/interaction/overlay';

// 子弹层沿用父级的树，Escape 和外部点击只交给最内层处理。
export function LayerRoot({ children }: { children: ReactNode }) {
  const tree = useFloatingTree();
  return tree ? <>{children}</> : <FloatingTree>{children}</FloatingTree>;
}

export function useLayerPresence(open: boolean, element: HTMLElement | null) {
  const present = usePresence(open, element);
  useEffect(() => {
    if (element) element.toggleAttribute('inert', !open);
  }, [element, open]);
  return present;
}
