import React from 'react';
import {C, LOGO_PIEZAS, LOGO_VB, limeA} from '../theme';

type Pt = [number, number];
const pts = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');

/** Z de ZYRA extruida en 3D con capas; `piezas` permite animar la geometría. */
export const LogoZ: React.FC<{
  h: number;
  piezas?: Pt[][];
  depth?: number;
  shine?: number; // -1 sin brillo; 0..1 posición del barrido
  rotX?: number;
  rotY?: number;
  glow?: number;
  opacity?: number;
}> = ({h, piezas = LOGO_PIEZAS, depth = 1, shine = -1, rotX = 0, rotY = 0, glow = 1, opacity = 1}) => {
  const w = (h * LOGO_VB.w) / LOGO_VB.h;
  const capas = 14;
  const grosor = h * 0.11 * depth;
  return (
    <div style={{width: w, height: h, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`, opacity}}>
      {depth > 0.01 &&
        Array.from({length: capas}).map((_, i) => {
          const k = (i + 1) / capas;
          const shade = Math.round(60 + 70 * (1 - k));
          return (
            <svg key={i} viewBox={`0 0 ${LOGO_VB.w} ${LOGO_VB.h}`} width={w} height={h} style={{position: 'absolute', overflow: 'visible', transform: `translateZ(${-grosor * k}px)`}}>
              {piezas.map((pz, j) => (
                <polygon key={j} points={pts(pz)} fill={`rgb(${Math.round(shade * 0.62)}, ${shade + 40}, 0)`} />
              ))}
            </svg>
          );
        })}
      <svg viewBox={`0 0 ${LOGO_VB.w} ${LOGO_VB.h}`} width={w} height={h} style={{position: 'absolute', overflow: 'visible', filter: glow > 0 ? `drop-shadow(0 0 ${h * 0.06 * glow}px ${limeA(0.55 * glow)})` : undefined}}>
        <defs>
          <linearGradient id="zcara" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={C.limeHover} />
            <stop offset="0.55" stopColor={C.lime} />
            <stop offset="1" stopColor={C.limePress} />
          </linearGradient>
          <linearGradient id="zbrillo" gradientUnits="userSpaceOnUse" x1={-300 + shine * 1300} y1={0} x2={-100 + shine * 1300} y2={742}>
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0.85" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {piezas.map((pz, j) => (
          <polygon key={j} points={pts(pz)} fill="url(#zcara)" />
        ))}
        {shine >= 0 && shine <= 1 && piezas.map((pz, j) => <polygon key={`s${j}`} points={pts(pz)} fill="url(#zbrillo)" style={{mixBlendMode: 'screen'}} />)}
      </svg>
    </div>
  );
};

/** Z plana (firma de esquina, icono de app). */
export const ZPlana: React.FC<{h: number; color?: string}> = ({h, color = C.lime}) => {
  const w = (h * LOGO_VB.w) / LOGO_VB.h;
  return (
    <svg viewBox={`0 0 ${LOGO_VB.w} ${LOGO_VB.h}`} width={w} height={h} style={{display: 'block'}}>
      {LOGO_PIEZAS.map((pz, j) => (
        <polygon key={j} points={pts(pz)} fill={color} />
      ))}
    </svg>
  );
};

/** Icono de la app: Z lima sobre cuadrado redondeado oscuro. */
export const IconoApp: React.FC<{s: number}> = ({s}) => (
  <div
    style={{
      width: s,
      height: s,
      borderRadius: s * 0.225,
      background: `linear-gradient(160deg, #23261f, ${C.bg})`,
      border: `1px solid ${C.borderStrong}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: `0 ${s * 0.08}px ${s * 0.25}px rgba(0,0,0,0.5)`,
    }}
  >
    <ZPlana h={s * 0.62} />
  </div>
);
