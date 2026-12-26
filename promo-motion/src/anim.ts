import {createContext, useContext} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

/** Reloj de escena: las historias reproducen un tramo de una escena desde `t0` y a `k` veces la velocidad. */
export const RelojCtx = createContext<{t0: number; k: number}>({t0: 0, k: 1});

/** Segundos locales de la secuencia actual. */
export const useT = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {t0, k} = useContext(RelojCtx);
  return t0 + (f / fps) * k;
};

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** Progreso 0..1 de t entre a y b. */
export const p = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const ease = {
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inExpo: (x: number) => (x <= 0 ? 0 : Math.pow(2, 10 * x - 10)),
  outCubic: (x: number) => 1 - Math.pow(1 - x, 3),
  inCubic: (x: number) => x * x * x,
  inOutCubic: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  outQuart: (x: number) => 1 - Math.pow(1 - x, 4),
  inOutQuint: (x: number) => (x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2),
  outBack: (x: number, s = 1.6) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  inOutSine: (x: number) => -(Math.cos(Math.PI * x) - 1) / 2,
};

/** Muelle amortiguado analítico (0 -> 1), determinista por tiempo. */
export const spring = (t: number, {stiff = 170, damp = 18} = {}) => {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(stiff);
  const z = damp / (2 * w0);
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
};

/** Interpola por fotogramas clave [[t, v], ...] con easing por tramo. */
export const keys = (t: number, k: [number, number][], e: (x: number) => number = ease.inOutCubic) => {
  if (t <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], e(p(t, k[i - 1][0], k[i][0])));
  }
  return k[k.length - 1][1];
};

/** Pseudoaleatorio determinista. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
