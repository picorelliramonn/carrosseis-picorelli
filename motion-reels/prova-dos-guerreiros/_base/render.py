#!/usr/bin/env python3
"""Render reutilizável da série PROVA DOS GUERREIROS (Reels 1080x1920, 30 fps, 120 BPM, -14 LUFS).

Cada episódio é uma pasta com index.html (window.seek) e episodio.json. Campos:
  "nome", "duracao", "cortes" (início de cada cena), "previews" (tempos dos PNGs),
  "alertas" (tempos de alerta sonoro, opcional), "impactos_extra" (impactos secos fora dos cortes, opcional),
  "variantes": ["so-impactos"] (opcional),
  "tratamento": {"saturacao": 0.17, "contraste": 1.18, "brilho": -0.03} (opcional; padrão = o do Ep. 01),
  "pos": {"pelicula_auto": true, "grao": 5, "vinheta": true} (opcional; pós-processamento discreto),
  "fundos": {
     "c1": {"clips": [{"video": "midia/a.mov", "de": 0.0, "ate": 1.8, "dur": 1.8},     # dur = tempo na cena
                      {"video": "midia/b.mov", "de": 0.0, "ate": 1.65, "dur": 1.7}]},   # (ate-de)/dur < 1 = câmera lenta
     "c2": {"foto": "midia/foto.jpg", "pos": [0.5, 0.45]},                             # foto: zoom no HTML (data-zoom0/data-zoom)
     # clipe com "suave": true → câmera lenta com mistura de quadros (sem trancos ao esticar muito)
     "c9": {"video": "x.mp4", "inicio": 0.0, "duracao": 4.0}                           # formato antigo (Ep. 01)
  }

Uso:
  python3 motion-reels/prova-dos-guerreiros/_base/render.py <pasta-do-episodio> --previews
  python3 motion-reels/prova-dos-guerreiros/_base/render.py <pasta-do-episodio> --final
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE))
import trilha  # noqa: E402

FPS, LUFS, SR = 30, -14.0, 48000
LIMITADOR = "lowpass=f=16000,alimiter=limit=0.70:level=false:attack=0.3:release=40:asc=1"   # folga p/ o AAC: ≤ -1 dBTP no MP4
# Áudio estritamente compatível com iOS / QuickTime / Instagram.
AUDIO_IOS = ["-c:a", "aac", "-profile:a", "aac_low", "-b:a", "192k", "-ar", "48000", "-ac", "2"]
TRAT_PADRAO = {"saturacao": 0.55, "contraste": 1.08, "brilho": -0.02}      # Ep. 01


def run(cmd, capturar=False):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-3000:]); raise SystemExit("Falhou: " + " ".join(map(str, cmd[:5])))
    return r.stderr if capturar else None


def lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    err = run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-vn", "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


# ── Áudio ───────────────────────────────────────────────────────────────────
def audio_original(ep, pasta, bruto):
    """"audio": "original" — som ambiente dos próprios clipes, na ordem das cenas (fundos), cortado nos mesmos
    trechos. Câmera lenta até 4× estica o som (atempo); acima disso (quadro congelado) entra silêncio.
    Microfades de 15 ms em cada emenda evitam estalos."""
    partes, filtros = [], []
    for cfg in (ep.get("fundos") or {}).values():
        partes += cfg.get("clips") or []
    entradas = []
    for i, c in enumerate(partes):
        dur, fator = c["dur"], c["dur"] / (c["ate"] - c["de"])
        if fator > 4:
            filtros.append(f"anullsrc=r={SR}:cl=stereo,atrim=0:{dur:.4f}[a{i}]")
            continue
        entradas += ["-i", str(pasta / c["video"])]
        k = len(entradas) // 2 - 1
        tempo, cadeia = 1 / fator, []
        while tempo < 0.5:
            cadeia.append("atempo=0.5"); tempo /= 0.5
        cadeia.append(f"atempo={tempo:.5f}")
        filtros.append(f"[{k}:a]atrim={c['de']}:{c['ate']},asetpts=PTS-STARTPTS,aresample={SR},aformat=channel_layouts=stereo,"
                       + ",".join(cadeia) + f",apad,atrim=0:{dur:.4f},afade=t=in:d=0.015,afade=t=out:st={dur - 0.015:.4f}:d=0.015[a{i}]")
    filtros.append("".join(f"[a{i}]" for i in range(len(partes))) + f"concat=n={len(partes)}:v=0:a=1,atrim=0:{ep['duracao']}[s]")
    run(["ffmpeg", "-v", "error", "-y", *entradas, "-filter_complex", ";".join(filtros), "-map", "[s]", "-c:a", "pcm_s24le", str(bruto)])


def gerar_audio(ep, modo, destino, tmp, limite=0.70, pasta=None):
    """Trilha (ou só impactos) normalizada a -14 LUFS com limitador (≤ -1 dBTP).
    Com "audio": "original" no episodio.json, usa o som ambiente dos clipes em vez da trilha sintetizada."""
    lim = LIMITADOR.replace("limit=0.70", f"limit={limite:.3f}")
    d = ep["duracao"]
    bruto = tmp / f"bruto-{modo}.wav"
    if ep.get("audio") == "original":
        audio_original(ep, pasta, bruto)
    else:
        x = trilha.gerar(d, ep.get("cortes", []), ep.get("alertas", []), modo=modo, base_dir=BASE, extras=ep.get("impactos_extra", []), batida_de=ep.get("batida_inicio", 0.0))
        x = (x / max(float(np.abs(x).max()), 1e-9) * 0.5).astype(np.float32)        # sem clip ao gravar o bruto
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "pcm_s24le", str(bruto)],
                       input=x.tobytes(), check=True)
    ganho = LUFS - lufs(bruto)[0]
    for _ in range(5):
        erro = LUFS - lufs(bruto, f"volume={ganho:.2f}dB,{lim}")[0]
        if abs(erro) <= 0.15:
            break
        ganho += erro
    run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={ganho:.2f}dB,{lim}", "-c:a", "pcm_s24le", str(destino)])


def mixar_saidas(ep, pasta, video, tmp):
    """Gera o áudio de cada variante, junta ao vídeo (cópia, sem re-encode) e valida.
    Se o true peak do AAC passar de -1 dBTP, baixa o teto do limitador e refaz (até 4 vezes)."""
    nome, d = ep["nome"], ep["duracao"]
    saidas = [("completa", pasta / f"{nome}.mp4")] + [("impactos", pasta / f"{nome}-so-impactos.mp4") for v in ep.get("variantes", []) if v == "so-impactos"]
    print("Validação de áudio:")
    for modo, saida in saidas:
        wav, limite = tmp / f"audio-{modo}.wav", 0.70
        for _ in range(5):
            gerar_audio(ep, modo, wav, tmp, limite, pasta)
            run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                 *AUDIO_IOS, "-t", str(d), "-movflags", "+faststart", str(saida)])
            tp = lufs(saida)[1]
            if tp <= -1.0:
                break
            print(f"  {saida.name}: true peak {tp} dBTP > -1 → limitador {limite:.3f} → {limite * 0.9:.3f}")
            limite *= 0.9
        validar_audio(saida)
    return saidas


def validar_audio(mp4):
    """ffprobe + volumedetect + LUFS + energia por faixa. Falha se a faixa AAC faltar ou estiver inaudível em celular."""
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries",
                          "stream=codec_name,profile,channels,sample_rate,bit_rate", "-of", "json", str(mp4)], capture_output=True, text=True).stdout
    st = json.loads(out).get("streams", [])
    if not st:
        raise SystemExit(f"ERRO: {mp4.name} sem faixa de áudio!")
    a = st[0]
    vd = run(["ffmpeg", "-v", "info", "-i", str(mp4), "-vn", "-af", "volumedetect", "-f", "null", "-"], capturar=True)
    mean = float(re.search(r"mean_volume: (-?[\d.]+) dB", vd).group(1)); mx = float(re.search(r"max_volume: (-?[\d.]+) dB", vd).group(1))
    i, tp = lufs(mp4)
    faixa = {}
    for nome, f in (("<120 Hz", "lowpass=f=120"), ("300 Hz–4 kHz", "highpass=f=300,lowpass=f=4000"), (">4 kHz", "highpass=f=4000")):
        e = run(["ffmpeg", "-v", "info", "-i", str(mp4), "-vn", "-af", f"{f},volumedetect", "-f", "null", "-"], capturar=True)
        faixa[nome] = float(re.search(r"mean_volume: (-?[\d.]+) dB", e).group(1))
    print(f"  {mp4.name}: {a['codec_name']} {a.get('profile')} · {a['channels']} canais · {a['sample_rate']} Hz · "
          f"{int(a.get('bit_rate', 0)) // 1000} kbps")
    print(f"    volumedetect: média {mean} dB · máx {mx} dB")
    print(f"    loudness: {i} LUFS · true peak {tp} dBFS")
    print("    energia por faixa (média): " + " · ".join(f"{k} {v} dB" for k, v in faixa.items()))
    ok = a["codec_name"] == "aac" and a["channels"] == 2 and int(a["sample_rate"]) == 48000 and mean > -40 and faixa["300 Hz–4 kHz"] > -35
    print("    → " + ("AUDÍVEL EM CELULAR ✓" if ok else "ATENÇÃO: áudio fraco na faixa de celular ✗"))
    return ok


# ── Fundos (vídeo/foto) ─────────────────────────────────────────────────────
def _vf(trat, pos=(0.5, 0.5)):
    px, py = pos
    return (f"scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920:(iw-1080)*{px}:(ih-1920)*{py},setsar=1,"
            f"eq=saturation={trat['saturacao']}:contrast={trat['contraste']}:brightness={trat['brilho']}")


def preparar_fundos(pasta, ep):
    """Gera os quadros tratados (9:16 'cover', sem áudio) de cada cena em .frames-video/<cena>/0001.jpg…
    Fotos viram um único JPG tratado (.frames-video/<cena>.jpg); o zoom é feito no HTML via window.seek."""
    trat = dict(TRAT_PADRAO, **(ep.get("tratamento") or {}))
    raiz = pasta / ".frames-video"
    faltando = []
    for cena, cfg in (ep.get("fundos") or {}).items():
        arquivos = [cfg["foto"]] if "foto" in cfg else [c["video"] for c in (cfg.get("clips") or [{"video": cfg.get("video")}])]
        sem = [a for a in arquivos if not (pasta / a).exists()]
        if sem:                                            # mídia ainda não enviada → cena fica com o fundo escuro
            faltando += [f"{cena}: {a}" for a in sem]
            continue
        if "foto" in cfg:
            dest = raiz / f"{cena}.jpg"
            if not dest.exists():
                raiz.mkdir(parents=True, exist_ok=True)
                run(["ffmpeg", "-v", "error", "-y", "-i", str(pasta / cfg["foto"]), "-vf", _vf(trat, cfg.get("pos", (0.5, 0.5))), "-q:v", "2", str(dest)])
            continue
        clips = cfg.get("clips") or [{"video": cfg["video"], "de": cfg["inicio"], "ate": cfg["inicio"] + cfg["duracao"], "dur": cfg["duracao"]}]
        total = round(sum(c["dur"] for c in clips) * FPS)
        dest = raiz / cena
        if dest.exists() and len(list(dest.glob("*.jpg"))) >= total:
            continue
        dest.mkdir(parents=True, exist_ok=True)
        n0 = 1
        for c in clips:
            n = round(c["dur"] * FPS)
            fator = c["dur"] / (c["ate"] - c["de"])                       # > 1 = câmera lenta suave
            run(["ffmpeg", "-v", "error", "-y", "-i", str(pasta / c["video"]), "-an",
                 "-vf", f"trim=start={c['de']}:end={c['ate']},setpts=(PTS-STARTPTS)*{fator:.5f},"
                 + (f"framerate=fps={FPS}:interp_start=0:interp_end=255:scene=100," if c.get("suave") else f"fps={FPS},")   # câmera lenta com mistura de quadros
                 + _vf(trat, c.get("pos", (0.5, 0.5))),
                 "-frames:v", str(n), "-start_number", str(n0), "-q:v", "3", str(dest / "%04d.jpg")])
            # Garante a contagem exata (repete o último quadro se o clipe vier curto).
            feitos = sorted(dest.glob("*.jpg"))
            while len(feitos) < n0 - 1 + n:
                ult = feitos[-1]; novo = dest / f"{len(feitos) + 1:04d}.jpg"; novo.write_bytes(ult.read_bytes()); feitos.append(novo)
            n0 += n
    if faltando:
        print("AVISO — mídias não encontradas (cena com fundo escuro): " + " · ".join(faltando))


def pelicula_auto(pasta, ep):
    """Película automática por cena: brilho médio do fundo tratado → opacidade entre 0,72 e 0,82.
    Gera .frames-video/veil.js (window.VEIL = {c1: 0.74, …}); o index.html carrega esse script antes das cenas.
    Ativa com "pos": {"pelicula_auto": true}. Cenas com data-veil no HTML mantêm o valor fixo."""
    from PIL import Image
    raiz = pasta / ".frames-video"
    veil = {}
    for cena, cfg in (ep.get("fundos") or {}).items():
        arqs = [raiz / f"{cena}.jpg"] if "foto" in cfg else sorted((raiz / cena).glob("*.jpg"))[::12]
        arqs = [a for a in arqs if a.exists()]
        if not arqs:
            continue
        lum = float(np.mean([np.asarray(Image.open(a).convert("L"), dtype=np.float32).mean() / 255 for a in arqs]))
        veil[cena] = round(min(0.82, max(0.72, 0.72 + (lum - 0.30) * 0.5)), 3)
    if raiz.exists():
        (raiz / "veil.js").write_text("window.VEIL = " + json.dumps(veil) + ";\n", encoding="utf-8")
    return veil


def filtro_pos(ep):
    """Pós-processamento opcional e discreto no encode final: granulação fina de cinema e vinheta sutil.
    "pos": {"grao": 5, "vinheta": true} — grão com semente fixa (determinístico)."""
    pos = ep.get("pos") or {}
    vf = []
    if pos.get("grao"):
        vf.append(f"noise=c0s={int(pos['grao'])}:c0f=t+u:all_seed=17")
    if pos.get("vinheta"):
        vf.append("vignette=angle=0.42:mode=forward")
    return ",".join(vf)


# ── Etapas ──────────────────────────────────────────────────────────────────
def previews(pasta, ep):
    preparar_fundos(pasta, ep)
    if (ep.get("pos") or {}).get("pelicula_auto"):
        print("Película automática:", pelicula_auto(pasta, ep))
    ts = ",".join(f"{t:.3f}" for t in ep["previews"])
    run(["node", str(BASE / "captura.js"), str(pasta / "index.html"), "png", ts, str(pasta / "preview")])
    print("Previews:", ", ".join(f"preview-{i + 1:02d}.png ({t}s)" for i, t in enumerate(ep["previews"])))


def final(pasta, ep):
    nome, d = ep["nome"], ep["duracao"]
    preparar_fundos(pasta, ep)
    if (ep.get("pos") or {}).get("pelicula_auto"):
        print("Película automática:", pelicula_auto(pasta, ep))
    tmp = pasta / ".tmp"; tmp.mkdir(exist_ok=True)
    video = tmp / "video.mp4"
    print("Capturando quadros…")
    cap = subprocess.Popen(["node", str(BASE / "captura.js"), str(pasta / "index.html"), "stream", str(d)], stdout=subprocess.PIPE)
    enc = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "png", "-i", "-",
                          *(["-vf", filtro_pos(ep)] if filtro_pos(ep) else []),
                          "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-tune", "film", "-pix_fmt", "yuv420p",
                          "-profile:v", "high", "-level", "4.1", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                          "-r", str(FPS), str(video)], stdin=cap.stdout)
    cap.wait()
    if cap.returncode or enc.returncode:
        raise SystemExit("Falha na captura/encode.")
    saidas = mixar_saidas(ep, pasta, video, tmp)
    for p in tmp.iterdir():
        p.unlink()
    tmp.rmdir()
    print("Pronto: " + " · ".join(s.name for _, s in saidas))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("episodio", type=Path)
    ap.add_argument("--previews", action="store_true")
    ap.add_argument("--final", action="store_true")
    ap.add_argument("--audio", action="store_true", help="refaz só o áudio sobre o vídeo do MP4 final já renderizado")
    a = ap.parse_args()
    ep = json.loads((a.episodio / "episodio.json").read_text(encoding="utf-8"))
    if a.audio:
        tmp = a.episodio / ".tmp"; tmp.mkdir(exist_ok=True)
        video = tmp / "video.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-i", str(a.episodio / f"{ep['nome']}.mp4"), "-map", "0:v:0", "-c:v", "copy", str(video)])
        mixar_saidas(ep, a.episodio, video, tmp)
        for p in tmp.iterdir():
            p.unlink()
        tmp.rmdir()
        raise SystemExit
    if a.previews or not a.final:
        previews(a.episodio, ep)
    if a.final:
        final(a.episodio, ep)
