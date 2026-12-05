---
name: motion-effects
description: Sistema de motion da série PROVA DOS GUERREIROS (Reels 1080x1920, 30 fps, 120 BPM) — presets de _base/efeitos.js (clipReveal, zoomPunch, drawPath, telemetryDecode, microShake), contrato de determinismo, tokens de curva/duração, ritmo e retenção, gramática fechada de transições, banidos e QA antes do --final. Use ao animar títulos, faixa verde-oliva, traçados SVG, tags técnicas, telemetria ou alertas de um episódio em motion-reels/prova-dos-guerreiros/, e ao revisar se os efeitos estão moderados e dentro das áreas seguras.
---

# Motion da série (Reels 1080x1920, 30 fps, 120 BPM)

Stack fixa: HTML/CSS/SVG determinístico → `window.seek(t)` (exposto por `_base/serie.js`) → `_base/captura.js` (Playwright) → `_base/render.py` (FFmpeg + mix). **Não trocar por HyperFrames/GSAP/Remotion nem por `window.__renderAt(t)`.**

```html
<link rel="stylesheet" href="../_base/efeitos.css">
<script src="../_base/engine.js"></script><script src="../_base/serie.js"></script><script src="../_base/efeitos.js"></script>
```

Efeitos são funções puras do tempo local da cena (`lt`), chamadas em `cena("#cX", t0, t1, (lt, el) => { … })`.

| Preset | Chamada | Uso | Duração |
|---|---|---|---|
| `clipReveal` | `Efeitos.clipReveal(linha, lt, t0, 0.32)` | Revelação seca esq.→dir. de linhas do título e da faixa `#4F5E34` (inset com margem negativa preserva hastes). | 0,3–0,35 s |
| `zoomPunch` | `el._punch = Efeitos.zoomPunch(lt)` | Pulso 1,04 → 1,00 só no **fundo** (foto/vídeo) na entrada da cena. | 0,16 s |
| `drawPath` | `Efeitos.drawPath(path, lt, t0, 0.9)` | Desenha traçados SVG (rota, escadaria, régua). | 0,6–1,0 s |
| `telemetryDecode` | `Efeitos.telemetryDecode(span, lt, 0, 0.25)` | Decodifica tags técnicas pequenas. Nunca em títulos/textos longos. | 0,25 s |
| `microShake` | `const [dx, dy] = Efeitos.microShake(lt, tTrava)` | Tremida 2–3 px 2D só em alertas/travas ("TEMPO ENCERRADO", "+10s"). | 0,12 s |

## Contrato de determinismo (regra dura)
Todo valor animado é função pura de `t` (`frame = round(t × 30)`). Proibido no render:
- `Date.now()`, `performance.now()`, `setTimeout`, `setInterval`, `requestAnimationFrame` → usar `t` do `seek`.
- Transições/animações CSS ao vivo → calcular o estilo em JS a partir de `t`.
- `Math.random()` sem seed → hash determinístico de índice/quadro (como em `telemetryDecode`).
- `translate3d`, `will-change` (camadas do compositor tornam o pixel dependente do histórico).
- `<video autoplay>`, fetch/fonte/imagem não aguardados → fontes locais em `fonts/`, `document.fonts.ready` antes de montar.
- Áudio nunca é capturado do navegador: entra no mix do `render.py`.

## Tokens de curva e duração (não inventar curva por cena)
| Token | Curva (`Engine.ease` / equivalente) | Uso | Duração |
|---|---|---|---|
| `enter` | `outCubic` / outQuart | Entradas de texto e gráfico | 9–15 f (0,30–0,50 s) |
| `move` | `inOutCubic` | Deslocamentos na tela, câmera | 9–12 f |
| `exit` | ease-in (inverso de `outCubic`) | Saídas | 6–9 f |
| `pop` | `Engine.outBack(u, 1.6)` (~10% overshoot) | Número/palavra-chave | 9–14 f |
| `ambient` | `inOutSine` | Drift lento (zoom de foto 1,00→1,03→1,00) | 2–4 s |
- Saídas **30–50% mais curtas** que as entradas.
- Movimento começa **2 f (~0,05 s) antes** da batida para **pousar na** batida (120 BPM = 15 f).
- Nunca escalar a partir de 0: pouso 95%→100% + fade. Frame final travado no alvo exato.
- Squash & stretch sutil: `scaleY 0,92–0,95 / scaleX 1,05–1,08` (sx·sy ≈ 1), recupera em 4–6 f.

## Ritmo e retenção
- Mudança visual a cada **2–4 s**; cena parada > 4 s ganha mudança interna (pop de palavra, troca de mídia, push lento).
- Gancho nos primeiros 1–3 s, legível no mudo (texto: ver skill `ganchos-corrida-hibrido`). Cena 0 nunca é fade lento de logo.
- **Virada de energia a 50–60%** do vídeo (ex.: ação → card de dado, rápido → lento).
- Nunca 3+ cenas seguidas com a mesma energia (`hot` 0,8–1,5 s · `mid` 2–3,5 s · `cool` 4–6 s).
- Piso de leitura: **≥ 0,35 s/palavra**; dados/rótulos táticos **≥ 15 f/palavra**. Segurar cada tela pronta ~1 s.
- Máximo **⅓ dos elementos em movimento** por frame. 1 efeito de entrada por elemento.
- Última cena rima com a primeira (convite ao replay).

## Transições — gramática fechada
`CUT | CUT_ON_ACTION | MATCH_CUT | WHIP_PAN | WHIP_TILT | DIP_WHITE | DIP_BLACK | ZOOM | MORPH | DISSOLVE_RARE`.
Hard cut é o padrão. Se a cena "pede" outra coisa, a cena está errada. Dissolve só para mudança de tempo/lugar.

## Banidos ("Restraint is the flex")
Glitch/RGB split, flash, partículas, glow, neon, lens flare, shockwave, easing elástico/bouncy, camera shake decorativo, grid floor, números HUD falsos, corner labels, spin, degradê de tela cheia, texto gradiente, emoji. **Padrão tático = zero glitch**; exceção precisa de justificativa no brief, máx. 1–2 por vídeo, com SFX e na batida. `microShake` máx. 1–2 por vídeo; `zoomPunch` só com mídia de fundo.

## Identidade (não negociável — ver `CLAUDE.md`)
- Fundo `#0B0B0C`, texto `#F5F5F5` (secundário `#B8BBC2`), faixa de destaque `#4F5E34` com hastes; detalhes SVG `#73874D`.
- Efeitos não mudam layout, paleta nem tipografia (Inter local). Números com `font-variant-numeric: tabular-nums`.

## Áreas seguras do Reels
- Topo **250 px**, base **380 px**, direita **120 px** livres; margem editorial esquerda 72 px.
- `zoomPunch` escala só o fundo; `microShake` (≤ 3 px) não empurra nada para fora da área útil.
- Nota opcional (cross-post TikTok/Shorts): caixa mais rígida 768×960 em x=120, y=288 — só se o vídeo for republicado lá.

## Áudio e export (preset iOS validado — não alterar)
H.264 High 4.1, 30 fps constante, `yuv420p`, bt709, CRF 16 · áudio `-c:a aac -profile:a aac_low -b:a 192k -ar 48000 -ac 2 -movflags +faststart`, **-14 LUFS**, true peak ≤ -1 dBTP. Tudo já está no `render.py`.

## QA antes do `--final`
1. `python3 _base/render.py <ep> --previews` → olhar de verdade 1 frame por cena + frames de pico/pouso.
2. Contar elementos em movimento em ~5 frames (≤ ⅓).
3. Hold de cada cena ≥ nº de palavras × 0,35 s (dados: × 15 f), conferido nos tempos do `cena(...)`.
4. Caixas dentro das áreas seguras (checagem do `--previews`); quadro 0 completo e legível.
5. Só então `--final`.

Para parâmetros detalhados dos 8 efeitos e comandos FFmpeg, leia `references/catalogo-efeitos.md` quando necessário.
