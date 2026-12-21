import {continueRender, delayRender, staticFile} from 'remotion';

const FUENTES: [string, string, FontFaceDescriptors][] = [
  ['Anton', 'fonts/Anton-Regular.ttf', {weight: '400'}],
  ['Archivo', 'fonts/Archivo-Regular.ttf', {weight: '400'}],
  ['Archivo', 'fonts/Archivo-Bold.ttf', {weight: '700'}],
  ['Archivo', 'fonts/Archivo-ExtraBold.ttf', {weight: '800'}],
  // Syncopate no tiene tildes ni Ñ: como en la web, se dibujan con Archivo ExtraBold al 112 %.
  ['Syncopate', 'fonts/Syncopate-BoldItalic.ttf', {weight: '700', style: 'italic', unicodeRange: 'U+0000-00C0, U+00C2-00C8, U+00CA-00CC, U+00CE-00D0, U+00D2, U+00D4-00D9, U+00DB, U+00DD-10FFFF'}],
  ['Syncopate', 'fonts/Archivo-ExtraBold.ttf', {weight: '700', style: 'italic', unicodeRange: 'U+00C1, U+00C9, U+00CD, U+00D3, U+00DA, U+00DC, U+00D1'}],
];

let cargadas = false;
export const cargarFuentes = () => {
  if (cargadas || typeof document === 'undefined') return;
  cargadas = true;
  const h = delayRender('fuentes');
  Promise.all(
    FUENTES.map(([fam, src, d]) => {
      const f = new FontFace(fam, `url(${staticFile(src)})`, d);
      (document.fonts as unknown as Set<FontFace>).add(f);
      return f.load();
    }),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
