# A Última Trilha do Ano · Picorelli Adventure (Reels falado)

9:16 · 1080x1920 · 30 fps · 120 BPM · ~39,5 s. Motor reaproveitado por caminho (só leitura): `../../prova-dos-guerreiros/_base/engine.js`, `efeitos.js`, `trilha.py`.

- `midia/`: vídeos e fotos com os nomes do briefing (+ `foto-borda-falesia.jpg`, IMG_0017).
- `render.py`: montagem (EDL), `--quadros` (extrai e trata os quadros em `.quadros/`, fora do git), `--cues` (`cues.json`/`cues.js`), `--previews`, `--final`.
- `index.html` + `reel.css` + `reel.js`: cena determinística (`window.seek(t)`); `captura.js`: Playwright, página nova a cada quadro.

```
python3 render.py --quadros --cues --previews
python3 render.py --final
```
Pendência: `04-broll.mov` não chegou; o Ato 2 usa fotos (placa, borda da falésia, falésias, Maceió). Quando chegar, trocar os planos em `montar()` por trechos do vídeo.
