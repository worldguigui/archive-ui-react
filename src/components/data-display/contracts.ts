import type {
  HTMLAttributes,
  ReactNode,
  ImgHTMLAttributes,
  MouseEventHandler,
  MouseEvent,
  TableHTMLAttributes,
} from 'react';
import type {
  HeadingLevel,
  SurfaceMaterial,
  Size,
  AccentTone,
  Align,
} from '../../foundations/types';

export interface PanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  meta?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  variant?: 'default' | 'editorial';
  material?: SurfaceMaterial;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  elevation?: 'none' | 'soft' | 'deep';
  corners?: boolean;
  interactive?: boolean;
  as?: 'section' | 'article' | 'div' | 'aside';
  headingLevel?: HeadingLevel;
  textureIntensity?: number;
  lightingIntensity?: number;
}

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  headerActions?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  material?: SurfaceMaterial;
  orientation?: 'vertical' | 'horizontal';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  elevation?: 'none' | 'soft' | 'deep';
  selected?: boolean;
  interactive?: boolean;
  as?: 'article' | 'section' | 'div';
  headingLevel?: HeadingLevel;
  textureIntensity?: number;
  lightingIntensity?: number;
}

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  ratio?: number | string;
  focalPoint?: readonly [number, number];
  loadingPlaceholder?: ReactNode;
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  treatment?: import('../../foundations/imageRecipe').ImageTreatment;
  onTreatmentError?: (error: Error) => void;
  frame?: 'none' | 'hairline';
  caption?: ReactNode;
  fallback?: ReactNode;
}

export interface DescriptionItem {
  id?: string;
  label: ReactNode;
  children: ReactNode;
  span?: number; // 占几列，默认 1
}

export interface DescriptionsProps extends Omit<HTMLAttributes<HTMLDListElement>, 'children'> {
  items: readonly DescriptionItem[];
  variant?: 'default' | 'lined';
  separated?: boolean;
  columns?: 1 | 2 | 3 | 4;
  layout?: 'horizontal' | 'vertical';
  bordered?: boolean;
  size?: Size;
  labelWidth?: string | number;
  colon?: boolean;
}

export interface ListItemData {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  selected?: boolean;
  disabled?: boolean;
}

export interface ListProps extends Omit<HTMLAttributes<HTMLUListElement>, 'children'> {
  items: readonly ListItemData[];
  variant?: 'plain' | 'divided' | 'bordered';
  size?: Size;
  empty?: ReactNode;
}

export interface EmptyProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  description?: ReactNode;
  image?: ReactNode;
  action?: ReactNode;
  size?: Size;
  variant?: 'default' | 'compact';
}

export interface StatisticProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'prefix'> {
  title?: ReactNode;
  value: number | string;
  precision?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  formatter?: (value: number | string) => ReactNode;
  trend?: 'up' | 'down' | 'flat';
  trendLabel?: ReactNode;
  tone?: AccentTone;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export type TimelineStatus = 'default' | 'complete' | 'current' | 'error' | 'pending';

export interface TimelineItem {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  timestamp?: ReactNode;
  dateTime?: string; // ISO 8601，用于 <time>
  icon?: ReactNode;
  status?: TimelineStatus; // 默认 default
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  items: readonly TimelineItem[];
  variant?: 'solid' | 'dashed' | 'dotted' | 'etch';
  size?: Size;
}

export type TableKey = string | number;
export type SortDirection = 'asc' | 'desc';

export interface TableColumn<Row> {
  id: string;
  header: ReactNode;
  cell: (row: Row, rowIndex: number) => ReactNode;
  align?: Align;
  width?: number | string;
  minWidth?: number | string;
  sortable?: boolean;
  compare?: (a: Row, b: Row) => number;
  filter?: (row: Row, query: string) => boolean;
  fixed?: 'start' | 'end';
  fixedOffset?: number;
  className?: string;
  headerClassName?: string;
}

export interface TableSort {
  columnId: string;
  direction: SortDirection;
}

export interface TableProps<Row> extends Omit<TableHTMLAttributes<HTMLTableElement>, 'children'> {
  columns: readonly TableColumn<Row>[];
  data: readonly Row[];
  rowKey: (row: Row, rowIndex: number) => TableKey;
  pagination?: Omit<import('../navigation').PaginationProps, 'total'> & {
    total?: number;
    remote?: boolean;
  };
  filters?: Readonly<Record<string, string>>;
  renderExpanded?: (row: Row) => ReactNode;
  expandedKeys?: readonly TableKey[];
  defaultExpandedKeys?: readonly TableKey[];
  onExpandedChange?: (keys: TableKey[]) => void;
  caption?: ReactNode;
  density?: Size; // 默认 md
  variant?: 'plain' | 'striped' | 'bordered'; // 默认 plain
  stickyHeader?: boolean; // 默认 false
  loading?: boolean; // 默认 false
  loadingText?: string; // 默认 '加载中'
  empty?: ReactNode; // 空数据插槽
  rowSelection?: 'none' | 'single' | 'multiple'; // 默认 none
  selectedKeys?: readonly TableKey[];
  defaultSelectedKeys?: readonly TableKey[];
  onSelectionChange?: (keys: TableKey[]) => void;
  sort?: TableSort | null; // 受控排序状态
  onSortChange?: (sort: TableSort | null) => void;
  onRowClick?: (row: Row, event: MouseEvent<HTMLTableRowElement>) => void;
  getRowDisabled?: (row: Row) => boolean;
  getRowLabel?: (row: Row, rowIndex: number) => string;
  rowClassName?: (row: Row, rowIndex: number) => string | undefined;
}

export interface TreeNode {
  id: string;
  label: ReactNode;
  textValue?: string; // label 非文本时用于 typeahead
  children?: TreeNode[];
  hasChildren?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  nodes: readonly TreeNode[];
  query?: string;
  multiple?: boolean;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  loadChildren?: (node: TreeNode) => Promise<TreeNode[]>;
  expandedIds?: readonly string[];
  defaultExpandedIds?: readonly string[];
  onExpandedChange?: (ids: string[]) => void;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelect?: (id: string, node: TreeNode) => void;
  disabled?: boolean;
  empty?: ReactNode;
}
