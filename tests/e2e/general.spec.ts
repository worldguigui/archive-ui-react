import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Components' }).click();
});

test('键盘操作、焦点环、浮层定位和移除标签', async ({ page }) => {
  const trigger = page.getByRole('button', { name: '收藏档案' });
  await page.getByRole('button', { name: '小号书签' }).focus();
  await page.keyboard.press('Tab');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveCSS('outline-style', 'solid');
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  await expect(trigger).toHaveAccessibleDescription('加入收藏夹');
  const a = await trigger.boundingBox();
  const b = await tip.boundingBox();
  expect(Math.abs(a!.x + a!.width / 2 - b!.x - b!.width / 2)).toBeLessThan(2);
  await page.keyboard.press('Space');
  await expect(trigger).toHaveAttribute('aria-pressed', 'true');
  await expect(tip).toHaveText('从收藏夹移除');
  await page.keyboard.press('Escape');
  await expect(page.locator('.au-tooltip')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  const remove = page.getByRole('button', { name: '移除：雨夜' });
  await remove.press('Enter');
  await expect(remove).toHaveCount(0);
  await page.getByRole('button', { name: '恢复标签' }).click();
  await expect(remove).toBeVisible();
});

test('明暗主题的状态色、禁用文字和静态加载占位', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const badge = page.getByRole('img', { name: '未读信件 128' });
  await expect(badge).toHaveCSS('color', 'rgb(224, 154, 124)');
  await expect(page.locator('.au-button--danger .au-button__label')).toHaveCSS(
    'color',
    'rgb(139, 131, 119)',
  );
  await page.getByRole('button', { name: '切换到亮色羊皮纸' }).click();
  await expect(badge).toHaveCSS('color', 'rgb(140, 62, 38)');
  await expect(page.locator('.au-button--danger .au-button__label')).toHaveCSS(
    'color',
    'rgb(118, 106, 89)',
  );
  await expect(page.getByRole('img', { name: '馆员' })).toHaveJSProperty('complete', true);
  for (const selector of ['.au-spinner', '.au-skeleton--pulse']) {
    const el = page.locator(selector).first();
    await expect(el).toBeVisible();
    await expect(el).toHaveCSS('animation-name', 'none');
  }
  await expect(page.locator('.au-skeleton--circle')).toHaveCSS('height', '40px');
});

test('窄屏长提示换行，鼠标移出后消失', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const trigger = page.getByRole('button', { name: '查看长提示' });
  await trigger.hover();
  const tip = page.getByRole('tooltip');
  await expect(tip).toBeVisible();
  const box = await tip.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(360);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.mouse.move(0, 0);
  await expect(tip).toHaveCount(0);
});

test('图录的 11 个直达地址可定位，刷新和返回后保留目录项', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: '组件索引' });
  const links = nav.getByRole('link');
  await expect(links).toHaveCount(11);
  for (const link of await links.all()) {
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^#components\/[a-z-]+$/);
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page.locator(`[id="${href!.slice(1)}"]`)).toBeInViewport();
  }
  await page.goto('/#components/button');
  await page.reload();
  await expect(nav.getByRole('link', { name: 'Button', exact: true })).toHaveAttribute(
    'aria-current',
    'location',
  );
  await expect(page.locator('[id="components/button"]')).toBeInViewport();
  await page.getByRole('button', { name: 'Overview' }).click();
  await expect(page.getByRole('button', { name: /打开组件图录/ })).toBeVisible();
  await page.goBack();
  await expect(page.locator('[id="components/button"]')).toBeInViewport();
});

test('实色按钮的纸墨映射随主题反转，静态面板悬停保持原样', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const button = page.getByRole('button', { name: '首页' });
  const panel = page.locator('[id="components/button"]');
  const shadow = await panel.evaluate((el) => getComputedStyle(el).boxShadow);
  await panel.hover();
  await expect(panel).toHaveCSS('box-shadow', shadow);
  await expect(button).toHaveCSS('background-color', 'rgb(232, 224, 209)');
  await expect(button).toHaveCSS('color', 'rgb(17, 16, 15)');
  await page.getByRole('button', { name: '切换到亮色羊皮纸' }).click();
  await expect(button).toHaveCSS('background-color', 'rgb(41, 34, 30)');
  await expect(button).toHaveCSS('color', 'rgb(233, 226, 210)');
});
