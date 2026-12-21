import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, keys, spring, clamp} from '../anim';
import {C, F, limeA} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular} from '../components/Texto';
import {Avatar} from '../components/Jugador';
import {Club} from '../components/Club';
import {IPhone} from '../components/IPhone';
import {ZPlana} from '../components/Logo';
import {PAREJAS, suma, fmt} from '../datos';
import {useVertical, vx, vy} from '../formato';

export const tPareja = (i: number) => 1.75 + i * 0.36;

export const CartelPareja: React.FC<{i: number; k: number; fuera?: number}> = ({i, k, fuera = 0}) => {
  const [a, b] = PAREJAS[i];
  return (
    <div style={{opacity: clamp(k * 3) * (1 - fuera), transform: `translateY(${(1 - k) * -260 - fuera * 60}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, paddingBottom: 40}}>
      <div style={{display: 'flex', alignItems: 'center'}}>
        <Avatar n={a} s={74} on />
        <div style={{width: 18, height: 4, background: C.lime, boxShadow: `0 0 12px ${limeA(0.8)}`}} />
        <Avatar n={b} s={74} on />
      </div>
      <div style={{padding: '6px 14px', borderRadius: 12, background: 'rgba(20,21,18,0.92)', border: `1px solid ${C.borderStrong}`, fontFamily: F.display, fontSize: 30, color: C.snp, whiteSpace: 'nowrap'}}>
        {fmt(suma(PAREJAS[i]))}
        <span style={{fontFamily: F.body, fontWeight: 700, fontSize: 13, color: C.muted, marginLeft: 6, letterSpacing: '0.1em'}}>SNP</span>
      </div>
    </div>
  );
};

export const Parejas: React.FC = () => {
  const t = useT();
  const V = useVertical();
  const tit = V ? {left: vx(72), top: vy(250)} : {left: 160, top: 112};
  const tsz = V ? 74 : 96;
  const rx = keys(t, [[0, 66], [1.6, 56], [8, 54]], ease.inOutCubic);
  const rz = keys(t, [[0, -6], [3.6, 2], [8, 0]], ease.inOutSine);
  const s = V
    ? keys(t, [[0, 0.54], [1.6, 0.65], [3.6, 0.66], [4.4, 0.6], [7.3, 0.6], [8, 0.665]], ease.inOutCubic)
    : keys(t, [[0, 0.78], [1.6, 0.98], [3.6, 1.0], [4.4, 0.9], [7.3, 0.9], [8, 0.95]], ease.inOutCubic);
  const tx = V ? 0 : keys(t, [[0, 260], [3.6, -40], [4.6, -330], [7.3, -330], [8, 0]], ease.inOutCubic);
  const cyV = keys(t, [[0, vy(980)], [3.6, vy(980)], [4.4, vy(640)], [7.3, vy(640)], [8, vy(1000)]], ease.inOutCubic);
  const draw = ease.inOutCubic(p(t, 0.0, 1.0));
  const barrido = p(t, 1.5, 2.9);
  const tel = ease.outExpo(p(t, 3.55, 4.4));
  const noti = spring(t - 4.15, {stiff: 220, damp: 17});
  const luz2 = ease.inOutCubic(p(t, 4.2, 4.7));
  const telOut = ease.inCubic(p(t, 7.3, 7.9));
  const blur = 0 * tel * (1 - telOut);

  return (
    <AbsoluteFill>
      <Fondo glow={0.06} glowY={70} />
      <Club rx={rx} rz={rz} s={s} tx={tx} cy={V ? cyV : 640} draw={draw} etiquetas={p(t, 0.6, 1.2)} luz={[0, luz2, 0, 0, 0]} blur={blur} cartel={(i) => <CartelPareja i={i} k={spring(t - tPareja(i), {stiff: 210, damp: 17})} fuera={ease.inCubic(p(t, 7.35 + i * 0.05, 7.8 + i * 0.05))} />} />
      {/* barrido de alineación sugerida */}
      {barrido > 0 && barrido < 1 && (
        <div style={{position: 'absolute', left: (V ? 300 : -300) + barrido * (V ? 1400 : 2500), width: 220, top: V ? -420 : 0, bottom: V ? -420 : 0, background: `linear-gradient(90deg, transparent, ${limeA(0.22)}, transparent)`, transform: 'skewX(-14deg)'}} />
      )}
      <Titular desde={0.15} hasta={1.55} size={tsz} style={tit}>
        Parejas
      </Titular>
      <Titular desde={1.6} hasta={3.9} size={tsz} style={tit}>
        Alineación <span style={{color: C.lime}}>sugerida</span>
      </Titular>
      <Titular desde={4.0} hasta={7.75} size={tsz} style={tit}>
        Cada jugador <span style={{color: C.lime}}>lo sabe</span>
      </Titular>
      {/* iPhone con aviso push */}
      {tel > 0 && (
        <div style={{position: 'absolute', left: V ? vx(350) : 1290, top: (V ? vy(850) : 150) + (1 - tel) * 900 + telOut * 950, perspective: 1600}}>
          <div style={{transform: `rotateY(${keys(t, [[3.6, -28], [8, -12]], ease.outCubic)}deg) rotateX(${keys(t, [[3.6, 10], [8, 4]])}deg) rotateZ(4deg)`}}>
            <IPhone w={V ? 370 : 400}>
              <div style={{position: 'absolute', top: 130, width: '100%', textAlign: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 92, color: 'rgba(244,245,241,0.9)', letterSpacing: '-0.02em'}}>18:02</div>
              <div style={{position: 'absolute', top: 108, width: '100%', textAlign: 'center', fontFamily: F.body, fontWeight: 700, fontSize: 20, color: C.muted}}>jueves, 12</div>
              {noti > 0.001 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 16,
                    right: 16,
                    top: 290,
                    transform: `translateY(${(1 - noti) * -140}px) scale(${0.9 + 0.1 * clamp(noti)})`,
                    opacity: clamp(noti * 2),
                    borderRadius: 26,
                    padding: '16px 16px',
                    background: 'rgba(48,50,45,0.88)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 40px ${limeA(0.15)}`,
                    display: 'flex',
                    gap: 12,
                  }}
                >
                  <div style={{width: 46, height: 46, borderRadius: 11, background: C.bg, border: `1px solid ${C.borderStrong}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none'}}>
                    <ZPlana h={30} />
                  </div>
                  <div style={{flex: 1}}>
                    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.body, fontWeight: 800, fontSize: 20, color: C.text}}>
                      <span>ZYRA</span>
                      <span style={{fontWeight: 400, color: C.muted, fontSize: 17}}>ahora</span>
                    </div>
                    <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 21, color: C.text, marginTop: 4, lineHeight: 1.25}}>Juegas el partido 2 con JUGADOR 4</div>
                    <div style={{fontFamily: F.body, fontSize: 17, color: C.muted, marginTop: 4}}>Sábado 18:00 · VS Club Rival</div>
                  </div>
                </div>
              )}
            </IPhone>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
