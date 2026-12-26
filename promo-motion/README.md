# ZYRA · Vídeo promocional motion graphics

Proyecto audiovisual independiente: no importa nada de `../src`, ni de la web, ni de la app iOS de ZYRA.
Solo usa sus recursos de marca (fuentes, logo e insignia del App Store, copiados en `public/`).

- 1920 × 1080, 60 fps, 56 s, MP4 H.264 (CRF 16) + AAC 320 kbps.
- Motor: [Remotion](https://www.remotion.dev) (React). Las escenas en 3D usan transformaciones CSS 3D,
  así que el render no necesita GPU.
- Concepto: «La pista es el sistema». Las líneas de una pista de pádel conectan todas las escenas y
  terminan formando la Z del logo.

## Estructura

```
promo-motion/
├── src/
│   ├── timeline.json        # ÚNICA fuente de tiempos: escenas, voz, música y efectos
│   ├── Promo.tsx            # composición principal (escenas + firma + acabado + audio)
│   ├── Root.tsx, index.ts   # registro de la composición
│   ├── theme.ts             # colores, fuentes y geometría del logo (de static/style.css de Zyra)
│   ├── anim.ts              # easing, muelles y fotogramas clave deterministas
│   ├── datos.ts             # datos de demostración (JUGADOR 1…; sin nombres reales)
│   ├── components/          # Fondo, Pista, Logo, Texto, Jugador, Club (5 pistas), IPhone
│   └── scenes/              # Sabado, Marca, Equipo, Convocatoria, Parejas, Resultados, Estadisticas, Cierre
├── public/
│   ├── fonts/               # Anton, Archivo, Syncopate (las de la web)
│   ├── brand/               # logo.svg y badge-es.svg (App Store)
│   └── audio/
│       ├── voz/01-08.wav    # locución de Edu (ElevenLabs), recortada sin silencios
│       ├── musica/          # pista original generada (zyra-promo-120bpm.wav)
│       └── mezcla.wav       # mezcla final que usa el vídeo
├── scripts/audio.py         # genera música, efectos y mezcla
└── out/                     # renders (no se suben al repo)
```

## Escenas

| Escena | Tiempo | Qué muestra |
|---|---|---|
| El sábado | 0,0–8,5 s | Bote de pelota, la pista se dibuja en 3D, el caos del grupo de mensajes |
| Marca | 8,5–13,0 s | Cuatro líneas de la pista se pliegan en la Z; ZYRA |
| Tu equipo | 13,0–20,5 s | Plantilla por posición, puntos SNP, capitán y gestores, quién no sigue |
| Convocatoria | 20,5–28,0 s | Disponibilidad Sí / No / Aún no sé, 10 convocados, cerrar convocatoria |
| Parejas | 28,0–36,0 s | 5 pistas (3-3-2-2-2 puntos), alineación sugerida por suma SNP, aviso push en iPhone |
| Resultados | 36,0–40,0 s | Sets de cada partido, puntos al marcador 7–5, acta cerrada |
| Estadísticas | 40,0–49,0 s | Evolución SNP, balance y últimos 5, mejores parejas y % por nº de partido, sets decisivos |
| Cierre | 49,0–56,0 s | Z, «Tu equipo, bajo control», App Store y zyrapadel.com |

Todas las funciones que aparecen existen en ZYRA (ver `docs/funcionalidades.md` y `api/` del repo Zyra).

## Volver a renderizar

```bash
cd promo-motion
npm install
pip install numpy scipy        # solo para regenerar el audio
python3 scripts/audio.py       # música + efectos + voz -> public/audio/mezcla.wav
npm run render                 # -> out/zyra-promo-16x9.mp4 (render en 4 procesos)
npm run studio                 # previsualizar y editar en el navegador
```

En un entorno sin Chrome propio, añade `--browser-executable=/ruta/a/chromium` al render.

### Cambiar la voz
Sustituye `public/audio/voz/0N.wav` (48 kHz, sin silencios en los extremos), ajusta su `t` en
`src/timeline.json` si cambia la duración y vuelve a ejecutar `python3 scripts/audio.py`.

### Cambiar la música
`scripts/audio.py` compone la pista a 120 BPM con los cambios de sección de `timeline.json → musica`.
Para usar otra pista con licencia, sustituye la llamada a `musica()` por la lectura de ese archivo
(48 kHz) y regenera la mezcla.

## Versión vertical 9:16 (TikTok, Reels)
Composición `ZyraPromoVertical` (1080 × 1920), con los mismos tiempos, audio y componentes.
Las escenas se dibujan en un lienzo virtual de 1920 × 1080 centrado en la pantalla (`src/formato.tsx`);
cada escena recoloca sus elementos con `useVertical()` y respeta la zona segura de TikTok
(arriba 240, abajo 300, lados 72).

```bash
CHROME=/ruta/a/chromium bash scripts/render.sh ZyraPromoVertical out/zyra-promo-9x16.mp4 4
```

## Historias de TikTok (9:16, máx. 15 s)
Cinco historias con el mismo hilo: **problema** (escena nueva en rojo, `src/scenes/Problemas.tsx`) →
**solución** (tramo de una escena del vídeo grande, acelerado o ralentizado para encajar) →
**cierre** («Tu equipo, bajo control», App Store y «Ya disponible en iOS»). Guion:
https://claude.ai/artifact/9GPxr48Z8s9181bFi8EvCp

| Historia | Problema (voz) | Solución (voz · escena) |
|---|---|---|
| 1-quien-viene | P1 · 120 mensajes | 04 · Convocatoria |
| 2-plantilla | P2 · la libreta | 03 · Tu equipo |
| 3-parejas | P3 · todos con el mismo | 05 · Parejas |
| 4-resultados | P4 · ¿cómo quedó? | S4 · Resultados |
| 5-estadisticas | P5 · ¿quién rinde? | S5 · Estadísticas |

`scripts/historias.py` mide las voces (`public/audio/voz/P*.wav`, `S*.wav`), acorta pausas largas,
acelera la voz sin cambiar el tono solo si no cabe en 15 s, escribe los tiempos en `src/historias.json`
y mezcla el audio de cada historia (música original, efectos y voz) en `public/audio/historias/`.
`useT()` lee `RelojCtx` (`src/anim.ts`) para reproducir un tramo de escena desde otro punto y a otra velocidad.

```bash
CHROME=/ruta/a/chromium bash scripts/historias.sh 4   # -> out/historias/<id>.mp4
```
