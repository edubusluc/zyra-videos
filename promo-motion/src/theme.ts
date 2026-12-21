// Identidad visual de ZYRA (fuente: static/style.css del repositorio Zyra).
export const C = {
  bg: '#0A0B09',
  bgTop: '#252821',
  surface: '#141512',
  surface2: '#1C1D1A',
  surface3: '#252722',
  border: '#30322D',
  borderStrong: '#474A42',
  text: '#F4F5F1',
  muted: '#A4A79E',
  lime: '#B4F100',
  limeHover: '#C8FF2E',
  limePress: '#9AD000',
  snp: '#DBA400',
  lapi: '#61E2C9',
  danger: '#FF5C63',
  ink: '#0A0A0A',
};

export const limeA = (a: number) => `rgba(180, 241, 0, ${a})`;
export const snpA = (a: number) => `rgba(219, 164, 0, ${a})`;
export const lapiA = (a: number) => `rgba(97, 226, 201, ${a})`;

export const F = {
  display: "'Anton', 'Archivo', sans-serif",
  brand: "'Syncopate', 'Archivo', sans-serif",
  body: "'Archivo', system-ui, sans-serif",
};

// Los cuatro fragmentos del logo (static/zyra/logo.svg, viewBox 553 x 742).
export const LOGO_VB = {w: 553, h: 742};
export const LOGO_PIEZAS: [number, number][][] = [
  [[306.6, 0], [78.5, 56.5], [12.5, 200.4], [463.6, 125.9]],
  [[0, 251.1], [0, 543.5], [40.1, 575.7], [419.7, 181.8]],
  [[553, 491], [553, 197.7], [513.9, 166.3], [134.3, 560.2]],
  [[247.4, 742], [475.5, 685.5], [541.5, 541.6], [90.4, 616.1]],
];
