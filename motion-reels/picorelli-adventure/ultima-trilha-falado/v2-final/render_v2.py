#!/usr/bin/env python3
"""A Última Trilha do Ano · v2 (narrada). 9:16 · 1080x1920 · 30 fps · -14 LUFS · H.264 yuv420p · AAC-LC 48 kHz.

Ato 1 = fala original de 01-gancho.mov (limpa). Atos 2–4 = áudio original MUDO + narracao-meio.m4a tratada (audio_v2.py)
+ sound design de impacto (sem bateria, sem música: espaço livre para a trilha do Instagram).
A imagem segue as palavras da narração (transcricao-narracao-meio.json).

  python3 render_v2.py --gpx      # gpx/*.gpx → rota.json (traçado real + altimetria)
  python3 render_v2.py --quadros  # extrai e trata os quadros (.quadros/)
  python3 render_v2.py --cues     # cues.json + cues.js
  python3 render_v2.py --previews # preview-01..06
  python3 render_v2.py --final    # ultima-trilha-v2.mp4
"""
import argparse
import importlib.util
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

P = Path(__file__).resolve().parent
V1 = P.parent
spec = importlib.util.spec_from_file_location("v1", V1 / "render.py")
v1 = importlib.util.module_from_spec(spec); spec.loader.exec_module(v1)        # reaproveita Ato 1, funções de áudio e validação
sys.path.insert(0, str(P))
import audio_v2 as av                                                           # noqa: E402

FPS, SR = 30, 48000
M = V1 / "midia"
NOME = "ultima-trilha-v2"
ANT = 2 / FPS
TRAT = v1.TRAT
NARR_EM = 8.90                     # 1ª palavra da narração ("Mais", 3,48 s no arquivo) entra em 8,90 s
OFF = NARR_EM - 3.48               # narração → linha do tempo
FIM = 46.5


def T(n):                          # tempo da narração → linha do tempo
    return round(n + OFF, 3)


def montar():
    a1 = v1.montar()["planos"][:3]                       # gancho-a, gancho-b, baia (v1, aprovado)
    fa1 = a1[-1]["t1"]                                   # 8,60
    w = av.tempos_narracao()
    fala = json.loads((P / "transcricao-narracao-meio.json").read_text(encoding="utf-8"))
    pal = [x for s in fala for x in s["palavras"]]
    cat = lambda depois: next(x["t0"] for x in pal if x["t0"] >= depois and x["w"].lower().startswith("categoria"))
    t_dif, t_alfa, t_bravo = T(w["diferente"]) - 0.10, T(cat(21.0)) - ANT, T(cat(25.0)) - ANT
    t_cen, t_esc = T(fala[6]["palavras"][0]["t0"]) - ANT, T(w["escolha"]) - ANT
    t_pan = 41.60
    V = lambda pid, arq, t0, t1, de, z=(1.0, 1.0), o=None, **kw: dict(id=pid, tipo="video", fonte=arq, t0=round(t0, 4), t1=round(t1, 4),
                                                                      de=de, zoom=list(z), **({"origem": o} if o else {}), **kw)
    F3, C2 = "03-fechamento.mov", "02-categorias.mov"
    planos = a1 + [
        dict(id="mapa", tipo="mapa", t0=fa1, t1=round(t_dif, 4)),
        # ação: caminhada em direção à câmera, 2 cortes com punch-in (sem fotos paradas)
        V("acao-1", F3, t_dif, t_dif + 1.5, 3.86, (1.0, 1.04), "50% 50%"),
        V("acao-2", F3, t_dif + 1.5, t_dif + 3.0, 5.36, (1.16, 1.2), "50% 46%"),
        # topo da falésia (mudo, escurecido); "duas categorias" cai no movimento de boca original (fonte 5,76 s)
        V("topo", C2, t_dif + 3.0, t_alfa, 5.76 - (T(w["duas"]) - (t_dif + 3.0)), (1.0, 1.03), "50% 45%", escuro=0.30),
        V("alpha", C2, t_alfa, t_bravo, 7.22 - ANT, (1.08, 1.08), "50% 42%", escuro=0.34),
        V("bravo", C2, t_bravo, t_cen, 11.24 - ANT, (1.0, 1.03), "50% 45%", escuro=0.34),
        # "O cenário está incrível…": a fala original diz o mesmo texto (fonte 0,00 s) → boca casa com a narração
        V("cenario", F3, t_cen, t_esc, 0.0 + ANT, (1.0, 1.0)),
        V("escolha", C2, t_esc, t_pan, 15.50 - 0.25, (1.04, 1.06), "50% 45%", escuro=0.55),
        V("panoramica", F3, t_pan, FIM, 6.86),
    ]
    return {"duracao": FIM, "planos": planos, "tempos": {k: T(v) for k, v in w.items()},
            "marcos": {"mapa": fa1, "acao": round(t_dif, 3), "alpha": round(t_alfa, 3), "bravo": round(t_bravo, 3),
                       "cenario": round(t_cen, 3), "escolha": round(t_esc, 3), "panoramica": t_pan}}


# ── GPX → rota.json ─────────────────────────────────────────────────────────
DEDO = (-7.3270, -34.7989)


def gpx():
    arqs = sorted((P / "gpx").glob("*.gpx"))
    if not arqs:
        raise SystemExit("Falta o GPX em v2-final/gpx/ (Wikiloc → Baixar → GPX).")
    txt = arqs[0].read_text(encoding="utf-8", errors="ignore")
    txt = re.sub(r"<!--.*?-->", "", txt, flags=re.S)                     # ignora comentários internos do arquivo
    pts = []
    for m in re.finditer(r"<trkpt[^>]*?lat=\"([-\d.]+)\"[^>]*?lon=\"([-\d.]+)\"[^>]*?>(.*?)</trkpt>", txt, flags=re.S):
        ele = re.search(r"<ele>([-\d.]+)</ele>", m.group(3))
        pts.append((float(m.group(1)), float(m.group(2)), float(ele.group(1)) if ele else 0.0))
    if not pts:   # lon antes de lat
        for m in re.finditer(r"<trkpt[^>]*?lon=\"([-\d.]+)\"[^>]*?lat=\"([-\d.]+)\"[^>]*?>(.*?)</trkpt>", txt, flags=re.S):
            ele = re.search(r"<ele>([-\d.]+)</ele>", m.group(3))
            pts.append((float(m.group(2)), float(m.group(1)), float(ele.group(1)) if ele else 0.0))
    lat0 = sum(p[0] for p in pts) / len(pts)
    kx, ky = 111320 * math.cos(math.radians(lat0)), 110540
    xy = [((lo - pts[0][1]) * kx, -(la - pts[0][0]) * ky) for la, lo, _ in pts]     # metros, norte para cima
    dist = [0.0]
    for a, b in zip(xy, xy[1:]):
        dist.append(dist[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    ele = np.array([p[2] for p in pts])
    eles = np.convolve(np.pad(ele, 3, mode="edge"), np.ones(7) / 7, mode="valid")      # ganho sem ruído de GPS
    ganho = float(np.clip(np.diff(eles), 0, None).sum())
    dx, dy = (DEDO[1] - pts[0][1]) * kx, -(DEDO[0] - pts[0][0]) * ky
    i_dedo = int(np.argmin([math.hypot(x - dx, y - dy) for x, y in xy]))
    i_alto = int(np.argmax(ele))
    d = {"n": len(pts), "xy": [[round(x, 1), round(y, 1)] for x, y in xy], "dist": [round(v, 1) for v in dist],
         "ele": [round(v, 1) for v in ele], "dist_km": round(dist[-1] / 1000, 2), "ele_min": round(float(ele.min()), 1),
         "ele_max": round(float(ele.max()), 1), "ganho_m": round(ganho), "i_dedo": i_dedo, "i_alto": i_alto,
         "dedo_dist_m": round(math.hypot(xy[i_dedo][0] - dx, xy[i_dedo][1] - dy), 1)}
    (P / "rota.json").write_text(json.dumps(d), encoding="utf-8")
    print(f"GPX {arqs[0].name}: {d['n']} pontos · {d['dist_km']} km · {d['ele_min']}→{d['ele_max']} m · +{d['ganho_m']} m"
          f" · Dedo de Deus no ponto {i_dedo} (a {d['dedo_dist_m']} m da coordenada) · ponto mais alto {i_alto}")


# ── Quadros ─────────────────────────────────────────────────────────────────
def quadros():
    mt = montar()
    raiz = P / ".quadros"
    for p in mt["planos"]:
        if p["tipo"] == "mapa":
            continue
        dest = raiz / p["id"]
        if dest.exists():
            shutil.rmtree(dest)
        dest.mkdir(parents=True)
        if p["tipo"] == "foto":
            v1.run(["ffmpeg", "-v", "error", "-y", "-i", str(M / p["fonte"]), "-vf",
                    f"scale=1296:2304:force_original_aspect_ratio=increase:flags=lanczos,crop=1296:2304,{TRAT}", "-q:v", "2", str(dest / "0001.jpg")])
            continue
        n = round((p["t1"] - p["t0"]) * FPS)
        v1.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, p['de']):.3f}", "-i", str(M / p["fonte"]), "-an",
                "-vf", f"fps={FPS},scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,{TRAT}",
                "-frames:v", str(n), "-q:v", "2", str(dest / "%04d.jpg")])
        feitos = sorted(dest.glob("*.jpg"))
        while len(feitos) < n:
            novo = dest / f"{len(feitos) + 1:04d}.jpg"
            novo.write_bytes(feitos[-1].read_bytes()); feitos.append(novo)
        print(f"  {p['id']}: {n} quadros de {p['fonte']} @ {p['de']:.2f}s")
    # micro-cards dos waypoints (fotos reais, 600 px de largura)
    mc = raiz / "cards"; mc.mkdir(parents=True, exist_ok=True)
    for nome, arq in {"falesias": "foto-falesias.jpg", "dedo": "foto-placa-dedo-de-deus.jpg", "mirante": "foto-borda-falesia.jpg"}.items():
        src = P / "midia" / arq if (P / "midia" / arq).exists() else M / arq
        v1.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-vf", f"scale=600:-2:flags=lanczos,{TRAT}", "-q:v", "2", str(mc / f"{nome}.jpg")])


# ── Cues ────────────────────────────────────────────────────────────────────
# Blocos de legenda (texto falado na narração, grafia da marca), ancorados na 1ª palavra (tempo no arquivo da narração).
LEG_NARR = [(3.48, "Mais de três quilômetros"), (5.52, "pelo [Circuito das Falésias],"), (7.92, "chegando em Coqueirinho,"),
            (9.30, "passando pelo Dedo de Deus,"), (11.50, "Mirante das Tartarugas."), (14.68, "Diferente da última trilha"),
            (16.22, "que realizamos,"), (17.54, "a [Etapa Guerrilha],"), (18.92, "desta vez vamos ter"), (19.98, "[duas categorias]."),
            (21.90, "Categoria Alpha,"), (23.32, "para quem realiza"), (24.34, "o percurso correndo."), (25.56, "Categoria Bravo,"),
            (27.08, "para quem faz o percurso"), (28.98, "caminhando."), (30.44, "O cenário está incrível"),
            (31.84, "e o percurso é fantástico.")]           # "Escolha sua categoria…" vira headline/lockup (sem legenda)
LEG_GANCHO = [x for x in v1.LEGENDAS["01-gancho.mov"]]


def cues():
    mt = montar()
    legs = []
    voz_a1 = v1.montar()["voz"][:2]
    for ts, txt in LEG_GANCHO:
        legs.append({"t0": round(max(0.0, v1.fonte_para_linha(voz_a1, "01-gancho.mov", ts) - ANT), 3), "texto": txt})
    for ts, txt in LEG_NARR:
        legs.append({"t0": round(T(ts) - ANT, 3), "texto": txt})
    legs.sort(key=lambda l: l["t0"])
    fala = json.loads((P / "transcricao-narracao-meio.json").read_text(encoding="utf-8"))
    fins = [T(x["t1"]) for s in fala for x in s["palavras"]] + [v1.montar()["atos"][1] - 0.02]   # fim de cada palavra
    for i, l in enumerate(legs):
        prox = legs[i + 1]["t0"] if i + 1 < len(legs) else mt["marcos"]["escolha"]
        ult = max([f for f in fins if l["t0"] < f <= prox + ANT] or [prox])            # última palavra do bloco
        l["t1"] = round(min(prox, ult + 0.35, mt["marcos"]["escolha"], mt["marcos"]["mapa"] if l["t0"] < mt["marcos"]["mapa"] else 1e9), 3)
    g = dict(mt["tempos"]); g.update(mt["marcos"])
    rota = json.loads((P / "rota.json").read_text()) if (P / "rota.json").exists() else None
    dados = {"duracao": mt["duracao"], "fps": FPS, "narracao_offset_s": round(OFF, 3), "planos": mt["planos"], "gestos": g, "legendas": legs}
    (P / "cues.json").write_text(json.dumps(dados, ensure_ascii=False, indent=1), encoding="utf-8")
    (P / "cues.js").write_text("// Gerado por render_v2.py --cues. Não editar à mão.\nwindow.CUES = " + json.dumps(dados, ensure_ascii=False)
                               + ";\nwindow.ROTA = " + json.dumps(rota) + ";\n", encoding="utf-8")
    print(f"cues.json · {mt['duracao']} s · narração +{OFF:.2f} s")
    for p in mt["planos"]:
        print(f"  {p['id']:<11} {p['t0']:6.2f}–{p['t1']:6.2f}  {p.get('fonte', '')}" + (f" @ {p['de']:.2f}s" if "de" in p else ""))
    for l in legs:
        print(f"  legenda {l['t0']:6.2f}–{l['t1']:6.2f}  {l['texto']}")
    print("  gestos:", g)


# ── Áudio ───────────────────────────────────────────────────────────────────
def audio(destino, tmp):
    mt = montar()
    n = int(round(FIM * SR))
    mix = np.zeros((n, 2))
    # Ato 1: fala original do gancho (mesma cadeia da v1), nivelada em -18 LUFS
    for k, v in enumerate(v1.montar()["voz"][:2]):
        bruto = tmp / f"gancho{k}.wav"
        v1.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{v['de']:.3f}", "-to", f"{v['ate']:.3f}", "-i", str(M / v["fonte"]), "-vn",
                "-af", v1.VOZ_FILTRO, "-ac", "2", "-ar", str(SR), str(bruto)])
        x = v1.ler(bruto) * 10 ** ((-18.0 - v1.lufs(bruto)[0]) / 20)
        f = int(0.015 * SR); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]
        i = int(round(v["t0"] * SR)); m = min(len(x), n - i); mix[i:i + m] += x[:m]
    # Atos 2–4: narração tratada, no mesmo nível
    vz = av.ler(av.voz())
    bruto = tmp / "narr.wav"; av.gravar(bruto, vz)
    vz = vz * 10 ** ((-18.0 - v1.lufs(bruto)[0]) / 20)
    i = int(round(OFF * SR)); m = min(len(vz), n - i); mix[i:i + m] += vz[:m, None]
    # Sound design (impactos/whoosh/cliques) nas palavras da narração + entrada do mapa e lockup
    ev = [(tp, t + OFF, kw) for tp, t, kw in av.eventos(av.tempos_narracao())]
    ev += [("whoosh", mt["marcos"]["mapa"] - 0.6, {"dur": 0.75, "pico": 0.6}), ("sub", mt["marcos"]["mapa"], {"nivel": 0.7}),
           ("clique", mt["marcos"]["mapa"] + 0.05, {"nivel": 0.16, "freq": 3000})]
    fx = av.sfx(FIM, ev)
    mix += fx * 10 ** (-3 / 20) * 0.55 * 10 ** ((-18.0 - (-20.2)) / 20)
    bruto = tmp / "mix.wav"
    av.gravar(bruto, (mix / max(np.abs(mix).max(), 1e-9) * 0.5))
    lim = "alimiter=limit=0.84:level=false:attack=1:release=60"
    g = -14.0 - v1.lufs(bruto)[0]
    for _ in range(6):
        e = -14.0 - v1.lufs(bruto, f"volume={g:.2f}dB,{lim}")[0]
        if abs(e) <= 0.15:
            break
        g += e
    v1.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={g:.2f}dB,{lim}", "-c:a", "pcm_s24le", str(destino)])


# ── Captura ─────────────────────────────────────────────────────────────────
def previews(sel=None):
    g = json.loads((P / "cues.json").read_text(encoding="utf-8"))["gestos"]
    pv = {"01-mapa-gpx": g["circuito"] + 1.2, "02-waypoints": g["dedo"] + 0.9, "03-alpha": g["alpha"] + 1.6,
          "04-bravo": g["bravo"] + 1.6, "05-escolha": g["escolha"] + 1.2, "06-cta": FIM - 0.2}
    for nome, t in pv.items():
        if sel and nome not in sel:
            continue
        v1.run(["node", str(P / "captura.js"), str(P / "index.html"), "png", f"{t:.3f}", str(P / f"preview-{nome}")])
        (P / f"preview-{nome}-01.png").rename(P / f"preview-{nome}.png")
        print(f"  preview-{nome}.png ({t:.2f}s)")


def final():
    tmp = P / ".tmp"; tmp.mkdir(exist_ok=True)
    qd = tmp / "quadros"; N = round(FIM * FPS)
    print(f"Capturando {N} quadros…")
    for _ in range(4):
        r = subprocess.run(["node", str(P / "captura.js"), str(P / "index.html"), "quadros", str(FIM), str(qd)])
        if r.returncode == 0 and len(list(qd.glob("*.png"))) >= N:
            break
    else:
        raise SystemExit("Falha na captura (quadros feitos ficam em .tmp/quadros; rode --final de novo).")
    video = tmp / "video.mp4"
    v1.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(FPS), "-i", str(qd / "%05d.png"), "-c:v", "libx264", "-preset", "slow",
            "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high", "-level", "4.1", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-colorspace", "bt709", "-r", str(FPS), str(video)])
    wav = tmp / "audio.wav"
    print("Mixando áudio…"); audio(wav, tmp)
    saida = P / f"{NOME}.mp4"
    v1.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
            *v1.AUDIO_IOS, "-t", str(FIM), "-movflags", "+faststart", str(saida)])
    print("Validação:"); v1.validar(saida)
    shutil.rmtree(tmp)
    print("Pronto:", saida.name)


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for o in ("gpx", "quadros", "cues", "final", "audio"):
        ap.add_argument(f"--{o}", action="store_true")
    ap.add_argument("--previews", nargs="*")
    a = ap.parse_args()
    if a.gpx: gpx()
    if a.quadros: quadros()
    if a.cues: cues()
    if a.previews is not None: previews(a.previews)
    if a.audio:
        tmp = P / ".tmp"; tmp.mkdir(exist_ok=True); audio(tmp / "audio-teste.wav", tmp)
        print("Áudio:", v1.lufs(tmp / "audio-teste.wav"))
    if a.final: final()
