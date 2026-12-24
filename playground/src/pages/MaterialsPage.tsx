import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Button, Panel, Typography } from 'archive-ui-react';

const MATERIALS = [
  { value: 'plain', label: '哑光' },
  { value: 'paper', label: '书纸' },
  { value: 'film', label: '胶片' },
] as const;

type StudioMaterial = (typeof MATERIALS)[number]['value'];

/**
 * Materials：材质与光影校准实验台。
 * 滑杆只写两个语义响应系数（--au-texture-scale / --au-lighting-scale），
 * 各材质类负责"档位 × 系数 → 入口变量"的曲线计算，
 * 实验台不覆盖任何材质专属配置 —— 验证"改参数即改质感，无需改组件实现"。
 */
export function MaterialsPage() {
  const [material, setMaterial] = useState<StudioMaterial>('paper');
  const [texture, setTexture] = useState(100);
  const [lighting, setLighting] = useState(100);
  const previewRef = useRef<HTMLDivElement>(null);
  const [effective, setEffective] = useState({ grain: '—', vignette: '—' });

  const studioStyle = {
    '--au-texture-scale': (texture / 100).toFixed(2),
    '--au-lighting-scale': (lighting / 100).toFixed(2),
  } as CSSProperties;

  // 校准反馈：读取预览面板图层槽位实际解析出的不透明度
  useEffect(() => {
    const panels = previewRef.current?.querySelectorAll('.au-panel');
    const panel = panels?.[0];
    if (!panel) return;
    setEffective({
      grain: Array.from(panels, (p) => getComputedStyle(p, '::before').opacity).join(' / '),
      vignette: getComputedStyle(panel, '::after').opacity,
    });
  }, [material, texture, lighting]);

  return (
    <div className="pg-page">
      <section className="pg-studio" aria-label="材质实验台">
        <div className="pg-studio__heading">
          <div>
            <Typography variant="label" tone="secondary">
              MATERIALS / 明暗对照
            </Typography>
            <Typography variant="heading" as="h1">
              材质实验台
            </Typography>
          </div>
          <div className="pg-studio__choices" role="group" aria-label="材质选择">
            {MATERIALS.map(({ value, label }) => (
              <Button
                key={value}
                variant="ghost"
                aria-pressed={value === material}
                onClick={() => setMaterial(value)}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
        <div className="pg-studio__controls">
          <label className="pg-studio__row">
            纹理强度
            <input
              type="range"
              min={0}
              max={100}
              value={texture}
              onChange={(e) => setTexture(Number(e.target.value))}
            />
            <code aria-hidden="true">{(texture / 100).toFixed(2)}</code>
          </label>
          <label className="pg-studio__row">
            暗角强度
            <input
              type="range"
              min={0}
              max={100}
              value={lighting}
              onChange={(e) => setLighting(Number(e.target.value))}
            />
            <code aria-hidden="true">{(lighting / 100).toFixed(2)}</code>
          </label>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setTexture(100);
              setLighting(100);
            }}
          >
            恢复默认强度
          </Button>
        </div>
        <div ref={previewRef} className="pg-studio__preview">
          {(['dark', 'light'] as const).map((mode) => (
            <Panel
              key={mode}
              data-theme={mode}
              material={material}
              style={studioStyle}
              aria-label={mode === 'dark' ? '暗色样张' : '亮色样张'}
              footer={(mode === 'dark' ? '暗色' : '亮色') + ' / ' + material.toUpperCase()}
            >
              <div className="pg-studio__letter">
                <Typography variant="numeric" tone="secondary" as="time" dateTime="03:17">
                  03:17
                </Typography>
                <Typography variant="heading">海岸台的夜班记录</Typography>
                <Typography>
                  雨落了一整夜。三点十七分，耳机里传来一个女人的声音。她慢慢念出我的名字，像在等我答到。
                </Typography>
                <Typography>我走到窗边，海面只剩一盏灯。</Typography>
                <Typography variant="caption" tone="secondary">
                  林岚 / 值班手记，十一月三日
                </Typography>
              </div>
            </Panel>
          ))}
        </div>
        <Typography variant="caption" tone="secondary">
          纹理层（暗 / 亮） {effective.grain} · 暗角层 {effective.vignette} · 滑杆在 1.00
          时与组件默认效果一致。归零可单独查看另一层，环境光始终保留。
        </Typography>
      </section>
      <h3 className="pg-subheading">三级信息密度对照</h3>
      <p className="pg-note">
        同一视觉语言下的三个强度等级：功能面板克制、编辑面板有质感、展示面板有戏剧性。
        层级差异体现在材质、光影与装饰线上。
      </p>
      <div className="pg-grid pg-grid--tiers">
        <Panel title="运行日志" material="plain">
          <p>19:42 · 档案室湿度 61%，一切正常。</p>
          <p>20:15 · 第七排书架的灯管闪烁两次。</p>
        </Panel>
        <Panel title="档案摘录" material="paper" corners footer="ARCHIVE / 002 · EDITORIAL">
          <p>
            风暴过境后的清晨，城市把雨衣遗忘在栏杆上。
            修补匠说，钟表停摆不是因为零件，而是因为没有人记得上一个整点。
          </p>
        </Panel>
        <Panel
          title="绝密档案"
          material="film"
          corners
          className="pg-tier-showcase"
          footer="ARCHIVE / 000 · CLASSIFIED"
        >
          <p>
            编号 1999：回收对象为一只停摆的怀表。表盖内侧刻有至今无人认领的姓名。
            处理意见：封存，禁止上弦。
          </p>
        </Panel>
      </div>
    </div>
  );
}
