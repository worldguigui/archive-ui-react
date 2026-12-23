export type Size = 'sm' | 'md' | 'lg';
export type AccentTone = 'neutral' | 'accent' | 'gold';
export type FeedbackTone = AccentTone | 'success' | 'warning' | 'danger' | 'info';
export type Orientation = 'horizontal' | 'vertical';
export type Align = 'start' | 'center' | 'end';
type Side = 'top' | 'right' | 'bottom' | 'left';
export type Placement = Side | `${Side}-${'start' | 'end'}`;
export type SurfaceMaterial = 'plain' | 'paper' | 'film';
