import React, {createContext, useContext} from 'react';

/**
 * Formato de salida. Las escenas se diseñan en un lienzo virtual de 1920 x 1080.
 * En vertical (1080 x 1920) ese lienzo se centra en la pantalla: lo visible del lienzo virtual
 * es x ∈ [420, 1500], y ∈ [-420, 1500]. `vx`/`vy` pasan coordenadas de la pantalla vertical al lienzo.
 */
export const FormatoCtx = createContext<{vertical: boolean}>({vertical: false});
export const useVertical = () => useContext(FormatoCtx).vertical;

export const DX = 420; // desplazamiento horizontal del lienzo en vertical
export const vx = (x: number) => x + DX;
export const vy = (y: number) => y - DX;

// Zona segura de TikTok (pantalla vertical): arriba 240, abajo 300, lados 72.
export const SAFE = {top: 240, bottom: 300, side: 72};

/** Elige el valor según el formato. */
export const useF = () => {
  const v = useVertical();
  return <T,>(h: T, ver: T): T => (v ? ver : h);
};

export const Lienzo: React.FC<{vertical: boolean; children: React.ReactNode}> = ({vertical, children}) =>
  vertical ? (
    <FormatoCtx.Provider value={{vertical}}>
      <div style={{position: 'absolute', left: -DX, top: DX, width: 1920, height: 1080}}>{children}</div>
    </FormatoCtx.Provider>
  ) : (
    <FormatoCtx.Provider value={{vertical}}>{children}</FormatoCtx.Provider>
  );
