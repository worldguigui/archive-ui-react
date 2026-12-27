import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactNode,
  MouseEventHandler,
  MouseEvent,
} from 'react';
import type { Orientation, Size } from '../../foundations/types';

export interface TabsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: Orientation;
  activationMode?: 'automatic' | 'manual';
  keepMounted?: boolean;
  variant?: 'line' | 'enclosed';
  size?: Size;
  children: ReactNode;
}

export interface TabsTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  value: string;
  disabled?: boolean;
  onRemove?: (value: string) => void;
  removeLabel?: string;
}

export interface BreadcrumbItem {
  id?: string;
  label: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  current?: boolean;
  icon?: ReactNode;
}

export interface BreadcrumbProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  items: BreadcrumbItem[];
  separator?: ReactNode;
}

export type StepStatus = 'pending' | 'active' | 'complete' | 'error';

export interface StepItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  status?: StepStatus; // 覆盖派生状态（主要用于 error）
  disabled?: boolean;
  icon?: ReactNode;
}

export interface StepsProps extends Omit<HTMLAttributes<HTMLOListElement>, 'onChange'> {
  items: StepItem[];
  current: number;
  onStepClick?: (index: number, item: StepItem) => void;
  clickable?: boolean;
  orientation?: Orientation;
  size?: Size;
  statusLabels?: Partial<Record<StepStatus, string>>;
}

export interface PaginationLabels {
  navigation: string;
  previous: string;
  next: string;
  first: string;
  last: string;
  page: (page: number) => string;
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  total: number;
  pageSize: number;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (size: number) => void;
  showQuickJumper?: boolean;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  siblingCount?: number;
  boundaryCount?: number;
  disabled?: boolean;
  showFirstLast?: boolean;
  showTotal?: boolean | ((total: number, range: [number, number]) => ReactNode);
  size?: Size;
  labels?: Partial<PaginationLabels>;
}

export interface NavigationMenuItem {
  id: string;
  label: ReactNode;
  href?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  active?: boolean;
  disabled?: boolean;
  /** 提供时该项成为浮层触发器。 */
  content?: ReactNode;
}

export interface NavigationMenuProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'onSelect' | 'defaultValue'
> {
  items: NavigationMenuItem[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  orientation?: Orientation;
  align?: 'start' | 'center' | 'end';
  delayDuration?: number;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  onSelect?: (item: NavigationMenuItem) => void;
}
