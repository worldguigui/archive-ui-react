import { useConfirm } from './useConfirm';
import { ScopedPortal } from '../../foundations/FontScope';
import { forwardRef, useId, useRef, useEffect } from 'react';
import {
  FloatingFocusManager,
  FloatingNode,
  FloatingOverlay,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useInteractions,
  useMergeRefs,
} from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from '../../foundations/interaction/useValue';
import { Button, IconButton } from '../general';
import { LayerRoot, useLayerPresence } from './Layer';
import type { DialogProps, AlertDialogProps } from './types';

const Modal = forwardRef<HTMLDivElement, DialogProps & { alert?: boolean }>(function Modal(
  {
    alert,
    open,
    defaultOpen = false,
    onOpenChange,
    title,
    description,
    children,
    footer,
    beforeClose,
    size = 'md',
    closeOnEscape = true,
    closeOnOutsideClick = true,
    showCloseButton = true,
    closeLabel = '关闭',
    initialFocusRef,
    lockScroll = true,
    portalContainer,
    className,
    ...rest
  },
  ref,
) {
  const [visible, set] = useValue(open, defaultOpen, onOpenChange);
  const id = useId();
  // 嵌套确认和编辑框同时退出时，仍要回到各自的打开位置。
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!visible) return;
    const active = (portalContainer?.ownerDocument ?? document).activeElement;
    if (active instanceof HTMLElement) opener.current = active;
  }, [visible, portalContainer]);
  const guard = useRef<symbol | null>(null);
  useEffect(
    () => () => {
      guard.current = null;
    },
    [visible],
  );
  async function dismissModal(reason: 'escape' | 'outside' | 'button') {
    if (!beforeClose) {
      set(false);
      return;
    }
    if (guard.current) return;
    const token = Symbol();
    guard.current = token;
    try {
      if ((await beforeClose(reason)) && guard.current === token) set(false);
    } catch (error) {
      console.error(error);
    } finally {
      if (guard.current === token) guard.current = null;
    }
  }
  const nodeId = useFloatingNodeId();
  const { context, refs, elements } = useFloating({
    open: visible,
    onOpenChange: (_, event) => void dismissModal(event?.type === 'keydown' ? 'escape' : 'outside'),
    nodeId,
  });
  const merge = useMergeRefs([refs.setFloating, ref]);
  const dismiss = useDismiss(context, {
    escapeKey: closeOnEscape,
    outsidePress: closeOnOutsideClick,
    outsidePressEvent: 'click',
    bubbles: false,
  });
  const { getFloatingProps } = useInteractions([dismiss]);
  const present = useLayerPresence(visible, elements.floating);
  if (import.meta.env.DEV && (!title || (typeof title === 'string' && !title.trim())))
    console.error('Dialog 需要可访问的标题');
  if (!present) return null;
  return (
    <FloatingNode id={nodeId}>
      <ScopedPortal root={portalContainer ?? undefined}>
        <FloatingOverlay
          lockScroll={lockScroll}
          className="au-dialog__overlay"
          data-state={visible ? 'open' : 'closed'}
        >
          <FloatingFocusManager
            context={context}
            disabled={!visible}
            initialFocus={initialFocusRef ?? 0}
            returnFocus={opener}
            restoreFocus
          >
            <div
              {...getFloatingProps(rest)}
              ref={merge}
              className={cn('au-dialog', 'au-material--plain', 'au-dialog--' + size, className)}
              data-state={visible ? 'open' : 'closed'}
              role={alert ? 'alertdialog' : 'dialog'}
              aria-modal="true"
              aria-labelledby={id}
              aria-describedby={
                description != null ? id + '-description' : rest['aria-describedby']
              }
              tabIndex={-1}
            >
              <header className="au-dialog__header">
                <h2 className="au-dialog__title" id={id}>
                  {title}
                </h2>
                {showCloseButton && (
                  <IconButton
                    size="sm"
                    aria-label={closeLabel}
                    onClick={() => void dismissModal('button')}
                  >
                    ×
                  </IconButton>
                )}
              </header>
              {description != null && (
                <div className="au-dialog__description" id={id + '-description'}>
                  {description}
                </div>
              )}
              {children != null && <div className="au-dialog__body">{children}</div>}
              {footer != null && footer !== false && footer !== '' && (
                <footer className="au-dialog__footer">{footer}</footer>
              )}
            </div>
          </FloatingFocusManager>
        </FloatingOverlay>
      </ScopedPortal>
    </FloatingNode>
  );
});

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(props, ref) {
  return (
    <LayerRoot>
      <Modal {...props} ref={ref} />
    </LayerRoot>
  );
});

export const AlertDialog = forwardRef<HTMLDivElement, AlertDialogProps>(function AlertDialog(
  {
    open,
    defaultOpen = false,
    onOpenChange,
    tone = 'neutral',
    confirmText,
    cancelText = '取消',
    onConfirm,
    onConfirmError,
    onCancel,
    loading = false,
    confirmDisabled = false,
    cancelDisabled = false,
    initialFocus = 'cancel',
    closeOnEscape = false,
    closeOnOutsideClick = false,
    className,
    ...rest
  },
  ref,
) {
  const [visible, set] = useValue(open, defaultOpen, onOpenChange);
  const { busy, run } = useConfirm(visible, onConfirm, () => set(false), onConfirmError);
  loading = loading || busy;
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  if (import.meta.env.DEV && !confirmText.trim()) console.error('AlertDialog 需要确认动作名称');
  function cancel() {
    if (loading) return;
    onCancel?.();
    set(false);
  }
  return (
    <LayerRoot>
      <Modal
        {...rest}
        ref={ref}
        alert
        open={visible}
        onOpenChange={cancel}
        size="sm"
        className={cn('au-alert-dialog', 'au-alert-dialog--' + tone, className)}
        aria-busy={loading || undefined}
        showCloseButton={false}
        closeOnEscape={!loading && closeOnEscape}
        closeOnOutsideClick={!loading && closeOnOutsideClick}
        initialFocusRef={
          (initialFocus === 'cancel' && !cancelDisabled) || confirmDisabled ? cancelRef : confirmRef
        }
        footer={
          <>
            <Button
              ref={cancelRef}
              variant="ghost"
              disabled={loading || cancelDisabled}
              onClick={cancel}
            >
              {cancelText.trim() || '取消'}
            </Button>
            <Button
              ref={confirmRef}
              tone={tone === 'danger' ? 'danger' : 'neutral'}
              loading={loading}
              disabled={!loading && confirmDisabled}
              onClick={(event) => {
                if (event.detail > 1 || loading || confirmDisabled) return;
                run();
              }}
            >
              {confirmText}
            </Button>
          </>
        }
      />
    </LayerRoot>
  );
});
