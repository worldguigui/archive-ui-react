import { useState } from 'react';
import {
  Button,
  Checkbox,
  DatePicker,
  FormField,
  Input,
  NumberInput,
  RadioGroup,
  RadioGroupItem,
  Select,
  Slider,
  Switch,
  Textarea,
  Typography,
} from 'archive-ui-react';

export const formExamples = [
  ['form-field', 'FormField'],
  ['input', 'Input'],
  ['select', 'Select'],
  ['date-picker', 'DatePicker'],
  ['number-input', 'NumberInput'],
  ['slider', 'Slider'],
  ['radio', 'RadioGroup'],
  ['radio-group-item', 'RadioGroupItem'],
  ['checkbox', 'Checkbox'],
  ['switch', 'Switch'],
  ['textarea', 'Textarea'],
];
const stations = [
  { value: 'coast', label: '海岸电台', textValue: '海岸电台 Coast', description: '东岸 · 03:17' },
  { value: 'closed', label: '山顶中继站', disabled: true },
  { value: 'lake', label: '盐湖观测站', textValue: '盐湖观测站 Lake', description: '盐湖 · 12:09' },
];
export function FormDemo() {
  const [revision, reset] = useState(0);
  const [message, report] = useState('');
  const [error, fail] = useState(false);
  return (
    <section id="components/form-field" className="pg-record">
      <Typography variant="label" tone="gold">
        M2 / FORM FIELD
      </Typography>
      <Typography variant="heading">观测记录</Typography>
      <form
        key={revision}
        className="pg-record__grid"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const title = String(data.get('title')).trim();
          fail(!title);
          if (!title) {
            report('');
            e.currentTarget.querySelector('input')?.focus();
            return;
          }
          report(JSON.stringify(Object.fromEntries(data), null, 2));
        }}
        onReset={() => {
          reset((n) => n + 1);
          report('');
          fail(false);
        }}
      >
        <div id="components/input">
          <FormField required>
            <FormField.Label>记录标题</FormField.Label>
            <FormField.Control>
              <Input
                fullWidth
                prefix="№"
                name="title"
                placeholder="给这次观测命名"
                onChange={() => fail(false)}
              />
            </FormField.Control>
            <FormField.Error>{error && '请输入记录标题'}</FormField.Error>
          </FormField>
        </div>
        <div id="components/select">
          <FormField>
            <FormField.Label>观测站</FormField.Label>
            <FormField.Control>
              <Select name="station" fullWidth clearable defaultValue="coast" options={stations} />
            </FormField.Control>
          </FormField>
        </div>
        <div id="components/date-picker">
          <FormField>
            <FormField.Label>观测日期</FormField.Label>
            <FormField.Control>
              <DatePicker name="date" fullWidth clearable defaultValue="1999-12-31" />
            </FormField.Control>
          </FormField>
        </div>
        <div id="components/number-input">
          <FormField>
            <FormField.Label>接收频率</FormField.Label>
            <FormField.Control>
              <NumberInput
                fullWidth
                name="frequency"
                min={0}
                max={150}
                precision={1}
                step={0.1}
                defaultValue={98.6}
                suffix="MHz"
              />
            </FormField.Control>
          </FormField>
        </div>
        <div id="components/slider">
          <FormField>
            <FormField.Label>信号强度</FormField.Label>
            <FormField.Control>
              <Slider showValue formatValue={(v) => v + '%'} name="signal" defaultValue={64} />
            </FormField.Control>
          </FormField>
        </div>
        <RadioGroup
          id="components/radio"
          name="source"
          legend="声音来源"
          defaultValue="sea"
          orientation="horizontal"
        >
          <RadioGroupItem id="components/radio-group-item" value="sea">
            海面
          </RadioGroupItem>
          <RadioGroupItem value="land">陆地</RadioGroupItem>
          <RadioGroupItem value="unknown" disabled>
            未定位
          </RadioGroupItem>
        </RadioGroup>
        <Checkbox id="components/checkbox" name="review">
          标记为待复核
        </Checkbox>
        <Switch id="components/switch" name="keep" defaultChecked>
          保留原始读数
        </Switch>
        <div className="pg-record__wide" id="components/textarea">
          <FormField>
            <FormField.Label>值班手记</FormField.Label>
            <FormField.Control>
              <Textarea name="notes" fullWidth placeholder="写下你听到的声音…" />
            </FormField.Control>
            <FormField.Description>
              仅在本页演示。留空标题提交可查看错误提示。
            </FormField.Description>
          </FormField>
        </div>
        <div className="pg-specimens__row pg-record__wide">
          <Button type="submit">预览提交</Button>
          <Button type="reset" variant="ghost">
            重置表单
          </Button>
        </div>
        {message && (
          <pre className="pg-record__wide" role="status">
            {message}
          </pre>
        )}
      </form>
    </section>
  );
}
