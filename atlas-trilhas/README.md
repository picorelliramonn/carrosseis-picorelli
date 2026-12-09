# Atlas de Trilhas

Atlas interativo (Leaflet, HUD de jogo de estratégia) gerado a partir dos `.gpx` da pasta `trilhas/`.
Projeto independente: não usa nem altera os carrosséis/reels do repositório.

## Rodar
```bash
cd atlas-trilhas
python3 build_map.py          # lê trilhas/*.gpx (e *.geojson) → data/trilhas.json
python3 -m http.server 8000   # abra http://localhost:8000
```
Precisa de servidor local (o navegador bloqueia `fetch` em `file://`). Só Python 3 da biblioteca padrão.
O mapa base (CARTO escuro / Esri satélite) precisa de internet; o resto é local.

- Nova trilha: solte o `.gpx` em `trilhas/` e rode `python3 build_map.py` de novo.
- Pasta vazia (ou `python3 build_map.py --demo`): cria 3 trilhas fictícias em GeoJSON para testar a interface.
- Link direto para uma trilha: `http://localhost:8000/#<id-da-trilha>`.

## Pontos de interesse — `pontos.json`
Editar `atlas-trilhas/pontos.json` e recarregar a página (não precisa rebuild).
Cada ponto: `trilha` (id = nome do arquivo sem extensão, ou `"*"`), `categoria` (`maravilha` | `apoio`),
`tipo` (`mirante`, `praia`, `cachoeira`, `marco`, `agua`, `resgate`, `sombra`, `abrigo`), `nome`, `nota`
e a posição: `km` (encaixa no traçado) **ou** `lat` + `lon`.

## Arquivos
- `build_map.py` — leitura, D+ com histerese, perfil, setores hexagonais, terreno, dificuldade, selos.
- `index.html`, `css/atlas.css`, `js/atlas.js` — interface (lentes, ficha, gráfico ↔ mapa, almanaque).
- `vendor/leaflet/` — Leaflet 1.9.4 (BSD-2). `fonts/` — Inter (OFL).
