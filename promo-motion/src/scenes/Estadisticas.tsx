import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, spring, clamp, lerp, rnd} from '../anim';
import {C, F, limeA, snpA} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular} from '../components/Texto';
import {fmt} from '../datos';
import {useVertical, vx, vy} from '../formato';

const PWD = 820;
const PHT = 440;
const POS_H = [
  {x: 120, y: 100},
  {x: 980, y: 100},
  {x: 120, y: 580},
  {x: 980, y: 580},
];
// vertical: una columna de cuatro paneles
const POS_V = [0, 1, 2, 3].map((i) => ({x: vx(130), y: vy(40 + i * 470)}));
let POS = POS_H;
const centro = (i: number) => [POS[i].x + PWD / 2, POS[i].y + PHT / 2];
export const T_PANEL = [0.25, 2.65, 4.65, 6.65];

const Panel: React.FC<{i: number; titulo: string; activo: number; vis: number; children: React.ReactNode}> = ({i, titulo, activo, vis, children}) => (
  <div
    style={{
      position: 'absolute',
      left: POS[i].x,
      top: POS[i].y,
      width: PWD,
      height: PHT,
      borderRadius: 26,
      background: `linear-gradient(160deg, ${C.surface2}, ${C.surface})`,
      border: `1.5px solid ${activo > 0.5 ? limeA(0.6) : C.border}`,
      boxShadow: `0 30px 80px rgba(0,0,0,0.5)${activo > 0.5 ? `, 0 0 40px ${limeA(0.12)}` : ''}`,
      padding: '30px 36px',
      boxSizing: 'border-box',
      overflow: 'hidden',
      opacity: vis,
    }}
  >
    <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 17, letterSpacing: '0.12em', color: C.muted}}>{titulo}</div>
    {children}
  </div>
);

// --- A: evolución de puntos SNP (30 días)
const SERIE = (() => {
  const v: number[] = [];
  let x = 2126;
  for (let d = 0; d < 30; d++) {
    v.push(x);
    x += 6 + (rnd(d * 1.7) - 0.45) * 26;
  }
  const k = (2310 - 2126) / (v[29] - 2126);
  return v.map((y) => 2126 + (y - 2126) * k);
})();

const PanelSNP: React.FC<{t: number}> = ({t}) => {
  const k = ease.inOutCubic(p(t, 0, 1.6));
  const W = 748;
  const H = 230;
  const min = Math.min(...SERIE);
  const max = Math.max(...SERIE);
  const pts = SERIE.map((v, d) => [(d / 29) * W, H - ((v - min) / (max - min)) * (H - 20) - 10]);
  const n = Math.max(2, Math.ceil(k * 30));
  const visibles = pts.slice(0, n);
  const path = visibles.map((q, j) => `${j ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');
  const area = `${path} L ${visibles[visibles.length - 1][0]} ${H} L 0 ${H} Z`;
  const valor = Math.round(lerp(2126, 2310, k));
  const iMax = SERIE.indexOf(max);
  return (
    <>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 8}}>
        <div style={{fontFamily: F.display, fontSize: 72, color: C.snp, lineHeight: 1}}>{fmt(valor)}</div>
        <div style={{fontFamily: F.display, fontSize: 36, color: C.lime, opacity: p(t, 1.2, 1.5)}}>+184</div>
      </div>
      <svg width={W} height={H + 30} style={{position: 'absolute', left: 36, bottom: 24, overflow: 'visible'}}>
        <defs>
          <linearGradient id="areaSnp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={snpA(0.35)} />
            <stop offset="1" stopColor={snpA(0)} />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((g) => (
          <line key={g} x1={0} x2={W} y1={(g * H) / 3} y2={(g * H) / 3} stroke={C.border} strokeWidth={1} />
        ))}
        <path d={area} fill="url(#areaSnp)" />
        <path d={path} fill="none" stroke={C.snp} strokeWidth={4} strokeLinejoin="round" style={{filter: `drop-shadow(0 0 8px ${snpA(0.6)})`}} />
        <circle cx={visibles[visibles.length - 1][0]} cy={visibles[visibles.length - 1][1]} r={8} fill={C.snp} />
        {n > iMax && (
          <g opacity={p(t, 0.9, 1.2)}>
            <circle cx={pts[iMax][0]} cy={pts[iMax][1]} r={6} fill="none" stroke={C.text} strokeWidth={2} />
          </g>
        )}
        <text x={0} y={H + 26} fill={C.muted} fontFamily="Archivo" fontWeight={700} fontSize={15} letterSpacing="1.5">HACE 30 DÍAS</text>
        <text x={W} y={H + 26} fill={C.muted} fontFamily="Archivo" fontWeight={700} fontSize={15} textAnchor="end" letterSpacing="1.5">HOY</text>
      </svg>
    </>
  );
};

// --- B: balance de temporada
const PanelBalance: React.FC<{t: number}> = ({t}) => {
  const k = ease.inOutCubic(p(t, 0, 1.1));
  const R = 118;
  const L = 2 * Math.PI * R;
  const v = 0.7 * k;
  const ult = ['V', 'V', 'D', 'V', 'V'];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 56, marginTop: 22}}>
      <div style={{position: 'relative', width: 2 * R + 40, height: 2 * R + 40}}>
        <svg width={2 * R + 40} height={2 * R + 40} style={{transform: 'rotate(-90deg)'}}>
          <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke={C.surface3} strokeWidth={26} />
          <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke="rgba(255,92,99,0.85)" strokeWidth={26} strokeDasharray={`${L * 0.3 * k} ${L}`} strokeDashoffset={-L * 0.7 * k} />
          <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke={C.lime} strokeWidth={26} strokeDasharray={`${L * v} ${L}`} strokeLinecap="butt" style={{filter: `drop-shadow(0 0 10px ${limeA(0.5)})`}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: F.display, fontSize: 76, color: C.text, lineHeight: 1}}>{Math.round(v * 100)}%</div>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 15, color: C.muted, letterSpacing: '0.12em'}}>VICTORIAS</div>
        </div>
      </div>
      <div>
        <div style={{display: 'flex', gap: 30}}>
          <div>
            <div style={{fontFamily: F.display, fontSize: 64, color: C.lime, lineHeight: 1}}>{Math.round(14 * k)}</div>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 15, color: C.muted, letterSpacing: '0.12em'}}>GANADOS</div>
          </div>
          <div>
            <div style={{fontFamily: F.display, fontSize: 64, color: C.danger, lineHeight: 1}}>{Math.round(6 * k)}</div>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 15, color: C.muted, letterSpacing: '0.12em'}}>PERDIDOS</div>
          </div>
        </div>
        <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 15, color: C.muted, letterSpacing: '0.12em', marginTop: 30}}>ÚLTIMOS 5 PARTIDOS</div>
        <div style={{display: 'flex', gap: 10, marginTop: 12}}>
          {ult.map((r, i) => {
            const s = spring(t - 0.7 - i * 0.12, {stiff: 300, damp: 15});
            return (
              <div key={i} style={{width: 54, height: 54, borderRadius: 12, transform: `scale(${s})`, background: r === 'V' ? C.lime : 'rgba(255,92,99,0.18)', border: r === 'V' ? 'none' : `2px solid ${C.danger}`, color: r === 'V' ? C.ink : C.danger, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.display, fontSize: 28}}>
                {r}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// --- C: parejas que ganan + % por número de partido
const NODOS = [1, 2, 3, 4, 5, 7];
const ARISTAS: [number, number, number][] = [
  [0, 1, 0.66],
  [2, 3, 0.78],
  [4, 5, 0.6],
  [0, 2, 0.5],
  [1, 3, 0.55],
  [3, 5, 0.42],
  [0, 4, 0.45],
  [2, 5, 0.38],
];
const PanelParejas: React.FC<{t: number}> = ({t}) => {
  const R = 135;
  const cx = 170;
  const cy = 190;
  const pos = NODOS.map((_, i) => [cx + R * Math.cos((i / 6) * 2 * Math.PI - Math.PI / 2), cy + R * Math.sin((i / 6) * 2 * Math.PI - Math.PI / 2)]);
  const best = ease.outCubic(p(t, 1.0, 1.4));
  const barras = [72, 64, 58, 61, 49];
  return (
    <div style={{position: 'relative', height: 370}}>
      <svg width={360} height={380} style={{position: 'absolute', left: -10, top: 0, overflow: 'visible'}}>
        {ARISTAS.map(([a, b, w], i) => {
          const k = ease.outCubic(p(t, 0.1 + i * 0.07, 0.6 + i * 0.07));
          const esBest = i === 1;
          const x2 = lerp(pos[a][0], pos[b][0], k);
          const y2 = lerp(pos[a][1], pos[b][1], k);
          return <line key={i} x1={pos[a][0]} y1={pos[a][1]} x2={x2} y2={y2} stroke={esBest && best > 0 ? C.lime : 'rgba(244,245,241,0.35)'} strokeWidth={2 + w * 12 + (esBest ? best * 4 : 0)} strokeLinecap="round" opacity={esBest ? 1 : 1 - 0.5 * best} style={esBest && best > 0 ? {filter: `drop-shadow(0 0 10px ${limeA(0.8)})`} : undefined} />;
        })}
        {NODOS.map((n, i) => {
          const s = spring(t - i * 0.06, {stiff: 260, damp: 16});
          const on = (i === 2 || i === 3) && best > 0.5;
          return (
            <g key={n} transform={`translate(${pos[i][0]} ${pos[i][1]}) scale(${s})`}>
              <circle r={30} fill={on ? C.lime : C.surface3} stroke={on ? C.lime : C.borderStrong} strokeWidth={2} />
              <text y={9} textAnchor="middle" fontFamily="Anton" fontSize={24} fill={on ? C.ink : C.text}>J{n}</text>
            </g>
          );
        })}
        <g opacity={best} transform={`translate(${(pos[2][0] + pos[3][0]) / 2 + 34} ${(pos[2][1] + pos[3][1]) / 2})`}>
          <rect x={0} y={-22} width={88} height={40} rx={10} fill={C.lime} />
          <text x={44} y={8} textAnchor="middle" fontFamily="Anton" fontSize={26} fill={C.ink}>78 %</text>
        </g>
      </svg>
      <div style={{position: 'absolute', left: 400, top: 10, width: 340}}>
        <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 14, color: C.muted, letterSpacing: '0.1em', marginBottom: 16}}>% VICTORIAS POR Nº DE PARTIDO</div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 22, height: 260}}>
          {barras.map((v, i) => {
            const k = ease.outCubic(p(t, 0.5 + i * 0.1, 1.3 + i * 0.1));
            return (
              <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: 48}}>
                <div style={{fontFamily: F.display, fontSize: 24, color: i === 0 ? C.lime : C.text, opacity: k}}>{Math.round(v * k)}</div>
                <div style={{width: 48, height: (v / 80) * 200 * k, borderRadius: 8, background: i === 0 ? C.lime : `linear-gradient(180deg, ${C.lapi}, rgba(97,226,201,0.35))`}} />
                <div style={{fontFamily: F.display, fontSize: 22, color: C.muted}}>{i + 1}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// --- D: momentos decisivos
const PanelClutch: React.FC<{t: number}> = ({t}) => {
  const k = ease.inOutCubic(p(t, 0, 1.0));
  const R = 110;
  const L = 2 * Math.PI * R;
  const chips = [
    ['TIE-BREAKS', '5 – 2'],
    ['REMONTADAS', '3'],
    ['SETS AJUSTADOS', '9 – 4'],
  ];
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 50, marginTop: 26}}>
      <div style={{position: 'relative', width: 2 * R + 30, height: 2 * R + 30}}>
        <svg width={2 * R + 30} height={2 * R + 30} style={{transform: 'rotate(-90deg)'}}>
          <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={C.surface3} strokeWidth={20} />
          <circle cx={R + 15} cy={R + 15} r={R} fill="none" stroke={C.lime} strokeWidth={20} strokeLinecap="round" strokeDasharray={`${L * (8 / 11) * k} ${L}`} style={{filter: `drop-shadow(0 0 10px ${limeA(0.5)})`}} />
        </svg>
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: F.display, fontSize: 74, color: C.text, lineHeight: 1}}>
            {Math.round(8 * k)}
            <span style={{color: C.muted, fontSize: 44}}>/11</span>
          </div>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 14, color: C.muted, letterSpacing: '0.1em'}}>SETS DECISIVOS</div>
        </div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
        {chips.map(([a, b], i) => {
          const s = spring(t - 0.4 - i * 0.15, {stiff: 260, damp: 17});
          return (
            <div key={a} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: 340, padding: '14px 20px', borderRadius: 16, background: C.surface3, border: `1px solid ${C.border}`, opacity: clamp(s), transform: `translateX(${(1 - s) * 40}px)`}}>
              <span style={{fontFamily: F.body, fontWeight: 800, fontSize: 17, letterSpacing: '0.1em', color: C.muted}}>{a}</span>
              <span style={{fontFamily: F.display, fontSize: 34, color: i === 0 ? C.lime : C.text}}>{b}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Estadisticas: React.FC = () => {
  const t = useT();
  const V = useVertical();
  POS = V ? POS_V : POS_H;
  const SF = V ? 1.14 : 1.5; // escala con foco
  const vista0: [number, number, number] = V ? [960, vy(965), 0.8] : [960, 560, 0.94];
  const tit = V ? {left: vx(72), top: vy(1390)} : {left: 160, top: 922};
  const tsz = V ? 80 : 92;
  const foco = (i: number) => centro(i);
  const FOCO: [number, number, number, number][] = [
    // t, cx, cy, escala
    [0, ...foco(0), SF * 1.27] as [number, number, number, number],
    [0.6, ...foco(0), SF] as [number, number, number, number],
    [2.2, ...foco(0), SF] as [number, number, number, number],
    [2.65, ...foco(1), SF] as [number, number, number, number],
    [4.2, ...foco(1), SF] as [number, number, number, number],
    [4.65, ...foco(2), SF] as [number, number, number, number],
    [6.2, ...foco(2), SF] as [number, number, number, number],
    [6.65, ...foco(3), SF] as [number, number, number, number],
    [7.3, ...foco(3), SF] as [number, number, number, number],
    [8.1, vista0[0], vista0[1], vista0[2]] as [number, number, number, number],
    [9, vista0[0], vista0[1], vista0[2] * 0.96] as [number, number, number, number],
  ];
  const cx = keys(t, FOCO.map((f) => [f[0], f[1]] as [number, number]), ease.inOutCubic);
  const cy = keys(t, FOCO.map((f) => [f[0], f[2]] as [number, number]), ease.inOutCubic);
  const S = keys(t, FOCO.map((f) => [f[0], f[3]] as [number, number]), ease.inOutCubic);
  const entra = ease.outCubic(p(t, 0, 0.5));
  const salida = ease.inCubic(p(t, 8.5, 9));
  const ry = keys(t, [[0, -8], [2.4, 6], [4.4, -6], [6.4, 6], [8.1, 0]], ease.inOutSine) * (V ? 0.6 : 1);
  const vista = keys(t, [[7.2, 0], [7.8, 1]]);
  const visD = (i: number) => {
    const foc = [0, 2.65, 4.65, 6.65];
    const fin = [2.45, 4.45, 6.45, 99];
    const a = clamp(Math.min((t - foc[i] + 0.45) / 0.3, (fin[i] - t) / 0.3));
    const base = V ? 0.1 : 0.22;
    return Math.max(base + (1 - base) * a, vista);
  };
  const activo = (i: number) => (t >= T_PANEL[i] - 0.3 && (i === 3 || t < T_PANEL[i + 1] - 0.3) && t < 7.4 ? 1 : 0);
  return (
    <AbsoluteFill>
      <Fondo glow={0.07} glowY={50} />
      <AbsoluteFill style={{perspective: 2400, opacity: entra * (1 - salida * 0.3)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${960 - cx * S}px, ${540 - cy * S}px) scale(${S})`}}>
          <div style={{position: 'absolute', inset: 0, transform: `rotateY(${ry}deg)`, transformOrigin: `${cx}px ${cy}px`}}>
            <Panel i={0} titulo="PUNTOS SNP · ÚLTIMOS 30 DÍAS" activo={activo(0)} vis={visD(0)}>
              <PanelSNP t={t - T_PANEL[0]} />
            </Panel>
            <Panel i={1} titulo="BALANCE DE LA TEMPORADA" activo={activo(1)} vis={visD(1)}>
              <PanelBalance t={t - T_PANEL[1]} />
            </Panel>
            <Panel i={2} titulo="MEJORES PAREJAS" activo={activo(2)} vis={visD(2)}>
              <PanelParejas t={t - T_PANEL[2]} />
            </Panel>
            <Panel i={3} titulo="MOMENTOS DECISIVOS" activo={activo(3)} vis={visD(3)}>
              <PanelClutch t={t - T_PANEL[3]} />
            </Panel>
          </div>
        </div>
      </AbsoluteFill>
      <Titular desde={0.3} hasta={2.3} size={tsz} style={tit}>
        Evolución
      </Titular>
      <Titular desde={2.7} hasta={4.3} size={tsz} style={tit}>
        Rendimiento
      </Titular>
      <Titular desde={4.7} hasta={6.3} size={tsz} style={tit}>
        Parejas <span style={{color: C.lime}}>que ganan</span>
      </Titular>
      <Titular desde={6.7} hasta={7.5} size={tsz} style={tit}>
        Momentos <span style={{color: C.lime}}>decisivos</span>
      </Titular>
    </AbsoluteFill>
  );
};
