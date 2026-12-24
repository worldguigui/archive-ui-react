import { useState } from 'react';
import {
  ArchiveHeader,
  ArchiveCard,
  ArchiveCover,
  ArchiveIndex,
  ArchiveMetadata,
  ArchivePanel,
  ArchiveStamp,
  FilmFrame,
  Button,
  Image,
  Tag,
  Typography,
  type FilmFrameSize,
} from 'archive-ui-react';
import { studies, type Study } from './studies';

export const archiveExamples = [
  ['archive-header', 'ArchiveHeader'],
  ['archive-cover', 'ArchiveCover'],
  ['archive-panel', 'ArchivePanel'],
  ['archive-stamp', 'ArchiveStamp'],
  ['archive-metadata', 'ArchiveMetadata'],
  ['archive-index', 'ArchiveIndex'],
  ['archive-card', 'ArchiveCard'],
  ['film-frame', 'FilmFrame'],
] as const;

export function ArchiveDemo({
  study,
  art,
  active,
}: {
  study: Study;
  art: boolean;
  active?: string;
}) {
  const scene = studies[study];
  const salt = study === 'salt';
  const other = salt ? studies.radio : studies.salt;
  const [saved, keep] = useState(false);
  const [size, resize] = useState<FilmFrameSize>('md');
  const [frame, toggle] = useState(false);
  const entries = [
    ['01', '扉页', 'archive-cover', '001'],
    ['02', '观测摘要', 'archive-metadata', '002'],
    ['03', '关联记录', 'archive-card', '006'],
    ['04', '底片', 'film-frame', '012'],
  ];
  return (
    <section className="pg-archive" aria-label="档案组件">
      <ArchiveHeader
        id="components/archive-header"
        headingLevel={2}
        size="lg"
        title="沿岸观测档案"
        archiveNo="M4 / FIELD ARCHIVES"
        subtitle="海岸电台与盐湖观测站 · 合订本"
        actions={
          <Button variant="outline" size="sm" aria-pressed={frame} onClick={() => toggle(!frame)}>
            封面胶片框
          </Button>
        }
      />
      <div id="components/archive-cover">
        {art ? (
          <ArchiveCover
            src={scene.image}
            alt={scene.alt}
            treatment="archival"
            frame={frame ? 'film' : 'none'}
            ratio="2/1"
            title={scene.title}
            subtitle={scene.english}
            label={salt ? 'PLATE 02 / SALT LAKE' : 'PLATE 01 / COAST'}
            caption={scene.caption}
          />
        ) : (
          <Typography variant="body">{scene.caption}</Typography>
        )}
      </div>
      <ArchivePanel
        id="components/archive-panel"
        archiveNo={salt ? 'SL–1999–02' : 'CR–1999–01'}
        title={salt ? '盐湖测绘日志' : '海岸值班日志'}
        headingLevel={3}
        classification={<Tag variant="archive">观测日志</Tag>}
        date="1999.12.31"
        stamp={
          <ArchiveStamp id="components/archive-stamp" label="已编目" tone="gold" rotate={-6} />
        }
        footer="FIELD NOTES   /   01 — 12"
      >
        <div className="pg-archive__summary">
          <ArchiveMetadata
            id="components/archive-metadata"
            items={[
              { label: '记录地点', value: salt ? '盐湖北岸' : '东岸灯塔' },
              { label: '当地时间', value: salt ? '12:09' : '03:17' },
              { label: '记录方式', value: salt ? '现场速写' : '磁带录音' },
              { label: '页数', value: '12 页' },
            ]}
          />
          <ArchiveIndex
            id="components/archive-index"
            title="卷内目录"
            entries={entries.map(([number, label, id, locator]) => ({
              id,
              label,
              number,
              locator,
              href: '#components/' + id,
              active: active === id,
            }))}
          />
        </div>
      </ArchivePanel>
      <ArchiveCard
        id="components/archive-card"
        orientation="horizontal"
        material="plain"
        title={salt ? '电台夜班摘录' : '盐湖测绘摘录'}
        archiveNo={salt ? 'CR–1999–01' : 'SL–1999–02'}
        summary={other.caption}
        subtitle="关联记录"
        selected={saved}
        cover={art ? <Image src={other.image} alt={other.alt} ratio="4/3" /> : undefined}
        stamp={
          <ArchiveStamp
            label={saved ? '已收藏' : '副本'}
            variant="block"
            tone={saved ? 'gold' : 'neutral'}
            size="sm"
          />
        }
        actions={
          <Button size="sm" variant="ghost" aria-pressed={saved} onClick={() => keep(!saved)}>
            {saved ? '取消收藏副本' : '收藏副本'}
          </Button>
        }
      />
      <div id="components/film-frame" className="pg-archive__film">
        <div className="pg-specimens__stack">
          <Typography variant="title" as="h3">
            底片样张
          </Typography>
          <Typography variant="body" tone="secondary">
            同一张底片在小尺寸下收起帧号，极小尺寸只保留边框。
          </Typography>
          <div className="pg-specimens__row" role="group" aria-label="胶片框尺寸">
            {(['xs', 'sm', 'md', 'lg'] as const).map((key) => (
              <Button
                key={key}
                size="sm"
                variant={key === size ? 'solid' : 'ghost'}
                aria-pressed={key === size}
                onClick={() => resize(key)}
              >
                {key.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
        <FilmFrame size={size} frameNo="35 MM · 012">
          {art ? (
            <Image src={scene.image} alt={scene.alt} treatment="film" ratio="16/10" />
          ) : (
            <div className="pg-archive__blank">012</div>
          )}
        </FilmFrame>
      </div>
    </section>
  );
}
