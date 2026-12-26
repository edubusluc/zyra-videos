import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {useT, p, ease, keys, spring, clamp, lerp, rnd} from '../anim';
import {C, F, limeA} from '../theme';
import {Fondo} from '../components/Fondo';
import {LogoZ, IconoApp} from '../components/Logo';
import {IPhone} from '../components/IPhone';
import {useVertical, vx, vy} from '../formato';

const N = 52;
const RAYOS = Array.from({length: N}, (_, i) => {
  // salen de los bordes de los cuatro paneles del dashboard anterior
  const panel = i % 4;
  const px = panel % 2 ? 1000 : 140;
  const py = panel < 2 ? 130 : 560;
  const lado = Math.floor(rnd(i * 3.3) * 4);
  const u = rnd(i * 7.1);
  const x = lado === 0 ? px + u * 760 : lado === 1 ? px + 760 : lado === 2 ? px + u * 760 : px;
  const y = lado === 0 ? py : lado === 1 ? py + u * 400 : lado === 2 ? py + 400 : py + u * 400;
  return {x, y, d: 0.05 + rnd(i * 1.9) * 0.3};
});

const ZC = {x: 960, y: 400};

export const Cierre: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const zIn = spring(t - 0.92, {stiff: 180, damp: 15});
  const flash = Math.max(0, 1 - Math.abs(t - 1.0) / 0.25);
  const mueve = ease.inOutCubic(p(t, 3.6, 4.4));
  const gx = V ? 0 : lerp(0, -380, mueve);
  const gs = V ? lerp(1, 0.96, mueve) : lerp(1, 0.86, mueve);
  const tel = ease.outExpo(p(t, 3.75, 4.7));
  const badge = ease.outExpo(p(t, 4.05, 4.7));
  const fin = ease.inCubic(p(t, 6.55, 7.0));
  const shine = keys(t, [[1.05, 0], [1.7, 1]], ease.inOutCubic);
  const rotY = keys(t, [[0.95, -30], [1.6, 8], [3.5, -4], [7, 0]], ease.inOutSine);

  return (
    <AbsoluteFill>
      <Fondo glow={0.1 + 0.08 * flash} glowY={40} glowX={lerp(50, 30, mueve)} />
      {/* rayos que convergen en la Z */}
      {t < 1.1 && (
        <svg width={1920} height={1080} style={{position: 'absolute'}}>
          {RAYOS.map((r, i) => {
            const k = ease.inExpo(p(t, r.d, 0.95));
            const x = lerp(r.x, ZC.x, k);
            const y = lerp(r.y, ZC.y, k);
            const k2 = ease.inExpo(p(t, r.d - 0.35, 0.95 - 0.2));
            const x2 = lerp(r.x, ZC.x, Math.max(0, k2));
            const y2 = lerp(r.y, ZC.y, Math.max(0, k2));
            return <line key={i} x1={x2} y1={y2} x2={x} y2={y} stroke={C.lime} strokeWidth={4 + 3 * k} strokeLinecap="round" opacity={0.5 + 0.5 * k} style={{filter: `drop-shadow(0 0 6px ${limeA(0.9)})`}} />;
          })}
        </svg>
      )}
      {/* restos del dashboard que se desvanecen */}
      <AbsoluteFill style={{opacity: 0.35 * (1 - p(t, 0, 0.5))}}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{position: 'absolute', left: i % 2 ? 1000 : 140, top: i < 2 ? 130 : 560, width: 760, height: 400, borderRadius: 24, border: `1.5px solid ${C.border}`, transform: `scale(${1 - 0.3 * p(t, 0, 0.5)})`}} />
        ))}
      </AbsoluteFill>
      {flash > 0 && <div style={{position: 'absolute', left: ZC.x - 600, top: ZC.y - 600, width: 1200, height: 1200, borderRadius: '50%', background: `radial-gradient(circle, ${limeA(0.3 * flash)} 0%, transparent 60%)`}} />}

      <div style={{position: 'absolute', inset: 0, transform: `translateX(${gx}px) scale(${gs})`, transformOrigin: `960px 560px`, opacity: 1 - fin}}>
        {zIn > 0.001 && (
          <div style={{position: 'absolute', left: ZC.x, top: ZC.y, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * zIn})`, perspective: 1400}}>
            <LogoZ h={300} depth={clamp(zIn)} rotY={rotY} shine={shine > 0 && shine < 1 ? shine : -1} />
          </div>
        )}
        <div style={{position: 'absolute', top: 590, width: 1920, display: 'flex', justifyContent: 'center', gap: 4}}>
          {'ZYRA'.split('').map((l, i) => {
            const k = ease.outExpo(p(t, 1.05 + i * 0.07, 1.65 + i * 0.07));
            return (
              <span key={i} style={{fontFamily: F.brand, fontStyle: 'italic', fontWeight: 700, fontSize: 96, letterSpacing: '0.12em', color: C.text, opacity: k, transform: `translateY(${(1 - k) * 40}px)`, filter: `blur(${(1 - k) * 8}px)`, display: 'inline-block'}}>
                {l}
              </span>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 740, left: V ? vx(60) : 0, width: V ? 960 : 1920, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26}}>
          {[
            ['TU', 2.0, C.text],
            ['EQUIPO,', 2.12, C.text],
            ['BAJO', 2.45, C.lime],
            ['CONTROL', 2.57, C.lime],
          ].map(([w, t0, col]) => {
            const k = ease.outExpo(p(t, t0 as number, (t0 as number) + 0.55));
            return (
              <div key={w as string} style={{overflow: 'hidden', paddingBottom: 6}}>
                <div style={{fontFamily: F.display, fontSize: 96, lineHeight: 1.05, color: col as string, transform: `translateY(${(1 - k) * 110}%)`}}>{w}</div>
              </div>
            );
          })}
        </div>
        {badge > 0 && (
          <div style={{position: 'absolute', top: V ? vy(1430) : 890, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36, opacity: badge, transform: `translateY(${(1 - badge) * 30}px) scale(${V ? 1.3 : 1})`}}>
            <Img src={staticFile('brand/badge-es.svg')} style={{height: 100}} />
            <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
              <div style={{fontFamily: F.display, fontSize: 46, lineHeight: 1, color: C.lime, letterSpacing: '0.02em'}}>
                YA DISPONIBLE EN <span style={{textTransform: 'none'}}>iOS</span>
              </div>
              <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 34, color: C.text, letterSpacing: '0.04em'}}>zyrapadel.com</div>
            </div>
          </div>
        )}
      </div>

      {!V && tel > 0 && (
        <div style={{position: 'absolute', left: 1330, top: 120 + (1 - tel) * 900, perspective: 1600, opacity: 1 - fin}}>
          <div style={{transform: `rotateY(${keys(t, [[3.75, -30], [7, -14]], ease.outCubic)}deg) rotateX(6deg) rotateZ(3deg)`}}>
            <IPhone w={400}>
              <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
                <div style={{transform: `scale(${spring(t - 4.3, {stiff: 200, damp: 13})})`, boxShadow: `0 0 80px ${limeA(0.25)}`, borderRadius: 40}}>
                  <IconoApp s={170} />
                </div>
                <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 26, color: C.text, opacity: p(t, 4.5, 4.8)}}>ZYRA</div>
              </div>
            </IPhone>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
