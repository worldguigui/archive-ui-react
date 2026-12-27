import type { HTMLAttributes, ReactElement, ReactNode, RefObject } from 'react';
import type { Placement } from '../../foundations/types';

export interface PopoverProps {
  trigger: ReactElement;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  offset?: number;
  modal?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  arrow?: boolean;
  matchTriggerWidth?: boolean;
  initialFocusRef?: RefObject<HTMLElement>;
  portalContainer?: HTMLElement | null;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
}

export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  beforeClose?: (reason: 'escape' | 'outside' | 'button') => boolean | Promise<boolean>;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  showCloseButton?: boolean;
  closeLabel?: string;
  initialFocusRef?: RefObject<HTMLElement>;
  lockScroll?: boolean;
  portalContainer?: HTMLElement | null;
}

export interface AlertDialogProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'title' | 'children'
> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  tone?: 'neutral' | 'warning' | 'danger';
  confirmText: string;
  cancelText?: string;
  onConfirm: () => void;
  onConfirmError?: (error: unknown) => void;
  onCancel?: () => void;
  loading?: boolean;
  confirmDisabled?: boolean;
  cancelDisabled?: boolean;
  initialFocus?: 'confirm' | 'cancel';
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  portalContainer?: HTMLElement | null;
}
