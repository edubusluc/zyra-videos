import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, lerp, clamp} from '../anim';
import {C, F, LOGO_PIEZAS, LOGO_VB, limeA} from '../theme';
import {Pista, PISTA_W, PISTA_H, M} from '../components/Pista';
import {Fondo} from '../components/Fondo';
import {LogoZ} from '../components/Logo';
import {Escenario, BurbujaMsg, CAM_SABADO} from './Sabado';
import {burbujas} from './burbujas';
import {useVertical, vx, vy} from '../formato';

type Pt = [number, number];

// Logo final: centrado en (960, 450), alto 380 px.
const LH = 380;
const LW = (LH * LOGO_VB.w) / LOGO_VB.h;
const LX = 960 - LW / 2;
const LY = 450 - LH / 2;
const SC_PISTA = 0.95; // escala de la pista cenital al plegarse
const CY = 540;

// Punto de la pista (vista cenital, sin giro) a pantalla.
const aPantalla = (x: number, y: number): Pt => [960 + (x - PISTA_W / 2) * SC_PISTA, CY + (y - PISTA_H / 2) * SC_PISTA];
// Punto del logo (viewBox) a coordenadas locales del logo (alto LH).
const aLogo = (q: Pt): Pt => [(q[0] * LH) / LOGO_VB.h, (q[1] * LH) / LOGO_VB.h];

// Cada fragmento nace de una línea horizontal de la pista: fondo, saque, saque, fondo.
const ORIGEN: {y: number; orden: ('TL' | 'TR' | 'BL' | 'BR')[]}[] = [
  {y: 0, orden: ['TR', 'TL', 'BL', 'BR']},
  {y: 3.05 * M, orden: ['TL', 'BL', 'BR', 'TR']},
  {y: 16.95 * M, orden: ['BR', 'TR', 'TL', 'BL']},
  {y: PISTA_H, orden: ['BL', 'BR', 'TR', 'TL']},
];
const VENTANAS: [number, number][] = [
  [0.55, 1.15],
  [1.25, 1.85],
  [1.55, 2.15],
  [0.85, 1.45],
];

const piezaEn = (i: number, k: number): Pt[] => {
  const o = ORIGEN[i];
  const g = 2.5;
  const corners: Record<string, Pt> = {
    TL: aPantalla(0, o.y - g),
    TR: aPantalla(PISTA_W, o.y - g),
    BL: aPantalla(0, o.y + g),
    BR: aPantalla(PISTA_W, o.y + g),
  };
  return LOGO_PIEZAS[i].map((q, j) => {
    const dst = aLogo(q);
    const src = corners[o.orden[j]];
    const sx = src[0] - LX;
    const sy = src[1] - LY;
    return [lerp(sx, dst[0], k), lerp(sy, dst[1], k)] as Pt;
  });
};

export const Marca: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const BURBUJAS = burbujas(V);
  const T0 = 8.5;
  // cámara: continúa la de la escena 1 y sube a vista cenital
  const rx = keys(t, [[0, keys(T0, CAM_SABADO.rx)], [0.95, 0]], ease.inOutCubic);
  const rz = keys(t, [[0, keys(T0, CAM_SABADO.rz)], [0.95, 0]], ease.inOutCubic);
  const s = keys(t, [[0, keys(T0, CAM_SABADO.s) * (V ? 1.25 : 1)], [0.95, SC_PISTA]], ease.inOutCubic);
  const cy = keys(t, [[0, V ? 640 : 600], [0.95, CY]]);
  const blur = keys(t, [[0, 5], [0.45, 0]]) + 4 * ease.inCubic(p(t, 1.2, 2.4));
  const pistaOp = 1 - 0.85 * p(t, 1.0, 2.3);

  const ks = VENTANAS.map(([a, b]) => ease.inOutQuint(p(t, a, b)));
  const enMorph = t < 2.15;
  // brillo de cada pieza al encajar
  const flash = VENTANAS.map(([, b]) => Math.max(0, 1 - Math.abs(t - b) / 0.18));

  // tras encajar: Z en 3D
  const depth = ease.outCubic(p(t, 2.15, 2.7));
  const rotY = keys(t, [[2.15, 0], [2.6, -16], [3.5, -5], [4.5, 0]], ease.inOutSine);
  const rotX = keys(t, [[2.15, 0], [2.6, 6], [4.5, 0]], ease.inOutSine);
  const shine = keys(t, [[2.2, 0], [2.95, 1]], ease.inOutCubic);
  const push = keys(t, [[2.15, 1], [3.9, 1.06]], ease.inOutSine);

  // salida: la Z vuela a la esquina como firma
  const out = ease.inOutCubic(p(t, 3.85, 4.5));
  const firmaH = 46;
  const zH = lerp(LH * push, firmaH, out);
  const zCx = lerp(960, (V ? vx(72) : 64) + (firmaH * LOGO_VB.w) / LOGO_VB.h / 2, out);
  const zCy = lerp(LY + LH / 2, (V ? vy(150) : 60) + firmaH / 2, out);

  const letras = 'ZYRA'.split('');
  const palabraOut = ease.inCubic(p(t, 3.8, 4.2));
  const anillo = p(t, 2.15, 2.9);

  return (
    <AbsoluteFill>
      <Fondo glow={0.05 + 0.1 * p(t, 2.0, 2.4) * (1 - out)} glowY={42} />
      <AbsoluteFill style={{opacity: pistaOp}}>
        <Escenario rx={rx} rz={rz} s={s} cy={cy} blur={blur}>
          <Pista draw={1} walls={1 - p(t, 0.1, 0.8)} glow={1 + 0.6 * p(t, 0.2, 0.9)} />
        </Escenario>
      </AbsoluteFill>

      {/* las burbujas se apagan y caen como líneas */}
      {t < 0.7 &&
        BURBUJAS.map((b, i) => {
          const c = ease.inCubic(p(t, 0.0 + (i % 7) * 0.03, 0.45 + (i % 7) * 0.03));
          return (
            <div key={i} style={{opacity: 1 - p(t, 0.35, 0.7)}}>
              <BurbujaMsg b={b} k={1} t={8.5} i={i} colapso={c} />
            </div>
          );
        })}

      {/* anillo de impacto al encajar */}
      {anillo > 0 && anillo < 1 && (
        <div style={{position: 'absolute', left: 960, top: 450, width: 0, height: 0}}>
          <div style={{position: 'absolute', left: -400 * anillo - 120, top: -400 * anillo - 120, width: 800 * anillo + 240, height: 800 * anillo + 240, borderRadius: '50%', border: `2px solid ${limeA(0.7 * (1 - anillo))}`}} />
        </div>
      )}

      {enMorph ? (
        <svg width={1920} height={1080} style={{position: 'absolute', overflow: 'visible', filter: `drop-shadow(0 0 14px ${limeA(0.6)})`}}>
          <g transform={`translate(${LX}, ${LY})`}>
            {[0, 1, 2, 3].map((i) =>
              ks[i] > 0 || t > 0.5 ? (
                <polygon
                  key={i}
                  points={piezaEn(i, ks[i]).map((q) => q.join(',')).join(' ')}
                  fill={flash[i] > 0 ? `rgb(${180 + 75 * flash[i]}, ${241 + 14 * flash[i]}, ${200 * flash[i]})` : C.lime}
                  opacity={ks[i] > 0 ? 1 : clamp((t - 0.5) * 4)}
                />
              ) : null,
            )}
          </g>
        </svg>
      ) : (
        <div style={{position: 'absolute', left: zCx, top: zCy, transform: 'translate(-50%, -50%)', perspective: 1400}}>
          <LogoZ h={zH} depth={depth * (1 - out)} rotX={rotX * (1 - out)} rotY={rotY * (1 - out)} shine={shine < 1 ? shine : -1} glow={1 - 0.6 * out} />
        </div>
      )}

      {/* wordmark */}
      <div style={{position: 'absolute', top: 700, left: 0, width: 1920, display: 'flex', justifyContent: 'center', gap: 6, opacity: 1 - palabraOut, transform: `translateY(${-30 * palabraOut}px)`}}>
        {letras.map((l, i) => {
          const k = ease.outExpo(p(t, 2.3 + i * 0.09, 2.95 + i * 0.09));
          return (
            <span
              key={i}
              style={{
                fontFamily: F.brand,
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 120,
                letterSpacing: '0.12em',
                color: C.text,
                opacity: k,
                transform: `translateY(${(1 - k) * 60}px)`,
                filter: `blur(${(1 - k) * 10}px)`,
                display: 'inline-block',
              }}
            >
              {l}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
