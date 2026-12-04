"""Trilha da série PROVA DOS GUERREIROS — audível em alto-falante de celular.

Lição do Ep. 01: trilha só de subgrave (< 120 Hz) some no iPhone/Mac. Aqui a energia fica de verdade em
300 Hz–4 kHz: bumbo com "click" de ataque, clap nos tempos 2 e 4, hi-hat em colcheias, baixo com harmônicos
e impactos secos (ruído filtrado 400 Hz–3 kHz + golpe grave curto) em cada corte de cena.

Modos:
  "completa"  → batida 120 BPM + impactos nos cortes (e alertas)
  "impactos"  → só os impactos secos (cortes + alertas), para usar com música do Instagram

Se existir _base/trilha.mp3, o modo "completa" usa essa música (cortada na duração, com fade) + impactos.
Determinístico: ruído com semente fixa (np.random.default_rng(7)).
"""
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
BPM = 120
BEAT = 60 / BPM


def _bp(x, lo, hi, ordem=2):
    return sosfilt(butter(ordem, [lo, hi], btype="bandpass", fs=SR, output="sos"), x)


def _hp(x, f, ordem=2):
    return sosfilt(butter(ordem, f, btype="highpass", fs=SR, output="sos"), x)


def _env(n, decaimento):
    t = np.arange(n) / SR
    return np.exp(-t / decaimento)


def _por(buf, i, som, ganho=1.0):
    if i >= len(buf):
        return
    m = min(len(som), len(buf) - i)
    buf[i:i + m] += ganho * som[:m]


def _sons(rng):
    t = np.arange(int(0.45 * SR)) / SR
    # Bumbo: corpo grave com queda de afinação + click de ataque (2–5 kHz) que o celular reproduz.
    f = 55 + 95 * np.exp(-t / 0.03)
    corpo = np.sin(2 * np.pi * np.cumsum(f) / SR) * _env(len(t), 0.16)
    click = _bp(rng.standard_normal(len(t)), 1800, 5000) * _env(len(t), 0.004)
    bumbo = 0.55 * corpo + 1.6 * click + 0.45 * np.tanh(4 * corpo) * (t < 0.06)  # saturação = harmônicos médios
    # Clap/caixa: ruído em 900 Hz–3,5 kHz com dois "estalos".
    n = int(0.25 * SR)
    r = _bp(rng.standard_normal(n), 900, 3500)
    clap = r * (_env(n, 0.06) + 0.6 * np.roll(_env(n, 0.012), int(0.012 * SR)))
    # Hi-hat: ruído agudo curto.
    n = int(0.08 * SR)
    hat = _hp(rng.standard_normal(n), 6000) * _env(n, 0.018)
    # Impacto seco de transição: golpe grave curto + ruído 400 Hz–3 kHz com decaimento rápido.
    n = int(0.6 * SR); ti = np.arange(n) / SR
    golpe = np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-ti / 0.05)) / SR) * _env(n, 0.18)
    estalo = _bp(rng.standard_normal(n), 400, 3000) * _env(n, 0.07)
    impacto = 0.6 * golpe + 2.2 * estalo + 0.9 * _bp(rng.standard_normal(n), 2500, 6000) * _env(n, 0.02)
    # Alerta (+10s): dois bipes secos em 1,4 kHz.
    n = int(0.32 * SR); ta = np.arange(n) / SR
    bip = np.sin(2 * np.pi * 1400 * ta) * ((ta < 0.09) | ((ta > 0.16) & (ta < 0.25))) * np.minimum(1, (0.09 - np.abs(ta % 0.16 - 0.045)) * 200)
    return {"bumbo": bumbo, "clap": clap, "hat": hat, "impacto": impacto, "bip": bip}


def gerar(duracao, cortes, alertas=(), modo="completa", base_dir=None, extras=(), batida_de=0.0):
    """Retorna np.ndarray (N, 2) float32 em 48 kHz. Nível relativo — a normalização a -14 LUFS é feita depois.
    batida_de: instante (s) em que a batida cheia entra (antes disso, só impactos secos). Padrão 0 = desde o início."""
    rng = np.random.default_rng(7)
    s = _sons(rng)
    n = int(round(duracao * SR))
    L = np.zeros(n); R = np.zeros(n)
    mp3 = Path(base_dir or Path(__file__).parent) / "trilha.mp3"

    if modo == "completa" and mp3.exists():
        import subprocess
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), "-t", f"{duracao}", "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                             capture_output=True, check=True).stdout
        m = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)[:n]
        L[: len(m)] += 0.6 * m[:, 0]; R[: len(m)] += 0.6 * m[:, 1]
    elif modo == "completa":
        i0 = int(round(batida_de * SR))
        nb = int((duracao - batida_de) / BEAT) + 1
        for k in range(nb):
            i = i0 + int(k * BEAT * SR)
            acento = 1.0 if k % 4 == 0 else 0.8
            _por(L, i, s["bumbo"], 0.9 * acento); _por(R, i, s["bumbo"], 0.9 * acento)
            if k % 2 == 1:                                             # clap nos tempos 2 e 4
                _por(L, i, s["clap"], 0.95); _por(R, i, s["clap"], 0.9)
            for h in (0, 1):                                           # hi-hat em colcheias (contratempo mais forte)
                j = i0 + int((k + h / 2) * BEAT * SR)
                g = 0.42 if h else 0.24
                _por(L, j, s["hat"], g * 0.8); _por(R, j, s["hat"], g)
        # Baixo com harmônicos (110/165/220 Hz) — presença em médio-grave, não só subgrave.
        t = np.arange(n) / SR
        pulsa = (0.6 + 0.4 * np.exp(-(((t - batida_de) % BEAT) / 0.18))) * (t >= batida_de)
        baixo = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 110 * t) + 0.25 * np.sin(2 * np.pi * 165 * t)
                 + 0.3 * np.sin(2 * np.pi * 220 * t) + 0.15 * np.sin(2 * np.pi * 330 * t)) * pulsa * 0.06
        L += baixo; R += baixo

    for c in list(cortes)[1:]:                                         # impactos secos nos cortes de cena
        i = int(c * SR)
        _por(L, i, s["impacto"], 1.0); _por(R, i, s["impacto"], 0.95)
    for e in extras:                                                   # impactos secos extras (ex.: trava de TEMPO ENCERRADO)
        i = int(e * SR)
        _por(L, i, s["impacto"], 0.9); _por(R, i, s["impacto"], 0.9)
    for a in alertas:                                                  # alerta (ex.: +10s)
        i = int(a * SR)
        _por(L, i, s["bip"], 0.35); _por(R, i, s["bip"], 0.35)
        _por(L, i, s["impacto"], 0.5); _por(R, i, s["impacto"], 0.5)

    # Corta o subgrave inútil em celular (< 40 Hz) e evita que ele "coma" o limitador.
    L, R = _hp(L, 40), _hp(R, 40)
    # Fade de entrada/saída curto.
    f_in, f_out = int(0.02 * SR), int(0.5 * SR)
    for x in (L, R):
        x[:f_in] *= np.linspace(0, 1, f_in); x[-f_out:] *= np.linspace(1, 0, f_out)
    return np.stack([L, R], axis=1).astype(np.float32)
