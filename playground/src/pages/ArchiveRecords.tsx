import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import {
  Card,
  Panel,
  Descriptions,
  type Size,
  type SurfaceMaterial,
  type HeadingLevel,
} from '../../../src';
import { cn } from '../../../src/foundations/utilities/cn';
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

// Panel 自带 header。共用题头内容，避免嵌套两个 header。
function Heading({
  headingId,
  title,
  subtitle,
  archiveNo,
  classification,
  meta,
  date,
  stamp,
  actions,
  headingLevel = 3,
}: ArchiveHeaderProps & { headingId?: string }) {
  const Title = ('h' + headingLevel) as 'h3';
  const line = [archiveNo, classification, date, meta].some((value) => value != null);
  return (
    <>
      <div className="pg-archive-header__text">
        {line && (
          <div className="pg-archive-header__meta">
            {archiveNo && <span className="pg-archive-header__number">{archiveNo}</span>}
            {classification}
            {date != null && <span className="pg-archive-header__date">{date}</span>}
            {meta}
          </div>
        )}
        <Title className="pg-archive-header__title" id={headingId}>
          {title}
        </Title>
        {subtitle != null && <div className="pg-archive-header__subtitle">{subtitle}</div>}
      </div>
      {stamp != null && <div className="pg-archive-header__stamp">{stamp}</div>}
      {actions != null && <div className="pg-archive-header__actions">{actions}</div>}
    </>
  );
}

export const ArchiveHeader = forwardRef<HTMLElement, ArchiveHeaderProps>(function ArchiveHeader(
  {
    archiveNo,
    title,
    subtitle,
    classification,
    date,
    meta,
    stamp,
    actions,
    headingLevel,
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  return (
    <header {...rest} ref={ref} className={cn('pg-archive-header', className)} data-size={size}>
      <Heading
        {...{
          archiveNo,
          title,
          subtitle,
          classification,
          date,
          meta,
          stamp,
          actions,
          headingLevel,
        }}
      />
    </header>
  );
});

export const ArchiveMetadata = forwardRef<HTMLDListElement, ArchiveMetadataProps>(
  function ArchiveMetadata({ items, columns = 2, separated = true, className, ...rest }, ref) {
    return (
      <Descriptions
        {...rest}
        ref={ref}
        columns={columns}
        variant="lined"
        className={className}
        separated={separated}
        items={items.map(({ id, label, value }) => ({ id, label, children: value }))}
      />
    );
  },
);

export const ArchiveCard = forwardRef<HTMLElement, ArchiveCardProps>(function ArchiveCard(
  {
    archiveNo,
    title,
    subtitle,
    classification,
    date,
    summary,
    metadata,
    cover,
    stamp,
    actions,
    material = 'paper',
    size = 'md',
    headingLevel = 3,
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <Card
      {...rest}
      ref={ref}
      as="article"
      className={cn('pg-archive-card', className)}
      material={material}
      padding={size}
      data-size={size}
      media={cover}
      actions={actions}
    >
      <ArchiveHeader
        {...{ archiveNo, title, subtitle, classification, date, stamp, headingLevel, size }}
      />
      {summary != null && <div className="pg-archive-card__summary">{summary}</div>}
      {!!metadata?.length && (
        <ArchiveMetadata items={metadata} size={size === 'sm' ? 'sm' : 'md'} />
      )}
      {children}
    </Card>
  );
});

export const ArchivePanel = forwardRef<HTMLElement, ArchivePanelProps>(function ArchivePanel(
  {
    archiveNo,
    title,
    subtitle,
    classification,
    date,
    meta,
    stamp,
    actions,
    material = 'paper',
    headingLevel = 2,
    className,
    ...rest
  },
  ref,
) {
  const headingId = useId();
  return (
    <Panel
      as="section"
      aria-labelledby={headingId}
      {...rest}
      ref={ref}
      material={material}
      className={cn('pg-archive-panel', className)}
      header={
        <div className="pg-archive-header" data-size="lg">
          <Heading
            {...{
              archiveNo,
              title,
              subtitle,
              classification,
              date,
              meta,
              stamp,
              actions,
              headingLevel,
              headingId,
            }}
          />
        </div>
      }
    />
  );
});
