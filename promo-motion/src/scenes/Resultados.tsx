import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, spring, clamp, lerp} from '../anim';
import {C, F, limeA} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular, Chip} from '../components/Texto';
import {Club, PW, GAP, TOTAL} from '../components/Club';
import {RESULTADOS} from '../datos';
import {useVertical, vx, vy} from '../formato';

export const tSets = (i: number) => 0.3 + i * 0.27;
export const tVuelo = (i: number) => 1.85 + i * 0.16;

const CartelResultado: React.FC<{i: number; k: number}> = ({i, k}) => {
  const r = RESULTADOS[i];
  const col = r.gana ? C.lime : C.danger;
  return (
    <div style={{opacity: clamp(k * 2), transform: `scale(${0.7 + 0.3 * clamp(k)})`, transformOrigin: '50% 100%', paddingBottom: 46, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8}}>
      <div style={{display: 'flex', gap: 6, padding: '10px 12px', borderRadius: 14, background: 'rgba(20,21,18,0.94)', border: `2px solid ${col}`, boxShadow: `0 0 26px ${r.gana ? limeA(0.35) : 'rgba(255,92,99,0.3)'}`}}>
        {r.sets.map((s, j) => (
          <span key={j} style={{fontFamily: F.display, fontSize: 30, color: C.text, padding: '0 4px', borderLeft: j ? `1px solid ${C.border}` : 'none', whiteSpace: 'nowrap'}}>
            {s}
          </span>
        ))}
      </div>
      <Chip tone={r.gana ? 'lime' : 'danger'} size={15}>
        {r.gana ? 'Ganado' : 'Perdido'}
      </Chip>
    </div>
  );
};

export const Resultados: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const rx = keys(t, [[0, 54], [1.6, 46]], ease.inOutCubic);
  const s = keys(t, [[0, 0.95], [1.6, 0.92], [3.4, 0.88], [4, 1.5]], ease.inOutCubic) * (V ? 0.7 : 1);
  const ty = keys(t, [[0, 0], [1.6, 60]], ease.inOutCubic);
  const marcador = ease.outExpo(p(t, 1.6, 2.1));
  const salida = ease.inCubic(p(t, 3.45, 4.0));
  const sello = spring(t - 3.05, {stiff: 320, damp: 14});
  const local = RESULTADOS.reduce((a, r, i) => a + (r.gana && t >= tVuelo(i) + 0.42 ? r.pts : 0), 0);
  const rival = RESULTADOS.reduce((a, r, i) => a + (!r.gana && t >= tVuelo(i) + 0.42 ? r.pts : 0), 0);
  const golpe = (n: number) => Math.max(...RESULTADOS.map((r, i) => ((r.gana ? 1 : 0) === n ? Math.max(0, 1 - Math.abs(t - tVuelo(i) - 0.42) / 0.15) : 0)));

  return (
    <AbsoluteFill>
      <Fondo glow={0.06 + 0.1 * salida} glowY={30} />
      <Club rx={rx} s={s} ty={ty} cy={V ? vy(1000) : 640} luz={[0, 0, 0, 0, 0]} opacity={1 - salida} cartel={(i) => <CartelResultado i={i} k={spring(t - tSets(i), {stiff: 260, damp: 16})} />} />
      <Titular desde={0.1} hasta={1.65} size={V ? 74 : 96} style={V ? {left: vx(72), top: vy(250)} : {left: 160, top: 112}}>
        Resultados <span style={{color: C.lime}}>y acta</span>
      </Titular>

      {/* puntos que vuelan al marcador */}
      {RESULTADOS.map((r, i) => {
        const k = ease.inOutCubic(p(t, tVuelo(i), tVuelo(i) + 0.42));
        if (k <= 0 || k >= 1) return null;
        const x0 = 960 + (-TOTAL / 2 + i * (PW + GAP) + PW / 2) * (V ? 0.63 : 0.9);
        const x1 = r.gana ? 790 : 1130;
        const x = lerp(x0, x1, k);
        const y = lerp(V ? vy(900) : 470, V ? vy(520) : 215, k) - Math.sin(k * Math.PI) * 80;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', fontFamily: F.display, fontSize: 44, color: r.gana ? C.lime : C.danger, textShadow: `0 0 20px ${r.gana ? limeA(0.8) : 'rgba(255,92,99,0.8)'}`}}>
            +{r.pts}
          </div>
        );
      })}

      {/* marcador del enfrentamiento */}
      {marcador > 0 && (
        <div style={{position: 'absolute', left: 0, width: 1920, top: V ? vy(440) : 140, display: 'flex', justifyContent: 'center', opacity: marcador * (1 - salida), transform: `translateY(${(1 - marcador) * -40}px) scale(${(V ? 0.86 : 1) * (1 + salida * 0.4)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 44, padding: '18px 48px', borderRadius: 28, background: 'rgba(20,21,18,0.9)', border: `1px solid ${C.border}`, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', position: 'relative'}}>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 26, letterSpacing: '0.1em', color: C.text, width: 200, textAlign: 'right'}}>TU CLUB</div>
            <div style={{fontFamily: F.display, fontSize: 130, lineHeight: 1, color: C.lime, transform: `scale(${1 + 0.15 * golpe(1)})`, width: 90, textAlign: 'center'}}>{local}</div>
            <div style={{fontFamily: F.display, fontSize: 80, color: C.muted}}>–</div>
            <div style={{fontFamily: F.display, fontSize: 130, lineHeight: 1, color: C.text, transform: `scale(${1 + 0.15 * golpe(0)})`, width: 90, textAlign: 'center'}}>{rival}</div>
            <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 26, letterSpacing: '0.1em', color: C.muted, width: 200}}>CLUB RIVAL</div>
            {sello > 0.01 && (
              <div style={{position: 'absolute', left: '50%', bottom: -34, transform: `translateX(-50%) scale(${2 - clamp(sello)}) rotate(-4deg)`, opacity: clamp(sello * 2)}}>
                <Chip tone="lime" size={22}>✓ Acta cerrada</Chip>
              </div>
            )}
          </div>
        </div>
      )}
      <AbsoluteFill style={{...(V ? {top: -420, bottom: -420} : {}), background: C.lime, opacity: 0.18 * Math.sin(p(t, 3.6, 4.0) * Math.PI), mixBlendMode: 'screen'}} />
    </AbsoluteFill>
  );
};
