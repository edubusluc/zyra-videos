import React from 'react';
import {useT, p, ease} from '../anim';
import {C, F} from '../theme';

/**
 * Titular cinético: entra con máscara de abajo arriba y sale hacia arriba.
 * `desde`/`hasta` en segundos locales de la secuencia.
 */
export const Titular: React.FC<{
  children: React.ReactNode;
  desde: number;
  hasta?: number;
  size?: number;
  color?: string;
  font?: string;
  style?: React.CSSProperties;
  italic?: boolean;
  spacing?: number;
  dur?: number;
}> = ({children, desde, hasta = 1e9, size = 96, color = C.text, font = F.display, style, italic, spacing = 0.01, dur = 0.55}) => {
  const t = useT();
  const kin = ease.outExpo(p(t, desde, desde + dur));
  const kout = ease.inExpo(p(t, hasta - 0.35, hasta));
  if (t < desde || t > hasta) return null;
  const y = (1 - kin) * 105 - kout * 105;
  return (
    <div style={{position: 'absolute', overflow: 'hidden', lineHeight: 1.06, paddingBottom: size * 0.04, ...style}}>
      <div
        style={{
          transform: `translateY(${y}%)`,
          fontFamily: font,
          fontSize: size,
          color,
          textTransform: 'uppercase',
          letterSpacing: `${spacing}em`,
          fontStyle: italic ? 'italic' : 'normal',
          fontWeight: font === F.display ? 400 : 700,
          whiteSpace: 'nowrap',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Etiqueta pequeña (chip) con estilo de la web. */
export const Chip: React.FC<{children: React.ReactNode; tone?: 'lime' | 'dark' | 'outline' | 'snp' | 'danger'; size?: number; style?: React.CSSProperties}> = ({children, tone = 'dark', size = 18, style}) => {
  const tones: Record<string, React.CSSProperties> = {
    lime: {background: C.lime, color: C.ink, border: `1px solid ${C.lime}`},
    dark: {background: C.surface3, color: C.text, border: `1px solid ${C.borderStrong}`},
    outline: {background: 'transparent', color: C.text, border: `1.5px dashed ${C.muted}`},
    snp: {background: 'rgba(219,164,0,0.14)', color: C.snp, border: `1px solid rgba(219,164,0,0.5)`},
    danger: {background: 'rgba(255,92,99,0.12)', color: C.danger, border: `1px solid rgba(255,92,99,0.5)`},
  };
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: `${size * 0.28}px ${size * 0.7}px`,
        borderRadius: 999,
        fontFamily: F.body,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        whiteSpace: 'nowrap',
        ...tones[tone],
        ...style,
      }}
    >
      {children}
    </span>
  );
};
