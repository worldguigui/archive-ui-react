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
    color: 'color(srgb 0.117647 0.101961 0.0862745)',
    grain: '0.48',
    vignette: '0.22',
    repeat: 'repeat',
  });
  expect(lightSheet).toMatchObject({
    color: 'color(srgb 0.94902 0.921569 0.886275)',
    texture: darkSheet.texture,
    grain: '0.48',
    vignette: '0.22',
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
  await page.getByRole('button', { name: '切换到亮色' }).click();
  expect(await layers(real)).toEqual(lightSheet);
});

test('窄屏材质切换不串用纸面纹理和照明', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/#materials');
  const dark = page.getByRole('region', { name: '暗色样张' });
  const initial = await layers(dark);
  await page.getByRole('button', { name: '哑光' }).click();
  expect(await textureFilters(dark)).toContain('m-grain-light');
  expect((await layers(dark)).color).toBe(initial.color);
  expect((await layers(dark)).vignette).toBe('0');
  await page.getByRole('button', { name: '胶片' }).click();
  expect((await layers(dark)).color).toBe(initial.color);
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
  expect(matte.grain).toBe('0.24');
  expect((await layers(light)).grain).toBe('0.16');
  await page.getByRole('button', { name: '胶片' }).click();
  const film = await layers(dark);
  expect(film).toMatchObject({ grain: '0.36', vignette: '0.22', repeat: 'no-repeat' });
  expect(await layers(light)).toMatchObject({
    grain: '0.42',
    texture: expect.stringContaining('film-emulsion-light.webp'),
  });
  await page.getByRole('slider', { name: '纹理强度' }).press('Home');
  expect((await layers(light)).grain).toBe('0');
  await page.getByRole('button', { name: 'Render Lab' }).click();
  await expect(page.locator('.pg-lab__sample')).toHaveCount(3);
  expect(await layers(page.locator('.pg-lab__sample.au-material--plain'))).toEqual(matte);
  expect(await layers(page.locator('.pg-lab__sample.au-material--film'))).toEqual(film);
});

test('订单后台切换主题时三种材质共用底色，筛选保留状态', async ({ page }) => {
  await page.goto('/#admin');
  const panels = page.locator('.au-panel');
  await expect(panels).toHaveCount(3);
  await page.getByLabel('搜索订单').fill('耳机');
  let previous = '';
  for (const name of ['暗色', '亮色']) {
    await page.getByRole('radio', { name }).click();
    const colors = await panels.evaluateAll((items) =>
      items.map((el) => getComputedStyle(el).backgroundColor),
    );
    expect(new Set(colors).size).toBe(1);
    const lights = await panels.evaluateAll((items) =>
      items.map((el) => getComputedStyle(el).backgroundImage),
    );
    expect(new Set(lights).size).toBe(1);
    expect(colors[0]).not.toBe(previous);
    previous = colors[0];
    await expect(page.locator('tbody tr')).toHaveCount(2);
  }
  await page.getByText('重置').click();
  await expect(page.locator('tbody tr')).toHaveCount(4);
});
