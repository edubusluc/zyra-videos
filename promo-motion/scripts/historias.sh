#!/usr/bin/env bash
# Renderiza todas las historias de TikTok de src/historias.json -> out/historias/<id>.mp4
# Uso: CHROME=/ruta/a/chromium bash scripts/historias.sh [procesos]
set -euo pipefail
cd "$(dirname "$0")/.."
P=${1:-4}
python3 scripts/historias.py
for id in $(node -e "require('./src/historias.json').historias.forEach(h=>console.log(h.id))"); do
  FRAMES=$(node -e "const t=require('./src/timeline.json');const h=require('./src/historias.json').historias.find(x=>x.id==='$id');console.log(h.tramos.reduce((a,[d,e])=>a+Math.round((e-d)*t.fps),0))")
  FRAMES=$FRAMES AUDIO=public/audio/historias/$id.wav bash scripts/render.sh "Historia-$id" "out/historias/$id.mp4" "$P"
done
