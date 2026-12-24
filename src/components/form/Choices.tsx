import {
  Children,
  isValidElement,
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  useEffect,
} from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
import { useValue } from './state';
import type { CheckboxProps, SwitchProps, RadioGroupProps, RadioGroupItemProps } from './types';
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { size = 'md', invalid, indeterminate = false, style, className, children, onChange, ...rest },
  ref,
) {
  const node = useRef<HTMLInputElement>(null);
  const merged = useMergeRefs([node, ref]);
  useEffect(() => {
    if (node.current) node.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cn('au-checkbox', className)} data-size={size} style={style}>
      <input
        {...rest}
        type="checkbox"
        ref={merged}
        aria-invalid={rest['aria-invalid'] ?? invalid}
        onChange={(e) => {
          onChange?.(e);
          e.target.indeterminate = indeterminate;
        }}
      />
      <span aria-hidden className="au-checkbox__mark" />
      {children}
    </label>
  );
});
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { size = 'md', invalid, style, className, children, ...rest },
  ref,
) {
  return (
    <label className={cn('au-switch', className)} data-size={size} style={style}>
      <input aria-invalid={invalid} {...rest} type="checkbox" role="switch" ref={ref} />
      <span aria-hidden className="au-switch__track" />
      {children}
    </label>
  );
});
const Group = createContext<{
  name: string;
  selected: string | undefined;
  choose: (v: string) => void;
  required?: boolean;
  disabled?: boolean;
} | null>(null);
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  {
    size = 'md',
    invalid,
    name,
    legend,
    children,
    orientation = 'vertical',
    value,
    defaultValue,
    onValueChange,
    required,
    disabled,
    className,
    ...rest
  },
  ref,
) {
  const auto = useId();
  const [selected, choose] = useValue<string | undefined>(value, defaultValue, (v) => {
    if (v !== undefined) onValueChange?.(v);
  });
  if (import.meta.env.DEV) {
    const values = Children.toArray(children)
      .filter(isValidElement<{ value: string }>)
      .filter((item) => item.type === RadioGroupItem)
      .map((item) => item.props.value);
    if (!values.length && !Children.count(children)) console.warn('RadioGroup 缺少选项');
    if (
      values.length &&
      values.length === Children.count(children) &&
      selected != null &&
      !values.includes(selected)
    )
      console.warn('RadioGroup 未找到对应选项');
    if (new Set(values).size !== values.length) console.warn('RadioGroup 选项值重复');
    if (legend && rest['aria-labelledby']) console.warn('RadioGroup 请只提供一种组名');
  }
  return (
    <fieldset
      className={cn('au-radio-group', className)}
      data-size={size}
      disabled={disabled}
      aria-invalid={invalid}
      {...rest}
      ref={ref}
    >
      {legend != null && <legend>{legend}</legend>}
      <Group.Provider value={{ name: name ?? auto, selected, choose, required, disabled }}>
        <div className="au-radio-group__items" data-orientation={orientation}>
          {children}
        </div>
      </Group.Provider>
    </fieldset>
  );
});
export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  function RadioGroupItem({ className, style, value, children, ...rest }, ref) {
    const group = useContext(Group);
    if (!group) {
      if (import.meta.env.DEV) console.warn('RadioGroupItem 需要放在 RadioGroup 中');
      return null;
    }
    return (
      <label className={cn('au-radio-group-item', className)} style={style}>
        <input
          {...rest}
          type="radio"
          name={group.name}
          value={value}
          required={group.required || rest.required}
          ref={ref}
          disabled={group.disabled || rest.disabled}
          checked={value === group.selected}
          onChange={() => group.choose(value)}
        />
        <span aria-hidden className="au-radio-group-item__mark" />
        {children}
      </label>
    );
  },
);
