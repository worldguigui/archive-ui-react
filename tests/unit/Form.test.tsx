import { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { it, expect, vi } from 'vitest';
import {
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
