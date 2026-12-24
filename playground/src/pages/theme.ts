import type { semanticDark } from 'archive-ui-react';
export type ThemeMode = 'dark' | 'light';

export const SEMANTIC_VAR_MAP: Record<string, keyof typeof semanticDark> = {
  '--au-color-bg-canvas': 'bgCanvas',
  '--au-color-bg-surface': 'bgSurface',
  '--au-color-bg-elevated': 'bgElevated',
  '--au-color-text-primary': 'textPrimary',
  '--au-color-text-secondary': 'textSecondary',
  '--au-color-border-subtle': 'borderSubtle',
  '--au-color-border-metal': 'borderMetal',
  '--au-color-border-lit': 'borderLit',
  '--au-color-accent-primary': 'accentPrimary',
  '--au-color-accent-gold': 'accentGold',
};

export const EDITABLE_VARS = Object.keys(SEMANTIC_VAR_MAP).map((cssVar) => ({
  cssVar,
  label: cssVar.slice('--au-color-'.length),
}));

// 图录可以接着预览编辑器的临时颜色。明确切换主题或画稿时再清理。
export function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  EDITABLE_VARS.forEach(({ cssVar }) => root.style.removeProperty(cssVar));
  root.dataset.theme = mode;
}
