import * as AU from 'archive-ui-react';
import { useState } from 'react';
const topics = ['建筑', '旅行', '摄影', '文学'].map((label, i) => ({
  label,
  value: label,
  group: i < 2 ? '地点' : '创作',
}));
export const submission = [
  'InputGroup',
  'TreeSelect',
  'DateRangePicker',
  'DateTimePicker',
  'Rate',
  'Transfer',
];
export function SubmissionDemo() {
  const [message, set] = useState('');
  return (
    <section className="pg-submission">
      <AU.Typography variant="label" tone="secondary">
        SUBMISSIONS / 05
      </AU.Typography>
      <AU.Typography as="h2" variant="heading">
        征稿设置
      </AU.Typography>
      <AU.Form
        rules={{
          subject: async (data) =>
            String(data.get('subject')).trim().length < 2 ? '请填写至少两个字的专题名' : undefined,
        }}
        onReset={() => set('')}
        onFinish={(data) => set('已记录 · ' + data.get('subject'))}
      >
        <div className="pg-submission__fields">
          <div>
            专题名
            <AU.InputGroup id="components/input-group">
              <AU.Input name="subject" aria-label="专题名" placeholder="专题名" />
              <AU.ColorPicker aria-label="标色" name="color" panel defaultValue="#88705b" />
            </AU.InputGroup>
          </div>
          <div>
            关键词
            <AU.Select
              fullWidth
              name="topics"
              aria-label="关键词"
              options={topics}
              searchable
              multiple
              clearable
            />
          </div>
          <div>
            收录位置
            <AU.TreeSelect
              id="components/tree-select"
              aria-label="收录位置"
              name="section"
              nodes={[
                { id: '1', label: '季刊', children: [{ id: '2', label: '冬季号' }] },
                { id: '3', label: '别册' },
              ]}
            />
          </div>
          <div>
            推荐度
            <AU.Rate id="components/rate" name="rating" defaultValue={3} />
          </div>
          <div>
            征稿区间
            <AU.DateRangePicker clearable id="components/date-range-picker" name="range" />
          </div>
          <div>
            定时发布
            <AU.DateTimePicker
              id="components/date-time-picker"
              name="schedule"
              defaultValue="2026-12-25T09:00"
            />
          </div>
          <div>
            参考图 · 仅本地预览
            <AU.Upload aria-label="参考图" drag multiple accept="image/*" />
          </div>
          <AU.Transfer
            id="components/transfer"
            aria-label="分发栏目"
            options={topics}
            name="columns"
            defaultValue={['摄影']}
          />
        </div>
        <AU.Flex align="center" gap="sm" wrap>
          <AU.Button type="submit">记录设置</AU.Button>
          <AU.Button type="reset" variant="ghost">
            重置设置
          </AU.Button>
          <output>{message}</output>
        </AU.Flex>
      </AU.Form>
    </section>
  );
}
