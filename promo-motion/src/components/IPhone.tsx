import React from 'react';
import {C} from '../theme';

/** Silueta abstracta de iPhone (marco y pantalla, sin interfaz real). */
export const IPhone: React.FC<{w?: number; children?: React.ReactNode; style?: React.CSSProperties}> = ({w = 380, children, style}) => {
  const h = w * 2.06;
  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: w * 0.16,
        padding: w * 0.032,
        boxSizing: 'border-box',
        background: 'linear-gradient(145deg, #4a4d46 0%, #1b1c19 35%, #2e302b 70%, #555850 100%)',
        boxShadow: `0 ${w * 0.12}px ${w * 0.3}px rgba(0,0,0,0.65), inset 0 0 0 1px rgba(255,255,255,0.12)`,
        position: 'relative',
        ...style,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: w * 0.13,
          overflow: 'hidden',
          position: 'relative',
          background: `radial-gradient(ellipse 120% 70% at 50% 0%, #20241a 0%, ${C.bg} 60%)`,
        }}
      >
        <div style={{position: 'absolute', top: w * 0.035, left: '50%', width: w * 0.3, height: w * 0.085, marginLeft: -w * 0.15, borderRadius: 99, background: '#000'}} />
        {children}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0) 40%)'}} />
      </div>
    </div>
  );
};
