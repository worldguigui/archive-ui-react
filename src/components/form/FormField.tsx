import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useId,
  type ReactNode,
} from 'react';
import { FormErrors } from './state';
import { cn } from '../../foundations/utilities/cn';
import type {
  FormFieldProps,
  FormFieldControlProps,
  FormFieldDescriptionProps,
  FormFieldErrorProps,
  FormFieldLabelProps,
} from './types';
const Field = createContext<{
  id: string;
  invalid: boolean;
  required?: boolean;
  label?: string;
  description?: string;
  error?: string;
} | null>(null);
function useField() {
  const field = useContext(Field);
  if (!field) throw new Error('请在 FormField 中使用字段子组件');
  return field;
}
function filled(c: ReactNode) {
  return Children.toArray(c).some((x) => typeof x !== 'string' || !!x.trim());
}
function Root({ id, invalid, required, className, children, ...rest }: FormFieldProps) {
  const auto = useId();
  const items = Children.toArray(children).filter(
    isValidElement<{ children?: ReactNode; id?: string }>,
  );
  const child = items.find((x) => x.type === Control)?.props.children;
  const key = (isValidElement<{ id?: string }>(child) && child.props.id) || id || auto;
  const hasError = items.some((x) => x.type === ErrorText && filled(x.props.children));
  const errors = useContext(FormErrors);
  const message =
    !hasError && isValidElement<{ name?: string }>(child) && child.props.name
      ? errors.get(child.props.name)
      : undefined;
  const bad = invalid ?? (hasError || !!message);
  return (
    <Field.Provider
      value={{
        id: key,
        invalid: bad,
        required,
        label: items.some((x) => x.type === Label) ? key + '-label' : undefined,
        description: items.some((x) => x.type === Description && filled(x.props.children))
          ? key + '-description'
          : undefined,
        error: bad && (hasError || message) ? key + '-error' : undefined,
      }}
    >
      <div className={cn('au-form-field', className)} {...rest}>
        {children}
        {bad && message && (
          <div id={key + '-error'} className="au-form-field__error">
            {message}
          </div>
        )}
      </div>
    </Field.Provider>
  );
}
function Label({ requiredIndicator = '*', className, children, ...rest }: FormFieldLabelProps) {
  const f = useField();
  return (
    <label
      {...rest}
      className={cn('au-form-field__label', className)}
      id={f.id + '-label'}
      htmlFor={f.id}
    >
      {children}
      {f.required && <span aria-hidden>{requiredIndicator}</span>}
    </label>
  );
}
function Control({ children }: FormFieldControlProps) {
  const f = useField();
  const child = Children.only(children);
  const p = child.props as Record<string, string | boolean | undefined>;
  return cloneElement(child, {
    id: p.id ?? f.id,
    required: p.required ?? f.required,
    'aria-invalid': p['aria-invalid'] ?? p.invalid ?? f.invalid,
    'aria-labelledby': p['aria-labelledby'] ?? f.label,
    'aria-describedby':
      [p['aria-describedby'], f.description, f.error].filter(Boolean).join(' ') || undefined,
  } as typeof child.props);
}
function Description({ className, children, ...rest }: FormFieldDescriptionProps) {
  const f = useField();
  return filled(children) ? (
    <div
      {...rest}
      className={cn('au-form-field__description', className)}
      id={f.id + '-description'}
    >
      {children}
    </div>
  ) : null;
}
function ErrorText({ className, children, ...rest }: FormFieldErrorProps) {
  const f = useField();
  return f.invalid && filled(children) ? (
    <div
      {...rest}
      className={cn('au-form-field__error', className)}
      id={f.id + '-error'}
      role="alert"
    >
      {children}
    </div>
  ) : null;
}
export const FormField = Object.assign(Root, { Label, Control, Description, Error: ErrorText });
