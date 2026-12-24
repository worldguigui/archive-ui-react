import { useState, useEffect } from 'react';
import * as AU from 'archive-ui-react';
import { studies, studyKeys, type Study } from './studies';
export const reading = [
  'VirtualList',
  'VirtualTable',
  'InfiniteScroll',
  'ImagePreview',
  'Watermark',
  'Tour',
  'Mentions',
];
const rows = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  name: studies[studyKeys[i % 3]].name,
}));
const columns: AU.TableColumn<(typeof rows)[number]>[] = [
  {
    id: 'id',
    header: '编号',
    cell: (r) => String(r.id).padStart(5, '0'),
    compare: (a, b) => a.id - b.id,
    width: 94,
    fixed: 'start',
  },
  { id: 'name', header: '题名', cell: (r) => r.name, filter: (r, q) => r.name.includes(q) },
];
const steps = [
  {
    title: '原图',
    description: '打开样张，比较画稿的明暗组织。',
    target: () => document.getElementById('components/image-preview'),
  },
  {
    title: '记录',
    description: '输入 @ 可提及协作人。',
    target: () => document.getElementById('components/mentions'),
  },
];
export function ReadingDemo({
  study,
  art,
  active,
}: {
  study: Study;
  art: boolean;
  active?: string;
}) {
  const [open, show] = useState(false);
  const [tour, guide] = useState(false);
  const [query, set] = useState('');
  const [count, more] = useState(8);
  const [view, change] = useState('list');
  useEffect(() => {
    if (active === 'virtual-list') change('list');
    if (active === 'virtual-table') change('table');
    if (active === 'infinite-scroll') change('more');
  }, [active]);
  return (
    <section className="pg-reading">
      <AU.Typography variant="label" tone="secondary">
        PROOFS / 06
      </AU.Typography>
      <AU.Flex wrap align="center" justify="space-between" gap="md">
        <AU.Typography as="h2" variant="heading">
          样张校阅
        </AU.Typography>
        <AU.Button id="components/tour" variant="ghost" onClick={() => guide(true)}>
          校阅引导
        </AU.Button>
      </AU.Flex>
      <AU.Tour open={tour} onOpenChange={guide} steps={steps} />
      <div className="pg-reading__pair">
        <div>
          <AU.Watermark text="PROOF" id="components/watermark">
            <button
              type="button"
              id="components/image-preview"
              aria-label="查看样张"
              onClick={() => show(true)}
            >
              {art ? (
                <img src={studies[study].image} alt={studies[study].alt} />
              ) : (
                studies[study].title + ' · 查看样张'
              )}
            </button>
          </AU.Watermark>
          <AU.ImagePreview
            images={studyKeys.map((k) => ({ src: studies[k].image, alt: studies[k].alt }))}
            defaultIndex={studyKeys.indexOf(study)}
            key={study}
            open={open}
            onOpenChange={show}
          />
          <AU.Mentions
            fullWidth
            id="components/mentions"
            aria-label="校阅意见"
            placeholder="写下意见，输入 @ 提及协作人"
            options={['小白', '小林', '编辑部']}
          />
        </div>
        <div>
          <AU.Input
            fullWidth
            aria-label="筛选样张"
            placeholder="按题名筛选"
            value={query}
            onChange={(e) => set(e.target.value)}
          />
          <AU.Table
            data={rows.slice(0, 3)}
            columns={columns}
            rowKey={(r) => r.id}
            filters={{ name: query }}
            renderExpanded={(r) => studies[studyKeys[r.id - 1]].caption}
          />
        </div>
      </div>
      <div className="pg-reading__pair">
        <AU.Tree
          aria-label="校样分类"
          multiple
          nodes={[
            { id: 'plates', label: '全部校样', hasChildren: true },
            { id: 'unused', label: '未收录' },
          ]}
          loadChildren={async () => studyKeys.map((id) => ({ id, label: studies[id].name }))}
        />
        <div>
          <AU.Segmented
            aria-label="浏览方式"
            value={view}
            onValueChange={change}
            options={[
              { value: 'list', label: '列表' },
              { value: 'table', label: '表格' },
              { value: 'more', label: '连续' },
            ]}
          />
          <div id="components/virtual-list">
            {view === 'list' && (
              <AU.VirtualList
                data={rows}
                rowKey={(r) => r.id}
                height={184}
                rowHeight={40}
                aria-label="万条样张"
                renderItem={(r) => r.id + ' ' + r.name}
              />
            )}
          </div>
          <div id="components/virtual-table">
            {view === 'table' && (
              <AU.VirtualTable
                data={rows}
                columns={columns}
                rowKey={(r) => r.id}
                height={184}
                rowHeight={40}
                aria-label="万条记录"
              />
            )}
          </div>
          <div id="components/infinite-scroll">
            {view === 'more' && (
              <AU.InfiniteScroll
                height={184}
                aria-label="连续加载"
                hasMore={count < rows.length}
                loadMore={async () => more((v) => v + 8)}
              >
                {rows.slice(0, count).map((r) => (
                  <div key={r.id}>
                    {r.id} {r.name}
                  </div>
                ))}
              </AU.InfiniteScroll>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
