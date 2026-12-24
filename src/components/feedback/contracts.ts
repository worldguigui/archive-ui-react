import type { ReactNode, ReactElement, HTMLAttributes, MouseEvent } from 'react';
import type { Placement, FeedbackTone, Size, Orientation } from '../../foundations/types';

export type MenuEntry =
  | {
      type?: 'item';
      id: string;
      label: ReactNode;
      textValue?: string; // label 非文本时用于 typeahead/可访问名称
      icon?: ReactNode;
      shortcut?: ReactNode;
      tone?: 'default' | 'danger';
      disabled?: boolean;
      onSelect?: () => void;
    }
  | { type: 'separator'; id?: string }
  | { type: 'label'; id?: string; label: ReactNode }
  | {
      type: 'checkbox';
      id: string;
      label: ReactNode;
      textValue?: string;
      checked: boolean;
      onCheckedChange: (checked: boolean) => void;
      disabled?: boolean;
    }
  | {
      type: 'radio-group';
      id: string;
      label?: ReactNode;
      value: string;
      onValueChange: (value: string) => void;
      entries: Array<{ value: string; label: ReactNode; textValue?: string; disabled?: boolean }>;
    };

export interface DropdownMenuProps {
  trigger: ReactElement;
  entries: MenuEntry[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: Placement;
  offset?: number;
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  closeOnSelect?: boolean;
  loop?: boolean;
  'aria-label'?: string;
  className?: string;
  portalContainer?: HTMLElement | null;
}

export interface ContextMenuProps {
  entries: MenuEntry[];
  children: ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  anchorPoint?: { x: number; y: number };
  disabled?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  'aria-label'?: string;
  className?: string;
  portalContainer?: HTMLElement | null;
}

export interface ToastOptions {
  id?: string;
  description?: ReactNode;
  duration?: number; // 默认 provider duration；0 = 持久
  dismissible?: boolean; // 默认 true
  action?: { label: ReactNode; onClick: () => void };
  onClose?: () => void;
}

export interface ToastShowOptions extends ToastOptions {
  title: ReactNode;
  tone?: FeedbackTone; // 默认 neutral；success/warning/danger/info 依赖 status Token
}

export interface ToastProviderProps {
  children: ReactNode;
  placement?:
    'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center';
  max?: number; // 默认 5
  duration?: number; // 默认 5000ms
  pauseOnHover?: boolean; // 默认 true
  portalContainer?: HTMLElement | null;
}

export interface ToastApi {
  /** 通用入口，默认 neutral。 */
  show(options: ToastShowOptions): string;

  /** 以下方法以 message 为 title，tone 固定。 */
  success(message: ReactNode, options?: ToastOptions): string;
  warning(message: ReactNode, options?: ToastOptions): string;
  error(message: ReactNode, options?: ToastOptions): string;
  info(message: ReactNode, options?: ToastOptions): string;

  dismiss(id: string): void;
  clear(): void;
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'role'> {
  tone?: FeedbackTone;
  title?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  dismissLabel?: string;
  role?: 'status' | 'alert';
}

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  indeterminate?: boolean;
  variant?: 'bar' | 'ring';
  size?: Size;
  tone?: 'neutral' | 'accent' | 'gold';
  label?: ReactNode;
  showValue?: boolean;
  formatValue?: (value: number, max: number) => string;
}

interface AccordionBaseProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  disabled?: boolean;
  headingLevel?: 2 | 3 | 4 | 5 | 6; // 默认 3
  children: ReactNode;
}

export interface AccordionSingleProps extends AccordionBaseProps {
  type?: 'single';
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  collapsible?: boolean; // 默认 false
}

export interface AccordionMultipleProps extends AccordionBaseProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  collapsible?: never;
}

export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  entries: MenuEntry[];
  orientation?: Orientation;
  size?: Size;
  disabled?: boolean;
  loop?: boolean;
}
