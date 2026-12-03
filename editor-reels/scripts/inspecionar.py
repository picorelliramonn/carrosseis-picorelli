#!/usr/bin/env python3
"""Inspeciona o vídeo bruto: duração, resolução, áudio, prints e posição do rosto.

Uso: python3 editor-reels/scripts/inspecionar.py editor-reels/entrada/video.mp4
Saída: editor-reels/saida/<video>/inspecao/ (inspecao.json + prints + prévia do recorte 9:16)
"""
import argparse
import statistics
import subprocess
from pathlib import Path

import comum as C


def frame(video, t, destino, largura=None):
    vf = [] if largura is None else ["-vf", f"scale={largura}:-2"]
    C.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1", *vf, "-q:v", "3", str(destino)])


def detectar_rosto(video, info, n=12):
    """Mediana do centro do rosto (0–1) em n quadros. Sem OpenCV ou sem rosto → centro-alto."""
    padrao = {"x": 0.5, "y": 0.40, "w": 0.0, "h": 0.0, "detectado_em": 0, "amostras": n, "metodo": "padrão (centro-alto)"}
    if not C.tem("cv2"):
        return padrao
    import cv2
    import numpy as np
    casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    w, h, dur = info["largura"], info["altura"], max(info["duracao"], 0.1)
    xs, ys, ws, hs = [], [], [], []
    for i in range(n):
        t = dur * (i + 0.5) / n
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
                            "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True)
        if len(r.stdout) != w * h:
            continue
        img = np.frombuffer(r.stdout, dtype=np.uint8).reshape(h, w)
        faces = casc.detectMultiScale(img, scaleFactor=1.1, minNeighbors=6, minSize=(int(min(w, h) * 0.08),) * 2)
        if len(faces):
            fx, fy, fw, fh = max(faces, key=lambda f: f[2] * f[3])
            xs.append((fx + fw / 2) / w); ys.append((fy + fh / 2) / h); ws.append(fw / w); hs.append(fh / h)
    if not xs:
        return padrao
    return {"x": round(statistics.median(xs), 4), "y": round(statistics.median(ys), 4),
            "w": round(statistics.median(ws), 4), "h": round(statistics.median(hs), 4),
            "detectado_em": len(xs), "amostras": n, "metodo": "OpenCV Haar (mediana)"}


def recorte(info, rosto, zoom=1.0):
    """Recorte 9:16 ('cover') centrado no rosto, sem sair do quadro. Retorna (escala, x, y)."""
    w, h = info["largura"], info["altura"]
    s = max(C.W / w, C.H / h) * zoom
    sw, sh = w * s, h * s
    cx, cy = rosto["x"] * sw, rosto["y"] * sh
    # Rosto um pouco acima do centro: na altura ~38% da tela (longe das legendas e da zona inferior).
    x = min(max(cx - C.W / 2, 0), sw - C.W)
    y = min(max(cy - C.H * 0.38, 0), sh - C.H)
    return s, x, y


def previa_enquadramento(video, t, info, rosto, destino):
    """Print do recorte 9:16 com as áreas proibidas marcadas em vermelho translúcido."""
    s, x, y = recorte(info, rosto)
    sw, sh = round(info["largura"] * s / 2) * 2, round(info["altura"] * s / 2) * 2
    guias = (f"drawbox=x=0:y=0:w={C.W}:h={C.SAFE_TOP}:color=red@0.28:t=fill,"
             f"drawbox=x=0:y={C.H - C.SAFE_BOTTOM}:w={C.W}:h={C.SAFE_BOTTOM}:color=red@0.28:t=fill,"
             f"drawbox=x={C.W - C.SAFE_RIGHT}:y=0:w={C.SAFE_RIGHT}:h={C.H}:color=red@0.28:t=fill")
    C.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1",
           "-vf", f"scale={sw}:{sh},crop={C.W}:{C.H}:{x:.0f}:{y:.0f},{guias},scale=540:-2", "-q:v", "3", str(destino)])


def inspecionar(video: Path) -> dict:
    info = C.ffprobe(video)
    pasta = C.pasta_saida(video) / "inspecao"
    pasta.mkdir(parents=True, exist_ok=True)
    rosto = detectar_rosto(video, info)
    prints = []
    for i, frac in enumerate((0.1, 0.5, 0.9), 1):
        t = info["duracao"] * frac
        bruto, prev = pasta / f"print-{i:02d}-bruto.jpg", pasta / f"print-{i:02d}-recorte-9x16.jpg"
        frame(video, t, bruto, largura=720)
        previa_enquadramento(video, t, info, rosto, prev)
        prints += [str(bruto), str(prev)]
    dados = {"info": info, "rosto": rosto, "prints": prints, "ferramentas": C.ferramentas()}
    C.salvar_json(pasta / "inspecao.json", dados)
    return dados


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video", type=Path)
    a = ap.parse_args()
    d = inspecionar(a.video)
    i, r = d["info"], d["rosto"]
    aud = i["audio"]
    print(f"Vídeo: {i['largura']}x{i['altura']} · {i['fps']} fps · {i['duracao']:.2f}s · rotação {i['rotacao']}°")
    txt_audio = "sem áudio" if not aud else "{} {}ch {} Hz".format(aud["codec"], aud["canais"], aud["taxa"])
    print(f"Áudio: {txt_audio}")
    print(f"Rosto: {r['metodo']} · centro ({r['x']:.2f}, {r['y']:.2f}) · detectado em {r['detectado_em']}/{r['amostras']} quadros")
    print(f"Prints em: {C.pasta_saida(a.video) / 'inspecao'}")
