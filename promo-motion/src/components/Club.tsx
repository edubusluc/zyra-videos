import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Pista, PISTA_W, PISTA_H} from './Pista';
import {C, F, limeA} from '../theme';

export const ESC = 0.55;
export const PW = PISTA_W * ESC;
export const PH = PISTA_H * ESC;
export const GAP = 70;
export const TOTAL = 5 * PW + 4 * GAP;

/** Cinco pistas en fila (un enfrentamiento = 5 partidos), con carteles que miran a cámara. */
export const Club: React.FC<{
  rx: number;
  rz?: number;
  tx?: number;
  ty?: number;
  s: number;
  cy?: number;
  draw?: number;
  luz?: number[]; // 0..1 por pista
  etiquetas?: number; // 0..1
  cartel?: (i: number) => React.ReactNode;
  blur?: number;
  opacity?: number;
}> = ({rx, rz = 0, tx = 0, ty = 0, s, cy = 600, draw = 1, luz = [0, 0, 0, 0, 0], etiquetas = 1, cartel, blur = 0, opacity = 1}) => (
  <AbsoluteFill style={{perspective: 1900, perspectiveOrigin: `50% ${cy - 260}px`, filter: blur > 0.05 ? `blur(${blur}px)` : undefined, opacity}}>
    <div style={{position: 'absolute', left: 960 + tx, top: cy + ty, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateZ(${rz}deg) scale(${s})`}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = -TOTAL / 2 + i * (PW + GAP);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: -PH / 2, width: PW, height: PH, transformStyle: 'preserve-3d'}}>
            <div style={{position: 'absolute', left: 0, top: 0, transform: `scale(${ESC})`, transformOrigin: '0 0', transformStyle: 'preserve-3d'}}>
              <Pista draw={draw} walls={0.9 * draw} lineW={5} glow={0} />
            </div>
            {luz[i] > 0 && <div style={{position: 'absolute', inset: 0, transform: 'translateZ(2px)', background: limeA(0.16 * luz[i]), boxShadow: `0 0 ${80 * luz[i]}px ${limeA(0.5 * luz[i])}`}} />}
            {/* etiqueta en el suelo, delante de la pista */}
            <div style={{position: 'absolute', left: 0, top: PH + 18, width: PW, transform: 'translateZ(1px)', textAlign: 'center', opacity: etiquetas, fontFamily: F.display, fontSize: 42, color: luz[i] > 0.5 ? C.lime : C.text}}>
              {i + 1}
              <span style={{fontFamily: F.body, fontWeight: 800, fontSize: 20, color: i < 2 ? C.lime : C.muted, marginLeft: 10, letterSpacing: '0.08em'}}>{i < 2 ? '3 PTS' : '2 PTS'}</span>
            </div>
            {cartel && (
              <div style={{position: 'absolute', left: PW / 2, top: PH / 2, transformStyle: 'preserve-3d', transform: `rotateZ(${-rz}deg) rotateX(${-rx}deg)`}}>
                <div style={{position: 'absolute', left: 0, top: 0, transform: 'translate(-50%, -100%)'}}>{cartel(i)}</div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  </AbsoluteFill>
);
