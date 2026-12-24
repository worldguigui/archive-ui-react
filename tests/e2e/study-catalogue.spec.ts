import { expect, test } from '@playwright/test';
import { semanticDark, semanticLight } from '../../src/foundations/tokens';

test('从画风研究带入画稿，在图录里可以分开改变主题与画稿', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '盐湖来风' }).click();
  await page.getByRole('button', { name: /打开组件图录/ }).click();
  const hero = page.locator('.pg-specimens__art');
  const title = page.locator('[id="components/typography"]');
  const root = page.locator('html');
  await expect(hero).toHaveAttribute('alt', /盐湖/);
  await expect(title).toContainText('风的刻度');
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: '切换到暗色档案' }).click();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(hero).toHaveAttribute('alt', /盐湖/);
  await page.getByRole('button', { name: '收起插画' }).click();
  await expect(page.locator('.pg-specimens img')).toHaveCount(0);
  const panel = page.locator('[id="components/button"]');
  const panelColor = () => panel.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.getByRole('button', { name: '夜班电台' }).click();
  const night = await panelColor();
  await page.getByRole('button', { name: '电台 · 赛璐璐' }).click();
  await expect(page.getByRole('button', { name: '电台 · 赛璐璐' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await panelColor()).not.toBe(night);
  await expect(title).toContainText('静默之后');
  await page.getByRole('button', { name: '显示插画' }).click();
  await expect(hero).toHaveAttribute('alt', /明线/);
  await hero.evaluate((img: HTMLImageElement) => img.decode());
  await page.getByRole('button', { name: 'Overview' }).click();
  await expect(root).toHaveCSS('--au-color-ambient', '');
});

test('明暗主题共用真实的表面与字重，CSS 和主题编辑器的颜色映射一致', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#components');
  for (const [name, tokens] of [
    ['夜班电台', semanticDark],
    ['盐湖来风', semanticLight],
  ] as const) {
    await page.getByRole('button', { name }).click();
    const names = [
      'bgSurface',
      'bgElevated',
      'borderSubtle',
      'borderMetal',
      'textPrimary',
      'textSecondary',
      'accentPrimary',
      'accentGold',
    ] as const;
    const actual = await page.locator('html').evaluate(
      (el, names) => {
        const style = getComputedStyle(el);
        return names.map((name) =>
          style
            .getPropertyValue('--au-color-' + name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()))
            .trim(),
        );
      },
      [...names],
    );
    expect(actual).toEqual(names.map((k) => tokens[k]));
    const home = page.getByRole('button', { name: '首页' });
    await page.mouse.move(0, 0);
    await expect(home).toHaveCSS('box-shadow', 'none');
    await expect(home).toHaveCSS('font-weight', '500');
    await expect(page.locator('[id="components/typography"] h3')).toHaveCSS('font-weight', '400');
    await home.hover();
    await expect(home).toHaveCSS('box-shadow', /inset/);
    await page.getByRole('button', { name: '下一页' }).focus();
    await page.keyboard.press('Shift+Tab');
    await expect(home).toBeFocused();
    await expect(home).toHaveCSS('outline-style', 'solid');
  }
});

test('编辑器调色可带入图录，选择画稿时恢复对应主题', async ({ page }) => {
  await page.goto('/#theme-editor');
  await page.getByLabel(/bg-elevated/).fill('#ff0000');
  await page.getByRole('button', { name: /查看组件图录/ }).click();
  const root = page.locator('html');
  await expect(root).toHaveCSS('--au-color-bg-elevated', '#ff0000');
  await page.getByRole('button', { name: '盐湖来风' }).click();
  await expect(root).toHaveCSS('--au-color-bg-elevated', semanticLight.bgElevated);
  await page.setViewportSize({ width: 320, height: 740 });
  for (const name of ['夜班电台', '电台 · 赛璐璐', '盐湖来风']) {
    await page.getByRole('button', { name }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  }
});
