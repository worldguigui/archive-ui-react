import { useRef, useState } from 'react';
import * as AU from 'archive-ui-react';

const notes = [
  { id: 'light', label: '光线记录', icon: 'Ⅰ' },
  { id: 'paper', label: '纸张样本', icon: 'Ⅱ' },
  { id: 'ink', label: '油墨配方', icon: 'Ⅲ' },
];
const items = [
  { id: 'all', label: '全部手记', icon: '☷' },
  { id: 'book', label: '材料研究', icon: '◇', children: notes },
  { id: 'locked', label: '封存卷宗', disabled: true },
];
export function SideMenuDemo() {
  const [section, change] = useState('all');
  const [pages, update] = useState(['手记 01', '手记 02']);
  const sequence = useRef(2);
  const [active, select] = useState(pages[0]);
  const heading = notes.find((item) => item.id === section)?.label ?? items[0].label;
  return (
    <AU.Panel id="components/side-menu" material="plain" eyebrow="FIELD NOTES" title="研究手记">
      <AU.Layout direction="horizontal" responsive={false}>
        <AU.Aside
          collapsible
          width={192}
          collapsedWidth={64}
          breakpoint={720}
          aria-label="手记侧栏"
        >
          <AU.SideMenu
            aria-label="手记分类"
            items={items}
            value={section}
            onValueChange={change}
            defaultExpandedIds={['book']}
          />
        </AU.Aside>
        <AU.Main as="section">
          <AU.Flex justify="space-between" align="center" wrap gap="sm">
            <AU.Typography variant="title">{heading}</AU.Typography>
            <AU.Button
              size="sm"
              variant="outline"
              onClick={() => {
                const title = '手记 ' + String(++sequence.current).padStart(2, '0');
                update([...pages, title]);
                select(title);
              }}
            >
              新建手记
            </AU.Button>
          </AU.Flex>
          <AU.Tabs value={active} onValueChange={select} keepMounted>
            <AU.TabsList aria-label="打开的手记" overflow="scroll">
              {pages.map((name) => (
                <AU.TabsTrigger
                  key={name}
                  value={name}
                  onRemove={
                    pages.length > 1 ? (id) => update(pages.filter((p) => p !== id)) : undefined
                  }
                >
                  {name}
                </AU.TabsTrigger>
              ))}
            </AU.TabsList>
            {pages.map((name) => (
              <AU.TabsContent key={name} value={name}>
                <AU.Textarea
                  aria-label={name + ' 正文'}
                  fullWidth
                  placeholder="写下观察，切换手记后仍会保留。"
                />
              </AU.TabsContent>
            ))}
          </AU.Tabs>
        </AU.Main>
      </AU.Layout>
    </AU.Panel>
  );
}
