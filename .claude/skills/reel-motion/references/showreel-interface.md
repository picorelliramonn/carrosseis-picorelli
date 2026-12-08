# Showreel — "a interface narra"

Método de design + motion para showreels e reels de marca curtos (15 s, 30 s, 60 s):
**a interface conta a história.** Um hook-provocação é montado na tela palavra a palavra;
cada capítulo é uma etiqueta de UI que se aperta (o chip); o trabalho ou o produto invade a
tela como prova, em galerias de cards, preso à batida; e toda emenda é um elemento da cena
virando a transição. O filme fecha invertendo a frase do começo.

Antes de desenhar, responda por escrito: **qual é o chip do meu projeto, qual é a prova, e
qual frase o final inverte?** Sem as três respostas, o resultado é "cenas bonitas", não um filme.

## Por que o método funciona

1. **É um argumento, não uma colagem.** Loop aberto no quadro 0, promessa, provas, e a mesma
   frase invertida no fim. O espectador fica para ver o loop fechar.
2. **A linguagem visual é a ferramenta do próprio assunto.** O público lê competência antes de
   ler uma palavra. Por isso, no projeto, **a UI é a da marca**.
3. **Um título de capítulo reconhecível** (o chip), repetido várias vezes. Em 5 s o espectador
   aprende a gramática e passa a *esperar* o próximo chip; essa antecipação é retenção.
4. **Cada prova no formato do próprio conteúdo**: vídeo curto em card 9:16, vídeo longo em tela
   cheia, som como timeline, cor como antes/depois. O enquadramento é o argumento.
5. **Rajada ↔ silêncio, medidos:** amplitude ~5×, ~40% do filme em quase-parada, cortes a cada
   6–13 quadros nas rajadas, ~94% deles a ≤ 2 quadros de uma batida. O chip parado (0,5–1 s) é
   o vale antes do soco.
6. **Nenhuma transição genérica**: texto vira risco, chip vira risco, card vira tela, tela vira card.
   Há sempre UM elemento condutor que o olho segue.
7. **Física de câmera real**: antecipação lenta (6–8 quadros) → rajada curta com motion blur
   (2–3 quadros) → assentamento longo (10–12 quadros). Parado é nítido, rápido é borrado.

## O arco (escale pela duração)

| Função | O que acontece | 15 s | 30 s | 60 s |
|---|---|---|---|---|
| **Hook-provocação** | frase palavra a palavra; 1–2 palavras-chave dentro do dispositivo de título | 0–2,5 | 0–3 | 0–3,5 |
| **Pivô** | zoom-through → promessa ("aqui está o porquê") + chip nasce de um botão "+" | 2,5–4 | 3–6 | 3,5–6,5 |
| **Capítulos** | chip → rajada de prova no formato certo, 1 enquadramento novo por capítulo | 2 caps · 4–11,5 | 3–4 caps · 6–24 | 5–6 caps · 6,5–45 |
| **Payoff** | 1 quadro de vazio → frase de virada segura ~1 s → **SOCO**: a frase do hook invertida | 11,5–13 | 24–27 | 45–49 |
| **Lockup** | identidade + CTA + moldura de volta; segura parado; música desce | 13–15 | 27–30 | 49–60 |

Em 15 s não cabe tudo: **2 capítulos, 1 drop, 1 soco**. O drop da música recebe a maior mudança
de enquadramento do filme.

## Os 6 dispositivos — e a tradução para a marca

Cada dispositivo vira o átomo nativo da UI da marca, aquele que o público já conhece de tela.
**O dispositivo é da marca; a gramática é da referência.** Se a marca não tem átomo para um
slot, use o slot neutro (a forma da referência, na paleta da marca). Nunca invente um "átomo"
que finja ser da marca.

| Slot | Função narrativa | Critério do átomo nativo |
|---|---|---|
| **Título** | destacar a palavra-chave do hook enquanto a frase se monta | um campo onde se *escreve* ou *seleciona* na marca (busca, prompt, editor, compositor) |
| **Capítulo** | nomear o capítulo; o espectador aprende e passa a esperar | um seletor da marca (chip, tag, aba, filtro, categoria) com estado "ativo" |
| **Prova** | mostrar o trabalho/produto no formato certo | o card de conteúdo da marca (thumbnail, post, faixa, tela) com os metadados reais |
| **Linha do tempo** | processo, volume, progresso | a barra/linha/gráfico nativo (progresso, stories, waveform, analytics) |
| **Anotação** | apontar um detalhe, dar o "clique" | um estado de interação da marca (curtir, seguir, sino, check, toast) |
| **Lockup** | assinatura + CTA | a página de perfil/cabeçalho da marca + o botão de ação principal |

**Tradução Picorelli (exemplo de mapa, confirmar com o Ramon):**

| Slot | Átomo Picorelli |
|---|---|
| Título | campo de busca/planilha digitando o hook; a barra de progresso sublinha a palavra-chave |
| Capítulo | chips de treino ("Funcional", "Corrida", "HYROX", "Prova") |
| Prova | cards 9:16 de treino/prova com selo de duração; cards 4:5 de carrossel |
| Linha do tempo | barra de pace/tempo da prova, com marcas de quilômetro |
| Anotação | coração do like, "Seguir", contador de alunos subindo |
| Lockup | cabeçalho do perfil @ramonpicorelli + CTA ("Comenta PROVA") |

**Conformidade de marca:** antes de desenhar, escreva tamanho mínimo e respiro do logo, o que
o logo pode sofrer numa transição (regra conservadora: só corte, fade, deslocamento e escala
uniforme — nunca blur, rotação, skew, stretch, recolor, sombra ou contorno), a assinatura de CTA
e a licença das fontes. Onde a diretriz proíbe animar o logo, anime o **entorno** e deixe o logo
parado e nítido. **Teste do filme sem logo:** tape o logo nos cards estáticos — a marca ainda
é óbvia? Se não, a tradução falhou.

## Dois mundos — adaptado

A referência alterna mundo escuro e mundo claro por capítulo. **Aqui só o mundo escuro é
permitido** (fundo `#0B0B0C` + película). A troca de "mundo" entre capítulos vira troca de
**textura de fundo**: malha de ruas inclinada (-14°, do sistema do repo) num capítulo, película
lisa no outro, sempre no mesmo fundo escuro. A troca nunca é por crossfade: acontece pelo
condutor (a tela cheia encolhe e revela o outro fundo em volta; um chicote corta para o outro).
Fundo nunca chapado: uma onda ou fita enorme a 2–4% de contraste, derivando devagar.

## Gramática de transições (adaptada ao motor do repo)

Hard cut é o padrão. As transições abaixo usam só o que o motor permite: `scale`, `opacity`,
`clipPath`, rotação leve — **sem `translate3d`, sem `will-change`, sem 3D real** (o leque
"3D" vira cards 2D escalonados com rotação leve; a gramática de `motion-effects` manda).
Tempos em quadros a 30 fps (multiplique os quadros da referência, a 24 fps, por 1,25).

| ID | Nome | Anatomia | Condutor | Use quando |
|---|---|---|---|---|
| T1 | **Zoom-through** | 10 q antecipação (escala 1,00→1,15) · 4 q rajada (escala ×6–8, blur, bordas da caixa viram riscos) · cena nova assenta de 0,55→1,0 em ~12 q | a palavra-chave no dispositivo de título | hook → pivô; saída de qualquer tela de texto |
| T2 | **Botão → chip** | "+" estica na horizontal em 8 q enquanto gira 45° e vira "×" · texto rola na vertical ~18 q, desacelerando, passando por 2–3 opções e travando na certa · troca para "selecionado" em 2 q | o "+" que vira "×" | nascer de cada capítulo |
| T3 | **Leque → mergulho** | título explode com eco em 2–3 q · leque de 8–14 cards gira ~22 q · o card da frente endireita e cresce até ocupar o quadro em ~14 q e **pousa no drop** | o card da frente | entrar na primeira prova; cravar no drop |
| T4 | **Tela cheia → card** | 9 q encolhendo 100→86–90% ganhando raio e sombra (o outro fundo aparece em volta) · ~12 q de deriva lateral · saída em chicote em 3 q · o próximo elemento entra **no mesmo vetor** | a borda do footage | trocar de fundo; sair de uma rajada |
| T5 | **Empurra → cortina → parede** | footage entra empurrando pela lateral em 7 q · segura ~22 q (versão "antes") · encolhe para card em ~18 q **enquanto uma cortina vertical revela a versão "depois"** · recuo para uma parede de cards em ~36 q | a cortina | mostrar transformação (antes/depois); revelar volume |
| T6 | **Chicote** | o grupo inteiro atravessa em 2–3 q com blur direcional; corte duro na batida | o grupo inteiro | corte de mundo na batida forte |
| T7 | **Smear de chip → corte** | chip parado · estica em X (×1,3) em 1 q · vira um risco de tela inteira (×6–9 em X, blur) em 4 q · **corte duro por trás do risco, na batida** | o chip esticando até virar risco | chip → rajada de amostras |
| T8 | **Vazio → frase → soco** | 1 q de fundo vazio · palavras entram da direita com blur em cascata (8 q) · segura encolhendo devagar 1,0→0,8 (~22 q) · encolhe mais rápido 4 q · **soco**: a frase final entra a ×1,4 com um risco do acento (1 q) · assenta ×1,4→×0,85 em ~12 q | a frase, que encolhe antes do soco | payoff |

**As seis leis de física** (valem para qualquer tween do filme):
1. **Antecipação → rajada → assentamento.** Ease-in lento (6–8 q) → 2–3 q de rajada → ease-out
   longo (10–12 q). A rajada é curta; o assentamento é longo.
2. **Motion blur só na rajada.** Parado é nítido; lento é nítido; só o que atravessa mais de uma
   largura própria por quadro ganha blur (1–3 elementos por filme, não todo tween).
3. **Continuidade de vetor.** O que entra na cena nova entra na direção em que a cena velha saiu.
4. **O elemento vira a transição.** Não existe camada de "transição"; existe um elemento que muda de papel.
5. **Deriva só nas seguras**, ≤ 3% de escala ao longo da segura. Fora das seguras, parado é parado.
6. **O soco pousa na batida** (≤ 2 quadros), e o drop recebe a maior mudança de enquadramento.

## Componentes (padrões em texto — sem pasta `templates/`)

- **Dispositivo de título:** caixa de seleção com alças — borda de 4 px na cor de acento, fundo
  com 15% do acento, alças brancas de 24 px nos cantos, inclinada ±2–3°. Entrada: a caixa
  "desenha" de 0,6→1 em escala X; as alças pipocam 1 quadro depois. No repo, o acento é oliva
  (`#4F5E34` faixa com hastes / `#73874D` traço), nunca ciano/coral.
- **Chip de capítulo:** pílula com "×", altura 120 px (a 1080p), raio 999 px, sombra difusa.
  No mundo escuro, o estado "selecionado" ganha o acento. O nascimento é a T2.
- **Card de prova:** raio ≈ 9% da largura, sombra difusa (nunca dura), `object-fit: cover`.
  Moldura/bisel no mundo escuro.
- **Leque:** 8–14 cards escalonados (x e rotação por índice); o card que mergulha é um elemento
  2D separado, não parte do leque.
- **Carrossel de verticais:** três colunas de cards 9:16; cada coluna desliza um card inteiro por
  vez em 8 q, com blur só nos 3 quadros do meio. O chip fica no vão central.
- **Parede de cards:** grade de 5×4 cards mistos, gap 28 px; começa em escala 1,9 (um card enche
  a tela) e recua para 1,0 em ~36 q, derivando 40 px na diagonal.
- **Linha do tempo:** plano inclinado com faixas de clips; cada clip é uma barra arredondada com
  forma de onda em SVG pré-calculada (nunca aleatória). Desliza em X durante o capítulo.
- **Anotação:** círculo de traço 4 px que se desenha em 6 q e segue um ponto do footage por
  3–5 chaves escritas à mão, não por tracking automático.
- **Cabeçalho-moldura:** rótulos nos cantos superiores (28 px, caixa alta, margem 120/90 px):
  esquerda = o que é o filme, direita = o ano/versão. Só na abertura e no fecho.
- **Lockup:** card de identidade (avatar numa moldura) + título de fecho + 2–3 linhas de CTA em
  cascata (rótulo → seta → valor), entrando 2 quadros uma depois da outra. Segura parado ≥ 1,5 s.

## Enquadramentos, tipografia e ritmo

- **Enquadramentos:** tipografia central · tela cheia · card flutuante · par de cards 9:16 com
  chip no meio · carrossel de verticais · leque · parede de cards com recuo · grade 2×2 com
  anotações · UI em tela cheia. Em 15 s use **≥ 4 enquadramentos distintos** e **no máximo 1
  novo por capítulo**. O formato do conteúdo decide o enquadramento: vertical é card 9:16,
  longo é tela cheia, volume é parede.
- **Tipografia:** uma família, dois papéis — **Título** (bold/black, 64–100 px a 1080p) e
  **Rótulo** (caixa alta, medium, 26–34 px, tracking +2–4%). Sem itálico, sem texto 3D, sem
  contorno. Dois acentos no máximo, com semântica fixa (A = seleção/ferramenta, B = escolhido/
  CTA). Em 1080×1920, nada lido abaixo de 44 px. No repo: Inter, acentos oliva.
- **Música vem ANTES da animação.** Trilha primeiro, escolhida por medição: gere 3–6 trilhas e
  meça BPM, fase (pelo bumbo), compassos e drop; escolha a que tem **arco** (intro → drop →
  parada → fim) e bumbo legível. Loop chapado reprova. Endireite a grade para um BPM que caia
  em quadro inteiro (a 30 fps, 120 BPM = 15 quadros por tempo) e desloque para o drop cair num
  tempo 1. Monte a grade de batidas e só então os beats: palavras do hook em colcheias/
  semínimas; zoom-through num tempo forte; drop = maior mudança de enquadramento; cortes nos
  onsets (≤ 2 quadros); chip parado por 1–2 tempos; soco num tempo 1; lockup pousa no 1 do
  último compasso. Cortes com duração variada dentro da rajada (1, 1, ½, ½, 1, 2 tempos), nunca
  todos iguais.
- **Som desenhado:** whoosh em todo chicote, clique em todo chip, tique no caça-níquel, impacto
  no drop e no soco, e o som nativo da marca quando existir. Master -14 LUFS, pico -1 dBTP.
- **Metas para 15 s:** amplitude ≥ 3,7×; quase-parada ≥ 30%; picos ≥ 2; ≥ 3 cortes duros;
  ≥ 70% dos cortes a ≤ 2 quadros de uma batida.

## O que NÃO fazer

- Crossfade entre capítulos. Cortes todos do mesmo tamanho. Blur em movimento lento.
- Mais de dois acentos. UI genérica "tipo app" no lugar da UI real da marca. Átomo inventado
  que finja ser da marca. Logo distorcido, recolorido ou fora das diretrizes.
- Copiar da referência: a copy, as cores, a fonte, os exemplos.
- Animar antes da grade de batidas. Colocar 4 capítulos em 15 s. Encher todo quadro de
  movimento (sem silêncio não há soco).
- Texto de preenchimento legível que não é do projeto: feeds e listas de fundo são ilegíveis
  de propósito (*greeked*) ou são dados reais.
- Capítulo sem prova real (formato que o canal/produto não tem) para "completar a estrutura".
- Protagonista pequeno: o texto do hook e o objeto de cada beat atravessam 40–80% da largura.
