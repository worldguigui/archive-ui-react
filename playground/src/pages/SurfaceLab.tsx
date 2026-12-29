import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  Panel,
  Flex,
  Typography,
  Divider,
  FilmFrame,
  Image,
  Button,
  Stamp,
} from 'archive-ui-react';
import { studies } from './studies';

const materials = ['plain', 'paper', 'film'] as const;
const colors = [
  '#090807',
  '#31251c',
  '#363636',
  '#561d24',
  '#183b29',
  '#172d50',
  '#efe3cb',
  '#f2ebe2',
];
export function SurfaceLab() {
  const [theme, setTheme] = useState('dark');
  const [level, setLevel] = useState('surface');
  const [color, setColor] = useState('#1e1a16');
  const [type, setType] = useState<(typeof materials)[number]>('paper');
  const [texture, setTexture] = useState(100);
  const [light, setLight] = useState(100);
  const [edge, setEdge] = useState(100);
  const [expanded, expand] = useState(false);
  const [reading, read] = useState(false);
  const card = useRef<HTMLElement>(null);
  const stats = useRef<HTMLOutputElement>(null);
  useLayoutEffect(() => {
    const el = card.current!;
    const css = getComputedStyle(el),
      grain = getComputedStyle(el, '::before');
    stats.current!.textContent = [
      type,
      level,
      css.backgroundColor,
      grain.mixBlendMode,
      'α ' + grain.opacity,
      '暗角 ' + getComputedStyle(el, '::after').opacity,
      ...[
        'surface-color',
        'texture-scale',
        'atmosphere-scale',
        'vignette-scale',
        'light-strength',
        'grain-mode',
      ].map((key) => '--au-' + key + ' = ' + css.getPropertyValue('--au-' + key)),
    ].join(' · ');
  });
  const style = {
    '--au-surface-color': level === 'custom' ? color : 'var(--au-color-bg-' + level + ')',
  } as CSSProperties;
  return (
    <main
      data-theme={theme}
      className="au-surface-lab"
      style={
        {
          '--au-texture-scale': texture / 100,
          '--au-atmosphere-scale': light / 100,
          '--au-vignette-scale': edge / 100,
        } as CSSProperties
      }
    >
      <Flex wrap gap="lg" align="center">
        <Typography variant="heading">纸面与光</Typography>
        <label>
          主题{' '}
          <select value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option>dark</option>
            <option>light</option>
          </select>
        </label>
        <label>
          层级{' '}
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            {['canvas', 'surface', 'elevated', 'custom'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          底色{' '}
          <input
            type="color"
            value={color}
            onChange={(e) => {
              setColor(e.target.value);
              setLevel('custom');
            }}
          />
        </label>
        <label>
          材质{' '}
          <select value={type} onChange={(e) => setType(e.target.value as typeof type)}>
            {materials.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        {(
          [
            ['纹理', texture, setTexture],
            ['环境光', light, setLight],
            ['暗角', edge, setEdge],
          ] as const
        ).map(([name, value, set]) => (
          <label key={name}>
            {name}{' '}
            <input type="range" max="200" value={value} onChange={(e) => set(+e.target.value)} />
            {value}%
          </label>
        ))}
        {[0, 100].map((n) => (
          <Button
            key={n}
            variant="outline"
            onClick={() => {
              setTexture(n);
              setLight(n);
              setEdge(n);
            }}
          >
            {n ? '默认强度' : '关闭效果'}
          </Button>
        ))}
      </Flex>
      <output ref={stats} />
      <div className="au-surface-lab__layout">
        <Panel ref={card} style={style} material={type}>
          <Flex justify="space-between">
            <Typography variant="numeric" tone="gold">
              NO. 014
            </Typography>
            <Typography variant="label" tone="gold">
              序章
            </Typography>
          </Flex>
          <Divider />
          <FilmFrame>
            <Image src={studies.radio.image} alt={studies.radio.alt} ratio="16/10" />
          </FilmFrame>
          <Typography variant="heading">星锑的船</Typography>
          <Typography variant="label" tone="gold">
            英国 · 伦敦
          </Typography>
          <Flex wrap align="center" gap="sm">
            <Button aria-expanded={expanded} onClick={() => expand(!expanded)}>
              {expanded ? '收起区域' : '展开区域'}
            </Button>
            <Button variant="ghost" aria-expanded={reading} onClick={() => read(!reading)}>
              阅读档案
            </Button>
            <Stamp label="LDN" rotate={-12} />
          </Flex>
          {expanded && <Typography>泰晤士河 · 伦敦港</Typography>}
          {reading && <Typography>{studies.radio.caption}</Typography>}
        </Panel>
        <div>
          <div className="au-surface-lab__grid">
            {['原色', ...materials].map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>
          <div className="au-surface-lab__grid" data-swatches="">
            {colors.map((bg) => (
              <div key={bg} style={{ display: 'contents' }}>
                <div title={bg} style={{ background: bg }} />
                {materials.map((m) => (
                  <Panel
                    key={m}
                    aria-label={bg + ' ' + m}
                    material={m}
                    elevation="none"
                    bordered={false}
                    padding="none"
                    style={{ '--au-surface-color': bg } as CSSProperties}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
