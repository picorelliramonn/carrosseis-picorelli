---
name: carrossel-vivo
description: Cria carrosséis 4:5 (1080×1350) do tema à entrega — estratégia, narrativa, copy, capa, crítica e versão viva em MP4 por slide — no motor render.js/window.seek(t) do repo. Ativa quando o pedido é carrossel (post em slides, carrossel vivo, capa de carrossel). NÃO cria Reels 9:16 (reel-falado/reel-motion), NÃO escreve a legenda do post (reels-copy), NÃO edita slides prontos nem os vídeos da raiz. Usa dores-solucoes-hibrido como base de conteúdo quando o tema for diagnóstico.
---

# Carrossel Vivo — do tema à entrega

Carrossel 4:5 (1080×1350), um MP4 por slide, no sistema visual do `CLAUDE.md`.
Cada carrossel novo vive em `carrossel-NN/`; **nunca** edite `slides/slide-01.html`
nem nenhum arquivo de `slides/`, e nunca sobrescreva os vídeos da raiz.

## Fluxo (nesta ordem, sem pular etapa)

1. **BRIEF** — tema, objetivo (saves / shares / comentários / follows), público,
   arquétipo (System, Formula, Teardown, Vault, Template ou Confession), número
   de slides (5–10), referência visual se houver (chega por `media-director`;
   nunca baixe post do Instagram com cookies de navegador). Escreva as seis
   perguntas das invariantes (`references/metodo-carrossel.md` §1) e a variação,
   se houver, com motivo. Sem BRIEF, não desenhe.
2. **Conteúdo** — se o tema for diagnóstico (dor → causa → correção), a base é
   `dores-solucoes-hibrido`: sintoma observável → causa técnica → prescrição
   concreta (séries, zonas, estrutura de sessão/semana). Sem prescrição
   concreta, o slide não está pronto. Linguagem de treinador; proibidos os
   clichês de IA ("supere seus limites", "sem dor não há ganho",
   "transforme sua vida").
3. **Copy slide a slide** — siga `references/metodo-carrossel.md` §4 (capa,
   slide 2, regras, virada, payoff). Mediana ≤ 10 palavras por frase, zero
   pergunta retórica, zero hype, uma linha de print por slide.
4. **Capa por último** — com a linha mais forte do carrossel. Teste a 128 px
   (grade) e a 390 px (feed) antes de aprovar.
5. **Estático** — monte os slides em `carrossel-NN/slides/` a partir de
   `templates/` (capa, conteúdo, fechamento), reaproveitando o motor por
   referência (`../../slides/engine.js`, `scene.js`, `base.css`) sem editá-los.
   Ajustes próprios ficam em `carrossel-NN/slides/` (ex.: `c2.css`).
   Renderize os PNGs do quadro 0 e mostre ao Ramon antes de animar.
6. **Crítica** — protocolo em `references/critica-e-carrossel-vivo.md`:
   construtor + 3 críticos (Briefing, Sistema, Visual), vereditos binários
   APROVADO/REPROVADO, até os três aprovarem e o resultado vencer a
   comparação com a referência. Rubrica e anti-aislop no mesmo arquivo.
7. **Vivo** — só depois do estático aprovado. Storyboard por batida, duração
   4/6/8 s por slide (múltiplos de 2 compassos de 0,5 s a 120 BPM), quadro 0
   idêntico ao PNG aprovado, sem movimento nos últimos 0,8 s.
   Render: `node render.js carrossel-NN/slides/slide-XX.html carrossel-NN/slide-XX.mp4 <4|6|8>`.
8. **Entrega** — MP4s em `carrossel-NN/slide-XX.mp4`, na ordem, sem música do
   Instagram por cima. A legenda do post é de `reels-copy` (`legenda.txt`),
   não desta skill. Relate notas por rodada, os três piores problemas
   corrigidos e os testes (quadro 0, loop, som).

## Regras fixas (do `CLAUDE.md` — não negocie)

- **Formato:** 1080×1350, 30 fps, H.264 High, `yuv420p`, bt709, `+faststart`,
  CRF 14 / tune animation. Áudio do `render.js`, -14 LUFS, true peak ≤ -1 dBTP.
- **Motor:** tudo é função pura de `t` via `window.seek(t)`. Proibido
  `setTimeout`, `setInterval`, `requestAnimationFrame`, transições/animações
  CSS, `Math.random` sem seed, `Date.now`, `translate3d`, `will-change`.
  O quadro 0 já nasce completo e legível.
- **Paleta:** fundo `#0B0B0C`, texto `#F5F5F5`, secundário `#B8BBC2`,
  faixa oliva `#4F5E34` (só como faixa retangular com hastes, atrás de
  palavras-chave brancas), detalhes SVG `#73874D`.
- **Sistema visual:** malha de ruas a -14°, rota pontilhada `#73874D`,
  película uniforme `rgba(11,11,12,0.72)` sobre foto (nunca degradê),
  rodapé "PICORELLI ASSESSORIA ESPORTIVA" no canto inferior esquerdo.
  Sem numeração de slide na arte, sem `@` na arte, margem de 72 px,
  cantos superior direito e inferior direito livres.
- **Fontes:** Inter / Inter Display, locais, em `fonts/`. Nada baixado de
  Google Fonts/Fontshare. Texto sempre desenhado em código, nunca imagem
  de texto, nunca texto pedido a gerador de imagem.
- **Movimento:** suavidade (easing), peso (squash & stretch sutil) e batidas
  a 120 BPM (a cada 0,5 s). Entradas por carimbo, deslize com easing,
  máscara (clip) ou desenho do fio. Proibido fade de entrada, brilho, neon,
  partícula, glitch.
- **Foto (opcional):** `fotos/foto-XX.jpg`, `object-fit: cover`, zoom suave
  só com `transform: scale()` (1,00 → 1,03 → 1,00), de volta ao repouso
  antes dos últimos 0,8 s. Foto ausente = fundo preto fosco.

## O que esta skill NÃO faz

- Reels 9:16 → `reel-falado` (bruto falado) ou `reel-motion` (motion sem aparecer).
- Legenda do post → `reels-copy`. Abertura em tela de reel → `ganchos-corrida-hibrido`.
- Geração de imagem/vídeo por IA paga, download de post do Instagram,
  instaladores ou scripts de terceiros: nada disso entra no repo.
- Referência visual: chega por `media-director`; a perícia dela segue
  `references/metodo-carrossel.md` §8.

## Referências

- `references/metodo-carrossel.md` — invariantes, padrão-base, estratégia por
  objetivo, narrativa em 6 posições, copy, capa, variações, perícia de
  referência, atlas de fontes.
- `references/critica-e-carrossel-vivo.md` — protocolo loop-de-design
  (construtor + 3 críticos), rubrica, carrossel vivo em MP4 por slide.
- `templates/` — esqueletos de slide por posição, escritos do zero no padrão
  do repo: `capa.html`, `conteudo.html`, `fechamento.html`.
