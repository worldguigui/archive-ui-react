import { useState, useEffect } from 'react';
import * as AU from 'archive-ui-react';
import { studies, studyKeys, type Study } from './studies';
import './art-demo.css';

const initial: AU.ImageRecipe = {
  version: 1,
  base: 'neutral@1',
  layers: [
    {
      saturation: 0.86,
      shadows: { color: '#273841', amount: 0.035 },
      highlights: { color: '#e2b387', amount: 0.06 },
    },
    { vignette: { amount: 0.14 }, grain: { texture: 'fine@1', amount: 0.004, seed: 17 } },
  ],
};
const numbers = [1, 2, 3, 4].map((n) => ({ value: String(n), label: '预设 ' + n }));
function save(recipe: AU.ImageRecipe) {
  const anchor = document.createElement('a');
  anchor.download = 'archive-recipe.json';
  anchor.href = URL.createObjectURL(
    new Blob([JSON.stringify(recipe, null, 2)], { type: 'application/json' }),
  );
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
}
interface DemoProps {
  study: Study;
  art: boolean;
  preset: AU.FontPreset;
  choose: (v: AU.FontPreset) => void;
  globalFont: boolean;
  applyFont: (v: boolean) => void;
  reduced: boolean;
  reduce: (v: boolean) => void;
}
export function ArtDemo({
  study,
  art,
  preset,
  choose,
  globalFont,
  applyFont,
  reduced,
  reduce,
}: DemoProps) {
  const [selected, select] = useState(study);
  useEffect(() => select(study), [study]);
  const scene = studies[selected];
  const [series, load] = useState(initial.layers);
  const [sources, calibrate] = useState<Partial<Record<Study, AU.ImageRecipe['source']>>>({});
  const base: AU.ImageRecipe = {
    version: 1,
    base: 'neutral@1',
    source: sources[selected],
    layers: series,
  };
  const baseExposure = series.reduce(
    (total, item) => total + (item.exposureEV ?? 0),
    base.source?.exposureEV ?? 0,
  );
  const baseSaturation = series.reduce((total, item) => total * (item.saturation ?? 1), 1);
  const [patch, update] = useState<AU.ImageLayerSettings>({});
  const [split, move] = useState(38);
  const [message, notify] = useState('');
  const [text, edit] = useState('');
  const [dialog, show] = useState(false);
  const recipe: AU.ImageRecipe = {
    ...base,
    layers: Object.keys(patch).length ? [...base.layers, patch] : base.layers,
  };
  const settings = AU.resolveImageRecipe(recipe);
  function reset(next: AU.ImageRecipe) {
    load(next.layers);
    calibrate(next === initial ? {} : { ...sources, [selected]: next.source });
    update({});
    notify('');
    edit('');
  }
  function apply() {
    try {
      const data: AU.ImageRecipe = JSON.parse(text);
      if (typeof data !== 'object') throw new Error();
      AU.resolveImageRecipe(data);
      if (data.layers.length >= 64) throw new Error();
      reset(data);
      notify('配方已应用');
    } catch {
      notify('配方格式或参数无效，已保留当前效果');
    }
  }
  function slider(
    label: string,
    value: number,
    min: number,
    max: number,
    step: number,
    change: (n: number) => void,
  ) {
    return (
      <div className="pg-art__slider">
        <span>{label}</span>
        <AU.Slider
          aria-label={label}
          value={value}
          min={min}
          max={max}
          step={step}
          size="sm"
          onValueChange={change}
        />
        <output>{value.toFixed(step < 0.01 ? 3 : 2)}</output>
      </div>
    );
  }
  return (
    <AU.FontScope
      preset={preset}
      motion={reduced ? 'reduced' : 'system'}
      id="components/font-scope"
      className="pg-art"
    >
      <AU.Flex align="center" justify="space-between" wrap gap="md">
        <AU.Typography variant="label" tone="secondary">
          STUDY / 08
        </AU.Typography>
        <AU.Flex gap="md" wrap align="center">
          <AU.Checkbox checked={globalFont} onChange={(e) => applyFont(e.target.checked)}>
            整页试用
          </AU.Checkbox>
          <AU.Switch checked={reduced} onChange={(e) => reduce(e.target.checked)}>
            减少动效
          </AU.Switch>
        </AU.Flex>
      </AU.Flex>
      <AU.Segmented
        aria-label="字体预设"
        options={numbers}
        value={String(preset)}
        onValueChange={(v) => choose(Number(v) as AU.FontPreset)}
      />
      <div className="pg-art__grid">
        <div>
          {art && (
            <>
              <div className="pg-art__proof">
                <AU.Image
                  src={scene.image}
                  alt={scene.alt}
                  treatment={recipe}
                  onTreatmentError={(e) => notify(e.message)}
                />
                <img
                  className="pg-art__source"
                  src={scene.image}
                  alt=""
                  style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }}
                />
                <span aria-hidden style={{ left: split + '%' }} />
              </div>
              <div className="pg-art__split">
                <span>原图</span>
                <AU.Slider size="sm" aria-label="原图占比" value={split} onValueChange={move} />
                <span>调色</span>
              </div>
            </>
          )}
          <AU.Typography as="h2" variant="heading">
            {scene.title}
          </AU.Typography>
          <AU.Typography variant="numeric" tone="secondary">
            Nº 0{studyKeys.indexOf(selected) + 1} / 03
          </AU.Typography>
          <AU.Typography>{scene.caption}</AU.Typography>
          <AU.Button variant="outline" size="sm" onClick={() => show(true)}>
            查看排版
          </AU.Button>
          <AU.Dialog open={dialog} onOpenChange={show} title={scene.title}>
            <AU.Typography>{scene.value}</AU.Typography>
            <AU.Typography>{scene.detail}</AU.Typography>
          </AU.Dialog>
        </div>
        <div>
          <AU.Select
            aria-label="对照画稿"
            fullWidth
            options={studyKeys.map((k) => ({ label: studies[k].name, value: k }))}
            value={selected}
            onValueChange={(v) => {
              if (v) select(v as Study);
            }}
          />
          {slider('曝光 EV', settings.exposureEV, -3, 3, 0.05, (n) =>
            update({ ...patch, exposureEV: n - baseExposure }),
          )}
          {slider('彩度', settings.saturation, 0, 2, 0.01, (n) => {
            const saturation = baseSaturation;
            if (saturation) update({ ...patch, saturation: n / saturation });
            else notify('基础配方的彩度为零，请先移除灰度层');
          })}
          {slider('锐度', settings.sharpness, 0, 1, 0.01, (n) =>
            update({ ...patch, sharpness: n }),
          )}
          {slider('暗角', settings.vignette.amount, 0, 1, 0.01, (n) =>
            update({ ...patch, vignette: { amount: n } }),
          )}
          {slider('颗粒', settings.grain.amount, 0, 0.08, 0.001, (n) =>
            update({ ...patch, grain: { amount: n } }),
          )}
          <AU.Collapse title="白平衡与明暗分区">
            <AU.Typography variant="caption" tone="secondary">
              白平衡只影响当前画稿。其他调节由三幅画稿共用。
            </AU.Typography>
            {['红', '绿', '蓝'].map((label, i) => (
              <div key={label}>
                {slider(label + '增益', settings.whiteBalanceRGB[i], 0.5, 1.5, 0.01, (n) => {
                  const [r, g, b] = settings.whiteBalanceRGB;
                  const next: [number, number, number] = [r, g, b];
                  next[i] = n;
                  calibrate({ ...sources, [selected]: { ...base.source, whiteBalanceRGB: next } });
                })}
              </div>
            ))}
            {slider('阴影', settings.shadows.amount, 0, 1, 0.01, (n) =>
              update({ ...patch, shadows: { amount: n } }),
            )}
            {slider('高光', settings.highlights.amount, 0, 1, 0.01, (n) =>
              update({ ...patch, highlights: { amount: n } }),
            )}
          </AU.Collapse>
          <AU.Flex gap="sm" wrap>
            <AU.Button size="sm" onClick={() => save(recipe)}>
              保存配方
            </AU.Button>
            <AU.Button size="sm" variant="ghost" onClick={() => reset(initial)}>
              恢复示例
            </AU.Button>
          </AU.Flex>
        </div>
      </div>
      <AU.Collapse title="导入与编辑配方">
        <AU.Flex gap="sm" wrap>
          {(['archival', 'film'] as const).map((name) => (
            <AU.Button
              key={name}
              variant="ghost"
              size="sm"
              onClick={() => edit(JSON.stringify(AU.getImageRecipe(name), null, 2))}
            >
              读取 {name}
            </AU.Button>
          ))}
        </AU.Flex>
        <AU.Textarea
          fullWidth
          rows={8}
          aria-label="配方 JSON"
          value={text}
          placeholder="粘贴已保存的 JSON，或读取当前配方"
          onChange={(e) => edit(e.target.value)}
        />
        <AU.Flex wrap gap="sm">
          <AU.Button
            variant="outline"
            size="sm"
            onClick={() => edit(JSON.stringify(recipe, null, 2))}
          >
            读取当前配方
          </AU.Button>
          <AU.Button size="sm" onClick={apply}>
            应用配方
          </AU.Button>
        </AU.Flex>
      </AU.Collapse>
      <div role="status">{message}</div>
    </AU.FontScope>
  );
}
