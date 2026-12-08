#!/usr/bin/env python3
"""A Última Trilha do Ano · Picorelli Adventure. Reels falado com B-roll e motion tático.
9:16 · 1080x1920 · 30 fps · 120 BPM · -14 LUFS (AAC-LC 48 kHz, compatível iOS/Instagram).

A montagem (EDL) está em MONTAGEM: cada plano diz de onde vem a imagem (vídeo/foto), o trecho da fonte e o áudio.
index.html desenha o quadro com window.seek(t) a partir de .quadros/<plano>/NNNN.jpg (gerados aqui) e de cues.js.

Uso (a partir da raiz do repositório):
  python3 motion-reels/picorelli-adventure/ultima-trilha-falado/render.py --quadros    # extrai e trata os quadros
  python3 motion-reels/picorelli-adventure/ultima-trilha-falado/render.py --cues       # cues.json + cues.js
  python3 motion-reels/picorelli-adventure/ultima-trilha-falado/render.py --previews   # preview-01..06
  python3 motion-reels/picorelli-adventure/ultima-trilha-falado/render.py --final      # ultima-trilha-falado.mp4
"""
import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

PASTA = Path(__file__).resolve().parent
BASE = PASTA.parents[1] / "prova-dos-guerreiros" / "_base"      # motor da série (só leitura)
sys.path.insert(0, str(BASE))
FPS, SR, LUFS_ALVO = 30, 48000, -14.0
NOME = "ultima-trilha-falado"
M = PASTA / "midia"
ANT = 2 / FPS                       # gestos começam 2 quadros antes da palavra
AUDIO_IOS = ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
TRAT = "eq=contrast=1.06:saturation=1.06:brightness=0.0"            # contraste cinematográfico leve, cores reais

# ── Montagem ────────────────────────────────────────────────────────────────
# Cortes de fala conferidos no waveform (silencedetect) + transcrição por palavra (faster-whisper medium).
#   01-gancho: fala começa em 0,71 s; pausa 1,99–2,81 s (jump cut com punch-in); "Brasil." termina em ~9,78 s.
#   02-categorias: fala de 0,42 s a 16,30 s ("…sua categoria.").
#   03-fechamento: fala de 0,00 s a 6,82 s ("…não pode perder."); depois só vento → panorâmica muda.
A1 = [("gancho-a", "01-gancho.mov", 0.66, 2.08), ("gancho-b", "01-gancho.mov", 2.74, 9.92)]
CAT = ("categorias", "02-categorias.mov", 0.38, 16.40)
FEC = ("fechamento", "03-fechamento.mov", 0.00, 6.86)
PAN = ("panoramica", "03-fechamento.mov", 6.86, 9.86)


def montar():
    """Linha do tempo: lista de planos {id, t0, t1, tipo, fonte, de, zoom…} e trechos de voz {fonte, de, ate, t0}."""
    planos, voz, t = [], [], 0.0
    for pid, arq, de, ate in A1:
        d = ate - de
        planos.append({"id": pid, "t0": t, "t1": t + d, "tipo": "video", "fonte": arq, "de": de,
                       "zoom": [1.0, 1.0] if pid == "gancho-a" else [1.07, 1.07]})      # punch-in esconde o jump cut
        voz.append({"fonte": arq, "de": de, "ate": ate, "t0": t})
        t += d
    fim_a1 = t
    # Inserto de prova visual: a baía de Coqueirinho cobre "…mais bonitas do Brasil." (voz contínua por baixo).
    t_mais = A1[0][3] - A1[0][2] + (8.06 - A1[1][2]) - ANT
    planos[-1]["t1"] = t_mais
    planos.append({"id": "baia", "t0": t_mais, "t1": fim_a1, "tipo": "foto", "fonte": "foto-baia-coqueirinho.jpg", "zoom": [1.0, 1.06]})
    # Ato 2: B-roll sem fala, cortes secos na batida (120 BPM, a grade nasce em fim_a1).
    # PROVISÓRIO até chegar o 04-broll.mov: só fotos reais, na ordem do percurso.
    a2 = [("placa", "foto-placa-dedo-de-deus.jpg", 1.0, [1.0, 1.05], "50% 40%"),
          ("borda", "foto-borda-falesia.jpg", 1.5, [1.03, 1.0], "30% 62%"),
          ("falesias", "foto-falesias.jpg", 1.5, [1.0, 1.05], "70% 60%"),
          ("maceio", "foto-maceio-praia.jpg", 1.0, [1.05, 1.0], "50% 70%")]
    for pid, arq, d, z, o in a2:
        planos.append({"id": pid, "t0": t, "t1": t + d, "tipo": "foto", "fonte": arq, "zoom": z, "origem": o})
        t += d
    fim_a2 = t
    # Ato 3: categorias (fala contínua) + cobertura de ~1,5 s na rajada de vento (fonte 2,30–3,80 s).
    pid, arq, de, ate = CAT
    planos.append({"id": pid, "t0": t, "t1": t + (ate - de), "tipo": "video", "fonte": arq, "de": de, "zoom": [1.0, 1.0]})
    voz.append({"fonte": arq, "de": de, "ate": ate, "t0": t})
    cob0, cob1 = t + (2.30 - de), t + (3.80 - de)
    planos.append({"id": "vento", "t0": cob0, "t1": cob1, "tipo": "foto", "fonte": "foto-falesias.jpg", "zoom": [1.04, 1.0],
                   "origem": "70% 60%", "sobre": True})
    t += ate - de
    fim_a3 = t
    pid, arq, de, ate = FEC
    planos.append({"id": pid, "t0": t, "t1": t + (ate - de), "tipo": "video", "fonte": arq, "de": de, "zoom": [1.0, 1.0]})
    voz.append({"fonte": arq, "de": de, "ate": ate, "t0": t})
    t += ate - de
    fim_a4a = t
    pid, arq, de, ate = PAN
    planos.append({"id": pid, "t0": t, "t1": t + (ate - de), "tipo": "video", "fonte": arq, "de": de, "zoom": [1.0, 1.0]})
    t += ate - de
    r = lambda x: round(x, 4)
    for p in planos:
        p["t0"], p["t1"] = r(p["t0"]), r(p["t1"])
    return {"duracao": r(round(t * FPS) / FPS), "atos": [0, r(fim_a1), r(fim_a2), r(fim_a3), r(fim_a4a)], "planos": planos, "voz": voz}


def run(cmd, capturar=False):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write((r.stderr or "")[-3000:])
        raise SystemExit("Falhou: " + " ".join(map(str, cmd[:6])))
    return r.stderr if capturar else r.stdout


# ── Quadros tratados ────────────────────────────────────────────────────────
def quadros():
    mt = montar()
    raiz = PASTA / ".quadros"
    for p in mt["planos"]:
        dest = raiz / p["id"]
        if dest.exists():
            shutil.rmtree(dest)
        dest.mkdir(parents=True)
        if p["tipo"] == "foto":
            # Foto: 1296x2304 (folga para o zoom), "cover", mesmo tratamento de cor dos vídeos.
            run(["ffmpeg", "-v", "error", "-y", "-i", str(M / p["fonte"]), "-vf",
                 f"scale=1296:2304:force_original_aspect_ratio=increase:flags=lanczos,crop=1296:2304,{TRAT}", "-q:v", "2", str(dest / "0001.jpg")])
            continue
        n = round((p["t1"] - p["t0"]) * FPS)
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{p['de']:.3f}", "-i", str(M / p["fonte"]), "-an",
             "-vf", f"fps={FPS},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,{TRAT}",
             "-frames:v", str(n), "-q:v", "2", str(dest / "%04d.jpg")])
        feitos = sorted(dest.glob("*.jpg"))
        while len(feitos) < n:                      # completa a contagem repetindo o último quadro
            novo = dest / f"{len(feitos) + 1:04d}.jpg"
            novo.write_bytes(feitos[-1].read_bytes())
            feitos.append(novo)
        print(f"  {p['id']}: {n} quadros de {p['fonte']} a partir de {p['de']:.2f}s")


# ── Cues (legendas e gestos na palavra) ─────────────────────────────────────
# Texto exato do roteiro; cada bloco ancora na 1ª palavra (tempo na FONTE, conferido na transcrição).
# [colchetes] = faixa oliva com hastes.
LEGENDAS = {
    "01-gancho.mov": [(0.71, "Depois de muitos pedidos,"), (3.04, "[domingo, dia 13]"), (4.36, "é dia da [última trilha do ano]"),
                      (6.38, "e escolhemos uma das"), (7.56, "paisagens mais bonitas"), (9.30, "do Brasil.")],
    "02-categorias.mov": [(0.42, "Diferente da última etapa,"), (1.80, "Guerrilha, que a gente fez,"), (3.42, "essa é diferente também."),
                          (5.18, "Haverá duas categorias:"), (7.02, "[Categoria Alfa]:"), (8.64, "o pessoal que faz"),
                          (9.52, "o percurso correndo."), (10.48, "E a [categoria Bravo]:"), (12.40, "o pessoal que faz o percurso"),
                          (13.54, "caminhando e trotando leve."), (15.50, "Escolha a sua categoria.")],
    "03-fechamento.mov": [(0.00, "O cenário tá incrível,"), (1.66, "o percurso é fantástico."), (3.54, "Uma última trilha"),
                          (4.70, "do Picorelli Team"), (5.76, "que você não pode perder.")],
}
GESTOS_FONTE = {"alfa": ("02-categorias.mov", 7.50), "bravo": ("02-categorias.mov", 11.66), "escolha": ("02-categorias.mov", 15.50),
                "domingo": ("01-gancho.mov", 3.04), "ultima": ("01-gancho.mov", 5.28)}


def fonte_para_linha(voz, arq, ts):
    for v in voz:
        if v["fonte"] == arq and v["de"] - 0.05 <= ts <= v["ate"] + 0.05:
            return v["t0"] + max(0.0, ts - v["de"])
    raise SystemExit(f"{arq} @ {ts}s fora dos trechos de voz")


def cues():
    mt = montar()
    voz = mt["voz"]
    legs = []
    for arq, blocos in LEGENDAS.items():
        for i, (ts, txt) in enumerate(blocos):
            t0 = fonte_para_linha(voz, arq, ts) - ANT
            legs.append({"t0": round(max(0.0, t0), 3), "texto": txt, "fonte": arq})
    legs.sort(key=lambda l: l["t0"])
    # Fim de cada bloco: início do próximo, ou o fim do trecho de voz (+0,4 s).
    fins = {v["fonte"]: v["t0"] + v["ate"] - v["de"] for v in voz}
    for i, l in enumerate(legs):
        fim = fins[l["fonte"]] + 0.12
        prox = legs[i + 1]["t0"] if i + 1 < len(legs) else fim
        l["t1"] = round(min(prox, fim), 3)
    g = {k: round(fonte_para_linha(voz, a, ts) - ANT, 3) for k, (a, ts) in GESTOS_FONTE.items()}
    a = mt["atos"]
    g.update({"ato2": a[1], "ato3": a[2], "ato4": a[3], "panoramica": a[4], "lockup": round(mt["duracao"] - 2.5, 3)})
    # Batidas do ato 2 (cortes secos) = início de cada plano do B-roll.
    g["broll"] = [p["t0"] for p in mt["planos"] if a[1] <= p["t0"] < a[2]]
    dados = {"duracao": mt["duracao"], "fps": FPS, "bpm": 120, "grade_batida_s": a[1] % 0.5, "atos": a, "planos": mt["planos"],
             "voz": voz, "gestos": g, "legendas": legs}
    (PASTA / "cues.json").write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    (PASTA / "cues.js").write_text("// Gerado por render.py --cues a partir de cues.json. Não editar à mão.\nwindow.CUES = "
                                   + json.dumps({k: dados[k] for k in ("duracao", "planos", "gestos", "legendas")}, ensure_ascii=False) + ";\n",
                                   encoding="utf-8")
    print(f"cues.json · duração {mt['duracao']} s · atos {a}")
    for p in mt["planos"]:
        print(f"  plano {p['id']:<11} {p['t0']:6.2f}–{p['t1']:6.2f}  {p['fonte']}" + (f" @ {p['de']:.2f}s" if 'de' in p else ""))
    for l in legs:
        print(f"  legenda {l['t0']:6.2f}–{l['t1']:6.2f}  {l['texto']}")
    print("  gestos:", {k: v for k, v in g.items() if k != "broll"}, "· batidas B-roll:", g["broll"])


# ── Captura ─────────────────────────────────────────────────────────────────
PREVIEWS = {"01-gancho": 4.75, "02-broll": 10.6, "03-alfa": 21.6, "04-bravo": 25.9, "05-fechamento": 33.6, "06-cta": 39.4}


def previews():
    for nome, t in PREVIEWS.items():
        run(["node", str(PASTA / "captura.js"), str(PASTA / "index.html"), "png", f"{t:.3f}", str(PASTA / f"preview-{nome}")])
        (PASTA / f"preview-{nome}-01.png").rename(PASTA / f"preview-{nome}.png")
    print("Previews: " + " · ".join(f"preview-{n}.png ({t}s)" for n, t in PREVIEWS.items()))


# ── Áudio ───────────────────────────────────────────────────────────────────
def lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-vn", "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


def ler(arquivo):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(arquivo), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


VOZ_FILTRO = ("highpass=f=90,afftdn=nr=10:nf=-32:tn=1,"                       # vento: redução moderada, sem robotizar
              "equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.0:g=2.5,"  # menos embolado, mais presença
              "deesser=i=0.2,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=2")


def audio(destino, tmp):
    import trilha
    mt = montar()
    d = mt["duracao"]
    n = int(round(d * SR))
    voz = np.zeros((n, 2))
    # Cada trecho: filtrado e nivelado em -18 LUFS (os 3 clipes com o mesmo nível), com micro-fades de 15 ms.
    for k, v in enumerate(mt["voz"]):
        bruto = tmp / f"voz{k}.wav"
        run(["ffmpeg", "-v", "error", "-y", "-ss", f"{v['de']:.3f}", "-to", f"{v['ate']:.3f}", "-i", str(M / v["fonte"]), "-vn",
             "-af", VOZ_FILTRO, "-ac", "2", "-ar", str(SR), str(bruto)])
        g = -18.0 - lufs(bruto)[0]
        x = ler(bruto) * (10 ** (g / 20))
        f = int(0.015 * SR)
        x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(round(v["t0"] * SR))
        m = min(len(x), n - i)
        voz[i:i + m] += x[:m]
    # Cama tática 120 BPM (motor da série) com impactos nos cortes e nas entradas dos cards.
    g = json.loads((PASTA / "cues.json").read_text(encoding="utf-8"))["gestos"]
    cortes = [0] + mt["atos"][1:] + g["broll"][1:]
    extras = [g["alfa"] + ANT, g["bravo"] + ANT, g["escolha"] + ANT, g["lockup"]]
    cama = trilha.gerar(d, sorted(set(round(c, 3) for c in cortes)), [], modo="completa", base_dir=BASE, extras=extras,
                        batida_de=mt["atos"][1] % 0.5).astype(np.float64)
    # Ducking: ~-20 dB relativo sob a fala; sobe no ato 2 (B-roll) e na panorâmica final.
    env = np.abs(voz.mean(axis=1))
    jan = int(0.03 * SR)
    env = np.sqrt(np.convolve(env ** 2, np.ones(jan) / jan, mode="same"))
    env = np.clip(env / (np.percentile(env[env > 0], 90) + 1e-9) * 2.5, 0, 1)
    k = int(0.3 * SR)
    env = np.clip(np.convolve(env, np.hanning(k) / np.hanning(k).sum(), mode="same"), 0, 1)
    t = np.arange(n) / SR
    sobe = ((t >= mt["atos"][1]) & (t < mt["atos"][2])) | (t >= mt["atos"][4])
    base_db = np.where(sobe, -6.0, -15.0)                       # cama sem fala: mais presente no B-roll e no final
    ganho = 10 ** ((base_db - 11.0 * env) / 20)
    suav = int(0.25 * SR)
    ganho = np.convolve(ganho, np.hanning(suav) / np.hanning(suav).sum(), mode="same")
    mix = voz + cama * ganho[:, None] * 0.9
    mix = (mix / max(float(np.abs(mix).max()), 1e-9) * 0.5).astype(np.float32)
    bruto = tmp / "mix-bruto.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(bruto)],
                   input=mix.tobytes(), check=True)
    lim = "alimiter=limit={:.3f}:level=false:attack=1:release=50"
    teto, ganho_db = 0.80, LUFS_ALVO - lufs(bruto)[0]
    for _ in range(6):
        erro = LUFS_ALVO - lufs(bruto, f"volume={ganho_db:.2f}dB,{lim.format(teto)}")[0]
        if abs(erro) <= 0.15:
            break
        ganho_db += erro
    run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={ganho_db:.2f}dB,{lim.format(teto)}", "-c:a", "pcm_s24le", str(destino)])


def validar(mp4):
    out = run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,profile,width,height,r_frame_rate,pix_fmt,"
               "channels,sample_rate,bit_rate:format=duration", "-of", "json", str(mp4)])
    info = json.loads(out)
    vd = run(["ffmpeg", "-v", "info", "-i", str(mp4), "-vn", "-af", "volumedetect", "-f", "null", "-"], capturar=True)
    mean = float(re.search(r"mean_volume: (-?[\d.]+) dB", vd).group(1))
    mx = float(re.search(r"max_volume: (-?[\d.]+) dB", vd).group(1))
    i, tp = lufs(mp4)
    for s in info["streams"]:
        print("  " + " · ".join(f"{k}={v}" for k, v in s.items() if k != "disposition"))
    print(f"  duração {float(info['format']['duration']):.3f} s · volumedetect média {mean} dB · máx {mx} dB · {i} LUFS · true peak {tp} dBTP")
    return i, tp


def final():
    mt = montar()
    d = mt["duracao"]
    tmp = PASTA / ".tmp"
    tmp.mkdir(exist_ok=True)
    qd = tmp / "quadros"
    N = round(d * FPS)
    print(f"Capturando {N} quadros…")
    for _ in range(4):
        r = subprocess.run(["node", str(PASTA / "captura.js"), str(PASTA / "index.html"), "quadros", str(d), str(qd)])
        if r.returncode == 0 and len(list(qd.glob("*.png"))) >= N:
            break
    else:
        raise SystemExit("Falha na captura (quadros feitos ficam em .tmp/quadros; rode --final de novo para continuar).")
    video = tmp / "video.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(qd / "%05d.png"),
         "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1",
         "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-r", str(FPS), str(video)])
    wav = tmp / "audio.wav"
    print("Mixando áudio…")
    audio(wav, tmp)
    saida = PASTA / f"{NOME}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
         *AUDIO_IOS, "-t", str(d), "-movflags", "+faststart", str(saida)])
    print("Validação:")
    validar(saida)
    shutil.rmtree(tmp)
    print(f"Pronto: {saida.name}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for o in ("quadros", "cues", "previews", "final", "audio"):
        ap.add_argument(f"--{o}", action="store_true")
    a = ap.parse_args()
    if a.quadros:
        quadros()
    if a.cues:
        cues()
    if a.previews:
        previews()
    if a.audio:                              # só o áudio, para conferir a mixagem: .tmp/audio-teste.wav
        tmp = PASTA / ".tmp"; tmp.mkdir(exist_ok=True)
        audio(tmp / "audio-teste.wav", tmp)
        print("Áudio de teste:", tmp / "audio-teste.wav", lufs(tmp / "audio-teste.wav"))
    if a.final:
        final()
