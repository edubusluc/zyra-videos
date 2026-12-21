// Datos de demostración (nunca nombres reales). Las métricas que aparecen existen en ZYRA.
export type Pos = 'DERECHA' | 'REVÉS' | 'MIXTO';
export type Resp = 'SI' | 'NO' | 'DUDA';
export type Jugador = {n: number; pos: Pos; snp: number; rol?: 'CAPITÁN' | 'GESTOR'; baja?: boolean; resp: Resp};

export const JUGADORES: Jugador[] = [
  {n: 1, pos: 'DERECHA', snp: 2480, rol: 'CAPITÁN', resp: 'SI'},
  {n: 2, pos: 'REVÉS', snp: 2390, resp: 'SI'},
  {n: 3, pos: 'DERECHA', snp: 2310, rol: 'GESTOR', resp: 'SI'},
  {n: 4, pos: 'REVÉS', snp: 2275, resp: 'SI'},
  {n: 5, pos: 'MIXTO', snp: 2190, resp: 'SI'},
  {n: 6, pos: 'DERECHA', snp: 2140, resp: 'NO'},
  {n: 7, pos: 'REVÉS', snp: 2085, rol: 'GESTOR', resp: 'SI'},
  {n: 8, pos: 'DERECHA', snp: 1990, baja: true, resp: 'NO'},
  {n: 9, pos: 'REVÉS', snp: 1960, resp: 'SI'},
  {n: 10, pos: 'MIXTO', snp: 1905, resp: 'DUDA'},
  {n: 11, pos: 'DERECHA', snp: 1870, resp: 'SI'},
  {n: 12, pos: 'REVÉS', snp: 1820, baja: true, resp: 'NO'},
  {n: 13, pos: 'DERECHA', snp: 1765, resp: 'SI'},
  {n: 14, pos: 'REVÉS', snp: 1710, resp: 'SI'},
];

export const ACTIVOS = JUGADORES.filter((j) => !j.baja);
export const CONVOCADOS = ACTIVOS.filter((j) => j.resp === 'SI'); // 10

// Alineación: 5 parejas ordenadas por suma de puntos SNP (partido 1 = más puntos).
export const PAREJAS: [number, number][] = [
  [1, 2],
  [3, 4],
  [5, 7],
  [9, 11],
  [13, 14],
];
export const snpDe = (n: number) => JUGADORES.find((j) => j.n === n)!.snp;
export const suma = (pz: [number, number]) => snpDe(pz[0]) + snpDe(pz[1]);

// Resultados del enfrentamiento: partidos 1 y 2 valen 3 puntos; 3, 4 y 5 valen 2.
export const RESULTADOS = [
  {sets: ['6-4', '6-3'], gana: true, pts: 3},
  {sets: ['4-6', '6-3', '7-10'], gana: false, pts: 3},
  {sets: ['6-2', '6-4'], gana: true, pts: 2},
  {sets: ['7-6', '3-6', '10-8'], gana: true, pts: 2},
  {sets: ['5-7', '4-6'], gana: false, pts: 2},
];

export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
