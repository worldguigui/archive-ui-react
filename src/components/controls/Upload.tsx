import { forwardRef, useState, useRef, useEffect, type InputHTMLAttributes } from 'react';
import { useMergeRefs } from '@floating-ui/react';
import { cn } from '../../foundations/utilities/cn';
export interface UploadProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'children' | 'value' | 'defaultValue'
> {
  onFilesChange?: (files: File[]) => void;
  drag?: boolean;
  showList?: boolean;
  request?: (file: File, progress: (percent: number) => void, signal: AbortSignal) => Promise<void>;
}
function Item({
  file,
  request,
  remove,
  disabled,
}: {
  file: File;
  request: UploadProps['request'];
  remove: () => void;
  disabled?: boolean;
}) {
  const [url, preview] = useState('');
  const [status, set] = useState<'idle' | 'sending' | 'error' | 'done'>('idle');
  const [percent, progress] = useState(0);
  const task = useRef<AbortController | null>(null);
  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const src = URL.createObjectURL(file);
    preview(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);
  useEffect(() => () => task.current?.abort(), []);
  async function send() {
    if (!request) return;
    const controller = new AbortController();
    task.current = controller;
    set('sending');
    progress(0);
    try {
      await request(
        file,
        (x) => {
          if (!controller.signal.aborted) progress(Math.max(0, Math.min(100, x)));
        },
        controller.signal,
      );
      if (!controller.signal.aborted) set('done');
    } catch {
      if (!controller.signal.aborted) set('error');
    }
  }
  return (
    <li className="au-upload__item">
      {url && <img alt="" src={url} />}
      <span>{file.name}</span>
      <span role="status">
        {status === 'sending' ? (
          <progress aria-label={file.name} max={100} value={percent} />
        ) : status === 'done' ? (
          '已上传'
        ) : status === 'error' ? (
          '上传失败'
        ) : (
          ''
        )}
      </span>
      {request && (status === 'error' || status === 'idle') && (
        <button type="button" disabled={disabled} onClick={send}>
          {status === 'error' ? '重试' : '上传'}
        </button>
      )}
      <button type="button" disabled={disabled} onClick={remove}>
        移除
      </button>
    </li>
  );
}
export const Upload = forwardRef<HTMLInputElement, UploadProps>(function Upload(
  { className, onChange, onFilesChange, drag, showList, request, ...rest },
  ref,
) {
  const input = useRef<HTMLInputElement>(null);
  const merged = useMergeRefs([input, ref]);
  const [files, set] = useState<File[]>([]);
  const [over, hover] = useState(false);
  const ids = useRef(new WeakMap<File, number>());
  const next = useRef(0);
  useEffect(() => {
    const form = input.current?.form;
    const clear = () => set([]);
    form?.addEventListener('reset', clear);
    return () => form?.removeEventListener('reset', clear);
  }, []);
  function replace(list: File[]) {
    if (!input.current || rest.disabled) return;
    const transfer = new DataTransfer();
    list.forEach((file) => transfer.items.add(file));
    input.current.files = transfer.files;
    input.current.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const field = (
    <input
      {...rest}
      type="file"
      ref={merged}
      className={cn('au-upload', className)}
      onChange={(e) => {
        onChange?.(e);
        if (e.defaultPrevented) return;
        const items = Array.from(e.currentTarget.files ?? []);
        for (const file of items) if (!ids.current.has(file)) ids.current.set(file, next.current++);
        set(items);
        onFilesChange?.(items);
      }}
    />
  );
  if (!drag && !showList && !request) return field;
  return (
    <div
      className="au-upload__area"
      data-over={over}
      onDragOver={(e) => {
        if (drag) {
          e.preventDefault();
          hover(!rest.disabled);
        }
      }}
      onDragLeave={() => hover(false)}
      onDrop={(e) => {
        if (!drag) return;
        e.preventDefault();
        hover(false);
        const types = rest.accept
          ?.toLowerCase()
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        const list = Array.from(e.dataTransfer.files).filter(
          (f) =>
            !types?.length ||
            types.some((t) =>
              t.startsWith('.')
                ? f.name.toLowerCase().endsWith(t)
                : t.endsWith('/*')
                  ? f.type.startsWith(t.slice(0, -1))
                  : f.type === t,
            ),
        );
        if (list.length) replace(rest.multiple ? list : list.slice(0, 1));
      }}
    >
      {field}
      {drag && <small>或将文件拖到这里</small>}
      {showList !== false && files.length > 0 && (
        <ul>
          {files.map((file, i) => (
            <Item
              file={file}
              key={ids.current.get(file)}
              request={request}
              disabled={rest.disabled}
              remove={() => replace(files.filter((_, j) => i !== j))}
            />
          ))}
        </ul>
      )}
    </div>
  );
});
