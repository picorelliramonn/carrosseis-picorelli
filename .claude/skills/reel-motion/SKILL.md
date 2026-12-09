---
name: reel-motion
description: Cria Reels 9:16 de motion graphics SEM a pessoa aparecer, construídos em código (HTML/CSS/SVG + mídia real) a partir de um tema, de um vídeo de referência ou de uma marca, no motor window.seek(t) + _base/efeitos.js + render.py. Ativa quando o pedido é reel sem aparecer, motion a partir de referência, showreel de marca ou vídeo de lançamento em motion. NÃO edita bruto falado (reel-falado), NÃO cria carrosséis (carrossel-vivo), NÃO escreve legenda do post (reels-copy), NÃO escreve abertura em tela (ganchos-corrida-hibrido). Efeitos e gramática de transições são de motion-effects; mídia real vem de media-director. Sem geração por IA dentro do repo.
---

# Reel Motion — motion graphics sem aparecer (9:16, 1080×1920, 30 fps, 120 BPM)

Reels construídos em código, sem a pessoa aparecer: a cena é HTML/CSS/SVG determinístico
(`window.seek(t)`), a mídia real chega tratada por `media-director` e o render é
`_base/captura.js` + `_base/render.py`. Nada aqui gera vídeo por IA: se o Ramon quiser
mídia gerada fora, isso é opt-in com chave e custo próprios — ver `references/estilos-e-briefing.md`.

## Antes de começar: o brief em 5 perguntas

Pergunte (ou confirme o que já foi dito) e escreva o brief em números antes de desenhar:

1. **Pra quê?** Reels, lançamento, explicação, anúncio, showreel de marca — e quanto tempo?
2. **O que aparece escrito na tela?** As palavras exatas. Sem elas, o agente escreve a partir do tema.
3. **Motor ou referência?** Um dos 4 motores (`references/motores-sem-aparecer.md`), o método
   "a interface narra" (`references/showreel-interface.md`), ou um vídeo de referência
   (`references/pericia-de-referencia.md`).
4. **Marca:** cores, fontes, logo. Padrão: paleta oficial abaixo.
5. **Mídia real?** Fotos/clipes do Ramon, ou só gráfico. Mídia chega por `media-director`.

Aceite "vai" como sim para todos os padrões. Um estilo/motor por reel. Nunca misture
dois motores no mesmo reel.

## Paleta e identidade (não negociável — ver `CLAUDE.md`)

Fundo `#0B0B0C`, texto `#F5F5F5`, secundário `#B8BBC2`, destaque verde-oliva `#4F5E34`
(só como faixa com hastes atrás de palavra-chave branca), detalhes SVG `#73874D`.
Fontes do repo (Inter/Inter Display, em `fonts/`). Proibido: neon, degradê de tela cheia,
texto gradiente, glow, glitch/RGB split, flash, partículas, emoji. Abertura em tela é de
`ganchos-corrida-hibrido`; legenda do post é de `reels-copy`.

## Motor e determinismo (regra dura)

- `window.seek(t)` é a única fonte de tempo. Proibido: `setTimeout`, `setInterval`,
  `requestAnimationFrame`, `Date.now`, `Math.random` sem seed, `translate3d`, `will-change`,
  transições/animações CSS ao vivo, `<video autoplay>`.
- Efeitos só pelos presets de `_base/efeitos.js`: `clipReveal`, `zoomPunch` (só no fundo),
  `drawPath`, `telemetryDecode` (só tags técnicas pequenas), `microShake` (só alertas, máx. 1–2).
  Curvas, durações, ritmo e transições seguem `motion-effects` — esta skill não cria gramática própria.
- Quadro 0 completo e legível. Mudança visual a cada 2–4 s; virada de energia a 50–60% do vídeo.
- Áreas seguras: topo 250 px, base 380 px, direita 120 px livres; margem esquerda 72 px.
- Trilha própria, sutil e grave; mix em **-14 LUFS**, true peak ≤ -1 dBTP.
- Exportação: H.264, `yuv420p`, bt709, 30 fps, AAC 192k/48 kHz, `+faststart`.

## Fluxo (ordem fixa)

1. **Brief em números** (as 5 perguntas): duração, palavras exatas, paleta, curvas, lista do que não pode.
2. **Motor ou perícia.** Motor: leia o motor escolhido em `references/motores-sem-aparecer.md`
   e siga estrutura, tempos e checagens dele. Referência: faça a perícia em 3 camadas
   (`references/pericia-de-referencia.md`) e nomeie o mecanismo do filme em uma frase.
3. **Cards estáticos — o portão principal.** Um card por cena/beat, no tamanho final, com as
   palavras reais, a fonte real, as cores reais e a mídia real já no lugar, mais uma nota do
   que se move primeiro e para onde vai a emenda, e um mapa de emendas. Mostre ao Ramon e
   espere o sim. Corrigir aqui é conversa; corrigir depois de animar é retrabalho.
4. **Construir** no motor do repo (`window.seek(t)` + `_base/efeitos.js`), um movimento herói
   por cena, pousando na batida (120 BPM = 0,5 s por tempo; movimento começa ~2 quadros antes).
5. **QA.** `python3 _base/render.py <ep> --previews` → olhar 1 frame por cena + frames de
   pico/pouso; contar elementos em movimento (≤ ⅓ por frame); hold ≥ nº de palavras × 0,35 s;
   caixas dentro das áreas seguras; quadro 0 completo. Se houver referência, rode o protocolo
   de aceite por assinatura de movimento (`references/pericia-de-referencia.md`). Só então `--final`.
6. **Entrega.** Caminho do MP4, duração, resultado das checagens (inclusive reprovações) e o que
   não foi verificado. Nunca publique nem envie o vídeo: postar é com o Ramon.

## Regras da casa

- Da referência copiamos método, ritmo, som e física. **Nunca o conteúdo**: tema, frases,
  imagens e exemplos são sempre do projeto. Nada de marca de terceiros, salvo a marca que é o assunto.
- Fato é fato: confira cada afirmação em fonte confiável antes de pôr no roteiro; nenhum número inventado.
- Texto sempre legível e inteiro: nenhuma palavra cortada, coberta ou colada na borda; nada na
  faixa dos botões do Instagram.
- Cada reel na sua pasta. Nunca altere `_base/` nem as skills existentes.
- Se o pedido for gravação falada, carrossel, legenda ou abertura em tela, delegue para
  `reel-falado`, `carrossel-vivo`, `reels-copy` ou `ganchos-corrida-hibrido` — não faça aqui.
