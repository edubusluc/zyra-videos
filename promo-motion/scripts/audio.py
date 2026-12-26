#!/usr/bin/env python3
"""Banda sonora completa del vídeo promocional de ZYRA.

Genera, sin recursos de terceros:
  1. Música original a 120 BPM sintetizada por código (licencia propia).
  2. Efectos de sonido sintetizados (bote, whooshes, pops, pings, impactos...).
  3. Mezcla final: música con ducking bajo la voz + efectos + locución,
     normalizada a -14 LUFS / -1 dBTP -> public/audio/mezcla.wav

Los tiempos salen de src/timeline.json (los mismos que usa el vídeo).
Uso:  python3 scripts/audio.py          (requiere numpy, scipy y ffmpeg)
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve

SR = 48000
BPM = 120
BEAT = 60 / BPM
BAR = BEAT * 4
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
DUR = TL["duracion"]
N = int(DUR * SR)
rng = np.random.default_rng(7)


# ---------------------------------------------------------------- utilidades
def t_arr(d):
    return np.arange(int(d * SR)) / SR


def lp(x, f, order=2):
    return sosfilt(butter(order, min(f, SR / 2 - 100), "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], "band", fs=SR, output="sos"), x)


def env_adsr(n, a=0.005, d=0.1, s=0.0, r=0.05, hold=None):
    a_n, d_n, r_n = int(a * SR), int(d * SR), int(r * SR)
    hold = n - a_n - d_n - r_n if hold is None else int(hold * SR)
    hold = max(hold, 0)
    e = np.concatenate([
        np.linspace(0, 1, max(a_n, 1)),
        np.linspace(1, s, max(d_n, 1)),
        np.full(hold, s),
        np.linspace(s, 0, max(r_n, 1)),
    ])
    if len(e) < n:
        e = np.pad(e, (0, n - len(e)))
    return e[:n]


def saw(freq, d, detune=0.0):
    t = t_arr(d)
    f = freq * (1 + detune)
    return 2 * ((t * f + rng.random()) % 1) - 1


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def add(buf, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    x = x[: len(buf) - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l * 1.414
    buf[i:i + len(x), 1] += x * gain * r * 1.414


def reverb(stereo, seconds=2.2, mix=0.25, tone=6000):
    n = int(seconds * SR)
    out = stereo.copy()
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
        ir = lp(ir, tone)
        ir /= np.sqrt(np.sum(ir ** 2))
        wet = fftconvolve(stereo[:, ch], ir)[: len(stereo)]
        out[:, ch] = stereo[:, ch] * (1 - mix) + wet * mix
    return out


def bars(t0, t1):
    """Tiempos de cada tiempo (beat) entre t0 y t1."""
    k0 = int(np.ceil(t0 / BEAT - 1e-6))
    k1 = int(np.floor(t1 / BEAT - 1e-6))
    return [k * BEAT for k in range(k0, k1 + 1)]


# ---------------------------------------------------------------- instrumentos
def kick(gain=1.0):
    d = 0.42
    t = t_arr(d)
    f = 45 + 110 * np.exp(-t * 32)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 180) * 0.25
    return np.tanh((x + click) * 1.6) * gain


def clap():
    d = 0.35
    t = t_arr(d)
    n = bp(rng.standard_normal(len(t)), 900, 5000)
    e = np.zeros(len(t))
    for k, off in enumerate([0, 0.011, 0.022]):
        i = int(off * SR)
        e[i:] += np.exp(-(t[: len(t) - i]) * (90 if k < 2 else 16))
    return n * e * 0.5


def hat(open_=False):
    d = 0.22 if open_ else 0.06
    t = t_arr(d)
    n = hp(rng.standard_normal(len(t)), 7500, 4)
    return n * np.exp(-t * (14 if open_ else 70)) * 0.35


def bass_note(m, d):
    x = saw(midi(m), d) * 0.6 + np.sin(2 * np.pi * midi(m - 12) * t_arr(d)) * 0.8
    x = lp(x, 420)
    return np.tanh(x * 1.4) * env_adsr(len(x), 0.004, 0.18, 0.55, 0.06)


def pad_chord(ms, d, bright=1800):
    x = np.zeros(int(d * SR))
    for m in ms:
        for det in (-0.006, 0.0, 0.007):
            x += saw(midi(m), d, det)
    x = lp(x / (len(ms) * 3), bright, 2)
    return x * env_adsr(len(x), 0.6, 0.2, 0.85, 0.8)


def pluck(m, d=0.35, bright=3500):
    t = t_arr(d)
    x = saw(midi(m), d) + saw(midi(m), d, 0.004)
    x = lp(x, bright, 2) * np.exp(-t * 9)
    return x * 0.35


def riser(d, f0=300, f1=6000):
    t = t_arr(d)
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    seg = int(0.02 * SR)
    for i in range(0, len(t), seg):
        fc = f0 * (f1 / f0) ** (i / len(t))
        out[i:i + seg] = bp(n[i:i + seg + 2000], fc * 0.7, min(fc * 1.4, SR / 2 - 200))[: len(out[i:i + seg])]
    tone = np.sin(2 * np.pi * np.cumsum(110 * (8 ** (t / d))) / SR) * 0.15
    return (out * 0.6 + tone) * (t / d) ** 2


# ---------------------------------------------------------------- música
def musica():
    m = np.zeros((N, 2))
    # Progresión La menor: Am - F - C - G (un compás por acorde)
    prog = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]
    bass_roots = [45, 41, 48, 43]
    sec = TL["musica"]
    t_drop, t_build, t_stats, t_final, t_end_hit = (
        sec["drop"], sec["build"], sec["stats"], sec["cierre"], sec["acorde_final"])
    t_freeze = sec["silencio"]

    # 1) Intro de tensión: pad oscuro + pulso grave + ticks que aceleran
    pad = pad_chord([45, 52, 57, 60], t_freeze, 700)
    add(m, pad, 0, 0.55)
    for b in bars(0.5, t_freeze - 0.1):
        k = kick(0.55)
        add(m, lp(k, 300), b, 0.9)
    for b in bars(3.0, t_freeze - 0.3):
        add(m, hat(), b + BEAT / 2, 0.6, 0.3)
    for b in np.arange(5.5, t_freeze - 0.2, BEAT / 4):
        add(m, hat(), b, 0.35, -0.3)
    add(m, riser(t_freeze - 5.6), 5.6, 0.45)

    # 2) Drop y groove principal
    def groove(t0, t1, energy):
        for i, b in enumerate(bars(t0, t1 - 0.01)):
            add(m, kick(), b, 0.95)
            beat_in_bar = int(round(b / BEAT)) % 4
            if beat_in_bar in (1, 3):
                add(m, clap(), b, 0.55 * energy, 0.1)
            add(m, hat(beat_in_bar == 3 and energy > 1.1), b + BEAT / 2, 0.55, 0.25)
            if energy > 1.15:
                add(m, hat(), b + BEAT / 4, 0.22, -0.35)
                add(m, hat(), b + 3 * BEAT / 4, 0.22, -0.35)
        # bajo en corcheas y acordes por compás
        t = t0
        while t < t1 - 0.01:
            ci = int(round(t / BAR)) % 4
            d = min(BAR, t1 - t)
            add(m, pad_chord(prog[ci], d + 0.6, 1400 + 600 * energy), t, 0.32)
            for k in range(8):
                tt = t + k * BEAT / 2
                if tt >= t1 - 0.01:
                    break
                note = bass_roots[ci] + (12 if k in (3, 7) else 0)
                add(m, bass_note(note, BEAT / 2 * 0.9), tt, 0.5)
            if energy > 1.05:
                arp = [prog[ci][j % 4] + 12 * (j // 4) for j in (0, 1, 2, 3, 4, 2, 3, 1)]
                for k, note in enumerate(arp * 2):
                    tt = t + k * BEAT / 4
                    if tt >= t1 - 0.01:
                        break
                    add(m, pluck(note + 12, 0.3, 2500 + 1500 * energy), tt, 0.22 * energy, 0.35 if k % 2 else -0.35)
            t += BAR

    groove(t_drop, t_build, 1.0)
    groove(t_build, t_stats, 1.1)
    groove(t_stats, t_final - 2.0, 1.2)
    add(m, riser(2.0, 400, 9000), t_final - 2.0, 0.4)
    for b in bars(t_final - 2.0, t_final - 0.1):
        add(m, kick(0.8), b, 0.8)
    # 3) Cierre: impacto + dos compases sobrios + acorde final con cola
    groove(t_final, t_end_hit, 0.9)
    final = pad_chord([45, 52, 57, 60, 64, 69], DUR - t_end_hit, 2400)
    final *= np.linspace(1, 0, len(final)) ** 1.5
    add(m, final, t_end_hit, 0.7)
    add(m, kick(1.0), t_end_hit, 1.0)
    for k, note in enumerate([69, 72, 76, 81]):
        add(m, pluck(note + 12, 1.2, 5000), t_end_hit + k * 0.09, 0.25, -0.4 + k * 0.27)
    m = reverb(m, 2.4, 0.18)
    m[int(t_freeze * SR):int(t_drop * SR)] *= np.linspace(1, 0, int(t_drop * SR) - int(t_freeze * SR))[:, None] ** 4
    return m


# ---------------------------------------------------------------- efectos
def sfx(name):
    if name == "bote":
        t = t_arr(0.35)
        f = 120 + 160 * np.exp(-t * 60)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22)
        x += hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 120) * 0.5
        return x * 0.9
    if name in ("whoosh", "whoosh_largo", "whoosh_inverso"):
        d = {"whoosh": 0.55, "whoosh_largo": 1.4, "whoosh_inverso": 1.0}[name]
        t = t_arr(d)
        n = rng.standard_normal(len(t))
        out = np.zeros(len(t))
        seg = int(0.01 * SR)
        for i in range(0, len(t), seg):
            p = i / len(t)
            fc = 300 + 3500 * np.sin(np.pi * p) ** 2
            out[i:i + seg] = bp(n[i:i + seg + 1500], fc * 0.6, fc * 1.6)[: len(out[i:i + seg])]
        e = np.sin(np.pi * t / d) ** 2
        x = out * e
        if name == "whoosh_inverso":
            x = x * (t / d) ** 1.5
        return x * 1.4
    if name == "pop":
        t = t_arr(0.12)
        f = 900 * np.exp(-t * 18) + 300
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * 0.5
    if name == "tick":
        t = t_arr(0.04)
        return np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 160) * 0.35
    if name == "ping_si":
        t = t_arr(0.5)
        x = np.sin(2 * np.pi * 1318.5 * t) + 0.35 * np.sin(2 * np.pi * 2637 * t)
        return x * np.exp(-t * 9) * 0.3
    if name == "ping_no":
        t = t_arr(0.25)
        return lp(np.sin(2 * np.pi * 392 * t), 900) * np.exp(-t * 18) * 0.3
    if name == "clic":
        t = t_arr(0.08)
        return (hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 200) * 0.6
                + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 50) * 0.6)
    if name == "notificacion":
        out = np.zeros(int(0.9 * SR))
        for k, (f, at) in enumerate([(1046.5, 0.0), (1568, 0.12)]):
            t = t_arr(0.7)
            x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 7)
            i = int(at * SR)
            out[i:i + len(x)] += x[: len(out) - i] * 0.3
        return out
    if name == "impacto":
        t = t_arr(1.6)
        f = 38 + 90 * np.exp(-t * 18)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
        x += lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 12) * 0.35
        return np.tanh(x * 1.5) * 0.9
    if name == "impacto_corto":
        t = t_arr(0.4)
        f = 60 + 140 * np.exp(-t * 40)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
        x += bp(rng.standard_normal(len(t)), 1500, 6000) * np.exp(-t * 60) * 0.3
        return x * 0.6
    if name == "brillo":
        out = np.zeros(int(1.4 * SR))
        for k, m in enumerate([88, 93, 96, 100, 105]):
            t = t_arr(0.9)
            x = np.sin(2 * np.pi * midi(m) * t) * np.exp(-t * 5) * 0.12
            i = int(k * 0.05 * SR)
            out[i:i + len(x)] += x
        return out
    if name == "trazo":
        t = t_arr(1.8)
        x = bp(rng.standard_normal(len(t)), 2500, 9000) * 0.25
        x += np.sin(2 * np.pi * (220 + 60 * t) * t) * 0.05
        return x * np.sin(np.pi * t / 1.8) ** 2
    if name == "ticks_contador":
        out = np.zeros(int(1.3 * SR))
        for k in range(14):
            x = sfx("tick")
            i = int(k * 0.085 * SR)
            out[i:i + len(x)] += x * (0.6 + 0.4 * k / 14)
        return out
    if name == "nota":
        return pluck(84, 0.3, 6000) * 1.4
    if name == "golpe_pelota":
        t = t_arr(0.2)
        x = np.sin(2 * np.pi * 240 * t) * np.exp(-t * 45) + hp(rng.standard_normal(len(t)), 2200) * np.exp(-t * 90) * 0.6
        return x * 0.6
    if name == "mensaje":
        t = t_arr(0.15)
        f = 700 + 500 * (t < 0.05)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 25) * 0.25
    raise ValueError(name)


def efectos():
    fx = np.zeros((N, 2))
    cache = {}
    for cue in TL["sfx"]:
        name = cue["s"]
        if name not in cache:
            cache[name] = sfx(name)
        add(fx, cache[name], cue["t"], cue.get("g", 1.0), cue.get("p", 0.0))
    return reverb(fx, 1.2, 0.15, 8000)


def voz():
    v = np.zeros((N, 2))
    env = np.zeros(N)
    for item in TL["voz"]:
        sr, x = wavfile.read(os.path.join(ROOT, "public", "audio", "voz", item["archivo"]))
        assert sr == SR, item
        x = x.astype(np.float64) / 32768.0
        if x.ndim == 1:
            x = np.stack([x, x], 1)
        i = int(item["t"] * SR)
        x = x[: N - i]
        v[i:i + len(x)] += x
        env[i:i + len(x)] = 1
    # envolvente de ducking suavizada (ataque 120 ms, caída 400 ms)
    k = int(0.4 * SR)
    sm = np.convolve(env, np.ones(k) / k, mode="same")
    return v, np.clip(sm * 1.5, 0, 1)


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def main():
    os.makedirs(os.path.join(ROOT, "public", "audio", "musica"), exist_ok=True)
    mus = musica()
    fx = efectos()
    vo, duck = voz()
    # niveles relativos: voz como referencia
    vo_rms = rms_db(vo[np.abs(vo).sum(1) > 1e-3])
    mus *= 10 ** ((vo_rms - 9 - rms_db(mus)) / 20)
    fx *= 10 ** ((vo_rms - 12 - rms_db(fx[np.abs(fx).sum(1) > 1e-4])) / 20)
    mus_ducked = mus * (1 - 0.6 * duck)[:, None]  # ~ -8 dB bajo la voz
    vo = hp(vo.T, 80).T
    mix = vo + mus_ducked + fx * (1 - 0.3 * duck)[:, None]
    fade = int(0.02 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)[:, None]
    tmp = os.path.join(ROOT, "public", "audio", "_premezcla.wav")
    wavfile.write(tmp, SR, (mix / max(1e-9, np.abs(mix).max()) * 0.8 * 32767).astype(np.int16))
    wavfile.write(os.path.join(ROOT, "public", "audio", "musica", "zyra-promo-120bpm.wav"), SR,
                  (mus / np.abs(mus).max() * 0.9 * 32767).astype(np.int16))
    out = os.path.join(ROOT, "public", "audio", "mezcla.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp,
                    "-af", "loudnorm=I=-14:TP=-1:LRA=9", "-ar", str(SR), out], check=True)
    os.remove(tmp)
    print("OK ->", out)


if __name__ == "__main__":
    sys.exit(main())
