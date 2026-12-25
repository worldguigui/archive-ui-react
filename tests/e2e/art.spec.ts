import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/#components/font-scope');
});
test('字体只作用于当前区域，弹窗和选项随之切换，动效可关闭', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const panel = page.locator('.pg-art');
  const outside = page.locator('.pg-frame .au-page-header__title');
  const font = await outside.evaluate((el) => getComputedStyle(el).fontFamily);
  const title = panel.getByRole('heading');
  for (const n of [1, 2, 3, 4]) {
    await panel.getByText('预设 ' + n).click();
    await expect(panel).toHaveAttribute('data-au-font', String(n));
  }
  await expect(outside).toHaveCSS('font-family', font);
  await expect(title).not.toHaveCSS('font-family', font);
  await panel.getByLabel('对照画稿').click();
  const list = page.getByRole('listbox');
  await expect(list).toHaveCSS(
    'font-family',
    await panel.getByLabel('对照画稿').evaluate((el) => getComputedStyle(el).fontFamily),
  );
  await page.keyboard.press('Escape');
  await panel.getByText('减少动效').click();
  const button = panel.getByRole('button', { name: '查看排版' });
  await expect(button).toHaveCSS('transition-duration', '0s');
  const titleFont = await title.evaluate((el) => getComputedStyle(el).fontFamily);
  await button.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toHaveCSS('animation-name', 'none');
  await expect(dialog.locator('.au-dialog__title')).toHaveCSS('font-family', titleFont);
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await panel.getByText('减少动效').click();
  await expect(button).not.toHaveCSS('transition-duration', '0s');
  await panel.getByText('整页试用').click();
  await expect(outside).toHaveCSS('font-family', titleFont);
  await page.getByRole('button', { name: /切换到亮色/ }).click();
  await expect(panel).toHaveAttribute('data-au-font', '1');
  await page.getByRole('button', { name: /切换到暗色/ }).click();
  await expect(panel).toHaveAttribute('data-au-font', '4');
  await panel.getByText('整页试用').click();
  await expect(outside).toHaveCSS('font-family', font);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(button).toHaveCSS('transition-duration', '0s');
});
test('配方可保存重放，切换主题不改变像素，白平衡按画稿保存', async ({ page }) => {
  const area = page.locator('.pg-art');
  const output = area.locator('canvas');
  await expect(output).toBeVisible();
  const pixels = () => output.evaluate((c: HTMLCanvasElement) => c.toDataURL().slice(-2500));
  const first = await pixels();
  await page.getByRole('button', { name: /切换到亮色/ }).click();
  expect(await pixels()).toBe(first);
  await area.getByLabel('彩度').press('Home');
  await expect.poll(pixels).not.toBe(first);
  const download = page.waitForEvent('download');
  await area.getByText('保存配方').click();
  expect((await download).suggestedFilename()).toBe('archive-recipe.json');
  await area.getByText('导入与编辑配方').click();
  await area.getByText('读取当前配方').click();
  const json = area.getByLabel('配方 JSON');
  const saved = await json.inputValue();
  expect(JSON.parse(saved).layers.at(-1).saturation).toBe(0);
  await area.getByText('恢复示例').click();
  await expect.poll(pixels).toBe(first);
  await json.fill(saved);
  await area.getByText('应用配方').click();
  await expect(area.getByLabel('彩度')).toHaveAttribute('aria-valuenow', '0');
  await json.fill('{}');
  await area.getByText('应用配方').click();
  await expect(area.getByText(/配方格式或参数无效/)).toBeVisible();
  await area.getByText('白平衡与明暗分区').click();
  await area.getByLabel('蓝增益').press('End');
  for (const name of ['电台 · 赛璐璐', '盐湖来风', '夜班电台']) {
    await area.getByLabel('对照画稿').click();
    await page.getByRole('option', { name, exact: true }).click();
    await expect(output).toBeVisible();
    await expect(area.getByLabel('蓝增益')).toHaveAttribute(
      'aria-valuenow',
      name === '夜班电台' ? '1.5' : '1',
    );
  }
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await area.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
});

test('背景图覆盖容器、内容可操作，回顶按钮使用主题表面色', async ({ page }) => {
  const bg = page.locator('.au-image-background');
  await bg.scrollIntoViewIfNeeded();
  for (const width of [1200, 320]) {
    await page.setViewportSize({ width, height: 800 });
    if (width === 320) await page.getByRole('button', { name: /切换到亮色/ }).click();
    await bg.scrollIntoViewIfNeeded();
    await expect(page.locator('.au-back-top')).toHaveCSS(
      'background-color',
      width === 320 ? 'rgb(242, 235, 226)' : 'rgb(30, 29, 27)',
    );
    expect(
      await bg.evaluate((e) => Math.abs(e.clientHeight - e.querySelector('img')!.clientHeight)),
    ).toBeLessThan(2);
  }
  await bg.getByRole('button').click();
  await expect(page.locator('.pg-art')).toBeInViewport();
});
