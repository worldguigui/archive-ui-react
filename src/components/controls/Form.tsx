import { forwardRef, useState, useRef, useCallback, type FormHTMLAttributes } from 'react';
import { FormErrors, FormChange } from '../form/state';
import { cn } from '../../foundations/utilities/cn';
export type FormRule = (values: FormData) => string | undefined | Promise<string | undefined>;
export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  onFinish?: (values: FormData) => void;
  rules?: Record<string, FormRule>;
  inline?: boolean;
}
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { onFinish, rules, onSubmit, onReset, onChange, children, inline, className, ...rest },
  ref,
) {
  const revision = useRef(0);
  const [epoch, reset] = useState(0);
  const [errors, report] = useState(new Map<string, string>());
  const [busy, pending] = useState(false);
  const invalidate = useCallback(() => {
    revision.current++;
    pending(false);
    report((prev) => (prev.size ? new Map<string, string>() : prev));
  }, []);
  return (
    <form
      {...rest}
      ref={ref}
      className={cn('au-form', className)}
      data-inline={inline}
      aria-busy={busy || undefined}
      onReset={(e) => {
        onReset?.(e);
        if (!e.defaultPrevented) {
          invalidate();
          if (rules) reset((x) => x + 1);
        }
      }}
      onChange={(e) => {
        onChange?.(e);
        if (rules) invalidate();
      }}
      onSubmit={async (e) => {
        onSubmit?.(e);
        if (e.defaultPrevented || (!rules && !onFinish)) return;
        e.preventDefault();
        const form = e.currentTarget,
          values = new FormData(form);
        if (rules) {
          const current = ++revision.current;
          pending(true);
          const result = await Promise.all(
            Object.entries(rules).map(async ([name, validate]) => {
              try {
                return await validate(values);
              } catch {
                return name + ' 校验失败，请重试';
              }
            }),
          );
          if (current !== revision.current || !form.isConnected) return;
          const snapshot = Array.from(values.entries()),
            fresh = Array.from(new FormData(form).entries());
          if (
            snapshot.length !== fresh.length ||
            snapshot.some(
              ([k, v], i) =>
                k !== fresh[i][0] ||
                (typeof v === 'string' ? v !== fresh[i][1] : v.name !== (fresh[i][1] as File).name),
            )
          ) {
            invalidate();
            return;
          }
          pending(false);
          const messages = new Map<string, string>();
          const names = Object.keys(rules);
          result.forEach((s, i) => {
            if (s) messages.set(names[i], s);
          });
          report(messages);
          if (messages.size) {
            const name = names[result.findIndex(Boolean)];
            const field = Array.from(form.elements).find(
              (el) =>
                el instanceof HTMLElement &&
                !el.matches(':disabled, input[type="hidden"]') &&
                (el.getAttribute('name') === name || el.dataset.auField === name),
            );
            if (field instanceof HTMLElement) field.focus();
            return;
          }
        }
        onFinish?.(values);
      }}
    >
      <FormChange.Provider key={epoch} value={rules ? invalidate : null}>
        <FormErrors.Provider value={errors}>{children}</FormErrors.Provider>
      </FormChange.Provider>
      {errors.size > 0 && (
        <div className="au-form__errors" role="alert">
          {Array.from(errors.values()).map((error, i) => (
            <div key={i}>{error}</div>
          ))}
        </div>
      )}
    </form>
  );
});
