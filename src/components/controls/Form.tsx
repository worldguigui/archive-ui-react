import { forwardRef, useState, useRef, Fragment, type FormHTMLAttributes } from 'react';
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
  const [errors, report] = useState<string[]>([]);
  const [busy, pending] = useState(false);
  function invalidate() {
    revision.current++;
    pending(false);
    report([]);
  }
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
          const messages = result.filter((s): s is string => !!s);
          report(messages);
          if (messages.length) {
            const field = form.elements.namedItem(Object.keys(rules)[result.findIndex(Boolean)]);
            if (field instanceof HTMLElement) field.focus();
            return;
          }
        }
        onFinish?.(values);
      }}
    >
      <Fragment key={epoch}>{children}</Fragment>
      {errors.length > 0 && (
        <div className="au-form__errors" role="alert">
          {errors.map((error, i) => (
            <div key={i}>{error}</div>
          ))}
        </div>
      )}
    </form>
  );
});
