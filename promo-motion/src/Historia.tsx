import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, getStaticFiles, useCurrentFrame, useVideoConfig} from 'remotion';
import {C} from './theme';
import {Acabado} from './components/Fondo';
import {Visual} from './Promo';
import hs from './historias.json';

export type Tramo = [number, number];
export const HISTORIAS = hs.historias as {id: string; titulo: string; tramos: Tramo[]}[];
export const duracionTramos = (tramos: Tramo[], fps: number) =>
  tramos.reduce((a, [d, h]) => a + Math.round((h - d) * fps), 0);

/** Historia vertical: une tramos del vídeo maestro con un fundido final corto. */
export const Historia: React.FC<{id: string}> = ({id}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const f = useCurrentFrame();
  const h = HISTORIAS.find((x) => x.id === id)!;
  let off = 0;
  const audio = `audio/historias/${id}.wav`;
  const fin = Math.min(1, Math.max(0, (f - (durationInFrames - 12)) / 12));
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {h.tramos.map(([d, hasta], i) => {
        const n = Math.round((hasta - d) * fps);
        const from = off;
        off += n;
        return (
          <Sequence key={i} from={from} durationInFrames={n} name={`${d}-${hasta}`}>
            <Sequence from={-Math.round(d * fps)}>
              <Visual vertical />
            </Sequence>
          </Sequence>
        );
      })}
      <Acabado />
      <AbsoluteFill style={{background: '#000', opacity: fin}} />
      {getStaticFiles().some((x) => x.name === audio) && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
