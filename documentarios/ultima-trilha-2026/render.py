#!/usr/bin/env python3
"""Picorelli Adventure: A Última Trilha do Ano (2026). Minidocumentário em plano contínuo (Reels 9:16).

Palco cartográfico em index.html (window.seek(t), determinístico) → captura.js (Playwright, página recarregada
a cada quadro) → FFmpeg. O áudio é a narração tratada + ambiência tática discreta + micro-efeitos, em -14 LUFS.

Uso (a partir da raiz do repositório):
  python3 documentarios/ultima-trilha-2026/render.py --midia      # trata as fotos (02-fotos-reais → midia/)
  python3 documentarios/ultima-trilha-2026/render.py --cues       # transcricao.json → cues.json + cues.js
  python3 documentarios/ultima-trilha-2026/render.py --previews   # preview-mapa-geral.png + preview-01..07.png
  python3 documentarios/ultima-trilha-2026/render.py --final      # ultima-trilha-2026.mp4
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

PASTA = Path(__file__).resolve().parent
FPS, SR, LUFS_ALVO = 30, 48000, -14.0
NARRACAO = PASTA / "01-narracao" / "narracao.m4a"
TRANSCRICAO = PASTA / "01-narracao" / "transcricao.json"
NOME = "ultima-trilha-2026"
RESPIRO = 1.5
ANTECIPA = 2 / FPS          # o gesto começa ~2 quadros antes da palavra para pousar nela
AUDIO_IOS = ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k", "-ar", "48000", "-ac", "2"]

# Fotos: arquivo de origem → nome tratado. Tratamento: dessaturação ~20%, contraste cinematográfico leve.
FOTOS = {
    "campo-01-travessia-alagado-mochila.jpg": "b5.jpg",
    "campo-02-briefing-areia-close.jpg": "b7.jpg",
    "campo-03-travessia-alagado-fila.jpg": "b6.jpg",
    "campo-04-briefing-areia-grupo.jpg": "b8.jpg",
    "campo-05-briefing-turma-agachada.jpg": "b2.jpg",
    "campo-06-fala-treinador.jpg": "b1.jpg",
    "campo-07-treinador-mata.jpg": "b4.jpg",
    "foto-grupo.jpg": "b3.jpg",
    "foto-falesia.jpg": "r-falesia.jpg",
    "foto-placas.jpg": "r-mirante.jpg",
    "foto-aerea.jpg": "r-coqueirinho.jpg",
}

# Correções da legenda (o Whisper ouve "Picorela de Ventura" etc.). Chave = (palavra transcrita, tempo aprox.).
CORRECOES = [
    ("asfaltos,", 5.20, "asfalto,"), ("Picorela", 25.10, "Picorelli"), ("de", 25.58, None), ("Ventura", 25.80, "Adventure"),
    ("2026", 27.66, "2026."), ("são", 29.22, "São"), ("quilômetros", 31.14, "quilômetros,"), ("Tabatinga", 33.50, "Tabatinga,"),
    ("coqueirinho", 35.68, "Coqueirinho:"), ("dedo", 36.40, "Dedo"), ("Deus", 36.86, "Deus,"), ("off", 40.72, "off-road,"),
    ("-roads,", 40.94, None), ("pedras", 42.82, "pedras,"), ("técnica", 44.26, "técnica."), ("a", 44.96, "A"), ("ano", 47.02, "ano."),
    ("o", 47.66, "O"), ("aberto", 48.70, "aberto."), ("chama", 49.44, "Chama"), ("direct", 49.92, "Direct"), ("vaga", 51.50, "vaga."),
]

# Gestos ancorados em palavras: nome → (palavra transcrita, tempo aproximado). O tempo exato vem da transcrição.
GESTOS = {
    "ano": ("ano", 1.44), "um": ("Um", 0.78), "rapido": ("rápido.", 2.98),
    "asfalto": ("asfaltos,", 5.20), "ritmo": ("ritmo,", 6.52), "planilha": ("planilha", 7.46), "rotina": ("rotina,", 8.28),
    "esforco": ("esforço", 9.90), "relogio": ("relógio", 10.58), "naomede": ("não", 11.28),
    "terreno": ("terreno", 13.20), "muda": ("muda.", 13.50), "inclinacao": ("inclinação", 15.00), "perna": ("perna,", 15.90),
    "atencao": ("atenção", 18.10), "grupo": ("grupo", 19.34), "mesmo": ("mesmo", 20.22),
    "no": ("No", 21.76), "d13": ("13", 22.34), "dezembro": ("dezembro,", 23.02), "domingo": ("domingo,", 24.30),
    "picorelli": ("Picorela", 25.10), "adventure": ("Ventura", 25.80), "fecha": ("fecha", 26.18), "calendario": ("calendário", 26.88),
    "a2026": ("2026", 27.66), "km6": ("6", 30.42), "tabatinga": ("Tabatinga", 33.50), "coqueirinho": ("coqueirinho", 35.68),
    "dedo": ("dedo", 36.40), "mata": ("mata", 38.16), "falesias": ("falésias,", 39.78), "offroad": ("off", 40.72),
    "pedras": ("pedras", 42.82), "subidas": ("subidas", 43.24), "tecnica": ("técnica", 44.26), "a_ultima": ("a", 44.96),
    "ultima": ("última", 46.24), "mapa": ("mapa", 48.02), "aberto": ("aberto", 48.70), "chama": ("chama", 49.44),
    "direct": ("direct", 49.92), "vaga": ("vaga", 51.50),
}


def run(cmd, capturar=False, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        sys.stderr.write((r.stderr or "")[-3000:])
        raise SystemExit("Falhou: " + " ".join(map(str, cmd[:6])))
    return r.stderr if capturar else r.stdout


def duracao_narracao():
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(NARRACAO)])
    return float(out.strip())


def duracao_total():
    return round(round((duracao_narracao() + RESPIRO) * FPS) / FPS, 4)


# ── Mídia ───────────────────────────────────────────────────────────────────
def midia():
    from PIL import Image, ImageEnhance, ImageOps
    dest = PASTA / "midia"
    dest.mkdir(exist_ok=True)
    for orig, nome in FOTOS.items():
        im = ImageOps.exif_transpose(Image.open(PASTA / "02-fotos-reais" / orig)).convert("RGB")
        im.thumbnail((1400, 1400), Image.LANCZOS)
        im = ImageEnhance.Color(im).enhance(0.8)          # dessaturação leve (~20%), sem P&B total
        im = ImageEnhance.Contrast(im).enhance(1.08)      # contraste cinematográfico leve
        im = ImageEnhance.Brightness(im).enhance(0.97)
        im.save(dest / nome, quality=92)
        print(f"  {orig} → midia/{nome} {im.size}")


# ── Cues ────────────────────────────────────────────────────────────────────
def palavras():
    segs = json.loads(TRANSCRICAO.read_text(encoding="utf-8"))
    return [dict(w) for s in segs for w in s["palavras"]]


def achar(ws, texto, t):
    cand = [w for w in ws if w["w"].strip(".,:;!?").lower() == texto.strip(".,:;!?").lower()]
    if not cand:
        raise SystemExit(f"Palavra não encontrada na transcrição: {texto!r} (~{t}s)")
    return min(cand, key=lambda w: abs(w["t0"] - t))


def cues():
    ws = palavras()
    g = {k: round(achar(ws, txt, t)["t0"] - ANTECIPA, 3) for k, (txt, t) in GESTOS.items()}
    # Texto corrigido para a legenda.
    leg = [dict(w) for w in ws]
    for txt, t, novo in CORRECOES:
        alvo = min((w for w in leg if w["w"] == txt), key=lambda w: abs(w["t0"] - t))
        if novo is None:
            leg.remove(alvo)
        else:
            alvo["w"] = novo
    # Blocos curtos (até ~24 caracteres), quebrando na pontuação e em pausas; nunca terminam em palavra de ligação.
    LIGACAO = {"de", "a", "o", "e", "no", "na", "um", "em", "para", "que", "sua", "mas", "tem", "do", "neste", "muita", "já", "mesmo"}
    blocos, atual, i = [], [], 0
    while i < len(leg):
        w = leg[i]
        atual.append(w)
        prox = leg[i + 1] if i + 1 < len(leg) else None
        chars = sum(len(x["w"]) + 1 for x in atual)
        pont = w["w"][-1] in ".,:;!?"
        pausa = prox is None or prox["t0"] - w["t1"] > 0.45
        estoura = prox is not None and chars + len(prox["w"]) + 1 > 24
        if prox is None or pont or pausa or estoura:
            sobra = []
            while len(atual) > 1 and atual[-1]["w"].lower() in LIGACAO and not pausa:
                sobra.insert(0, atual.pop())
            blocos.append(atual)
            atual = sobra
        i += 1
    if atual:
        blocos.append(atual)
    # Junta blocos de 1 palavra ao anterior quando couber e a fala for contínua.
    final = []
    for b in blocos:
        if final and len(b) == 1 and sum(len(x["w"]) + 1 for x in final[-1] + b) <= 26 and b[0]["t0"] - final[-1][-1]["t1"] < 0.45 \
                and final[-1][-1]["w"][-1] not in ".:":
            final[-1] = final[-1] + b
        else:
            final.append(b)
    legendas = []
    for i, b in enumerate(final):
        t0 = round(b[0]["t0"] - ANTECIPA, 3)
        fim_fala = b[-1]["t1"] + 0.55
        prox = round(final[i + 1][0]["t0"] - ANTECIPA, 3) if i + 1 < len(final) else 99
        legendas.append({"t0": t0, "t1": round(min(fim_fala, prox), 3), "texto": " ".join(x["w"] for x in b)})
    dados = {
        "duracao": duracao_total(), "narracao": round(duracao_narracao(), 3), "fps": FPS,
        "antecipacao_s": round(ANTECIPA, 3), "gestos": g, "legendas": legendas,
        "palavras": [{"w": w["w"], "t0": w["t0"], "t1": w["t1"]} for w in leg],
    }
    (PASTA / "cues.json").write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    (PASTA / "cues.js").write_text("// Gerado por render.py --cues a partir de cues.json. Não editar à mão.\nwindow.CUES = "
                                   + json.dumps({k: dados[k] for k in ("duracao", "gestos", "legendas")}, ensure_ascii=False) + ";\n",
                                   encoding="utf-8")
    print(f"cues.json: {len(g)} gestos · {len(legendas)} blocos de legenda · duração {dados['duracao']} s")
    for l in legendas:
        print(f"  {l['t0']:6.2f}–{l['t1']:6.2f}  {l['texto']}")


# ── Imagem ──────────────────────────────────────────────────────────────────
PREVIEWS = [1.95, 7.74, 11.6, 20.7, 27.95, 40.2, 52.2]


def captura(*args):
    run(["node", str(PASTA / "captura.js"), str(PASTA / "index.html"), *map(str, args)])


def previews():
    captura("mapa", PASTA / "preview-mapa-geral.png")
    captura("png", ",".join(f"{t:.3f}" for t in PREVIEWS), PASTA / "preview")
    print("Previews: preview-mapa-geral.png · " + " · ".join(f"preview-{i + 1:02d}.png ({t}s)" for i, t in enumerate(PREVIEWS)))


# ── Áudio ───────────────────────────────────────────────────────────────────
def lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-vn", "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


def ler(arquivo):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arquivo), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def _lp(x, fc):
    """Passa-baixa de 1 polo (determinístico, sem scipy)."""
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def _bp_ruido(n, lo, hi, rng):
    """Ruído filtrado por FFT (faixa lo–hi Hz), determinístico."""
    r = rng.standard_normal(n)
    F = np.fft.rfft(r)
    f = np.fft.rfftfreq(n, 1 / SR)
    F[(f < lo) | (f > hi)] = 0
    y = np.fft.irfft(F, n)
    return y / (np.abs(y).max() + 1e-9)


def audio(destino, tmp):
    d = duracao_total()
    n = int(round(d * SR))
    rng = np.random.default_rng(7)
    g = json.loads((PASTA / "cues.json").read_text(encoding="utf-8"))["gestos"]

    # 1) Narração limpa: highpass 80 Hz, redução leve de ruído, de-esser leve, compressão suave de voz.
    voz_wav = tmp / "voz.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(NARRACAO), "-af",
         "highpass=f=80,lowpass=f=14000,afftdn=nr=8:nf=-40,deesser=i=0.25,"
         "acompressor=threshold=-21dB:ratio=2.5:attack=12:release=140:makeup=2,aresample=48000",
         "-ac", "2", "-ar", str(SR), str(voz_wav)])
    voz = ler(voz_wav)[:n]
    voz = np.pad(voz, ((0, n - len(voz)), (0, 0)))

    # Envelope da voz (para o ducking): RMS em janelas de 20 ms, suavizado.
    mono = np.abs(voz.mean(axis=1))
    jan = int(0.02 * SR)
    env = np.sqrt(np.convolve(mono ** 2, np.ones(jan) / jan, mode="same"))
    env = env / (np.percentile(env[env > 0], 95) + 1e-9)
    env = np.clip(env * 2.2, 0, 1)
    k = int(0.25 * SR)
    env = np.convolve(env, np.hanning(k) / np.hanning(k).sum(), mode="same")   # ataque/soltura suaves
    env = np.clip(env, 0, 1)

    # 2) Ambiência tática: drone grave com harmônicos (audível no celular) + vento filtrado, respiração lenta.
    t = np.arange(n) / SR
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / 8.0)
    drone = (0.55 * np.sin(2 * np.pi * 55 * t) + 0.35 * np.sin(2 * np.pi * 110 * t + 0.3) + 0.22 * np.sin(2 * np.pi * 165 * t + 1.1)
             + 0.12 * np.sin(2 * np.pi * 220 * t + 0.7) + 0.08 * np.sin(2 * np.pi * 330 * t + 2.0)) * lfo
    vento = _bp_ruido(n, 250, 1800, rng) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 11.0 + 1.3))
    cama = drone * 0.7 + vento * 0.18
    # Entrada e saída suaves.
    fade = np.clip(t / 1.5, 0, 1) * np.clip((d - t) / 1.2, 0, 1)
    cama *= fade
    # Ducking: baixa ~14 dB sob a fala e sobe nas pausas.
    ganho = 10 ** ((-14 * env) / 20)
    cama = cama * ganho

    # 3) Micro-efeitos: pulso grave (traço/carimbo) e "papel" (ruído curto) nos gestos.
    fx = np.zeros(n)

    def pulso(tt, amp=1.0):
        i = int(tt * SR)
        m = int(0.32 * SR)
        tt_ = np.arange(m) / SR
        s = np.sin(2 * np.pi * (70 - 25 * tt_ / 0.32) * tt_) * np.exp(-tt_ / 0.09)
        s += 0.35 * np.sin(2 * np.pi * 140 * tt_) * np.exp(-tt_ / 0.05)
        fx[i:i + m] += amp * s[: max(0, min(m, n - i))]

    def papel(tt, amp=0.5):
        i = int(tt * SR)
        m = int(0.14 * SR)
        s = _bp_ruido(m, 1800, 6500, rng) * np.exp(-np.arange(m) / SR / 0.04)
        fx[i:i + m] += amp * s[: max(0, min(m, n - i))]

    for nome in ("ano", "a2026", "coqueirinho", "ultima", "aberto"):
        pulso(g[nome] + 2 / FPS, 1.0)
    for nome in ("asfalto", "ritmo", "planilha", "rotina", "relogio", "atencao", "d13", "domingo", "km6", "tabatinga",
                 "dedo", "mata", "falesias", "offroad", "pedras", "subidas", "chama"):
        papel(g[nome] + 2 / FPS, 0.55)
    for nome in ("muda", "grupo"):
        pulso(g[nome] + 2 / FPS, 0.6)

    # Mix: voz em primeiro plano; cama e efeitos bem abaixo.
    cama_st = np.stack([cama * 0.98, cama * 1.02], axis=1)
    fx_st = np.stack([fx, fx], axis=1)
    mix = voz + 0.055 * cama_st + 0.06 * fx_st
    mix = (mix / max(float(np.abs(mix).max()), 1e-9) * 0.5).astype(np.float32)
    bruto = tmp / "mix-bruto.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(bruto)],
                   input=mix.tobytes(), check=True)

    # 4) Normalização em -14 LUFS com limitador (true peak ≤ -1 dBTP depois do AAC).
    lim = "alimiter=limit={:.3f}:level=false:attack=1:release=50"
    teto = 0.80
    ganho_db = LUFS_ALVO - lufs(bruto)[0]
    for _ in range(6):
        erro = LUFS_ALVO - lufs(bruto, f"volume={ganho_db:.2f}dB,{lim.format(teto)}")[0]
        if abs(erro) <= 0.15:
            break
        ganho_db += erro
    run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={ganho_db:.2f}dB,{lim.format(teto)}", "-c:a", "pcm_s24le", str(destino)])
    return teto, ganho_db


def validar_audio(mp4):
    out = run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=codec_name,profile,channels,sample_rate,bit_rate",
               "-of", "json", str(mp4)])
    a = json.loads(out)["streams"][0]
    vd = run(["ffmpeg", "-v", "info", "-i", str(mp4), "-vn", "-af", "volumedetect", "-f", "null", "-"], capturar=True)
    mean = float(re.search(r"mean_volume: (-?[\d.]+) dB", vd).group(1))
    mx = float(re.search(r"max_volume: (-?[\d.]+) dB", vd).group(1))
    i, tp = lufs(mp4)
    print(f"  {mp4.name}: {a['codec_name']} {a.get('profile')} · {a['channels']} canais · {a['sample_rate']} Hz · {int(a.get('bit_rate', 0)) // 1000} kbps")
    print(f"    volumedetect: média {mean} dB · máx {mx} dB · loudness {i} LUFS · true peak {tp} dBFS")
    return i, tp


def final():
    d = duracao_total()
    tmp = PASTA / ".tmp"
    tmp.mkdir(exist_ok=True)
    video = tmp / "video.mp4"
    quadros = tmp / "quadros"
    N = round(d * FPS)
    print(f"Capturando {N} quadros…")
    for _ in range(4):                     # retoma de onde parou se o processo cair
        r = subprocess.run(["node", str(PASTA / "captura.js"), str(PASTA / "index.html"), "quadros", str(d), str(quadros)])
        if r.returncode == 0 and len(list(quadros.glob("*.png"))) >= N:
            break
    else:
        raise SystemExit("Falha na captura (os quadros já feitos ficam em .tmp/quadros; rode --final de novo para continuar).")
    run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(quadros / "%05d.png"),
         "-vf", "noise=c0s=5:c0f=t+u:all_seed=17,vignette=angle=0.38:mode=forward",   # grão fino de filme, determinístico
         "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-tune", "film", "-pix_fmt", "yuv420p",
         "-profile:v", "high", "-level", "4.1", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
         "-r", str(FPS), str(video)])
    mixar(video, tmp)


def mixar(video, tmp):
    d = duracao_total()
    saida = PASTA / f"{NOME}.mp4"
    wav = tmp / "audio.wav"
    print("Mixando áudio…")
    audio(wav, tmp)
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
         *AUDIO_IOS, "-t", str(d), "-movflags", "+faststart", str(saida)])
    i, tp = validar_audio(saida)
    if tp > -1.0:
        print("  ATENÇÃO: true peak acima de -1 dBTP")
    import shutil
    shutil.rmtree(tmp)
    print(f"Pronto: {saida.name}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--midia", action="store_true")
    ap.add_argument("--cues", action="store_true")
    ap.add_argument("--previews", action="store_true")
    ap.add_argument("--final", action="store_true")
    ap.add_argument("--audio", action="store_true", help="refaz só o áudio sobre o vídeo do MP4 final já renderizado")
    a = ap.parse_args()
    if a.midia:
        midia()
    if a.cues:
        cues()
    if a.previews:
        previews()
    if a.final:
        final()
    if a.audio:
        tmp = PASTA / ".tmp"
        tmp.mkdir(exist_ok=True)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(PASTA / f"{NOME}.mp4"), "-map", "0:v:0", "-c:v", "copy", str(tmp / "video.mp4")])
        mixar(tmp / "video.mp4", tmp)
