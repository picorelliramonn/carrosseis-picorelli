#!/usr/bin/env python3
"""Render reutilizável da série PROVA DOS GUERREIROS (Reels 1080x1920, 30 fps, 120 BPM, -14 LUFS).

Cada episódio é uma pasta com index.html (window.seek) e episodio.json:
  {"nome": "ep01-prova-01", "duracao": 28.0, "cortes": [0, 4, 9, 13, 19, 24.5], "previews": [3.2, 8.2, …]}

Uso:
  python3 motion-reels/prova-dos-guerreiros/_base/render.py motion-reels/prova-dos-guerreiros/ep01-prova-01 --previews
  python3 motion-reels/prova-dos-guerreiros/_base/render.py motion-reels/prova-dos-guerreiros/ep01-prova-01 --final
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

BASE = Path(__file__).resolve().parent
BPM, FPS, LUFS = 120, 30, -14.0
BEAT = 60 / BPM
LIMITADOR = "alimiter=limit=0.86:level=false:attack=1:release=50"


def run(cmd, capturar=False):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:]); raise SystemExit("Falhou: " + " ".join(map(str, cmd[:5])))
    return r.stderr if capturar else None


def lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


def gerar_audio(ep, destino_bruto, destino):
    """Trilha própria 120 BPM, sutil e grave: bumbo em cada batida (acento no tempo 1), sub 55 Hz
    e um impacto mais grave em cada corte de cena. Normalizada a -14 LUFS com limitador (≤ -1 dBTP)."""
    d = ep["duracao"]
    kick = (f"sin(2*PI*(45*mod(t,{BEAT}) + 45*0.035*(1-exp(-mod(t,{BEAT})/0.035))))"
            f"*exp(-mod(t,{BEAT})/0.11)*(1-exp(-mod(t,{BEAT})/0.002))*if(lt(mod(t,{BEAT * 4}),{BEAT}),1.0,0.6)")
    sub = f"0.09*sin(2*PI*55*t)*(0.75+0.25*cos(2*PI*t/{BEAT * 2}))"
    hits = "+".join(f"0.5*if(gte(t,{c}),1,0)*exp(-(t-{c})/0.35)*sin(2*PI*38*(t-{c}))" for c in ep.get("cortes", [])[1:]) or "0"
    expr = f"0.5*{kick}+{sub}+{hits}"
    fade = f"afade=t=in:d=0.05,afade=t=out:st={d - 0.6:.2f}:d=0.6"
    run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"aevalsrc=exprs='{expr}|{expr}':s=48000:d={d}",
         "-af", f"lowpass=f=180,highpass=f=28,{fade}", "-c:a", "pcm_s24le", str(destino_bruto)])
    ganho = LUFS - lufs(destino_bruto)[0]
    for _ in range(4):
        erro = LUFS - lufs(destino_bruto, f"volume={ganho:.2f}dB,{LIMITADOR}")[0]
        if abs(erro) <= 0.15:
            break
        ganho += erro
    run(["ffmpeg", "-v", "error", "-y", "-i", str(destino_bruto), "-af", f"volume={ganho:.2f}dB,{LIMITADOR}", "-c:a", "pcm_s24le", str(destino)])
    return lufs(destino)


def preparar_fundos(pasta, ep):
    """Extrai os quadros (30 fps, 9:16 preenchido, sem áudio) dos vídeos de fundo, já com o tratamento
    da série: leve dessaturação + contraste. A película escura é aplicada no HTML.
    episodio.json → "fundos": {"c1": {"video": "corrida.mp4", "inicio": 0.0, "duracao": 4.0}, …}"""
    for nome, cfg in (ep.get("fundos") or {}).items():
        dest = pasta / ".frames-video" / nome
        n = round(cfg["duracao"] * FPS)
        if dest.exists() and len(list(dest.glob("*.jpg"))) >= n:
            continue
        dest.mkdir(parents=True, exist_ok=True)
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(cfg["inicio"]), "-i", str(pasta / cfg["video"]), "-t", str(cfg["duracao"]), "-an",
             "-vf", "fps=30,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,eq=saturation=0.55:contrast=1.08:brightness=-0.02",
             "-frames:v", str(n), "-q:v", "3", str(dest / "%04d.jpg")])


def previews(pasta, ep):
    preparar_fundos(pasta, ep)
    ts = ",".join(f"{t:.3f}" for t in ep["previews"])
    run(["node", str(BASE / "captura.js"), str(pasta / "index.html"), "png", ts, str(pasta / "preview")])
    print("Previews:", ", ".join(f"preview-{i + 1:02d}.png ({t}s)" for i, t in enumerate(ep["previews"])))


def final(pasta, ep):
    nome, d = ep["nome"], ep["duracao"]
    preparar_fundos(pasta, ep)
    tmp = pasta / ".tmp"; tmp.mkdir(exist_ok=True)
    video = tmp / "video.mp4"
    print("Capturando quadros…")
    cap = subprocess.Popen(["node", str(BASE / "captura.js"), str(pasta / "index.html"), "stream", str(d)], stdout=subprocess.PIPE)
    enc = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "png", "-i", "-",
                          "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-tune", "animation", "-pix_fmt", "yuv420p",
                          "-profile:v", "high", "-level", "4.1", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                          "-r", str(FPS), str(video)], stdin=cap.stdout)
    cap.wait()
    if cap.returncode or enc.returncode:
        raise SystemExit("Falha na captura/encode.")
    i, pk = gerar_audio(ep, tmp / "bruto.wav", tmp / "audio.wav")
    saida = pasta / f"{nome}.mp4"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(tmp / "audio.wav"), "-map", "0:v", "-map", "1:a",
         "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", str(d), "-movflags", "+faststart", str(saida)])
    fi, fpk = lufs(saida)
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    print(f"Pronto: {saida} · {d}s · áudio {fi} LUFS · true peak {fpk} dBFS")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episodio", type=Path)
    ap.add_argument("--previews", action="store_true")
    ap.add_argument("--final", action="store_true")
    a = ap.parse_args()
    ep = json.loads((a.episodio / "episodio.json").read_text(encoding="utf-8"))
    if a.previews or not a.final:
        previews(a.episodio, ep)
    if a.final:
        final(a.episodio, ep)
