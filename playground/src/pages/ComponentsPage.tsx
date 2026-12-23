import { useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Divider,
  IconButton,
  Panel,
  Skeleton,
  Spinner,
  Tag,
  Tooltip,
  Typography,
} from 'archive-ui-react';
import { CatalogueCover } from './CatalogueCover';
import './components-page.css';

const specimens = [
  ['typography', 'Typography'],
  ['divider', 'Divider'],
  ['button', 'Button'],
  ['icon-button', 'IconButton'],
  ['tooltip', 'Tooltip'],
  ['avatar', 'Avatar'],
  ['badge', 'Badge'],
  ['tag', 'Tag'],
  ['spinner', 'Spinner'],
  ['skeleton', 'Skeleton'],
  ['panel', 'Panel'],
];

function Bookmark({ filled = false }: { filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M5 3h14v18l-7-5-7 5z" />
    </svg>
  );
}

export function ComponentsPage({ active }: { active?: string }) {
  const [saved, setSaved] = useState(false);
  const [tag, setTag] = useState(true);
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light');
  const [page, setPage] = useState(1);
  function changeTheme() {
    document.documentElement.dataset.theme = light ? 'dark' : 'light';
    setLight(!light);
  }
  return (
    <div className="pg-page pg-specimens">
      <CatalogueCover>
        <Button size="sm" variant="outline" tone="gold" onClick={changeTheme}>
          {light ? '切换到暗色档案' : '切换到亮色羊皮纸'}
        </Button>
      </CatalogueCover>
      <div className="pg-specimens__layout">
        <nav className="pg-index" aria-label="组件索引">
          <Typography variant="label" tone="secondary">
            目录 / INDEX
          </Typography>
          {specimens.map(([slug, name], i) => (
            <a
              key={slug}
              href={'#components/' + slug}
              aria-current={active === slug ? 'location' : undefined}
            >
              <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              {name}
            </a>
          ))}
        </nav>
        <div className="pg-page pg-specimens__examples">
          <div className="pg-specimens__grid">
            <Panel id="components/typography" title="Typography">
              <div className="pg-specimens__stack">
                <Typography variant="label" tone="gold">
                  FIELD NOTES · VOL. III
                </Typography>
                <Typography variant="heading" as="h4">
                  雨夜来信
                </Typography>
                <Typography variant="body" truncate={2}>
                  车站的大钟停在九点一刻。信封没有署名，邮戳上的日期却比今天晚了整整一年。夹在信纸里的车票已经褪色，背面还能辨出一行铅笔字。
                </Typography>
                <Typography variant="caption" tone="secondary" italic>
                  摘自第三卷，手稿第 17 页
                </Typography>
                <Typography variant="numeric" as="time" dateTime="1972-11-03">
                  1972.11.03
                </Typography>
              </div>
            </Panel>
            <Panel id="components/divider" title="Divider">
              <div className="pg-specimens__stack">
                <Divider label="卷首" labelPosition="start" tone="metal" />
                <Divider variant="dashed" />
                <Divider variant="etch" label="附录" />
                <Divider variant="dotted" thickness="emphasis" tone="accent" />
                <Divider label="卷末" labelPosition="end" tone="metal" />
                <div className="pg-specimens__row">
                  <Typography variant="caption">上一卷</Typography>
                  <Divider orientation="vertical" tone="metal" />
                  <Typography variant="caption">下一卷</Typography>
                </div>
              </div>
            </Panel>
            <Panel id="components/button" title="Button">
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  <Button size="sm" onClick={() => setPage(1)}>
                    首页
                  </Button>
                  <Button variant="outline" tone="gold" onClick={() => setPage((p) => p + 1)}>
                    下一页
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    上一页
                  </Button>
                  <Button variant="link" onClick={() => setPage(1)}>
                    第 {page} 页
                  </Button>
                </div>
                <div className="pg-specimens__row">
                  <Button tone="accent" onClick={() => setSaved(!saved)}>
                    {saved ? '取消收藏' : '收藏'}
                  </Button>
                  <Button tone="danger" disabled>
                    删除
                  </Button>
                  <Button loading loadingText="归档中">
                    提交
                  </Button>
                </div>
                <Button fullWidth disabled>
                  暂不可用
                </Button>
              </div>
            </Panel>
            <Panel
              id="components/icon-button"
              title="IconButton · Tooltip"
              footer="悬停或用 Tab 聚焦，按 Escape 收起说明"
            >
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  {(['sm', 'md', 'lg'] as const).map((size, i) => (
                    <Tooltip
                      key={size}
                      placement={i === 1 ? 'top' : 'bottom'}
                      trigger={
                        <IconButton
                          aria-label={['小号书签', '收藏档案', '圆形书签'][i]}
                          aria-pressed={saved}
                          size={size}
                          variant={i === 0 ? 'ghost' : i === 1 ? 'outline' : 'solid'}
                          shape={i === 2 ? 'circle' : 'square'}
                          tone="gold"
                          onClick={() => setSaved(!saved)}
                        >
                          <Bookmark filled={saved} />
                        </IconButton>
                      }
                    >
                      {saved ? '从收藏夹移除' : '加入收藏夹'}
                    </Tooltip>
                  ))}
                  <Divider orientation="vertical" tone="metal" decorative />
                  <IconButton loading aria-label="正在保存">
                    <Bookmark />
                  </IconButton>
                  <IconButton disabled aria-label="不可收藏">
                    <Bookmark />
                  </IconButton>
                </div>
                <div id="components/tooltip">
                  <Tooltip
                    placement="right"
                    arrow={false}
                    trigger={<Button variant="link">查看长提示</Button>}
                  >
                    每份卷宗都有唯一的馆藏编号。请在申请调阅时注明编号、卷次和所需页码。
                  </Tooltip>
                </div>
              </div>
            </Panel>
            <Panel id="components/avatar" title="Avatar · Badge">
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  <Avatar name="张岱" size="sm" />
                  <Badge dot label="在线" tone="success">
                    <Avatar name="Ada Lovelace" />
                  </Badge>
                  <Badge count={128} label="未读信件" tone="danger">
                    <Avatar src="/prototype/portrait.svg" size="lg" shape="square" name="馆员" />
                  </Badge>
                  <Avatar fallback="?" alt="未知作者" />
                  <Avatar alt="" />
                </div>
                <div className="pg-specimens__row">
                  <Badge id="components/badge" count={0} size="sm" showZero />
                  {(['success', 'warning', 'danger', 'info'] as const).map((tone, i) => (
                    <span className="pg-specimens__status" key={tone}>
                      <Badge count={i + 1} tone={tone} />
                      {['已录入', '待复核', '有误', '备注'][i]}
                    </span>
                  ))}
                </div>
              </div>
            </Panel>
            <Panel id="components/tag" title="Tag">
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  <Tag variant="archive" tone="gold">
                    AR-1972-031
                  </Tag>
                  <Tag variant="solid" tone="accent">
                    内部
                  </Tag>
                  <Tag variant="ghost" icon={<Bookmark />} size="sm">
                    特藏
                  </Tag>
                </div>
                <div className="pg-specimens__row">
                  {tag ? (
                    <Tag onRemove={() => setTag(false)}>雨夜</Tag>
                  ) : (
                    <Button size="sm" onClick={() => setTag(true)}>
                      恢复标签
                    </Button>
                  )}
                  <Tag disabled onRemove={() => setTag(false)}>
                    原件
                  </Tag>
                  <Tag style={{ maxWidth: '10em' }}>第七次馆藏文献修订版附录</Tag>
                </div>
              </div>
            </Panel>
            <Panel id="components/spinner" title="Spinner">
              <div className="pg-specimens__row">
                <Spinner size="sm" tone="muted" />
                <Spinner tone="accent" />
                <Spinner tone="gold" size="lg" aria-hidden />
                正在调阅馆藏…
              </div>
            </Panel>
            <Panel id="components/skeleton" title="Skeleton">
              <div className="pg-specimens__loading" aria-busy="true" aria-label="正在加载档案">
                <Skeleton variant="circle" width={40} />
                <Skeleton lines={3} />
                <Skeleton variant="rect" height={64} width={64} animation="none" />
              </div>
            </Panel>
          </div>
          <Divider label="Panel · 验证组件" variant="etch" />
          <div id="components/panel" className="pg-grid">
            <Panel title="基础 Panel">
              <p>最小验证组件：标题 + 内容 + 底部区域。</p>
            </Panel>
            <Panel title="带 Footer" footer="ARCHIVE UI · Panel">
              <p>通过 footer 属性渲染底部说明区域。</p>
            </Panel>
            <Panel title="纸面材质" material="paper" corners>
              <p>material="paper" 叠加纸张纹理，corners 显示四角装饰。</p>
            </Panel>
            <Panel>
              <p>无标题的纯内容面板。</p>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}
