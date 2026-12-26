import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, lerp, spring, clamp} from '../anim';
import {C, F, limeA} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular, Chip} from '../components/Texto';
import {Avatar} from '../components/Jugador';
import {ACTIVOS, CONVOCADOS} from '../datos';
import {useVertical, vx, vy} from '../formato';

// Rejilla de respuestas (12 jugadores activos)
const GX = 930;
const GY = 270;
const SX = 230;
const SY = 225;
const celda = (i: number) => ({x: GX + (i % 4) * SX, y: GY + Math.floor(i / 4) * SY});
const ORIGEN = {x: 760, y: 420};
export const tRespuesta = (i: number) => {
  const c = celda(i);
  const d = Math.hypot(c.x + 85 - ORIGEN.x, c.y + 70 - ORIGEN.y);
  return 0.95 + d / 380;
};
// Panel de convocados
const PX = 140;
const PY = 545;
export const tLlegada = (k: number) => 4.15 + k * 0.11;
const hueco = (k: number, px = PX, py = PY, dy = 130, y0 = 110) => ({x: px + 40 + (k % 5) * 116, y: py + y0 + Math.floor(k / 5) * dy});
const celdaV = (i: number) => ({x: vx(90 + (i % 4) * 230), y: vy(690 + Math.floor(i / 4) * 165)});

const RESP = {
  SI: {txt: 'Sí', tone: 'lime' as const},
  NO: {txt: 'No', tone: 'dark' as const},
  DUDA: {txt: 'Aún no sé', tone: 'outline' as const},
};

export const Convocatoria: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const px = V ? vx(220) : PX;
  const py = V ? vy(1215) : PY;
  const org = V ? {x: vx(540), y: vy(560)} : ORIGEN;
  const cel = V ? celdaV : celda;
  const tit = V ? {left: vx(72), top: vy(250)} : {left: 160, top: 112};
  const tsz = V ? 74 : 96;
  const entra = ease.outExpo(p(t, 0.05, 0.9));
  const sube = ease.inOutCubic(p(t, 3.7, 4.2));
  const cardY = V ? vy(375) : lerp(300, 250, sube);
  const salida = ease.inCubic(p(t, 6.9, 7.5));
  const respondidos = ACTIVOS.map((_, i) => t >= tRespuesta(i));
  const cuenta = (r: string) => ACTIVOS.filter((j, i) => j.resp === r && respondidos[i]).length;
  const llegados = CONVOCADOS.filter((_, k) => t >= tLlegada(k) + 0.45).length;
  const pulsa = p(t, 5.85, 6.15);
  const cerrada = t >= 6.05;
  const kCerr = spring(t - 6.05, {stiff: 260, damp: 15});
  const onda = p(t, 0.9, 3.9);

  return (
    <AbsoluteFill style={{opacity: 1 - salida * 0.0}}>
      <Fondo glow={0.07} glowX={35} glowY={45} />
      <Titular desde={0.2} hasta={3.8} size={tsz} style={tit}>
        Disponibilidad
      </Titular>

      {/* onda de petición de disponibilidad */}
      {onda > 0 && onda < 1 &&
        [0, 0.18, 0.36].map((o, i) => {
          const k = clamp((onda - o) / (1 - o));
          if (k <= 0) return null;
          const r = 60 + 1300 * ease.outCubic(k);
          return <div key={i} style={{position: 'absolute', left: org.x - r, top: org.y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', border: `2px solid ${limeA(0.55 * (1 - k))}`}} />;
        })}

      {/* tarjeta de enfrentamiento */}
      <div
        style={{
          position: 'absolute',
          left: px,
          top: cardY,
          width: 640,
          transform: `translateX(${(1 - entra) * -120}px)`,
          opacity: entra * (1 - salida),
          borderRadius: 24,
          background: `linear-gradient(160deg, ${C.surface2}, ${C.surface})`,
          border: `1px solid ${C.border}`,
          boxShadow: '0 30px 70px rgba(0,0,0,0.5)',
          padding: '30px 36px',
          boxSizing: 'border-box',
        }}
      >
        <Chip tone="lime" size={16}>
          Convocatoria
        </Chip>
        <div style={{fontFamily: F.display, fontSize: 64, color: C.text, marginTop: 18, lineHeight: 1}}>SÁBADO · 18:00</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, color: C.muted, marginTop: 10, letterSpacing: '0.04em'}}>VS CLUB RIVAL · LOCAL</div>
        <div style={{display: 'flex', gap: 12, marginTop: 24}}>
          <Chip tone="lime" size={17}>Sí · {cuenta('SI')}</Chip>
          <Chip tone="dark" size={17}>No · {cuenta('NO')}</Chip>
          <Chip tone="outline" size={17}>Aún no sé · {cuenta('DUDA')}</Chip>
        </div>
      </div>

      {/* panel de convocados */}
      {t > 3.7 && (
        <div
          style={{
            position: 'absolute',
            left: px,
            top: py - 140 + 140 * sube,
            width: 640,
            height: V ? 318 : 380,
            opacity: sube * (1 - salida),
            borderRadius: 24,
            background: C.surface,
            border: `2px solid ${cerrada ? C.lime : C.border}`,
            boxShadow: cerrada ? `0 0 ${50 * kCerr}px ${limeA(0.35)}` : '0 30px 70px rgba(0,0,0,0.5)',
            boxSizing: 'border-box',
            padding: '26px 36px',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 22, letterSpacing: '0.1em', color: C.muted}}>CONVOCADOS</div>
            <div style={{fontFamily: F.display, fontSize: 56, color: llegados === 10 ? C.lime : C.text, lineHeight: 1}}>
              {llegados}
              <span style={{color: C.muted, fontSize: 36}}>/10</span>
            </div>
          </div>
          {cerrada && (
            <div style={{position: 'absolute', right: 30, bottom: -24, transform: `scale(${kCerr})`}}>
              <Chip tone="lime" size={18}>✓ Cerrada</Chip>
            </div>
          )}
        </div>
      )}
      {/* botón cerrar convocatoria */}
      {t > 4.6 && (
        <div style={{position: 'absolute', left: px, top: V ? vy(1546) : 948, opacity: p(t, 4.6, 5.0) * (1 - p(t, 6.3, 6.6)) * (1 - salida), transform: `scale(${1 - 0.06 * Math.sin(pulsa * Math.PI)})`}}>
          <div style={{width: 640, height: 76, borderRadius: 18, background: C.lime, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.body, fontWeight: 800, fontSize: 24, letterSpacing: '0.08em'}}>CERRAR CONVOCATORIA</div>
          {pulsa > 0 && pulsa < 1 && <div style={{position: 'absolute', left: 320 - 200 * pulsa, top: 38 - 200 * pulsa, width: 400 * pulsa, height: 400 * pulsa, borderRadius: '50%', border: `3px solid ${limeA(1 - pulsa)}`}} />}
        </div>
      )}

      {/* jugadores */}
      {ACTIVOS.map((j, i) => {
        const c = cel(i);
        const kin = spring(t - 0.35 - i * 0.04);
        const tr = tRespuesta(i);
        const kr = spring(t - tr, {stiff: 300, damp: 16});
        const k = CONVOCADOS.indexOf(j);
        const vuelo = k >= 0 ? ease.inOutCubic(p(t, tLlegada(k), tLlegada(k) + 0.45)) : 0;
        const h = k >= 0 ? (V ? hueco(k, px, py, 112, 92) : hueco(k)) : c;
        const arco = Math.sin(vuelo * Math.PI) * -90;
        const sz = lerp(96, 76, vuelo);
        const x = lerp(c.x + 85 - 48, h.x, vuelo);
        const y = lerp(c.y + 10, h.y, vuelo) + arco;
        const apagado = k < 0 ? p(t, 3.9, 4.3) * (V ? 1.43 : 1) : 0;
        const r = RESP[j.resp];
        return (
          <div key={j.n} style={{position: 'absolute', left: x, top: y, opacity: clamp(kin) * (1 - 0.7 * apagado) * (1 - salida), transform: `scale(${0.6 + 0.4 * clamp(kin)})`, width: sz, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Avatar n={j.n} s={sz} on={j.resp === 'SI' && kr > 0.5} />
            {vuelo < 0.05 && (
              <>
                <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 17, color: C.muted, marginTop: 10, whiteSpace: 'nowrap', letterSpacing: '0.04em'}}>JUGADOR {j.n}</div>
                <div style={{marginTop: 10, height: 34, transform: `scale(${kr})`, opacity: clamp(kr)}}>
                  <Chip tone={r.tone} size={16}>
                    {r.txt}
                  </Chip>
                </div>
              </>
            )}
          </div>
        );
      })}

      <Titular desde={3.9} hasta={7.3} size={tsz} style={tit}>
        Convocatoria <span style={{color: C.lime}}>en segundos</span>
      </Titular>
    </AbsoluteFill>
  );
};
