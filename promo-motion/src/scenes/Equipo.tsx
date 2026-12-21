import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, lerp, rnd, spring, clamp} from '../anim';
import {C, F} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular, Chip} from '../components/Texto';
import {TarjetaJugador} from '../components/Jugador';
import {JUGADORES, Pos} from '../datos';
import {useVertical, vx, vy} from '../formato';

const COLS: Pos[] = ['DERECHA', 'REVÉS', 'MIXTO'];
const CX = [470, 960, 1450];
const CW = 420;
const Y0 = 370;
const DY = 100;

export const Equipo: React.FC = () => {
  const t = useT();
  const V = useVertical();
  // vertical: DERECHA y MIXTO en la columna izquierda (MIXTO debajo), REVÉS a la derecha
  const colX = V ? [vx(290), vx(750), vx(290)] : CX;
  const colY = V ? [vy(560), vy(560), vy(560) + 6 * DY + 110] : [Y0, Y0, Y0];
  const tituloPos = V ? {left: vx(72), top: vy(300)} : {left: 160, top: 120};
  const rx = keys(t, [[0, 26], [1.6, 14], [6.6, 10], [7.5, 48]], ease.inOutCubic);
  const ry = keys(t, [[0, -10], [6.6, 4]], ease.inOutSine);
  const sc = V ? keys(t, [[0, 1.04], [6.6, 1.0], [7.5, 0.8]], ease.inOutCubic) : keys(t, [[0, 1.2], [6.6, 1.12], [7.5, 0.9]], ease.inOutCubic);
  const salida = ease.inCubic(p(t, 6.9, 7.5));
  const compacta = ease.inOutCubic(p(t, 5.1, 5.8));

  return (
    <AbsoluteFill>
      <Fondo glow={0.06} glowY={60} />
      {/* rejilla de pista como suelo */}
      <AbsoluteFill style={{perspective: 1500, opacity: 0.5 * p(t, 0, 0.6) * (1 - salida)}}>
        <div
          style={{
            position: 'absolute',
            left: -400,
            top: 560,
            width: 2720,
            height: 1400,
            transform: 'rotateX(74deg)',
            transformOrigin: '50% 0%',
            background: `repeating-linear-gradient(90deg, rgba(180,241,0,0.16) 0 2px, transparent 2px 200px), repeating-linear-gradient(0deg, rgba(180,241,0,0.10) 0 2px, transparent 2px 200px)`,
            maskImage: 'linear-gradient(180deg, black, transparent 80%)',
            WebkitMaskImage: 'linear-gradient(180deg, black, transparent 80%)',
          }}
        />
      </AbsoluteFill>

      <Titular desde={0.15} hasta={4.4} size={104} style={tituloPos}>
        Tu <span style={{color: C.lime}}>equipo</span>
      </Titular>
      <Titular desde={4.5} hasta={7.2} size={V ? 92 : 104} style={tituloPos}>
        Todo en <span style={{color: C.lime}}>un sitio</span>
      </Titular>

      <AbsoluteFill style={{perspective: 1800, perspectiveOrigin: '50% 30%', opacity: 1 - 0.85 * salida}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg) scale(${sc})`, transformOrigin: V ? '50% 70%' : '50% 58%'}}>
          {/* cabeceras de columna */}
          {COLS.map((c, i) => {
            const k = spring(t - 1.7 - i * 0.08);
            const n = JUGADORES.filter((j) => j.pos === c && (!j.baja || t < 5.1)).length;
            return (
              <div key={c} style={{position: 'absolute', left: colX[i] - CW / 2, top: colY[i] - 72, opacity: clamp(k), transform: `translateY(${(1 - k) * 20}px)`, display: 'flex', gap: 10, alignItems: 'center'}}>
                <Chip tone={i === 0 ? 'lime' : 'dark'} size={17}>
                  {c}
                </Chip>
                <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 18, color: C.muted}}>{n}</span>
              </div>
            );
          })}
          {JUGADORES.map((j, idx) => {
            const col = COLS.indexOf(j.pos);
            const enCol = JUGADORES.filter((o) => o.pos === j.pos);
            const fila = enCol.indexOf(j);
            const filaCompacta = enCol.filter((o) => !o.baja).indexOf(j);
            const fy = j.baja ? fila : lerp(fila, filaCompacta, compacta);
            // posición desordenada de aterrizaje
            const sx = V ? vx(230 + rnd(idx * 4.1) * 620) : 260 + rnd(idx * 4.1) * 1400;
            const sy = V ? vy(520 + rnd(idx * 2.9 + 3) * 900) : 330 + rnd(idx * 2.9 + 3) * 560;
            const srot = (rnd(idx * 6.3) - 0.5) * 30;
            const caida = t - (0.15 + idx * 0.085);
            const kc = spring(caida, {stiff: 140, damp: 16});
            const kord = ease.inOutCubic(p(t, 1.55 + col * 0.06 + fila * 0.04, 2.45 + col * 0.06 + fila * 0.04));
            const x = lerp(sx, colX[col], kord) - CW / 2;
            const y = lerp(sy, colY[col] + fy * DY, kord);
            const rot = lerp(srot, 0, kord);
            const z = (1 - kc) * 700;
            const snp = Math.round(j.snp * ease.outCubic(p(t, 1.9 + idx * 0.03, 3.2 + idx * 0.03)));
            const rol = spring(t - (3.35 + (j.n === 1 ? 0 : j.n === 3 ? 0.22 : 0.44)), {stiff: 260, damp: 14});
            const baja = j.baja ? ease.inOutCubic(p(t, 4.35, 4.9)) : 0;
            const fuera = j.baja ? ease.inCubic(p(t, 4.95, 5.3)) : 0;
            if (caida < 0 || fuera >= 1) return null;
            return (
              <div
                key={j.n}
                style={{
                  position: 'absolute',
                  left: x,
                  top: y,
                  transform: `translateZ(${z}px) rotateZ(${rot}deg) translateY(${baja * 26 + fuera * 60}px) scale(${1 - 0.06 * baja})`,
                  opacity: clamp(kc * 2) * (1 - 0.65 * baja) * (1 - fuera),
                  filter: baja > 0 ? `grayscale(${baja})` : undefined,
                }}
              >
                <TarjetaJugador j={j} snp={snp} w={CW} rol={rol} />
                {j.baja && baja > 0 && (
                  <div style={{position: 'absolute', top: -14, right: 14, opacity: baja}}>
                    <Chip tone="outline" size={13}>
                      No sigue
                    </Chip>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
