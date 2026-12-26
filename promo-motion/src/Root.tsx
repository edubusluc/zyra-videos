import React from 'react';
import {Composition} from 'remotion';
import {Promo} from './Promo';
import {Historia, HISTORIAS, duracionTramos} from './Historia';
import tl from './timeline.json';
import {cargarFuentes} from './fonts';

cargarFuentes();

export const Root: React.FC = () => (
  <>
    <Composition id="ZyraPromo" component={Promo} durationInFrames={tl.duracion * tl.fps} fps={tl.fps} width={1920} height={1080} defaultProps={{vertical: false}} />
    <Composition id="ZyraPromoVertical" component={Promo} durationInFrames={tl.duracion * tl.fps} fps={tl.fps} width={1080} height={1920} defaultProps={{vertical: true}} />
    {HISTORIAS.map((h) => (
      <Composition key={h.id} id={`Historia-${h.id}`} component={Historia} durationInFrames={duracionTramos(h.tramos, tl.fps)} fps={tl.fps} width={1080} height={1920} defaultProps={{id: h.id}} />
    ))}
  </>
);
