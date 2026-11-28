import './visual-spec.css';

type StatusKey = 'success' | 'warning' | 'danger' | 'info';

const STATUS: Array<{ key: StatusKey; label: string; glyph: string }> = [
  { key: 'success', label: 'Success', glyph: '✓' },
  { key: 'warning', label: 'Warning', glyph: '!' },
  { key: 'danger', label: 'Danger', glyph: '×' },
  { key: 'info', label: 'Info', glyph: 'i' },
];

const IMAGES: Array<{ src: string; alt: string; label: string }> = [
  { src: '/prototype/portrait.svg', alt: '雨窗前的档案人物肖像原型', label: 'Portrait' },
  { src: '/prototype/landscape.svg', alt: '暮色海岸与远处城市的风景原型', label: 'Landscape' },
  { src: '/prototype/illustration.svg', alt: '植物与拱窗的插画原型', label: 'Illustration' },
];

function StatusBlock() {
  return (
    <div className="pg-vs-themes">
      {(['dark', 'light'] as const).map((theme) => (
        <div className="pg-vs-theme" data-theme={theme} key={theme}>
          <div className="pg-vs-theme__head">
            <span className="pg-vs-kicker">{theme === 'dark' ? 'INK ARCHIVAL' : 'PARCHMENT'}</span>
            <span className="pg-vs-theme__label">{theme === 'dark' ? '暗色主题' : '亮色主题'}</span>
          </div>

          <div className="pg-vs-badges" aria-label={`${theme} 状态徽标`}>
            {STATUS.map((s) => (
              <span className={`pg-vs-badge pg-vs-badge--${s.key}`} key={s.key}>
                <span className="pg-vs-badge__dot" aria-hidden="true" />
                {s.label}
              </span>
            ))}
          </div>

          <div className="pg-vs-alerts">
            {STATUS.map((s) => (
              <div className={`pg-vs-alert pg-vs-alert--${s.key}`} key={s.key} role="status">
                <span className="pg-vs-alert__glyph" aria-hidden="true">
                  {s.glyph}
                </span>
                <div className="pg-vs-alert__body">
                  <strong>{s.label}</strong>
                  <span>
                    {s.key === 'success' && '档案已归档，索引已更新。'}
                    {s.key === 'warning' && '纸张酸化，建议安排修复。'}
                    {s.key === 'danger' && '归档失败，请检查存储连接。'}
                    {s.key === 'info' && '本卷宗将于明日开放调阅。'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pg-vs-toasts">
            {STATUS.map((s) => (
              <div className={`pg-vs-toast pg-vs-toast--${s.key}`} key={s.key}>
                <span className="pg-vs-toast__mark" aria-hidden="true">
                  {s.glyph}
                </span>
                <div className="pg-vs-toast__body">
                  <strong>{s.label}</strong>
                  <span>{s.key === 'danger' ? '导出失败，可重试。' : '操作已完成。'}</span>
                </div>
                <button className="pg-vs-toast__close" type="button" aria-label="关闭通知">
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="pg-vs-disabled" aria-label="禁用态对比">
            <span className="pg-vs-kicker">DISABLED</span>
            <button type="button" disabled>
              已归档
            </button>
            <span className="pg-vs-disabled__field">AR-1972-031</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function EditorialPanel() {
  return (
    <div className="pg-vs-themes">
      {(['dark', 'light'] as const).map((theme) => (
        <div className="pg-vs-theme" data-theme={theme} key={theme}>
          <div className="pg-vs-theme__head">
            <span className="pg-vs-kicker">{theme === 'dark' ? 'INK ARCHIVAL' : 'PARCHMENT'}</span>
            <span className="pg-vs-theme__label">
              {theme === 'dark' ? 'Default / Editorial · 暗' : 'Default / Editorial · 亮'}
            </span>
          </div>
          <div className="pg-vs-panel-pair">
            <article className="pg-vs-panel pg-vs-panel--default">
              <h3>馆藏摘要</h3>
              <p>
                本卷收录 1972 年入藏的书信、票据与照片，共 31
                件。内容涉及城市雨夜、私人通信与早期影像记录。
              </p>
              <footer>AR-1972-031</footer>
            </article>

            <article className="pg-vs-panel pg-vs-panel--editorial">
              <div className="pg-vs-editorial__eyebrow">
                <span>ARCHIVE / 1972</span>
                <span>VOL. 03</span>
              </div>
              <h3>雨夜来信</h3>
              <div className="pg-vs-editorial__meta">
                <span>AR-1972-031</span>
                <span>1972.11.03</span>
                <span>PRIVATE CORRESPONDENCE</span>
              </div>
              <div className="pg-vs-editorial__rule" />
              <p>
                一封带有水渍的未署名信件。纸张边缘有轻微酸化，折痕处的墨迹已经晕开；随信附有一张未标注日期的街景照片。
              </p>
              <div className="pg-vs-editorial__note">
                <span>保存状况</span>
                <span>纸张轻度酸化 · 边缘磨损 · 图像褪色</span>
              </div>
              <footer>
                <span>最后复核 1984.06.17</span>
                <span>ARCHIVE DEPT.</span>
              </footer>
            </article>
          </div>
        </div>
      ))}
    </div>
  );
}

function ImageTreatment() {
  return (
    <div className="pg-vs-image-grid" role="list">
      {IMAGES.map((image) => (
        <div className="pg-vs-image-row" key={image.src}>
          <div className="pg-vs-image-label">
            <span className="pg-vs-kicker">SOURCE</span>
            <strong>{image.label}</strong>
            <span>{image.alt}</span>
          </div>
          {(['original', 'archival', 'film'] as const).map((treatment) => (
            <figure
              className={`pg-vs-image pg-vs-image--${treatment}`}
              key={treatment}
              role="listitem"
            >
              <div className="pg-vs-image__media">
                <img src={image.src} alt={`${image.alt} · ${treatment}`} />
                <span className="pg-vs-image__grain" aria-hidden="true" />
                <span className="pg-vs-image__vignette" aria-hidden="true" />
                <span className="pg-vs-image__glow" aria-hidden="true" />
              </div>
              <figcaption>
                {treatment === 'original' && 'Original'}
                {treatment === 'archival' && 'Archival · 轻微褪色 / 极轻颗粒 / 无暗角'}
                {treatment === 'film' && 'Film · 细微色偏 / 轻颗粒 / 轻暗角'}
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}

function FilmHoles({ count }: { count: number }) {
  return (
    <div className="pg-vs-film__rail" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span className="pg-vs-film__hole" key={i} />
      ))}
    </div>
  );
}

function FilmFrameSamples() {
  return (
    <div className="pg-vs-film-grid">
      <div className="pg-vs-film-top">
        <figure className="pg-vs-film-sample pg-vs-film-sample--baseline">
          <img
            className="pg-vs-film-baseline"
            src="/prototype/landscape.svg"
            alt="未加胶片画框的风景基准图"
          />
          <figcaption>No frame · baseline</figcaption>
        </figure>

        <figure className="pg-vs-film-sample pg-vs-film-sample--lg">
          <div className="pg-vs-film">
            <FilmHoles count={12} />
            <div className="pg-vs-film__media">
              <img src="/prototype/landscape.svg" alt="暮色海岸风景的胶片画框原型" />
              <div className="pg-vs-film__meta">
                <span>FRAME 001</span>
                <span>ARCHIVE FILM</span>
              </div>
            </div>
            <FilmHoles count={12} />
          </div>
          <figcaption>Large · 完整齿孔 / 边框 / 帧号</figcaption>
        </figure>
      </div>

      <div className="pg-vs-film-sizes">
        <figure className="pg-vs-film-sample pg-vs-film-sample--md">
          <div className="pg-vs-film">
            <FilmHoles count={9} />
            <div className="pg-vs-film__media">
              <img src="/prototype/portrait.svg" alt="人物肖像的胶片画框原型" />
              <div className="pg-vs-film__meta">
                <span>FRAME 002</span>
              </div>
            </div>
            <FilmHoles count={9} />
          </div>
          <figcaption>Medium · 齿孔简化 / 保留帧号</figcaption>
        </figure>

        <figure className="pg-vs-film-sample pg-vs-film-sample--sm">
          <div className="pg-vs-film">
            <FilmHoles count={6} />
            <div className="pg-vs-film__media">
              <img src="/prototype/illustration.svg" alt="插画的胶片画框原型" />
            </div>
            <FilmHoles count={6} />
          </div>
          <figcaption>Small · 隐藏帧号 / 减少齿孔</figcaption>
        </figure>

        <figure className="pg-vs-film-sample pg-vs-film-sample--xs">
          <div className="pg-vs-film">
            <FilmHoles count={4} />
            <div className="pg-vs-film__media">
              <img src="/prototype/illustration.svg" alt="极小尺寸胶片边框原型" />
            </div>
            <FilmHoles count={4} />
          </div>
          <figcaption>XSmall · 退化为简单边框</figcaption>
        </figure>
      </div>
    </div>
  );
}

export function VisualSpecPage() {
  return (
    <div className="pg-visual-spec">
      <header className="pg-vs-header">
        <span className="pg-vs-kicker">VISUAL DECISIONS · PROTOTYPE</span>
        <h2 className="pg-heading">状态色 / Editorial Panel / Image Treatment / FilmFrame</h2>
        <p className="pg-note">
          仅用于视觉评审的 Playground 原型。所有颜色、边框与处理参数均在本页局部声明，不修改组件库
          Token。
        </p>
      </header>

      <section className="pg-vs-section" data-shot="status-colors">
        <div className="pg-vs-section__head">
          <div>
            <span className="pg-vs-kicker">01 · STATUS COLORS</span>
            <h3>Badge / Alert / Toast</h3>
          </div>
          <p>同一组语义色在暗色与亮色主题下的组件对比。状态色只用于小面积。</p>
        </div>
        <StatusBlock />
      </section>

      <section className="pg-vs-section" data-shot="panel-editorial">
        <div className="pg-vs-section__head">
          <div>
            <span className="pg-vs-kicker">02 · PANEL EDITORIAL</span>
            <h3>Default vs Editorial</h3>
          </div>
          <p>区别来自信息组织与留白，而不是颜色、角饰或阴影。</p>
        </div>
        <EditorialPanel />
      </section>

      <section className="pg-vs-section" data-shot="image-treatment">
        <div className="pg-vs-section__head">
          <div>
            <span className="pg-vs-kicker">03 · IMAGE TREATMENT</span>
            <h3>Original / Archival / Film</h3>
          </div>
          <p>同一组图片、同一尺寸；只改变处理预设。注意主体色彩是否仍然保留。</p>
        </div>
        <ImageTreatment />
      </section>

      <section className="pg-vs-section" data-shot="film-frame">
        <div className="pg-vs-section__head">
          <div>
            <span className="pg-vs-kicker">04 · FILM FRAME</span>
            <h3>尺寸与齿孔降级</h3>
          </div>
          <p>画框不处理图片本身；Image Treatment 在这里默认关闭，便于判断框架是否克制。</p>
        </div>
        <FilmFrameSamples />
      </section>
    </div>
  );
}
