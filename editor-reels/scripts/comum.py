"""Constantes e utilitários compartilhados do editor de Reels (identidade Picorelli)."""
import json
import shutil
import subprocess
import sys
from pathlib import Path

# ── Caminhos ────────────────────────────────────────────────────────────────
SCRIPTS = Path(__file__).resolve().parent
EDITOR = SCRIPTS.parent                      # editor-reels/
REPO = EDITOR.parent                         # raiz do repositório
ENTRADA = EDITOR / "entrada"
SAIDA = EDITOR / "saida"
FONTES = REPO / "fonts"                      # Inter / Inter Display (OFL)
OVERLAY = SCRIPTS / "overlay"

# ── Formato de saída ────────────────────────────────────────────────────────
W, H, FPS = 1080, 1920, 30
LUFS = -14.0
TRUE_PEAK = -1.0

# ── Áreas seguras do Instagram Reels (nada de texto/gráfico aqui) ──────────
SAFE_TOP = 250
SAFE_BOTTOM = 380
SAFE_RIGHT = 120
SAFE_LEFT = 72                               # margem editorial da marca

# ── Identidade ──────────────────────────────────────────────────────────────
BG = "#0B0B0C"
BRANCO = "#F5F5F5"
OLIVA = "#4F5E34"      # faixa com hastes / destaque de legenda
OLIVA_ILU = "#73874D"  # detalhes de ilustração

# ── Corte ───────────────────────────────────────────────────────────────────
PAUSA_MIN = 0.35       # pausas maiores que isso são cortadas
MARGEM = 0.08          # respiro mantido antes/depois da fala
PUNCH = 1.07           # punch-in seco a cada troca de bloco


def pasta_saida(video: Path) -> Path:
    p = SAIDA / Path(video).stem
    p.mkdir(parents=True, exist_ok=True)
    return p


def run(cmd, capturar=False, silencioso=True):
    """Executa um comando; em erro mostra o stderr e encerra."""
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.stderr.write(r.stderr[-4000:])
        raise SystemExit(f"Falhou: {' '.join(map(str, cmd[:6]))} …")
    return (r.stdout, r.stderr) if capturar else None


def ffprobe(video) -> dict:
    out, _ = run(["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(video)], capturar=True)
    d = json.loads(out)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    if v is None:
        raise SystemExit("O arquivo não tem trilha de vídeo.")
    w, h = int(v["width"]), int(v["height"])
    rot = 0
    for sd in v.get("side_data_list", []) or []:
        if "rotation" in sd:
            rot = int(sd["rotation"])
    rot = int(v.get("tags", {}).get("rotate", rot) or rot)
    if abs(rot) % 180 == 90:                 # vídeo de celular gravado em pé
        w, h = h, w
    num, den = (v.get("avg_frame_rate") or "30/1").split("/")
    fps = float(num) / float(den) if float(den) else 30.0
    return {
        "arquivo": str(video),
        "duracao": float(d["format"].get("duration") or v.get("duration") or 0),
        "largura": w, "altura": h, "fps": round(fps, 3), "rotacao": rot,
        "codec_video": v.get("codec_name"),
        "audio": None if a is None else {
            "codec": a.get("codec_name"), "canais": a.get("channels"),
            "taxa": int(a.get("sample_rate", 0)),
        },
    }


def tem(modulo: str) -> bool:
    try:
        __import__(modulo)
        return True
    except Exception:
        return False


def ferramentas() -> dict:
    return {
        "ffmpeg": bool(shutil.which("ffmpeg")),
        "ffprobe": bool(shutil.which("ffprobe")),
        "node": bool(shutil.which("node")),
        "faster_whisper": tem("faster_whisper"),
        "opencv": tem("cv2"),
    }


def salvar_json(caminho: Path, dados):
    caminho.write_text(json.dumps(dados, ensure_ascii=False, indent=2), encoding="utf-8")


def ler_json(caminho: Path):
    return json.loads(Path(caminho).read_text(encoding="utf-8"))
