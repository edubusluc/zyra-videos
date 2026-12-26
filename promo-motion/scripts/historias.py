"""Audio de las historias de TikTok: une tramos de public/audio/mezcla.wav (src/historias.json),
con microfundidos en cada corte, fundido final y normalización a -14 LUFS.
Uso: python3 scripts/historias.py  ->  public/audio/historias/<id>.wav"""
import json, os, subprocess
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = json.load(open(os.path.join(ROOT, "src", "timeline.json")))["fps"]
HS = json.load(open(os.path.join(ROOT, "src", "historias.json")))["historias"]
sr, mez = wavfile.read(os.path.join(ROOT, "public", "audio", "mezcla.wav"))
mez = mez.astype(np.float32) / (32768.0 if mez.dtype == np.int16 else 1.0)
OUT = os.path.join(ROOT, "public", "audio", "historias")
os.makedirs(OUT, exist_ok=True)

def fade(x, a, b):
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x

for h in HS:
    partes = []
    for i, (d, hasta) in enumerate(h["tramos"]):
        # misma duración en fotogramas que el vídeo
        n = round((hasta - d) * FPS) * sr // FPS
        a = round(d * FPS) * sr // FPS
        x = mez[a:a + n].copy()
        x = fade(x, int(0.012 * sr) if i else int(0.03 * sr), int(0.012 * sr))
        partes.append(x)
    y = np.concatenate(partes)
    y = fade(y, 0, int(0.35 * sr))
    tmp = os.path.join(OUT, "_tmp.wav")
    wavfile.write(tmp, sr, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    dst = os.path.join(OUT, h["id"] + ".wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af",
                    "loudnorm=I=-14:TP=-1.0:LRA=11", "-ar", str(sr), dst], check=True)
    os.remove(tmp)
    print(h["id"], f"{len(y) / sr:.2f} s")
