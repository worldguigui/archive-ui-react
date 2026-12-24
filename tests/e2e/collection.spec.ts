import { test, expect } from '@playwright/test';
test.beforeEach(async ({ page }) => {
  await page.goto('/#components/table');
});
test('菜单键盘顺序、单选表格与上下文菜单', async ({ page }) => {
  const button = page.getByRole('button', { name: '整理选单' });
  await button.press('ArrowDown');
  const menu = page.getByRole('menu', { name: '整理选单' });
  await expect(menu.getByText('保存选单')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(menu.getByRole('menuitemcheckbox')).toBeFocused();
  await page.keyboard.press('Space');
  await expect(menu.getByRole('menuitemcheckbox')).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
  await page.getByRole('radio', { name: '选中雨夜的呼号' }).check();
  await expect(page.getByRole('table', { name: /录音选单/ })).toHaveAccessibleName(/已选 1 条/);
  const area = page.getByRole('button', { name: /右键操作/ });
  await area.press('Shift+F10');
  const context = page.getByRole('menu', { name: '录音操作' });
  await expect(context).toBeInViewport();
  await context.getByText('保存选单').click();
  await expect(page.getByText('已保存选单')).toBeVisible();
  await area.click({ button: 'right' });
  await expect(context).toBeInViewport();
  await page.keyboard.press('End');
  await expect(context.getByRole('menuitemradio', { name: '海岸' })).toBeFocused();
  await page.keyboard.press('Escape');
});
test('全选、分页、台站树、排序和折叠', async ({ page }) => {
  const table = page.getByRole('table', { name: /录音选单/ });
  await table.getByLabel('全选当前页').check();
  await page.getByRole('button', { name: '下一批录音' }).click();
  await expect(table).toHaveAccessibleName(/已选 3 条/);
  await expect(table).toContainText('午夜的回音');
  const tree = page.getByRole('tree').filter({ hasText: '全部台站' });
  await tree.getByText('全部台站').press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(table).not.toContainText('午夜的回音');
  await table.getByText('频率 MHz').click();
  await expect(table.locator('th[aria-sort]')).toHaveAttribute('aria-sort', 'ascending');
  await expect(table.locator('tbody tr').first()).toContainText('雨夜的呼号');
  await page.getByText('如何保留选单？').press('Space');
  await expect(page.getByText(/切换页码或台站时/)).toBeVisible();
});
test('图像样张随选项卡切换，所有目录都有落点', async ({ page }) => {
  const tab = page.getByRole('tab', { name: '原图' });
  await tab.press('End');
  await expect(page.getByRole('tab', { name: '胶片' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel').locator('.au-image__surface')).toHaveAttribute(
    'data-treatment',
    'film',
  );
  const panel = page.getByRole('tabpanel');
  await expect(panel.locator('canvas')).toBeVisible();
  await expect(panel.locator('img')).toHaveCSS('filter', 'none');
  await page.getByRole('tab', { name: '柔调', exact: true }).click();
  await expect(panel.locator('[data-treatment="archival"] canvas')).toBeVisible();
  await tab.click();
  await expect(panel.locator('canvas')).toHaveCount(0);
  await expect(panel.locator('img')).toHaveCSS('opacity', '1');
  expect(
    await page
      .locator('.pg-index a')
      .evaluateAll((links) =>
        links
          .filter((a) => !document.getElementById((a as HTMLAnchorElement).hash.slice(1)))
          .map((a) => a.textContent),
      ),
  ).toEqual([]);
  await page.getByRole('button', { name: '收起插画' }).click();
  await expect(page.locator('.pg-specimens img')).toHaveCount(0);
});
test('导航键盘进入章节，Escape 回到触发器，步骤改变进度', async ({ page }) => {
  const more = page.getByRole('button', { name: /更多章节/ });
  await more.press('ArrowDown');
  await expect(page.locator('.au-navigation-menu__panel a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(more).toBeFocused();
  await page.locator('.au-steps button').last().click();
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3');
});
