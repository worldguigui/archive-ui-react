import { useState } from 'react';
import {
  ToastProvider,
  useToast,
  Menu,
  DropdownMenu,
  ContextMenu,
  Alert,
  Accordion,
  AccordionItem,
  AccordionContent,
  AccordionTrigger,
  Progress,
  NavigationMenu,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Breadcrumb,
  Pagination,
  Steps,
  Panel,
  Card,
  Table,
  Tree,
  Descriptions,
  List,
  Timeline,
  Statistic,
  Empty,
  Image,
  Button,
  Typography,
  type MenuEntry,
  type TableSort,
  type TableKey,
} from 'archive-ui-react';
import { studies, type Study } from './studies';

export const commands = [
  ['dropdown-menu', 'DropdownMenu'],
  ['context-menu', 'ContextMenu'],
  ['menu', 'Menu'],
  ['toast', 'ToastProvider'],
  ['alert', 'Alert'],
  ['progress', 'Progress'],
  ['accordion', 'Accordion'],
];
export const routes = [
  ['navigation-menu', 'NavigationMenu'],
  ['breadcrumb', 'Breadcrumb'],
  ['tabs', 'Tabs'],
  ['steps', 'Steps'],
  ['pagination', 'Pagination'],
];
export const dataViews = [
  ['card', 'Card'],
  ['image', 'Image'],
  ['statistic', 'Statistic'],
  ['descriptions', 'Descriptions'],
  ['list', 'List'],
  ['empty', 'Empty'],
  ['timeline', 'Timeline'],
  ['tree', 'Tree'],
  ['table', 'Table'],
];
const rows = [
  { id: '03', name: '雨夜的呼号', freq: 98.6, site: 'coast' },
  { id: '06', name: '远岸的风声', freq: 76.8, site: 'lake' },
  { id: '08', name: '消失的航标', freq: 102.4, site: 'coast' },
  { id: '12', name: '白鸟与潮汐', freq: 87.2, site: 'lake' },
  { id: '14', name: '间歇的信号', freq: 103.5, site: 'coast' },
  { id: '21', name: '午夜的回音', freq: 92.7, site: 'lake' },
];
function Desk() {
  const toast = useToast();
  const [marks, select] = useState<TableKey[]>([]);
  const [site, filter] = useState('all');
  const [page, turn] = useState(1);
  const [sort, order] = useState<TableSort | null>(null);
  const [single, mode] = useState(false);
  const [hint, show] = useState(true);
  const [step, advance] = useState(1);
  const filtered = rows.filter((r) => site === 'all' || site === r.site);
  if (sort) filtered.sort((a, b) => (a.freq - b.freq) * (sort.direction === 'asc' ? 1 : -1));
  function change(id: string) {
    filter(id);
    turn(1);
  }
  function save() {
    toast.success('已保存选单', {
      id: 'saved',
      description: '本页共选中 ' + marks.length + ' 条录音。',
    });
  }
  const entries: MenuEntry[] = [
    { id: 'save', label: '保存选单', onSelect: save },
    { id: 'clear', label: '取消选择', disabled: !marks.length, onSelect: () => select([]) },
    { type: 'separator' },
    {
      type: 'checkbox',
      id: 'mode',
      label: '单选模式',
      checked: single,
      onCheckedChange: (next) => {
        mode(next);
        select([]);
      },
    },
    {
      type: 'radio-group',
      id: 'site',
      label: '接收台',
      value: site,
      onValueChange: change,
      entries: [
        { value: 'all', label: '全部台站' },
        { value: 'lake', label: '盐湖' },
        { value: 'coast', label: '海岸' },
      ],
    },
  ];
  return (
    <section className="pg-collection">
      <div className="pg-specimens__row">
        <Typography variant="label" tone="gold">
          M3 / SOUND INDEX
        </Typography>
        <NavigationMenu
          id="components/navigation-menu"
          aria-label="图录章节"
          items={[
            { id: 'record', label: '录音目录', active: true, href: '#components/table' },
            {
              id: 'other',
              label: '更多章节',
              content: (
                <div className="pg-edit-fields">
                  <a href="#components/card">图像样张</a>
                  <a href="#components/form-field">观测表单</a>
                </div>
              ),
            },
          ]}
        />
      </div>
      <Breadcrumb
        id="components/breadcrumb"
        items={[{ label: '馆藏', href: '#components' }, { label: '声音' }, { label: '电台录音' }]}
      />
      <Typography variant="heading" as="h2">
        观测站录音目录
      </Typography>
      <Steps
        id="components/steps"
        current={step}
        clickable
        onStepClick={(i) => advance(i)}
        items={['接收', '核对', '归档'].map((title) => ({ title }))}
      />
      <Progress
        id="components/progress"
        label="整理进度"
        value={step + 1}
        max={3}
        showValue
        tone="gold"
      />
      <div id="components/alert">
        {hint ? (
          <Alert title="值班提示" dismissible dismissLabel="隐藏提示" onDismiss={() => show(false)}>
            选择台站筛选录音，点击频率排序。选单只保留在本页。
          </Alert>
        ) : (
          <Button variant="ghost" onClick={() => show(true)}>
            显示值班提示
          </Button>
        )}
      </div>
      <div className="pg-specimens__row">
        <DropdownMenu
          entries={entries}
          aria-label="整理选单"
          trigger={<Button id="components/dropdown-menu">整理选单</Button>}
        />
        <ContextMenu entries={entries} aria-label="录音操作">
          <Button variant="outline" id="components/context-menu">
            右键操作 · Shift + F10
          </Button>
        </ContextMenu>
        <div id="components/toast">
          <Menu
            aria-label="录音快捷操作"
            id="components/menu"
            orientation="horizontal"
            entries={entries.slice(0, 2)}
          />
        </div>
      </div>
      <div className="pg-collection__files">
        <Tree
          id="components/tree"
          aria-label="按台站筛选"
          selectedId={site}
          onSelect={change}
          defaultExpandedIds={['all']}
          nodes={[
            {
              id: 'all',
              label: '全部台站',
              children: [
                { id: 'coast', label: '海岸' },
                { id: 'lake', label: '盐湖' },
              ],
            },
          ]}
        />
        <div>
          <Table
            id="components/table"
            caption={'录音选单 · 已选 ' + marks.length + ' 条'}
            density="sm"
            rowSelection={single ? 'single' : 'multiple'}
            selectedKeys={marks}
            onSelectionChange={select}
            sort={sort}
            onSortChange={order}
            rowKey={(r) => r.id}
            getRowLabel={(r) => '选中' + r.name}
            data={filtered.slice(3 * (page - 1), 3 * page)}
            columns={[
              { id: 'name', header: '录音', cell: (r) => r.name },
              { id: 'freq', header: '频率 MHz', align: 'end', sortable: true, cell: (r) => r.freq },
            ]}
          />
          <Pagination
            id="components/pagination"
            page={page}
            onPageChange={turn}
            size="sm"
            total={filtered.length}
            pageSize={3}
            showTotal
            labels={{ previous: '上一批录音', next: '下一批录音' }}
          />
        </div>
      </div>
      <Accordion id="components/accordion" collapsible>
        <AccordionItem value="help">
          <AccordionTrigger>如何保留选单？</AccordionTrigger>
          <AccordionContent>
            切换页码或台站时会保留已选录音。切换单选模式会清空选择，刷新页面会重置演示。
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}

export function CollectionDemo({ study, art }: { study: Study; art: boolean }) {
  const scene = studies[study];
  const [treatment, set] = useState('none');
  return (
    <>
      <ToastProvider>
        <Desk />
      </ToastProvider>
      <Panel
        className="pg-plates"
        variant="editorial"
        eyebrow="FIG. 03 / FIELD NOTES"
        title="沿岸手记"
        meta="观测档案 · 第三册"
        material="paper"
      >
        <div className="pg-plates__body">
          <Tabs id="components/tabs" value={treatment} onValueChange={set}>
            <TabsList aria-label="图像处理">
              {['原图', '档案', '胶片'].map((label, i) => (
                <TabsTrigger key={label} value={['none', 'archival', 'film'][i]}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {(['none', 'archival', 'film'] as const).map((t) => (
              <TabsContent key={t} value={t}>
                <Card
                  id="components/card"
                  orientation="horizontal"
                  elevation="none"
                  title={scene.title}
                  subtitle={scene.english}
                  description={scene.caption}
                  media={
                    <div id="components/image">
                      {art ? (
                        <Image
                          src={scene.image}
                          alt={scene.alt}
                          ratio="4/3"
                          treatment={t}
                          frame="hairline"
                        />
                      ) : (
                        <Typography>{scene.alt}</Typography>
                      )}
                    </div>
                  }
                >
                  <Statistic
                    id="components/statistic"
                    title="记录时长"
                    value={124}
                    suffix=" s"
                    size="sm"
                  />
                </Card>
              </TabsContent>
            ))}
          </Tabs>
          <Descriptions
            id="components/descriptions"
            layout="vertical"
            items={[
              { label: '卷号', children: '03' },
              { label: '来源', children: scene.name },
              { label: '载体', children: '磁带' },
            ]}
          />
          <div className="pg-collection__pair">
            <Timeline
              id="components/timeline"
              variant="etch"
              items={[
                { title: '信号接入', timestamp: '03:17', dateTime: '03:17', status: 'complete' },
                { title: '听写与校对', timestamp: '03:19', dateTime: '03:19', status: 'current' },
              ]}
            />
            <List
              id="components/list"
              items={[
                { id: 'a', title: '电台摘录', trailing: '01', href: '#components/table' },
                { id: 'b', title: '手写附注', trailing: '02', href: '#components/textarea' },
              ]}
            />
          </div>
          <Empty
            id="components/empty"
            variant="compact"
            title="暂无补录"
            description="这份手记还没有后续录音。"
          />
        </div>
      </Panel>
    </>
  );
}
