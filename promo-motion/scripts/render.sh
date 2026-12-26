#!/usr/bin/env bash
# Render final en paralelo SIN errores de composición 3D.
# Con --concurrency>1 dentro de un mismo Chrome, algunas capas 3D (pistas, tarjetas) salen sin pintar
# en fotogramas sueltos. Por eso se lanzan N procesos independientes con concurrency=1 cada uno,
# se unen los tramos sin recomprimir y se añade la mezcla de audio.
# Uso: scripts/render.sh [composición] [salida] [procesos]
#   CHROME=/ruta/a/chromium scripts/render.sh ZyraPromo out/zyra-promo-16x9.mp4 4
#   FRAMES y AUDIO (variables de entorno) cambian la duración y la pista de audio (historias.sh).
set -euo pipefail
cd "$(dirname "$0")/.."
COMP=${1:-ZyraPromo}
OUT=${2:-out/zyra-promo-16x9.mp4}
P=${3:-4}
BROWSER=()
if [ -n "${CHROME:-}" ]; then BROWSER=(--browser-executable="$CHROME" --chrome-mode=chrome-for-testing); fi
TMP=$(mktemp -d)
npx remotion bundle src/index.ts --out-dir="$TMP/bundle" >/dev/null
FRAMES=${FRAMES:-$(node -e "const t=require('./src/timeline.json');console.log(t.duracion*t.fps)")}
AUDIO=${AUDIO:-public/audio/mezcla.wav}
CH=$(( (FRAMES + P - 1) / P ))
for i in $(seq 0 $((P-1))); do
  a=$((i*CH)); b=$(( (i+1)*CH - 1 )); [ $b -ge $FRAMES ] && b=$((FRAMES-1))
  npx remotion render "$TMP/bundle" "$COMP" "$TMP/parte$i.mp4" --frames=$a-$b --codec=h264 --crf=17 \
    --pixel-format=yuv420p --muted --concurrency=1 "${BROWSER[@]}" > "$TMP/parte$i.log" 2>&1 &
done
wait
for i in $(seq 0 $((P-1))); do echo "file '$TMP/parte$i.mp4'"; done > "$TMP/lista.txt"
mkdir -p "$(dirname "$OUT")"
ffmpeg -v error -y -f concat -safe 0 -i "$TMP/lista.txt" -i "$AUDIO" \
  -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart -shortest "$OUT"
rm -rf "$TMP"
echo "OK -> $OUT"
