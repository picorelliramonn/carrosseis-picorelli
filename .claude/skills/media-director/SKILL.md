---
name: media-director
description: Checklist obrigatório ao receber vídeos (.mov/.mp4) e fotos (.jpg/.png/.heic) para os Reels da série PROVA DOS GUERREIROS — localizar os arquivos, inspecionar duração/rotação com ffprobe, extrair frames de controle antes de recortar, aplicar tratamento quase P&B, película escura com ajuste em fundos claros e zoom contínuo em fotos. Use sempre que o usuário enviar mídias para um episódio em motion-reels/prova-dos-guerreiros/.
---

# Diretor de mídia — checklist

## 1. Localizar
- `git pull` e procure também na **`main`** e na raiz do repositório (uploads pelo GitHub web costumam cair lá):
  `git fetch origin && git ls-tree -r --name-only origin/main | grep -iE "\.(mov|mp4|jpe?g|png|heic)$"`.
- Confira **extensão real e tipo** (foto × vídeo). Se divergir do roteiro (ex.: "vídeo" que chegou como `.JPG`), avise e proponha o uso — não invente mídia.
- Copie para `epXX/midia/` com nomes limpos (minúsculas, sem espaço/acento). Nunca apague os originais.

## 2. Inspecionar ANTES de recortar
```bash
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:stream_side_data=rotation:format=duration -of compact arquivo.mov
ffmpeg -v error -i arquivo.mov -vf "fps=2,scale=160:-2,tile=12x1" -frames:v 1 controle.jpg   # frames de controle
```
- Verifique **duração** contra os trechos pedidos (ex.: trecho 9,2–11,4 s num arquivo de 6,9 s não existe).
- Procure **cortes internos** (outra pessoa filmando, mudança de plano) nos frames de controle e recorte antes deles.
- Fotos: aplique `ImageOps.exif_transpose` ao conferir orientação.

## 3. Tratamento (via `episodio.json` → `render.py`)
- 9:16 preenchido (`cover`), sem barras, **sem áudio original** (`-an`).
- Dessaturação **80–85%**: `"tratamento": {"saturacao": 0.17, "contraste": 1.18, "brilho": -0.03}`.
- Película escura `rgba(11,11,12,0.72)`; em fundo claro (céu, parede branca) use `"pos": {"pelicula_auto": true}` (0,72–0,82 pelo brilho) ou `data-veil="0.80"` + `data-veil-topo` na cena.
- Fotos: `data-foto` + zoom contínuo `data-zoom0`/`data-zoom` (ex.: 1,00 → 1,07), só `scale`.
- Câmera lenta forte (> 2×): `"suave": true` no clipe (mistura de quadros, sem trancos).
- Enquadramento: `"pos": [x, y]` (0–1) centrado no rosto/ação.

## 4. Conferir
- Gere previews e olhe os frames tratados (`.frames-video/`) — inclusive o **último** quadro de cada clipe.
- Checagem de áreas seguras (topo 250, base 380, direita 120) e rodapé só nas cenas combinadas.
