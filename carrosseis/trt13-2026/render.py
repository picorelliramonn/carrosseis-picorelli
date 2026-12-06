#!/usr/bin/env python3
"""Carrossel TRT13 2026 — previews e MP4 finais (1080x1350, 30 fps, H.264 yuv420p, +faststart).

  python3 carrosseis/trt13-2026/render.py --previews        → preview-01.png … preview-08.png
  python3 carrosseis/trt13-2026/render.py --final [01 02…]  → slide-01.mp4 … slide-08.mp4

Sem trilha: cada MP4 leva uma faixa AAC silenciosa (estéreo 48 kHz), pronta para receber a música do Instagram.
"""
import json
import subprocess
import sys
from pathlib import Path

PASTA = Path(__file__).resolve().parent
FPS = 30
# slide: (duração em s, tempos dos previews)
SLIDES = {
    "01": (5.5, {"preview-01.png": 5.2}),
    "02": (5.5, {"preview-02.png": 5.2}),
    "03": (6.0, {"preview-03.png": 5.7}),
    "04": (6.0, {"preview-04.png": 5.7}),
    "05": (6.0, {"preview-05.png": 5.7}),
    "06": (6.5, {"preview-06.png": 6.2}),
    "07": (6.0, {"preview-07.png": 5.7}),
    "08": (5.5, {"preview-08.png": 5.2}),
}


def run(cmd, **kw):
    r = subprocess.run(cmd, **kw)
    if r.returncode:
        raise SystemExit("Falhou: " + " ".join(map(str, cmd[:4])))
    return r


def previews():
    for n, (_, pv) in SLIDES.items():
        html = PASTA / "slides" / f"slide-{n}.html"
        run(["node", str(PASTA / "captura.js"), str(html), "png", ",".join(str(t) for t in pv.values()),
             ",".join(str(PASTA / k) for k in pv)])
        print(f"slide-{n}: " + ", ".join(f"{k} ({t}s)" for k, t in pv.items()))


def final(sel):
    for n, (dur, _) in SLIDES.items():
        if sel and n not in sel:
            continue
        html, saida = PASTA / "slides" / f"slide-{n}.html", PASTA / f"slide-{n}.mp4"
        cap = subprocess.Popen(["node", str(PASTA / "captura.js"), str(html), "stream", str(dur)], stdout=subprocess.PIPE)
        enc = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "png", "-i", "-",
                              "-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000",
                              "-map", "0:v:0", "-map", "1:a:0", "-t", str(dur),
                              "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-tune", "film", "-pix_fmt", "yuv420p",
                              "-profile:v", "high", "-level", "4.1", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                              "-r", str(FPS), "-c:a", "aac", "-profile:a", "aac_low", "-b:a", "128k", "-ar", "48000", "-ac", "2",
                              "-movflags", "+faststart", str(saida)], stdin=cap.stdout)
        cap.wait()
        if cap.returncode or enc.returncode:
            raise SystemExit(f"Falha no slide-{n}")
        info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                                          "stream=codec_name,profile,width,height,pix_fmt,r_frame_rate:format=duration,size",
                                          "-of", "json", str(saida)], capture_output=True, text=True).stdout)
        v = [s for s in info["streams"] if s.get("width")][0]
        a = [s for s in info["streams"] if not s.get("width")][0]
        print(f"slide-{n}.mp4: {v['codec_name']} {v['profile']} {v['width']}x{v['height']} {v['pix_fmt']} {v['r_frame_rate']} · "
              f"áudio {a['codec_name']} (silencioso) · {float(info['format']['duration']):.2f}s · {int(info['format']['size']) / 1e6:.1f} MB")


if __name__ == "__main__":
    if "--final" in sys.argv:
        final([a for a in sys.argv[1:] if a.isdigit()])
    else:
        previews()
