"""Historias de TikTok (9:16, máx. 15 s): problema -> solución -> cierre.

1. Calcula los tiempos de cada historia a partir de la duración real de las voces
   (comprime pausas largas y, si no cabe en 15 s, acelera la voz sin cambiar el tono).
2. Escribe src/historias.json (lo lee src/Historia.tsx).
3. Mezcla el audio de cada historia: voz + música original (tramos de la pista del vídeo
   grande) + efectos -> public/audio/historias/<id>.wav (-14 LUFS).
Uso: python3 scripts/historias.py
"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import audio as A  # noqa: E402  (síntesis de efectos y utilidades de la mezcla principal)

SR = A.SR
TL = A.TL
FPS = TL["fps"]
VOZ = os.path.join(ROOT, "public", "audio", "voz")
OUT = os.path.join(ROOT, "public", "audio", "historias")
MAX = 14.9

# Guion: voz del problema, voz de la solución, escena del vídeo grande que muestra la solución
# y el tramo (segundos locales de esa escena) que se reproduce. `marcas`: frase del problema
# (segundos dentro del audio original) en la que cambia el titular.
HISTORIAS = [
    dict(id="1-quien-viene", problema="P1", solucion="04.wav", escena="convocatoria", tramo=[0.3, 7.3], marcas=[0, 2.0]),
    dict(id="2-plantilla", problema="P2", solucion="03.wav", escena="equipo", tramo=[0.2, 7.3], marcas=[0, 1.69, 3.2]),
    dict(id="3-parejas", problema="P3", solucion="05.wav", escena="parejas", tramo=[0.8, 7.6], marcas=[0, 1.55]),
    dict(id="4-resultados", problema="P4", solucion="S4.wav", escena="resultados", tramo=[0.2, 3.9], marcas=[0, 1.78]),
    dict(id="5-estadisticas", problema="P5", solucion="S5.wav", escena="estadisticas", tramo=[0.3, 8.4], marcas=[0, 1.58]),
]
CIERRE_T0 = 0.55          # el cierre empieza con los rayos ya en marcha
CIERRE_VOZ = 1.0 - CIERRE_T0  # la frase 08 entra con el golpe de la Z


def leer(nombre):
    sr, x = wavfile.read(os.path.join(VOZ, nombre))
    assert sr == SR, nombre
    x = x.astype(np.float64) / 32768.0
    return x if x.ndim == 2 else np.stack([x, x], 1)


def pausas(x, minimo=0.25, deja=0.2):
    """Acorta los silencios internos de más de `minimo` s a `deja` s. Devuelve audio y mapa de tiempos."""
    m = np.abs(x).max(1)
    w = int(0.01 * SR)
    e = np.sqrt(np.convolve(m ** 2, np.ones(w) / w, "same"))
    sil = e < e.max() * 10 ** (-36 / 20)
    cortes, s = [], None
    for i, v in enumerate(sil):
        if v and s is None:
            s = i
        if not v and s is not None:
            if i - s > minimo * SR:
                cortes.append((s, i))
            s = None
    partes, mapa, prev, quitado = [], [], 0, 0
    for a, b in cortes:
        quita = (b - a) - int(deja * SR)
        partes.append(x[prev:a + int(deja * SR / 2)])
        mapa.append((b / SR, quita / SR))
        prev = b - int(deja * SR / 2)
    partes.append(x[prev:])
    def remap(t):
        return t - sum(q for tb, q in mapa if t >= tb)
    return np.concatenate(partes), remap


def tempo(x, k):
    if abs(k - 1) < 1e-3:
        return x
    tmp_in, tmp_out = os.path.join(OUT, "_in.wav"), os.path.join(OUT, "_out.wav")
    wavfile.write(tmp_in, SR, (x * 32767).astype(np.int16))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp_in, "-af", f"atempo={k:.4f}", tmp_out], check=True)
    y = leer(os.path.relpath(tmp_out, VOZ))
    os.remove(tmp_in); os.remove(tmp_out)
    return y


def plan(h):
    p, remap = pausas(leer(h["problema"] + ".wav"))
    s, _ = pausas(leer(h["solucion"]), 0.3, 0.25)
    c = leer("08.wav")
    g = dict(ini=0.2, c1=0.1, sv=0.25, c2=0.2, cola=0.5)
    voces = len(p) / SR + len(s) / SR + len(c) / SR
    fijo = g["ini"] + g["c1"] + g["sv"] + g["c2"] + CIERRE_VOZ + g["cola"]
    k = max(1.0, voces / (MAX - fijo))
    p, s, c = tempo(p, k), tempo(s, k), tempo(c, k)
    tp = g["ini"]
    corte1 = tp + len(p) / SR + g["c1"]
    ts = corte1 + g["sv"]
    corte2 = ts + len(s) / SR + g["c2"]
    tc = corte2 + CIERRE_VOZ
    fin = tc + len(c) / SR + g["cola"]
    f = lambda t: int(round(t * FPS))
    return dict(k=k, p=p, s=s, c=c, tp=tp, ts=ts, tc=tc,
                corte1=f(corte1), corte2=f(corte2), fin=f(fin),
                marcas=[round(tp + remap(m) / k, 3) for m in h["marcas"]])


def efectos(h, pl, n):
    fx = np.zeros((n, 2))
    cache = {}
    def pon(nombre, t, g=1.0, pan=0.0):
        if nombre not in cache:
            cache[nombre] = A.sfx(nombre)
        A.add(fx, cache[nombre], t, g, pan)
    c1, c2 = pl["corte1"] / FPS, pl["corte2"] / FPS
    # problema: efectos propios
    if h["problema"] == "P1":
        for i in range(16):
            pon("mensaje", 0.25 + 3.3 * (i / 16) ** 0.7, 0.5, np.sin(i * 2.1) * 0.6)
    elif h["problema"] == "P2":
        for m in pl["marcas"]:
            pon("trazo", m + 0.05, 0.6)
    elif h["problema"] == "P3":
        for i in range(6):
            pon("pop", 0.9 + i * 0.12, 0.6, (i - 3) * 0.15)
        pon("ping_no", pl["marcas"][1] + 0.3, 0.7)
    elif h["problema"] == "P4":
        for i in range(5):
            pon("mensaje", 0.6 + i * 0.45, 0.5, np.sin(i * 1.7) * 0.5)
        pon("ping_no", pl["marcas"][1] + 0.2, 0.6)
    elif h["problema"] == "P5":
        for m in pl["marcas"]:
            pon("trazo", m + 0.05, 0.5)
        pon("ping_no", pl["marcas"][1] + 0.3, 0.5)
    # paso a la solución
    pon("whoosh", c1 - 0.25, 0.9)
    pon("brillo", c1 + 0.05, 0.5)
    # efectos del vídeo grande dentro del tramo de la solución, al ritmo del tramo
    e = TL["escenas"][h["escena"]]
    a, b = h["tramo"]
    vel = (b - a) / (c2 - c1)
    for cue in TL["sfx"]:
        loc = cue["t"] - e["desde"]
        if a <= loc < b and cue["s"] not in ("whoosh_largo",):
            pon(cue["s"], c1 + (loc - a) / vel, cue.get("g", 1.0) * 0.8, cue.get("p", 0.0))
    # cierre (mismos efectos que el vídeo grande, desplazados)
    for cue in TL["sfx"]:
        loc = cue["t"] - TL["escenas"]["cierre"]["desde"]
        if CIERRE_T0 <= loc < 7:
            pon(cue["s"], c2 + loc - CIERRE_T0, cue.get("g", 1.0), cue.get("p", 0.0))
    return A.reverb(fx, 1.2, 0.15, 8000)


def musica(pl, n):
    sr, m = wavfile.read(os.path.join(ROOT, "public", "audio", "musica", "zyra-promo-120bpm.wav"))
    m = m.astype(np.float64) / 32768.0
    out = np.zeros((n, 2))
    c1, c2 = pl["corte1"] / FPS, pl["corte2"] / FPS
    musica_ = TL["musica"]
    tramos = [
        (0.0, c1, musica_["silencio"] - 0.2 - c1),   # tensión de la intro, antes del silencio
        (c1, c2, musica_["drop"]),                    # el drop entra con la solución
        (c2, n / SR, TL["escenas"]["cierre"]["desde"] + CIERRE_T0),  # cierre y acorde final
    ]
    xf = int(0.06 * SR)
    for t0, t1, src in tramos:
        i0, i1 = int(t0 * SR), int(t1 * SR)
        s0 = int(max(0.0, src) * SR)
        seg = m[s0:s0 + (i1 - i0) + xf].copy()
        r = np.linspace(0, 1, xf)[:, None]
        if t0 > 0:
            seg[:xf] *= r
        seg[-xf:] *= r[::-1]
        out[i0:i0 + len(seg)] += seg[: n - i0]
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    datos = []
    for h in HISTORIAS:
        pl = plan(h)
        n = int(pl["fin"] / FPS * SR)
        vo = np.zeros((n, 2)); env = np.zeros(n)
        for x, t in ((pl["p"], pl["tp"]), (pl["s"], pl["ts"]), (pl["c"], pl["tc"])):
            i = int(t * SR); x = x[: n - i]
            vo[i:i + len(x)] += x; env[i:i + len(x)] = 1
        k = int(0.4 * SR)
        duck = np.clip(np.convolve(env, np.ones(k) / k, "same") * 1.5, 0, 1)
        mus, fx = musica(pl, n), efectos(h, pl, n)
        vr = A.rms_db(vo[np.abs(vo).sum(1) > 1e-3])
        mus *= 10 ** ((vr - 9 - A.rms_db(mus)) / 20)
        fx *= 10 ** ((vr - 12 - A.rms_db(fx[np.abs(fx).sum(1) > 1e-4])) / 20)
        vo = A.hp(vo.T, 80).T
        mix = vo + mus * (1 - 0.6 * duck)[:, None] + fx * (1 - 0.3 * duck)[:, None]
        cola = int(0.3 * SR)
        mix[-cola:] *= np.linspace(1, 0, cola)[:, None]
        tmp = os.path.join(OUT, "_pre.wav")
        wavfile.write(tmp, SR, (mix / np.abs(mix).max() * 0.8 * 32767).astype(np.int16))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1:LRA=9",
                        "-ar", str(SR), os.path.join(OUT, h["id"] + ".wav")], check=True)
        os.remove(tmp)
        e = TL["escenas"][h["escena"]]
        datos.append(dict(id=h["id"], problema=h["problema"], escena=h["escena"], tramo=h["tramo"],
                          corte1=pl["corte1"], corte2=pl["corte2"], fin=pl["fin"], marcas=pl["marcas"],
                          cierreT0=CIERRE_T0, velocidadVoz=round(pl["k"], 3)))
        print(f'{h["id"]}: {pl["fin"] / FPS:.2f} s  corte1 {pl["corte1"] / FPS:.2f}  corte2 {pl["corte2"] / FPS:.2f}  voz x{pl["k"]:.3f}  marcas {pl["marcas"]}')
    json.dump({"nota": "Generado por scripts/historias.py. Fotogramas a 60 fps.", "historias": datos},
              open(os.path.join(ROOT, "src", "historias.json"), "w"), ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
