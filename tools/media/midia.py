#!/usr/bin/env python3
"""Mídia do PICORELLI MEDIA LAB (Google Drive privado) → projetos do repositório, sem copiar vídeos para o git.

Regra da casa: GitHub = código, templates e documentação; Drive = mídias. Nada é tornado público e nada é
baixado por link: o Drive para computador (Google Drive for Desktop, gratuito) já autentica com a conta do dono
e expõe o acervo como pasta local. Este script só LÊ essa pasta e cria atalhos (symlinks) no projeto.

Uso (no Mac, dentro do repositório):
  python3 tools/media/midia.py raiz                           # mostra onde está o Media Lab
  python3 tools/media/midia.py verificar <pasta-do-projeto>   # resolve IDs PL-…, ffprobe, relatório
  python3 tools/media/midia.py folha <pasta-do-projeto>       # folhas de contato p/ conferir o conteúdo
  python3 tools/media/midia.py vincular <pasta-do-projeto>    # atalhos midia/<papel>.<ext> → arquivo no Drive

O projeto descreve o que precisa em <projeto>/midia.json (versionado; só IDs e critérios, nunca arquivos).
Raiz do acervo: $PICORELLI_MEDIA_ROOT ou detecção automática em ~/Library/CloudStorage/GoogleDrive-*/.
Resolução de um ID (ex.: PL-2026-0041), nesta ordem:
  1) catálogo indicado em midia.json → "catalogo" (CSV/TSV/JSON com colunas id/registro/codigo e caminho/arquivo,
     caminho relativo à raiz do Media Lab);
  2) arquivo cujo NOME contém o ID, em qualquer subpasta da raiz.
Nunca escolhe um arquivo "parecido": ID não resolvido fica como pendente no relatório.
"""
import csv, glob, json, os, re, shutil, subprocess, sys
from pathlib import Path

NOME_LAB = "PICORELLI MEDIA LAB"
VIDEO = {".mov", ".mp4", ".m4v", ".mts", ".avi", ".mkv"}
AUDIO = {".m4a", ".wav", ".mp3", ".aac", ".caf"}


def raiz():
    env = os.environ.get("PICORELLI_MEDIA_ROOT")
    if env:
        p = Path(env).expanduser()
        if not p.is_dir():
            sys.exit(f"PICORELLI_MEDIA_ROOT não é uma pasta: {p}")
        return p
    home = Path.home()
    for padrao in ("Library/CloudStorage/GoogleDrive-*/*/" + NOME_LAB, "Google Drive/*/" + NOME_LAB, "Google Drive/" + NOME_LAB):
        achados = sorted(glob.glob(str(home / padrao)))
        if achados:
            return Path(achados[0])
    sys.exit("Media Lab não encontrado. Instale o Google Drive para computador e entre na conta, ou defina "
             "PICORELLI_MEDIA_ROOT com o caminho da pasta '" + NOME_LAB + "'.")


def ler_manifesto(proj):
    f = Path(proj) / "midia.json"
    if not f.is_file():
        sys.exit(f"Sem {f}")
    return json.loads(f.read_text(encoding="utf-8"))


def ler_catalogo(base, ref):
    if not ref:
        return {}
    f = (base / ref) if not os.path.isabs(ref) else Path(ref)
    if not f.is_file():
        print(f"! catálogo não encontrado: {f}")
        return {}
    linhas = []
    if f.suffix.lower() == ".json":
        d = json.loads(f.read_text(encoding="utf-8"))
        linhas = d if isinstance(d, list) else d.get("registros", [])
    else:
        with f.open(encoding="utf-8-sig", newline="") as h:
            amostra = h.read(4096); h.seek(0)
            linhas = list(csv.DictReader(h, dialect=csv.Sniffer().sniff(amostra, delimiters=",;\t")))
    cat = {}
    for l in linhas:
        k = {c.lower().strip(): (v or "").strip() for c, v in l.items() if c}
        i = k.get("id") or k.get("registro") or k.get("codigo") or k.get("código")
        c = k.get("caminho") or k.get("arquivo") or k.get("path")
        if i:
            cat[i.upper()] = {"caminho": c, **k}
    return cat


def indice_por_nome(base):
    idx = {}
    for p in base.rglob("*"):
        if p.is_file() and not p.name.startswith("."):
            for m in re.findall(r"PL-\d{4}-\d{4}", p.name.upper()):
                idx.setdefault(m, []).append(p)
    return idx


def resolver(base, ids, catalogo):
    idx = None
    out = {}
    for i in ids:
        i = i.upper()
        c = catalogo.get(i)
        if c and c.get("caminho"):
            p = base / c["caminho"]
            out[i] = {"arquivo": p if p.exists() else None, "via": "catalogo", "catalogo": c,
                      "erro": None if p.exists() else f"caminho do catálogo não existe: {c['caminho']}"}
            continue
        if idx is None:
            idx = indice_por_nome(base)
        achados = idx.get(i, [])
        if len(achados) == 1:
            out[i] = {"arquivo": achados[0], "via": "nome", "catalogo": c, "erro": None}
        else:
            out[i] = {"arquivo": None, "via": None, "catalogo": c,
                      "erro": "não encontrado" if not achados else f"ambíguo: {len(achados)} arquivos"}
    return out


def ffprobe(p):
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(p)],
                           capture_output=True, text=True, timeout=120)
        d = json.loads(r.stdout or "{}")
    except Exception as e:  # noqa: BLE001
        return {"erro": str(e)}
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), None)
    a = next((s for s in d.get("streams", []) if s.get("codec_type") == "audio"), None)
    info = {"duracao_s": round(float(d.get("format", {}).get("duration", 0) or 0), 3), "audio": bool(a)}
    if v:
        rot = 0
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rot = int(sd["rotation"])
        rot = int(v.get("tags", {}).get("rotate", rot))
        w, h = v.get("width"), v.get("height")
        if abs(rot) in (90, 270):
            w, h = h, w
        num, den = (v.get("avg_frame_rate") or "0/1").split("/")
        info.update({"largura": w, "altura": h, "rotacao": rot, "fps": round(float(num) / float(den or 1), 3),
                     "codec": v.get("codec_name"), "vertical": bool(w and h and h > w),
                     "hdr": v.get("color_transfer") in ("arib-std-b67", "smpte2084")})
    return info


def cmd_verificar(proj):
    base, man = raiz(), ler_manifesto(proj)
    ids = man.get("candidatos", [])
    res = resolver(base, ids, ler_catalogo(base, man.get("catalogo")))
    rel = {"raiz": str(base), "candidatos": {}}
    for i, r in res.items():
        item = {"via": r["via"], "erro": r["erro"]}
        if r["arquivo"]:
            item["arquivo"] = str(r["arquivo"].relative_to(base))
            item["ffprobe"] = ffprobe(r["arquivo"])
        if r["catalogo"]:
            item["catalogo"] = r["catalogo"]
        rel["candidatos"][i] = item
        print(f"{i}: " + (f"{item.get('arquivo')}  {json.dumps(item.get('ffprobe', {}), ensure_ascii=False)}" if r["arquivo"] else f"PENDENTE ({r['erro']})"))
    out = Path(proj) / "midia" / "_relatorio.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rel, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"→ {out}")
    return rel


def cmd_folha(proj, n=8):
    """Folha de contato por candidato (n quadros distribuídos) para conferir visualmente o movimento."""
    base, man = raiz(), ler_manifesto(proj)
    res = resolver(base, man.get("candidatos", []), ler_catalogo(base, man.get("catalogo")))
    dst = Path(proj) / "midia" / "_controle"
    dst.mkdir(parents=True, exist_ok=True)
    for i, r in res.items():
        p = r["arquivo"]
        if not p or p.suffix.lower() not in VIDEO:
            continue
        dur = ffprobe(p).get("duracao_s") or 1
        fps = max(n / dur, 0.05)
        alvo = dst / f"{i}.jpg"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf",
                        f"fps={fps:.5f},scale=360:-2,drawtext=text='%{{pts\\:hms}}':x=8:y=8:fontcolor=white:box=1:boxcolor=black@0.6,tile={n // 2}x2",
                        "-frames:v", "1", str(alvo)], check=False)
        if not alvo.exists():  # ffmpeg sem drawtext (sem freetype): folha sem carimbo de tempo
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf", f"fps={fps:.5f},scale=360:-2,tile={n // 2}x2",
                            "-frames:v", "1", str(alvo)], check=False)
        print(f"{i}: {alvo}")


def cmd_vincular(proj):
    """Cria midia/<papel>.<ext> → arquivo original no Drive (symlink). Só para papéis com id aprovado."""
    base, man = raiz(), ler_manifesto(proj)
    papeis = {k: v for k, v in man.get("papeis", {}).items() if v.get("id") and v.get("aprovado")}
    res = resolver(base, [v["id"] for v in papeis.values()], ler_catalogo(base, man.get("catalogo")))
    dst = Path(proj) / "midia"
    dst.mkdir(parents=True, exist_ok=True)
    for papel, v in papeis.items():
        r = res[v["id"].upper()]
        if not r["arquivo"]:
            print(f"{papel}: {v['id']} PENDENTE ({r['erro']})")
            continue
        link = dst / (papel + r["arquivo"].suffix.lower())
        if link.is_symlink() or link.exists():
            link.unlink()
        link.symlink_to(r["arquivo"])
        print(f"{papel}: {link.name} → {r['arquivo'].relative_to(base)}")


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1] not in ("raiz", "verificar", "folha", "vincular"):
        sys.exit(__doc__)
    if sys.argv[1] == "raiz":
        print(raiz())
    else:
        if len(sys.argv) < 3:
            sys.exit(__doc__)
        {"verificar": cmd_verificar, "folha": cmd_folha, "vincular": cmd_vincular}[sys.argv[1]](sys.argv[2])
