import type {
  HTMLAttributes,
  InputHTMLAttributes,
  TextareaHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  ReactElement,
  ChangeEventHandler,
} from 'react';
import type { Size, Placement, Orientation } from '../../foundations/types';
export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size'
> {
  size?: Size;
  indeterminate?: boolean;
  invalid?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  children?: ReactNode;
}

export interface DatePickerLabels {
  previousMonth: string;
  nextMonth: string;
  clear: string;
}

export interface DatePickerProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'children'
> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  min?: string;
  max?: string;
  mode?: 'date' | 'month' | 'year';
  disabledDate?: (date: string) => boolean;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  placeholder?: string;
  clearable?: boolean;
  clearLabel?: string;
  labels?: DatePickerLabels;
  size?: Size;
  disabled?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
  required?: boolean;
  name?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  portalContainer?: HTMLElement | null;
}

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  id?: string;
  invalid?: boolean;
  required?: boolean;
  children: ReactNode;
}

export interface FormFieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  requiredIndicator?: ReactNode;
  children?: ReactNode;
}

export interface FormFieldControlProps {
  children: ReactElement;
}

export interface FormFieldDescriptionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export interface FormFieldErrorProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export interface InputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'size' | 'prefix' | 'type'
> {
  clearable?: boolean;
  showPassword?: boolean;
  showCount?: boolean;
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url';
  size?: Size;
  invalid?: boolean;
  fullWidth?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  value?: string;
  defaultValue?: string;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}

export interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'prefix' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
> {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  allowEmpty?: boolean;
  clampOnBlur?: boolean;
  stepper?: boolean;
  incrementLabel?: string;
  decrementLabel?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  size?: Size;
  invalid?: boolean;
  fullWidth?: boolean;
}

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLFieldSetElement>, 'onChange'> {
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  legend?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  size?: Size;
  orientation?: Orientation;
  children: ReactNode;
}

export interface RadioGroupItemProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'checked' | 'defaultChecked' | 'onChange' | 'name' | 'value'
> {
  value: string;
  children?: ReactNode;
}

export interface SelectOption {
  group?: string;
  value: string;
  label: ReactNode;
  /** label 不是纯文本时，为类型搜索与屏幕阅读器提供文本。 */
  textValue?: string;
  description?: ReactNode;
  disabled?: boolean;
}

export interface SelectProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue' | 'children'
> {
  options: readonly SelectOption[];
  searchable?: boolean;
  loadOptions?: import('../shared/useSearch').SearchLoader<SelectOption>;
  multiple?: boolean;
  values?: readonly string[];
  defaultValues?: readonly string[];
  onValuesChange?: (values: string[]) => void;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: ReactNode;
  emptyText?: ReactNode;
  size?: Size;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  name?: string;
  fullWidth?: boolean;
  clearable?: boolean;
  clearLabel?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  placement?: Placement;
  portalContainer?: HTMLElement | null;
}

export interface SliderMark {
  value: number;
  label?: ReactNode;
}

export interface SliderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  'onChange' | 'defaultValue'
> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  invalid?: boolean;
  size?: Size;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  marks?: SliderMark[];
  name?: string;
}

export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value'
> {
  size?: Size;
  invalid?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
  children?: ReactNode;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: Size;
  invalid?: boolean;
  fullWidth?: boolean;
  resize?: 'none' | 'vertical' | 'horizontal' | 'both';
  rows?: number;
  value?: string;
  defaultValue?: string;
  onChange?: ChangeEventHandler<HTMLTextAreaElement>;
}
