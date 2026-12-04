---
name: motion-effects
description: Presets de efeitos sutis da série PROVA DOS GUERREIROS (motion-reels/prova-dos-guerreiros/_base/efeitos.js) — clipReveal, zoomPunch, drawPath, telemetryDecode, microShake. Use ao animar títulos, faixa verde-oliva, traçados SVG, tags técnicas ou alertas em um episódio de Reels da série, e ao revisar se os efeitos estão moderados e dentro das áreas seguras.
---

# Efeitos sutis da série (Reels 1080x1920)

Arquivos: `_base/efeitos.js` (presets, `window.Efeitos`) + `_base/efeitos.css`. Carregue depois de `engine.js` e `serie.js`:

```html
<link rel="stylesheet" href="../_base/efeitos.css">
<script src="../_base/engine.js"></script><script src="../_base/serie.js"></script><script src="../_base/efeitos.js"></script>
```

Todos são funções puras do tempo local da cena (`lt`), chamadas dentro de `cena("#cX", t0, t1, (lt, el) => { … })`.
Proibido: `setTimeout`, `requestAnimationFrame` no render, `Math.random`, `translate3d`, `will-change`.

| Preset | Chamada | Uso | Duração |
|---|---|---|---|
| `clipReveal` | `Efeitos.clipReveal(linha, lt, t0, 0.32)` | Revelação seca (esq. → dir.) de linhas do título e da faixa `#4F5E34`. O `inset` tem margens negativas para não cortar hastes e acentos. | 0,3–0,35 s |
| `zoomPunch` | `el._punch = Efeitos.zoomPunch(lt)` | Pulso de escala 1,04 → 1,00 no **fundo** da cena (o `serie.js` aplica). Só na entrada de cenas com foto/vídeo. | 0,16 s |
| `drawPath` | `Efeitos.drawPath(path, lt, t0, 0.9)` | Desenha traçados SVG (escadaria, rota, régua). | 0,6–1,0 s |
| `telemetryDecode` | `Efeitos.telemetryDecode(span, lt, 0, 0.25)` | "Decodifica" tags técnicas pequenas do topo. Nunca em títulos ou textos longos. | 0,25 s |
| `microShake` | `const [dx, dy] = Efeitos.microShake(lt, tTrava)` | Tremida 2–3 px em 2D. Só em alertas e travas (ex.: "TEMPO ENCERRADO", "+10s"). | 0,12 s |

## Regra de uso moderado
- No máximo **1 efeito de entrada por elemento**; o resto é o ritmo de batidas (120 BPM) que a série já tem.
- `zoomPunch` só em cenas com mídia de fundo; nunca em todas as cenas.
- `microShake` no máximo 1–2 vezes por vídeo. Nada de glitch, RGB split, flash, blur pesado, neon ou partículas.
- Os efeitos não mudam layout, paleta (`#0B0B0C`, `#F5F5F5`, `#4F5E34`) nem tipografia.

## Áreas seguras do Reels
- Topo **250 px**, base **380 px**, direita **120 px** livres; margem editorial esquerda 72 px.
- `zoomPunch` escala só o fundo (texto e SVG não saem do lugar). `microShake` (≤ 3 px) não pode empurrar nada para fora da área útil.
- Sempre gere os previews (`render.py <ep> --previews`) e rode a checagem de caixas antes do `--final`.
