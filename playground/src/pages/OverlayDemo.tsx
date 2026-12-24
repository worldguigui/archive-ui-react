import { useRef, useState } from 'react';
import {
  Popover,
  Dialog,
  AlertDialog,
  Button,
  FormField,
  Input,
  Select,
  Typography,
} from 'archive-ui-react';

export const overlayExamples = [
  ['popover', 'Popover'],
  ['dialog', 'Dialog'],
  ['alert-dialog', 'AlertDialog'],
] as const;
const stations = [
  { value: 'east', label: '海岸电台' },
  { value: 'west', label: '盐湖观测站' },
];
const original = { title: '潮汐与远方的回声', station: 'east' };

export function OverlayDemo() {
  const [record, save] = useState(original);
  const [draft, edit] = useState(original);
  const [editing, showEditor] = useState(false);
  const [restoring, showRestore] = useState(false);
  const [discarding, showDiscard] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const changed = draft.title !== record.title || draft.station !== record.station;
  function close() {
    if (changed) showDiscard(true);
    else showEditor(false);
  }
  return (
    <section className="pg-overlay-demo" aria-label="浮层演示">
      <Typography variant="label" tone="gold">
        M3 / ON AIR · 03:17
      </Typography>
      <Typography variant="heading" as="h2">
        {record.title}
      </Typography>
      <div className="pg-specimens__row">
        <Popover
          trigger={
            <Button id="components/popover" variant="outline">
              查看台站
            </Button>
          }
        >
          <div className="pg-specimens__stack">
            <Typography variant="label" tone="gold">
              STATION / 03
            </Typography>
            <Typography variant="title">
              {stations.find((station) => station.value === record.station)?.label}
            </Typography>
            <Typography variant="numeric">98.6 MHz</Typography>
          </div>
        </Popover>
        <Button
          id="components/dialog"
          onClick={() => {
            edit(record);
            showEditor(true);
          }}
        >
          编辑记录
        </Button>
        <Button id="components/alert-dialog" variant="ghost" onClick={() => showRestore(true)}>
          恢复原稿
        </Button>
      </div>
      <Dialog
        open={editing}
        onOpenChange={close}
        title="编辑记录"
        description="修改只在本页保留。"
        initialFocusRef={input}
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              取消编辑
            </Button>
            <Button
              disabled={!draft.title.trim()}
              onClick={() => {
                save({ ...draft, title: draft.title.trim() });
                showEditor(false);
              }}
            >
              保存修改
            </Button>
          </>
        }
      >
        <div className="pg-edit-fields">
          <FormField>
            <FormField.Label>记录名称</FormField.Label>
            <FormField.Control>
              <Input
                fullWidth
                ref={input}
                value={draft.title}
                onChange={(event) => edit({ ...draft, title: event.target.value })}
              />
            </FormField.Control>
          </FormField>
          <FormField>
            <FormField.Label>接收台站</FormField.Label>
            <FormField.Control>
              <Select
                fullWidth
                options={stations}
                value={draft.station}
                onValueChange={(value) => {
                  if (value) edit({ ...draft, station: value });
                }}
              />
            </FormField.Control>
          </FormField>
        </div>
        <AlertDialog
          open={discarding}
          onOpenChange={showDiscard}
          tone="danger"
          title="放弃本次修改？"
          description="未保存的名称和台站选择将丢失。"
          cancelText="继续编辑"
          confirmText="放弃修改"
          onConfirm={() => showEditor(false)}
        />
      </Dialog>
      <AlertDialog
        open={restoring}
        onOpenChange={showRestore}
        tone="warning"
        title="恢复原稿？"
        description="这条示例记录的名称和台站会恢复到最初的内容。下方的观测表单不受影响。"
        confirmText="恢复"
        onConfirm={() => save(original)}
      />
    </section>
  );
}
