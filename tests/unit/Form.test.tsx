import { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import {
  Form,
  Input,
  FormField,
  Checkbox,
  Switch,
  NumberInput,
  Slider,
  RadioGroup,
  RadioGroupItem,
  Textarea,
} from '../../src';
it('字段关联、错误描述和 ref', () => {
  const ref = createRef<HTMLInputElement>();
  render(
    <FormField>
      <FormField.Label>姓名</FormField.Label>
      <FormField.Control>
        <Input ref={ref} />
      </FormField.Control>
      <FormField.Description>请填全名</FormField.Description>
      <FormField.Error>不能为空</FormField.Error>
    </FormField>,
  );
  expect(screen.getByLabelText('姓名')).toBe(ref.current);
  expect(ref.current).toHaveAttribute('aria-invalid', 'true');
  expect(ref.current?.getAttribute('aria-describedby')).toContain(screen.getByText('请填全名').id);
  expect(ref.current?.getAttribute('aria-describedby')).toContain(screen.getByText('不能为空').id);
});
it('原生字段参与 FormData，受控开关保持外部值', () => {
  const changed = vi.fn();
  const { container } = render(
    <form>
      <Checkbox indeterminate>部分</Checkbox>
      <Switch checked={false} onChange={changed}>
        监听
      </Switch>
      <RadioGroup name="origin" defaultValue="a">
        <RadioGroupItem value="a">甲</RadioGroupItem>
        <RadioGroupItem value="b">乙</RadioGroupItem>
      </RadioGroup>
      <Textarea name="notes" defaultValue="信号" />
    </form>,
  );
  expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  fireEvent.click(screen.getByRole('switch'));
  expect(changed).toHaveBeenCalledOnce();
  expect(screen.getByRole('switch')).not.toBeChecked();
  fireEvent.click(screen.getByText('乙'));
  expect(Object.fromEntries(new FormData(container.querySelector('form')!))).toEqual({
    origin: 'b',
    notes: '信号',
  });
});
it('数字步进保持精度，失焦恢复非法草稿', () => {
  render(<NumberInput defaultValue={0.2} step={0.1} />);
  const input = screen.getByDisplayValue('0.2');
  fireEvent.keyDown(input, { key: 'ArrowUp' });
  expect(input).toHaveValue('0.3');
  fireEvent.change(input, { target: { value: '-' } });
  fireEvent.blur(input);
  expect(input).toHaveValue('0.3');
});
it('滑块连续按键结束时只提交一次', () => {
  const commit = vi.fn();
  render(<Slider defaultValue={10} onValueCommit={commit} />);
  const slider = screen.getByRole('slider');
  for (let i = 0; i < 2; i++) fireEvent.keyDown(slider, { key: 'ArrowRight' });
  expect(commit).not.toHaveBeenCalled();
  fireEvent.keyUp(slider, { key: 'ArrowRight' });
  expect(commit).toHaveBeenCalledExactlyOnceWith(12);
});

it('数字输入在 Enter、直接 FormData 和脚本提交时不泄漏草稿', () => {
  const finish = vi.fn(),
    change = vi.fn();
  const { container } = render(
    <Form onFinish={finish}>
      <NumberInput
        name="qty"
        defaultValue={2}
        min={1}
        max={20}
        precision={2}
        onValueChange={change}
      />
      <button type="submit">提交</button>
    </Form>,
  );
  const input = screen.getByRole('spinbutton');
  const form = container.querySelector('form')!;
  for (const [text, expected] of [
    ['abc', '2'],
    ['999.123', '20'],
    ['3.14159', '3.14'],
    ['', ''],
  ]) {
    fireEvent.change(input, { target: { value: text } });
    expect(new FormData(form).getAll('qty')).toEqual([expected]);
    fireEvent.submit(form);
    expect(finish.mock.lastCall![0].getAll('qty')).toEqual([expected]);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(input).toHaveValue(expected);
    fireEvent.blur(input);
  }
  expect(change.mock.calls).toEqual([[999.12], [20], [3.14], [null]]);
});
it('数字控件尊重外控拒绝、输入法、同名值和不钳制选项', () => {
  const { container } = render(
    <form>
      <NumberInput value={3} name="n" />
      <NumberInput name="n" max={5} clampOnBlur={false} allowEmpty={false} defaultValue={1} />
      <NumberInput name="n" disabled defaultValue={7} />
    </form>,
  );
  const [fixed, free] = screen.getAllByRole('spinbutton');
  fireEvent.change(fixed, { target: { value: '89' } });
  fireEvent.keyDown(fixed, { key: 'Enter', isComposing: true });
  expect(fixed).toHaveValue('89');
  fireEvent.keyDown(fixed, { key: 'Enter' });
  expect(fixed).toHaveValue('3');
  fireEvent.change(free, { target: { value: '88' } });
  fireEvent.change(free, { target: { value: '' } });
  fireEvent.keyDown(free, { key: 'Enter' });
  expect(new FormData(container.querySelector('form')!).getAll('n')).toEqual(['3', '88']);
});
