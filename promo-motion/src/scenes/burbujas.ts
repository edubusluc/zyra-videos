import {rnd} from '../anim';

// Mensajes del grupo (abstractos, sin marcas de terceros).
const TEXTOS = [
  '¿Quién puede el sábado?', 'Yo no sé aún', '¿Con quién juego?', '¿A qué hora es?', '¿Somos 10?',
  'Yo me apunto', '¿Alguien ha hecho las parejas?', 'Me caigo, lo siento', '¿Quién lleva bolas?',
  '¿Dónde jugamos?', 'Confirmo en un rato', '¿Y las parejas?', 'Aún no sé', 'Contad conmigo',
  '¿Al final quién juega?', 'Llego un poco tarde', '¿Pista 2 o 3?', '¿Hay convocatoria ya?',
  'Yo puedo', '¿Somos 9?', 'Mañana os digo', '¿Juego de revés?', '¿Quién falta?', 'Ok',
  '¿Lo pasáis por aquí?', 'Yo esta vez no', '¿A qué hora quedamos?', '¿Alguien cambia conmigo?',
  '???', 'Contad con J4', '¿Seguro que somos 10?', '¿Y el rival quién es?', 'Avisad', 'Voy justo',
];

export type Burbuja = {x: number; y: number; t: number; texto: string; der: boolean; escala: number; n: number};

export const BURBUJAS: Burbuja[] = TEXTOS.map((texto, i) => {
  const k = i / TEXTOS.length;
  return {
    texto,
    t: 4.55 + 3.35 * Math.pow(k, 0.62),
    // las primeras se reparten en una rejilla para que se lean; luego, caos
    x: i < 12 ? 260 + (i % 4) * 470 + (rnd(i * 3.1) - 0.5) * 120 : 200 + rnd(i * 3.1) * 1520,
    y: i < 12 ? 170 + Math.floor(i / 4) * 330 + (rnd(i * 7.7 + 1) - 0.5) * 90 : 120 + rnd(i * 7.7 + 1) * 840,
    der: rnd(i * 5.3) > 0.5,
    escala: 0.85 + rnd(i * 2.2) * 0.45,
    n: 1 + Math.floor(rnd(i * 9.9) * 14),
  };
});
