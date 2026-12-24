import { useRef, type KeyboardEvent } from 'react';
export function moveFocus(
  event: KeyboardEvent,
  items: HTMLElement[],
  axis = 'vertical',
  loop = true,
) {
  const i = items.indexOf(event.target as HTMLElement);
  const delta = axis === 'vertical' ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
  const k = event.key;
  if (!items.length || (!delta.includes(k) && k !== 'Home' && k !== 'End')) return;
  event.preventDefault();
  const next = k === 'Home' ? 0 : k === 'End' ? items.length - 1 : i + (k === delta[0] ? -1 : 1);
  const el = items[loop ? (next + items.length) % items.length : next];
  el?.focus();
  return el;
}
export function useTypeahead() {
  const last = useRef({ text: '', time: 0 });
  return (e: KeyboardEvent, items: HTMLElement[]) => {
    if (
      e.key.length !== 1 ||
      !e.key.trim() ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.nativeEvent.isComposing
    )
      return;
    const time = Date.now();
    const letter = e.key.toLowerCase();
    const text =
      (time - last.current.time < 600 && last.current.text !== letter ? last.current.text : '') +
      letter;
    last.current = { time, text };
    const i = items.indexOf(e.target as HTMLElement) + 1;
    const found = [...items.slice(i), ...items.slice(0, i)].find((item) =>
      (item.dataset.text ?? item.textContent)?.trim().toLowerCase().startsWith(text),
    );
    if (found) {
      e.preventDefault();
      found.focus();
    }
  };
}
