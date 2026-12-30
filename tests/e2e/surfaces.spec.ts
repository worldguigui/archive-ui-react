import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

function linear(v: number) {
  return v <= 10.31475 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4;
}
function lab(rgb: number[]) {
  const [r, g, b] = rgb.map(linear);
  const [x, y, z] = [
    (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047,
    0.2126729 * r + 0.7151522 * g + 0.072175 * b,
    (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883,
  ].map((v) => (v > 216 / 24389 ? Math.cbrt(v) : (v * 841) / 108 + 4 / 29));
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
// CIEDE2000, D65, unit weighting factors.
function delta(rgb: number[], reference: number[]) {
  const [l, a, b] = lab(rgb),
    [L, A, B] = lab(reference);
  const ratio = (c: number) => Math.sqrt(c ** 7 / (c ** 7 + 25 ** 7));
  const factor = 1 + 0.5 * (1 - ratio((Math.hypot(a, b) + Math.hypot(A, B)) / 2));
  const c = Math.hypot(a * factor, b),
    C = Math.hypot(A * factor, B);
  const rad = Math.PI / 180,
    hue = (x: number, y: number) => (Math.atan2(y, x * factor) / rad + 360) % 360;
  const h = hue(a, b),
    H = hue(A, B);
  const wrap = Math.abs(h - H) > 180;
  const dh = c * C === 0 ? 0 : H - h + (wrap ? (H > h ? -360 : 360) : 0);
  const mid = c * C === 0 ? h + H : (h + H + (wrap ? (h + H < 360 ? 360 : -360) : 0)) / 2;
  const cos = (v: number) => Math.cos(v * rad);
  const t =
    1 -
    0.17 * cos(mid - 30) +
    0.24 * cos(2 * mid) +
    0.32 * cos(3 * mid + 6) -
    0.2 * cos(4 * mid - 63);
  const m = (c + C) / 2,
    q = ((l + L) / 2 - 50) ** 2;
  const dl = (L - l) / (1 + (0.015 * q) / Math.sqrt(20 + q));
  const dc = (C - c) / (1 + 0.045 * m);
  const dH = (2 * Math.sqrt(c * C) * Math.sin((dh * rad) / 2)) / (1 + 0.015 * m * t);
  return Math.sqrt(
    dl * dl +
      dc * dc +
      dH * dH -
      2 * ratio(m) * Math.sin(60 * rad * Math.exp(-(((mid - 275) / 25) ** 2))) * dc * dH,
  );
}
test('材质强度与底色保真度', async ({ page }, info) => {
  await page.setViewportSize({ width: 1360, height: 1100 });
  await page.goto('/surfaces');
  const grid = page.locator('[data-swatches]');
  const results = [];
  for (const theme of ['dark', 'light']) {
    await page.getByLabel('主题').selectOption(theme);
    await page.getByRole('button', { name: '关闭效果' }).click();
    for (const scale of [0, 25, 50, 75, 100, 200]) {
      await page.getByLabel('纹理', { exact: false }).fill(String(scale));
      await grid.evaluate(async (el) =>
        Promise.all(
          [...el.querySelectorAll('.au-panel')].slice(0, 3).map((node) => {
            const img = new Image();
            img.src = getComputedStyle(node, '::before').backgroundImage.slice(5, -2);
            return img.decode();
          }),
        ),
      );
      const png = await grid.screenshot();
      const samples = await grid.evaluate(async (el, data) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + data;
        await img.decode();
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const rect = el.getBoundingClientRect();
        return [...el.querySelectorAll(':scope > div > div,:scope > div > section')].map((node) => {
          const box = node.getBoundingClientRect();
          const { data, width, height } = ctx.getImageData(
            Math.round(box.x - rect.x),
            Math.round(box.y - rect.y),
            Math.floor(box.width),
            Math.floor(box.height),
          );
          const sums = [
            [0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0],
          ];
          const linear = (v: number) =>
            v <= 10.31475 ? v / 3294.6 : ((v / 255 + 0.055) / 1.055) ** 2.4;
          for (let y = 4; y < height - 4; y++)
            for (let x = 4; x < width - 4; x++) {
              const s = sums[Math.min(x, y, width - x, height - y) < 14 ? 1 : 0];
              const i = 4 * (y * width + x);
              const lum =
                0.2126 * linear(data[i]) +
                0.7152 * linear(data[i + 1]) +
                0.0722 * linear(data[i + 2]);
              for (let k = 0; k < 3; k++) s[k] += data[i + k];
              s[3] += lum;
              s[4] += lum * lum;
              s[5]++;
            }
          return sums.map((s) => ({
            rgb: s.slice(0, 3).map((v) => v / s[5]),
            Y: s[3] / s[5],
            sigma: Math.sqrt(Math.max(0, s[4] / s[5] - (s[3] / s[5]) ** 2)),
          }));
        });
      }, png.toString('base64'));
      expect(samples).toHaveLength(32);
      for (const [i, pair] of samples.entries()) {
        if (i % 4 === 0) continue;
        for (const [j, s] of pair.entries()) {
          const base = samples[i - (i % 4)][j];
          const shift = s.rgb.map((v, k) => v - base.rgb[k]);
          const de = delta(s.rgb, base.rgb);
          results.push({
            theme,
            scale,
            material: ['', 'plain', 'paper', 'film'][i % 4],
            region: j ? 'edge' : 'center',
            base: base.rgb,
            ...s,
            shift,
            dL: lab(s.rgb)[0] - lab(base.rgb)[0],
            de,
            pairwise: [1, 2, 3].map((offset) => delta(s.rgb, samples[i - (i % 4) + offset][j].rgb)),
          });
          if (!scale) expect(Math.max(...shift.map(Math.abs))).toBeLessThanOrEqual(1);
          expect(de).toBeLessThanOrEqual(scale > 100 ? 4 : 2);
        }
      }
    }
  }
  await writeFile(info.outputPath('colors.json'), JSON.stringify(results));
});

test('局部底色、环境光、暗角与总光照独立响应', async ({ page }) => {
  await page.goto('/surfaces');
  const sample = page.getByLabel('#31251c paper');
  await page.getByRole('button', { name: '关闭效果' }).click();
  const base = await sample.screenshot();
  await page.getByLabel('暗角').fill('100');
  const edge = await sample.screenshot();
  expect(edge.equals(base)).toBe(false);
  await page.getByLabel('暗角').fill('0');
  await page.getByLabel('环境光').fill('100');
  const ambient = await sample.screenshot();
  expect(ambient.equals(base)).toBe(false);
  expect(ambient.equals(edge)).toBe(false);
  await page.getByLabel('暗角').fill('100');
  await sample.evaluate((el) => {
    el.style.setProperty('--au-color-ambient', 'red');
    el.style.setProperty('--au-lighting-scale', '0');
  });
  expect(await sample.screenshot()).toEqual(base);
});

test('默认排版使用系统字体，宿主可统一覆盖', async ({ page }) => {
  await page.goto('/surfaces');
  const selectors = ['.au-typography--heading', '.au-typography--numeric', '.au-button'];
  for (const selector of selectors) {
    await expect(page.locator(selector).first()).toHaveCSS('font-family', 'system-ui, sans-serif');
  }
  await page.addStyleTag({ content: ':root { --au-font-family: monospace; }' });
  for (const selector of selectors) {
    await expect(page.locator(selector).first()).toHaveCSS('font-family', 'monospace');
  }
});
