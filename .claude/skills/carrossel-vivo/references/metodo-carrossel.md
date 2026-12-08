# Método do carrossel — do tema à entrega

Adaptação em texto puro do método de carrosséis (estratégia, narrativa, copy,
capa, variações, perícia de referência e atlas de fontes) para o sistema
visual e o motor do `CLAUDE.md`. Nada aqui é comando de instalação nem trecho
de script de terceiros: são regras, medidas e procedimentos.

## 1. Invariantes (valem para qualquer carrossel, em qualquer estilo)

As seis posições e a pergunta que decide cada uma:

| Posição | Slide | O trabalho | A pergunta que decide |
|---|---|---|---|
| **Open** | capa | Fazer a pessoa querer algo que não queria 5 s atrás. | O que ela quer agora que não queria antes? Se nada, você escreveu uma etiqueta. |
| **Hold** | 2 | Pagar a promessa da capa e abrir o mapa. Não ensina ainda. | O que a capa abriu e este slide responde? Se faria sentido sob outra capa, não está segurando nada. |
| **Spine** | 3 até a virada | Cada slide responde o que o anterior deixou aberto e abre algo novo. | Por que este slide tem que vir depois do anterior? Se pode mudar de lugar, não é história. |
| **Rhythm** | todos | Tensão, alívio, tensão. O design conta a história sem texto. | Este slide parece diferente do anterior? Passe rápido: se nada muda de forma, nada acontece. |
| **Turn** | penúltimo ou antepenúltimo | Mudar o sentido de tudo que veio antes. Parece diferente de todos ao redor. | Qual slide muda o que tudo antes significava? Se nenhum, é uma lista com capa boa. |
| **Payoff** | último | A crença vira primeiro; o pedido é o próximo passo da mesma ideia. | No que ela acredita agora que não acreditava na capa, e qual é a única coisa a fazer? |

Exceção declarada: o **listicle** (uma coisa por slide, mesma forma em todos)
não tem espinha. Em troca precisa ser um conjunto que vale terminar (8 pares
de fontes sim, 8 dicas soltas não) e cada slide precisa se entender em um
segundo na miniatura.

### Invariantes de copy
1. Uma ideia por frase. Ponto final cedo.
2. A capa se escreve por último, com a linha mais forte do carrossel.
3. O slide 2 nunca insulta o leitor e nunca repete a capa.
4. Toda tela tem uma linha que alguém mandaria para um amigo (a linha de print).
5. O CTA é continuação do pensamento, nunca interrupção. "Segue pra mais" não se liga a nada.
6. Sem adjetivo de intensidade (incrível, insano, secreto). O peso vem da especificidade e do contraste.
7. Um número real em algum lugar da capa ou do slide 2 (o recibo), quando existir um.

### Invariantes de design
1. A capa é vista em miniatura, nunca no tamanho em que foi feita. Testar a 128 px numa grade e a 390 px no feed.
2. Texto é texto, desenhado pelo código. Nunca imagem de texto, nunca texto pedido a gerador de imagem.
3. Uma fonte alta e uma quieta (ou dois pesos da mesma família). Paleta travada de 3 a 4 cores.
4. Margem de segurança de 72 px. Nada nos dois cantos direitos (contador "1/10" no superior direito, ícone de som no inferior direito).
5. Uma coisa por slide: um sujeito, uma palavra gigante, um dispositivo.
6. Espaço vazio é confiança. Cada elemento a mais tira emoção.
7. Se dá para adivinhar o tema só pela imagem da capa, é ilustração. Se a imagem serviria para outro tema, é foto de banco com palavras.

### Portões antes de mostrar qualquer coisa ao Ramon
- [ ] As seis perguntas respondidas por escrito no BRIEF (ou "listicle" declarado).
- [ ] Teste de ordem feito: nenhum slide do meio troca de lugar.
- [ ] Capa testada a 128 px e a 390 px; a palavra gigante lê como forma.
- [ ] Mediana de palavras por frase ≤ 10; zero perguntas retóricas; zero hype.
- [ ] Cada slide tem a sua linha de print.
- [ ] CTA com palavra-chave = tema e entregável de 2 ou 3 partes (ou SAVE/SHARE em listicle).
- [ ] Margens e cantos limpos em todos os slides.
- [ ] Nenhuma variação do padrão-base sem motivo escrito no BRIEF.

## 2. Padrão-base (o default do repo — o que usar quando o BRIEF não disser outra coisa)

### 2a. Sistema visual (do `CLAUDE.md`, substitui qualquer receita visual de origem)
- Fundo preto fosco `#0B0B0C`; texto principal `#F5F5F5`; secundário `#B8BBC2`.
- Destaque verde-oliva `#4F5E34` usado **apenas** como faixa retangular com hastes verticais nas pontas, atrás de palavras-chave brancas.
- Ilustrações: SVG puro minimalista, traço fino branco `#F5F5F5` com detalhes em `#73874D`. Proibido emoji ou desenho infantil, neon, degradê linear de tela cheia, texto gradiente, brilho/glow em caixa, explosão de partículas e `@` na arte.
- Camadas dos slides 2+ (de trás para frente): foto opcional → película editorial uniforme `rgba(11,11,12,0.72)` (até 0,76 quando os gráficos pedirem) → malha de ruas inclinada a -14° com avenidas brancas finas e rota pontilhada oliva `#73874D` → conteúdo.
- Rodapé discreto no canto inferior esquerdo: "PICORELLI ASSESSORIA ESPORTIVA" sobre uma linha fina. Sem numeração de slide na arte.
- Tipografia: Inter Display 900/700 para títulos (caixa alta, tracking -0,02em, entrelinha 1,0) e Inter 500/600 para corpo (36 px, entrelinha 1,34). Uma palavra gigante por slide, no máximo.
- Foto de capa/CTA: foto real do treino ou da prova, sangrando, com espaço vazio para o texto; nunca mockup flutuando em degradê.

> **Nota de paleta (variação editorial opcional):** os tons `#202D11`, `#0B0D0A` e `#E8E9DF` existem apenas como variação editorial opcional, a usar somente quando o Ramon pedir explicitamente — nunca como padrão. O padrão é sempre `#0B0B0C`, `#F5F5F5`, `#B8BBC2`, `#4F5E34`, `#73874D`.

### 2b. Anatomia fixa (o que repete é o que lembram)
- **Capa:** título de 2 a 4 palavras (uma gigante) + rodapé em trio (quantidade · unidade · prova). Sem cabeçalho de conta na arte.
- **Internos:** marcador pequeno no topo esquerdo (`.kicker`: rótulo em caixa alta, 22 px, com traço) + título + corpo ou dispositivo + rodapé.
- **Fechamento:** "comenta" pequeno → **PALAVRA** gigante (= o tema) → entregável em 1 ou 2 linhas → "precisa estar seguindo" pequeno.
- **Elenco e set:** o treino como cena recorrente — largada, trilha, escadaria, orla. O mesmo tipo de lugar repetido até virar da conta. A pessoa como personagem da cena, nunca a cara colada no post.

### 2c. Tipografia (uma alta, uma quieta, uma etiqueta)
- **Alta:** Inter Display 900, gigante, caixa alta. **Quieta:** Inter 500/600, corpo e apoio. **Etiqueta (opcional):** uma terceira voz só como rótulo — o `.kicker` ou a legenda de card (`.cap`, 20 px, caixa alta, tracking 0,22em).
- Título em duas ou três vozes empilhadas: pequena / GIGANTE / média. Uma palavra do título na faixa oliva, nunca duas.
- O contraste de escala entre as duas fontes faz 90% do trabalho.

### 2d. Ritmo visual
Alternar a cada slide: cheio → vazio, dispositivo → frase só, foto → gráfico. Quem passa rápido sente a troca antes de ler. A capa e o fechamento são fotográficos (ou com a malha mais presente); os internos alternam cards, pares e texto só.

### 2e. Catálogo de dispositivos de slide (um por slide)
1. **Regra com etiqueta:** pílula com o número por extenso sobre UMA palavra gigante + definição curta + 2 linhas + par de imagens com rótulo de 1 palavra.
2. **Número na margem:** rótulo vertical à esquerda + título + subtítulo + corpo + imagem anotada.
3. **Pílula "Regra N" + palavra gigante** + 1 frase + par ruim × bom + fecho.
4. **Círculo numerado + nome + três linhas separadas por fio + barra de veredito** com a mesma imagem re-diagramada à esquerda.
5. **Tabela de 2 ou 3 colunas** com cabeçalho em oliva + frase de escolha ("escolha a linha que você cumpriria numa semana ruim").
6. **Ficha técnica:** cartões "FONTES / CORES / USO".
7. **O slide é a resposta:** dois cartões de cor com nome e valor; 6 a 13 palavras.
8. **Par ✗/✓, antes × depois, genérico × o seu:** a MESMA cena mudando uma variável. O dispositivo de prova mais usado.
9. **Checklist com ✓** · **grade de caixas** como índice · **diagrama de linhas** (árvore, linha do tempo, radial) · **equação de ícones** · **mockup da grade do feed** · **polaroids com moldura**.
10. **Slide de virada:** foto grande + duas frases, sem dispositivo. Muda a forma de propósito.
11. **Slide só texto** sobre o fundo, três linhas. Quebra o ritmo.

### 2f. Os seis arquétipos e o que cada um ganha (escolha pelo resultado)
| Arquétipo | O que é | Ganha |
|---|---|---|
| **System** (o playbook) | O processo inteiro, numerado, com uma regra inquebrável. | saves |
| **Formula** (o blueprint) | Uma habilidade quebrada em partes NOMEADAS. Nomear é o que torna seu. | saves + autoridade |
| **Teardown** (a autópsia) | Antes × depois mudando UMA coisa. | shares |
| **Vault** (a coleção) | 17 dores, 20 formatos, 50 ganchos. Impossível lembrar. | o maior save |
| **Template** (o preencha) | Não um post que se lê, uma coisa que se usa. | comentários e DMs |
| **Confession** (a cicatriz) | Admissão honesta com a lição. Cicatriz curada, nunca ferida aberta. | follows e comentários |

### 2g. As cinco regras premium (o anti-slop)
Contraste (uma cor herói) · contenção (um efeito só) · paleta travada · duas fontes, sempre as mesmas · espaço. "Caro nunca foi dinheiro ou talento. É direção."

### 2h. As seis decisões que criam o sentimento (nomeie o sentimento antes)
Sujeito (uma coisa) · Escala (pequeno = reverência, cheio = proximidade) · Luz (quente convida, fria dá autoridade) · Espaço (cheio = pânico, vazio = confiança) · Tensão (uma coisa sem resolver) · Espelho (a pessoa se vê). "Se não consegue apontar a decisão que causou o sentimento, você decorou."

## 3. Estratégia por objetivo

| Objetivo | Arquétipo | Capa promete | Slide 2 | CTA |
|---|---|---|---|---|
| Saves | System / Formula / Vault | o método completo, nomeado | o mapa das partes | "comenta PALAVRA" pelo playbook/checklist |
| Shares | Teardown | o antes × depois | os dois lados lado a lado | "manda pra quem [situação]" |
| Comentários | Template | o preenchível | a primeira lacuna | "comenta PALAVRA" pelo arquivo |
| Follows | Confession | a cicatriz e a lição | a cena do erro, em primeira pessoa | fraco ou nenhum — a história ganha o follow |
| Autoridade | Formula | as partes nomeadas | o índice com os nomes | "comenta PALAVRA" pelo material |

Escolha o objetivo antes da copy. Um carrossel sem objetivo declarado vira lista.

## 4. Narrativa em 6 posições e copy slide a slide

### A voz (vale para todas as posições)
- Manchete de jornal. Afirma, nomeia, prova com número; nunca pede licença, nunca enfeita.
- Mediana de 7 palavras por frase (faixa: até 10). Zero pergunta retórica. Zero hype.
- Palavras por slide interno: 30 a 45 (listicle 6 a 13). Slide de virada: até 25.
- Figuras de treinador: par de negação ("Nunca foi X. É Y." / "Você não precisa de X. Precisa de Y." / "Não é problema de X. É de Y."), verbo concreto + cena, nomear as partes com artigo ("A Virada", "A Faixa", "O Teto"), número como recibo.
- Uma linha quotável por slide, geralmente a última, com até 12 palavras.
- **Tom Picorelli:** linguagem direta de treinador, fisiologia e periodização em frases curtas. Proibido: "supere seus limites", "sem dor não há ganho", "transforme sua vida", "acredite em você", "jornada", "desbloqueie", "eleve seu nível".

### Capa (open)
- **Mecanismo:** criar um querer em meio segundo, em miniatura. Título de 2 a 4 palavras, uma delas gigante que lê como forma. Rodapé em trio: quantidade · unidade · prova ("6 regras. Um quadro. 34 atletas no TRT.").
- **Formas que funcionam:** "rouba meu [método]" (promete algo que já existe e tem dono) · "[coisa] em [número] decisões" (mapa) · redefinição em dois tempos ("pace não se ganha. se constrói.") · binário ("leve × pesado") · superlativo utilitário com prova ("os 5 erros que travam o pace").
- **Quando trocar:** "rouba meu" não serve para marca que não é uma pessoa nem para tom premium; superlativo não serve sem prova; binário exige um par visual real.

### Slide 2 (hold) — 40 a 60 palavras, 4 movimentos
1. Tese em uma frase com a palavra da capa.
2. Duas frases de porquê com "a maioria" ou com o número.
3. O mapa: índice com os nomes das partes.
4. A ferroada, última linha ("A maioria treina na zona cinzenta porque ninguém escolheu o ritmo.").
- Variante diagnóstico: "Você está rodando tudo no modelo mais caro." + a correção na mesma tela. O erro é hábito, não culpa. Nunca insulta, nunca repete a capa.

### Slides de regra (spine) — 25 a 50 palavras, sempre nesta ordem
Rótulo (Regra 1 / UM / PASSO 1) → nome de UMA palavra → definição em 3 a 6 palavras ("o tamanho decide quem manda") → duas frases: princípio + consequência → prova em par com rótulos de uma palavra (ERRADO/CERTO, PARADO/VIVO), legenda de 3 a 6 palavras em cada → fecho aforístico de até 12 palavras.
- Listicle: nome + "use quando / pule quando" + uma ação. 6 a 13 palavras.
- Mesma imagem, uma variável: o texto descreve só o que mudou.

### Virada (turn)
- **Mecanismo:** re-significar o que veio antes. Slide só de frase, forma diferente de todos.
- **Formas:** "Você não precisa de X. Precisa de Y." · "Não é problema de X. Você está usando o Y errado." · "Não pergunte A. Pergunte B." · "A nunca foi B. É C." Seguido de um aforismo de verdade geral ("Caro nunca foi dinheiro ou talento. É direção.").
- Em listicle não há virada (há fecho: "mesma foto, mesmas palavras, sete looks"); em confissão a virada é o que a pessoa entendeu; em teardown é a regra que une os pares.

### Payoff e CTA
- **Mecanismo:** a crença virou; o pedido é o próximo passo dela. Uma palavra, caixa alta, memorizável; entregável concreto; prova.
- **Forma-base:** "comenta" pequeno → **PALAVRA** gigante (= o tema) → "e eu te mando [entregável com 2 ou 3 partes nomeadas]" → linha de prova → "precisa estar seguindo" pequeno. Nunca "segue pra mais", nunca "link na bio" dentro do slide.
- Listicle puro: SALVA + COMPARTILHA, porque o valor já está nos slides.
- Conta sem automação de DM não promete envio; conteúdo de opinião fecha com a frase, sem pedido.

### Anti-padrões (não entram em nenhuma camada)
Pergunta retórica · "você está fazendo errado" no slide 2 · a resposta inteira no slide 3 e repetição · dois assuntos num slide · frase com duas ideias · adjetivo de hype · exclamação · emoji em série · hashtag · "segue pra mais" · "link na bio" no slide · "parte 1 de 5" · pedir antes de terminar o pensamento · texto pequeno em cor de destaque · mais de uma palavra gigante por slide.

## 5. Capa: cinco passos, dois testes

A capa é vista do tamanho de um selo, sem som, sem movimento, sem autoplay. Alguém precisa decidir apertar. Os cinco passos, nesta ordem; o texto entra por último.

1. **Mundo (o fundo).** O lugar onde a capa vive, ainda sem ninguém e sem texto. Nunca a ilustração do tema: dor de pace travado → largada ao amanhecer; HYROX → escadaria com peso. A distância entre o que se vê e o que a palavra diz é o que faz parar. Decida AGORA onde o texto vai sentar: o fundo precisa de espaço vazio para ele (céu limpo no topo, chão liso embaixo).
2. **Sujeito.** UMA coisa que as pessoas olham, reconhecível antes de ler (reconhecer é mais rápido que ler). No nosso caso: o atleta em movimento, pequeno no quadro, ou um objeto do universo do treino (tênis, cronômetro, kettlebell). Sem rosto colado no post.
3. **Contraste e profundidade.** Começa com "onde vai o texto?" e constrói contraste entre texto e fundo (branco sobre branco some). Profundidade: algo NA FRENTE do sujeito, fora de foco, cortado pela borda inferior. "Duas camadas é gráfico. Três camadas é fotografia."
4. **Prova na cena.** O trabalho entra como objeto dentro da cena, com sombra e luz reais: a planilha, o troféu, a foto da prova. Nunca um mockup num degradê.
5. **Tipo.** As palavras vão no espaço que a imagem deixou. Duas fontes. Uma palavra grande demais; o resto cai para pequeno. Em código, sempre: texto de verdade. "Se precisa ser lido para funcionar, não funciona."

### Os dois testes (antes de aprovar)
1. **Miniatura:** a capa a 128 px dentro de uma grade e a 390 px como no feed. A palavra gigante lê como forma? O sujeito separa do fundo?
2. **Troca de tema:** esta imagem serviria para qualquer outro tema? Se sim, é foto de banco com palavras.

### O set recorrente (o "mundo" da conta)
Toda capa volta ao mesmo tipo de lugar até ele virar da conta. No nosso caso: largada ao amanhecer, trilha, escadaria, orla de João Pessoa. O fechamento tem o seu set próprio (o lugar do CTA). Se o Ramon ainda não confirmou o set, proponha um no BRIEF e registre como "a confirmar".

### Sem foto (capa tipográfica)
Fundo `#0B0B0C` com a malha de ruas mais presente, uma palavra gigante, o trio do rodapé, um elemento gráfico só (uma linha, um círculo, a rota pontilhada). Funciona para listicle e tom institucional. Não funciona para "mundo": aí a capa precisa de imagem.

## 6. Variações: quando sair do padrão-base e como

Regra: toda variação tem um motivo escrito no BRIEF ("tom premium pede menos imperativo"). Sem motivo, fica o padrão. Variar por preguiça é o caminho mais curto para o genérico.

### Sinais de troca por arquétipo
| Arquétipo | O que muda em relação ao padrão |
|---|---|
| System | Rótulos viram "passo"; cada slide pode ter tabela; a virada é a regra inquebrável; CTA pede o playbook. |
| Formula | O padrão-base inteiro. É o arquétipo nativo das fórmulas. |
| Teardown | Slide 2 já mostra os dois lados; cada regra é um par ruim × bom da MESMA peça; virada = a regra por trás dos pares; CTA pede o checklist. |
| Vault | Vira listicle: sem espinha, sem virada, um item por slide, mesma forma; CTA SAVE + SHARE ou "comenta" pelo pacote completo. |
| Template | Os slides são o próprio preenchível; copy em segunda pessoa com lacunas; CTA pede o arquivo. |
| Confession | Primeira pessoa, passado, uma cena real por slide, sem rótulo numerado; a virada é a lição; CTA fraco ou nenhum. |

### Sinais de troca por tom
| Tom | Sai | Entra |
|---|---|---|
| Direto/treinador (padrão) | — | tudo como está |
| Premium | "rouba meu", caps gigante, etiqueta inclinada | muito espaço, uma cor de acento escura, rodapé de recibo discreto, CTA sem palavra-chave gritada |
| Institucional / B2B | "a maioria", bordão, "comenta" | "o mercado", dado com fonte, CTA de ação na legenda, uma pergunta permitida |
| Humor | par de negação literal | ironia no mesmo molde ("não é o tênis, é a sua fé no tênis") |
| Educacional iniciante | nome antes da explicação | explicação antes do nome; definição vira exemplo |
| Confissão / pessoal | rótulos, tabelas | fotos reais, frases no passado, uma cicatriz curada |

### Sinais de troca por formato
- **Listicle de utilidade:** o slide é a resposta, 6 a 13 palavras, mesma forma em todos, conjunto que vale terminar. A capa precisa de "mundo" forte.
- **Série:** cada parte é um post completo com o próprio CTA; nunca "parte 1 de 5"; o segundo post muda de formato (reel) para alcançar gente nova com a mesma ideia.
- **Caso real com números:** capa com pergunta visual; slide 2 revela os números; dispositivo de linha do tempo.
- **Carrossel vivo:** tudo acima vale para o quadro 0; o movimento é o ritmo (ver `critica-e-carrossel-vivo.md`).

### Como derivar uma fórmula nova (o método)
1. Escreva o mecanismo da posição em uma frase ("a capa cria um querer por algo que já existe e tem dono").
2. Liste três figuras que cumpram o mecanismo sem a frase de origem (recibo, mapa, redefinição).
3. Escolha a que casa com o tom e a marca; escreva três versões; escolha a mais curta que ainda passa no teste da posição.
4. Registre no BRIEF: "Capa: variação [recibo] porque [motivo]".

### O que nunca vira variação
As invariantes do §1 e os anti-padrões do §4. Eles não são estilo, são o que faz o carrossel ser lido até o fim.

## 7. Perícia de referência (quando o pedido traz uma referência)

Sem referência, a skill entrega o padrão-base do §2 e isso já é um resultado bom. **Com referência, a referência manda em tudo que é visível**: fonte, cor, grade, espaçamento, quanto da tela é preenchida, como as imagens são feitas, formas, textura, ritmo. O padrão-base só preenche o que a referência não mostra. As invariantes (§1), a estratégia (§3) e a copy (§4) continuam mandando no que **não** é visível.

Pega-se a **gramática**. Nunca o conteúdo, as fotos, o nome, o @, os personagens, a legenda ou a copy. Se a referência é de um concorrente direto, a gramática ainda pode ser usada: o que não pode é ficar reconhecível como cópia (o teste: alguém olhando os dois lado a lado diria "é o mesmo post"? Então mudou pouco a ideia, não só o texto).

### Como guardar a referência
A referência visual chega por `media-director` (capturas, imagens soltas ou vídeo). **Nunca** baixe post do Instagram com cookies do navegador logado — essa rota está excluída da consolidação. Se vier um link que não abre aqui, a única pergunta permitida é: "o link não abre aqui; me manda as capturas dos slides?" Guarde as capturas na ordem do carrossel e anote, palavra por palavra, o que o Ramon disse sobre a referência ("quero esse ritmo", "gostei da fonte"): isso vira os mecanismos verificáveis.

### O que medir (no olho, com régua, sobre as capturas)
Paleta por slide e consolidada (hex, cobertura, papel de cada cor: fundo, tinta, destaque, neutro); texto (linhas, tamanho estimado em px, níveis, caixa alta, alinhamento, margem esquerda, entrelinha, cor e contraste por linha); preenchimento (foto %, texto %, vazio %, bandas vazias nas quatro bordas); imagem (onde, quanto ocupa, se sangra, luminância, saturação, temperatura, grão, nitidez, se há texto em cima); textura do fundo; formas chapadas (tipo, cor, tamanho, raio do canto, se sangra); textos que repetem na mesma posição (a anatomia fixa); invasões dos cantos do Instagram. O que a medida não diz e é olho: **qual é a fonte** (§8), **como a imagem foi feita** (foto, 3D, ilustração, colagem, captura de tela), **o dispositivo** de cada slide e **a ideia** que organiza o carrossel.

### Desmontar em doze dimensões (guia de estilo, com números)
1. **A ideia** — o que o carrossel faz em uma frase e por que a estrutura funciona; qual dispositivo repete.
2. **Formato** — proporção, nº de slides, estático ou vídeo. O nosso é sempre 1080×1350; se a referência é 1:1, a grade dela se estende em altura, não se estica.
3. **Paleta** — hex do fundo claro, fundo escuro, tinta, destaque, neutros; quantas cores por slide; onde o destaque aparece e em que tamanho. Tabela hex → papel → regra de uso.
4. **Tipografia** — famílias (§8), escala em px por nível, razão maior/menor, pesos, tracking, caixa, alinhamento, entrelinha, qual palavra leva a assinatura.
5. **Grade e espaçamento** — margem, onde começa o primeiro texto e termina o último, colunas, respiro entre blocos, alinhamento dominante, o que alinha com o quê. Diagrama com px.
6. **Preenchimento** — vazio % médio e por tipo de slide; quanto a capa enche vs os internos; texto % e foto %.
7. **Hierarquia** — quantos níveis existem de verdade, a razão entre o maior e o menor, quantas palavras no maior nível, se o maior é uma palavra só ou uma frase.
8. **Imagens** — quantos slides têm imagem, quanto ocupam, se sangram, luz, saturação, temperatura, grão, nitidez, se o texto senta em cima e onde; **como foi feita** e se há elenco recorrente.
9. **Formas e dispositivos** — barras, pílulas, círculos, cartões, molduras, fios, setas, ícones: cor, tamanho, raio dos cantos, borda, sombra, se sangram; o dispositivo de cada slide.
10. **Textura e acabamento** — liso, grão, linho, papel, ruído, sombra dura ou macia, cantos retos ou redondos, borda.
11. **Ritmo dos slides** — sequência de fundos (claro/escuro/foto), onde caem os escuros, tipo por slide, anatomia fixa (cabeçalho, rodapé, numeração: texto e posição).
12. **Movimento e interface** — se é vídeo: duração dos cortes, o que entra primeiro, easing, o que atravessa a emenda; sempre: o que ela faz nos dois cantos do Instagram.

Adjetivo não serve ("premium", "clean"); número e mecanismo servem. Feche o guia com **"Mecanismos verificáveis"**: de 5 a 7 afirmações que qualquer pessoa confere olhando o nosso PNG, sem saber o que você quis fazer. Exemplos bons: "o título tem 7× o tamanho do rodapé e só existem três tamanhos"; "uma única cor de destaque, no máximo duas vezes por slide, nunca abaixo de 90 px"; "a foto ocupa o quadro inteiro na capa e no CTA e 0% nos internos"; "margem de 72 px, texto alinhado à esquerda em todos os slides"; "vazio entre 55 e 65% em todo slide interno"; "cantos de 24 px em todo cartão, sombra nenhuma". Esses mecanismos entram na rubrica da crítica como a linha "semelhança com a referência".

### Ligar no motor (sem reescrever o kit)
1. **Fontes:** as do repo (`fonts/`, Inter/Inter Display). Se a referência usa outra família, use a equivalente mais próxima do §8 — nunca baixe fonte de Google Fonts/Fontshare para dentro do repo.
2. **Tokens:** os do `slides/base.css` (`--bg`, `--fg`, `--fg2`, `--olive`, `--ill`, `--line`, `--safe`). Se a referência manda outra paleta, registre a divergência no BRIEF e peça a decisão do Ramon: o padrão do `CLAUDE.md` só muda por decisão dele.
3. **Grade:** as coordenadas vêm do diagrama do guia; reaproveite os dispositivos do §2e mudando CSS no slide.
4. **Imagens:** foto real tratada por `media-director`; UI e ilustração flat desenhadas em HTML/SVG. Elenco: o rosto é sempre o nosso, nunca o da referência.
5. **Interface do Instagram:** as duas zonas e a margem de 72 px valem mesmo quando a referência invade (anote a diferença no guia).

### O que nunca vem da referência
Conteúdo, frases, fotos, o rosto, o nome, o @, o cabeçalho, a legenda, os números de prova. Copy e legenda vêm do §4 e de `reels-copy`; a prova vem da conta.

## 8. Atlas de fontes (identificar a da referência e achar a equivalente)

A referência chega por capturas: abra as maiores linhas de texto e classifique a fonte com as cinco perguntas abaixo; depois escolha a equivalente. Se a referência usa uma fonte livre já no repo, use a mesma fonte, não a equivalente.

### Como olhar um recorte (cinco perguntas, nesta ordem)
1. **Tem serifa?** Serifa (os pezinhos) → tabela de serifas. Sem serifa → grotesca, geométrica ou humanista. Largura fixa (todas as letras do mesmo tamanho, o "i" igual ao "m") → mono. Parece caneta ou pincel → manuscrita.
2. **Contraste dos traços:** finos e grossos muito diferentes (Didot, Bodoni, serifas de revista) ou traço quase uniforme (Inter, Helvetica)? Serifa de alto contraste é "display"; de baixo contraste é "de texto".
3. **Forma do O e do G:** O perfeitamente redondo e G sem esporão → geométrica (Futura, Gotham, Circular). O levemente oval, terminais horizontais, "a" de dois andares, "G" com esporão → grotesca (Helvetica, Inter, Switzer, Geist). Terminais inclinados, "a" e "e" abertos, parece caligrafia → humanista (Frutiger, Gill).
4. **Largura e altura de x:** apertada e alta (Druk, Bebas, Anton) ou larga e baixa? Caixa alta sempre? Isso decide entre condensada, normal e estendida.
5. **Peso e tracking:** muito pesada (800/900) com entreletra negativa, ou leve (300) com entreletra aberta? O tamanho vem da perícia; o peso e o tracking são do olho (compare com o recorte depois de renderizar).

Escreva no guia: "Título: grotesca neutra, peso ~800, tracking −0,04em, caixa alta; parece Söhne → Inter Display 900" e cole o recorte ao lado.

### Equivalentes (comercial → o que usar no repo)
| Se parece com | Use no repo | Como reconhecer |
|---|---|---|
| Helvetica, Arial, Neue Haas Grotesk | Inter | neutra, terminais horizontais, G com esporão |
| Söhne, Suisse Int'l, Aktiv Grotesk | Inter Display / Inter Tight | neutra e apertada, moderna, x alto |
| Futura, Avenir, Gotham, Circular | Inter (geométrica suave) | O redondo perfeito, M pontudo, larga e redonda |
| Druk, Tusker Grotesk, Impact | Inter Display 900, caixa alta, tracking apertado | caixa alta, altíssima, apertada, pesadíssima |
| Canela, Ogg, PP Editorial New (serifa de revista) | — sem equivalente no repo; registre no BRIEF | alto contraste, elegante, itálico caligráfico |
| SF Mono, Söhne Mono, Berkeley Mono | Inter 600 com tracking aberto (rótulos) | largura fixa, "voz de máquina" |
| Manuscrita / marcador | — só como etiqueta, nunca como título | caneta, marcador grosso |

**Regra do repo:** as fontes são Inter e Inter Display, locais, em `fonts/` (licença OFL). A tabela acima serve para *identificar* a fonte da referência e decidir o peso/tracking mais próximo dentro da família do repo — não para baixar fontes novas. Se a referência depende de uma serifa de display ou de uma manuscrita para funcionar, registre no BRIEF e peça a decisão do Ramon antes de seguir.

### Licenças
Inter e Inter Display são OFL e já estão no repo. Fontes de Google Fonts e Fontshare não são baixadas para dentro do repo nesta consolidação.
