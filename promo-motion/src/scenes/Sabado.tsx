import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, clamp} from '../anim';
import {C, F, limeA} from '../theme';
import {Pista, PISTA_W, PISTA_H} from '../components/Pista';
import {Fondo} from '../components/Fondo';
import {BURBUJAS, burbujas} from './burbujas';
import {useVertical, vx, vy} from '../formato';
import {Avatar} from '../components/Jugador';

export const CAM_SABADO = {
  rx: [[0, 80], [3.2, 62], [8.5, 56]] as [number, number][],
  rz: [[0, -42], [3.2, -20], [8.5, -10]] as [number, number][],
  s: [[0, 0.8], [3.2, 1.12], [5, 1.2], [8.0, 1.5], [8.5, 1.52]] as [number, number][],
};

export const Escenario: React.FC<{rx: number; rz: number; s: number; cy: number; blur?: number; children: React.ReactNode}> = ({rx, rz, s, cy, blur = 0, children}) => (
  <AbsoluteFill style={{perspective: 1700, perspectiveOrigin: `50% ${cy - 140}px`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined}}>
    <div style={{position: 'absolute', left: 960, top: cy, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`}}>
      <div style={{position: 'absolute', left: -PISTA_W / 2, top: -PISTA_H / 2, transformStyle: 'preserve-3d'}}>{children}</div>
    </div>
  </AbsoluteFill>
);

const Pelota: React.FC<{t: number; oy: number}> = ({t, oy}) => {
  // cae hasta el centro en 0,5 s, rebota y se desvanece
  if (t > 1.15) return null;
  const yCaida = keys(t, [[0, -260], [0.5, 600]], ease.inCubic);
  const ySube = keys(t, [[0.5, 600], [1.0, 360]], ease.outCubic);
  const y = t < 0.5 ? yCaida : ySube;
  const op = 1 - p(t, 0.8, 1.15);
  const sombra = 1 - Math.abs(600 - y) / 860;
  const squash = t > 0.47 && t < 0.56 ? 1 - 0.25 * Math.sin(p(t, 0.47, 0.56) * Math.PI) : 1;
  return (
    <>
      <div style={{position: 'absolute', left: 960 - 60 * sombra, top: 640 + oy, width: 120 * sombra, height: 22 * sombra, borderRadius: '50%', background: 'rgba(0,0,0,0.6)', filter: 'blur(6px)', opacity: op}} />
      <div
        style={{
          position: 'absolute',
          left: 960 - 34,
          top: y + oy,
          width: 68,
          height: 68,
          borderRadius: '50%',
          transform: `scale(${1 / squash}, ${squash})`,
          transformOrigin: '50% 100%',
          background: `radial-gradient(circle at 35% 30%, #F2FF9E 0%, ${C.lime} 35%, ${C.limePress} 75%, #4d6a00 100%)`,
          boxShadow: `0 0 50px ${limeA(0.55)}`,
          opacity: op,
        }}
      >
        <svg width="68" height="68" style={{position: 'absolute'}}>
          <path d="M 6 22 C 26 30, 26 48, 10 58" stroke="rgba(255,255,255,0.75)" strokeWidth="3" fill="none" />
          <path d="M 62 10 C 42 22, 44 42, 60 50" stroke="rgba(255,255,255,0.75)" strokeWidth="3" fill="none" />
        </svg>
      </div>
    </>
  );
};

const Onda: React.FC<{t: number; oy: number}> = ({t, oy}) => {
  const k = p(t, 0.5, 1.4);
  if (k <= 0 || k >= 1) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 960 - 400 * ease.outCubic(k),
        top: 668 + oy - 70 * ease.outCubic(k),
        width: 800 * ease.outCubic(k),
        height: 140 * ease.outCubic(k),
        borderRadius: '50%',
        border: `3px solid ${limeA(1 - k)}`,
        boxShadow: `0 0 30px ${limeA(0.5 * (1 - k))}`,
      }}
    />
  );
};

export const BurbujaMsg: React.FC<{b: (typeof BURBUJAS)[number]; k: number; t: number; i: number; colapso?: number}> = ({b, k, t, i, colapso = 0}) => {
  const temblor = t < 8.0 ? Math.sin(t * 38 + i * 1.7) * 2.2 * clamp((t - 6) / 2) : 0;
  const sc = ease.outBack(k, 2.2) * b.escala;
  return (
    <div
      style={{
        position: 'absolute',
        left: b.x,
        top: b.y,
        transform: `translate(-50%, -50%) translate(${temblor}px, ${temblor * 0.6 + colapso * 260}px) scale(${sc}, ${sc * (1 - colapso * 0.96)})`,
        opacity: k * (1 - colapso * 0.2),
        display: 'flex',
        alignItems: 'flex-end',
        flexDirection: b.der ? 'row-reverse' : 'row',
        gap: 10,
      }}
    >
      <Avatar n={b.n} s={46} />
      <div
        style={{
          background: colapso > 0 ? `linear-gradient(90deg, ${C.surface2}, ${limeA(0.9 * colapso)})` : C.surface2,
          border: `1px solid ${C.borderStrong}`,
          borderRadius: 20,
          borderBottomLeftRadius: b.der ? 20 : 6,
          borderBottomRightRadius: b.der ? 6 : 20,
          padding: '12px 20px',
          fontFamily: F.body,
          fontWeight: 700,
          fontSize: 30,
          color: C.text,
          whiteSpace: 'nowrap',
          boxShadow: '0 14px 30px rgba(0,0,0,0.5)',
        }}
      >
        {b.texto}
      </div>
    </div>
  );
};

export const Sabado: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const oy = V ? 40 : 0;
  const BS = burbujas(V);
  const rx = keys(t, CAM_SABADO.rx);
  const rz = keys(t, CAM_SABADO.rz);
  const s = keys(t, CAM_SABADO.s, ease.inOutSine) * (V ? 1.25 : 1);
  const draw = ease.inOutCubic(p(t, 0.75, 3.1));
  const blur = 5 * ease.inCubic(p(t, 5.2, 8.0));
  const camY = 600 + oy;
  const lineas = [
    {txt: <>SÁBADO.</>, t0: 0.5},
    {txt: <><span style={{color: C.lime}}>10</span> JUGADORES.</>, t0: 1.97},
    {txt: <><span style={{color: C.lime}}>5</span> PAREJAS.</>, t0: 3.61},
  ];
  const salidaTexto = ease.inCubic(p(t, 5.0, 5.6));
  return (
    <AbsoluteFill>
      <Fondo glow={0.05 + 0.05 * draw} glowY={58} />
      <Escenario rx={rx} rz={rz} s={s} cy={camY} blur={blur}>
        <Pista draw={draw} walls={p(t, 2.2, 3.4)} glow={1} />
      </Escenario>
      <Onda t={t} oy={oy} />
      <Pelota t={t} oy={oy} />
      <div style={{position: 'absolute', left: V ? vx(72) : 120, top: V ? vy(300) : 250, opacity: 1 - salidaTexto, transform: `translateY(${-40 * salidaTexto}px)`}}>
        {lineas.map((l, i) => {
          const k = ease.outExpo(p(t, l.t0, l.t0 + 0.6));
          if (k <= 0) return <div key={i} style={{height: 150}} />;
          return (
            <div key={i} style={{overflow: 'hidden', height: 150}}>
              <div style={{fontFamily: F.display, fontSize: 138, color: C.text, transform: `translateY(${(1 - k) * 110}%)`, lineHeight: 1.05, textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>{l.txt}</div>
            </div>
          );
        })}
      </div>
      {BS.map((b, i) => {
        const k = clamp((t - b.t) / 0.28);
        if (k <= 0) return null;
        return <BurbujaMsg key={i} b={b} k={k} t={t} i={i} />;
      })}
      {/* oscurecido del congelado final */}
      <AbsoluteFill style={{background: 'rgba(0,0,0,1)', opacity: 0.25 * p(t, 8.0, 8.5), ...(V ? {top: -420, bottom: -420} : {})}} />
    </AbsoluteFill>
  );
};
