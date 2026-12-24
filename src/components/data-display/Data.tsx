import { forwardRef, type CSSProperties } from 'react';
import { cn } from '../../foundations/utilities/cn';
import { Panel } from './Panel';
import { Skeleton } from '../general';
import type {
  CardProps,
  ListProps,
  DescriptionsProps,
  TimelineProps,
  EmptyProps,
  StatisticProps,
} from './contracts';
export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  {
    as = 'article',
    orientation = 'vertical',
    title,
    subtitle,
    media,
    headerActions,
    description,
    actions,
    footer,
    headingLevel = 3,
    selected,
    children,
    className,
    ...rest
  },
  ref,
) {
  const Heading = ('h' + headingLevel) as 'h3';
  return (
    <Panel
      {...rest}
      as={as}
      ref={ref}
      className={cn('au-card', className)}
      data-axis={orientation}
      data-selected={selected}
      footer={footer}
    >
      {media != null && <div className="au-card__media">{media}</div>}
      <div className="au-card__body">
        {(title != null || headerActions != null) && (
          <div className="au-card__heading">
            {title != null && <Heading className="au-panel__title">{title}</Heading>}
            {headerActions}
          </div>
        )}
        {subtitle != null && <div className="au-card__subtitle">{subtitle}</div>}
        {description != null && <div className="au-card__description">{description}</div>}
        {children}
        {actions != null && <div className="au-card__actions">{actions}</div>}
      </div>
    </Panel>
  );
});
export const List = forwardRef<HTMLUListElement, ListProps>(function List(
  { items, empty, variant = 'divided', size = 'md', className, ...rest },
  ref,
) {
  return (
    <ul
      {...rest}
      ref={ref}
      data-size={size}
      className={cn('au-list', 'au-list--' + variant, className)}
    >
      {items.length === 0 && empty != null && <li>{empty}</li>}
      {items.map((x) => {
        const content = (
          <>
            {x.leading}
            <span className="au-list__text">
              {x.title}
              {x.description != null && <small>{x.description}</small>}
            </span>
            {x.trailing}
          </>
        );
        return (
          <li key={x.id} data-selected={x.selected}>
            {x.href && !x.disabled ? (
              <a href={x.href} onClick={x.onClick} aria-current={x.selected}>
                {content}
              </a>
            ) : (
              <span aria-disabled={x.disabled}>{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
});
export const Descriptions = forwardRef<HTMLDListElement, DescriptionsProps>(function Descriptions(
  {
    items,
    variant = 'default',
    separated = true,
    columns = 3,
    layout = 'horizontal',
    bordered,
    size = 'md',
    labelWidth,
    colon = false,
    className,
    style,
    ...rest
  },
  ref,
) {
  return (
    <dl
      {...rest}
      ref={ref}
      data-size={size}
      data-layout={layout}
      data-bordered={bordered}
      data-separated={separated}
      className={cn('au-descriptions', 'au-descriptions--' + variant, className)}
      style={{ '--au-columns': columns, ...style } as CSSProperties}
    >
      {items.map((item, i) => (
        <div
          key={item.id ?? i}
          style={
            {
              '--au-span': Math.min(columns, Math.max(1, Math.floor(item.span ?? 1))),
            } as CSSProperties
          }
        >
          <dt style={{ width: layout === 'horizontal' ? labelWidth : undefined }}>
            {item.label}
            {colon && <span aria-hidden>：</span>}
          </dt>
          <dd>{item.children}</dd>
        </div>
      ))}
    </dl>
  );
});
export const Empty = forwardRef<HTMLDivElement, EmptyProps>(function Empty(
  {
    title = '暂无内容',
    description,
    image,
    action,
    variant = 'default',
    size = 'md',
    className,
    children,
    ...rest
  },
  ref,
) {
  return (
    <div
      {...rest}
      ref={ref}
      data-size={size}
      className={cn('au-empty', 'au-empty--' + variant, className)}
    >
      {image}
      <strong>{title}</strong>
      {description != null && <div>{description}</div>}
      {children}
      {action}
    </div>
  );
});
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { items, variant = 'solid', size = 'md', className, ...rest },
  ref,
) {
  const labels = {
    default: '',
    complete: '已完成',
    current: '当前',
    error: '错误',
    pending: '待处理',
  };
  return (
    <ol
      {...rest}
      ref={ref}
      data-size={size}
      className={cn('au-timeline', 'au-timeline--' + variant, className)}
    >
      {items.map(({ id, title, timestamp, description, dateTime, status = 'default', icon }, i) => (
        <li
          key={id ?? i}
          data-status={status}
          aria-current={status === 'current' ? 'step' : undefined}
        >
          <span className="au-timeline__dot" aria-hidden>
            {icon ?? (status === 'complete' ? '✓' : status === 'error' ? '!' : '·')}
          </span>
          <span className="au-timeline__status">{labels[status]}</span>
          {timestamp != null &&
            (dateTime ? <time dateTime={dateTime}>{timestamp}</time> : <small>{timestamp}</small>)}
          <div>{title}</div>
          {description != null && <small>{description}</small>}
        </li>
      ))}
    </ol>
  );
});
export const Statistic = forwardRef<HTMLDivElement, StatisticProps>(function Statistic(
  {
    title,
    value,
    precision,
    prefix,
    suffix,
    formatter,
    trend,
    trendLabel,
    tone = 'neutral',
    size = 'md',
    loading,
    className,
    ...rest
  },
  ref,
) {
  const output = () =>
    formatter
      ? formatter(value)
      : typeof value === 'number'
        ? Number.isFinite(value)
          ? precision != null
            ? value.toFixed(Math.min(20, Math.max(0, precision)))
            : value
          : '—'
        : value;
  return (
    <div
      {...rest}
      ref={ref}
      className={cn('au-statistic', className)}
      data-size={size}
      data-tone={tone}
      aria-busy={loading}
    >
      {title != null && <div>{title}</div>}
      {loading ? (
        <Skeleton />
      ) : (
        <>
          <strong>
            {prefix}
            {output()}
            {suffix}
          </strong>
          {trend && (
            <small>
              <span aria-hidden>{{ up: '↑', down: '↓', flat: '→' }[trend]}</span>{' '}
              {trendLabel ?? { up: '上升', down: '下降', flat: '持平' }[trend]}
            </small>
          )}
        </>
      )}
    </div>
  );
});
