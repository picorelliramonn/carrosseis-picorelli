#!/usr/bin/env python3
"""Mixa a fala original (voz isolada) com a trilha 120 BPM do story, sem re-renderizar o vídeo.
Cada trecho de voz entra no mesmo instante do seu vídeo (sincronia labial); a trilha abaixa enquanto ela fala.
Saída: -14 LUFS, true peak ≤ -1 dBTP, AAC LC 48 kHz (preset iOS). Uso: python3 mix.py (após render.py --final)."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
PASTA = Path(__file__).resolve().parent
BASE = PASTA.parents[1] / "prova-dos-guerreiros" / "_base"
sys.path.insert(0, str(BASE))
import render, trilha  # noqa: E402
SR = 48000
ep = json.loads((PASTA / "episodio.json").read_text(encoding="utf-8"))
d, voz = ep["duracao"], ep["voz"]
n = int(round(d * SR))

def pcm(arq, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", str(arq)] + (["-af", af] if af else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()

# Voz: limpeza leve (highpass, compressão) e trechos posicionados com micro-fades
v_all = pcm(PASTA / voz["arquivo"], "highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,lowpass=f=12000")
V = np.zeros((n, 2), np.float32); mask = np.zeros(n)
for tr in voz["trechos"]:
    a, b, i = int(tr["de"] * SR), int(tr["ate"] * SR), int(tr["em"] * SR)
    seg = v_all[a:b].copy(); fd = int(0.03 * SR)
    seg[:fd] *= np.linspace(0, 1, fd)[:, None]; seg[-fd:] *= np.linspace(1, 0, fd)[:, None]
    m = min(len(seg), n - i); V[i:i + m] += seg[:m]; mask[i:i + m] = 1
# Envelope de ducking suave (ataque/soltura ~80 ms)
k = int(0.08 * SR); env = np.convolve(mask, np.ones(k) / k, "same")
duck = 10 ** (-voz.get("trilha_abaixo_db", 13) * env / 20)

def rms_db(x, sel):
    return 10 * np.log10(np.mean(x[sel] ** 2) + 1e-12)

for modo, sufixo in (("completa", ""), ("impactos", "-so-impactos")):
    T = trilha.gerar(d, ep["cortes"], ep.get("alertas", []), modo=modo, base_dir=BASE, extras=ep.get("impactos_extra", []))
    T = T[:n] if len(T) >= n else np.pad(T, ((0, n - len(T)), (0, 0)))
    # Níveis: voz ~6 dB acima da trilha cheia
    fala = mask > 0
    gT = 10 ** ((rms_db(V, fala) - 6 - rms_db(T, ~fala)) / 20) if modo == "completa" else 10 ** ((rms_db(V, fala) - 4 - rms_db(T, ~fala)) / 20)
    mix = V + T * gT * duck[:, None]
    mix = (mix / max(np.abs(mix).max(), 1e-9) * 0.5).astype(np.float32)
    tmp = PASTA / ".tmp"; tmp.mkdir(exist_ok=True)
    bruto, wav = tmp / f"mix-{modo}.wav", tmp / f"final-{modo}.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(bruto)], input=mix.tobytes(), check=True)
    saida = PASTA / f"{ep['nome']}{sufixo}.mp4"
    video = tmp / "video.mp4"
    if not video.exists():
        render.run(["ffmpeg", "-v", "error", "-y", "-i", str(PASTA / f"{ep['nome']}.mp4"), "-map", "0:v:0", "-c:v", "copy", str(video)])
    lim = 0.80
    for _ in range(6):
        filt = render.LIMITADOR.replace("limit=0.70", f"limit={lim:.3f}")
        g = render.LUFS - render.lufs(bruto)[0]
        for _ in range(5):
            e = render.LUFS - render.lufs(bruto, f"volume={g:.2f}dB,{filt}")[0]
            if abs(e) <= 0.15: break
            g += e
        render.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={g:.2f}dB,{filt}", "-c:a", "pcm_s24le", str(wav)])
        render.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                    *render.AUDIO_IOS, "-t", str(d), "-movflags", "+faststart", str(saida)])
        if render.lufs(saida)[1] <= -1.0: break
        lim *= 0.9
    render.validar_audio(saida)
for p in (PASTA / ".tmp").iterdir(): p.unlink()
(PASTA / ".tmp").rmdir()
