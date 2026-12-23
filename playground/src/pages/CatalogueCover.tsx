import type { ReactNode } from 'react';
import { Panel, Typography } from 'archive-ui-react';

// 表盘只用于图录题图，刻度及指针随同一坐标系缩放。
function Dial() {
  return (
    <svg
      viewBox="-200 -200 400 400"
      className="pg-cover__dial"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle r="194" strokeWidth=".55" />
      <circle r="188" />
      <circle r="184" strokeDasharray="1 4" />
      <circle r="160" strokeWidth=".6" />
      <circle r="133" />
      <circle r="129" strokeWidth=".45" />
      {Array.from({ length: 120 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${i * 3})`}
          d={i % 10 === 0 ? 'M0 -181V-161' : i % 2 === 0 ? 'M0 -181V-171' : 'M0 -181V-177'}
          strokeWidth={i % 10 === 0 ? 2 : 0.65}
        />
      ))}
      {['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].map((n, i) => (
        <text
          key={n}
          fill="currentColor"
          stroke="none"
          fontSize="18"
          textAnchor="middle"
          transform={`rotate(${i * 30})`}
          y="-140"
        >
          {n}
        </text>
      ))}
      <g strokeWidth=".7">
        <circle r="105" strokeDasharray="2 5" />
        <circle r="70" />
        <ellipse rx="127" ry="48" transform="rotate(-32)" />
        <ellipse rx="127" ry="48" transform="rotate(32)" />
        <path d="M-195 0H195 M0 -195V195 M0 -129 112 65H-112Z M0 129 -112 -65H112Z" />
        <path d="M0 -98 9 -12 98 0 9 12 0 98 -9 12 -98 0 -9 -12Z" />
      </g>
      <circle r="18" />
      <circle r="13" strokeDasharray="1 2" />
      <path d="M-20 24 0 -6 93 -77 6 0Z M-7 1 -126 -84 -2 -6 25 14Z" fill="currentColor" />
      <circle r="5" fill="currentColor" />
      <path stroke="var(--au-color-border-lit)" d="M-52 58 118 -129" strokeWidth="2" />
    </svg>
  );
}

export function CatalogueCover({
  overview = false,
  children,
}: {
  overview?: boolean;
  children?: ReactNode;
}) {
  return (
    <Panel corners material="paper" className="pg-cover">
      <Dial />
      <div className="pg-cover__copy">
        <Typography variant="label" tone="gold">
          {overview ? 'ARCHIVE UI  /  REACT' : 'VOL. 01   /   GENERAL'}
        </Typography>
        <Typography as="h1" variant="display">
          {overview ? '档案设计系统' : '基础组件图录'}
        </Typography>
        <Typography variant="title" as="div" italic tone="secondary">
          {overview ? 'A World of Vintage Mystery' : 'Component Catalogue'}
        </Typography>
        {children}
      </div>
    </Panel>
  );
}
