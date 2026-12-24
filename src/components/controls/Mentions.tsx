import { forwardRef, useState, useRef, useId } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { Textarea, type TextareaProps } from '../form';
import { useValue } from '../../foundations/interaction/useValue';
export interface MentionsProps extends Omit<TextareaProps, 'value' | 'defaultValue' | 'onChange'> {
  options: readonly string[];
  prefixText?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}
export const Mentions = forwardRef<HTMLTextAreaElement, MentionsProps>(function Mentions(
  {
    options,
    prefixText = '@',
    value,
    defaultValue = '',
    onValueChange,
    onKeyDown,
    onBlur,
    onSelect,
    ...props
  },
  ref,
) {
  const [text, set] = useValue(value, defaultValue, onValueChange);
  const [cursor, move] = useState(-1);
  const [active, highlight] = useState(0);
  const node = useRef<HTMLTextAreaElement>(null);
  const merged = useMergeRefs([node, ref]);
  const id = useId();
  const start = text.lastIndexOf(prefixText, cursor - 1);
  const query = text.slice(start + prefixText.length, cursor);
  const matches =
    cursor >= 0 &&
    start >= 0 &&
    start + prefixText.length <= cursor &&
    !props.readOnly &&
    !/\s/.test(query)
      ? options.filter((v) => v.toLowerCase().startsWith(query.toLowerCase()))
      : [];
  function insert(v: string) {
    const head = text.slice(0, start) + prefixText + v + ' ';
    set(head + text.slice(cursor));
    move(-1);
    requestAnimationFrame(() => {
      node.current?.setSelectionRange(head.length, head.length);
    });
  }
  return (
    <div className="au-mentions au-suggest">
      <Textarea
        {...props}
        value={text}
        ref={merged}
        aria-autocomplete="list"
        aria-controls={matches.length ? id : undefined}
        aria-activedescendant={matches[active] ? id + active : undefined}
        onChange={(e) => {
          set(e.target.value);
          move(e.target.selectionStart);
          highlight(0);
        }}
        onSelect={(e) => {
          onSelect?.(e);
          if (cursor !== e.currentTarget.selectionStart) {
            move(e.currentTarget.selectionStart);
            highlight(0);
          }
        }}
        onBlur={(e) => {
          onBlur?.(e);
          move(-1);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (!matches.length || e.defaultPrevented || e.nativeEvent.isComposing) return;
          if (e.key === 'Escape') {
            e.stopPropagation();
            move(-1);
          }
          if (e.key === 'Enter' && matches[active]) {
            e.preventDefault();
            insert(matches[active]);
          }
          if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
            e.preventDefault();
            const next =
              (active + (e.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length;
            highlight(next);
            document.getElementById(id + next)?.scrollIntoView?.({ block: 'nearest' });
          }
        }}
      />
      {matches.length > 0 && (
        <div className="au-suggest__list au-picker__popup" id={id} role="listbox">
          {matches.map((v, i) => (
            <div
              key={v}
              className="au-select__option"
              role="option"
              id={id + i}
              aria-selected={i === active}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(v)}
            >
              {v}
            </div>
          ))}
        </div>
      )}
    </div>
  );
});
