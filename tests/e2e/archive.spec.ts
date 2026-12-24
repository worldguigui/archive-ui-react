import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/#components/archive-header');
});
test('合订本内容跟随参考画稿，画框与成像独立', async ({ page }) => {
  const archive = page.getByRole('region', { name: '图文组件' });
  const cover = archive.locator('.au-cover');
  const image = cover.getByRole('img');
  await image.scrollIntoViewIfNeeded();
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  async function checkTreatment() {
    await expect(image).toHaveCSS('filter', 'none');
    await expect(
      cover.locator('[data-treatment="archival"][data-graded="true"] canvas'),
    ).toBeVisible();
    await expect(image).toHaveCSS('opacity', '0');
  }
  await checkTreatment();
  await archive.getByRole('button', { name: '封面胶片框' }).click();
  await expect(cover.locator('.au-film-frame')).toBeVisible();
  await checkTreatment();
  await page.getByRole('button', { name: '盐湖来风' }).click();
  await expect(cover.getByRole('heading')).toHaveText('风的刻度');
  await expect(archive.getByRole('region', { name: '盐湖测绘日志' })).toBeVisible();
  await checkTreatment();
  await archive.getByRole('button', { name: '收藏副本' }).click();
  await expect(archive.getByRole('article')).toHaveAttribute('data-selected', 'true');
  await page.getByRole('button', { name: '收起插画' }).click();
  await expect(archive.locator('img')).toHaveCount(0);
});
test('目录键盘跳转、帧号与小尺寸降级', async ({ page }) => {
  const index = page.getByRole('navigation', { name: '卷内目录' });
  await index.getByRole('link', { name: '底片' }).press('Enter');
  await expect(page).toHaveURL(/#components\/film-frame$/);
  await expect(index.getByRole('link', { name: '底片' })).toHaveAttribute('aria-current', 'page');
  const area = page.locator('.pg-archive__film');
  for (const size of ['XS', 'SM', 'MD', 'LG']) {
    await area.getByRole('button', { name: size, exact: true }).click();
    const number = area.getByText('35 MM · 012');
    if (size === 'XS' || size === 'SM') await expect(number).toBeHidden();
    else await expect(number).toBeVisible();
    const bounds = await area.locator('img').boundingBox();
    expect(bounds?.width).toBeGreaterThan(200);
  }
});
test('小屏下两个主题的标题、印章、图像和长编号均不横向溢出', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  const archive = page.locator('.pg-archive');
  await archive.getByRole('button', { name: '封面胶片框' }).click();
  await archive
    .locator('.pg-archive-header__number')
    .first()
    .evaluate((el) => (el.textContent = 'AR'.repeat(60)));
  for (const study of ['盐湖来风', '夜班电台']) {
    await page.getByRole('button', { name: study }).click();
    await expect(archive.locator('.au-stamp').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await archive.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});
test('统一图录覆盖全部 100 个公开组件条目，不重复、不漏链', async ({ page }) => {
  const links = page.locator('.pg-index a');
  await expect(links).toHaveCount(100);
  const ids = await links.evaluateAll((els) =>
    els.map((el) => (el as HTMLAnchorElement).hash.slice(1)),
  );
  expect(new Set(ids).size).toBe(100);
  expect(
    await page.evaluate(
      (keys) => keys.filter((key) => document.querySelectorAll('[id="' + key + '"]').length !== 1),
      ids,
    ),
  ).toEqual([]);
});
