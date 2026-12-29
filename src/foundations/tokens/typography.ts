/**
 * 字体 Token —— 四类字体角色，与 src/foundations/tokens/typography.css 对应。
 * 首版使用系统字体栈，自带字体文件为后续计划。
 */
export const typography = {
  fontFamily: {
    /** 展示衬线：大标题、章节名称 */
    display:
      "'Cormorant Garamond', 'Palatino Linotype', Georgia, 'Times New Roman', 'Songti SC', 'STSong', 'SimSun', 'Noto Serif CJK SC', serif",
    /** 编辑衬线：正文、故事性内容 */
    editorial:
      "Georgia, 'Times New Roman', 'Songti SC', 'STSong', 'SimSun', 'Noto Serif CJK SC', serif",
    /** UI 无衬线：表单、密集信息 */
    ui: "system-ui, -apple-system, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif",
    /** 衬线数字：编号、时间、统计 */
    mono: 'ui-monospace, Consolas, monospace',
    numeric: "Georgia, 'Times New Roman', 'Songti SC', SimSun, serif",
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
