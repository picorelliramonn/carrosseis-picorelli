#!/usr/bin/env python3
"""Monta a faixa de VOZ do reel (sem música, sem beat) e o mapa de tempos.

1. Abertura: fala do 01-abertura-falada.mov de 0,50 s a 9,11 s, com a pausa 1,98–2,80 encurtada
   (o vídeo leva o MESMO corte: jump cut em 1,60 s).
2. Narração: corta 100% do silêncio morto do início/fim (fala 3,40–38,34 s) e encurta pausas internas
   > 0,30 s para 0,25 s (0,40 s entre blocos), tirando o trecho do MEIO da pausa — as bordas das palavras
   ficam intactas. Sem aceleração, sem mudança de tom.
3. Tratamento igual nas duas vozes: highpass 85 Hz, compressão suave, cada uma nivelada a -16 LUFS antes de juntar.

Saídas: .work/voz.wav (48 kHz estéreo) e tempos.json (trechos mantidos e mapeamento fonte → vídeo).
Uso: python3 -I ferramentas/montar_voz.py documentarios/ultima-trilha-2026
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
GAP_ABERTURA_NARR = 0.30          # respiro entre a última palavra da abertura e a 1ª da narração
FILTRO_VOZ = "highpass=f=85,acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2"

# Trechos mantidos (tempo na FONTE). Medidos por envelope RMS/silencedetect — ver cues.json.
ABERTURA = [(0.50, 2.105), (2.675, 9.11)]
NARR_FALA = (3.34, 38.44)          # fala 3,40–38,34 + 60/100 ms de folga
# pausas internas medidas (limiar -34 dB, ≥ 0,30 s) → alvo
NARR_PAUSAS = [
    (7.44, 7.76, 0.25), (10.92, 11.26, 0.25), (12.74, 14.50, 0.40),   # fim do bloco 1
    (16.92, 17.48, 0.25), (21.18, 21.80, 0.30), (25.28, 25.88, 0.30),
    (28.50, 29.02, 0.25), (29.68, 30.28, 0.40),                       # fim do bloco 2
    (37.36, 37.66, 0.25),
]


def pcm(arquivo):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arquivo), "-vn", "-ac", "2", "-ar", str(SR), "-af", FILTRO_VOZ,
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def lufs_arr(x, tmp):
    tmp.write_bytes(x.astype(np.float32).tobytes())
    err = subprocess.run(["ffmpeg", "-v", "info", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(tmp), "-af", "ebur128",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])


def trechos_narr():
    keep, ini = [], NARR_FALA[0]
    for a, b, alvo in NARR_PAUSAS:
        L = b - a
        if L <= alvo:
            continue
        meio = (a + b) / 2
        keep.append((ini, meio - alvo / 2))
        ini = meio + alvo / 2
    keep.append((ini, NARR_FALA[1]))
    return keep


def juntar(x, trechos, xf=0.012):
    n = int(xf * SR)
    out = None
    for a, b in trechos:
        seg = x[int(a * SR):int(b * SR)].copy()
        rampa = np.linspace(0, 1, n, dtype=np.float32)[:, None]
        seg[:n] *= rampa
        seg[-n:] *= rampa[::-1]
        out = seg if out is None else np.concatenate([out, seg])
    return out


def main(pasta):
    pasta = Path(pasta)
    work = pasta / ".work"
    work.mkdir(exist_ok=True)
    ab = pcm(pasta / "02-midias-reais/01-abertura-falada.mov")
    na = pcm(pasta / "01-narracao/narracao-principal.m4a")
    tn = trechos_narr()
    a_ed, n_ed = juntar(ab, ABERTURA), juntar(na, tn)
    # nivelamento uniforme entre as duas vozes
    for nome in ("a", "n"):
        arr = a_ed if nome == "a" else n_ed
        g = 10 ** ((-16.0 - lufs_arr(arr, work / "tmp.f32")) / 20)
        if nome == "a":
            a_ed = arr * g
        else:
            n_ed = arr * g
    dur_a = len(a_ed) / SR
    t_narr = round(round((dur_a + GAP_ABERTURA_NARR) * 30) / 30, 4)    # alinhado a quadro
    total = t_narr + len(n_ed) / SR
    voz = np.zeros((int((total + 0.05) * SR), 2), np.float32)
    voz[:len(a_ed)] += a_ed
    i = int(t_narr * SR)
    voz[i:i + len(n_ed)] += n_ed
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le",
                    str(work / "voz.wav")], input=voz.tobytes(), check=True)

    def mapa(trechos, inicio):
        m, t = [], inicio
        for a, b in trechos:
            m.append({"fonte_de": round(a, 3), "fonte_ate": round(b, 3), "video_de": round(t, 3), "video_ate": round(t + b - a, 3)})
            t += b - a
        return m

    tempos = {"abertura": mapa(ABERTURA, 0.0), "narracao": mapa(tn, t_narr), "voz_fim": round(total, 3),
              "duracao_abertura": round(dur_a, 3), "narracao_inicio": t_narr,
              "fala_narracao_bruta_s": round(NARR_FALA[1] - NARR_FALA[0], 2), "fala_narracao_editada_s": round(len(n_ed) / SR, 2)}
    (pasta / "tempos.json").write_text(json.dumps(tempos, indent=1, ensure_ascii=False))
    print(json.dumps({k: v for k, v in tempos.items() if not isinstance(v, list)}, ensure_ascii=False))


if __name__ == "__main__":
    main(sys.argv[1])
