import { expect, test } from '@playwright/test';

test('画稿保留观察方式，局部主题独立于页面主题', async ({ page }) => {
  await page.goto('/#components');
  await page.getByRole('button', { name: '切换到亮色羊皮纸' }).click();
  await page.getByRole('button', { name: 'Overview' }).click();
  const study = page.getByRole('region', { name: '画面与排版' });
  const picture = study.getByRole('img');
  const open = study.getByRole('button', { name: /打开组件图录/ });
  await expect(open).toHaveCSS('background-color', 'rgb(232, 224, 209)');
  await expect(picture).toHaveAttribute('alt', /指节/);
  const gray = page.getByRole('button', { name: '灰阶' });
  await gray.focus();
  await page.keyboard.press('Space');
  await expect(picture).toHaveCSS('filter', 'grayscale(1)');
  await page.getByRole('button', { name: '电台 · 赛璐璐' }).click();
  await expect(picture).toHaveAttribute('alt', /明线/);
  await expect(gray).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText(/去掉蓝色以后/)).toBeVisible();
  await page.getByRole('button', { name: '盐湖来风' }).click();
  await expect(study.getByRole('heading')).toHaveText('风的刻度');
  await expect(open).toHaveCSS('background-color', 'rgb(41, 34, 30)');
  await expect(picture).toHaveCSS('filter', 'grayscale(1)');
  await page.getByRole('button', { name: '局部' }).click();
  await expect(picture).toHaveCSS('filter', 'none');
  await expect(picture).not.toHaveCSS('transform', 'none');
  await open.click();
  await expect(page.getByRole('button', { name: '切换到暗色档案' })).toBeVisible();
});

test('窄屏能查看三幅完整画稿和大形，主题环境色不改变正文和状态色', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/');
  const image = page.getByRole('region', { name: '画面与排版' }).getByRole('img');
  const urls = new Set<string>();
  for (const name of ['夜班电台', '电台 · 赛璐璐', '盐湖来风']) {
    await page.getByRole('button', { name }).click();
    await expect(image).toBeVisible();
    urls.add(
      await image.evaluate(async (img: HTMLImageElement) => {
        await img.decode();
        return img.currentSrc;
      }),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      360,
    );
  }
  expect(urls.size).toBe(3);
  await page.getByRole('button', { name: '大形' }).click();
  await expect(image).toHaveCSS('filter', /blur/);
  await page.getByRole('button', { name: '彩稿' }).click();
  await expect(image).toHaveCSS('filter', 'none');
  const panel = page.locator('.au-panel').first();
  const colors = () =>
    panel.evaluate((el) => {
      const css = getComputedStyle(el);
      return {
        ground: css.backgroundColor,
        edge: css.borderColor,
        text: css.color,
        danger: css.getPropertyValue('--au-color-status-danger-text'),
      };
    });
  const before = await colors();
  await page
    .locator('html')
    .evaluate((el) => el.style.setProperty('--au-color-ambient', 'var(--au-color-air-cool)'));
  const after = await colors();
  expect(after.ground).not.toBe(before.ground);
  expect(after.edge).not.toBe(before.edge);
  expect(after.text).toBe(before.text);
  expect(after.danger).toBe(before.danger);
});

test('拿掉插画后仍能按顺序阅读，切换故事时回到中间一条', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '纯排版' }).click();
  const sample = page.getByRole('region', { name: '画面与排版' });
  await expect(sample.getByRole('img')).toHaveCount(0);
  const next = sample.getByRole('button', { name: '下一条' });
  const previous = sample.getByRole('button', { name: '上一条' });
  await expect(sample).toContainText('你还在听吗');
  await next.click();
  await expect(sample).toContainText('自己的声音');
  await expect(next).toBeDisabled();
  await page.setViewportSize({ width: 360, height: 800 });
  await page.getByRole('button', { name: '盐湖来风' }).click();
  await expect(sample).toContainText('线的影子');
  await previous.click();
  await expect(previous).toBeDisabled();
  await expect(sample).toContainText('风速归零');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});
