import { useState } from 'react';
import * as AU from 'archive-ui-react';
import { applyTheme } from './theme';
const orders = [
  { id: 'SO-1024', item: '便携音箱', status: '待发货', amount: 368 },
  { id: 'SO-1023', item: '蓝牙耳机', status: '已发货', amount: 529 },
  { id: 'SO-1022', item: '桌面音箱', status: '已完成', amount: 899 },
  { id: 'SO-1021', item: '监听耳机', status: '已完成', amount: 1250 },
];
export function AdminPage() {
  const [theme, set] = useState(document.documentElement.dataset.theme ?? 'dark');
  const [query, search] = useState('');
  const [status, filter] = useState<string | null>(null);
  const rows = orders.filter(
    (r) =>
      (!status || r.status === status) &&
      (r.id + r.item).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <AU.Container>
      <AU.Layout>
        <AU.Header>
          运营中心 / 销售
          <AU.Segmented
            aria-label="主题"
            options={[
              { label: '暗色', value: 'dark' },
              { label: '亮色', value: 'light' },
            ]}
            value={theme}
            onValueChange={(v) => {
              applyTheme(v === 'light' ? 'light' : 'dark');
              set(v);
            }}
          />
        </AU.Header>
        <AU.PageHeader
          level={1}
          title="订单管理"
          description="查询商品、跟踪发货情况与核对销售额。"
        />
        <AU.Panel material="plain">
          <AU.Flex wrap gap="xl" justify="space-between">
            <AU.Statistic title="订单数" value={rows.length} />
            <AU.Statistic title="待发货" value={rows.filter((r) => r.status === '待发货').length} />
            <AU.Statistic
              title="订单金额"
              prefix="¥"
              value={rows.reduce((n, r) => n + r.amount, 0)}
            />
          </AU.Flex>
        </AU.Panel>
        <AU.Panel material="paper" title="筛选条件">
          <AU.Flex wrap gap="md" align="center">
            <AU.Input
              aria-label="搜索订单"
              placeholder="订单号或商品名称"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <AU.Select
              aria-label="订单状态"
              options={['待发货', '已发货', '已完成'].map((value) => ({ label: value, value }))}
              value={status}
              onValueChange={filter}
              placeholder="全部状态"
              clearable
            />
            <AU.Button
              variant="ghost"
              onClick={() => {
                filter(null);
                search('');
              }}
            >
              重置
            </AU.Button>
          </AU.Flex>
        </AU.Panel>
        <AU.Panel material="film" title="订单列表">
          <AU.Table
            data={rows}
            rowKey={(r) => r.id}
            columns={[
              { id: 'id', header: '订单号', cell: (r) => r.id },
              { id: 'item', header: '商品', cell: (r) => r.item },
              { id: 'status', header: '状态', cell: (r) => r.status },
              {
                id: 'amount',
                header: '金额（元）',
                align: 'end',
                cell: (r) => r.amount,
                compare: (a, b) => a.amount - b.amount,
              },
            ]}
          />
        </AU.Panel>
      </AU.Layout>
    </AU.Container>
  );
}
