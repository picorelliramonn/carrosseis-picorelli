# Estilos e briefing — galeria, perguntas, repertório e geração externa (opt-in)

## Galeria de estilos (inspiração, não molde)

A galeria original reunia estilos de motion feitos em código, cada um com uma ficha (mecanismo,
batidas, paleta, traço, metas de movimento). A ficha de cada estilo vira lei para a peça; o
código da referência é apoio para consultar como algo foi feito, **não um molde para copiar**:
a cena do Ramon é nova. Um estilo por peça. Quando o Ramon escolher um estilo, leia a ficha
dele e siga: mesmo mecanismo, mesma paleta (traduzida para a oficial), mesmo traço, mesmas
batidas, assunto novo.

Estilos da galeria (o nome é a ideia; a adaptação ao repo é sempre paleta oficial + motor
`window.seek(t)`):

| Estilo | Mecanismo em uma frase |
|---|---|
| Avião em código | um avião de papel atravessa o quadro e onde passa o beat troca |
| Barco e montanha | a paisagem se monta em camadas enquanto a câmera deriva |
| Cartaz gritado | tipografia gigante que soca na batida, fundo chapado |
| Cartaz risografia | textura de impressão, cores chapadas, registro deslocado |
| Diagrama azul-marinho | linhas técnicas que se desenham e viram o diagrama |
| Dirigível a lápis | traço de lápis que desenha o mundo enquanto ele flutua |
| Documento vira vídeo | o papel sai da mesa e vira cena |
| Editor de IA | a interface do editor é a cena |
| Festival da lua | cena noturna com ciclos e fases |
| Folha de projeto | planta técnica que ganha volume |
| Giz de cera | traço grosso e textura de cera sobre papel |
| Gráfico de jornal | dados que se desenham como infográfico de jornal |
| Interface escura 3D | UI escura com profundidade (adaptar: sem 3D real, só escala e sombra) |
| Livro pop-up | páginas que abrem e o cenário levanta |
| Porto de Nova York | cidade em camadas com névoa e luz de porto |
| Pôster suíço | grade rígida, tipografia precisa, um acento |
| Rabisco de caneta | traço de caneta que rabisca e sublinha a ideia |
| Sessão na mesa | objetos da mesa contam a história em plano de cima |
| Showreel | a interface narra (ver `showreel-interface.md`) |
| App de design / app de motion | a UI do app é o palco do filme |

Se o Ramon trouxer referência própria (link ou arquivo): baixe o arquivo, faça a perícia
completa (`pericia-de-referencia.md`) e escreva a ficha no formato acima, com o mecanismo em
uma frase, paleta em hex, curvas em números e as metas de movimento. Mostre em 5 linhas.
Se ele disser "escolhe você": escolha o estilo que melhor serve o assunto e diga por quê em
uma linha.

## Briefing — 5 perguntas

Envie como UMA mensagem, palavra por palavra, depois que o estilo/motor foi escolhido. Pule o
que o Ramon já disse. Aceite "vai" como sim para todos os padrões.

> Agora me responde 5 coisas. Cada uma já tem um padrão entre colchetes; se estiver bom, nem
> precisa responder.
>
> 1. **Pra que é?** Abertura de vídeo do YouTube, Reels ou Short, lançamento de produto,
>    explicação de algo, anúncio, vinheta de aula ou outra coisa. E quanto tempo tem?
>    [12 s, vertical 9:16]
> 2. **O que deve estar escrito na tela?** As palavras exatas, se já souber.
>    [eu escrevo a partir do seu tema]
> 3. **Fica em loop?** Ou seja, termina do jeito que começou, pra rodar sem emenda. [não]
> 4. **Sua marca:** cores, fontes, logo. Pode colar as cores em hex, mandar o logo ou um
>    sistema de design que você já tenha. [uso as da paleta oficial]
> 5. **Mídia real?** Suas fotos ou clipes, clipes gerados por IA fora do repo, ou nenhuma, só
>    gráfico. [nenhuma]

Acompanhamento: se a 5 for "minhas fotos ou clipes", peça os arquivos ou o caminho da pasta
(mídia chega por `media-director`). Se for "clipes de IA", ver a nota opt-in abaixo.

**Brief em números (escrever antes de construir):** tamanho (1080×1920 para 9:16), duração,
30 fps, loop ou não, as palavras exatas, a paleta em hex, as fontes, as curvas em números, um
movimento herói por plano com a hora em que começa, e a lista do que não pode — sempre ligada:
nada de gradiente mudando de cor, nada de brilho, bloom ou lens flare, nada de movimento linear
no que o olho acompanha, nada de tudo centralizado, nada crescendo do zero, no máximo 6 palavras
na tela, uma cor de destaque só, nada de chrome falso. Onde a assinatura do estilo escolhido
contradiz a lista, o estilo vence.

## Portão de cards estáticos (antes de animar)

Uma página com um card por cena, no tamanho final, mostrando o momento-chave de cada uma com
as palavras reais, a fonte real, as cores reais e o material já no lugar. Cada card traz rótulo
(`NN · nome`), a janela de tempo, uma nota do que se move primeiro e para onde vai a emenda,
e ao final: um mapa de emendas, uma cartela de tokens + proibições, e o elemento de maior risco
da construção com o seu plano B. **Mostre ao Ramon e espere o sim. Nunca anime antes dos cards
aprovados.** Corrigir aqui é conversa; corrigir depois de animar é retrabalho.

Depois de animar, confira 3 frames (~0,6 s depois de uma troca de cena, quando as coisas já
pousaram): dê nota de 1 a 10 em composição, movimento, tipografia, cor e ideia; corrija as três
piores coisas; repita até tudo ficar 8 ou mais. Depois do render, confira o ritmo (nenhum trecho
parado por mais de 1 s, nada na tela por menos de 0,3 s) e olhe a folha de contato (um frame por
segundo). Se uma checagem acusar algo que a própria referência faz, não é defeito: o estilo vence.

## Catálogo de técnicas (repertório — motion-graphics)

Dez modelos como direção criativa, não como receita fechada. Uma direção dominante por reel e
uma função definida para cada efeito auxiliar. Adapte formato, ritmo, estilo e quantidade de
ações ao briefing. Não transforme a lista num vídeo que acumula todos os efeitos.

| Modelo | Efeito em uma frase | Quando oferecer |
|---|---|---|
| Tipografia cinética | palavras mudam de tamanho e posição para conduzir a mensagem | promessa curta, frase de impacto |
| Interface de vidro | painéis com profundidade mostram uma ação e o resultado que ela produz | lançar aplicativo ou serviço |
| Montagem dinâmica | ingredientes/partes atravessam a cena e se juntam para revelar o produto | valorizar alimento, bebida, cosmético |
| Produto tropical | produto, luz e elementos naturais formam cena sensorial de movimento calmo | sensação de ambiente |
| Produto explodido | peças se afastam de forma organizada, revelam detalhes e podem se remontar | apresentar produto técnico |
| Planta virando construção | linhas do projeto ganham volume e materiais no mesmo espaço | arquitetura |
| Híbrido 2D + 3D | personagens planos interagem com objetos que têm volume, peso e luz | interação personagem-objeto (adaptar: volume sugerido por escala/sombra, sem Three.js) |
| Explicação vetorial 2D | formas simples e personagens mostram situações que se conectam por transformação | explicar uma ideia, aula, instituição |
| Colagem editorial | recortes e diagramas se reorganizam para explicar uma relação ou ideia | tese com fontes e recortes |
| Filmagem com gráficos | texto e elementos visuais acompanham uma demonstração já filmada | trabalhar com vídeo existente |

Outras direções: objeto com volume (giro, articulação, detalhes externos — um giro de embalagem
não precisa revelar o interior); dados animados (linhas, marcadores e rótulos coordenados, com
fonte, escala e comparação — valores e escalas precisam concordar durante a animação).

**Direção e movimento (regras que valem para qualquer modelo):** para cada momento, defina o
protagonista visual, a ação e o que o espectador deve entender. Alterne complexidade e repouso.
Planeje em fases: estado inicial, preparação, ação dominante, acomodação/leitura, passagem
seguinte. Deslocamento e duração seguem a sensação de peso (papel, metal, texto e fumaça não
aceleram igual). Conecte cenas por direção, forma, âncora, textura, escala, luz ou ação — pode
haver corte seco; continuidade não exige dissolução. Conte tempo de leitura só quando o texto
estiver legível e estável; entradas/saídas não contam. No encerramento, termine a ação e reserve
leitura; CTA só quando combinado. Se houver dados, preserve fonte, unidades, período e escala;
nunca crie valores falsos com a curva.

## Prompts de motion como referência de direção de arte

O sistema de prompts por estilo nomeado serve aqui como **referência de direção de arte**, não
como execução: ele ensina a prescrever um estilo com restrições, não com adjetivos. As cinco
leis, adaptadas ao repo:

1. **Um único mecanismo central por filme.** Invente o mecanismo PRIMEIRO, depois escreva os
   momentos que o provam. Nunca entregue um filme que seja só "imagens bonitas do produto".
2. **Âncora de identidade.** Todo produto ou personagem inventado ganha UM traço de design
   marcante que deixa a silhueta original e ancora a consistência entre os momentos. Nomeie-o
   explicitamente e repita-o onde ele mais importa.
3. **Sem propriedade intelectual alheia, por construção.** Nada de marca real, logo, pessoa real,
   obra protegida ou interface de sistema operacional em tela. Texto de fundo é ilegível.
4. **Disciplina de estilo.** Prescreva o estilo com restrições, não com adjetivos. Estilos
   caóticos ganham regras; estilos limpos ganham listas de proibição; estilos híbridos ganham
   uma **lei de separação de camadas** (as camadas interagem fisicamente mas nunca trocam
   propriedades de renderização). Ao trocar de estilo entre iterações, mude o DNA (física do
   easing, tipos de transição, linguagem de renderização), não só a aparência.
5. **A lista de textos é um contrato.** Toda string que aparece na tela é listada literalmente,
   com a linha final "nada além disso aparece em tela". Uma palavra de destaque por título,
   na cor de acento.

Arquitetura de um prompt de direção (quando for preciso escrever um, para uso externo): formato
e estilo → silêncio ou som → fundo/mundo → paleta travada com funções nomeadas → herói e âncora
→ tratamento tipográfico → linguagem de movimento global → beat sheet com tempos → lista de
copy → segurança/conteúdo → consistência → câmera e motion blur → render. **Adaptação vertical
9:16: recomponha, não corte** — movimentos horizontais viram verticais, telas divididas viram
cima/baixo, títulos viram 2–3 linhas empilhadas. E sempre: aponte o elemento mais arriscado e
ofereça um Plano B concreto e mais simples.

## Atlas 3D — só como inspiração de estilo

O atlas reunia 18 motions 3D aprovados e um catálogo de 37 looks. **As cenas Three.js não
executam no motor do repo e não entram aqui.** O que fica é a inspiração de estilo: o look, o
mecanismo e a família de ritmo de cada motion.

| # | Motion | Look | Família de ritmo |
|---|---|---|---|
| 01 | Rotina na casa | maquete em corte, câmera travada, texturas grandes | pausa e estalo |
| 02 | Planta que vira casa | planta técnica, traço que se desenha | pausa e estalo |
| 03 | Duelo no entardecer | película, plano único, céu e mar | travelling |
| 04 | A corrente de blocos | gráfico que vira objeto, estúdio escuro | pausa e estalo |
| 05 | Tênis infinito | laço infinito por escala | travelling |
| 06 | Casa de frente pro mar | pintura a óleo | travelling |
| 07 | Poste de placas | totem noturno em chicote, grande-angular | travelling com dois socos |
| 08 | O ícone das IAs | ícone herói, verniz, luz de área | pausa e estalo |
| 09 | Ilha dos dinossauros | ilha em setores, laço de 4 s | pausa e estalo |
| 10 | Adesivos no setup | carimbo de adesivos | pausa e estalo |
| 11 | Natureza retoma | objeto tomado pela natureza | contínuo |
| 12 | Kombi na praia | viagem em miniatura | travelling |
| 13 | O relógio e seus mundos | produto que explode no seu mundo | pausa e estalo |
| 14 | Como nasce uma moto | desenho a lápis, hachura | contínuo |
| 15 | A expedição do mascote | desenho que vira mundo, dois tons | pausa e estalo |
| 16 | Caçada no labirinto | labirinto em miniatura | travelling |
| 17 | Restaurante em miniatura | time-lapse de maquete noturna | contínuo |
| 18 | Fone explodido | vista explodida com rótulos | pausa e estalo |

Looks do catálogo (técnica-chave, para decompor um look novo): low-poly, x-ray, painted,
voxel, ink and toon, pencil sketch, dithered, paper pop-up, soft clay, inflated, glass and
light, toy blocks, marble run, factory line, domino chain, neon sign, LED wall, pin wall,
particle swarm, shadow box, split-flap board, embossed, floating screens, device hero, studio
product, hero icon, blueprint build, exploded view, white model, data skyline, node network,
layer stack, tiny diorama, spotlight stage, circuit city, museum gallery, monument type.
Quando o look não está em nenhuma tabela, decomponha em quatro perguntas: (1) como é a
superfície? (2) existe um filtro em tela? (3) qual é a lente? (4) qual é a luz? Um look é
quase sempre a soma de uma resposta por pergunta — e o defeito clássico é tentar resolver tudo
com o filtro: filtro sobre material liso devolve "render com filtro".

**Como usar o atlas aqui:** escolha o look pelo mecanismo e pela família de ritmo, e traduza
para 2D no motor do repo (escala, recorte, sombra, traço SVG, película). Exemplo: "vista
explodida com rótulos" vira peças 2D que se afastam ao longo de um eixo com rótulos presos a
pontos; "maquete em corte" vira camadas 2D com oclusão e tilt-shift sugerido por desfoque nas
bordas. Se a tradução 2D não sustenta o look, diga isso antes de começar — não prometa 3D.

## Nota opt-in — geração externa por IA paga (fora do repo)

Os reels desta skill são motion construído em código com mídia real. Geração externa por IA
paga (Higgsfield e similares) **não faz parte do fluxo** e **não tem script no repo**. Se o
Ramon pedir mídia gerada (voz, imagem, trilha ou clipe), vale o seguinte, sempre:

- **Só com chave e custo próprios dele.** Nunca peça, imprima, registre ou comite uma chave de
  API. Chaves vivem no shell dele ou num arquivo `.env` fora do repo.
- **Custo antes de gerar:** mostre a estimativa (ordem de grandeza: narração ~2 créditos;
  imagem ~0,25 cada; trilha de 40–70 s ~6; efeito avulso ~0,4; um reel completo 10–60 créditos
  conforme o motor) e o saldo, e **espere um "sim" claro** antes de gastar qualquer coisa.
  Preços mudam: o valor real é o que a ferramenta informar na hora.
- **Nunca gere vídeo ou imagem de pessoa real, nem imitando a voz de alguém.** Nunca publique,
  compartilhe ou envie o que foi gerado: o material fica na pasta do projeto.
- **Confira cada arquivo gerado olhando:** mão com dedo a mais, texto ilegível inventado, logo
  de terceiros e "cara de brinquedo" pedem nova geração. Imagem bruta vai para `brutos/` e passa
  pelo tratamento de `media-director` antes de entrar na cena.
- Modelos de referência (confirmar os nomes na hora, pois mudam): narração por voz sintética,
  imagem fotográfica 9:16 para tela cheia, objeto isolado 1:1 em fundo branco, trilha
  instrumental com a duração do reel + 10 s, efeito avulso de 1–1,5 s descrito pela FORMA do
  som. Vídeo gerado só para peças sem UI e sem texto crítico — o modelo erra letra, checkbox
  e logo.
