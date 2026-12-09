---
name: reel-falado
description: Edita Reels 9:16 a partir de gravação bruta da pessoa falando — corte por palavras (silêncios, respirações, vícios, erros, repetições) + montagem VSL com interface animada e legenda, no motor window.seek(t) + _base/efeitos.js. Use quando o usuário enviar um vídeo bruto falado para editar, ou pedir para "editar esse reel", "corta e edita", "limpa e edita esse vídeo". NÃO cria reels sem aparecer (reel-motion), NÃO cria carrosséis (carrossel-vivo), NÃO escreve a abertura em tela (ganchos-corrida-hibrido), NÃO escreve a legenda do post (reels-copy). Efeitos e QA são de motion-effects; recepção e tratamento de mídia são de media-director. Transcrição/corte de bruto falado também pode ser feito pelo sistema editor-reels/ existente — use reel-falado quando o pedido for editar um reel falado com montagem VSL/interface animada e legenda; use editor-reels/ quando o pedido for só transcrever/cortar o bruto sem a montagem VSL.
---

# Reel falado — corte por palavras + montagem VSL

**Entrega:** Reel 9:16 (1080×1920, 30 fps) editado a partir da gravação bruta da pessoa falando: corte por palavras + montagem em que a fala vira interface animada + legenda fixa. Duração típica: 35–45 s.

## Quando usar — e quando não usar

| Pedido | Skill |
|---|---|
| Editar um vídeo bruto falado, com montagem VSL/interface animada e legenda | **reel-falado** (esta) |
| Só transcrever e cortar o bruto, sem a montagem VSL | `editor-reels/` (sistema existente; não duplique) |
| Reel sem a pessoa aparecer | reel-motion |
| Carrossel 4:5 | carrossel-vivo |
| Abertura em tela (primeiros 3 s) | ganchos-corrida-hibrido |
| Legenda do post no Instagram | reels-copy |
| Efeitos, transições e QA de movimento | motion-effects |
| Receber/inspecionar/tratar a mídia bruta | media-director |

## Stack fixa (não trocar)

- Motor determinístico: `window.seek(t)` + `_base/efeitos.js` + `_base/render.py` (captura Playwright, quadro a quadro). Proibido: `setTimeout`, `setInterval`, `requestAnimationFrame`, transições/animações CSS ao vivo, `Math.random` sem seed, `translate3d`, `will-change`, HyperFrames/Remotion/GSAP. Quadro 0 completo e legível.
- Ritmo: 120 BPM (batida a cada 0,5 s). Algo novo na tela a cada 1,5–3 s.
- Paleta oficial: fundo `#0B0B0C`, texto `#F5F5F5`, secundário `#B8BBC2`, destaque verde-oliva `#4F5E34` (só como faixa com hastes atrás de palavras-chave brancas), detalhes SVG `#73874D`. Fontes do repo: Inter / Inter Display (em `fonts/`). Proibido: neon, degradê de tela cheia, texto gradiente, glow, emoji, `@` na arte.
- Áreas seguras do Reels: topo **250 px**, base **380 px**, direita **120 px** livres; margem editorial esquerda **72 px**. Nada de texto, legenda ou gráfico fora delas.
- Exportação: H.264 High, `yuv420p`, bt709, 30 fps, CRF 16, `+faststart`; áudio AAC 192k / 48 kHz, **−14 LUFS**, true peak ≤ −1 dBTP.

## Fluxo (ordem fixa)

1. **Mídia** — `media-director`: localizar, inspecionar (ffprobe, frames de controle), tratar (dessaturação 80–85 %, película `rgba(11,11,12,0.72)`). Nunca apague o bruto.
2. **Corte por palavras** — ver `references/corte-por-palavras.md`. Uma frase, uma tomada: a melhor completa. Saem silêncios, respirações, vícios ("éé", "hum"), gaguejos, erros, retomadas e repetições. Critério duro: **nenhuma palavra comida**; nenhuma pausa > 0,25 s no corte. Depois de qualquer recorte novo, retranscreva e remapeie tudo que dependia dos tempos — nunca misture tempos do bruto com os do vídeo limpo.
3. **Mapa de beats** — ver `references/gramatica-vsl.md`. Tabela tempo × fala × câmera × peça, escrita **antes** de montar. Cada peça entra no onset exato da palavra ancorada no transcript (nunca em "segundos chutados").
4. **Montagem VSL** — ver `references/gramatica-vsl.md`. Alternância FULL (tela cheia com punch-in) ↔ SPLIT (conteúdo em cima, apresentador num card embaixo); cada palavra-chave vira uma peça de interface que entra exatamente na palavra. Abertura em tela é de `ganchos-corrida-hibrido`.
5. **Variante documentário-colagem** (opcional, quando o tema pede pouco rosto) — ver `references/documentario-colagem.md`. O rosto fica em 14–21 % do vídeo; o resto são imagens reais como peças sobre película escura, com câmera viva. O plano de edição (3 designs por trecho) é aprovado pelo Ramon **antes** de animar.
6. **QA** — `motion-effects`: previews quadro a quadro, ≤ ⅓ dos elementos em movimento por frame, hold ≥ 0,35 s/palavra, caixas dentro das áreas seguras, rosto nunca coberto. Só então o `--final`.
7. **Entrega** — caminho do MP4 final, duração (bruto → corte → final), LUFS e pico, o que ficou de fora no corte, correções de legenda, pontos abertos. **Nunca publicar nem enviar o vídeo.**

## Regras da casa (valem por cima de tudo)

- **Rosto nunca coberto:** nenhuma peça sobre o rosto (da testa ao queixo), nem por um instante. Sem espaço acima da cabeça (< ~300 px livres), tudo vai para o peito ou para SPLIT.
- **Material real e verificado:** todo fato e número na tela tem fonte oficial (com data da consulta) em `SOURCES.md`; nunca invente logo, print, número ou resultado. Sem print oficial, ilustração declarada.
- **Legenda em posição fixa** dentro das áreas seguras (terço médio-inferior, base em 1490 px), blocos de 2–4 palavras, Inter Display Bold, caixa alta, branco `#F5F5F5`, palavra falada com marca-texto `#4F5E34`. **Não** segue a boca (rastreio facial não migra) e **não** há remoção de fundo (recorte externo, se preciso).
- **Som enxuto:** ≤ 0,85 SFX/s, só em peças grandes; voz a −14 LUFS. Sem música por padrão.
- **Banidos:** glitch/RGB split, flash, partículas, glow, neon, shake decorativo, easing elástico, spin, degradê de tela cheia, texto gradiente, emoji. Pele roxa/azul da skill de origem **não** migra (a cor vive nos gráficos, não no rosto).

## Referências

- `references/corte-por-palavras.md` — regras de corte, formato do transcript, critérios de conferência de emendas.
- `references/gramatica-vsl.md` — beats, FULL/SPLIT/PIP, palavra-chave virando peça de interface, regras da casa.
- `references/documentario-colagem.md` — método documentário em colagem: pouco rosto, imagens reais sobre película escura, câmera viva, painel de plano de edição.
