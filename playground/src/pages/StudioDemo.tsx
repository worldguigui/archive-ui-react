import { useState } from 'react';
import * as AU from 'archive-ui-react';

export const layouts = [
  'Container',
  'Flex',
  'Space',
  'Grid',
  'Row',
  'Col',
  'Scrollbar',
  'Splitter',
];
export const controls = [
  'Form',
  'AutoComplete',
  'Cascader',
  'TimePicker',
  'ColorPicker',
  'Upload',
  'Segmented',
  'Calendar',
];
export const views = [
  'Drawer',
  'Collapse',
  'Carousel',
  'Icon',
  'Link',
  'Anchor',
  'Loading',
  'Notification',
  'Popconfirm',
  'Result',
  'BackTop',
];
export function links(names: string[]) {
  return names.map((name) => [name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(), name]);
}

export function StudioDemo() {
  const [drawer, open] = useState(false);
  const [notice, notify] = useState(false);
  const [draft, setDraft] = useState('未保存');
  const [day, setDay] = useState<string | null>('2026-04-16');
  const [view, change] = useState('journal');
  const [busy, load] = useState(false);
  return (
    <AU.Container className="pg-studio" id="components/container">
      <AU.Flex id="components/flex" wrap justify="space-between" align="center" gap="md">
        <div>
          <AU.Typography variant="label" tone="gold">
            STUDIO / 01
          </AU.Typography>
          <AU.Typography as="h2" variant="heading">
            内容工作台
          </AU.Typography>
        </div>
        <AU.Space id="components/space">
          <AU.Link id="components/link" href="#components/calendar">
            查看排期
          </AU.Link>
          <AU.Button id="components/drawer" variant="outline" onClick={() => open(true)}>
            <AU.Icon id="components/icon">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </AU.Icon>
            发布须知
          </AU.Button>
        </AU.Space>
      </AU.Flex>
      <AU.Drawer title="发布须知" open={drawer} onOpenChange={open}>
        示例只在此页面预览，不会上传文件或发布内容。
      </AU.Drawer>
      <AU.Anchor
        id="components/anchor"
        aria-label="工作台导航"
        items={[
          { href: '#components/carousel', label: '栏目预览' },
          { href: '#components/form', label: '编辑信息' },
          { href: '#components/result', label: '保存结果' },
        ]}
      />
      <AU.Segmented
        id="components/segmented"
        aria-label="预览类型"
        options={[
          { label: '博客', value: 'journal' },
          { label: '播放列表', value: 'playlist' },
          { label: '运营概况', value: 'stats' },
        ]}
        value={view}
        onValueChange={change}
      />
      <AU.Row id="components/row" gutter="xs">
        <AU.Col id="components/col" span={24}>
          <AU.Splitter
            id="components/splitter"
            defaultValue={60}
            min={28}
            max={72}
            label="调节预览宽度"
          >
            <AU.Carousel id="components/carousel" key={view} aria-label="栏目预览">
              {['窗边的早晨', '山谷里的信', '五月散步'].map((title, i) => (
                <div key={title} className="pg-studio__slide">
                  {view === 'stats' ? (
                    <AU.Statistic title={['阅读', '转发', '订阅'][i]} value={[921, 64, 213][i]} />
                  ) : (
                    <>
                      <AU.Typography variant="label" tone="gold">
                        {view === 'journal' ? '随笔' : '曲目'} / 0{i + 1}
                      </AU.Typography>
                      <AU.Typography variant="title">{title}</AU.Typography>
                      {view === 'playlist' ? (
                        <AU.Progress aria-label="播放进度示意" value={30 + i * 15} />
                      ) : (
                        <AU.Typography tone="secondary">
                          雨停了，窗台上剩下一小片倒映着天空的水。
                        </AU.Typography>
                      )}
                    </>
                  )}
                </div>
              ))}
            </AU.Carousel>
            <AU.Scrollbar
              id="components/scrollbar"
              maxHeight={132}
              role="region"
              aria-label="栏目列表"
            >
              {['窗边的早晨', '山谷里的信', '五月散步', '午后四点', '雨后的车站', '黄昏小径'].map(
                (s, i) => (
                  <div key={s}>
                    0{i + 1} · {s}
                  </div>
                ),
              )}
            </AU.Scrollbar>
          </AU.Splitter>
        </AU.Col>
      </AU.Row>
      <AU.Grid
        id="components/grid"
        columns="repeat(auto-fit,minmax(min(100%, 18rem),1fr))"
        gap="lg"
      >
        <AU.Form
          id="components/form"
          onFinish={(data) => {
            setDraft(String(data.get('articleTitle')) + ' · ' + day + ' ' + data.get('time'));
            notify(true);
          }}
        >
          <label>
            文章名称
            <AU.AutoComplete
              id="components/auto-complete"
              fullWidth
              name="articleTitle"
              required
              defaultValue="窗边的早晨"
              options={['窗边的早晨', '山谷里的信']}
            />
          </label>
          <AU.Cascader
            id="components/cascader"
            name="channel"
            labels={['频道', '子栏目']}
            options={[
              {
                label: '生活',
                value: 'life',
                children: [
                  { label: '散文', value: 'story' },
                  { label: '摄影', value: 'photo' },
                ],
              },
              { label: '旅行', value: 'travel' },
            ]}
          />
          <AU.Space>
            <label>
              发布时间{' '}
              <AU.TimePicker
                id="components/time-picker"
                name="time"
                defaultValue="09:00"
                required
              />
            </label>
            <label>
              标记色{' '}
              <AU.ColorPicker id="components/color-picker" name="color" defaultValue="#ad8969" />
            </label>
          </AU.Space>
          <label>
            本地附件
            <AU.Upload id="components/upload" name="file" />
          </label>
          <AU.Button type="submit" id="components/notification">
            保存草稿
          </AU.Button>
        </AU.Form>
        <div>
          <AU.Calendar
            id="components/calendar"
            aria-label="发布日历"
            value={day}
            onValueChange={setDay}
          />
          <AU.Collapse id="components/collapse" title="排期说明">
            日期与时间按本地时间显示。附件仅用于选择演示。
          </AU.Collapse>
        </div>
      </AU.Grid>
      <AU.Notification
        title="草稿已保存"
        open={notice}
        onOpenChange={notify}
        duration={3000}
        tone="success"
      >
        {draft}
      </AU.Notification>
      <AU.Loading id="components/loading" active={busy}>
        <AU.Result id="components/result" title="保存结果" description={draft} />
      </AU.Loading>
      <AU.Space>
        <AU.Button variant="ghost" onClick={() => load(!busy)}>
          {busy ? '结束加载' : '预览加载'}
        </AU.Button>
        <AU.Popconfirm
          title="清空本页保存结果？"
          trigger={
            <AU.Button id="components/popconfirm" variant="outline">
              清空结果
            </AU.Button>
          }
          onConfirm={() => setDraft('未保存')}
        />
        <span id="components/back-top">
          <AU.BackTop />
        </span>
      </AU.Space>
    </AU.Container>
  );
}
