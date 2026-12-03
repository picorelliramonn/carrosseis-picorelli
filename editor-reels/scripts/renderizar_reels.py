#!/usr/bin/env python3
"""Renderiza o Reels a partir do plano-de-corte.json.

Etapa 1 (sempre): aplica cortes + enquadramento 9:16 com punch-ins + áudio limpo, gera legendas e overlays
                  e extrai 3 PRINTS DE VALIDAÇÃO (gancho, meio com legenda, final) + relatório de áreas seguras.
Etapa 2 (--final): exporta o MP4 final (1080x1920, 30 fps, H.264 yuv420p, AAC, -14 LUFS).

Uso:
  python3 editor-reels/scripts/renderizar_reels.py editor-reels/saida/<video>/plano-de-corte.json
  python3 editor-reels/scripts/renderizar_reels.py editor-reels/saida/<video>/plano-de-corte.json --final
"""
import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path

import comum as C
import inspecionar as I


# ── Trechos mantidos e blocos de ideia ──────────────────────────────────────
def trechos_mantidos(plano):
    dur = plano["duracao"]
    cortes = sorted((c["inicio"], c["fim"]) for c in plano["cortes"] if c.get("aplicar"))
    manter, t = [], 0.0
    for a, b in cortes:
        if a > t:
            manter.append([t, a])
        t = max(t, b)
    if t < dur:
        manter.append([t, dur])
    return [m for m in manter if m[1] - m[0] >= 0.10]


def fronteiras_de_bloco(plano, manter):
    """Troca de ideia = início de frase mantida (ou, sem transcrição, fim de pausa longa > 0,45s)."""
    fr = [f["inicio"] for f in plano.get("frases", []) if f.get("status") == "mantida"]
    if len(fr) < 2:
        fr = [c["fim"] for c in plano["cortes"] if c.get("aplicar") and c["tipo"] == "pausa" and c["fim"] - c["inicio"] > 0.45]
    else:
        fr = fr[1:]
    out = []
    for t in sorted(fr):
        if not out or t - out[-1] > 0.3:
            out.append(t)
    return out


def segmentos(plano):
    """Divide os trechos mantidos nas fronteiras de bloco; alterna zoom 1,00 / 1,07 a cada bloco."""
    manter = trechos_mantidos(plano)
    fronts = fronteiras_de_bloco(plano, manter)
    segs, out_t = [], 0.0
    for a, b in manter:
        pontos = [a] + [t for t in fronts if a + 0.05 < t < b - 0.05] + [b]
        for k in range(len(pontos) - 1):
            ini, fim = pontos[k], pontos[k + 1]
            # Quantas trocas de ideia já passaram desde o início do vídeo (o 1º bloco abre sem zoom).
            bloco = sum(1 for t in fronts if manter[0][0] + 0.2 < t <= ini + 0.2)
            segs.append({"src_a": ini, "src_b": fim, "out_a": out_t, "zoom": C.PUNCH if bloco % 2 else 1.0, "bloco": bloco})
            out_t += fim - ini
    return segs, out_t


def src_para_out(segs, t):
    for s in segs:
        if s["src_a"] - 1e-6 <= t <= s["src_b"] + 1e-6:
            return s["out_a"] + (t - s["src_a"])
    return None


# ── Etapa base: cortes + 9:16 + punch-in + áudio limpo ─────────────────────
def render_base(plano, info, rosto, segs, destino):
    n = len(segs)
    tem_audio = info["audio"] is not None
    fc = [f"[0:v]split={n}" + "".join(f"[vs{i}]" for i in range(n))]
    if tem_audio:
        fc.append(f"[0:a]asplit={n}" + "".join(f"[as{i}]" for i in range(n)))
    for i, s in enumerate(segs):
        esc, x, y = I.recorte(info, rosto, s["zoom"])
        sw, sh = round(info["largura"] * esc / 2) * 2, round(info["altura"] * esc / 2) * 2
        fc.append(f"[vs{i}]trim=start={s['src_a']:.3f}:end={s['src_b']:.3f},setpts=PTS-STARTPTS,"
                  f"scale={sw}:{sh}:flags=lanczos,crop={C.W}:{C.H}:{x:.0f}:{y:.0f},setsar=1[v{i}]")
        if tem_audio:
            d = s["src_b"] - s["src_a"]
            fc.append(f"[as{i}]atrim=start={s['src_a']:.3f}:end={s['src_b']:.3f},asetpts=PTS-STARTPTS,"
                      f"afade=t=in:d=0.012,afade=t=out:st={max(d - 0.012, 0):.3f}:d=0.012[a{i}]")
    pares = "".join(f"[v{i}]" + (f"[a{i}]" if tem_audio else "") for i in range(n))
    fc.append(f"{pares}concat=n={n}:v=1:a={1 if tem_audio else 0}[vc]" + ("[ac]" if tem_audio else ""))
    fc.append(f"[vc]fps={C.FPS},format=yuv420p[vout]")
    if tem_audio:   # limpeza vocal: corta graves de ruído, redução leve de chiado, compressão suave
        fc.append("[ac]highpass=f=80,afftdn=nr=8:nf=-45,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=140:makeup=1.6,aresample=48000[aout]")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", plano["video"], "-filter_complex", ";".join(fc), "-map", "[vout]"]
    cmd += ["-map", "[aout]", "-c:a", "pcm_s16le"] if tem_audio else []
    cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "14", str(destino)]
    C.run(cmd)


LIMITADOR = "alimiter=limit=0.86:level=false:attack=1:release=50"     # teto -1,3 dBFS: folga p/ o AAC ficar ≤ -1 dBTP


def medir_lufs(arquivo, filtro=None):
    af = (filtro + "," if filtro else "") + "ebur128=peak=true"
    _, err = C.run(["ffmpeg", "-v", "info", "-i", str(arquivo), "-vn", "-af", af, "-f", "null", "-"], capturar=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])


def medir_loudness(base):
    """Ganho que leva a fala a -14 LUFS já contando o limitador de pico (até 4 iterações rápidas, só áudio)."""
    ganho = C.LUFS - medir_lufs(base)
    for _ in range(4):
        erro = C.LUFS - medir_lufs(base, f"volume={ganho:.2f}dB,{LIMITADOR}")
        if abs(erro) <= 0.15:
            break
        ganho += erro
    return {"ganho_db": round(ganho, 2)}


# ── Legendas dinâmicas (ASS) ────────────────────────────────────────────────
def ass_cor(hexcor, alpha=0):
    r, g, b = hexcor[1:3], hexcor[3:5], hexcor[5:7]
    return f"&H{alpha:02X}{b}{g}{r}".upper()


def blocos_legenda(plano, segs):
    """Palavras mantidas → blocos de 2 a 4 palavras (máx. ~22 caracteres), no tempo de saída."""
    ws = []
    for w in plano.get("palavras", []):
        meio = (w["i"] + w["f"]) / 2
        o = src_para_out(segs, meio)
        if o is not None:
            dur = w["f"] - w["i"]
            ws.append({"w": w["w"], "i": max(0.0, o - dur / 2), "f": o + dur / 2})
    # Palavras curtas que não fecham bloco ("…TEMPO PRA" → "PRA TREINAR…"): leitura por ideia, não por contagem.
    LIGACAO = {"a", "o", "e", "é", "de", "da", "do", "das", "dos", "na", "no", "nas", "nos", "em", "pra", "pro", "por",
               "que", "um", "uma", "se", "com", "ao", "à", "as", "os", "eu", "te", "lhe", "me", "seu", "sua", "mais", "só"}
    blocos, cur = [], []
    for k, w in enumerate(ws):
        prox = ws[k + 1] if k + 1 < len(ws) else None
        fim_frase = bool(re.search(r"[.!?…,;:]$", w["w"]))
        # Palavra solta que fecha a frase ("NÉ?") volta pro bloco anterior em vez de abrir a próxima frase.
        if not cur and fim_frase and blocos and len(blocos[-1]) < 4 and w["i"] - blocos[-1][-1]["f"] <= 0.5 \
                and len(" ".join(x["w"] for x in blocos[-1] + [w])) <= 22:
            blocos[-1].append(w)
            continue
        cur.append(w)
        chars = len(" ".join(x["w"] for x in cur))
        if prox is None or len(cur) >= 4 or (len(cur) >= 2 and (fim_frase or chars > 16)) or prox["i"] - w["f"] > 0.5 or chars + len(prox["w"]) > 22:
            resto = []
            if prox is not None and not fim_frase and len(cur) >= 3 and re.sub(r"\W", "", cur[-1]["w"].lower()) in LIGACAO and prox["i"] - w["f"] <= 0.5:
                resto = [cur.pop()]                                  # leva a palavra de ligação pro próximo bloco
            blocos.append(cur); cur = resto
    if cur:
        blocos.append(cur)
    return blocos


def escrever_ass(blocos, destino, dur_total):
    def ts(t):
        t = max(0.0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
        return f"{h}:{m:02d}:{s:05.2f}"
    limpa = lambda s: re.sub(r"[{}\\]", "", s).upper()
    sombra = ass_cor(C.BG, 0x30)
    cab = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {C.W}
PlayResY: {C.H}
WrapStyle: 0
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Leg,Inter Display,76,{ass_cor(C.BRANCO)},{ass_cor(C.BRANCO)},{sombra},&H700B0B0C,-1,0,0,0,100,100,0,0,1,4,2,2,{C.SAFE_LEFT},{C.SAFE_RIGHT},{C.SAFE_BOTTOM + 50},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    linhas = []
    for n, b in enumerate(blocos):
        prox_ini = blocos[n + 1][0]["i"] if n + 1 < len(blocos) else dur_total
        fim_bloco = min(b[-1]["f"] + 0.12, prox_ini)          # nunca dois blocos na tela ao mesmo tempo
        for j, w in enumerate(b):
            a = w["i"] if j else b[0]["i"]
            z = b[j + 1]["i"] if j + 1 < len(b) else fim_bloco
            if z - a < 0.03:
                continue
            partes = []
            for k, x in enumerate(b):
                if k == j:   # palavra falada: "marca-texto" verde-oliva da marca atrás do branco
                    partes.append(f"{{\\3c{ass_cor(C.OLIVA)}\\3a&H00&\\bord14\\shad0}}{limpa(x['w'])}{{\\3c{sombra}\\bord4\\shad2}}")
                else:
                    partes.append(limpa(x["w"]))
            linhas.append(f"Dialogue: 0,{ts(a)},{ts(min(z, dur_total))},Leg,,0,0,0,,{'  '.join(partes)}")   # espaço duplo: legível em caixa alta
    destino.write_text(cab + "\n".join(linhas) + "\n", encoding="utf-8")
    return len(blocos)


# ── Overlays HTML/SVG via Playwright ────────────────────────────────────────
def render_overlay(tpl, params, pasta, dur):
    pasta.mkdir(parents=True, exist_ok=True)
    pj = pasta / "params.json"
    pj.write_text(json.dumps(params, ensure_ascii=False), encoding="utf-8")
    C.run(["node", str(C.OVERLAY / "render_overlay.js"), str(C.OVERLAY / tpl), str(pj), str(pasta), f"{dur:.3f}"])
    return json.loads((pasta / "caixas.json").read_text())


# ── Composição (legendas + overlays + loudness) ────────────────────────────
def comando_composicao(base, ass, overlays, loud, tem_audio):
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(base)]
    for o in overlays:
        cmd += ["-framerate", str(C.FPS), "-i", str(o["pasta"] / "%05d.png")]
    fontes = str(C.FONTES).replace(":", r"\:")
    fc = [f"[0:v]ass={str(ass)}:fontsdir={fontes}[s0]"]
    for k, o in enumerate(overlays, 1):
        fc.append(f"[{k}:v]format=rgba,setpts=PTS+{o['inicio']:.3f}/TB[o{k}]")
        fc.append(f"[s{k - 1}][o{k}]overlay=0:0:eof_action=pass:format=auto[s{k}]")
    fc.append(f"[s{len(overlays)}]format=yuv420p[vf]")
    if tem_audio:
        # Ganho medido até -14 LUFS + limitador de pico (mesmo método dos carrosséis; -1 dBTP ≈ 0.89).
        fc.append(f"[0:a]volume={loud['ganho_db']:.2f}dB,{LIMITADOR},aresample=48000[af]")
    cmd += ["-filter_complex", ";".join(fc), "-map", "[vf]"] + (["-map", "[af]"] if tem_audio else [])
    return cmd


def checar_areas(caixas_por_overlay, rosto_out):
    avisos = []
    for nome, caixas in caixas_por_overlay.items():
        for c in caixas:
            if c["y0"] < C.SAFE_TOP or c["y1"] > C.H - C.SAFE_BOTTOM or c["x1"] > C.W - C.SAFE_RIGHT or c["x0"] < C.SAFE_LEFT - 0.5:
                avisos.append(f"{nome}: caixa {[round(v) for v in (c['x0'], c['y0'], c['x1'], c['y1'])]} fora da área segura")
    if rosto_out and not (C.SAFE_TOP <= rosto_out[1] <= C.H - C.SAFE_BOTTOM):
        avisos.append(f"rosto em y={rosto_out[1]:.0f}px, fora da faixa útil ({C.SAFE_TOP}–{C.H - C.SAFE_BOTTOM})")
    return avisos


def renderizar(plano_path: Path, final=False):
    plano = C.ler_json(plano_path)
    pasta = plano_path.parent
    video = Path(plano["video"])
    info = C.ffprobe(video)
    insp = pasta / "inspecao" / "inspecao.json"
    rosto = C.ler_json(insp)["rosto"] if insp.exists() else I.detectar_rosto(video, info)
    segs, dur_out = segmentos(plano)
    if not segs:
        raise SystemExit("Nada para renderizar: todos os trechos foram cortados.")
    work = pasta / "trabalho"
    if work.exists():
        shutil.rmtree(work)
    work.mkdir()

    # 1) Base com cortes, 9:16, punch-ins e áudio limpo.
    base = work / "base.mkv"
    render_base(plano, info, rosto, segs, base)
    loud = medir_loudness(base) if info["audio"] else None

    # 2) Legendas dinâmicas.
    ass = work / "legendas.ass"
    n_leg = escrever_ass(blocos_legenda(plano, segs), ass, dur_out)

    # 3) Overlays: gancho (primeiros 3s) e cards opcionais.
    overlays, caixas = [], {}
    g = plano.get("gancho") or {}
    if g.get("texto"):
        d = min(float(g.get("fim", 3.0)) - float(g.get("inicio", 0.0)), dur_out)
        caixas["gancho"] = render_overlay("gancho.html", {"texto": g["texto"], "tag": g.get("tag", "")}, work / "ov-gancho", d)
        overlays.append({"pasta": work / "ov-gancho", "inicio": float(g.get("inicio", 0.0)), "dur": d})
    for k, card in enumerate(plano.get("cards", [])[:2], 1):     # no máximo 2 cards por vídeo
        ini = src_para_out(segs, card["inicio"]) if card.get("tempo") != "saida" else card["inicio"]
        ini = 0.0 if ini is None else ini
        d = min(float(card.get("duracao", 3.0)), max(dur_out - ini, 0.5))
        caixas[f"card {k}"] = render_overlay("card.html", card, work / f"ov-card{k}", d)
        overlays.append({"pasta": work / f"ov-card{k}", "inicio": ini, "dur": d})

    # 4) Prints de validação (gancho, meio com legenda, final) + guias das áreas seguras.
    val = pasta / "validacao"
    val.mkdir(exist_ok=True)
    comp = comando_composicao(base, ass, overlays, loud, info["audio"] is not None)
    comp_video = comando_composicao(base, ass, overlays, loud, False)        # prints: só imagem
    tempos = {"01-gancho": min(1.0, dur_out * 0.2), "02-meio-legenda": dur_out * 0.5, "03-final": max(dur_out - 1.0, dur_out * 0.8)}
    guias = (f"drawbox=x=0:y=0:w={C.W}:h={C.SAFE_TOP}:color=red@0.25:t=fill,drawbox=x=0:y={C.H - C.SAFE_BOTTOM}:w={C.W}:h={C.SAFE_BOTTOM}:color=red@0.25:t=fill,"
             f"drawbox=x={C.W - C.SAFE_RIGHT}:y=0:w={C.SAFE_RIGHT}:h={C.H}:color=red@0.25:t=fill")
    for nome, t in tempos.items():
        out = val / f"print-{nome}.png"
        C.run(comp_video + ["-ss", f"{t:.3f}", "-frames:v", "1", str(out)])
        C.run(["ffmpeg", "-v", "error", "-y", "-i", str(out), "-vf", f"{guias},scale=540:-2", str(val / f"print-{nome}-guias.jpg")])
    _, x0, y0 = I.recorte(info, rosto, 1.0)
    esc = I.recorte(info, rosto, 1.0)[0]
    rosto_out = (rosto["x"] * info["largura"] * esc - x0, rosto["y"] * info["altura"] * esc - y0) if rosto["detectado_em"] else None
    avisos = checar_areas(caixas, rosto_out)
    rel = {"duracao_bruta": plano["duracao"], "duracao_final": round(dur_out, 3), "segmentos": len(segs),
           "punch_ins": sum(1 for s in segs if s["zoom"] > 1), "blocos_de_legenda": n_leg, "overlays": [o["pasta"].name for o in overlays],
           "rosto": rosto, "rosto_na_tela_px": rosto_out, "avisos_area_segura": avisos, "prints": sorted(p.name for p in val.iterdir())}
    C.salvar_json(val / "validacao.json", rel)
    print(f"Validação: {dur_out:.2f}s finais · {len(segs)} segmentos · {rel['punch_ins']} punch-ins · {n_leg} blocos de legenda · overlays: {', '.join(rel['overlays']) or 'nenhum'}")
    print("Áreas seguras: " + ("OK" if not avisos else "ATENÇÃO → " + " | ".join(avisos)))
    print(f"Prints em: {val}")
    if not final:
        print("Confira os prints. Para exportar o MP4 final, rode de novo com --final.")
        return None

    # 5) Exportação final.
    saida = pasta / f"{video.stem}-reels.mp4"
    C.run(comp + ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-profile:v", "high", "-level", "4.1", "-pix_fmt", "yuv420p",
                  "-r", str(C.FPS), "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                  "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-t", f"{dur_out:.3f}", str(saida)])
    if info["audio"]:
        _, err = C.run(["ffmpeg", "-v", "info", "-i", str(saida), "-af", "ebur128=peak=true", "-f", "null", "-"], capturar=True)
        lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]; pk = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1]
        print(f"Áudio final: {lufs} LUFS integrado · true peak {pk} dBFS")
    pi = C.ffprobe(saida)
    print(f"Pronto: {saida} · {pi['largura']}x{pi['altura']} · {pi['fps']} fps · {pi['duracao']:.2f}s")
    shutil.rmtree(work)
    return saida


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("plano", type=Path, help="editor-reels/saida/<video>/plano-de-corte.json")
    ap.add_argument("--final", action="store_true", help="exportar o MP4 final depois dos prints de validação")
    a = ap.parse_args()
    renderizar(a.plano, a.final)
