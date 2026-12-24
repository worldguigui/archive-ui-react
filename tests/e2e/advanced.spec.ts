import { test, expect } from '@playwright/test';
test('征稿表单支持搜索多选、穿梭、键盘评分、校验与重置', async ({ page }) => {
  await page.goto('/#components/input-group');
  const form = page.locator('.pg-submission');
  await form.getByText('记录设置').click();
  await expect(form.getByRole('alert')).toContainText('至少两个字');
  await form.getByLabel('专题名').fill('星图');
  await form.getByLabel('关键词').click();
  const search = page.getByPlaceholder('搜索…');
  await search.fill('旅行');
  await search.press('Enter');
  await search.fill('摄影');
  await search.press('Enter');
  await search.press('Escape');
  await expect(form.getByLabel('关键词')).toContainText('+1');
  await form.getByText('建筑').click();
  await form.getByText('移入 →').click();
  await expect(form.getByText('已选 · 2')).toBeVisible();
  await form.getByLabel('3 分').press('ArrowRight');
  await expect(form.getByLabel('4 分')).toBeChecked();
  await form.getByText('记录设置').click();
  await expect(form.locator('output')).toContainText('星图');
  await form.getByText('重置设置').click();
  await expect(form.getByLabel('专题名')).toHaveValue('');
  await expect(form.getByLabel('3 分')).toBeChecked();
});

test('虚拟窗口按需渲染，树按需加载，表格保留行身份', async ({ page }) => {
  await page.goto('/#components/virtual-list');
  const area = page.locator('.pg-reading');
  const list = area.getByRole('list', { name: '万条样张' });
  expect(await list.getByRole('listitem').count()).toBeLessThan(30);
  await list.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await expect(list.getByText(/10000/)).toBeVisible();
  await area.getByRole('radio', { name: '表格' }).click();
  const table = area.getByRole('region', { name: '万条记录' });
  await table.evaluate((e) => (e.scrollTop = e.scrollHeight));
  await expect(table.getByText('10000')).toBeVisible();
  await area.getByText('全部校样').press('ArrowRight');
  const tree = area.getByRole('tree');
  await tree.getByText('夜班电台').click();
  await tree.getByText('未收录').click();
  await expect(tree.locator('[aria-selected=true]')).toHaveCount(2);
  await area.getByLabel('筛选样张').fill('盐湖');
  await area.getByLabel('第 1 行详情').click();
  await expect(area.getByText(/风向仪已经/)).toBeVisible();
});
test('样张预览、提及与引导都可用键盘退出', async ({ page }) => {
  await page.goto('/#components/image-preview');
  const area = page.locator('.pg-reading');
  await area.getByLabel('查看样张').click();
  const dialog = page.getByRole('dialog');
  await dialog.getByText('放大').click();
  await expect(dialog.locator('output')).toContainText('125%');
  await dialog.getByText('旋转').click();
  await expect(dialog.locator('img')).toHaveAttribute('data-quarter', 'true');
  await dialog.getByText('下一幅').click();
  await expect(dialog.locator('output')).toHaveText('100%');
  await page.keyboard.press('Escape');
  const notes = area.getByLabel('校阅意见');
  await notes.fill('请 @小');
  await notes.press('ArrowDown');
  await notes.press('Enter');
  await expect(notes).toHaveValue('请 @小林 ');
  await area.getByText('校阅引导').click();
  await page.getByRole('dialog').getByText('下一步').click();
  await expect(notes).toHaveClass(/au-tour__target/);
  await page.keyboard.press('Escape');
  await expect(notes).not.toHaveClass(/au-tour__target/);
});

test('应用布局在明暗主题与窄屏下保留阅读顺序和局部吸顶', async ({ page }) => {
  await page.goto('/#components/layout');
  const frame = page.locator('.pg-frame');
  const aside = frame.getByLabel('篇目', { exact: true });
  const handle = frame.getByRole('separator');
  await frame.getByText('收起篇目').click();
  await expect(aside).toBeHidden();
  await frame.getByText('展开篇目').click();
  await expect(aside).toBeVisible();
  await frame.getByRole('link', { name: /盐湖来风/ }).click();
  await expect(frame.getByRole('heading')).toHaveText('风的刻度');
  await frame.getByText('回到首篇').click();
  await handle.press('Home');
  await expect(handle).toHaveAttribute('aria-valuenow', '180');
  await handle.press('ArrowDown');
  await expect(handle).toHaveAttribute('aria-valuenow', '190');
  const box = await handle.boundingBox();
  await page.mouse.move(box!.x + 10, box!.y + 5);
  await page.mouse.down();
  await page.mouse.move(box!.x + 10, box!.y + 45);
  await page.mouse.up();
  await expect(handle).toHaveAttribute('aria-valuenow', '230');
  for (const width of [1240, 320]) {
    await page.setViewportSize({ width, height: 850 });
    if (width === 320) await page.getByRole('button', { name: /切换到亮色/ }).click();
    const content = frame.locator('.au-resizable__content');
    await content.evaluate((e) => (e.scrollTop = 80));
    expect(await content.evaluate((e) => e.scrollTop)).toBeGreaterThan(0);
    expect(
      await content.evaluate((e) =>
        Math.abs(e.getBoundingClientRect().top - e.firstElementChild!.getBoundingClientRect().top),
      ),
    ).toBeLessThan(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(frame.locator('.au-page-header__title')).toHaveCSS('font-weight', '400');
    await expect(frame.locator('.au-aside')).toHaveCSS('box-shadow', 'none');
  }
});
