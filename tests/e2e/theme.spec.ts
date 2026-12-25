import { expect, test } from '@playwright/test';
import { semanticDark, semanticLight } from '../../src/foundations/tokens/colors';

for (const theme of ['light', 'dark'] as const) {
  test(
    theme + ' nested theme uses local surfaces, shadows and readable accents',
    async ({ page }) => {
      await page.goto('/#components/font-scope');
      await page.locator('.pg-art').first().waitFor();
      const palette = theme === 'dark' ? semanticDark : semanticLight;
      const result = await page.evaluate(
        ({ theme, keys }) => {
          const parent = document.createElement('div');
          parent.dataset.theme = theme === 'dark' ? 'light' : 'dark';
          const scope = document.createElement('div');
          scope.dataset.theme = theme;
          parent.append(scope);
          document.body.append(parent);
          scope.innerHTML = [
            '<div class="au-statistic" data-tone="accent"><strong>4</strong></div>',
            '<div class="au-alert" data-tone="accent"><div class="au-alert__message"><strong>Info</strong></div></div>',
            '<span class="au-stamp" data-tone="accent">OK</span>',
            '<div class="au-progress" data-tone="accent"><div class="au-progress__rail"><div></div></div></div>',
            '<div class="au-badge au-badge--accent au-badge--dot"><div class="au-badge__mark"></div></div>',
            '<button class="au-button au-button--solid au-button--accent">OK</button>',
            '<div class="au-dialog au-material--plain"></div>',
          ].join('');
          const style = getComputedStyle(scope);
          const colors = Object.fromEntries(
            keys.map((key) => {
              const name = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
              return [key, style.getPropertyValue('--au-color-' + name).trim()];
            }),
          );
          const ctx = document.createElement('canvas').getContext('2d')!;
          function luminance(color: string) {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 1, 1);
            const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (v) => {
              const x = v / 255;
              return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
          }
          function contrast(a: string, b: string) {
            const ratio = luminance(a) / luminance(b);
            return Math.max(ratio, 1 / ratio);
          }
          const css = (selector: string) => getComputedStyle(scope.querySelector(selector)!);
          const ground = css('.au-dialog').backgroundColor;
          const button = css('button');
          const ratios = ['.au-statistic strong', '.au-alert strong', '.au-stamp'].map((s) =>
            contrast(css(s).color, ground),
          );
          ratios.push(contrast(button.color, button.backgroundColor));
          const marks = ['.au-progress__rail > div', '.au-badge__mark'].map((s) =>
            contrast(css(s).backgroundColor, ground),
          );
          return { colors, ratios, marks, shadow: css('.au-dialog').boxShadow };
        },
        { theme, keys: Object.keys(palette) },
      );
      expect(result.colors).toEqual(palette);
      expect(result.shadow).toContain(palette.shadow);
      expect(Math.min(...result.ratios)).toBeGreaterThanOrEqual(4.5);
      expect(Math.min(...result.marks)).toBeGreaterThanOrEqual(3);
    },
  );
}
