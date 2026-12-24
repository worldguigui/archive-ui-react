import { PortalScope } from '../FontScope';
import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export function OverlayPortal({
  container,
  children,
}: {
  container: HTMLElement | null;
  children: ReactNode;
}) {
  return container ? createPortal(<PortalScope>{children}</PortalScope>, container) : null;
}

// 退出动画由 CSS 决定。无动画或开启减少动态效果时，直接卸载。
export function usePresence(open: boolean, element: HTMLElement | null) {
  const [present, setPresent] = useState(open);
  useEffect(() => {
    if (open) {
      setPresent(true);
      return;
    }
    const animations = element?.getAnimations?.() ?? [];
    if (!animations.length) {
      setPresent(false);
      return;
    }
    let canceled = false;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!canceled) setPresent(false);
    });
    return () => {
      canceled = true;
    };
  }, [open, element]);
  return open || present;
}

export function useEscape(owner: Document | undefined, onEscape: () => void) {
  useEffect(() => {
    if (!owner) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) onEscape();
    }
    owner.addEventListener('keydown', handleKey);
    return () => owner.removeEventListener('keydown', handleKey);
  }, [owner, onEscape]);
}
