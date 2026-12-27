import { test, expect } from '@playwright/test';

test('数字输入直接回车、脚本及鼠标提交只携带一个规范值', async ({ page }) => {
  await page.goto('/#components/number-input');
  const form = page.locator('.pg-record');
  await form.getByLabel('记录标题', { exact: false }).fill('档案');
  const field = form.getByRole('spinbutton');
  await field.fill('abc');
  await field.press('Enter');
  const value = async () => JSON.parse(await form.locator('pre').innerText()).frequency;
  await expect.poll(value).toBe('98.6');
  await expect(field).toHaveValue('98.6');
  await field.fill('999.123');
  await field.evaluate((el) => (el as HTMLInputElement).form!.requestSubmit());
  await expect.poll(value).toBe('150');
  expect(
    await field.evaluate((el) => new FormData((el as HTMLInputElement).form!).getAll('frequency')),
  ).toEqual(['150']);
  await field.press('Enter');
  await expect(field).toHaveValue('150');
  await field.fill('53.69');
  await form.getByText('预览提交').click();
  await expect.poll(value).toBe('53.7');
  await field.evaluate((el) => {
    el.parentElement!.style.width = '96px';
  });
  expect(await field.evaluate((el) => el.clientWidth)).toBeGreaterThan(16);
  await expect(form.getByRole('button', { name: '增加' })).toBeVisible();
});

test('侧栏保留焦点、缩窄提示、分支导航及宽屏偏好', async ({ page }) => {
  await page.goto('/#components/side-menu');
  const area = page.locator('[id="components/side-menu"]');
  const aside = area.getByRole('complementary');
  const toggle = aside.getByRole('button', { name: /侧栏/ });
  const width = () => aside.evaluate((el) => el.getBoundingClientRect().width);
  await expect.poll(width).toBe(192);
  await toggle.press('Enter');
  await expect.poll(width).toBe(64);
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  const branch = aside.getByRole('button', { name: '材料研究' });
  await branch.focus();
  await expect(page.getByRole('tooltip', { name: '材料研究' })).toBeVisible();
  await branch.press('ArrowRight');
  const first = aside.getByRole('button', { name: '光线记录' });
  await expect(first).toBeFocused();
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-current', 'page');
  await first.press('Escape');
  await expect(branch).toBeFocused();
  await expect(branch).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect.poll(width).toBe(192);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 800 });
  await expect.poll(width).toBe(64);
  await expect(aside).toHaveCSS('transition-duration', '0s');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(width).toBe(192);
  await expect(branch).toHaveAttribute('aria-expanded', 'false');
  await branch.click();
  await expect(first).toHaveAttribute('aria-current', 'page');
});

test('手记可增删并保留草稿，窄屏可滚动到活动标签', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#components/side-menu');
  const area = page.locator('[id="components/side-menu"]');
  const first = area.getByRole('tab', { name: '手记 01' });
  const editor = area.getByLabel('手记 01 正文');
  await editor.fill('测试手记');
  await area.getByRole('tab', { name: '手记 02' }).click();
  await expect(editor).toBeHidden();
  for (let i = 0; i < 3; i++) await area.getByRole('button', { name: '新建手记' }).click();
  const last = area.getByRole('tab', { name: '手记 05' });
  await expect(last).toHaveAttribute('aria-selected', 'true');
  expect(await area.getByRole('tablist').evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await last.press('Delete');
  await expect(area.getByRole('tab', { name: '手记 04' })).toBeFocused();
  await area.getByRole('button', { name: '关闭 手记 04' }).click();
  await expect(area.getByRole('tab', { name: '手记 03' })).toBeFocused();
  await page.keyboard.press('Home');
  await expect(first).toBeFocused();
  await expect(editor).toHaveValue('测试手记');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
