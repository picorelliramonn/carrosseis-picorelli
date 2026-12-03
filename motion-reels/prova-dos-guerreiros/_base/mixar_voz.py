#!/usr/bin/env python3
"""Mixa a narração no MP4 do episódio SEM re-renderizar o vídeo (vídeo copiado como está).

Fluxo:
 1. Detecta a fala (Silero VAD) e encurta as pausas para ~0,15 s (micro-fades, sem cortar palavras).
 2. Sincroniza com as cenas: cada trecho de "narracao.inicio_por_cena" (tempo na gravação onde começa a fala
    de cada cena) começa no corte da sua cena — ou logo depois, se o trecho anterior ainda estiver falando.
    Se não couber, acelera o mínimo necessário (atempo, sem mudar o tom), até 1,15×.
 3. Limpeza vocal: highpass 80 Hz, redução leve de ruído, compressão leve.
 4. Trilha (batida + impactos) do próprio MP4 por baixo, com ducking: ~16 dB abaixo da voz enquanto ela fala.
 5. Mixagem final normalizada em -14 LUFS (true peak ≤ -1 dBTP).

episodio.json → "narracao": {"arquivo": "narracao.m4a", "inicio_por_cena": [1.6, 5.92, …], "abaixo_db": 16}
Uso: python3 motion-reels/prova-dos-guerreiros/_base/mixar_voz.py motion-reels/prova-dos-guerreiros/ep01-prova-01
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

SR = 48000
LUFS = -14.0
LIMITADOR = "alimiter=limit=0.86:level=false:attack=1:release=50"
PAUSA = 0.12        # pausa mantida entre frases
PAD = 0.04          # respiro antes/depois de cada trecho de fala
FIM_LIVRE = 0.30    # a voz termina antes do fim do vídeo


def run(cmd, capturar=False):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:]); raise SystemExit("Falhou: " + " ".join(map(str, cmd[:5])))
    return r.stderr if capturar else None


def ler_pcm(arquivo, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arquivo), "-vn", "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-vn", "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


def fala_vad(arquivo):
    from faster_whisper.vad import VadOptions, get_speech_timestamps
    a16 = ler_pcm(arquivo, 16000)
    ts = get_speech_timestamps(a16, VadOptions(threshold=0.5, min_silence_duration_ms=200, speech_pad_ms=0))
    return [(x["start"] / 16000, x["end"] / 16000) for x in ts]


def planejar(regioes, inicios, cortes, duracao):
    """Agrupa as regiões de fala por cena e acha a menor aceleração que encaixa tudo até o fim do vídeo."""
    grupos = []
    for k, ini in enumerate(inicios):
        fim = inicios[k + 1] if k + 1 < len(inicios) else 1e9
        g = [(max(a - PAD, 0), b + PAD) for a, b in regioes if ini - 0.3 <= a < fim - 0.3]
        if g:
            grupos.append({"cena": k, "trechos": g})
    def simular(tempo, antecipa):
        t, plano = 0.0, []
        for g in grupos:
            alvo = cortes[g["cena"]] + (0.12 if g["cena"] else 0.15)
            t = max(t, alvo - (antecipa if g["cena"] else 0.0))   # começa no corte (pode antecipar um pouco)
            for i, (a, b) in enumerate(g["trechos"]):
                if i:
                    t += PAUSA
                plano.append((a, b, t))
                t += (b - a) / tempo
            t += PAUSA
        return t - PAUSA, plano

    # Prioridade 1: a menor aceleração possível (fala natural). Prioridade 2: a menor antecipação (até 2s).
    for tempo in np.arange(1.0, 1.15 + 1e-6, 0.005):
        for antecipa in np.arange(0.0, 2.01, 0.25):
            fim, plano = simular(tempo, antecipa)
            if fim <= duracao - FIM_LIVRE:
                return float(round(tempo, 3)), plano, float(antecipa)
    raise SystemExit("A narração não cabe nos 28s nem com 1,15× e 2s de antecipação — encurte o texto.")


def montar_voz(arquivo, plano, tempo, duracao):
    voz = ler_pcm(arquivo)
    saida = np.zeros(int(duracao * SR) + SR, dtype=np.float32)
    fade = int(0.012 * SR)
    for a, b, t in plano:
        seg = voz[int(a * SR):int(b * SR)].copy()
        seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        i = int(t * SR)
        saida[i:i + len(seg)] += seg[: len(saida) - i]
    return saida[: int(duracao * SR)]


def mixar(pasta: Path):
    ep = json.loads((pasta / "episodio.json").read_text(encoding="utf-8"))
    cfg = ep["narracao"]
    d = ep["duracao"]
    sem_voz = pasta / f"{ep['nome']}-sem-voz.mp4"           # fonte da trilha numa nova mixagem (nunca voz sobre voz)
    video = sem_voz if sem_voz.exists() else pasta / f"{ep['nome']}.mp4"
    narr = pasta / cfg["arquivo"]
    tmp = pasta / ".tmp"; tmp.mkdir(exist_ok=True)

    # 1–2) Pausas encurtadas + sincronia por cena (a aceleração, se houver, é aplicada trecho a trecho).
    regioes = fala_vad(narr)
    tempo, plano, antecipa = planejar(regioes, cfg["inicio_por_cena"], ep["cortes"], d)
    bruto = tmp / "voz-montada.wav"
    if tempo > 1.0:      # acelera cada trecho isoladamente (mantém o tom) e reposiciona
        pedacos = []
        for k, (a, b, t) in enumerate(plano):
            p = tmp / f"p{k:02d}.wav"
            run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(narr), "-ac", "1", "-ar", str(SR),
                 "-af", f"atempo={tempo}", str(p)])
            pedacos.append((p, t))
        saida = np.zeros(int(d * SR), dtype=np.float32); fade = int(0.012 * SR)
        for p, t in pedacos:
            seg = ler_pcm(p); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
            i = int(t * SR); saida[i:i + len(seg)] += seg[: len(saida) - i]
    else:
        saida = montar_voz(narr, plano, 1.0, d)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s24le", str(bruto)],
                   input=saida.astype(np.float32).tobytes(), check=True)

    # 3) Limpeza vocal.
    voz = tmp / "voz.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af",
         "highpass=f=80,afftdn=nr=8:nf=-45,acompressor=threshold=-20dB:ratio=2.5:attack=6:release=120:makeup=2", "-ac", "2", "-c:a", "pcm_s24le", str(voz)])

    # 4) Trilha do MP4 com ducking: nível-base 10 dB abaixo da voz + sidechain que abaixa mais ~6 dB durante a fala.
    trilha = tmp / "trilha.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "2", "-ar", str(SR), "-c:a", "pcm_s24le", str(trilha)])
    lv, lt = lufs(voz)[0], lufs(trilha)[0]
    abaixo = float(cfg.get("abaixo_db", 16))
    ganho_trilha = (lv - (abaixo - 4)) - lt          # nível-base + o sidechain completam ~16 dB durante a fala
    mix = tmp / "mix.wav"
    fc = (f"[1:a]volume={ganho_trilha:.2f}dB[bed];[0:a]asplit=2[v][key];"
          f"[bed][key]sidechaincompress=threshold=0.02:ratio=4:attack=15:release=250:makeup=1[duck];"
          f"[v][duck]amix=inputs=2:normalize=0:duration=longest[m]")
    run(["ffmpeg", "-v", "error", "-y", "-i", str(voz), "-i", str(trilha), "-filter_complex", fc, "-map", "[m]", "-t", str(d), "-c:a", "pcm_s24le", str(mix)])

    # Medida do ducking real: trilha abaixada x voz, só nos trechos de fala.
    v = ler_pcm(voz); duck = ler_pcm(mix) - v
    m = np.zeros_like(v, dtype=bool)
    for a, b, t in plano:
        m[int(t * SR):int((t + (b - a) / tempo) * SR)] = True
    rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
    diferenca = rms(v[m]) - rms(duck[m])

    # 5) Normalização final em -14 LUFS com limitador (ajuste iterativo) e mux com o vídeo copiado.
    g = LUFS - lufs(mix)[0]
    for _ in range(4):
        e = LUFS - lufs(mix, f"volume={g:.2f}dB,{LIMITADOR}")[0]
        if abs(e) <= 0.15:
            break
        g += e
    final = tmp / "final.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(mix), "-af", f"volume={g:.2f}dB,{LIMITADOR},afade=t=out:st={d - 0.25:.2f}:d=0.25", "-c:a", "pcm_s24le", str(final)])
    saida_mp4 = pasta / f"{ep['nome']}.mp4"
    temp_mp4 = tmp / "com-voz.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(final), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-ar", str(SR), "-t", str(d), "-movflags", "+faststart", str(temp_mp4)])
    if not (pasta / f"{ep['nome']}-sem-voz.mp4").exists():
        video.rename(pasta / f"{ep['nome']}-sem-voz.mp4")             # guarda a versão só com trilha
    temp_mp4.replace(saida_mp4)
    fi, fp = lufs(saida_mp4)
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    print(f"Sincronia: aceleração {tempo:.3f}× · antecipação máx. {antecipa:.2f}s · {len(plano)} trechos · início dos trechos: " +
          ", ".join(f"{t:.2f}s" for a, b, t in plano))
    print(f"Ducking medido: trilha {diferenca:.1f} dB abaixo da voz durante a fala")
    print(f"Pronto: {saida_mp4} · {fi} LUFS · true peak {fp} dBFS")


if __name__ == "__main__":
    mixar(Path(sys.argv[1]))
