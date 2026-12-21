import React from 'react';
import {C, limeA} from '../theme';
import {clamp} from '../anim';

// Pista de pádel a escala: 10 x 20 m, 40 px por metro.
export const M = 40;
export const PISTA_W = 10 * M;
export const PISTA_H = 20 * M;

type Props = {
  draw?: number; // 0..1 dibujo de líneas
  walls?: number; // 0..1 opacidad de cristales y red
  color?: string;
  glow?: number;
  lineW?: number;
  floor?: number; // opacidad del suelo
};

const seg = (d: number, a: number, b: number) => clamp((d - a) / (b - a));

/** Pista dibujada con líneas (para usar dentro de un contenedor con preserve-3d). */
export const Pista: React.FC<Props> = ({draw = 1, walls = 1, color = C.lime, glow = 1, lineW = 4, floor = 1}) => {
  const s1 = 3.05 * M;
  const s2 = 16.95 * M;
  const lines: {d: string; a: number; b: number}[] = [
    {d: `M ${PISTA_W / 2} ${PISTA_H} H ${PISTA_W} V 0 H 0 V ${PISTA_H} H ${PISTA_W / 2}`, a: 0, b: 0.7},
    {d: `M 0 ${s1} H ${PISTA_W}`, a: 0.45, b: 0.75},
    {d: `M ${PISTA_W} ${s2} H 0`, a: 0.5, b: 0.8},
    {d: `M ${PISTA_W / 2} ${s1} V ${s2}`, a: 0.6, b: 0.95},
  ];
  return (
    <div style={{position: 'absolute', width: PISTA_W, height: PISTA_H, transformStyle: 'preserve-3d'}}>
      {/* suelo y líneas en una sola capa plana: dos capas coplanarias en 3D parpadean al componer */}
      <div style={{position: 'absolute', inset: 0, transformStyle: 'flat'}}>
      <div
        style={{
          position: 'absolute',
          inset: -2,
          background: `linear-gradient(180deg, rgba(28,29,26,0.9), rgba(20,21,18,0.9))`,
          opacity: floor * clamp(draw * 1.5),
          borderRadius: 2,
        }}
      />
      <svg width={PISTA_W} height={PISTA_H} style={{position: 'absolute', overflow: 'visible', filter: glow ? `drop-shadow(0 0 ${6 * glow}px ${limeA(0.7 * glow)})` : undefined}}>
        {lines.map((l, i) => {
          const k = seg(draw, l.a, l.b);
          return (
            <path key={i} d={l.d} fill="none" stroke={color} strokeWidth={lineW} strokeLinecap="square" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={k > 0 ? 1 : 0} />
          );
        })}
      </svg>
      </div>
      {/* red */}
      <Pared x={0} y={PISTA_H / 2} w={PISTA_W} h={0.88 * M} op={walls} red />
      {/* cristales de fondo y laterales */}
      <Pared x={0} y={0} w={PISTA_W} h={3 * M} op={walls} />
      <Pared x={0} y={PISTA_H} w={PISTA_W} h={3 * M} op={walls} />
      <ParedLateral x={0} y={0} len={4 * M} h={3 * M} op={walls} />
      <ParedLateral x={PISTA_W} y={0} len={4 * M} h={3 * M} op={walls} />
      <ParedLateral x={0} y={PISTA_H - 4 * M} len={4 * M} h={3 * M} op={walls} />
      <ParedLateral x={PISTA_W} y={PISTA_H - 4 * M} len={4 * M} h={3 * M} op={walls} />
    </div>
  );
};

const glass = (op: number): React.CSSProperties => ({
  background: `linear-gradient(0deg, rgba(244,245,241,0.10), rgba(244,245,241,0.02) 70%, rgba(180,241,0,0.06))`,
  borderTop: `2px solid ${limeA(0.55)}`,
  opacity: op,
});

const Pared: React.FC<{x: number; y: number; w: number; h: number; op: number; red?: boolean}> = ({x, y, w, h, op, red}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y - h,
      width: w,
      height: h,
      transformOrigin: '50% 100%',
      transform: 'rotateX(-90deg)',
      ...(red
        ? {
            background: `repeating-linear-gradient(90deg, rgba(244,245,241,0.22) 0 1px, transparent 1px 7px), repeating-linear-gradient(0deg, rgba(244,245,241,0.18) 0 1px, transparent 1px 7px)`,
            borderTop: `3px solid rgba(244,245,241,0.8)`,
            opacity: op,
          }
        : glass(op)),
    }}
  />
);

const ParedLateral: React.FC<{x: number; y: number; len: number; h: number; op: number}> = ({x, y, len, h, op}) => (
  <div
    style={{
      position: 'absolute',
      left: x - h,
      top: y,
      width: h,
      height: len,
      transformOrigin: '100% 50%',
      transform: 'rotateY(90deg)',
      background: `linear-gradient(270deg, rgba(244,245,241,0.10), rgba(244,245,241,0.02) 70%, rgba(180,241,0,0.06))`,
      borderLeft: `2px solid ${limeA(0.55)}`,
      opacity: op,
    }}
  />
);
