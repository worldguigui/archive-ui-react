import { useState } from 'react';
import { Button, Panel, Typography } from 'archive-ui-react';
import { studies, studyKeys, type Study } from './studies';
import './overview.css';

const views = { color: '彩稿', value: '灰阶', mass: '大形', detail: '局部', type: '纯排版' };
type View = keyof typeof views;

const logs = {
  radio: [
    ['03:16:58', '值班员', '海面没有船。'],
    ['03:17:02', '未知信号', '“林岚，你还在听吗？”'],
    ['03:17:11', '值班员', '我认得自己的声音。'],
  ],
  salt: [
    ['12:08:57', '仪器读数', '风速归零。'],
    ['12:09:03', '现场记录', '线的影子还留在掌心。'],
    ['12:09:12', '现场记录', '抬头时，线已经没入云里。'],
  ],
};

function ReadingSample({ source }: { source: keyof typeof logs }) {
  const [index, setIndex] = useState(1);
  const entries = logs[source];
  const [time, speaker, line] = entries[index];
  return (
    <div className="pg-reading">
      <Typography variant="label" tone="secondary">
        {source === 'radio' ? '接收记录 / 海岸台' : '观测记录 / 盐湖站'}
      </Typography>
      <div className="pg-reading__excerpt" aria-live="polite" aria-atomic="true">
        <Typography variant="numeric" as="time" dateTime={time} tone="gold">
          {time}
        </Typography>
        <Typography variant="heading" as="blockquote" weight="regular">
          {line}
        </Typography>
        <Typography variant="caption" tone="secondary">
          —— {speaker}
        </Typography>
      </div>
      <div className="pg-reading__controls">
        <Button
          variant="outline"
          size="sm"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          上一条
        </Button>
        <Typography variant="numeric">
          {index + 1} / {entries.length}
        </Typography>
        <Button
          variant="outline"
          size="sm"
          disabled={index === entries.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          下一条
        </Button>
      </div>
    </div>
  );
}

export function OverviewPage({ onOpen }: { onOpen: (study: Study) => void }) {
  const [study, setStudy] = useState<Study>('radio');
  const [view, setView] = useState<View>('color');
  const scene = studies[study];
  const source = study === 'salt' ? 'salt' : 'radio';
  return (
    <div className="pg-page pg-overview">
      <div className="pg-studies">
        <Typography variant="label" tone="secondary">
          ART DIRECTION / 画风研究
        </Typography>
        <div className="pg-study-options" role="group" aria-label="选择画稿">
          {studyKeys.map((key) => (
            <Button
              key={key}
              size="sm"
              variant="ghost"
              aria-pressed={study === key}
              onClick={() => setStudy(key)}
            >
              {studies[key].name}
            </Button>
          ))}
        </div>
      </div>
      <section
        data-theme={study === 'salt' ? 'light' : 'dark'}
        data-study={study}
        className="pg-study"
        aria-label="画面与排版"
      >
        <div className="pg-study__copy">
          <Typography variant="numeric" tone="secondary">
            {study === 'salt' ? '02 / 12:09' : '01 / 03:17'}
          </Typography>
          <div>
            <Typography variant="display">{scene.title}</Typography>
            <Typography variant="title" as="p" weight="regular" italic tone="gold">
              {scene.english}
            </Typography>
          </div>
          <Typography>{scene.caption}</Typography>
          <Button onClick={() => onOpen(study)}>打开组件图录 →</Button>
        </div>
        <div className="pg-study__frame" data-view={view}>
          {view === 'type' ? (
            <ReadingSample key={source} source={source} />
          ) : (
            <img className="pg-study__image" src={scene.image} alt={scene.alt} />
          )}
        </div>
      </section>
      <div className="pg-study-tools">
        <div role="group" aria-label="观察方式" className="pg-study-options">
          {(Object.keys(views) as View[]).map((key) => (
            <Button
              key={key}
              size="sm"
              variant="ghost"
              aria-pressed={view === key}
              onClick={() => setView(key)}
            >
              {views[key]}
            </Button>
          ))}
        </div>
        <Typography aria-live="polite" aria-atomic="true">
          {view === 'type'
            ? '拿掉插画。看时刻与记录怎样分出主次，翻到上一条或下一条，找出故事里不寻常的地方。'
            : scene[view]}
        </Typography>
      </div>
      <Panel title="Overview / 怎样把一幅画的气质带进界面">
        <div className="pg-study-notes">
          <div>
            <Typography variant="title" as="h2" weight="regular">
              先看手，再找那盏灯
            </Typography>
            <Typography>
              给画面留一个没说完的动作。时间暗示处境，手势引出问题，远处的光留给第二眼。界面里也要分清主操作和补充信息。
            </Typography>
          </div>
          <div>
            <Typography variant="title" as="h2" weight="regular">
              让光决定哪里收笔
            </Typography>
            <Typography>
              切到灰阶，再换两幅电台图。看手背亮了多少，发梢在哪儿消失。界面里的分隔线可以很轻，键盘焦点必须清楚。
            </Typography>
          </div>
          <div>
            <Typography variant="title" as="h2" weight="regular">
              把时间拨到正午
            </Typography>
            <Typography>
              切到盐湖。大块亮面代替夜色，镜框接替耳罩。标题与按钮跟着环境换明暗，字形分工与阅读顺序保持一致。
            </Typography>
          </div>
        </div>
      </Panel>
      <Typography variant="caption" tone="secondary">
        插画为 AI 生成的原创习作，两幅电台图为近似构图重绘。参考
        <a href="https://www.taptap.cn/moment/813283512844028901">主美十一的风格拆解</a>与
        <a href="https://www.taptap.cn/moment/814370883966601085">乌卡的品牌设计分享</a>
        。本页分析为项目实践。
      </Typography>
    </div>
  );
}
