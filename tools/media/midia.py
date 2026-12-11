#!/usr/bin/env python3
"""Mídia do PICORELLI MEDIA LAB (Google Drive privado) → projetos deste repositório, sem copiar vídeos para o git.

Fonte central: o catálogo oficial do Picorelli Digital Studio (repositório PRIVADO),
`02-media-lab/catalogo.json`. Este script não recria, não edita e não copia o catálogo; só o LÊ no clone local.
Os arquivos originais são localizados no Google Drive para computador (Mac) pelo NOME ORIGINAL do catálogo e
conferidos pelo ID do Drive (atributo que o Drive para computador grava em cada arquivo) e/ou pelo tamanho e SHA-256.
Nada é renomeado, movido ou baixado por link; nada é tornado público.

Este repositório (carrosseis-picorelli) é PÚBLICO: o script nunca grava IDs do Drive, links, caminhos do Drive nem
descrições do catálogo em arquivos versionados. Relatórios e folhas de contato vão para <projeto>/midia/ (fora do git).

Uso (no Mac, dentro do repositório):
  python3 tools/media/midia.py raiz                           # onde estão o Media Lab e o catálogo
  python3 tools/media/midia.py verificar <projeto> [--sha]    # localiza cada PL-…, confere, ffprobe, relatório
  python3 tools/media/midia.py folha <projeto>                # folhas de contato p/ conferir o conteúdo
  python3 tools/media/midia.py vincular <projeto>             # atalhos midia/<papel>.<ext> → original no Drive

Caminhos (variáveis opcionais):
  PICORELLI_STUDIO      clone do picorelli-digital-studio (padrão: pasta irmã ../picorelli-digital-studio,
                        ~/picorelli-digital-studio, ~/workspace/picorelli-digital-studio, ~/Developer/…)
  PICORELLI_MEDIA_ROOT  pasta "PICORELLI MEDIA LAB" (padrão: ~/Library/CloudStorage/GoogleDrive-*/*/)

Regras do Studio aplicadas (01-governanca/AGENTS.md, passo 2):
  só "AUTORIZADO POR RAMON AAAA-MM-DD"; PENDENTE/NAO_USAR e testes PL-2026-0001..0012 bloqueados;
  PL-2026-0110 restrito sempre. Um ID sem arquivo único e conferido fica PENDENTE: nunca escolhe um "parecido".
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys, unicodedata
from datetime import date
from pathlib import Path

NOME_LAB = "PICORELLI MEDIA LAB"
VIDEO = {".mov", ".mp4", ".m4v", ".mts", ".avi", ".mkv"}
AUTORIZADO_RE = re.compile(r"^AUTORIZADO POR RAMON (\d{4})-(\d{2})-(\d{2})$")
RESTRITOS = {"PL-2026-0110"}
TESTES = {f"PL-2026-{n:04d}" for n in range(1, 13)}
XATTR_ID = "com.google.drivefs.item-id#S"
# Campos do catálogo que podem aparecer no relatório local (nunca drive_file_id, link nem caminho).
CAMPOS_RELATORIO = ("nome_arquivo", "categoria", "subcategoria", "exercicio_ou_movimento", "enquadramento",
                    "orientacao", "resolucao", "duracao_segundos", "timestamps_relevantes", "descricao_visual",
                    "observacoes", "selo", "autorizacao_uso_imagem")
REPO = Path(__file__).resolve().parents[2]


# ---------- localizar Studio, catálogo e Drive ----------

def studio():
    cands = [os.environ.get("PICORELLI_STUDIO")] if os.environ.get("PICORELLI_STUDIO") else []
    home = Path.home()
    cands += [REPO.parent / "picorelli-digital-studio", home / "picorelli-digital-studio",
              home / "workspace/picorelli-digital-studio", home / "Developer/picorelli-digital-studio",
              home / "Documents/picorelli-digital-studio"]
    for c in cands:
        p = Path(c).expanduser()
        if (p / "02-media-lab/catalogo.json").is_file():
            return p
    sys.exit("Catálogo do Media Lab não encontrado. Clone o repositório privado picorelli-digital-studio ao lado "
             "deste (ou defina PICORELLI_STUDIO com o caminho do clone) e rode `git pull` na branch main.")


def catalogo():
    f = studio() / "02-media-lab/catalogo.json"
    d = json.loads(f.read_text(encoding="utf-8"))
    regs = d if isinstance(d, list) else d.get("registros", d.get("itens", []))
    return {r["id"].upper(): r for r in regs if r.get("id")}


def raiz():
    env = os.environ.get("PICORELLI_MEDIA_ROOT")
    if env:
        p = Path(env).expanduser()
        if not p.is_dir():
            sys.exit(f"PICORELLI_MEDIA_ROOT não é uma pasta: {p}")
        return p
    home = Path.home()
    for padrao in ("Library/CloudStorage/GoogleDrive-*/*/" + NOME_LAB, "Google Drive/*/" + NOME_LAB,
                   "Google Drive/" + NOME_LAB):
        achados = sorted(glob.glob(str(home / padrao)))
        if achados:
            return Path(achados[0])
    sys.exit("Media Lab não encontrado. Instale o Google Drive para computador e entre na conta, ou defina "
             "PICORELLI_MEDIA_ROOT com o caminho da pasta '" + NOME_LAB + "'.")


# ---------- regras de uso ----------

def autorizado(valor):
    m = AUTORIZADO_RE.match(str(valor or "").strip())
    if not m:
        return False
    try:
        date(int(m.group(1)), int(m.group(2)), int(m.group(3)))
    except ValueError:
        return False
    return True


def bloqueio(i, reg):
    if i in RESTRITOS:
        return "RESTRITO (regra do Studio)"
    if i in TESTES:
        return "registro de TESTE"
    if not reg:
        return "ID ausente do catálogo"
    if not autorizado(reg.get("autorizacao_uso_imagem")):
        return f"sem autorização válida ({reg.get('autorizacao_uso_imagem') or 'vazio'})"
    return None


# ---------- conferência do arquivo ----------

def _chave(s):
    return unicodedata.normalize("NFC", s).casefold()


def _pasta(s):  # "09-demonstracoes-de-exercicios" == "09-Demonstracoes-de-Exercicios"
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s.lower())


def indice_por_nome(base, nomes):
    """nome original (casefold) → [caminhos] para os nomes pedidos; uma única varredura da raiz."""
    alvo = {_chave(n) for n in nomes if n}
    idx = {}
    for dirpath, dirnames, files in os.walk(base):
        dirnames[:] = [d for d in dirnames if not d.startswith(".")]
        for f in files:
            k = _chave(f)
            if k in alvo:
                idx.setdefault(k, []).append(Path(dirpath) / f)
    return idx


def drive_id_local(p):
    """ID do Drive gravado pelo Drive para computador (macOS). None se não houver como ler."""
    try:
        if hasattr(os, "getxattr"):
            return os.getxattr(p, XATTR_ID).decode().strip() or None
        r = subprocess.run(["xattr", "-p", XATTR_ID, str(p)], capture_output=True, text=True, timeout=10)
        return r.stdout.strip() or None if r.returncode == 0 else None
    except Exception:  # noqa: BLE001
        return None


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def conferir(p, reg, com_sha):
    """Devolve (ok, como). ID do Drive manda; sem ele, tamanho (+ SHA-256 com --sha)."""
    did = drive_id_local(p)
    if did and reg.get("drive_file_id"):
        if did == reg["drive_file_id"]:
            return True, "id-drive"
        # cópia com o mesmo conteúdo em outra pasta (duplicata conhecida) ainda pode valer pelo SHA
    tam = reg.get("tamanho_bytes")
    if tam and p.stat().st_size != int(tam):
        return False, "tamanho difere"
    if com_sha and reg.get("sha256"):
        return (True, "sha256") if sha256(p) == reg["sha256"].lower() else (False, "sha256 difere")
    if did and reg.get("drive_file_id"):
        return False, "id-drive difere (use --sha para aceitar cópia idêntica)"
    return (True, "tamanho") if tam else (False, "sem dado para conferir (use --sha)")


def resolver(base, cat, ids, com_sha=False):
    regs = {i.upper(): cat.get(i.upper()) for i in ids}
    idx = indice_por_nome(base, [r.get("nome_arquivo") for r in regs.values() if r])
    out = {}
    for i, reg in regs.items():
        motivo = bloqueio(i, reg)
        if motivo:
            out[i] = {"arquivo": None, "reg": reg, "erro": "BLOQUEADO: " + motivo}
            continue
        achados = idx.get(_chave(reg["nome_arquivo"]), [])
        if not achados:
            out[i] = {"arquivo": None, "reg": reg, "erro": f"'{reg['nome_arquivo']}' não encontrado no Drive local "
                      "(arquivo ainda sincronizando, ou fora da pasta do Media Lab)"}
            continue
        # pasta de origem do catálogo primeiro (ex.: 09-demonstracoes-de-exercicios), depois as demais
        origem = _pasta((reg.get("caminho") or "").replace("\\", "/").split("/")[-2] if reg.get("caminho") else "")
        achados.sort(key=lambda p: (_pasta(p.parent.name) != origem, len(p.parts)))
        bons, ruins = [], []
        for p in achados:
            ok, como = conferir(p, reg, com_sha)
            (bons if ok else ruins).append((p, como))
        if bons:
            out[i] = {"arquivo": bons[0][0], "reg": reg, "erro": None, "conferido": bons[0][1],
                      "copias": len(achados)}
        else:
            out[i] = {"arquivo": None, "reg": reg,
                      "erro": "nome encontrado, conferência falhou: " + "; ".join(c for _, c in ruins)}
    return out


# ---------- ffprobe ----------

def ffprobe(p):
    try:
        r = subprocess.run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(p)],
                           capture_output=True, text=True, timeout=300)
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


# ---------- comandos ----------

def ler_manifesto(proj):
    f = Path(proj) / "midia.json"
    if not f.is_file():
        sys.exit(f"Sem {f}")
    return json.loads(f.read_text(encoding="utf-8"))


def _relativo(p, base):
    try:
        return str(p.relative_to(base))
    except ValueError:
        return p.name


def cmd_raiz(_proj=None, _sha=False):
    s = studio()
    print(f"Studio:   {s}  ({len(catalogo())} registros no catálogo)")
    print(f"Media Lab: {raiz()}")


def cmd_verificar(proj, com_sha=False):
    base, cat, man = raiz(), catalogo(), ler_manifesto(proj)
    res = resolver(base, cat, man.get("candidatos", []), com_sha)
    rel = {"gerado_em": date.today().isoformat(), "aviso": "LOCAL — não versionar (contém dados do catálogo privado)",
           "candidatos": {}}
    for i, r in res.items():
        item = {"erro": r["erro"]}
        if r["reg"]:
            item["catalogo"] = {k: r["reg"].get(k) for k in CAMPOS_RELATORIO}
        if r["arquivo"]:
            item.update(arquivo=_relativo(r["arquivo"], base), conferido=r["conferido"], copias_no_drive=r["copias"],
                        ffprobe=ffprobe(r["arquivo"]))
            fp = item["ffprobe"]
            print(f"{i}: OK ({r['conferido']})  {item['arquivo']}  {fp.get('duracao_s')} s  "
                  f"{fp.get('largura')}x{fp.get('altura')}  {fp.get('fps')} fps  rot {fp.get('rotacao')}"
                  f"{'  HDR' if fp.get('hdr') else ''}")
        else:
            print(f"{i}: PENDENTE — {r['erro']}")
        rel["candidatos"][i] = item
    out = Path(proj) / "midia" / "_relatorio.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(rel, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"→ {out}")
    return rel


def cmd_folha(proj, com_sha=False, n=8):
    """Folha de contato por candidato (n quadros distribuídos, com carimbo de tempo)."""
    base, cat, man = raiz(), catalogo(), ler_manifesto(proj)
    res = resolver(base, cat, man.get("candidatos", []), com_sha)
    dst = Path(proj) / "midia" / "_controle"
    dst.mkdir(parents=True, exist_ok=True)
    for i, r in res.items():
        p = r["arquivo"]
        if not p or p.suffix.lower() not in VIDEO:
            print(f"{i}: sem folha — {r['erro'] or 'não é vídeo'}")
            continue
        dur = ffprobe(p).get("duracao_s") or 1
        fps = max(n / dur, 0.05)
        alvo = dst / f"{i}.jpg"
        txt = f"{i}  %{{pts\\:hms}}"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf",
                        f"fps={fps:.5f},scale=360:-2,drawtext=text='{txt}':x=8:y=8:fontsize=18:fontcolor=white:"
                        f"box=1:boxcolor=black@0.6,tile={n // 2}x2", "-frames:v", "1", str(alvo)], check=False)
        if not alvo.exists():  # ffmpeg sem drawtext: folha sem carimbo
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(p), "-vf",
                            f"fps={fps:.5f},scale=360:-2,tile={n // 2}x2", "-frames:v", "1", str(alvo)], check=False)
        print(f"{i}: {alvo}" if alvo.exists() else f"{i}: FALHOU ao gerar a folha")


def cmd_vincular(proj, com_sha=False):
    """midia/<papel>.<ext> → original no Drive (symlink, sem cópia). Só papéis com id e aprovado: true."""
    base, cat, man = raiz(), catalogo(), ler_manifesto(proj)
    papeis = {k: v for k, v in man.get("papeis", {}).items() if v.get("id") and v.get("aprovado")}
    res = resolver(base, cat, [v["id"] for v in papeis.values()], com_sha)
    dst = Path(proj) / "midia"
    dst.mkdir(parents=True, exist_ok=True)
    for papel, v in papeis.items():
        r = res[v["id"].upper()]
        if not r["arquivo"]:
            print(f"{papel}: {v['id']} PENDENTE — {r['erro']}")
            continue
        link = dst / (papel + r["arquivo"].suffix.lower())
        if link.is_symlink() or link.exists():
            link.unlink()
        link.symlink_to(r["arquivo"])
        print(f"{papel}: {link.name} → {v['id']} ({r['conferido']})")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    sha = "--sha" in sys.argv
    cmds = {"raiz": cmd_raiz, "verificar": cmd_verificar, "folha": cmd_folha, "vincular": cmd_vincular}
    if not args or args[0] not in cmds or (args[0] != "raiz" and len(args) < 2):
        sys.exit(__doc__)
    if not shutil.which("ffprobe") and args[0] in ("verificar", "folha"):
        sys.exit("ffprobe/ffmpeg não encontrados: brew install ffmpeg")
    cmds[args[0]](args[1] if len(args) > 1 else None, sha)
