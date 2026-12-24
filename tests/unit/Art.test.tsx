import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import * as AU from '../../src';
const neutral: AU.ImageRecipe = { version: 1, base: 'neutral@1', layers: [] };
function rgba(...bytes: number[]) {
  return new Uint8ClampedArray(bytes);
}
it('中性配方对全部灰阶恒等，输入与透明像素不变', () => {
  const values = Uint8ClampedArray.from(
    Array.from({ length: 256 }, (_, i) => [i, i, i, 255]).flat(),
  );
  const copy = AU.applyImageRecipe(values, 256, 1, neutral);
  expect(copy).toEqual(values);
  expect(copy).not.toBe(values);
  const input = rgba(88, 11, 32, 0, 128, 128, 128, 32);
  const corrected = AU.applyImageRecipe(input, 2, 1, {
    ...neutral,
    source: { whiteBalanceRGB: [2, 1, 0.5] },
  });
  expect(corrected).toEqual(rgba(88, 11, 32, 0, 176, 128, 92, 32));
  expect(input[4]).toBe(128);
});
it('素材校正只计算一次，后层可关闭颗粒，最后才限幅', () => {
  const base: AU.ImageRecipe = {
    ...neutral,
    source: { exposureEV: 0.1 },
    layers: [{ exposureEV: -0.2, saturation: 0.82, grain: { amount: 0.025, seed: 17 } }],
  };
  const config = AU.resolveImageRecipe({
    ...base,
    layers: [...base.layers, { saturation: 1.05, grain: { amount: 0 } }],
  });
  expect(config.exposureEV).toBeCloseTo(-0.1);
  expect(config.saturation).toBeCloseTo(0.861);
  expect(config.grain).toMatchObject({ amount: 0, seed: 17 });
  expect(base.layers[0].grain?.amount).toBe(0.025);
  expect(
    AU.resolveImageRecipe({
      ...neutral,
      layers: [
        { exposureEV: 4, saturation: 4 },
        { exposureEV: -2, saturation: 0.25 },
      ],
    }),
  ).toMatchObject({ exposureEV: 2, saturation: 1 });
});
it('线性曝光和彩度、明度分区与曲线', () => {
  const input = rgba(128, 128, 128, 255, 0, 0, 0, 255, 255, 255, 255, 255);
  const result = AU.applyImageRecipe(input, 3, 1, {
    ...neutral,
    layers: [
      {
        exposureEV: 1,
        shadows: { color: '#0000ff', amount: 1 },
        highlights: { color: '#ff0000', amount: 1 },
      },
    ],
  });
  expect(result.slice(4)).toEqual(rgba(0, 0, 255, 255, 255, 0, 0, 255));
  const gray = AU.applyImageRecipe(rgba(255, 0, 0, 255), 1, 1, {
    ...neutral,
    layers: [{ saturation: 0 }],
  });
  expect(gray).toEqual(rgba(127, 127, 127, 255));
  const curve = AU.applyImageRecipe(input, 3, 1, {
    ...neutral,
    layers: [
      {
        curve: [
          [0, 0],
          [0.5, 0.25],
          [1, 1],
        ],
      },
    ],
  });
  expect(curve[0]).toBe(92);
  expect(curve[8]).toBe(255);
});
it('颗粒使用固定坐标和种子，暗角与锐度只处理指定区域', () => {
  const pixels = new Uint8ClampedArray(36).fill(128);
  const recipe: AU.ImageRecipe = { ...neutral, layers: [{ grain: { amount: 0.2, seed: 123 } }] };
  const first = AU.applyImageRecipe(pixels, 3, 3, recipe);
  expect(AU.applyImageRecipe(pixels, 3, 3, JSON.parse(JSON.stringify(recipe)))).toEqual(first);
  expect(
    AU.applyImageRecipe(pixels, 3, 3, {
      ...neutral,
      layers: [{ grain: { amount: 0.2, seed: 456 } }],
    }),
  ).not.toEqual(first);
  const lens = AU.applyImageRecipe(pixels, 3, 3, {
    ...neutral,
    layers: [{ vignette: { radius: 0.1, softness: 0.2, amount: 1 } }],
  });
  expect(lens[0]).toBe(0);
  expect(lens[16]).toBe(128);
  pixels[16] = 190;
  expect(
    AU.applyImageRecipe(pixels, 3, 3, { ...neutral, layers: [{ sharpness: 1 }] })[16],
  ).toBeGreaterThan(190);
});
it('非法版本、未知字段、无效曲线和非有限数拒绝执行，组件显示原图', () => {
  for (const extra of [
    { version: 2 },
    { layers: [{ filter: 'bad' }] },
    { layers: [{ saturation: NaN }] },
    {
      layers: [
        {
          curve: [
            [0, 0],
            [0.5, 1],
            [1, 0.7],
          ],
        },
      ],
    },
    { source: { whiteBalanceRGB: [1, 0, 1] } },
  ]) {
    expect(() => AU.resolveImageRecipe({ ...neutral, ...extra } as AU.ImageRecipe)).toThrow();
  }
  const error = vi.fn();
  render(
    <AU.Image
      src="test.png"
      alt="测试原图"
      treatment={{ ...neutral, layers: [{ exposureEV: Infinity }] }}
      onTreatmentError={error}
    />,
  );
  expect(error).toHaveBeenCalled();
  expect(screen.getByRole('img')).toHaveAttribute('src', 'test.png');
});
it('编号配置允许环境映射与显式覆盖，嵌套区域可恢复预设 1', () => {
  const config = { environment: 'production', byEnvironment: { production: 3 } } as const;
  expect(AU.resolveFontPreset(config)).toBe(3);
  expect(AU.resolveFontPreset({ ...config, preset: 2 })).toBe(2);
  expect(AU.resolveFontPreset({ preset: 42 as AU.FontPreset })).toBe(1);
  const { container } = render(
    <AU.FontScope {...config} motion="reduced">
      <AU.FontScope preset={1}>
        <AU.Button>操作</AU.Button>
      </AU.FontScope>
    </AU.FontScope>,
  );
  expect(container.firstChild).toHaveAttribute('data-au-font', '3');
  expect(screen.getByRole('button').closest('.au-font-scope')).toHaveAttribute('data-au-font', '1');
  expect(screen.getByRole('button').closest('.au-font-scope')).toHaveAttribute(
    'data-au-motion',
    'reduced',
  );
  expect(renderToString(<AU.Cover src="test.png" alt="封面" treatment={neutral} />)).toContain(
    'data-treatment="recipe"',
  );
});

it('两种内置预设和展开后的配方使用相同算法，修改副本不会影响其他图片', () => {
  const data = new Uint8ClampedArray(100).fill(128);
  for (const key of ['archival', 'film'] as const) {
    const recipe = AU.getImageRecipe(key);
    expect(AU.applyImageRecipe(data, 5, 5, key)).toEqual(AU.applyImageRecipe(data, 5, 5, recipe));
    expect(AU.applyImageRecipe(data, 5, 5, key)).not.toEqual(data);
    recipe.layers[0].saturation = 0;
    expect(AU.resolveImageRecipe(key).saturation).toBeGreaterThan(0);
  }
  expect(AU.resolveImageRecipe('archival').vignette.amount).toBe(0);
  expect(AU.resolveImageRecipe('film').vignette.amount).toBeGreaterThan(0);
  expect(AU.applyImageRecipe(data, 5, 5, 'archival')).not.toEqual(
    AU.applyImageRecipe(data, 5, 5, 'film'),
  );
});
it('未指定处理使用原图，背景与封面均可指定预设', () => {
  const { container } = render(
    <>
      <AU.Image src="x" alt="原图" />
      <AU.ImageBackground src="x" treatment="film" />
      <AU.Cover src="x" alt="封面" treatment="archival" />
    </>,
  );
  expect(container.querySelector('.au-image canvas')).toBeNull();
  expect(container.querySelector('.au-image-background canvas')).toBeInTheDocument();
  expect(container.querySelector('.au-cover canvas')).toBeInTheDocument();
});
