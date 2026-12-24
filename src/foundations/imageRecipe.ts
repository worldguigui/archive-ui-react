type RGB = readonly [number, number, number];
type Point = readonly [number, number];
interface Tone {
  color: string;
  amount: number;
}
interface Lens {
  center: Point;
  radius: number;
  softness: number;
  amount: number;
}
interface Grain {
  texture: 'fine@1';
  seed: number;
  amount: number;
  scale: number;
}
export interface ImageLayerSettings {
  exposureEV?: number;
  saturation?: number;
  sharpness?: number;
  curve?: readonly Point[];
  shadows?: Partial<Tone>;
  highlights?: Partial<Tone>;
  vignette?: Partial<Lens>;
  grain?: Partial<Grain>;
}
export interface ImageRecipe {
  version: 1;
  base: 'neutral@1';
  source?: { whiteBalanceRGB?: RGB; exposureEV?: number };
  layers: readonly ImageLayerSettings[];
}
export type ImagePreset = 'archival' | 'film';
export type ImageTreatment = 'none' | ImagePreset | ImageRecipe;

// 每次生成独立配方，调用方可追加单张修正而不影响其他图片。
export function getImageRecipe(preset: ImagePreset): ImageRecipe {
  switch (preset) {
    case 'archival':
      return {
        version: 1,
        base: 'neutral@1',
        layers: [
          {
            saturation: 0.86,
            curve: [
              [0, 0.002],
              [0.18, 0.19],
              [0.7, 0.69],
              [1, 0.97],
            ],
            highlights: { color: '#e9d9bd', amount: 0.025 },
          },
          { grain: { texture: 'fine@1', amount: 0.002, seed: 17 } },
        ],
      };
    case 'film':
      return {
        version: 1,
        base: 'neutral@1',
        layers: [
          {
            exposureEV: -0.08,
            saturation: 0.96,
            curve: [
              [0, 0.003],
              [0.08, 0.066],
              [0.45, 0.47],
              [0.8, 0.83],
              [1, 0.98],
            ],
            shadows: { color: '#243747', amount: 0.055 },
            highlights: { color: '#ffd397', amount: 0.075 },
          },
          {
            grain: { texture: 'fine@1', amount: 0.006, seed: 31 },
            vignette: { radius: 0.32, softness: 0.39, amount: 0.2 },
          },
        ],
      };
    default:
      throw new TypeError('未知图片预设');
  }
}
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
function check(ok: unknown, key: string): asserts ok {
  if (!ok) throw new TypeError('ImageRecipe 参数无效 · ' + key);
}
function fields(value: unknown, keys: string) {
  check(value && typeof value === 'object' && !Array.isArray(value), keys);
  const allowed = keys.split(' ');
  for (const k of Object.keys(value)) check(allowed.includes(k), k);
}
function valid(v: number, min = 0, max = 1) {
  return Number.isFinite(v) && v >= min && v <= max;
}
function point(v: Point) {
  return Array.isArray(v) && v.length === 2 && valid(v[0]) && valid(v[1]);
}
function tone(base: Tone, patch: Partial<Tone> = {}) {
  fields(patch, 'color amount');
  const t = { ...base, ...patch };
  check(typeof t.color === 'string' && /^#[0-9a-f]{6}$/i.test(t.color) && valid(t.amount), 'tone');
  return t;
}
export function resolveImageRecipe(input: ImageRecipe | ImagePreset) {
  const recipe = typeof input === 'string' ? getImageRecipe(input) : input;
  fields(recipe, 'version base source layers');
  check(recipe.version === 1 && recipe.base === 'neutral@1', 'version / base');
  check(Array.isArray(recipe.layers) && recipe.layers.length <= 64, 'layers');
  const { source = {} } = recipe;
  fields(source, 'whiteBalanceRGB exposureEV');
  const { whiteBalanceRGB = [1, 1, 1] } = source;
  check(
    Array.isArray(whiteBalanceRGB) &&
      whiteBalanceRGB.length === 3 &&
      [...whiteBalanceRGB].every((v) => Number.isFinite(v) && v > 0 && v <= 32),
    'whiteBalanceRGB',
  );
  let { exposureEV = 0 } = source;
  check(Number.isFinite(exposureEV), 'source.exposureEV');
  let saturation = 1,
    sharpness = 0;
  let curve: readonly Point[] = [
    [0, 0],
    [1, 1],
  ];
  let shadows: Tone = { color: '#000000', amount: 0 },
    highlights: Tone = { color: '#ffffff', amount: 0 };
  let vignette: Lens = { center: [0.5, 0.5], radius: 0.45, softness: 0.25, amount: 0 };
  let grain: Grain = { texture: 'fine@1', seed: 0, scale: 1, amount: 0 };
  for (const layer of recipe.layers) {
    fields(layer, 'exposureEV saturation sharpness curve shadows highlights vignette grain');
    const { exposureEV: ev = 0, saturation: sat = 1 } = layer;
    check(Number.isFinite(ev) && Number.isFinite(sat) && sat >= 0, 'exposureEV / saturation');
    if (layer.sharpness !== undefined) {
      check(valid(layer.sharpness), 'sharpness');
      sharpness = layer.sharpness;
    }
    exposureEV += ev;
    saturation *= sat;
    check(Number.isFinite(exposureEV) && Number.isFinite(saturation), 'combined');
    if (layer.curve !== undefined) {
      const c: readonly Point[] = layer.curve;
      check(
        Array.isArray(c) &&
          c.length >= 2 &&
          c.length <= 64 &&
          c[0]?.[0] === 0 &&
          c[c.length - 1]?.[0] === 1,
        'curve',
      );
      for (let i = 0; i < c.length; i++)
        check(point(c[i]) && (!i || (c[i][0] > c[i - 1][0] && c[i][1] >= c[i - 1][1])), 'curve');
      curve = c;
    }
    shadows = tone(shadows, layer.shadows);
    highlights = tone(highlights, layer.highlights);
    if (layer.vignette !== undefined) {
      fields(layer.vignette, 'center radius softness amount');
      vignette = { ...vignette, ...layer.vignette };
      check(
        point(vignette.center) &&
          valid(vignette.amount) &&
          valid(vignette.radius, 0, 2) &&
          valid(vignette.softness, 0, 2),
        'vignette',
      );
    }
    if (layer.grain !== undefined) {
      fields(layer.grain, 'amount seed scale texture');
      grain = { ...grain, ...layer.grain };
      check(
        grain.texture === 'fine@1' &&
          valid(grain.amount) &&
          Number.isInteger(grain.seed) &&
          valid(grain.seed, 0, 4294967295) &&
          valid(grain.scale, 0.25, 64),
        'grain',
      );
    }
  }
  return {
    version: recipe.version,
    base: recipe.base,
    whiteBalanceRGB: [whiteBalanceRGB[0], whiteBalanceRGB[1], whiteBalanceRGB[2]] as RGB,
    exposureEV: clamp(exposureEV, -3, 3),
    saturation: clamp(saturation, 0, 2),
    sharpness,
    curve: curve.map(([x, y]) => [x, y] as Point),
    shadows,
    highlights,
    vignette: { ...vignette, center: [...vignette.center] as Point },
    grain,
  };
}
export type ResolvedImageRecipe = ReturnType<typeof resolveImageRecipe>;

const linear = Float64Array.from({ length: 256 }, (_, i) => {
  const x = i / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
});
function encode(x: number) {
  return Math.round(255 * clamp(x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
}
function rgb(hex: string) {
  return [1, 3, 5].map((i) => linear[parseInt(hex.slice(i, i + 2), 16)]);
}
function smooth(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}
function noise(x: number, y: number, seed: number) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ seed;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296 - 0.5;
}

// 输入和输出都是非预乘 sRGB RGBA8。分区着色依据明度，暗角与颗粒使用输出坐标。
export function createPixelTransform(settings: ResolvedImageRecipe, source?: Uint8ClampedArray) {
  const { whiteBalanceRGB, exposureEV, saturation, curve, shadows, highlights, vignette, grain } =
    settings;
  const gains = whiteBalanceRGB.map((v) => v * 2 ** exposureEV);
  const dark = rgb(shadows.color),
    light = rgb(highlights.color);
  const identity = curve.length === 2 && curve[0][1] === 0 && curve[1][1] === 1;
  return (data: Uint8ClampedArray, width: number, height: number, from = 0, to = height) => {
    for (let y = from; y < to; y++)
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        if (data[i + 3] === 0) continue;
        const r = linear[data[i]] * gains[0],
          g = linear[data[i + 1]] * gains[1],
          b = linear[data[i + 2]] * gains[2];
        const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        let detail = 0;
        if (settings.sharpness && source && x > 0 && x + 1 < width && y > 0 && y + 1 < height) {
          for (const j of [i - 4, i + 4, i - width * 4, i + width * 4]) {
            const adjacent =
              0.2126 * linear[source[j]] * gains[0] +
              0.7152 * linear[source[j + 1]] * gains[1] +
              0.0722 * linear[source[j + 2]] * gains[2];
            detail += ((luma - adjacent) * source[j + 3]) / 255;
          }
          detail *= settings.sharpness * 0.25;
        }
        let level = luma;
        if (!identity && luma <= 1) {
          let j = 1;
          while (curve[j][0] < luma) j++;
          const [a, bottom] = curve[j - 1],
            [end, top] = curve[j];
          level = bottom + ((luma - a) * (top - bottom)) / (end - a);
        }
        const chroma = luma > 0 ? (saturation * level) / luma : 0;
        const low = shadows.amount * (1 - smooth(level * 2)),
          high = highlights.amount * smooth(level * 2 - 1);
        const dist = vignette.amount
          ? Math.hypot(
              (x + 0.5) / width - vignette.center[0],
              (y + 0.5) / height - vignette.center[1],
            )
          : 0;
        const falloff =
          1 -
          vignette.amount *
            (vignette.softness
              ? smooth((dist - vignette.radius) / vignette.softness)
              : Number(dist > vignette.radius));
        const texture = grain.amount
          ? noise(Math.floor(x / grain.scale), Math.floor(y / grain.scale), grain.seed) *
            grain.amount
          : 0;
        for (let k = 0; k < 3; k++) {
          const channel = k === 0 ? r : k === 1 ? g : b;
          const color =
            (level + (channel - luma) * chroma) * (1 - low - high) +
            dark[k] * low +
            light[k] * high;
          data[i + k] = encode((color + detail) * falloff + texture);
        }
      }
  };
}
export function applyImageRecipe(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  recipe: ImageRecipe | ImagePreset,
) {
  check(
    Number.isSafeInteger(width) &&
      Number.isSafeInteger(height) &&
      width > 0 &&
      height > 0 &&
      pixels.length === width * height * 4,
    'RGBA',
  );
  const transform = createPixelTransform(resolveImageRecipe(recipe), pixels);
  const result = new Uint8ClampedArray(pixels);
  transform(result, width, height);
  return result;
}
