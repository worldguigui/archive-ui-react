// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Dialog, AlertDialog, Popover } from '../../src';
it('服务端不输出浮层内容', () => {
  const html = renderToString(
    <>
      <Dialog defaultOpen title="编辑" />
      <AlertDialog defaultOpen title="放弃" confirmText="放弃修改" onConfirm={() => {}} />
      <Popover trigger={<button>台站</button>} defaultOpen>
        海岸
      </Popover>
    </>,
  );
  expect(html).toContain('台站');
  expect(html).not.toMatch(/编辑|放弃|海岸|aria-controls/);
});
