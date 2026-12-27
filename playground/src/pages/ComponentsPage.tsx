import { SideMenuDemo } from './SideMenuDemo';
import { ArtDemo } from './ArtDemo';
import { frame, FrameDemo } from './FrameDemo';
import { reading, ReadingDemo } from './ReadingDemo';
import { submission, SubmissionDemo } from './SubmissionDemo';
import { StudioDemo, links, layouts, controls, views } from './StudioDemo';
import { ArchiveDemo, archiveExamples } from './ArchiveDemo';
import { CollectionDemo, commands, routes, dataViews } from './CollectionDemo';
import { OverlayDemo, overlayExamples } from './OverlayDemo';
import { useState } from 'react';
import {
  ImageBackground,
  Avatar,
  FontScope,
  type FontPreset,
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
import { studies, studyKeys, type Study } from './studies';
import { applyTheme } from './theme';
import { FormDemo, formExamples } from './FormDemo';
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

const groups = [
  { label: '字体与成像', title: 'M8 / 美术系统', entries: links(['FontScope', 'ImageBackground']) },
  { label: '页面结构', title: 'M7 / 应用布局', entries: links([...frame, 'SideMenu']) },
  { label: '校阅工具', title: 'M6 / 数据与交互', entries: links(reading) },
  { label: '征稿设置', title: 'M5 / 复合表单', entries: links(submission) },
  { label: '布局索引', title: '布局', entries: links(layouts) },
  { label: '输入与选择', title: '输入与选择', entries: links(controls) },
  { label: '展示和操作', title: '展示和操作', entries: links(views) },
  {
    label: '装饰与目录',
    title: '装饰与目录',
    entries: archiveExamples.filter(([slug]) =>
      ['archive-stamp', 'archive-index', 'archive-cover', 'film-frame'].includes(slug),
    ),
  },
  { label: '浮层索引', title: 'M3 / 浮层', entries: overlayExamples },
  { label: '反馈索引', title: 'M3 / 菜单与反馈', entries: commands },
  { label: '导航索引', title: 'M3 / 导航', entries: routes },
  { label: '数据索引', title: 'M3 / 数据展示', entries: dataViews },
  { label: '表单索引', title: 'M2 / 表单', entries: formExamples },
  { label: '组件索引', title: 'M1 / 基础', entries: specimens },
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

export function ComponentsPage({
  active,
  study,
  onStudyChange,
}: {
  active?: string;
  study: Study;
  onStudyChange: (value: Study) => void;
}) {
  const [globalFont, applyFont] = useState(false);
  const [fonts, selectFonts] = useState<Partial<Record<'light' | 'dark', FontPreset>>>({});
  const [reduced, reduce] = useState(false);
  const [showArt, setShowArt] = useState(true);
  const scene = studies[study];
  const [saved, setSaved] = useState(false);
  const [tag, setTag] = useState(true);
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light');
  const theme = light ? 'light' : 'dark';
  const preset = fonts[theme] ?? (import.meta.env.PROD ? 2 : 1);
  const [page, setPage] = useState(1);
  function choose(next: Study) {
    onStudyChange(next);
    setLight(document.documentElement.dataset.theme === 'light');
  }
  function changeTheme() {
    applyTheme(light ? 'dark' : 'light');
    setLight(!light);
  }
  return (
    <FontScope
      preset={globalFont ? preset : 1}
      motion={globalFont && reduced ? 'reduced' : 'system'}
      className="pg-page pg-specimens"
      data-study={study}
    >
      <header className="pg-specimens__header">
        <div className="pg-specimens__heading">
          <Typography variant="label" tone="secondary">
            ARCHIVE UI / COMPONENTS
          </Typography>
          <Typography as="h1" variant="display">
            组件图录
          </Typography>
          <Typography as="p" variant="title" italic tone="gold">
            {scene.english}
          </Typography>
        </div>
        {showArt && <img className="pg-specimens__art" src={scene.image} alt={scene.alt} />}
      </header>
      <div className="pg-specimens__tools">
        <div className="pg-specimens__row" role="group" aria-label="参考画稿">
          {studyKeys.map((key) => (
            <Button
              key={key}
              variant="ghost"
              size="sm"
              aria-pressed={study === key}
              onClick={() => choose(key)}
            >
              {studies[key].name}
            </Button>
          ))}
        </div>
        <div className="pg-specimens__row">
          <Button size="sm" variant="ghost" onClick={() => setShowArt(!showArt)}>
            {showArt ? '收起插画' : '显示插画'}
          </Button>
          <Button size="sm" variant="outline" onClick={changeTheme}>
            {light ? '切换到暗色' : '切换到亮色'}
          </Button>
        </div>
      </div>
      <div className="pg-specimens__row pg-jump">
        <a href="#components/font-scope">字体与调色</a>
        <a href="#components/container">内容工作台</a>
        <a href="#components/input-group">征稿设置</a>
        <a href="#components/image-preview">样张校阅</a>
        <a href="#components/layout">阅读布局</a>
        <a href="#components/archive-header">图文合订本</a>
        <a href="#components/table">录音目录</a>
        <a href="#components/card">图像样张</a>
        <a href="#components/popover">浮层演示</a>
        <a href="#components/form-field">表单演示</a>
        <a href="#components/typography">基础组件</a>
        <a href="#components/panel">材质对照</a>
      </div>
      <div className="pg-specimens__layout">
        <aside className="pg-catalogue-index">
          {groups.map(({ label, title, entries }) => (
            <nav key={label} className="pg-index" aria-label={label}>
              <Typography variant="label" tone="secondary">
                {title}
              </Typography>
              {entries.map(([slug, name], i) => (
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
          ))}
        </aside>
        <div className="pg-page pg-specimens__examples">
          <StudioDemo />
          <SubmissionDemo />
          <ReadingDemo study={study} art={showArt} active={active} />
          <SideMenuDemo />
          <FrameDemo key={study} study={study} art={showArt} />
          <ArtDemo
            study={study}
            art={showArt}
            preset={preset}
            choose={(v) => selectFonts({ ...fonts, [theme]: v })}
            globalFont={globalFont}
            applyFont={applyFont}
            reduced={reduced}
            reduce={reduce}
          />
          <ImageBackground
            id="components/image-background"
            src={showArt ? scene.image : ''}
            minHeight="22rem"
          >
            <Typography variant="label" tone="secondary">
              IMAGE BACKGROUND / 01
            </Typography>
            <Typography as="h2" variant="heading">
              {scene.title}
            </Typography>
            <Typography italic tone="gold">
              {scene.english}
            </Typography>
            <Typography style={{ maxWidth: '14em', marginBlock: 'var(--au-space-lg)' }}>
              {scene.caption}
            </Typography>
            <Button
              variant="outline"
              onClick={() => {
                window.location.hash = 'components/font-scope';
              }}
            >
              查看调色对照 →
            </Button>
          </ImageBackground>
          <OverlayDemo />
          <CollectionDemo study={study} art={showArt} />
          <FormDemo />
          <ArchiveDemo study={study} art={showArt} active={active} />
          <Divider label="M1 · 基础组件" />
          <div className="pg-specimens__grid">
            <section id="components/typography" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Typography
              </Typography>
              <div className="pg-specimens__stack">
                <Typography variant="label" tone="gold">
                  {study === 'salt' ? 'FIELD NOTES / 12:09' : 'FIELD NOTES / 03:17'}
                </Typography>
                <Typography variant="heading" as="h3">
                  {scene.title}
                </Typography>
                <Typography variant="body" truncate={2}>
                  {scene.caption}
                  {study === 'salt'
                    ? '远处的白鸟飞过时，他在记录纸上描下了线的形状。'
                    : '她把手放到了开关上。雨声里，远处那一点光忽然熄灭了。'}
                </Typography>
                <div className="pg-specimens__row">
                  <Typography variant="numeric" as="time" dateTime="1972-11-03" tone="secondary">
                    1972.11.03
                  </Typography>
                  <Typography variant="caption" tone="secondary">
                    {study === 'salt' ? '勘测笔记' : '海岸台值班手记'}
                  </Typography>
                </div>
              </div>
            </section>
            <section id="components/divider" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Divider
              </Typography>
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
            </section>
            <Panel id="components/button" title="Button">
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  <Button onClick={() => setPage(1)}>首页</Button>
                  <Button variant="outline" onClick={() => setPage((p) => p + 1)}>
                    下一页
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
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
                  <Button
                    size="lg"
                    tone="accent"
                    aria-pressed={saved}
                    onClick={() => setSaved(!saved)}
                  >
                    {saved ? '取消收藏' : '收藏'}
                  </Button>
                  <Button tone="danger" disabled>
                    删除
                  </Button>
                  <Button variant="ghost" loading loadingText="提交中">
                    提交
                  </Button>
                </div>
                <Button variant="outline" fullWidth disabled>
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
                          aria-label={['小号书签', '收藏内容', '圆形书签'][i]}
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
                    每条记录都有唯一编号。提交反馈时，请注明编号、修改日期和相关内容。
                  </Tooltip>
                </div>
              </div>
            </Panel>
            <section id="components/avatar" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Avatar · Badge
              </Typography>
              <div className="pg-specimens__stack">
                <div className="pg-specimens__row">
                  <Avatar name="张岱" size="sm" />
                  <Badge dot label="在线" tone="success">
                    <Avatar name="Ada Lovelace" />
                  </Badge>
                  <Badge count={128} label="未读信件" tone="danger">
                    <Avatar
                      src={showArt ? scene.image : undefined}
                      size="lg"
                      shape="square"
                      name="馆员"
                    />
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
            </section>
            <section id="components/tag" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Tag
              </Typography>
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
                  <Tag style={{ maxWidth: '10em' }}>第七次资料文献修订版附录</Tag>
                </div>
              </div>
            </section>
            <section id="components/spinner" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Spinner
              </Typography>
              <div className="pg-specimens__row">
                <Spinner size="sm" tone="muted" />
                <Spinner tone="accent" />
                <Spinner tone="gold" size="lg" aria-hidden />
                正在查看资料…
              </div>
            </section>
            <section id="components/skeleton" className="pg-example">
              <Typography variant="title" as="h2" italic tone="secondary">
                Skeleton
              </Typography>
              <div className="pg-specimens__loading" aria-busy="true" aria-label="正在加载记录">
                <Skeleton variant="circle" width={40} />
                <Skeleton lines={3} />
                <Skeleton variant="rect" height={64} width={64} animation="none" />
              </div>
            </section>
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
              <p>短纤维在侧光中显出纹路。明暗样张与纹理强度可在 Materials 页查看。</p>
            </Panel>
            <Panel material="film">
              <p>胶片 · 乳剂亮度图与镜头暗角</p>
            </Panel>
          </div>
        </div>
      </div>
    </FontScope>
  );
}
