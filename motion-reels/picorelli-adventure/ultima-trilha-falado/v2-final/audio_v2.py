#!/usr/bin/env python3
"""v2 · Áudio: tratamento da narração do meio + sound design cinematográfico (sem bateria, sem música).

  python3 audio_v2.py            → audio/narracao-tratada.wav, audio/sfx.wav, audio/previa-voz-efeitos.m4a (-14 LUFS)

Tempos aqui são da NARRAÇÃO (transcricao-narracao-meio.json). No render final eles são deslocados para a linha do tempo.
Determinístico: o ruído dos efeitos vem de um gerador com semente fixa.
"""
import json
import re
import subprocess
from pathlib import Path

import numpy as np
from scipy import signal

P = Path(__file__).resolve().parent
SR = 48000
NARR = P / "midia" / "narracao-meio.m4a"
OUT = P / "audio"


def ler(arq, mono=True):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arq), "-ac", "1" if mono else "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    return x if mono else x.reshape(-1, 2)


def gravar(arq, x):
    x = np.asarray(x, dtype=np.float32)
    ch = 1 if x.ndim == 1 else x.shape[1]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(ch), "-i", "-", "-c:a", "pcm_s24le", str(arq)],
                   input=x.tobytes(), check=True)


def lufs(arq, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = subprocess.run(["ffmpeg", "-v", "info", "-i", str(arq), "-af", af, "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


# ── 1. Voz ──────────────────────────────────────────────────────────────────
def reduzir_ruido(x, inicio_fala=3.40):
    """Gate espectral suave: perfil do ronco tirado das pausas (percentil baixo por faixa), redução máx. ~16 dB,
    ganho suavizado no tempo e na frequência para não 'robotizar' (sem artefato de água)."""
    n, hop = 2048, 512
    f, t, X = signal.stft(x, SR, nperseg=n, noverlap=n - hop, window="hann")
    mag = np.abs(X)
    fala = t >= inicio_fala
    ruido = np.percentile(mag[:, fala], 12, axis=1)[:, None]           # piso de ruído por faixa
    ruido_ini = np.percentile(mag[:, ~fala], 50, axis=1)[:, None]        # trecho inicial (só ronco)
    ref = np.where(fala[None, :], ruido, np.maximum(ruido, ruido_ini))
    grave = (f < 400)[:, None]                                            # o ronco vive abaixo de ~300 Hz
    snr = mag / (ref * np.where(grave, 2.6, 1.8) + 1e-12)
    g = np.clip((snr - 1.0) / 1.5, 0, 1) ** 1.2
    piso = np.where(grave, 10 ** (-26 / 20), 10 ** (-14 / 20))
    g = piso + (1 - piso) * g
    g = signal.convolve2d(g, np.outer(np.hanning(5), np.hanning(7)) / np.outer(np.hanning(5), np.hanning(7)).sum(), mode="same", boundary="symm")
    _, y = signal.istft(X * g, SR, nperseg=n, noverlap=n - hop, window="hann")
    return y[: len(x)]


VOZ_FX = ("highpass=f=85:poles=2,highpass=f=85:poles=2,"                       # pedido: highpass 85 Hz (24 dB/oit.)
          "lowshelf=f=190:g=-7:w=0.7,equalizer=f=320:t=q:w=1.4:g=-1.5,"        # ronco residual fora, voz sem embolar
          "agate=threshold=0.012:ratio=2:range=0.25:attack=5:release=180:knee=4,"  # pausas mais limpas (-12 dB, suave)
          "equalizer=f=2100:t=q:w=3:g=1.5,equalizer=f=3500:t=q:w=1.2:g=2.5,"   # clareza (repõe o vale em ~2,1 kHz)
          "equalizer=f=9000:t=h:w=0.7:g=1.5,"                                   # ar
          "deesser=i=0.25:m=0.5:f=0.5,"
          "acompressor=threshold=-24dB:ratio=2.5:attack=10:release=150:knee=6:makeup=2,"  # compressão suave
          "alimiter=limit=0.89:level=false")


def voz():
    OUT.mkdir(exist_ok=True)
    x = ler(NARR)
    sos = signal.butter(2, 60, "highpass", fs=SR, output="sos")        # pré-filtro só para o perfil de ruído
    y = reduzir_ruido(signal.sosfiltfilt(sos, x))
    y[: int(3.30 * SR)] = 0                                            # antes da 1ª palavra (3,48 s) só havia ronco
    f = int(0.12 * SR); y[int(3.30 * SR):int(3.30 * SR) + f] *= np.linspace(0, 1, f)
    fim = int(38.55 * SR); f2 = int(0.25 * SR)                         # depois de "Adventure." (38,28 s) só sobra ronco
    y[fim - f2:fim] *= np.linspace(1, 0, f2); y[fim:] = 0
    tmp = OUT / ".voz-limpa.wav"
    gravar(tmp, y)
    dest = OUT / "narracao-tratada.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-af", VOZ_FX, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s24le", str(dest)], check=True)
    tmp.unlink()
    return dest


# ── 2. Sound design (síntese determinística) ────────────────────────────────
RNG = np.random.default_rng(1312)


def env_ad(n, a, d, curva=4.0):
    ia = max(1, int(a * SR)); idd = max(1, n - ia)
    return np.concatenate([np.linspace(0, 1, ia) ** 2, np.exp(-curva * np.linspace(0, 1, idd))])[:n]


def sub(dur=1.6, f0=58, f1=31, nivel=0.9):
    """Impacto grave: seno em queda de afinação + 'thump' de ruído filtrado."""
    n = int(dur * SR); t = np.arange(n) / SR
    fr = f1 + (f0 - f1) * np.exp(-t * 5)
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env_ad(n, 0.006, dur, 3.2)
    th = signal.sosfilt(signal.butter(2, 140, "lowpass", fs=SR, output="sos"), RNG.standard_normal(n)) * env_ad(n, 0.002, 0.12, 30) * 2.2
    m = (s + th) * nivel
    return np.stack([m, m], 1)


def whoosh(dur=0.9, pico=0.65, de=350, ate=3200, nivel=0.35, pan=(-0.6, 0.6)):
    """Sopro de ar: ruído em banda com centro varrendo, envelope até o pico e queda rápida; atravessa o estéreo."""
    n = int(dur * SR); t = np.arange(n) / SR
    ru = RNG.standard_normal(n)
    y = np.zeros(n); blocos = 48
    for k in range(blocos):
        i0, i1 = k * n // blocos, (k + 1) * n // blocos
        fc = de * (ate / de) ** (k / (blocos - 1))
        sos = signal.butter(2, [fc * 0.6, min(fc * 1.6, SR / 2 - 100)], "bandpass", fs=SR, output="sos")
        y[i0:i1] = signal.sosfilt(sos, ru[max(0, i0 - 2048):i1])[-(i1 - i0):]
    e = np.where(t < pico, (t / pico) ** 2.2, np.exp(-(t - pico) * 9))
    y = y * e * nivel / (np.abs(y).max() + 1e-9)
    p = np.linspace(pan[0], pan[1], n)
    return np.stack([y * np.sqrt((1 - p) / 2), y * np.sqrt((1 + p) / 2)], 1) * 1.4


def clique(nivel=0.28, freq=2400, eco=False):
    """Clique tático de waypoint: transiente curto + ping metálico; com eco = pulso de radar."""
    n = int((0.9 if eco else 0.12) * SR); t = np.arange(n) / SR
    tr = signal.sosfilt(signal.butter(2, 2500, "highpass", fs=SR, output="sos"), RNG.standard_normal(n)) * np.exp(-t * 900)
    pg = np.sin(2 * np.pi * freq * t) * np.exp(-t * 55) * 0.5
    y = tr * 0.6 + pg
    if eco:
        for k, (d, g) in enumerate([(0.18, 0.45), (0.36, 0.22), (0.54, 0.1)]):
            i = int(d * SR); y[i:] += (pg[: n - i] * g)
    y *= nivel
    return np.stack([y * 0.9, y], 1)


def riser(dur=1.4, nivel=0.22):
    """Subida de tensão: ruído com passa-altas subindo + seno ascendente discreto; termina seco (o impacto entra em cima)."""
    n = int(dur * SR); t = np.arange(n) / SR
    w = whoosh(dur, pico=dur * 0.97, de=250, ate=6000, nivel=nivel, pan=(0, 0))
    fr = 180 * (4 ** (t / dur))
    s = np.sin(2 * np.pi * np.cumsum(fr) / SR) * (t / dur) ** 3 * nivel * 0.25
    return w + np.stack([s, s], 1)


def ar(dur=4.0, nivel=0.06):
    """Respiro de emoção: ar grave-médio (ruído rosa filtrado) que cresce e some, sem notas."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = signal.sosfilt(signal.butter(2, [120, 900], "bandpass", fs=SR, output="sos"), RNG.standard_normal((n, 2)), axis=0)
    y /= np.abs(y).max()
    e = np.sin(np.pi * t / dur) ** 2
    return y * e[:, None] * nivel


def reverb(x, seg=1.8, mix=0.35):
    """Cauda de sala sintética (ruído com decaimento) para o impacto final."""
    n = int(seg * SR); t = np.arange(n) / SR
    ir = RNG.standard_normal((n, 2)) * np.exp(-t * 4.5)[:, None]
    ir = signal.sosfilt(signal.butter(2, 4000, "lowpass", fs=SR, output="sos"), ir, axis=0)
    ir /= np.abs(ir).sum(0)
    w = np.stack([signal.fftconvolve(x[:, c], ir[:, c]) for c in range(2)], 1) * 8
    out = np.zeros((len(x) + n - 1, 2)); out[: len(x)] += x * (1 - mix); out += w * mix
    return out


def eventos(T):
    """Mapa de efeitos sincronizado às palavras da narração (T = tempo da palavra)."""
    return [
        ("whoosh", T["circuito"] - 0.55, {"dur": 0.8, "pico": 0.55}),       # entra no mapa
        ("sub",    T["circuito"],        {"nivel": 0.75}),
        ("clique", T["falesias"],        {}),                                 # waypoint 1
        ("clique", T["coqueirinho"],     {"nivel": 0.18, "freq": 2000}),
        ("radar",  T["dedo"],            {}),                                 # waypoint 2 · pulso de radar
        ("clique", T["mirante"],         {"freq": 2800}),                     # waypoint 3
        ("ar",     T["mirante"] - 0.2,   {"dur": 3.0, "nivel": 0.05}),        # altimetria se desenhando
        ("whoosh", T["diferente"] - 0.6, {"dur": 0.85, "pico": 0.6, "pan": (0.6, -0.6)}),  # entra a ação
        ("sub",    T["guerrilha"],       {"nivel": 0.45, "dur": 0.9, "f0": 70, "f1": 40}),  # carimbo ETAPA GUERRILHA
        ("clique", T["guerrilha"],       {"nivel": 0.22, "freq": 1600}),
        ("riser",  T["duas"] - 1.3,      {"dur": 1.3}),
        ("sub",    T["duas"],            {"nivel": 0.8}),                      # 2 CATEGORIAS
        ("whoosh", T["alfa"] - 0.55,     {"dur": 0.75, "pico": 0.55}),
        ("sub",    T["alfa"],            {"nivel": 0.9}),                      # card ALPHA
        ("clique", T["alfa"] + 0.05,     {"nivel": 0.2}),
        ("whoosh", T["bravo"] - 0.55,    {"dur": 0.75, "pico": 0.55, "pan": (0.7, -0.7)}),  # transição lateral
        ("sub",    T["bravo"],           {"nivel": 0.9}),                      # card BRAVO
        ("clique", T["bravo"] + 0.05,    {"nivel": 0.2}),
        ("ar",     T["cenario"] - 0.3,   {"dur": 4.2, "nivel": 0.07}),         # emoção: o cenário
        ("riser",  T["escolha"] - 1.0,   {"dur": 1.0, "nivel": 0.18}),
        ("sub",    T["categoria2"],      {"nivel": 0.75}),                     # split ALPHA | BRAVO
        ("whoosh", T["picorelli"] - 0.5, {"dur": 0.7, "pico": 0.5}),
        ("final",  T["adventure"],       {}),                                  # impacto final com cauda
    ]


def tempos_narracao():
    d = json.loads((P / "transcricao-narracao-meio.json").read_text(encoding="utf-8"))
    ws = [w for s in d for w in s["palavras"]]
    def ach(palavra, depois=0.0):
        for w in ws:
            if w["t0"] >= depois and re.sub(r"[^\wà-ú]", "", w["w"].lower()) == palavra:
                return w["t0"]
        raise SystemExit(f"palavra não encontrada: {palavra}")
    return {"circuito": ach("circuito"), "falesias": ach("falezes"), "coqueirinho": ach("coqueirinho"), "dedo": ach("dedo"),
            "mirante": ach("mirante"), "diferente": ach("diferente"), "guerrilha": ach("guerrilha"), "duas": ach("duas"),
            "alfa": ach("alfa"), "bravo": ach("bravo"), "cenario": ach("cenário"), "escolha": ach("escolha"),
            "categoria2": ach("categoria", ach("escolha")), "picorelli": ach("picorelli"), "adventure": ach("adventure")}


def sfx(duracao, ev):
    n = int(duracao * SR) + SR * 3
    out = np.zeros((n, 2))
    for tipo, t0, kw in ev:
        if tipo == "sub": s = sub(**kw)
        elif tipo == "whoosh": s = whoosh(**kw)
        elif tipo == "clique": s = clique(**kw)
        elif tipo == "radar": s = clique(eco=True, freq=1250, nivel=0.3, **kw)
        elif tipo == "riser": s = riser(**kw)
        elif tipo == "ar": s = ar(**kw)
        elif tipo == "final": s = reverb(sub(dur=2.4, f0=52, f1=28, nivel=1.0), 2.2, 0.4)
        i = int(round(t0 * SR))
        m = min(len(s), n - i)
        out[i:i + m] += s[:m]
    return out[: int(duracao * SR)]


def previa():
    """Narração tratada + efeitos, normalizada em -14 LUFS (true peak ≤ -1), para ouvir antes do vídeo."""
    v = voz()
    x = ler(v)
    T = tempos_narracao()
    dur = len(x) / SR
    fx = sfx(dur, eventos(T))
    gravar(OUT / "sfx.wav", fx)
    mix = np.stack([x, x], 1) + fx * 0.55
    gravar(OUT / ".mix.wav", mix / max(np.abs(mix).max(), 1e-9) * 0.5)
    lim = "alimiter=limit=0.84:level=false:attack=1:release=60"
    g = -14.0 - lufs(OUT / ".mix.wav")[0]
    for _ in range(6):
        e = -14.0 - lufs(OUT / ".mix.wav", f"volume={g:.2f}dB,{lim}")[0]
        if abs(e) <= 0.15: break
        g += e
    dest = OUT / "previa-voz-efeitos.m4a"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(OUT / ".mix.wav"), "-af", f"volume={g:.2f}dB,{lim}",
                    "-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", str(dest)], check=True)
    (OUT / ".mix.wav").unlink()
    print("Prévia:", dest.name, "· %.1f LUFS · true peak %.1f dBTP" % lufs(dest))
    print("Voz tratada:", v.name, "· %.1f LUFS · pico %.1f" % lufs(v))
    return T


if __name__ == "__main__":
    print(previa())
