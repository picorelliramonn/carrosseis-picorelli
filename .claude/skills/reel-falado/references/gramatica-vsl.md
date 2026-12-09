# Gramática VSL — a fala vira interface

Adaptado do estilo "VSL com interface animada" da skill de origem (`skill-reel/ESTILO.md` + `modelo/README.md`), reescrito para o motor do repo: `window.seek(t)` + `_base/efeitos.js` + `_base/render.py`. O kit original (HyperFrames/GSAP, rastreio de boca, remoção de fundo) **não** migra — a gramática abaixo é a mesma, executada com os presets do repo.

## Em uma frase + os 3 sinais

**Em uma frase:** o apresentador fala e a tela responde — tudo que ele diz vira peça de interface que nasce na palavra, numa alternância constante entre tela cheia e tela dividida, com conteúdo verdadeiro na tela e cor suave no rosto.

**Os 3 sinais (se faltar um, não é este estilo):**
1. **FULL ↔ SPLIT animado.** A câmera alterna entre tela cheia com punch-in e tela dividida com o apresentador num card na metade de baixo. A troca é sempre animada (~0,45 s), nunca corte seco.
2. **Cada palavra-chave ganha um elemento que entra exatamente na palavra.** Nada entra em "segundos chutados": toda entrada é ancorada ao onset da palavra no transcript. Algo novo aparece a cada 1,5–3 s.
3. **Interface verdadeira, com a cor nos gráficos e não na pele.** Os painéis são cards escuros com brilho em verde-oliva; os fatos, preços e logos vêm de fontes oficiais ou de ilustração declarada; o rosto fica com cor natural.

## Layouts (1080×1920)

| Layout | Quando | Proporção-alvo |
|---|---|---|
| **FULL** — tela cheia com punch-in | Fala direta, impacto, CTA | ~40–50 % |
| **SPLIT** — conteúdo em cima, apresentador num card embaixo | Mostrar dado, preço, lista, tela | ~45–50 % |
| **PIP** — apresentador pequeno, conteúdo dominando | Trecho em que a interface precisa da tela inteira sem perder o apresentador | ~8 % |
| **Takeover** — só interface, sem o apresentador | No máximo ~7 % do vídeo; é a 3ª opção quando nada pode ficar sobre o rosto | ~7 % |

- **FULL:** câmera em tela cheia com punch base medido por vídeo (~1,06; punch extra 1,14–1,20 em frase de impacto, em **corte seco** entre frases — o único corte seco permitido). Tudo que entra em FULL fica **no peito**, entre o queixo e a legenda: lettering empilhado (y ~1150–1180), pílulas (y ~1250–1390), painel pequeno (y ~1170–1470), botão de CTA (y ~1300).
- **SPLIT:** conteúdo em y 240–960 (cabeçalho com kicker + título no topo, painel/grade/leque abaixo); card do apresentador na metade de baixo, com moldura de cantos ("L" nos cantos, como mira de filmadora) e o rosto inteiro dentro do card. Dentro do SPLIT, os tops dos elementos não podem coincidir (ex.: leque entra abaixo da barra de progresso).
- **A costura FULL ↔ SPLIT:** troca sempre animada (~0,45 s, easing de entrada/saída). A legenda é escondida em toda troca (de `t − 0,05 s` a `t + 0,5 s`), porque ela acompanha o quadro encolhendo e "vaza" para fora da área segura se ficar ligada.
- **O que a altura da cabeça decide:** meça o topo da cabeça no quadro com o punch aplicado. Com **menos de ~300 px livres acima da cabeça**: título atrás da cabeça **desligado** (vira lettering empilhado no peito), kicker no topo (y 250) **proibido** (encosta no cabelo), carimbo no alto **proibido** (pega a cabeça). O padrão é o peito; o alto do quadro só é liberado quando a medição mostra espaço.

## Beats — o mapa antes da montagem

Escreva o mapa **antes** de montar (tempo × fala × câmera × peça). Uma linha por beat; uma chamada de peça por linha. Exemplo de estrutura (tempos do corte):

| Tempo | Fala | Câmera | Peça |
|---|---|---|---|
| 0,0–1,0 | gancho | FULL | abertura de `ganchos-corrida-hibrido` |
| 1,0–2,1 | frase de impacto | FULL, punch 1,14 | lettering no peito |
| 3,2–6,1 | "economizar..." | SPLIT | painel de preços, passos revelados palavra a palavra |
| 6,2–8,1 | "Slides, Docs e Design" | SPLIT | grade de 3 cards, cada um no nome falado |

- **Âncoras:** toda peça é ancorada a uma **frase exata** do transcript (onset da primeira palavra; fim da última). Frase inexistente = erro: nunca cair em tempo 0. Palavra repetida pede âncora com mais contexto ou a n-ésima ocorrência.
- **Cadência:** algo novo a cada 1,5–3 s — troca de layout, peça nova ou passo novo dentro de um painel. Um painel revela seus passos **palavra a palavra** (linha 1 → linha 2 → total riscado → valor final), cada passo na sua palavra. Grade de cards: cada card entra no nome falado.
- **Tempo de leitura:** uma pílula ou lettering fica até o fim da frase ou até a próxima peça do mesmo lugar; nunca menos de ~0,8 s em tela. Piso de leitura geral: **≥ 0,35 s/palavra**; dados e rótulos táticos, **≥ 15 quadros/palavra**. Segurar cada tela pronta ~1 s.
- **Corte e ritmo:** nenhuma pausa > 0,35 s no vídeo limpo. Punch extra em corte seco entre frases, na frase de impacto. Na palavra-chave não há corte — a peça entra por cima da câmera. Na troca de layout, a transição entra no começo da frase que pede o conteúdo.

## A palavra-chave virando peça de interface

Cada peça nasce **no onset da palavra** que a nomeia (tolerância: 1 quadro; nenhuma peça antes da palavra). O vocabulário, adaptado aos presets de `_base/efeitos.js` e à gramática de `motion-effects`:

| Peça | Quando entra | Composição (repo) |
|---|---|---|
| **Lettering empilhado** | Frase de impacto em FULL | Uma linha por palavra/grupo, Inter Display em caixa alta, `top` ~1150–1180 (peito); revelação seca esq.→dir. com `clipReveal` (0,3–0,35 s). |
| **Pílula** | Afirmação curta em FULL | Cápsula escura com ícone e brilho em `#4F5E34`, y 1250–1390; variante riscada para o que se deixa de pagar. |
| **Cabeçalho de seção** | Topo do SPLIT | Kicker pequeno em `#B8BBC2` + título em `#F5F5F5` com palavras-acento na faixa oliva. |
| **Painel** | SPLIT (ou peito, se pequeno) | Card escuro com película `rgba(11,11,12,0.72)` e barra oliva; cada passo revela um item na sua palavra (tabela de preços, chat, painel de exportar). |
| **Grade de cards** | Lista falada | Cards com imagem + rótulo + ícone, cada um entrando no nome falado. |
| **Pedido digitando** | "É só você pedir…" | Campo de chat com o texto digitando (~18–24 caracteres/s) e o botão de enviar apertando no fim da frase falada; letras decodificadas com `telemetryDecode` só em tags técnicas curtas, nunca em texto longo. |
| **Barra de progresso** | "Ele vai preparar…" | Barra com rótulo e porcentagem, enchendo em `d` segundos; traçado desenhado com `drawPath` (0,6–1,0 s). |
| **Leque** | "Todos os slides" / carrossel | 3–4 imagens em leque, leve rotação, entrando em cascata. |
| **Carimbo** | Palavra de confirmação ("prontos") | Carimbo rotacionado com hit sonoro; **no peito**, nunca no alto. |
| **Quadro tracejado** | "Um roteiro" | Quadro com borda tracejada e rótulo em caixa alta que recebe o documento quando ele é dito. |
| **Kicker** | Frase curta de apoio | Texto pequeno em `#B8BBC2`; **no peito**, nunca em y 250. |
| **Botão de CTA** | CTA final | Botão com faixa `#4F5E34`, cursor que clica no onset da palavra-código, y 1300. |

- **Entradas:** revelação seca (`clipReveal`), ou fade + desfoque leve (0,22–0,5 s). **Saídas:** fade em 0,2–0,25 s. Nada some em corte seco a não ser a câmera no punch de impacto.
- **Movimento:** ver `motion-effects` para tokens de curva/duração, gramática fechada de transições (hard cut é o padrão; dissolve só para mudança de tempo/lugar) e banidos. Máximo **⅓ dos elementos em movimento** por frame; 1 efeito de entrada por elemento.
- **O que nunca se faz:** corte seco entre FULL e SPLIT; entrada antes da palavra ou em "segundos chutados"; animar escala sem incluir opacidade no destino; cobrir o rosto; peça na coluna de botões (x > 940 e y > 1150).

## Legenda (posição fixa)

- Blocos de **2–4 palavras** (≤ ~22 caracteres), Inter Display Bold, caixa alta, branco `#F5F5F5`, contorno escuro sutil + sombra leve. Palavras de ligação ("pra", "da", "na"…) não fecham bloco; palavra solta que fecha frase ("né?") volta para o bloco anterior.
- **Palavra falada** destacada com marca-texto verde-oliva `#4F5E34` atrás do branco; um bloco por vez na tela.
- **Posição fixa:** terço médio-inferior, logo acima da zona de 380 px (base em 1490 px), margens 72 px (esq.) e 120 px (dir.). **Não** segue a boca — o rastreio facial da skill de origem não migra.
- Em SPLIT, a legenda some sozinha (o cabeçalho de cima já carrega a ideia). Em lettering no peito e em troca de layout, escondida no mesmo intervalo.
- Texto: transcript corrigido à mão antes de montar (nomes de produto como a marca escreve, palavra-código do CTA em CAIXA ALTA), guardando o original. Erro de transcrição: corrija o texto da palavra no transcript e monte de novo (os tempos continuam valendo).

## Som

- **Regra-mãe:** ≤ 0,85 SFX/s; whoosh só em troca de cena de verdade; hit só em carimbo, X ou momento de impacto; nada em peça pequena nem em peça que entra < 0,6 s depois de outro som; volumes 0,1–0,2 da voz. Digitação: sample natural, ~9 teclas/s, contínua, ≈ 12 dB abaixo da voz.
- A referência não tem trilha musical — só voz + SFX. Se entrar trilha, fica ≥ 13 LU abaixo da voz.
- Áudio final: **−14 LUFS (±0,5)**, pico ≤ −1 dBTP, AAC 192k / 48 kHz. O render sai mais baixo e é normalizado depois (ganho + limitador; loudnorm em duas passadas quando o pico passar).

## Material real (obrigatório antes dos beats)

- Cada afirmação e cada número dito tem fonte em `SOURCES.md` (arquivo, origem, URL, licença, data da consulta). Preço com página oficial de preço, moeda e período.
- Prioridade de imagem: 1. print/logo oficial; 2. Wikimedia Commons / Openverse com licença; 3. arquivos do próprio apresentador; 4. **ilustração declarada**: HTML próprio, empresa fictícia, rotulada como ilustração.
- **Nunca invente:** logo, capa, print, número, resultado ou contagem de seguidores. Marca sem logo livre entra só como texto. CAPTCHA/anti-robô nunca se burla: troque de ferramenta ou peça o print ao apresentador.
- Se fala e tela usarem moedas ou unidades diferentes, confira a coerência e avise na entrega.

## Cor

- Rosto com cor natural. Grade suave aprovada quando há grade: `saturate(1.04) contrast(1.05) brightness(0.97)`; camadas de tinta ≤ 0,3. Grade mais forte só com antes × depois mostrado e aprovado. A identidade de cor vive nos gráficos (cards, pílulas, brilhos), não na pele.
- **Pele roxa/azul da skill de origem não migra.** A paleta é a oficial do repo (ver `SKILL.md`).

> **Nota — variação editorial opcional:** os tons `#202D11`, `#0B0D0A` e `#E8E9DF` existem apenas como **variação editorial opcional**, e só entram quando o Ramon pedir explicitamente. Nunca são o padrão: o padrão é sempre a paleta oficial (`#0B0B0C`, `#F5F5F5`, `#B8BBC2`, `#4F5E34`, `#73874D`).

## Aceite (portões — nada é entregue sem passar)

1. Corte: todas as emendas conferidas; nenhuma palavra comida; nenhuma pausa > 0,35 s.
2. Legenda: transcript corrigido (nomes de produto, siglas, palavra-código em caixa alta); original guardado.
3. Fatos: cada afirmação e cada número com fonte em `SOURCES.md`; ilustrações declaradas; moedas conferidas.
4. Snapshots: 1 por beat + 1 por troca de layout — rosto livre, nada cortado, nada sobreposto, texto legível.
5. Zona segura: texto/UI dentro de x 72–960, y 250–1540; nada na coluna de botões.
6. Cor: filtro e tintas nos valores aprovados — ou antes × depois aprovado.
7. SFX: ≤ 0,85/s; volume baixo; só peças grandes; nada < 0,6 s depois de outro som.
8. Áudio: −14 LUFS (±0,5); pico ≤ −1 dBTP; imagem não recodificada.
9. Movimento: trocas de layout ~0,45 s; entradas 0,22–0,5 s; algo novo a cada 1,5–3 s.
10. Sincronia: cada peça no onset da palavra ancorada (tolerância: 1 quadro); nenhuma peça antes da palavra.
11. Duração e formato: 1080×1920 · 30 fps · 35–45 s (típico).
12. Entrega com o relatório (duração, LUFS, o que foi protegido no corte, correções de legenda, pontos abertos). Vídeo **não** publicado nem enviado.
