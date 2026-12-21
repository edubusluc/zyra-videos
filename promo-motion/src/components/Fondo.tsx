import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, limeA} from '../theme';
import {useVertical, DX} from '../formato';

/** Fondo común: negro cálido de la marca, luz lima muy sutil, viñeta y grano de película. */
export const Fondo: React.FC<{glow?: number; glowX?: number; glowY?: number}> = ({glow = 0.08, glowX = 50, glowY = 45}) => {
  const v = useVertical();
  return (
  <AbsoluteFill
    style={{
      ...(v ? {top: -DX, bottom: -DX, left: DX, right: DX} : {}),
      background: `radial-gradient(ellipse 70% 60% at ${glowX}% ${glowY}%, ${limeA(glow)} 0%, rgba(0,0,0,0) 60%), radial-gradient(ellipse 120% 90% at 50% 0%, #181a15 0%, ${C.bg} 65%)`,
    }}
  />
  );
};

export const Acabado: React.FC = () => {
  const f = useCurrentFrame();
  const seed = f % 6;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 80% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width="100%" height="100%" viewBox="0 0 960 540" preserveAspectRatio="none" style={{position: 'absolute', opacity: 0.07, mixBlendMode: 'screen'}}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 0" />
        </filter>
        <rect width="960" height="540" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};
