# Última Trilha 2026 — reel documentário (1080×1920, 30 fps, 41,5 s)

Fluxo (sem `render160.py`, sem editar `_base/`):
1. `python3 -I ferramentas/gpx_svg.py .` → `03-mapa/` (rota real dos 542 pontos)
2. `python3 -I ferramentas/montar_voz.py .` → `.work/voz.wav` + `tempos.json` (silêncio cortado, pausas encurtadas, sem acelerar)
3. `python3 -I ferramentas/gerar_cues.py .` → `cues.json` / `cues.js`
4. Quadros das mídias em `.work/frames/` (ffmpeg, cor natural) — ver comandos no histórico do Portão 2
5. Previews: `node ferramentas/captura.js index.html png palco,2.2,14.6,30.5,41.2 preview-00…,…`
6. Render final: só após o OK do Portão 2.

Motor: `index.html` + `doc.js` (window.seek) usando `_base/engine.js` e `_base/efeitos.js` por referência.
