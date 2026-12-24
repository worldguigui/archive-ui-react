import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#components/popover');
});

test('台站浮层保留触发焦点，外部点击不抢焦点', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '查看台站' });
  await trigger.press('Enter');
  await expect(trigger).toBeFocused();
  const popover = page.locator('.au-popover');
  await expect(popover).toBeInViewport({ ratio: 0.98 });
  await expect(trigger).toHaveAttribute(
    'aria-controls',
    (await popover.getAttribute('id')) as string,
  );
  await page.keyboard.press('Escape');
  await expect(popover).toHaveCount(0);
  await trigger.press('Space');
  await expect(popover).toContainText('海岸电台');
  const field = page.locator('input[name=title]');
  await field.click();
  await expect(field).toBeFocused();
  await expect(popover).toHaveCount(0);
});

test('编辑与放弃修改 · 只关闭最上层，保留草稿和焦点', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  const trigger = button('编辑记录');
  await trigger.click();
  const input = page.getByLabel('记录名称');
  await expect(input).toBeFocused();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  const select = page.getByRole('combobox', { name: '接收台站' });
  await select.click();
  await page.getByRole('listbox').waitFor();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).toHaveCount(0);
  await expect(select).toBeFocused();
  await input.fill('新稿');
  await button('取消编辑').click();
  const confirm = page.getByRole('alertdialog');
  await expect(confirm).toHaveAccessibleName('放弃本次修改？');
  await expect(button('继续编辑')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(button('放弃修改')).toBeFocused();
  await page.keyboard.press('Escape');
  await page.mouse.click(5, 5);
  await expect(confirm).toBeVisible();
  await button('继续编辑').click();
  await expect(button('取消编辑')).toBeFocused();
  await expect(input).toHaveValue('新稿');
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await button('取消编辑').click();
  await button('放弃修改').click();
  await expect(page.locator('.au-dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await expect(page.getByRole('heading', { name: '新稿' })).toHaveCount(0);
});

test('窄屏亮色主题 · 修改并恢复记录', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.getByRole('button', { name: /切换到亮色/ }).click();
  await page.getByRole('button', { name: '编辑记录' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeInViewport({ ratio: 0.99 });
  await dialog.getByLabel('记录名称').fill('临时记录');
  await dialog.getByRole('combobox').click();
  await page.getByRole('option', { name: '盐湖观测站' }).click();
  await dialog.getByText('保存修改').click();
  await expect(page.getByRole('heading', { name: '临时记录' })).toBeVisible();
  await page.getByText('查看台站').click();
  await expect(page.locator('.au-popover')).toContainText('盐湖观测站');
  await page.keyboard.press('Escape');
  await page.getByText('恢复原稿').click();
  await page.getByRole('alertdialog').getByRole('button', { name: '恢复', exact: true }).click();
  await expect(page.getByRole('heading', { name: '潮汐与远方的回声' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('遮罩关闭和快速重开不会遗留背景锁定', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const edit = page.getByRole('button', { name: '编辑记录' });
  await edit.click();
  await expect(page.getByLabel('记录名称')).toBeFocused();
  await page.mouse.click(5, 5);
  await expect(edit).toBeFocused();
  await edit.press('Enter');
  await expect(page.getByLabel('记录名称')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.au-dialog')).toHaveCount(0);
  await expect(edit).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
});

test('渲染实验室对话框尺寸与长文内部滚动', async ({ page }) => {
  await page.goto('/#render-lab');
  for (const [size, width] of [
    ['sm', 400],
    ['md', 560],
    ['lg', 720],
  ] as const) {
    await page.getByText('对话框 · ' + size).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toHaveCSS('width', width + 'px');
    await dialog.getByText('长文样张').click();
    expect(await dialog.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    await dialog.getByText('长文样张').click();
    await dialog.getByText('结束预览').click();
    await expect(dialog).toHaveCount(0);
  }
});
