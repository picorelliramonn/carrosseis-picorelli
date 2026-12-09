# Documentário em colagem — pouco rosto, imagens reais

Método adaptado do estilo documentário em colagem da skill de origem (`edicao-estilo-curiosidades`), reescrito com as próprias palavras para o motor e a paleta do repo. Use quando o tema pedir **pouco rosto**: o apresentador aparece só para virar, anunciar e concluir; o resto é mostrado com imagens reais. Não é o padrão da montagem VSL — é uma variante, decidida por vídeo.

## Os números que definem o estilo (medidos na referência)

| Medida | Faixa da referência |
|---|---|
| Rosto puro no vídeo | **14–21 %** do tempo (o resto é cena) |
| Cortes secos | **2,1–2,6 por 10 s** |
| Eventos visuais | **7–10 por 10 s** (um evento novo a cada 0,75–1,13 s) |
| Fala | 3,2–3,4 palavras/s; pausa mediana 80–110 ms; máxima 190–320 ms |
| Cena de tela cheia na tela | Quase nunca abaixo de **1,5 s** (4,1 % das cenas ficam abaixo) |
| Bloco de texto parado depois da última palavra | **≥ 700 ms** |
| Sincronia das entradas | Mediana **~40 ms antes** da palavra-gatilho |

**Leitura:** o ritmo da fala é praticamente igual em qualquer vídeo bem cortado. O que faz o estilo é a **edição**: o rosto é minoria, a cena é maioria, e algo novo entra a cada ~1 s.

## O método em 4 passos

1. **Corte por palavras** (ver `corte-por-palavras.md`): o clipe já limpo é a base de tudo. O painel e a montagem trabalham sobre o corte, nunca sobre o bruto.
2. **Mapa roteiro → animação:** divida o corte em **beats** (um beat = uma frase, ou um pedaço de frase quando a edição corta para o rosto no meio dela). Classifique cada beat pelo **tipo de fala** e decida o que vai para a tela — a tabela abaixo é a regra de decisão.
3. **Painel de plano de edição:** para cada beat, apresente **3 designs** com a sua recomendação marcada. O Ramon escolhe e escreve observações. **Nada é construído antes da aprovação do plano.**
4. **Montagem:** construa beat a beat seguindo o plano aprovado, com câmera viva e som só de voz (ver abaixo). Valide com previews antes do `--final`.

## Tipos de fala → o que vai para a tela

A regra corrigida: **"virou, anunciou ou comentou → rosto; disse um substantivo que se fotografa → mostra."**

| Tipo de fala | Vai para | Regra |
|---|---|---|
| **Virada / negação** ("não é", "mas…", "até que…") | **Rosto** | 74 % das viradas ficam no rosto. São o maior grupo do rosto (40 % dos trechos de rosto). Frase curta (5–7 palavras), plano de 1,6–2,3 s. Exceção: quando a virada traz um fato concreto novo, ela mostra o fato. |
| **Anúncio** ("hoje o assunto é X", "a resposta veio de…") | **Rosto** (2 em cada 3) | Exceção fixa: o anúncio que **nomeia o tema** mostra o objeto (recorte do objeto-tema). Abertura de capítulo que muda de época vai para arquivo ou segue a cena. |
| **Comentário ou ponte** | **Rosto** | 83 % no rosto — não há dado novo para mostrar. |
| **Descrição, mecanismo, ação, data, pessoa, lugar, número, lista, comparação, citação, exemplo** | **Cena** | 96 % mostradas. Só ficam no rosto quando são ponte sem objeto novo ou número curto de choque. |
| **Pergunta-tese** (fim do gancho) | **Cena** | Mostra o objeto da pergunta sem responder. |
| **Pergunta de crença** ("…, né?") | **Cena** | Mostra o termo da crença. |
| **Pergunta curta no meio** ("De quem era?", "Por quê?") | **Rosto** | |
| **Conclusão** | Rosto ou cena | Fecha com callback do objeto ou com o rosto final. |
| **CTA** | Cena com documento, ou rosto | O pedido fica legível; o link/destino aparece na tela. |

## O que mostrar (ordem de decisão)

Quando a frase tem mais de um candidato, decida nesta ordem:

1. A frase tem um substantivo que se fotografa → **o objeto literal**, na palavra (1 em cada 3 cenas).
2. Nomeia uma pessoa ou um grupo → **retrato ou foto de época** dele (+ nome escrito na 1ª vez; nas voltas, o mesmo retrato, sem nome).
3. Cita uma fonte → **o documento real**, com a linha marcada (marca-texto em oliva — ver "Adaptações" abaixo).
4. Explica como funciona → **o mecanismo desenhado ou encenado sobre o próprio objeto**, um estado por frase (um só diagrama que muda de estado a cada frase, em vez de um diagrama novo por frase).
5. Dá número ou data → **o número escrito**, ou a quantidade tornada visível (afastamento que revela a quantidade: grade, parede, monte). Data puxa o **ano escrito** sobre a imagem da época (etiqueta, rótulo digitado ou régua de anos).
6. A palavra é abstrata (valor, poder, imortalidade) → **um objeto-símbolo concreto**, nunca texto solto.

## As peças (vocabulário de cena)

- **Imagem em cartão, câmera viva:** uma prova só, um retrato, uma reação, o objeto da pergunta. Entra quase sempre por corte seco.
- **Pilha de cartões:** frase com 2 ou mais itens concretos, ou fato que pede mais de uma prova. Um cartão novo por meia-frase. Lista de 3+ itens **nunca** fica no rosto e quase nunca num cartão sozinho: vira pilha, fila ou um item por palavra.
- **Imagem em tela cheia em deriva:** imagem rica que a câmera "lê" durante a descrição física, panorama na pergunta-tese, escala.
- **Disco com recorte:** o objeto-tema nomeado sozinho, mecanismo em etapas com recortes que agem, pessoa citada, callback no fecho. (Na origem o disco é creme; aqui vira **disco oliva `#4F5E34` ou círculo de traço `#73874D`** sobre a película escura — ver "Adaptações".)
- **Diagrama com estados:** mecanismo explicado em 2+ frases seguidas → um só diagrama que muda de estado a cada frase.
- **Lupa e janela circular:** detalhe que a frase nomeia — a lupa nasce na foto e cresce até revelar o detalhe.
- **Documento com marca-texto:** citação de fonte, sempre em cena. O marca-texto varre no ritmo da leitura.
- **Linha do tempo e dado em papel:** 3 datas seguidas da mesma vida → régua com ponto que anda + transição lateral a cada data. Número que muda → contador e gráfico de papel.
- **Mapa:** lugar dito como origem ou destino → mapa sem rótulos, pinta ou circula o ponto e mergulha nele.
- **Colagem de recortes:** cada substantivo concreto vira um recorte que entra na palavra.
- **Objeto que se transforma:** verbo de ação sobre o objeto ("pintar", "quebrar", "imprimir", "cobrir") → a ferramenta aparece e o objeto muda na palavra do verbo.
- **Marcação à mão:** traço ou círculo desenhado à mão aponta o detalhe que a frase nomeia, na palavra. Traço em ~7 quadros (290 ms), ease-out.
- **Título sobre o rosto:** só para o nome da série / título-pergunta do gancho, e só quando há espaço acima da cabeça (ver `gramatica-vsl.md`).
- **Texto grande sobre o rosto:** só para dar peso à virada no rosto (equivalente: rosto puro com legenda + palavra-chave na faixa oliva).

## Troca por corte × por movimento

- **Rosto ↔ cena: sempre corte seco.** Toda volta ao rosto é corte seco. Dissolve ou fade entre planos: zero.
- **Entra por corte** (58 %) o que troca de assunto ou de imagem-base: cartão sozinho, tela cheia, pilha, colagem, mapa, etiqueta.
- **Entra sem corte** (42 %) o que soma ao que já está: rótulos, cartão que cai por cima, empurrão, viagem de câmera, lupa, estados do diagrama, marcação à mão. **Movimento = continuidade do mesmo assunto; corte = assunto novo, imagem-base nova, ou rosto.**
- **Uma imagem nova por frase:** 69 % das frases de cena trazem imagem nova; as outras seguem a cena com passos internos (cartão que cai, estado, etiqueta).

## Câmera viva (a câmera quase nunca para)

- Em repouso, deriva lenta de **+1,4 a +7 %/s**; na palavra-chave, pico com freio longo; recuo para abrir o assunto; pausa enquanto a mão trabalha. Câmera fixa só como exceção, nunca como padrão.
- **Entradas:** estalo de entrada em 4 quadros (167 ms), em degraus de 2 quadros: a peça aparece já grande (~×1,12, com ~3,5° de giro a mais) e assenta em 2 degraus (~×1,04, ~1°) até assentar. Disco e lupa entram com pop em ease-out de 3–4 quadros; o disco sai encolhendo (o inverso da entrada).
- **Deslize, empurrão e cobertura:** deslize = translação + escala, nunca só translação. Empurrão ~14–15 quadros (585–625 ms), lento-rápido-lento; a peça anterior sai na mesma duração.
- **Push-ins:** contínuos, de ×1,07–1,08 em 1,3–2,6 s até ×1,25–2,66 nos fortes; recuo até ×0,79.
- **Transições dentro do plano:** chicote lateral com borrão (12–14 quadros, ou 34 quadros no longo), saída por deslize com borrão, cascata de saída (~20 quadros), mergulho no disco (~27 quadros), afastamento que acelera e freia.
- **Vários planos cortam em movimento** (pan acelerando, push em andamento) — nunca há pausa parada antes de um mergulho.
- **O que nunca acontece:** dissolve/fade entre planos, fade para preto, flash, wipe gráfico, punch-in/zoom/troca de ângulo no rosto, animação por palavra na legenda, ícone/emoji/seta gráfica.

## O painel de plano de edição

Toda edição neste estilo passa pelo painel **antes** de construir qualquer cena.

- **Estrutura:** o vídeo já cortado dividido em beats; para cada beat, **exatamente 3 opções** (A, B, C) com **exatamente 1 marcada como sugestão** — mesmo num beat óbvio, ofereça 3 caminhos reais. Uma das opções deve ser **ficar no rosto com legenda** quando o mapa indicar que é plausível (anúncio, pergunta, virada, conclusão).
- **Cada opção leva:** nome, categoria (cena / rosto / overlay / segue), entrada (corte seco ou movimento), descrição **com as palavras e o tema deste vídeo** (com o que cada lacuna será preenchida — ex.: "foto recortada de [objeto citado no beat]"), e a **câmera** (em que palavra cai o pico da aproximação, onde a câmera para e como sai). Opção de rosto: câmera "nenhuma". Opção com texto grande: dizer que a legenda some naquele plano.
- **Linha do tempo dos beats:** blocos numerados com largura proporcional à duração, com as contas ao vivo: trechos escolhidos, **% de rosto** (meta: 14–21 %) e **cortes por 10 s** (meta: 2,1–2,6).
- **Perfil de acabamento (topo do painel):** um perfil vale para o vídeo inteiro — nunca misturar perfis no mesmo vídeo.
- **Depois de gerar, pare e peça ao Ramon para abrir, escolher e devolver o plano.** Não construa nada antes. Grave as escolhas (tempo, fala, opção escolhida, câmera, observações por beat) e o perfil, e só então siga para a montagem.
- **Como escolher as 3 opções de um beat:** classifique a fala pelos tipos acima; pegue 3 princípios plausíveis e uma referência concreta de cada; marque como sugestão a que o mapa mais cita para aquele tipo de fala, e diga por quê. Confira o conjunto: ~80 % de tela cheia, 2,1–2,6 cortes por 10 s, nada abaixo do piso de leitura.

## Som (molde medido na referência)

- **Só voz. Sem música, do início ao fim.** Voz mono no centro, **−14 LUFS** integrado, compressão forte (LRA ~2–4 LU), RMS médio da fala ≈ −16,5 dBFS.
- **Efeitos são exceção, não regra:** 3 de 5 vídeos de referência não têm nenhum efeito confirmado. Corte seco não leva whoosh nem pop. Pop de cartão, etiqueta, legenda, texto grande, zoom e troca de cor não levam efeito. Chicote e deslize visuais são mudos.
- **Quando há efeito, é só isto:** foley baixo de papel/caneta colado à anotação à mão (marca-texto, círculo, rasgo, notas; 150–700 ms; ~30 dB abaixo da voz; o som começa 60–300 ms antes do traço aparecer) — ou 1 a 3 subidas graves por vídeo que estouram no corte de uma virada de capítulo (1,0–1,5 s de subida, energia < 500 Hz, pico 40–50 ms antes do corte).
- **Silêncios:** sem silêncio dramático — respiro ≈ 90 ms entre blocos, ≈ 140 ms no fim de frase, máximo ≈ 300 ms. A pausa de pergunta e de virada é igual à de fim de frase. Começa a falar em 20–80 ms; termina 120–350 ms depois da última palavra, com o som caindo ao silêncio. Sem vinheta de saída.
- **Sincronia:** o corte cai no silêncio entre frases e a 1ª palavra do plano novo vem ~50 ms depois; a imagem nova entra ~40 ms antes da palavra que ela mostra.

## Adaptações ao repo (o que muda em relação à origem)

| Origem | No repo |
|---|---|
| Legenda amarela em caixa preta | Legenda branca `#F5F5F5` com marca-texto oliva `#4F5E34`, posição fixa dentro das áreas seguras (ver `gramatica-vsl.md`). Amarelo **não** entra. |
| "Papel sobre mesa escura" / fundo creme | Peças sobre película escura `rgba(11,11,12,0.72)`; fundo `#0B0B0C`. |
| Disco creme com recorte | Disco oliva `#4F5E34` ou círculo de traço `#73874D` sobre a película. |
| Marca-texto amarelo | Marca-texto oliva `#73874D` (fundo) ou faixa `#4F5E34`. |
| Estalo/pop em degraus de 2 quadros | Mantido como referência de ritmo — executar com os presets de `motion-effects` (`clipReveal`, `zoomPunch`) e o contrato de determinismo do repo (`window.seek(t)`, sem `translate3d`/`will-change`). |
| Câmera viva contínua | Mantida como direção — executar só com `transform: scale()` e deslocamentos calculados de `t`; sem movimento nos últimos 0,8 s quando o formato pedir loop. |
| Painel em servidor local + HTML | O plano pode ser um documento em texto (tabela por beat) aprovado pelo Ramon antes de animar — o formato interativo é opcional. |

## Assinatura da série (quando o vídeo for episódio de série)

- **Gancho:** começa no rosto ("olha [objeto]") por ~0,7–1,3 s e corta para o objeto na palavra do objeto ou logo depois.
- **Assinatura:** "Este é [série] episódio N, e hoje…" entre 15 e 20 s, no rosto, com o título da série.
- **Fecho:** callback do objeto-tema ou rosto final; tende a uma imagem longa em movimento, sem corte — ou com o rosto final.
