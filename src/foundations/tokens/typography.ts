/** 系统字体与 typography.css 的默认值保持一致。 */
const systemFont = 'system-ui, sans-serif';
export const typography = {
  fontFamily: {
    display: systemFont,
    editorial: systemFont,
    ui: systemFont,
    numeric: systemFont,
    mono: 'ui-monospace, monospace',
  },
  fontSize: {
    display: '3rem',
    heading: '1.75rem',
    title: '1.25rem',
    body: '0.9375rem',
    caption: '0.8125rem',
  },
  fontWeight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  letterSpacing: {
    display: '0.035em',
    heading: '0.065em',
    label: '0.1em',
  },
  lineHeight: {
    tight: 1.28,
    normal: 1.6,
    editorial: 1.85,
  },
} as const;

export type TypographyTokens = typeof typography;
