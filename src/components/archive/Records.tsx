import { forwardRef, useId } from 'react';
import { Card, Panel, Descriptions } from '../data-display';
import { cn } from '../../foundations/utilities/cn';
import type {
  ArchiveHeaderProps,
  ArchiveMetadataProps,
  ArchiveCardProps,
  ArchivePanelProps,
} from './contracts';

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
      <div className="au-archive-header__text">
        {line && (
          <div className="au-archive-header__meta">
            {archiveNo && <span className="au-archive-header__number">{archiveNo}</span>}
            {classification}
            {date != null && <span className="au-archive-header__date">{date}</span>}
            {meta}
          </div>
        )}
        <Title className="au-archive-header__title" id={headingId}>
          {title}
        </Title>
        {subtitle != null && <div className="au-archive-header__subtitle">{subtitle}</div>}
      </div>
      {stamp != null && <div className="au-archive-header__stamp">{stamp}</div>}
      {actions != null && <div className="au-archive-header__actions">{actions}</div>}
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
    <header {...rest} ref={ref} className={cn('au-archive-header', className)} data-size={size}>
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
        className={cn('au-archive-metadata', className)}
        data-separated={separated}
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
      className={cn('au-archive-card', className)}
      material={material}
      padding={size}
      data-size={size}
      media={cover}
      actions={actions}
    >
      <ArchiveHeader
        {...{ archiveNo, title, subtitle, classification, date, stamp, headingLevel, size }}
      />
      {summary != null && <div className="au-archive-card__summary">{summary}</div>}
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
      className={cn('au-archive-panel', className)}
      header={
        <div className="au-archive-header" data-size="lg">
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
