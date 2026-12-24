import { useState } from 'react';
import * as AU from 'archive-ui-react';
import { studies, studyKeys, type Study } from './studies';
export const frame = [
  'Layout',
  'Header',
  'Aside',
  'Main',
  'Footer',
  'PageHeader',
  'Affix',
  'Resizable',
];
export function FrameDemo({ study, art }: { study: Study; art: boolean }) {
  const [collapsed, hide] = useState(false);
  const [selected, choose] = useState<Study>(study);
  const scene = studies[selected];
  return (
    <AU.Layout className="pg-frame" id="components/layout">
      <AU.Header id="components/header">
        <span>FIELD NOTES / 07</span>
        <AU.Button
          variant="ghost"
          size="sm"
          aria-controls="components/aside"
          aria-expanded={!collapsed}
          onClick={() => hide(!collapsed)}
        >
          {collapsed ? '展开篇目' : '收起篇目'}
        </AU.Button>
      </AU.Header>
      <AU.Layout direction="horizontal">
        <AU.Aside id="components/aside" collapsed={collapsed} aria-label="篇目">
          <nav aria-label="阅读篇目">
            {studyKeys.map((key, i) => (
              <a
                href="#components/main"
                aria-current={selected === key ? 'page' : undefined}
                key={key}
                onClick={() => choose(key)}
              >
                <span>0{i + 1}</span>
                {studies[key].name}
              </a>
            ))}
          </nav>
        </AU.Aside>
        <AU.Main as="article" id="components/main">
          <AU.PageHeader
            id="components/page-header"
            title={scene.title}
            level={2}
            description={scene.english}
            onBack={selected === study ? undefined : () => choose(study)}
            backLabel="回到首篇"
          />
          <AU.Resizable
            id="components/resizable"
            label="调整阅读高度"
            axis="height"
            min={180}
            max={600}
            defaultSize={340}
            key={selected}
          >
            <AU.Affix id="components/affix">{scene.name} · 观察手记</AU.Affix>
            {art && <img src={scene.image} alt={scene.alt} />}
            <AU.Typography>{scene.caption}</AU.Typography>
            {[scene.value, scene.color, scene.mass, scene.detail].map((text) => (
              <AU.Typography key={text}>{text}</AU.Typography>
            ))}
          </AU.Resizable>
        </AU.Main>
      </AU.Layout>
      <AU.Footer id="components/footer">
        <span>视觉研究手记</span>
        <span>0{studyKeys.indexOf(selected) + 1} / 03</span>
      </AU.Footer>
    </AU.Layout>
  );
}
