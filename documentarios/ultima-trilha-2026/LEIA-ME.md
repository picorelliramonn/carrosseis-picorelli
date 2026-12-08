# Picorelli Adventure: A Última Trilha do Ano (2026)

Minidocumentário em plano contínuo (Reels 9:16 · 1080×1920 · 30 fps · 53,97 s).

- `01-narracao/`: `narracao.m4a` (52,46 s) e `transcricao.json` (faster-whisper medium, tempo por palavra).
- `02-fotos-reais/`: fotos originais. `midia/`: fotos tratadas (dessaturação ~20%, contraste leve).
- `PLANO.md`: plano do filme (Portão 1, aprovado).
- `cues.json`: gestos ancorados em palavras (2 quadros de antecipação) e blocos de legenda. `cues.js` é gerado dele.
- `index.html` + `doc.css` + `doc.js`: palco cartográfico 4200×5200 e câmera 2D; `window.seek(t)` determinístico.
  Motor reaproveitado por referência (só leitura): `motion-reels/prova-dos-guerreiros/_base/engine.js` e `efeitos.js`.
- `captura.js`: Playwright, página nova a cada quadro. `render.py`: mídia, cues, previews, render e mixagem (-14 LUFS).

```bash
python3 documentarios/ultima-trilha-2026/render.py --midia --cues   # só se mudar fotos ou narração
python3 documentarios/ultima-trilha-2026/render.py --previews
python3 documentarios/ultima-trilha-2026/render.py --final          # → ultima-trilha-2026.mp4
```

Status: MP4 final renderizado (`ultima-trilha-2026.mp4`, H.264 High 4.1 CRF 20 · AAC-LC 48 kHz · -14,0 LUFS · true peak -1,9 dBTP).
