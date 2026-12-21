import React from 'react';
import {C, F, limeA} from '../theme';
import {Jugador, fmt} from '../datos';
import {Chip} from './Texto';

export const Avatar: React.FC<{n: number; s: number; on?: boolean; dim?: boolean}> = ({n, s, on, dim}) => (
  <div
    style={{
      width: s,
      height: s,
      borderRadius: '50%',
      flex: 'none',
      background: on ? C.lime : `linear-gradient(160deg, ${C.surface3}, ${C.surface})`,
      border: `2px solid ${on ? C.lime : C.borderStrong}`,
      color: on ? C.ink : dim ? C.muted : C.text,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: F.display,
      fontSize: s * 0.42,
      boxShadow: on ? `0 0 ${s * 0.4}px ${limeA(0.45)}` : 'none',
    }}
  >
    J{n}
  </div>
);

/** Tarjeta de jugador horizontal (plantilla). */
export const TarjetaJugador: React.FC<{j: Jugador; snp: number; w?: number; rol?: number; style?: React.CSSProperties}> = ({j, snp, w = 300, rol = 0, style}) => (
  <div
    style={{
      width: w,
      height: 84,
      borderRadius: 16,
      background: `linear-gradient(160deg, ${C.surface2}, ${C.surface})`,
      border: `1px solid ${C.border}`,
      boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '0 16px',
      boxSizing: 'border-box',
      position: 'relative',
      ...style,
    }}
  >
    <Avatar n={j.n} s={52} />
    <div style={{display: 'flex', flexDirection: 'column', gap: 4, flex: 1}}>
      <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 19, color: C.text, letterSpacing: '0.02em'}}>JUGADOR {j.n}</div>
      <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 14, color: C.muted, letterSpacing: '0.08em'}}>{j.pos}</div>
    </div>
    <div style={{textAlign: 'right'}}>
      <div style={{fontFamily: F.display, fontSize: 28, color: C.snp, lineHeight: 1}}>{snp > 0 ? fmt(snp) : '—'}</div>
      <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 11, color: C.muted, letterSpacing: '0.12em'}}>PUNTOS SNP</div>
    </div>
    {j.rol && rol > 0 && (
      <div style={{position: 'absolute', top: -14, right: 14, transform: `scale(${rol})`, transformOrigin: '100% 50%'}}>
        <Chip tone={j.rol === 'CAPITÁN' ? 'lime' : 'dark'} size={13}>
          {j.rol}
        </Chip>
      </div>
    )}
  </div>
);
