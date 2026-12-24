import { expect, test, type Locator } from '@playwright/test';

async function layers(panel: Locator) {
  return panel.evaluate((el) => {
    const grain = getComputedStyle(el, '::before');
    const edge = getComputedStyle(el, '::after');
    const base = getComputedStyle(el);
    return {
      color: base.backgroundColor,
      light: base.backgroundImage,
      texture: grain.backgroundImage,
      repeat: grain.backgroundRepeat,
      grain: grain.opacity,
      falloff: edge.backgroundImage,
      vignette: edge.opacity,
    };
  });
}

// 开发服务器会把小型 SVG 内联。读取实际纹理的滤镜标识，兼容 URL 和 data URI。
async function textureFilters(panel: Locator) {
  return panel.evaluate(async (el) => {
    const url = getComputedStyle(el, '::before').backgroundImage.slice(5, -2);
    const xml = await (await fetch(url)).text();
    const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
    return Array.from(doc.querySelectorAll('filter'), (f) => f.id);
  });
}

test('纸面明暗样张与实际 Panel 档位一致，纹理和暗角独立控制', async ({ page }) => {
  await page.goto('/#materials');
  const dark = page.getByRole('region', { name: '暗色样张' });
  const light = page.getByRole('region', { name: '亮色样张' });
  const darkSheet = await layers(dark);
  const lightSheet = await layers(light);
  expect(darkSheet).toMatchObject({
    color: 'rgb(51, 42, 35)',
    grain: '0.55',
    vignette: '0.38',
    repeat: 'repeat',
  });
  expect(lightSheet).toMatchObject({
    color: 'rgb(236, 225, 198)',
    texture: darkSheet.texture,
    grain: '0.55',
    vignette: '0.38',
  });
  expect(lightSheet.light).not.toBe(darkSheet.light);
  expect(lightSheet.falloff).not.toBe(darkSheet.falloff);
  expect(await textureFilters(dark)).toEqual(['paper']);
  const size = await page.evaluate(async (value) => {
    const img = new Image();
    img.src = value.slice(5, -2);
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, darkSheet.texture);
  expect(size).toEqual([512, 512]);
  await page.getByRole('slider', { name: '纹理强度' }).press('Home');
  expect(await layers(dark)).toEqual({ ...darkSheet, grain: '0' });
  await page.getByRole('slider', { name: '暗角强度' }).press('Home');
  expect(await layers(light)).toEqual({ ...lightSheet, grain: '0', vignette: '0' });
  await page.getByRole('button', { name: '恢复默认强度' }).click();
  expect(await layers(dark)).toEqual(darkSheet);
  await page.getByRole('button', { name: 'Components' }).click();
  const real = page.locator('[id="components/panel"] .au-material--paper');
  expect(await layers(real)).toEqual(darkSheet);
  await page.getByRole('button', { name: '切换到亮色羊皮纸' }).click();
  expect(await layers(real)).toEqual(lightSheet);
});

test('窄屏材质切换不串用纸面纹理和照明', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#materials');
  const dark = page.getByRole('region', { name: '暗色样张' });
  const initial = await layers(dark);
  await page.getByRole('button', { name: '哑光' }).click();
  expect(await textureFilters(dark)).toContain('m-grain-light');
  expect((await layers(dark)).vignette).toBe('0');
  await page.getByRole('button', { name: '胶片' }).click();
  expect((await layers(dark)).texture).toContain('film-emulsion.webp');
  await page.getByRole('button', { name: '书纸' }).click();
  expect(await layers(dark)).toEqual(initial);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('哑光和胶片按主题分配纹理强度，样品区复用正式材质', async ({ page }) => {
  await page.goto('/#materials');
  const dark = page.getByRole('region', { name: '暗色样张' });
  const light = page.getByRole('region', { name: '亮色样张' });
  await page.getByRole('button', { name: '哑光' }).click();
  const matte = await layers(dark);
  expect(matte.grain).toBe('0.32');
  expect((await layers(light)).grain).toBe('0.2');
  await page.getByRole('button', { name: '胶片' }).click();
  const film = await layers(dark);
  expect(film).toMatchObject({ grain: '0.68', vignette: '0.55', repeat: 'no-repeat' });
  expect(await layers(light)).toMatchObject({
    grain: '0.38',
    texture: expect.stringContaining('film-emulsion-light.webp'),
  });
  await page.getByRole('slider', { name: '纹理强度' }).press('Home');
  expect((await layers(light)).grain).toBe('0');
  await page.getByRole('button', { name: 'Render Lab' }).click();
  await expect(page.locator('.pg-lab__sample')).toHaveCount(3);
  expect(await layers(page.locator('.pg-lab__sample.au-material--plain'))).toEqual(matte);
  expect(await layers(page.locator('.pg-lab__sample.au-material--film'))).toEqual(film);
});
