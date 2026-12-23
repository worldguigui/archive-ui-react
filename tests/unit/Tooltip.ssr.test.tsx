// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { Tooltip } from '../../src';

it('Tooltip 服务端只渲染触发元素，不产生悬空关联', () => {
  expect(
    renderToString(
      <Tooltip trigger={<button>禁用</button>} defaultOpen>
        提示
      </Tooltip>,
    ),
  ).toBe('<button>禁用</button>');
});
