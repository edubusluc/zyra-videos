import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig, getStaticFiles} from 'remotion';
import tl from './timeline.json';
import {C} from './theme';
import {Acabado} from './components/Fondo';
import {ZPlana} from './components/Logo';
import {Sabado} from './scenes/Sabado';
import {Marca} from './scenes/Marca';
import {Equipo} from './scenes/Equipo';
import {Convocatoria} from './scenes/Convocatoria';
import {Parejas} from './scenes/Parejas';
import {Resultados} from './scenes/Resultados';
import {Estadisticas} from './scenes/Estadisticas';
import {Cierre} from './scenes/Cierre';
import {p} from './anim';
import {Lienzo} from './formato';

export const ESCENAS: [keyof typeof tl.escenas, React.FC][] = [
  ['sabado', Sabado],
  ['marca', Marca],
  ['equipo', Equipo],
  ['convocatoria', Convocatoria],
  ['parejas', Parejas],
  ['resultados', Resultados],
  ['estadisticas', Estadisticas],
  ['cierre', Cierre],
];

/** Firma de esquina: la Z que queda tras la escena 2 y acompaña hasta el cierre. */
const Firma: React.FC<{vertical: boolean}> = ({vertical}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const op = p(t, 13, 13.05) * (1 - p(t, 49.0, 49.4));
  if (op <= 0) return null;
  return (
    <div style={{position: 'absolute', left: vertical ? 72 : 64, top: vertical ? 150 : 60, opacity: op * 0.9}}>
      <ZPlana h={46} />
    </div>
  );
};

const hayMezcla = () => getStaticFiles().some((f) => f.name === 'audio/mezcla.wav');

/** Capa visual del vídeo maestro (sin acabado ni audio): la reutilizan las historias. */
export const Visual: React.FC<{vertical: boolean}> = ({vertical}) => {
  const {fps} = useVideoConfig();
  return (
    <>
      <Lienzo vertical={vertical}>
      {ESCENAS.map(([id, Comp]) => {
        const e = tl.escenas[id];
        return (
          <Sequence key={id} from={Math.round(e.desde * fps)} durationInFrames={Math.round((e.hasta - e.desde) * fps)} name={id}>
            <Comp />
          </Sequence>
        );
      })}
      </Lienzo>
      <Firma vertical={vertical} />
    </>
  );
};

export const Promo: React.FC<{vertical?: boolean}> = ({vertical = false}) => {
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <Visual vertical={vertical} />
      <Acabado />
      {hayMezcla() && <Audio src={staticFile('audio/mezcla.wav')} />}
    </AbsoluteFill>
  );
};
