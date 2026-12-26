import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useT, p, ease, spring, lerp, rnd, clamp} from '../anim';
import {C, F, limeA} from '../theme';
import {Fondo} from '../components/Fondo';
import {Titular} from '../components/Texto';
import {Avatar} from '../components/Jugador';

/**
 * Escenas de "problema" de las historias de TikTok (pantalla vertical 1080 x 1920, sin lienzo virtual).
 * Tono rojo de alerta (C.danger); dentro de la zona segura: arriba 240, abajo 300, lados 72.
 * `marcas`: segundos en que empieza cada frase de la voz del problema (cambia el titular).
 */
type P = {marcas: number[]};
const ROJO = C.danger;
const rojoA = (a: number) => `rgba(255, 92, 99, ${a})`;
const L = 72;

/** Titular de una o dos líneas; la segunda puede ir en rojo. Sale cuando entra el siguiente. */
const Titulo: React.FC<{lineas: string[]; desde: number; hasta?: number; top?: number; size?: number; rojo?: number[]}> = ({
  lineas,
  desde,
  hasta,
  top = 270,
  size = 118,
  rojo = [1],
}) => (
  <>
    {lineas.map((l, i) => (
      <Titular key={i} desde={desde + i * 0.12} hasta={hasta} size={size} color={rojo.includes(i) ? ROJO : C.text} style={{left: L, top: top + i * size * 1.02}}>
        {l}
      </Titular>
    ))}
  </>
);

const Burbuja: React.FC<{texto: string; der?: boolean; n: number; k: number; borde?: string; size?: number}> = ({texto, der, n, k, borde, size = 30}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: der ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
      gap: 12,
      opacity: k,
      transform: `scale(${lerp(0.7, 1, ease.outBack(k))})`,
      transformOrigin: der ? 'right bottom' : 'left bottom',
    }}
  >
    <Avatar n={n} s={52} />
    <div
      style={{
        background: der ? C.surface3 : C.surface2,
        border: `1.5px solid ${borde ?? C.border}`,
        borderRadius: 22,
        padding: `${size * 0.45}px ${size * 0.7}px`,
        fontFamily: F.body,
        fontWeight: 600,
        fontSize: size,
        color: C.text,
        whiteSpace: 'nowrap',
      }}
    >
      {texto}
    </div>
  </div>
);

/* ---------------------------------------------------------------- 1 · ¿Quién viene? */
const MSG = [
  '¿Quién puede el sábado?', 'Yo no sé aún', '¿Somos 10?', 'Me caigo, lo siento', 'Confirmo en un rato', '¿Al final quién juega?',
  'Mañana os digo', '¿Seguro que somos 10?', 'Yo puedo', '¿Quién falta?', 'Contad conmigo… creo', '¿Somos 9?', '???',
  'Aún no sé', '¿Hay convocatoria ya?', 'Avisad', '¿Lo pasáis por aquí?', 'Voy justo', '¿Quién viene?', 'Ok',
  '¿Y J4?', 'Yo esta vez no', '¿Somos 8?', 'Llego tarde',
];
const tMsg = (i: number) => 0.25 + 3.3 * Math.pow(i / 16, 0.7);

export const ProblemaQuienViene: React.FC<P> = ({marcas}) => {
  const t = useT();
  const shown = MSG.filter((_, i) => t >= tMsg(i)).length;
  // desplazamiento suave hacia arriba según llegan mensajes
  const suave = MSG.reduce((a, _, i) => a + ease.outCubic(p(t, tMsg(i), tMsg(i) + 0.18)), 0);
  const cuenta = Math.round(120 * ease.outCubic(p(t, 0.25, 3.7)));
  const vib = p(t, 0.3, 3.5) * (1 - p(t, 4.2, 4.6));
  const rot = Math.sin(t * 70) * 0.7 * vib;
  const panelIn = spring(t - 0.05, {stiff: 160, damp: 18});
  const PT = 760;
  const PH = 840;
  return (
    <AbsoluteFill>
      <Fondo glow={0} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 40% at 50% 62%, ${rojoA(0.12 * vib)} 0%, rgba(0,0,0,0) 70%)`}} />
      <Titulo lineas={['120 MENSAJES']} desde={marcas[0]} rojo={[]} size={150} top={250} />
      <Titulo lineas={['¿Y QUIÉN VIENE', 'EL SÁBADO?']} desde={marcas[1]} top={430} size={92} />
      <div
        style={{
          position: 'absolute',
          left: 130,
          top: PT,
          width: 820,
          height: PH,
          borderRadius: 40,
          background: C.surface,
          border: `2px solid ${C.borderStrong}`,
          overflow: 'hidden',
          transform: `translateY(${(1 - panelIn) * 300}px) rotate(${rot}deg)`,
          opacity: panelIn,
          boxShadow: `0 40px 80px rgba(0,0,0,0.6)`,
        }}
      >
        <div style={{position: 'relative', zIndex: 2, height: 110, borderBottom: `1.5px solid ${C.border}`, display: 'flex', alignItems: 'center', padding: '0 36px', gap: 18, background: C.surface2}}>
          <div style={{fontFamily: F.display, fontSize: 40, color: C.text, letterSpacing: '0.02em'}}>EQUIPO · SÁBADO</div>
          <div style={{flex: 1}} />
          <div
            style={{
              minWidth: 92,
              height: 64,
              padding: '0 18px',
              borderRadius: 32,
              background: ROJO,
              color: '#fff',
              fontFamily: F.display,
              fontSize: 42,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `scale(${1 + 0.12 * Math.max(0, Math.sin(t * 22)) * vib})`,
            }}
          >
            {cuenta}
          </div>
        </div>
        {MSG.slice(0, shown).map((m, i) => {
          const j = suave - 1 - i;
          const k = ease.outCubic(p(t, tMsg(i), tMsg(i) + 0.18));
          const y = PH - 120 - j * 92;
          if (y < 60) return null;
          const der = rnd(i * 5.3) > 0.55;
          return (
            <div key={i} style={{position: 'absolute', top: y, left: der ? undefined : 28, right: der ? 28 : undefined}}>
              <Burbuja texto={m} der={der} n={1 + Math.floor(rnd(i * 9.9) * 14)} k={k} size={28} />
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 2 · La libreta */
const NOTAS = ['Jugador 3 · ¿drive o revés?', 'Jugador 7 · ¿puntos?', 'Jugador 5 · ¿sigue?', 'Jugador 9 · ¿drive?', 'Jugador 12 · ¿?', 'Jugador 2 · preguntar'];
const PREG = Array.from({length: 9}, (_, i) => ({x: 80 + rnd(i * 4.1) * 840, y: 700 + rnd(i * 6.7 + 2) * 900, s: 70 + rnd(i * 2.3) * 90, t: 0.4 + i * 0.42, r: (rnd(i) - 0.5) * 40}));

export const ProblemaLibreta: React.FC<P> = ({marcas}) => {
  const t = useT();
  const ins = spring(t - 0.05, {stiff: 150, damp: 17});
  const titulos = [
    ['¿QUIÉN JUEGA', 'DE DRIVE?'],
    ['¿CUÁNTOS PUNTOS', 'TIENE?'],
    ['¿QUIÉN SIGUE', 'EN EL EQUIPO?'],
  ];
  return (
    <AbsoluteFill>
      <Fondo glow={0} />
      {titulos.map((l, i) => (
        <Titulo key={i} lineas={l} desde={marcas[i] ?? 9} hasta={marcas[i + 1]} size={112} />
      ))}
      <div
        style={{
          position: 'absolute',
          left: 140,
          top: 720,
          width: 800,
          height: 820,
          borderRadius: 18,
          background: `repeating-linear-gradient(180deg, ${C.surface2} 0px, ${C.surface2} 98px, ${C.border} 98px, ${C.border} 100px)`,
          border: `2px solid ${C.borderStrong}`,
          transform: `translateY(${(1 - ins) * 260}px) rotate(${lerp(-9, -3, ins)}deg)`,
          opacity: ins,
          boxShadow: '0 40px 90px rgba(0,0,0,0.65)',
          overflow: 'hidden',
        }}
      >
        <div style={{position: 'absolute', left: 92, top: 0, bottom: 0, width: 3, background: rojoA(0.55)}} />
        {NOTAS.map((n, i) => {
          const t0 = 0.25 + i * 0.5;
          const w = ease.outCubic(p(t, t0, t0 + 0.5));
          const tachon = ease.inOutCubic(p(t, (marcas[Math.min(2, Math.floor(i / 2) + 1)] ?? 9) + 0.15 + (i % 2) * 0.15, (marcas[Math.min(2, Math.floor(i / 2) + 1)] ?? 9) + 0.5 + (i % 2) * 0.15));
          return (
            <div key={i} style={{position: 'absolute', left: 120, top: 128 + i * 100 - 62, height: 60, width: 640 * w, overflow: 'hidden'}}>
              <div style={{fontFamily: F.body, fontStyle: 'italic', fontWeight: 500, fontSize: 42, color: C.muted, whiteSpace: 'nowrap', transform: `rotate(${(rnd(i) - 0.5) * 2}deg)`}}>{n}</div>
              <div style={{position: 'absolute', left: 0, top: 30, height: 5, width: `${tachon * 100}%`, background: ROJO, borderRadius: 3, transform: `rotate(${(rnd(i * 3) - 0.5) * 3}deg)`}} />
            </div>
          );
        })}
      </div>
      {PREG.map((q, i) => {
        const k = spring(t - q.t, {stiff: 220, damp: 12});
        if (k <= 0) return null;
        return (
          <div key={i} style={{position: 'absolute', left: q.x, top: q.y, fontFamily: F.display, fontSize: q.s, color: ROJO, transform: `scale(${k}) rotate(${q.r}deg)`, opacity: 0.85 * clamp(k), textShadow: `0 0 30px ${rojoA(0.5)}`}}>
            ?
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 3 · Todos con el mismo */
const CW = 160;
const CH = 300;
const CG = 30;
const CX0 = (1080 - (5 * CW + 4 * CG)) / 2;
const CY = 800;
const Pistita: React.FC<{x: number; rojo: number; vacia: number}> = ({x, rojo, vacia}) => {
  const col = rojo > 0 ? ROJO : limeA(0.7);
  return (
    <div style={{position: 'absolute', left: x, top: CY, width: CW, height: CH}}>
      <div style={{position: 'absolute', inset: 0, border: `3px solid ${col}`, borderRadius: 6, background: rojo > 0 ? rojoA(0.12 * rojo) : 'rgba(180,241,0,0.04)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: CH / 2 - 2, height: 4, background: col}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: CH * 0.2, height: 2, background: col, opacity: 0.6}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: CH * 0.8, height: 2, background: col, opacity: 0.6}} />
      <div style={{position: 'absolute', left: CW / 2 - 1, top: CH * 0.2, height: CH * 0.6, width: 2, background: col, opacity: 0.6}} />
      <div style={{position: 'absolute', top: CH + 18, width: CW, textAlign: 'center', fontFamily: F.display, fontSize: 30, color: vacia > 0 ? C.muted : C.text, opacity: 0.9}}>
        {vacia > 0.5 ? 'VACÍA' : `PISTA ${Math.round((x - CX0) / (CW + CG)) + 1}`}
      </div>
    </div>
  );
};

export const ProblemaParejas: React.FC<P> = ({marcas}) => {
  const t = useT();
  const choque = p(t, 1.45, 1.6);
  const shake = choque * Math.sin(t * 60) * 8 * (1 - p(t, 3.2, 3.8));
  return (
    <AbsoluteFill>
      <Fondo glow={0} />
      <Titulo lineas={['5 PARTIDOS…']} desde={marcas[0]} hasta={marcas[1]} rojo={[]} size={130} />
      <Titulo lineas={['TODOS CON', 'EL MISMO']} desde={marcas[1]} size={118} />
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{opacity: ease.outCubic(p(t, 0.1 + i * 0.08, 0.5 + i * 0.08)), transform: i === 0 ? `translateX(${shake}px)` : undefined}}>
          <Pistita x={CX0 + i * (CW + CG)} rojo={i === 0 ? choque : 0} vacia={i > 0 ? p(t, marcas[1] + 0.2, marcas[1] + 0.4) : 0} />
        </div>
      ))}
      {Array.from({length: 10}, (_, i) => {
        const ini = {x: 120 + (i % 5) * 190, y: 1300 + Math.floor(i / 5) * 140};
        const ent = spring(t - 0.15 - i * 0.05, {stiff: 180, damp: 16});
        const va = ease.inOutCubic(p(t, 0.85 + i * 0.07, 1.45 + i * 0.07));
        const fin = {x: CX0 + CW / 2 - 45 + (rnd(i * 3.3) - 0.5) * 120, y: CY + CH / 2 - 45 + (rnd(i * 5.1) - 0.5) * 200};
        const jit = p(t, 1.5 + i * 0.07, 1.6 + i * 0.07) * 6;
        const x = lerp(ini.x, fin.x, va) + Math.sin(t * 40 + i) * jit + shake;
        const y = lerp(ini.y + (1 - ent) * 400, fin.y, va) + Math.cos(t * 37 + i) * jit;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: clamp(ent)}}>
            <Avatar n={i + 1} s={90} />
          </div>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: CX0 + CW / 2 - 50,
          top: CY - 120,
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: ROJO,
          color: '#fff',
          fontFamily: F.display,
          fontSize: 70,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${spring(t - 1.6, {stiff: 260, damp: 12})})`,
          boxShadow: `0 0 40px ${rojoA(0.6)}`,
        }}
      >
        !
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 4 · ¿Cómo quedó? */
const DUDAS = ['6-4 y 6-3, ¿no?', '¡Fue 7-5!', 'Creo que ganamos', '¿Y el partido 3?', '¿Alguien lo apuntó?'];

export const ProblemaResultado: React.FC<P> = ({marcas}) => {
  const t = useT();
  const ins = spring(t - 0.05, {stiff: 150, damp: 17});
  const parpadeo = Math.floor(t * 8) % 2 === 0;
  return (
    <AbsoluteFill>
      <Fondo glow={0} />
      <Titulo lineas={['¿CÓMO QUEDÓ?']} desde={marcas[0]} hasta={marcas[1]} rojo={[]} size={130} />
      <Titulo lineas={['NADIE LO', 'APUNTÓ']} desde={marcas[1]} size={118} />
      <div
        style={{
          position: 'absolute',
          left: 110,
          top: 600,
          width: 860,
          height: 230,
          borderRadius: 28,
          background: C.surface,
          border: `2px solid ${C.borderStrong}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 44px',
          transform: `translateY(${(1 - ins) * 200}px)`,
          opacity: ins,
        }}
      >
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 30, color: C.muted, width: 170}}>TU CLUB</div>
        <div style={{fontFamily: F.display, fontSize: 150, color: parpadeo ? ROJO : C.text, letterSpacing: '0.04em'}}>? – ?</div>
        <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 30, color: C.muted, width: 170, textAlign: 'right'}}>CLUB RIVAL</div>
      </div>
      {DUDAS.map((d, i) => {
        const k = ease.outCubic(p(t, 0.6 + i * 0.45, 0.85 + i * 0.45));
        if (k <= 0) return null;
        const der = i % 2 === 1;
        return (
          <div key={i} style={{position: 'absolute', top: 900 + i * 118, left: der ? undefined : L + 20, right: der ? L + 20 : undefined}}>
            <Burbuja texto={d} der={der} n={[3, 8, 5, 11, 2][i]} k={k} size={34} borde={i < 3 ? rojoA(0.6) : undefined} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 5 · ¿Quién rinde? */
export const ProblemaRinde: React.FC<P> = ({marcas}) => {
  const t = useT();
  const ins = spring(t - 0.05, {stiff: 150, damp: 17});
  const paso = Math.floor(t * 7);
  const W = 760;
  const H = 300;
  const pts = Array.from({length: 9}, (_, i) => [i * (W / 8), H * (0.2 + 0.6 * rnd(i * 7.7 + paso * 1.3))]);
  const dib = ease.outCubic(p(t, 0.3, 1.2));
  return (
    <AbsoluteFill>
      <Fondo glow={0} />
      <Titulo lineas={['¿QUÉ PAREJA', 'GANA MÁS?']} desde={marcas[0]} hasta={marcas[1]} rojo={[1]} size={118} />
      <Titulo lineas={['¿Y EN LOS', 'AJUSTADOS?']} desde={marcas[1]} size={118} />
      <div
        style={{
          position: 'absolute',
          left: 120,
          top: 650,
          width: 840,
          height: 440,
          borderRadius: 28,
          background: C.surface,
          border: `2px solid ${C.borderStrong}`,
          transform: `translateY(${(1 - ins) * 200}px)`,
          opacity: ins,
        }}
      >
        <div style={{position: 'absolute', left: 40, top: 30, fontFamily: F.body, fontWeight: 700, fontSize: 24, color: C.muted, letterSpacing: '0.08em'}}>% VICTORIAS POR PAREJA</div>
        <div style={{position: 'absolute', right: 40, top: 18, fontFamily: F.display, fontSize: 56, color: ROJO}}>¿ %</div>
        <svg width={W} height={H} style={{position: 'absolute', left: 40, top: 100, overflow: 'visible'}}>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={0} x2={W} y1={(H / 3) * i} y2={(H / 3) * i} stroke={C.border} strokeWidth={2} />
          ))}
          <polyline
            points={pts.slice(0, Math.max(2, Math.ceil(9 * dib))).map(([x, y]) => `${x},${y}`).join(' ')}
            fill="none"
            stroke={ROJO}
            strokeWidth={6}
            strokeDasharray="18 14"
            strokeLinejoin="round"
            opacity={0.9}
          />
        </svg>
      </div>
      {[
        [1, 4],
        [2, 7],
        [3, 5],
      ].map(([a, b], i) => {
        const k = ease.outCubic(p(t, 0.5 + i * 0.25, 0.9 + i * 0.25));
        const pct = Math.floor(rnd(paso * 3.1 + i) * 99);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 120,
              top: 1150 + i * 118,
              width: 840,
              height: 100,
              borderRadius: 22,
              background: C.surface2,
              border: `1.5px solid ${C.border}`,
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: '0 26px',
              opacity: k,
              transform: `translateX(${(1 - k) * -80}px)`,
            }}
          >
            <Avatar n={a} s={62} />
            <div style={{fontFamily: F.display, fontSize: 40, color: C.muted}}>+</div>
            <Avatar n={b} s={62} />
            <div style={{flex: 1}} />
            <div style={{fontFamily: F.display, fontSize: 52, color: ROJO, width: 140, textAlign: 'right'}}>{t > 1.2 ? `${pct}%?` : '?'}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

export const PROBLEMAS: Record<string, React.FC<P>> = {
  P1: ProblemaQuienViene,
  P2: ProblemaLibreta,
  P3: ProblemaParejas,
  P4: ProblemaResultado,
  P5: ProblemaRinde,
};
