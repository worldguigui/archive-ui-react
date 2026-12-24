import { forwardRef, type CSSProperties } from 'react';
import { cn } from '../../../foundations/utilities/cn';
import type { PanelProps } from '../contracts';
export type { PanelProps } from '../contracts';
function intensity(value: number) {
  return Number.isFinite(value) ? Math.min(2, Math.max(0, value)) : 1;
}
export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(
  {
    as: tag = 'section',
    variant = 'default',
    material = 'plain',
    title,
    subtitle,
    eyebrow,
    meta,
    header,
    footer,
    corners = false,
    interactive = false,
    headingLevel = 3,
    textureIntensity,
    lightingIntensity,
    padding = 'md',
    bordered = true,
    elevation = 'soft',
    style,
    className,
    children,
    ...rest
  },
  ref,
) {
  const Root = tag as 'section';
  const Heading = ('h' + headingLevel) as 'h3';
  const editorial = variant === 'editorial';
  const scales: CSSProperties = {
    ...(textureIntensity != null && { '--au-texture-scale': intensity(textureIntensity) }),
    ...(lightingIntensity != null && { '--au-lighting-scale': intensity(lightingIntensity) }),
    ...style,
  };
  const heading =
    header !== undefined ? (
      header
    ) : title != null || subtitle != null || (editorial && (eyebrow != null || meta != null)) ? (
      <>
        {editorial && eyebrow != null && <div className="au-panel__eyebrow">{eyebrow}</div>}
        {title != null && <Heading className="au-panel__title">{title}</Heading>}
        {subtitle != null && <div className="au-panel__subtitle">{subtitle}</div>}
        {editorial && meta != null && <div className="au-panel__meta">{meta}</div>}
      </>
    ) : null;
  return (
    <Root
      {...rest}
      ref={ref}
      className={cn(
        'au-panel',
        'au-panel--' + variant,
        'au-material--' + material,
        corners && 'au-panel--corners',
        className,
      )}
      style={scales}
      data-interactive={interactive || undefined}
      data-padding={padding}
      data-bordered={bordered}
      data-elevation={elevation}
    >
      {corners && (
        <>
          <span className="au-panel__corner au-panel__corner--top-left" aria-hidden="true" />
          <span className="au-panel__corner au-panel__corner--top-right" aria-hidden="true" />
          <span className="au-panel__corner au-panel__corner--bottom-left" aria-hidden="true" />
          <span className="au-panel__corner au-panel__corner--bottom-right" aria-hidden="true" />
        </>
      )}
      {heading != null && <header className="au-panel__header">{heading}</header>}
      <div className="au-panel__content">{children}</div>
      {footer != null && <footer className="au-panel__footer">{footer}</footer>}
    </Root>
  );
});
