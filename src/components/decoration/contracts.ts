import type { HTMLAttributes, ReactNode, SyntheticEvent } from 'react';
import type { HeadingLevel } from '../../foundations/types';

export interface StampProps extends HTMLAttributes<HTMLSpanElement> {
  label: ReactNode;
  date?: ReactNode;
  tone?: 'neutral' | 'accent' | 'gold' | 'danger';
  variant?: 'ring' | 'block';
  size?: 'sm' | 'md' | 'lg';
  rotate?: number;
  decorative?: boolean;
}

export interface TableOfContentsEntry {
  id: string;
  label: ReactNode;
  number?: string; // 编号，如 “01” / “A-12”
  locator?: string; // 页码/位置
  level?: number; // 0 起，视觉缩进
  href?: string;
  active?: boolean;
}

export interface TableOfContentsProps extends Omit<
  HTMLAttributes<HTMLElement>,
  'children' | 'title'
> {
  entries: readonly TableOfContentsEntry[];
  title?: ReactNode;
  variant?: 'plain' | 'dotted' | 'numbered';
  size?: 'sm' | 'md';
  headingLevel?: HeadingLevel;
}

export interface CoverProps extends Omit<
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
  treatment?: import('../../foundations/imageRecipe').ImageTreatment;
  onTreatmentError?: (error: Error) => void;
  crossOrigin?: 'anonymous' | 'use-credentials' | '';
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

export type FilmFrameSize = 'xs' | 'sm' | 'md' | 'lg';

export interface FilmFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  size?: FilmFrameSize;
  frameNo?: string;
  inset?: boolean;
}
