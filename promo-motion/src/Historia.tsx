import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getStaticFiles, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, limeA} from './theme';
import {Acabado} from './components/Fondo';
import {ZPlana} from './components/Logo';
import {ESCENAS} from './Promo';
import {Cierre} from './scenes/Cierre';
import {PROBLEMAS} from './scenes/Problemas';
import {Lienzo} from './formato';
import {RelojCtx, p, ease} from './anim';
import hs from './historias.json';

/**
 * Historias de TikTok (1080 x 1920, máx. 15 s): problema -> solución -> cierre.
 * Los tiempos (en fotogramas) los calcula scripts/historias.py a partir de la voz.
 */
export type DatosHistoria = (typeof hs.historias)[number];
export const HISTORIAS = hs.historias as DatosHistoria[];

/** Barrido lima que "ordena" la pantalla al pasar del problema a la solución. */
const Barrido: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = ease.inOutCubic(p(f / fps, 0, 0.42));
  if (k <= 0 || k >= 1) return null;
  const y = 2400 - k * 3600;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -400, width: 1880, top: y, height: 520, transform: 'rotate(-12deg)', background: `linear-gradient(180deg, rgba(0,0,0,0), ${limeA(0.95)} 45%, ${limeA(0.95)} 55%, rgba(0,0,0,0))`, filter: 'blur(4px)'}} />
    </AbsoluteFill>
  );
};

const Firma: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 72, top: 150, opacity: 0.9 * p(f / fps, 0.2, 0.5)}}>
      <ZPlana h={46} />
    </div>
  );
};

export const Historia: React.FC<{id: string}> = ({id}) => {
  const {fps} = useVideoConfig();
  const f = useCurrentFrame();
  const h = HISTORIAS.find((x) => x.id === id)!;
  const Problema = PROBLEMAS[h.problema];
  const Escena = ESCENAS.find(([n]) => n === h.escena)![1];
  const [a, b] = h.tramo;
  const k = (b - a) / ((h.corte2 - h.corte1) / fps);
  const fin = p(f, h.fin - 15, h.fin);
  const audio = `audio/historias/${id}.wav`;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Sequence durationInFrames={h.corte1} name="problema">
        <Problema marcas={h.marcas} />
      </Sequence>
      <Sequence from={h.corte1} durationInFrames={h.corte2 - h.corte1} name={`solución · ${h.escena}`}>
        <RelojCtx.Provider value={{t0: a, k}}>
          <Lienzo vertical>
            <Escena />
          </Lienzo>
        </RelojCtx.Provider>
        <Firma />
      </Sequence>
      <Sequence from={h.corte1 - 12} durationInFrames={30} name="barrido">
        <Barrido />
      </Sequence>
      <Sequence from={h.corte2} durationInFrames={h.fin - h.corte2} name="cierre">
        <RelojCtx.Provider value={{t0: h.cierreT0, k: 1}}>
          <Lienzo vertical>
            <Cierre />
          </Lienzo>
        </RelojCtx.Provider>
      </Sequence>
      <Acabado />
      <AbsoluteFill style={{background: '#000', opacity: fin}} />
      {getStaticFiles().some((x) => x.name === audio) && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
