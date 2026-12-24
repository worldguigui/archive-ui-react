import { test, expect } from '@playwright/test';
test('观测记录 · 校验、键盘选项、跨年日期和重置', async ({ page }) => {
  await page.goto('/#components/form-field');
  const form = page.locator('.pg-record');
  await expect(page.getByRole('navigation', { name: '表单索引' }).getByRole('link')).toHaveCount(
    11,
  );
  const submit = form.getByText('预览提交');
  await submit.click();
  await expect(form.getByText('请输入记录标题')).toBeVisible();
  const title = form.locator('[name=title]');
  await expect(title).toBeFocused();
  await title.fill('夜间');
  const select = form.getByRole('combobox');
  await select.click();
  await select.press('ArrowDown');
  await select.press('Enter');
  await expect(select).toContainText('盐湖观测站');
  const date = form.getByLabel('观测日期', { exact: true });
  await date.click();
  await expect(page.getByRole('gridcell', { name: '1999-12-31' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('gridcell', { name: '2000-01-01' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(date).toBeFocused();
  await date.click();
  await page.keyboard.press('Escape');
  await expect(date).toBeFocused();
  await form.getByRole('slider').press('End');
  await form.getByText('陆地').click();
  await submit.click();
  expect(JSON.parse(await form.locator('pre').innerText())).toMatchObject({
    title: '夜间',
    station: 'lake',
    date: '2000-01-01',
    signal: '100',
  });
  await form.getByText('重置表单').click();
  await expect(title).toHaveValue('');
  await expect(select).toContainText('海岸电台');
  await expect(form.getByRole('slider')).toHaveAttribute('aria-valuenow', '64');
});
test('图录与渲染实验室在窄屏可用', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/#components');
  await page.locator('.pg-record').waitFor();
  const width = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await width()).toBe(320);
  await page.getByLabel('观测日期', { exact: true }).click();
  await page.getByRole('dialog').getByRole('grid').waitFor();
  expect(await width()).toBe(320);
  await page.keyboard.press('Escape');
  await page.goto('/#render-lab');
  await expect(page.getByText('打开表单演示')).toHaveCount(3);
  expect(await width()).toBe(320);
  await page.getByText('打开表单演示').first().click();
  await expect(page.locator('.pg-record')).toBeVisible();
});

test('主题切换同步更新表单和浮层，滑块支持指针拖动', async ({ page }) => {
  await page.goto('/#components');
  const form = page.locator('.pg-record');
  const picker = form.getByRole('combobox');
  const samples = [];
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('button', { name: /切换到亮色/ }).click();
    await picker.click();
    const popup = page.getByRole('listbox');
    await expect(popup).toBeVisible();
    await expect(popup).toBeInViewport({ ratio: 0.99 });
    samples.push(
      await page.evaluate(() =>
        ['.pg-record .au-input', '.au-picker__popup'].map(
          (s) => getComputedStyle(document.querySelector(s)!).backgroundColor,
        ),
      ),
    );
    await page.keyboard.press('Escape');
    await expect(picker).toBeFocused();
  }
  for (const i of [0, 1]) expect(samples[0][i]).not.toBe(samples[1][i]);
  const track = form.locator('.au-slider__track');
  await track.scrollIntoViewIfNeeded();
  const rect = (await track.boundingBox())!;
  await page.mouse.move(rect.x + 2, rect.y + 1);
  await page.mouse.down();
  await page.mouse.move(rect.x + rect.width * 0.75, rect.y + 1, { steps: 6 });
  await page.mouse.up();
  await expect(form.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
});
test('主题编辑器的色板和预览在手机上纵向排列', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/#theme-editor');
  await page.locator('.pg-preview').waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('日历按月移动时保留闰日，取消后不改表单值', async ({ page }) => {
  await page.goto('/#components/date-picker');
  const date = page.getByLabel('观测日期', { exact: true });
  await date.click();
  await expect(page.getByRole('gridcell', { name: '1999-12-31' })).toBeFocused();
  await page.keyboard.press('PageDown');
  await page.keyboard.press('PageDown');
  await expect(page.getByRole('gridcell', { name: '2000-02-29' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('input[name=date]')).toHaveValue('1999-12-31');
});
