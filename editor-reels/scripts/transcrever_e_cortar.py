#!/usr/bin/env python3
"""Transcreve (tempo por palavra), mapeia silêncios, acha tomadas repetidas/gaguejos e gera o plano de corte.

Uso:
  python3 editor-reels/scripts/transcrever_e_cortar.py editor-reels/entrada/video.mp4
  python3 editor-reels/scripts/transcrever_e_cortar.py video.mp4 --srt legenda.srt   # sem Whisper
  python3 editor-reels/scripts/transcrever_e_cortar.py video.mp4 --revisar           # tomadas ficam p/ aprovação

Saída em editor-reels/saida/<video>/: plano-de-corte.json (fonte da verdade) e plano-de-corte.md (EDL legível).
Para aprovar/recusar um corte, troque "aplicar" no JSON e rode o render.
"""
import argparse
import difflib
import os
import re
import unicodedata
from pathlib import Path

import comum as C

# Download clássico do modelo (CDN do Hugging Face), mais estável atrás de proxy do que o protocolo Xet.
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

PONTUACAO_FIM = re.compile(r"[.!?…]$")


# ── Transcrição ─────────────────────────────────────────────────────────────
def extrair_audio(video, destino):
    C.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", str(destino)])


def whisper_palavras(wav, modelo="small", idioma="pt"):
    import subprocess
    import numpy as np
    from faster_whisper import WhisperModel
    # Decodifica com o FFmpeg (16 kHz mono float32): independe da versão do PyAV.
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    m = WhisperModel(modelo, device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio, language=idioma, word_timestamps=True, vad_filter=False, beam_size=5,
                           condition_on_previous_text=False)
    palavras = []
    for s in segs:
        for w in s.words or []:
            txt = w.word.strip()
            if txt:
                palavras.append({"w": txt, "i": round(w.start, 3), "f": round(w.end, 3)})
    return palavras


def srt_palavras(srt: Path):
    """Lê um .srt e distribui o tempo de cada legenda entre as palavras (proporcional ao tamanho)."""
    blocos = re.split(r"\n\s*\n", srt.read_text(encoding="utf-8-sig").strip())
    ts = lambda s: sum(float(x) * m for x, m in zip(re.split(r"[:,.]", s)[:3], (3600, 60, 1))) + int(re.split(r"[:,.]", s)[3]) / 1000
    palavras = []
    for b in blocos:
        linhas = [l for l in b.splitlines() if l.strip()]
        tl = next((l for l in linhas if "-->" in l), None)
        if not tl:
            continue
        a, z = [ts(x.strip()) for x in tl.split("-->")]
        texto = " ".join(linhas[linhas.index(tl) + 1:])
        ws = texto.split()
        tot = sum(len(w) for w in ws) or 1
        t = a
        for w in ws:
            d = (z - a) * len(w) / tot
            palavras.append({"w": w, "i": round(t, 3), "f": round(t + d * 0.92, 3)})
            t += d
    return palavras


# ── Silêncios ───────────────────────────────────────────────────────────────
def limiar_adaptativo(video):
    """Limiar de silêncio pelo nível típico da própria gravação (mediana de 50 ms − 7 dB), entre -45 e -24 dB.
    Gravação externa com vento/ambiente fica acima dos -35 dB fixos; estúdio silencioso fica abaixo."""
    import subprocess
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    w = 800
    if len(a) < w * 4:
        return -35.0
    rms = np.sqrt(np.mean(a[: len(a) // w * w].reshape(-1, w) ** 2, axis=1)) + 1e-9
    return float(min(-24.0, max(-45.0, np.percentile(20 * np.log10(rms), 50) - 7.0)))


def pausas_vad(video, minimo, dur):
    """Pausas pelo detector de voz Silero (vem dentro do faster-whisper, sem download).
    Robusto a vento/ruído de ambiente: separa voz de ruído, não só volume."""
    import subprocess
    import numpy as np
    from faster_whisper.vad import VadOptions, get_speech_timestamps
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    fala = [(x["start"] / 16000, x["end"] / 16000) for x in
            get_speech_timestamps(a, VadOptions(threshold=0.5, min_silence_duration_ms=int(minimo * 1000), speech_pad_ms=0, min_speech_duration_ms=120))]
    if not fala:
        return []
    out = [(0.0, fala[0][0])] if fala[0][0] >= minimo else []
    out += [(fala[i][1], fala[i + 1][0]) for i in range(len(fala) - 1) if fala[i + 1][0] - fala[i][1] >= minimo]
    if dur - fala[-1][1] >= minimo:
        out.append((fala[-1][1], None))
    return out


def silencios(video, minimo, ruido_db=-35):
    _, err = C.run(["ffmpeg", "-v", "info", "-i", str(video), "-vn", "-af", f"silencedetect=noise={ruido_db}dB:d={minimo}", "-f", "null", "-"], capturar=True)
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", err)]
    fim = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return [(max(0.0, a), b) for a, b in zip(ini, fim)] + ([(max(0.0, ini[-1]), None)] if len(ini) > len(fim) else [])


# ── Frases, tomadas e gaguejos ──────────────────────────────────────────────
def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^\w\s]", "", s).strip()


def frases(palavras, pausa_frase=0.6):
    out, cur = [], []
    for k, w in enumerate(palavras):
        cur.append(w)
        prox = palavras[k + 1] if k + 1 < len(palavras) else None
        if prox is None or PONTUACAO_FIM.search(w["w"]) or prox["i"] - w["f"] > pausa_frase:
            out.append({"inicio": cur[0]["i"], "fim": cur[-1]["f"], "texto": " ".join(x["w"] for x in cur), "palavras": cur})
            cur = []
    return out


def tomadas_repetidas(fr):
    """Frase i é tomada descartada se uma das 3 seguintes recomeça igual a ela (mantém a última tomada limpa)."""
    cortes = []
    for i, a in enumerate(fr):
        na = norm(a["texto"]).split()
        if len(na) < 2:
            continue
        for b in fr[i + 1:i + 4]:
            nb = norm(b["texto"]).split()
            prefixo = " ".join(nb[:len(na)])
            sim = difflib.SequenceMatcher(None, " ".join(na), prefixo).ratio()
            if sim >= 0.8:
                cortes.append({"inicio": a["inicio"], "fim": b["inicio"], "tipo": "tomada",
                               "motivo": f"tomada repetida: “{a['texto']}” (refeita em {b['inicio']:.2f}s)"})
                a["status"] = "descartada (tomada repetida)"
                break
    return cortes


def gaguejos(palavras):
    """Palavra (ou par) repetida em sequência: corta a primeira ocorrência."""
    cortes, k = [], 0
    while k < len(palavras) - 1:
        a, b = norm(palavras[k]["w"]), norm(palavras[k + 1]["w"])
        if a and a == b and len(a) <= 12:
            cortes.append({"inicio": palavras[k]["i"], "fim": palavras[k + 1]["i"], "tipo": "gaguejo",
                           "motivo": f"gaguejo: “{palavras[k]['w']} {palavras[k + 1]['w']}”"})
        elif k + 3 < len(palavras) and a and (a, norm(palavras[k + 1]["w"])) == (norm(palavras[k + 2]["w"]), norm(palavras[k + 3]["w"])):
            cortes.append({"inicio": palavras[k]["i"], "fim": palavras[k + 2]["i"], "tipo": "gaguejo",
                           "motivo": f"repetição: “{palavras[k]['w']} {palavras[k + 1]['w']}” ×2"})
            k += 1
        k += 1
    return cortes


def gancho_padrao(fr):
    """Primeira frase mantida, até 6 palavras, em caixa alta, com a última palavra na faixa."""
    for f in fr:
        if f.get("status", "mantida") == "mantida":
            ws = [w["w"] for w in f["palavras"]][:6]
            if ws:
                ws[-1] = f"[{ws[-1]}]"
                return " ".join(ws).upper()
    return "[GANCHO]"


# ── Plano ───────────────────────────────────────────────────────────────────
def planejar(video: Path, srt=None, modelo="small", pausa=C.PAUSA_MIN, margem=C.MARGEM, revisar=False):
    info = C.ffprobe(video)
    dur = info["duracao"]
    pasta = C.pasta_saida(video)
    fonte, palavras = "nenhuma (só mapa de silêncios)", []
    if info["audio"]:
        if srt:
            palavras, fonte = srt_palavras(Path(srt)), f"arquivo SRT ({Path(srt).name})"
        elif C.tem("faster_whisper"):
            wav = pasta / "audio-16k.wav"
            extrair_audio(video, wav)
            try:
                palavras, fonte = whisper_palavras(wav, modelo), f"faster-whisper ({modelo}, CPU int8)"
            except Exception as e:  # modelo indisponível (rede/arquivo) → segue só com silêncios
                fonte = f"nenhuma — Whisper falhou: {type(e).__name__}"
            wav.unlink(missing_ok=True)

    cortes, limiar, detector = [], None, None
    # 1) Pausas longas, mantendo o respiro de margem.
    #    Principal: detector de voz Silero (VAD). Alternativa: silencedetect com limiar adaptativo
    #    (protegendo palavras que caiam majoritariamente dentro do "silêncio").
    if info["audio"]:
        try:
            lista, detector = pausas_vad(video, pausa, dur), "Silero VAD"
        except Exception:
            limiar = round(limiar_adaptativo(video), 1)
            lista, detector = silencios(video, pausa, limiar), f"silencedetect ({limiar} dB adaptativo)"
            lista = [(a, b) for a, b in lista if not any((w["f"] - w["i"]) > 0.12 and min(b or dur, w["f"]) - max(a, w["i"]) > 0.6 * (w["f"] - w["i"]) for w in palavras)]
        for a, b in lista:
            b = dur if b is None else b
            ia, ib = (0.0 if a <= 0.01 else a + margem), (dur if b >= dur - 0.01 else b - margem)
            if ib - ia > 0.02:
                cortes.append({"inicio": round(ia, 3), "fim": round(ib, 3), "tipo": "pausa", "motivo": f"pausa de {b - a:.2f}s", "aplicar": True})
    # 2) Tomadas repetidas e gaguejos (precisam da transcrição).
    fr = frases(palavras)
    for f in fr:
        f["status"] = "mantida"
    for c in tomadas_repetidas(fr) + gaguejos(palavras):
        c["inicio"], c["fim"] = round(max(0.0, c["inicio"] - 0.02), 3), round(c["fim"] - 0.02, 3)
        c["aplicar"] = not revisar
        cortes.append(c)
    cortes.sort(key=lambda c: c["inicio"])

    plano = {
        "video": str(video), "duracao": round(dur, 3), "transcricao": fonte,
        "parametros": {"pausa_min": pausa, "margem": margem, "punch_in": C.PUNCH, "detector_pausas": detector},
        "instrucoes": "Edite 'aplicar' (true/false) em cada corte para aprovar/recusar. 'gancho.texto' aceita [palavra] para a faixa oliva. 'cards' é opcional.",
        "gancho": {"texto": gancho_padrao(fr), "inicio": 0.0, "fim": 3.0},
        "cards": [],
        "cortes": cortes,
        "frases": [{k: f[k] for k in ("inicio", "fim", "texto", "status")} for f in fr],
        "palavras": palavras,
    }
    C.salvar_json(pasta / "plano-de-corte.json", plano)
    escrever_edl(plano, pasta / "plano-de-corte.md")
    return plano


def escrever_edl(plano, destino: Path):
    tot, ate = 0.0, 0.0                       # união dos cortes aplicados (cortes podem se sobrepor)
    for a, b in sorted((c["inicio"], c["fim"]) for c in plano["cortes"] if c["aplicar"]):
        tot += max(0.0, b - max(a, ate)); ate = max(ate, b)
    linhas = [f"# Plano de corte — {Path(plano['video']).name}", "",
              f"- Duração bruta: {plano['duracao']:.2f}s · cortado: {tot:.2f}s · final estimado: {plano['duracao'] - tot:.2f}s",
              f"- Transcrição: {plano['transcricao']}", f"- Gancho: {plano['gancho']['texto']}", "",
              "| # | Início | Fim | Tipo | Motivo | Aplicar |", "|---|---|---|---|---|---|"]
    for i, c in enumerate(plano["cortes"], 1):
        linhas.append(f"| {i} | {c['inicio']:.2f} | {c['fim']:.2f} | {c['tipo']} | {c['motivo']} | {'sim' if c['aplicar'] else 'NÃO (aguardando aprovação)'} |")
    if plano["frases"]:
        linhas += ["", "## Frases", ""] + [f"- {f['inicio']:.2f}–{f['fim']:.2f} · {f['status']} · {f['texto']}" for f in plano["frases"]]
    destino.write_text("\n".join(linhas) + "\n", encoding="utf-8")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    ap.add_argument("--srt", type=Path, help="usar legenda .srt externa em vez do Whisper")
    ap.add_argument("--modelo", default="small", help="modelo do faster-whisper (small, base…)")
    ap.add_argument("--pausa", type=float, default=C.PAUSA_MIN)
    ap.add_argument("--margem", type=float, default=C.MARGEM)
    ap.add_argument("--revisar", action="store_true", help="tomadas/gaguejos entram com aplicar=false até você aprovar")
    a = ap.parse_args()
    p = planejar(a.video, a.srt, a.modelo, a.pausa, a.margem, a.revisar)
    print(f"Transcrição: {p['transcricao']} · {len(p['palavras'])} palavras · {len(p['frases'])} frases")
    print((C.pasta_saida(a.video) / "plano-de-corte.md").read_text(encoding="utf-8"))
