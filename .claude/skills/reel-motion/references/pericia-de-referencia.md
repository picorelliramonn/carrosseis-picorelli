# Perícia de referência — medir o vídeo em números, e o aceite por assinatura de movimento

Método para recriar um motion a partir de um vídeo de referência — ou diagnosticar um
motion pronto que "está morno" sem saber por quê. A perícia roda **antes de desenhar
qualquer coisa** e o aceite roda **no fim**, comparando o resultado com a referência pela
mesma régua. Sem perícia, a fase de aceite não tem contra o que julgar e aprova qualquer coisa.

**Regra-mãe:** da referência copiamos **método e sensação** — esqueleto, ritmo, física do
movimento. **Nunca o conteúdo** — tema, exemplos, copy, marca e destinos são sempre do projeto.

## Camada 1 — Estrutura

- **Duração, formato e fps** da referência (medidos, não estimados).
- **Grades de quadros:** 1 quadro por segundo (visão geral) e 4 quadros por segundo (onde cada
  beat começa e termina). Escreva: quantos beats, o que cada um diz, quanto dura, e **qual
  elemento conduz cada emenda** (o que o olho segue de um beat para o outro).
- **Nomeie o mecanismo em uma frase**, sem vocabulário técnico, do jeito que um espectador
  descreveria o motor do filme: "o cursor dirige a tela e ela responde"; "um objeto atravessa
  o quadro e onde passa o beat troca"; "um mundo monocromático onde só o produto tem cor";
  "uma morfose contínua, sem corte". Sem a frase, a perícia vira lista de cenas bonitas, e
  cenas bonitas não dão filme.
- **Como o filme fecha:** lockup (marca + linha secundária + chip de CTA) → segura 0,8–1,0 s →
  sai para o fundo → cauda quieta. Se a referência não fechar com clareza, use esse padrão.
- **Esqueleto de frame:** para cada beat, a janela de tempo, o que o gráfico faz e de onde vem
  o material (código, foto/clipe do Ramon, ou mídia gerada fora — ver nota opt-in em
  `estilos-e-briefing.md`).

## Camada 2 — Design

Amostre cores de quadros reais em vez de adivinhar (paleta agrupada, máx. 12 cores). Registre:
fundo, tinta, secundário, superfície, e **quantos acentos existem** (os bons costumam ter UM).
Depois: família e pesos tipográficos, tracking, geometria (raios, espessura de borda, sombra —
dura ou difusa), e se há objeto 3D/fotográfico e como ele se separa do 2D.

**Prescreva com restrições, não com adjetivos.** "Limpo" não é instrução; "sem grain, sem flare,
sem vinheta, sem gradiente em texto, sem itálico" é. Estilo caótico ganha regras ("tremor só no
pouso do beat, nunca contínuo"); estilo limpo ganha lista de proibições. É a lista de
proibições que se consegue conferir depois.

- **Herói + âncora de identidade:** o objeto/marca central e o traço que precisa ler em todo
  frame (a âncora é o que faz a marca ser reconhecida de longe).
- **Regra de acento:** uma palavra por título? O acento marca sempre a ação? Onde o acento
  pode e onde não pode aparecer.
- **Movimento permitido e proibido.** Liste os dois. A lista de proibidos vale mais que a de
  permitidos.
- **Política de câmera:** fixa ou móvel? Se móvel, que movimentos (push, pan, drift) e em que
  beats. Se fixa, escreva "fixa" — é o que impede inventar um push-in "sutil" que destoa.
- **Render:** grain, flare, vinheta, blur — a política de cada um.
- **Se híbrido (2D chapado + objeto 3D ou fotográfico), escreva a lei de separação de camadas:**
  as camadas interagem fisicamente (o objeto projeta sombra no papel), mas **nunca trocam
  propriedades de render**. O 2D não recebe luz, reflexo nem sombra própria; o 3D nunca vira
  chapado. Quebrar isso quebra o estilo.
- **Adaptação ao repo:** a paleta da referência é traduzida para a paleta oficial
  (`#0B0B0C`, `#F5F5F5`, `#B8BBC2`, `#4F5E34`, `#73874D`); as regras do estilo ficam. Se a
  referência tem uma cor de assinatura, a nossa precisa ser **outra** — senão o filme parece cópia.

## Camada 3 — Movimento (a que todo mundo pula)

Movimento é o que faz um motion parecer premium — e é a camada que não se extrai no olho.
"Transição excelente" e "dinâmica boa" são impressões. Esta camada transforma impressão em número.

Meça, no vídeo da referência (baixado — estudar só no navegador não deixa comparação possível):

| Medida | O que diz |
|---|---|
| **Cortes duros** | Nenhum = filme todo em transição suave. Muitos = filme percussivo. |
| **Perfil de energia** | Quanto muda por quadro, ao longo do tempo. É o "áudio" visual do filme. |
| **Vales** | Os momentos de quase-parada. A respiração. |
| **Picos** | Os socos. |
| **Amplitude** (pico ÷ mediana) | **O número mais revelador.** Um motion premium alterna rajada e silêncio; um motion morno anda no mesmo volume o tempo todo. |

Referência medida: amplitude ~20×, ~64% do tempo em quase-parada. Uma primeira tentativa com
a mesma estrutura, paleta e tipografia fez 9× e 48% — a diferença inteira estava aqui: tudo
tinha sido crossfadeado em 0,3 s, então nada nunca socava.

**Família de ritmo** (diga antes de medir o resto):
- **Pausa e estalo:** quase-parada alta (40–75%), amplitude alta (5×–27×). O filme soca e segura.
  A câmera fica parada dentro de cada plano, porque qualquer movimento de câmera mexe o quadro
  inteiro e apaga a pausa.
- **Travelling que respira:** quase-parada perto de zero, amplitude 1,5×–3×. Plano único, laço,
  órbita, time-lapse. Aqui o que se compara é a **forma do arco** (onde sobe e onde desce) e onde
  o movimento mora no quadro.

**Física dos movimentos principais, contada em quadros:** para cada pico, em quantos quadros ele
sobe e em quantos assenta, e O QUE se move: quanto anda, em quantos quadros, passa do ponto e
volta? Quantos quiques? Em quantos quadros um elemento aparece? Exemplos do nível certo: "o
carimbo vai de 142% a 95,5% em 90 ms e assenta em 100% aos 200 ms"; "cada linha de texto entra
7 quadros depois da anterior"; "o objeto dá dois quiques e o segundo tem um terço da altura".
Para movimento periódico (quique, passo, giro): período, fração do tempo no ar, graus por segundo.

**O que o filme nunca faz** (cinco ou mais): fusão entre planos, zoom lento, câmera tremida,
partículas, texto com fade, sombra projetada, brilho de lente. Essa lista é metade do estilo.

**Perícia 3D (quando a referência é 3D):** meça também câmera (parada/desliza/aproxima/orbita;
ortográfica ou perspectiva; lente — longa 17–26°, natural 28–42°, grande-angular 55–70°),
luz (de onde vem, contraste claro×escuro em luz linear — 2:1 chapada, 4:1 modelada, 8:1+
dramática —, densidade e largura da penumbra, cor da sombra, contraluz), materiais (liso,
acetinado, fosco, metal, verniz, tecido, vidro — por sinais visíveis), proporções (quanto do
quadro o herói ocupa, tamanho dos elementos em relação ao herói, escala das texturas), cor com
papéis e tom (percentis de luminância: p5 piso, p50 exposição, p95 teto), e acabamento
(profundidade de campo, desfoque de movimento, grão, vinheta). Cada linha com medida e
confiança (medido / estimado) — nunca adjetivo como fato. **As cenas 3D do atlas são só
inspiração de estilo: o motor do repo não executa Three.js.**

## Método × mundo (escrever antes de construir)

Da referência vêm sempre **o método e a sensação**. Entre uma coisa e outra fica o **mundo**
(cenário, objetos, paleta), e é ele que muda conforme o pedido. Dois modos:

- **Fidelidade** ("igual", "bem próximo", "o mesmo sistema visual"): o mundo e a paleta da
  referência são mantidos e medidos; trocam-se a marca, os textos e o objeto pedido. Cor e
  composição entram no teste de aceite.
- **Estilo** ("nesse jeito, mas sobre X"): fica o método; o mundo sai do tema novo. **O mundo é
  a metáfora do tema, não decoração.** Levar o mundo da referência para um tema que não é dele
  custa uma versão inteira.

| Papel | Na referência | No nosso |
|---|---|---|
| herói | | |
| mundo / cenário | | |
| unidade que se repete | | |
| elenco de apoio | | |
| paleta e acento | | |
| texto | | |

Se o Ramon não disse qual modo, declare no início ("vou tratar como fidelidade: mesmo sistema
visual, com o seu tema") para ele corrigir cedo se não for isso.

## Teste de aceite por assinatura de movimento (protocolo de QA em texto)

Sem script de medição no repo: o aceite é um protocolo manual, feito sobre os previews do
`render.py` e a folha de quadros, comparando o nosso vídeo com a referência pela mesma régua.

1. **Metas por escrito antes de animar:** amplitude mínima, fração mínima em quase-parada e
   número mínimo de picos, tirados da perícia da referência. Escreva também o que NÃO é portão
   (ex.: num laço, a própria referência marca 0% de quase-parada).
2. **Comparar beat a beat:** para cada beat, ponha o quadro-chave da referência ao lado do nosso
   (mesmo instante relativo). Confira: enquadramento, proporção do herói no quadro, direção da
   luz, posição do texto, e se o elemento condutor da emenda é o mesmo.
3. **Comparar a assinatura:** olhe o perfil de energia dos dois vídeos (variação quadro a quadro,
   anotada a cada 0,5 s): os picos caem nos mesmos beats? Os vales caem nos mesmos lugares? A
   amplitude do nosso está na mesma ordem da referência? Se o nosso anda no mesmo volume o
   tempo todo, reprovou — mesmo que os quadros parados estejam certos.
4. **Comparar a física de um movimento:** escolha 1–2 socos e compare quadros consecutivos dos
   dois vídeos (referência em cima, nosso embaixo): em quantos quadros sobe, em quantos assenta,
   passa do ponto e volta?
5. **Veredito por portão:** amplitude · quase-parada · picos · cortes · forma do arco · onde o
   movimento mora · (só em fidelidade) luminância, proporção R:G:B, saturação e paleta. Cada
   portão: passou ou reprovou, com o número e o motivo.
6. **Se reprovar, o conserto quase nunca é "acelerar tudo"** — isso sobe a mediana junto com o
   pico e a amplitude não sai do lugar. O conserto é: **eleger UM beat para ser o soco** (corte
   duro em vez de crossfade; entrada mais rápida e mais curta; objeto maior atravessando mais
   tela) e **aprofundar as paradas ao redor dele** (tirar o movimento ocioso dos beats vizinhos).
   Um elemento que ocupa 2% do quadro não vira pico, por maior que seja a velocidade.
7. **Entregue dizendo o veredito** — inclusive quando reprovou e por quê. Nunca chame de pronto
   um filme que reprovou no aceite sem dizer isso. O teste mede ritmo e cor. Não mede qualidade:
   luz que modela, material, proporção, legibilidade, fluidez e se o mecanismo se lê continuam
   no olho. Um filme que passa pode estar ruim; um filme que reprova tem um defeito com nome.
