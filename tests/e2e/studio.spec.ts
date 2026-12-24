import { expect, test } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/#components/container');
});
test('内容工作台切换预览、调节分区与轮播', async ({ page }) => {
  const studio = page.locator('.pg-studio');
  await studio.getByRole('radio', { name: '博客' }).press('ArrowRight');
  await expect(studio.getByRole('radio', { name: '播放列表' })).toBeChecked();
  await studio.getByRole('button', { name: '下一张' }).click();
  await expect(studio.locator('.au-carousel')).toContainText('山谷里的信');
  const handle = studio.getByRole('separator');
  await handle.press('End');
  await expect(handle).toHaveAttribute('aria-valuenow', '72');
  await handle.press('ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '71');
  await studio.getByText('排期说明').click();
  await expect(studio.getByText(/日期与时间按本地/)).toBeVisible();
});
test('级联选择清理下级、保存通知与二次确认', async ({ page }) => {
  const studio = page.locator('.pg-studio');
  await studio.getByLabel('频道').click();
  await page.getByRole('option', { name: '生活' }).click();
  await studio.getByLabel('子栏目').click();
  await page.getByRole('option', { name: '摄影' }).click();
  await studio.getByLabel('频道').click();
  await page.getByRole('option', { name: '旅行' }).click();
  await expect(studio.getByLabel('子栏目')).toHaveCount(0);
  await studio.getByLabel('文章名称').fill('短文');
  await studio.getByRole('gridcell', { name: '2026-04-17' }).click();
  await studio.getByText('保存草稿').click();
  await expect(page.locator('.au-notification')).toContainText('短文 · 2026-04-17');
  await studio.getByText('清空结果').click();
  await page.getByRole('dialog').getByText('取消').click();
  await expect(studio.locator('.au-result')).toContainText('短文');
  await studio.getByText('清空结果').click();
  await page.getByRole('dialog').getByText('确认').click();
  await expect(studio.locator('.au-result')).toContainText('未保存');
});
test('抽屉键盘退出和窄屏布局', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 710 });
  const trigger = page.getByRole('button', { name: '发布须知' });
  await trigger.click();
  await expect(page.getByRole('dialog', { name: '发布须知' })).toBeInViewport();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await page.getByRole('button', { name: '预览加载' }).click();
  await expect(page.locator('.au-loading')).toHaveAttribute('aria-busy', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('button', { name: '返回顶部' }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test('本地附件在网格中保持按钮上下留白一致', async ({ page }) => {
  const upload = page.getByLabel('本地附件');
  for (const theme of ['dark', 'light']) {
    if (theme === 'light') await page.getByRole('button', { name: /切换到亮色/ }).click();
    for (const width of [1240, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const selected of [false, true]) {
        await upload.setInputFiles(
          selected ? { name: '附件.txt', mimeType: 'text/plain', buffer: Buffer.from('test') } : [],
        );
        const gap = await upload.evaluate((input) => {
          const style = getComputedStyle(input);
          const button = getComputedStyle(input, '::file-selector-button');
          const top = parseFloat(style.paddingTop);
          const bottom = input.clientHeight - top - parseFloat(button.height);
          return Math.abs(top - bottom);
        });
        expect(gap).toBeLessThanOrEqual(1);
      }
    }
  }
});
