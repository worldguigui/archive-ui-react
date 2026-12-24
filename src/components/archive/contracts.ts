import type { HTMLAttributes, ReactNode, SyntheticEvent } from 'react';
import type { HeadingLevel, SurfaceMaterial, Size } from '../../foundations/types';

export interface ArchiveHeaderProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  title: ReactNode;
  archiveNo?: string;
  subtitle?: ReactNode;
  classification?: ReactNode;
  date?: ReactNode;
  meta?: ReactNode;
  stamp?: ReactNode;
  actions?: ReactNode;
  headingLevel?: HeadingLevel;
  size?: 'sm' | 'md' | 'lg';
}

export interface ArchiveMetadataItem {
  id?: string;
  label: ReactNode;
  value: ReactNode;
}

export interface ArchiveMetadataProps extends Omit<HTMLAttributes<HTMLDListElement>, 'children'> {
  items: readonly ArchiveMetadataItem[];
  columns?: 1 | 2 | 3 | 4;
  layout?: 'horizontal' | 'vertical';
  separated?: boolean;
  size?: 'sm' | 'md';
  labelWidth?: string | number;
}

export interface ArchiveStampProps extends HTMLAttributes<HTMLSpanElement> {
  label: ReactNode;
  date?: ReactNode;
  tone?: 'neutral' | 'accent' | 'gold' | 'danger';
  variant?: 'ring' | 'block';
  size?: 'sm' | 'md' | 'lg';
  rotate?: number;
  decorative?: boolean;
}

export interface ArchiveIndexEntry {
  id: string;
  label: ReactNode;
  number?: string; // 编号，如 “01” / “A-12”
  locator?: string; // 页码/位置
  level?: number; // 0 起，视觉缩进
  href?: string;
  active?: boolean;
}

export interface ArchiveIndexProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'title'> {
  entries: readonly ArchiveIndexEntry[];
  title?: ReactNode;
  variant?: 'plain' | 'dotted' | 'numbered';
  size?: 'sm' | 'md';
  headingLevel?: HeadingLevel;
}

export interface ArchiveCoverProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'title' | 'onLoad' | 'onError'
> {
  src: string;
  alt: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  caption?: ReactNode;
  label?: ReactNode;
  stamp?: ReactNode;
  treatment?: 'none' | 'archival' | 'film';
  overlay?: 'none' | 'gradient' | 'solid';
  frame?: 'none' | 'film';
  ratio?: number | string;
  fit?: 'cover' | 'contain';
  loading?: 'lazy' | 'eager';
  fallback?: ReactNode;
  onLoad?: (event: SyntheticEvent<HTMLImageElement>) => void;
  onError?: (event: SyntheticEvent<HTMLImageElement>) => void;
  headingLevel?: HeadingLevel;
}

export interface ArchiveCardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  archiveNo: string;
  title: ReactNode;
  subtitle?: ReactNode;
  classification?: ReactNode;
  date?: ReactNode;
  summary?: ReactNode;
  metadata?: readonly ArchiveMetadataItem[];
  cover?: ReactNode;
  stamp?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  material?: SurfaceMaterial;
  orientation?: 'vertical' | 'horizontal';
  size?: Size;
  selected?: boolean;
  headingLevel?: HeadingLevel;
  textureIntensity?: number;
  lightingIntensity?: number;
}

export interface ArchivePanelProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  archiveNo: string;
  title: ReactNode;
  subtitle?: ReactNode;
  classification?: ReactNode;
  date?: ReactNode;
  meta?: ReactNode;
  stamp?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  material?: SurfaceMaterial;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bordered?: boolean;
  elevation?: 'none' | 'soft' | 'deep';
  corners?: boolean;
  headingLevel?: HeadingLevel;
  textureIntensity?: number;
  lightingIntensity?: number;
}

export type FilmFrameSize = 'xs' | 'sm' | 'md' | 'lg';

export interface FilmFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: FilmFrameSize;
  frameNo?: string;
  inset?: boolean;
}
