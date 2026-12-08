#!/usr/bin/env python3
"""Mix final: voz tratada (.work/voz.wav) + impactos graves sutis nas viradas (sub-bass, whoosh leve, pulso de waypoint).
SEM bateria / beat sintético. Normaliza em -14 LUFS com true peak ≤ -1 dBTP e junta ao vídeo (cópia, sem re-encode).

Uso: python3 -I ferramentas/mixar_final.py documentarios/ultima-trilha-2026
Saída: ultima-trilha-2026-doc.mp4
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR, LUFS = 48000, -14.0
AUDIO_IOS = ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k", "-ar", "48000", "-ac", "2"]


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:]); raise SystemExit("Falhou: " + " ".join(map(str, cmd[:6])))
    return r.stderr


def medir(arq, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    e = run(["ffmpeg", "-v", "info", "-i", str(arq), "-vn", "-af", af, "-f", "null", "-"])
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])


def ruido(n, seed):
    # ruído determinístico (LCG), sem Math.random/np.random sem semente
    x = (np.arange(n, dtype=np.uint64) * np.uint64(6364136223846793005) + np.uint64(1442695040888963407 + seed)) >> np.uint64(33)
    return (x.astype(np.float64) / 2 ** 31 - 1.0).astype(np.float32)


def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc; y[i] = acc
    return y


def impacto(tipo, k):
    if tipo == "sub":            # queda grave 58 → 36 Hz, 0,9 s
        n = int(0.9 * SR); t = np.arange(n) / SR
        fr = 36 + 22 * np.exp(-t * 5); fase = 2 * np.pi * np.cumsum(fr) / SR
        return (np.sin(fase) * np.exp(-t * 4.2) * np.minimum(1, t / 0.006)).astype(np.float32)
    if tipo == "whoosh":         # ar filtrado curto que cresce até o corte (0,35 s antes) — leve
        n = int(0.35 * SR); t = np.arange(n) / SR
        env = (t / 0.35) ** 2 * np.exp(-(0.35 - t) * 0)
        return lowpass(ruido(n, k) * env.astype(np.float32), 900) * 0.9
    if tipo == "pulso":          # pulso de waypoint: 70 Hz curto
        n = int(0.35 * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 14) * np.minimum(1, t / 0.004)).astype(np.float32)


def main(pasta):
    pasta = Path(pasta); w = pasta / ".work"
    cues = json.loads((pasta / "cues.json").read_text()); M = cues["marcos"]; dur = cues["duracao"]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(w / "voz.wav"), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    voz = np.frombuffer(raw, np.float32).reshape(-1, 2)
    n = int(dur * SR)
    mix = np.zeros((n, 2), np.float32); mix[:min(n, len(voz))] += voz[:n]
    fx = np.zeros(n, np.float32)
    # viradas grandes: sub + whoosh; waypoints: pulso
    eventos = [("sub", M["mergulho"]), ("whoosh", M["mergulho"]), ("sub", M["bloco2"]), ("whoosh", M["bloco2"]),
               ("sub", M["alfa"]), ("pulso", M["bravo"]), ("sub", M["panoramica"]), ("sub", M["percurso"]), ("pulso", M["corte_pano"]), ("whoosh", M["corte_pano"]), ("sub", M["lockup"]),
               ("pulso", M["duas_categorias"]), ("pulso", M["coqueirinho"]), ("pulso", M["dedo"]), ("pulso", M["mirante"]), ("pulso", M["guerrilha"])]
    ganho = {"sub": 0.30, "whoosh": 0.10, "pulso": 0.16}
    for k, (tipo, t0) in enumerate(eventos):
        s = impacto(tipo, k) * ganho[tipo]
        i0 = int((t0 - (0.35 if tipo == "whoosh" else 0.0)) * SR)
        i1 = min(n, i0 + len(s)); fx[i0:i1] += s[: i1 - i0]
    mix += fx[:, None]
    fade = int(0.25 * SR); mix[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)[:, None]
    bruto = w / "mix-bruto.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(bruto)], input=mix.tobytes(), check=True)

    saida = pasta / (sys.argv[2] if len(sys.argv) > 2 else "ultima-trilha-2026-doc.mp4")
    lim = 0.80
    for _ in range(6):
        filt = lambda g: f"volume={g:.2f}dB,alimiter=limit={lim:.3f}:level=false:attack=1:release=50"
        g = LUFS - medir(bruto)[0]
        for _ in range(5):
            e = LUFS - medir(bruto, filt(g))[0]
            if abs(e) <= 0.15: break
            g += e
        run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", filt(g), "-c:a", "pcm_s24le", str(w / "mix.wav")])
        run(["ffmpeg", "-v", "error", "-y", "-i", str(w / "video.mp4"), "-i", str(w / "mix.wav"), "-map", "0:v:0", "-map", "1:a:0",
             "-c:v", "copy", *AUDIO_IOS, "-t", str(dur), "-movflags", "+faststart", str(saida)])
        i, tp = medir(saida)
        print(f"limitador {lim:.3f}: {i} LUFS · true peak {tp} dBTP")
        if tp <= -1.0 and abs(i - LUFS) <= 0.5: break
        lim *= 0.92
    print("OK:", saida)


if __name__ == "__main__":
    main(sys.argv[1])
