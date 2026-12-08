# Motores sem aparecer — 4 estruturas adaptadas ao motor do repo

Quatro motores de reels sem aparecer, consolidados em texto a partir das fontes originais.
**Um motor por reel. Nunca misture** estrutura, tempos ou efeitos de dois motores no mesmo reel.

Adaptações aplicadas a todos os motores (valem por cima de cada manual de origem):
- **Fundo escuro oficial `#0B0B0C`** em todos os motores. A página branca do motor editorial
  vira fundo escuro; o "escrever sozinho" vira `telemetryDecode`/`drawPath` de `_base/efeitos.js`.
- **Neon amarelo vira oliva.** O quadro neon usa `#4F5E34` (faixa com hastes) e `#73874D`
  (traço), nunca amarelo neon.
- **Sem geração por IA dentro do repo.** Voz, imagens e trilha geradas ficam fora (ver nota
  opt-in em `estilos-e-briefing.md`). Narração, quando houver, é voz real gravada ou trilha
  instrumental; os tempos saem da palavra falada, nunca de número fixo.
- **Motor do repo:** `window.seek(t)` + `_base/efeitos.js` + `_base/render.py`, 120 BPM,
  áreas seguras (topo 250, base 380, direita 120, margem esquerda 72). Sem HyperFrames/GSAP,
  sem `translate3d`/`will-change`, sem aleatório sem seed.
- **Só o mundo escuro.** O contraste claro/escuro do showreel não entra aqui: película
  `rgba(11,11,12,0.72)` sobre a mídia, nunca fundo claro.

> Nota de paleta: `#202D11`, `#0B0D0A` e `#E8E9DF` existem apenas como **variação editorial
> opcional, quando o Ramon pedir explicitamente** — nunca como padrão. O padrão é a paleta
> oficial do `CLAUDE.md` (`#0B0B0C`, `#F5F5F5`, `#B8BBC2`, `#4F5E34`, `#73874D`).

## Motor A — Editorial ("a página que se escreve sozinha")

**Em uma frase:** cada palavra aparece na tela no instante em que é dita e a imagem que ela
evoca já está lá, numa página escura que se monta durante a frase e é trocada por corte seco
quando a frase acaba.

- **Duração típica:** ~70 s (~250 palavras, ~212 palavras/min). Frases curtas, orações fechadas.
- **Esqueleto do roteiro:** gancho contrário com o assunto na 1ª palavra (0–3 s) → autoridade/prova
  (3–6 s) → virada (pergunta ou contradição, com a 1ª foto em tela cheia) → mecanismo em blocos
  curtos → "sobe a aposta" → o outro lado → veredito (opinião) → **fecho em pergunta** que acaba
  na última palavra, sem "me segue". Palavras de virada a cada 8–12 s ("Só que", "Tanto que", "Mas").
- **Cenas (uma = uma frase):** corte seco entre frases; câmera com deriva lenta por cena
  (escala 0,95–1,07, ±22 px); telas cheias usam 1,06–1,07. Moldes, adaptados:
  - **Recorte P&B:** pessoa em P&B sobre o fundo escuro, texto acima (3–4 por reel).
  - **Cartão de foto:** foto em cartão com a palavra branca dentro, embaixo (4–5).
  - **Tela cheia:** virada/tensão, uma a cada ~12–18 s; foto 9:16 P&B com topo escuro, texto
    branco no terço de cima (4).
  - **Tipografia + manchas:** re-gancho e virada falada; palavra-chave gigante (150–200 px) (3–5).
  - **Objeto:** coisa nomeada (ampulheta, caixa, lupa) em foto recortada, entra com a cena (6–8).
  - **Sanduíche:** palavra gigante atrás da figura (2).
  - **Selos + pílulas:** opções e listas (1–2). **Prova:** cartão com o trecho real, sublinhado
    que se desenha com `drawPath` (1). **Fecho:** volta a figura da abertura; pergunta digitada
    com `telemetryDecode` (2 cenas, figura no mesmo lugar).
- **Tipografia:** Inter 500–700; palavra-chave grande, texto pequeno discreto. Nenhuma cor de
  destaque no texto — a cor vem das fotos. Palavra-chave vai na faixa oliva `#4F5E34` com hastes.
- **Cadência (checagem):** cena ≥ 1,2 s quando há mais de 3 elementos; respiro (último elemento
  novo até o corte) ≥ 0,30 s; imagem principal na tela ≥ 0,9 s; densidade ≤ 6 elementos/s;
  ≥ 70% das cenas já abrem com a imagem. Cena curta demais: junte com a vizinha; faça a imagem
  entrar no corte, nunca no meio da frase.
- **Som:** efeitos só em 4 tipos, sempre na batida: impacto grave no 1º quadro; pop em selos/
  objetos; clique em cartões e palavras-chave; painel em painéis verticais. Densidade ~0,47/s.
  Trilha instrumental constante, ~23 dB abaixo da voz, sem ducking. Final -14 LUFS.
- **Checagens:** voz completa (nenhuma frase sumiu) · margens (nada fora das áreas seguras) ·
  cadência (tabela acima) · movimento (amplitude alta, quase-parada ≥ 64%, ≥ 4 picos, medidos
  contra a referência quando houver) · olho (folha de quadros: sem sobreposição, texto legível,
  imagem fotográfica, sem logo de terceiros).

## Motor B — Dentro do mundo ("o texto mora dentro do mundo")

**Em uma frase:** cada frase acontece num MUNDO diferente (mesa vista de cima, lousa, tela de
celular, papel) e a palavra aparece DENTRO desse mundo (escrita, digitada, impressa num chip),
com a câmera sempre andando; o mundo troca por corte seco junto da 1ª palavra da frase seguinte.

- **Duração típica:** ~35 s (~100 palavras, ~183 palavras/min). Uma ideia por frase; frases de
  3 a 12 palavras. Cada frase vira um mundo, então a pontuação É a montagem.
- **Esqueleto do roteiro:** autoridade/previsão na 1ª palavra → tese → confirmação curta
  (soco de 1 s) → contraste ("não é A, é B") → consequência para você → dado surpreendente →
  "não porque X, mas porque Y" → diagnóstico → virada/promessa → **CTA de comentário com
  palavra-código**, digitado numa tela. Marque a frase-chave (tese e fecho, 1–2 por reel): ela é
  falada mais devagar.
- **Três famílias de mundo (rodízio, nunca a mesma duas vezes seguidas):**
  - **Foto-mundo** (9:16 cheio): gancho, tese, contraste, metáfora. A palavra mora numa
    SUPERFÍCIE da foto: papel, quadro, tela de aparelho, chip na mesa.
  - **Tela de app** (faixa 1:1, 720×710, barras escuras em cima e embaixo): dado, conversa,
    lista, post, busca. Conteúdo de interface: balão, linha de lista, campo digitado.
  - **Papel** (9:16, liso escuro `#0B0B0C` com película): respiro curto (1–1,5 s), número,
    conclusão. A palavra assenta pequena (30–44 px) e a linha se recentra.
- **Moldes medidos (adaptar ao motor do repo):** visor de câmera sobre foto; visualizador de
  fotos; celular com texto digitado na tela; composer (o mundo anterior vira a imagem anexada
  do post); flatlay com aparelho; lousa escura com texto que segue a perspectiva e palavra-chave
  em oliva sublinhada com laço desenhado por `drawPath`; "atravessar a palavra" (a câmera entra
  na frase até as letras virarem 1º plano nas bordas e o centro ficar livre para a próxima);
  tela de aparelho horizontal quando a frase tem 2 linhas.
- **Cadência:** mundo ≥ 1,0 s (mediana 1,8–3,0 s); corte 0–0,25 s antes da 1ª palavra da frase;
  respiro ≥ 0,45 s (≥ 0,15 s se o mundo termina digitando); maior vazio sem novidade ≤ 1,15 s;
  mundo > 3 s sempre tem câmera andando (1 evento interno a cada ≤ 2,5 s); tempo em faixa 1:1
  entre 20–50%. A 1ª palavra chega junto da fala; a frase completa ~0,2–0,45 s antes da voz.
- **Transições:** corte seco é o padrão; as outras, uma vez cada no máximo: zoom-através com
  desfoque, quadro escuro + exposição, dissolvência com desfoque, objeto que passa na frente +
  corte, mundo dentro do mundo. **Câmera nunca parada:** push lento 1,00→1,08–1,15 com rotação
  leve; 1 movimento rápido a cada ~3 mundos (giro, rolagem, empurrão, entrada forte). O fundo
  sempre cobre o quadro (rotação pede escala maior).
- **Quadro seguro (regra nº 1):** nenhuma palavra cortada, coberta, vazando da superfície ou
  encostada em outra com a câmera parada. Enquadramento calculado a partir da largura real do
  texto, nunca no olho. Uma palavra nunca aparece antes da hora. Um cursor por vez. Interface
  no idioma da fala. Transição nunca mostra dois textos nítidos juntos.
- **Som:** menos é mais. Efeito principal é um IMPACTO na palavra de fecho da frase (~1 a cada
  3–5 s, alternando tipos, nunca o mesmo em sequência). Nada de efeito em todo corte, nada de
  sino, caixa registradora ou glitch. Trilha: cama grave contínua, ~11–20 dB abaixo da voz,
  com pausas longas e bateria só no CTA.

## Motor C — Quadro tático ("o quadro que explica a tese")

**Em uma frase:** fundo escuro com malha fina e traço oliva explicando UMA tese em 4 atos
(frase contrária → explicação com ícone → prova por repetição com 4–5 exemplos reais no mesmo
molde → síntese em lista → CTA palavra a palavra), sobre uma trilha de ~101 BPM que faz DROP
no 1º exemplo e PARA na síntese. Sem câmera: tudo entra e fica.

- **Duração típica:** ~42 s (~110 palavras). Roteiro marcado por ato:
  `[gancho] [ponte] [tese] [reframe] [prova] [sintese] [lista] [cta]`.
- **Esqueleto:** gancho de 3–4 palavras contra uma crença (vira o título gigante) → ponte de
  3–5 palavras → tese (a ÚLTIMA palavra vira a palavra manuscrita) → reframe com 2 palavras-
  herói (causa → efeito) → prova: 4–5 linhas, todas no mesmo molde ("X não vende A, vende B";
  a 2ª metade começa com o verbo e termina na palavra-payoff, em oliva) → síntese (vira a tarja
  oliva) → lista (itens de 1–4 palavras; as 3 primeiras viram o `>prompt`) → CTA (a palavra
  depois de "comenta" ganha aspas na tela; use a palavra do gancho — fecha o loop).
- **Moldes por ato:** gancho — colagem P&B entra pela direita, título gigante empilhado à
  esquerda, 1 palavra por linha, objeto fotográfico sobe no fim do título; fundo — malha fina
  30,5 px que ROLA para baixo a 30 px/s em ponte, tese, reframe e síntese; nos cartões e no CTA
  fica parada e as cruzes do fundo piscam rápido e independentes; ponte — flash de luz de filme
  (não degradê) e frase em 2 linhas; tese — ícone de linha no centro, legenda de 1 palavra, no
  fim o ícone cresce ×1,4 e a seta se desenha; reframe — HERÓI A em oliva cresce, foto recortada
  (pop), HERÓI B branco sobe, arco tracejado A→B; prova — cartão de exemplo: logo oficial no
  círculo + nome + régua, print real sobe com borrão, linha 1 digitada COM a fala, linha 2
  "VENDE **PAYOFF**"; síntese — flash, tarja oliva sobe e acende; lista — `>prompt` e 1 item em
  oliva por vez (some na pausa, tela vazia entre itens); CTA — 1 palavra por vez em caixa alta.
- **Voz:** o motor fixa só tom e cadência; a voz é escolhida no fim. Tom grave e plano
  (entonação ≤ 2,8 semitons), ~167 palavras/min no total, pausas curtas e iguais (~0,25 s):
  é o metrônomo do motor. Prova mais lenta (162/min), lista mais lenta (158/min), pergunta do
  CTA rápida (280/min). Palavra-payoff sempre na última posição da frase.
- **Trilha e som:** trilha melódica ~101 BPM, instrumental; arranjo pelos eventos: intro sem
  bumbo → grave some 2,6 s antes do drop → DROP no 1º exemplo → BREAK na síntese (bumbo sai,
  grave a 25%) → VOLTA no 1º item da lista, no tempo forte → groove até o fim. Trilha ~5 dB
  abaixo da voz (cama presente). Efeitos em quase toda entrada: whoosh em cada cartão e flash,
  brilho no ícone/objeto, impacto no drop, risco na seta/arco, sopro nos textos grandes.
- **Checagens:** voz completa · quadro seguro (nada cortado, coberto, encostado ou na coluna do
  Instagram com a tela parada) · movimento (amplitude alta, quase-parada ≥ 73%, ≥ 2 picos) ·
  olho (prints limpos, logos certos, imagens fotográficas).

## Motor D — Documentário ("o mini-documentário de arquivo")

**Em uma frase:** uma narradora conta uma história esquecida em 7 atos, cortando a cada ~1,5 s
entre arquivo de época, colagens recortadas sobre papel (sujeito em P&B + UMA cor), palavras
serifadas que aparecem uma a uma e cenas escuras com caixa-alta digitada — tudo com cara de
fita de arquivo.

- **Duração livre (30–60 s):** roteiro maior = mais planos. Em português, cada palavra ocupa
  ~0,43 s de tela. Roteiro marcado por ato:
  `[gancho] [contexto] [feito] [rejeicao] [salto] [moral] [cta]`.
- **Esqueleto:** gancho — contraste fama × feito escondido, a 2ª frase liga ao dia a dia de quem
  assiste (17 palavras) → contexto — "Em <época>, <personagem> não estava só <o óbvio>." (11) →
  feito — concreto e visual, dá para desenhar (13) → rejeição — frase curta e seca, 4–6 palavras
  (5) → salto — "<N> anos depois, a mesma ideia virou a base de <A>, <B> e <C>." (15) → moral —
  quiasmo que repete a palavra-tema do gancho (15) → CTA — vocativo/condição + ação + destino;
  a palavra-código vira o texto digitado no campo (10). Números por extenso na fala; a data
  abreviada vai para a TELA ("Século XIX"). Fatos checados — é conteúdo educativo.
- **Moldes (um por plano):** título digitado (caixa-alta, letra a letra, push-in) · colagem
  (papel, recortes, legenda serifada inteira desde o corte, punch-in ×1,8 na palavra-chave) ·
  documento (documento apagado, caixa-alta digitada com cursor, punch-in ×2,1 na palavra-chave
  com seleção) · objeto escuro (objeto branco sobe de baixo, caixa-alta palavra a palavra acima) ·
  arquivo (foto/filme cobrindo a tela, zoom-out 1,35→1,0, legenda serifada digitada com a data) ·
  palavras (UMA palavra por vez no centro, nasce a 0,72× e assenta em 0,3–0,4 s) · diagrama
  (traço que entra, ondas em leque, título em bloco) · cena-cor (objeto sobe, faixa rasgada cresce,
  na consequência o objeto muda de cor, gira e cai) · anos rolando (contador que rola em 0,6 s) ·
  foto (push-in 1,0→1,36, boom na virada do salto) · rótulos (rótulos que entram em cascata) ·
  quadro (retrato vira quadro com moldura) · CTA ícone (ícone + mão que clica) · CTA campo
  (campo vazado com a palavra digitada e cursor).
- **Ritmo (dinâmica que vale para qualquer duração):** em média um corte a cada 1,45–1,54 s;
  planos ≈ duração falada do ato ÷ 1,5 (gancho 5 · contexto 3 · feito 3 · rejeição 1 · salto 4 ·
  moral 3 · CTA 3, num reel de ~32 s). Nunca mais de 2 planos seguidos da mesma família;
  claro/escuro trocando a cada 1–3 planos. Nenhum plano acima de 2,9 s.
- **Texto na tela:** nada abaixo de 35 px (palco 720 px). A escrita acompanha a voz: a palavra
  entra junto de ser falada e nunca mais de 0,65 s antes. Nunca mais de ~2,5 s de fala sem nada
  escrito. Legenda branca precisa de fundo escuro — sobre céu ou tela acesa ela some.
- **Pele de arquivo (adaptada):** a fita original usava linhas de varredura, tremulação, grão,
  poeira e separação RGB. No repo, o que vale é o espírito, não o efeito proibido: película
  escura `rgba(11,11,12,0.72)`, grão fino e teto de branco (nada passa do branco do papel;
  texto branco ~190–200 de luminância). **Separação RGB e glitch são banidos** por `motion-effects`
  — não entram.
- **Som:** cama de piano/cordas sustentados, menor, sem bateria, contínua, ~20 LU abaixo da voz.
  Efeitos só presos ao TIPO de plano, e quem põe o som é o molde: boom nas viradas de capítulo
  (3 por reel), thump em cada rótulo, clique em cada palavra solta, estalo no corte que abre o
  CTA. Fora desses casos, silêncio de efeito. Final -14 LUFS, LRA ~2, true peak -1 dB.
- **Checagens:** fala completa · ritmo (1,45–1,54 s por plano; nenhum plano > 2,9 s) ·
  digitação (todo texto digitado termina e fica nítido antes do corte) · movimento (amplitude
  ≥ 3,0×, quase-parada ≥ 25%, ≥ 8 picos) · áudio (-14 LUFS) · olho (recortes limpos, uma cor
  por colagem, imagens com cara de arquivo).
