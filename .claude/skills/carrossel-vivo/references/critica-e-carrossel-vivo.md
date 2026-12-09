# Crítica e carrossel vivo

Duas coisas neste arquivo: o protocolo de iteração (loop-de-design adaptado
ao carrossel) e a versão viva em MP4 por slide. A crítica julga o estático;
o vivo só começa depois do estático aprovado.

## 1. Protocolo loop-de-design (construtor + 3 críticos)

Quatro fases: entrevista, pré-verificação, desmontagem, ciclo. Não comece a
construir antes de entender o objetivo, abrir a referência e escrever a barra.

### 1a. Entrevista (resolver as três perguntas juntas)
1. O que você está construindo, e quantos slides?
2. O que já faz isso muito bem? Uma página, vídeo ou arquivo que eu possa abrir. Se não tiver referência, diga "pular".
3. Há arquivos de base? Sistema de design (`CLAUDE.md` + `slides/base.css`), roteiro ou versão existente.

Se a referência for vaga, peça uma vez a página ou o arquivo específico. Sem referência concreta, o crítico inventa a comparação e aprova cedo demais. Se o Ramon disser "pular", proponha três referências com uma frase de motivo para cada uma; sem preferência, use a mais exigente adequada ao objetivo e informe a escolha.

### 1b. Pré-verificação (checagem, não outra entrevista)
- Abra a referência agora: capture ou leia o material real. Se estiver inacessível, avise e obtenha uma referência acessível, sem substituir por memória.
- Confirme que consegue renderizar o resultado: PNGs do quadro 0 para o estático, sequência de frames por batida para o vivo. Sem renderização, não há avaliação visual.
- Confira os arquivos de entrada, incluindo o sistema de design.
- Diga o que funciona, o que falta e **qual crítico fica sem condição de julgar**. Não prossiga silenciosamente com um crítico sem condições de observar o resultado.

### 1c. Desmontagem — a barra (`bar.md` no BRIEF do carrossel)
Estude a referência e escreva **5 a 7 mecanismos observáveis**. Mecanismos, não adjetivos. "Parece premium" não diz o que construir. Exemplos:

- o título tem sete vezes o tamanho do rodapé e só existem três tamanhos;
- há uma única cor de destaque, no máximo duas vezes por slide, nunca abaixo de 90 px;
- o movimento termina sempre na mesma direção;
- nenhuma animação dura menos de 0,5 s (uma batida a 120 BPM);
- a foto ocupa o quadro inteiro na capa e no CTA e 0% nos internos;
- margem de 72 px, texto alinhado à esquerda em todos os slides.

São exemplos de mecanismos a extrair da referência, não regras universais. Cada linha precisa ser verificável observando o resultado. Sem referência, a barra é o padrão-base (`metodo-carrossel.md` §2) + as invariantes (§1). Mostre a barra antes de construir.

Escreva de cinco a sete mecanismos de dimensões diferentes. Para cada um, deixe claro o efeito observável e qual estado ou trecho permite verificá-lo. Números exatos só quando puderem ser medidos; não invente durações, proporções ou curvas. Não substitua requisitos do pedido pela estética da referência: o briefing é a barra funcional, o sistema governa consistência e a comparação visual governa qualidade. Não reescreva os critérios depois de uma reprovação para facilitar uma aprovação.

### 1d. Ciclo
Divida o objetivo nas menores partes que possam ser melhoradas e julgadas por conta própria. Prefira três ou quatro (ex.: capa · slides de regra · virada + fechamento · vivo); cada parte adicional multiplica o trabalho.

Para cada parte: delegue a construção a **um agente construtor**; depois abra **três críticos independentes**, cada um com contexto novo e sem conhecimento de como o construtor trabalhou.

- **Briefing:** julga somente o pedido. Faz o que foi solicitado? Ignore estética.
- **Sistema:** julga somente o sistema de design (`CLAUDE.md` + `slides/base.css`). Verifique aderência objetiva: paleta, margem, cantos, rodapé, faixa com hastes, sem numeração, sem `@`.
- **Visual:** julga somente a barra (`bar.md`) e o resultado renderizado. Coloque nosso resultado ao lado da referência, às cegas e sem rótulos de procedência; diga qual é melhor e aponte a maior lacuna.

Escreva as instruções de cada crítico para este objetivo. Não reutilize instruções genéricas entre objetivos diferentes.

### Regras do ciclo
- Críticos são duros. Elogios não são úteis.
- Críticos julgam o resultado renderizado, nunca o código. Ler a implementação faz o crítico avaliar a intenção em vez do resultado.
- Vereditos binários, **APROVADO ou REPROVADO**, nunca notas. Notas tendem a subir a cada rodada.
- Os três precisam aprovar. Qualquer reprovação volta ao construtor com **a maior lacuna**, uma só.
- Não há número fixo de rodadas. A saída é vencer ou o Ramon interromper o ciclo.
- Mantenha `progresso.md` atualizado no BRIEF: estado de cada parte, veredito de cada crítico, histórico das lacunas e contagem de rodadas.
- Se o Ramon definir um teto de rodadas, respeite-o como ponto de parada: ao atingi-lo, mostre o que ainda reprova, a maior lacuna e o total executado; peça autorização antes de ultrapassá-lo. Limite atingido não transforma reprovação em aprovação. O ciclo não amplia o escopo nem autoriza gastos ou ações externas além do combinado.

### O que faz o método falhar
- Referência vaga ou examinada superficialmente.
- Construtor julgando o próprio trabalho, ou críticos com contexto contaminado.
- Crítico permissivo, evidência inadequada ou nota subindo sozinha a cada rodada.
- Tratar uma cota como objetivo, ou enfraquecer a barra para caber nela.
- Especificar demais: cada instrução desnecessária tira espaço do julgamento.

### Evidência adequada ao julgamento
- **Estático:** PNGs do quadro 0 de cada slide, na ordem, mais a capa a 128 px (grade) e cada slide a 390 px (feed). Extração de texto não comprova o layout.
- **Vivo:** tira de frames do MP4 (um quadro por batida), cobrindo o loop inteiro. Escolha os trechos relevantes à comparação.
- **Comparação cega:** resultado e referência lado a lado, com rótulos neutros e sem identificar a procedência. O crítico julga o que vê, escolhe o melhor e aponta a maior lacuna; não recebe o código.
- Se não conseguir renderizar, informe qual crítico fica sem condições de julgar. Uma falha de captura não é um defeito do produto: confira a captura antes da comparação.

## 2. Rubrica da crítica (para o estático)

Seja um diretor de arte exigente, não um autor orgulhoso. Olhe os PNGs e a miniatura de verdade, não o código. Nota de 1 a 10 em cada item; corrija os 3 piores; repita até tudo ≥ 8. Qualquer item de anti-aislop presente derruba a nota para 5.

| Item | O que olhar |
|---|---|
| Gancho na capa | Cria um querer em meio segundo? A palavra gigante lê como forma a 128 px? Tem recibo? |
| Slide 2 paga a capa | Usa a mesma palavra, responde o que a capa abriu, abre o mapa, não insulta, não repete. |
| Espinha | Nenhum slide do meio troca de lugar (fora listicle). Cada um abre o próximo. |
| Ritmo | Passando rápido, a forma muda a cada slide (cheio/vazio, dispositivo/frase, foto/gráfico). |
| Virada | Existe um slide que muda o sentido do resto e parece diferente de todos. |
| Payoff e CTA | A crença virou antes do pedido; palavra-chave = tema; entregável com 2 ou 3 partes; sem "segue". |
| Copy | Mediana ≤ 10 palavras por frase; zero pergunta retórica; zero hype; uma linha de print por slide; nomes com artigo. |
| Leitura em miniatura | Todo slide se entende a 390 px; nenhum texto importante abaixo de 36 px no slide (≈ 13 px no celular). |
| Paleta e fontes | Duas fontes; uma cor de destaque por slide; 3 ou 4 cores no total; nada em degradê, glow ou neon. |
| Margens e cantos | 72 px livres; nada nos cantos do contador e do som. |
| Anti-aislop | Veja a lista abaixo. Qualquer item presente derruba a nota para 5. |
| Semelhança com a referência (só quando houver uma) | Cada mecanismo verificável do guia de estilo está presente? Lado a lado com o quadro equivalente dela: mesma família? Cada REVISAR é um lugar para olhar, não uma nota automática. |

### Anti-aislop (o que faz um carrossel parecer "feito por IA")
- Degradê linear de tela cheia, brilho em interface, partículas, neon, ciano.
- Texto em cor de destaque pequeno; mais de uma palavra gigante; três cores de texto.
- Imagem que serviria para qualquer tema; mockup flutuando num degradê; pessoa "colada" na cena sem sombra nem camada na frente.
- Tudo centralizado e simétrico em todos os slides; nenhum slide muda de forma.
- Frases que explicam em vez de mostrar; adjetivos; pergunta retórica; "no mundo de hoje".
- Ícones genéricos de biblioteca sem função; emojis como decoração.
- Fontes e cores diferentes a cada slide.
- Serifa de revista com paleta "bonitinha" e foto fraca ou genérica.

### Tabela por rodada (modelo)
| Rodada | Gancho | Slide 2 | Espinha | Ritmo | Virada | CTA | Copy | Miniatura | Paleta | Margens | Aislop |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 6 | 8 | 7 | 5 | 8 | 8 | 7 | 6 | 9 | 10 | 8 |
| 2 | 8 | 8 | 8 | 8 | 9 | 8 | 8 | 8 | 9 | 10 | 9 |

Liste os três maiores problemas da rodada com o slide e a correção aplicada.

### As duas perguntas finais (antes de cada entrega)
1. "Isso parece o post de um diretor de arte de primeira linha?" Se não, leve mais longe ou tire.
2. No vivo: "o movimento serve à ideia do slide ou é enfeite?" Tudo que não serve sai. O movimento certo é a tese do post em ação.

### Relatório de entrega (sempre)
Notas por rodada, os três piores problemas corrigidos, os testes (miniatura; no vivo, quadro 0 = PNG com diferença zero, loop e som) e, quando houver geração externa de imagem, quanto gastou de créditos, cena por cena.

## 3. Carrossel vivo: do estático aprovado ao MP4 em loop

Só depois do estático aprovado. O quadro 0 de cada MP4 é EXATAMENTE o PNG aprovado (diferença zero, pixel por pixel); o resto é o movimento voltando ao repouso.

### O formato
- Um MP4 por slide, 1080×1350, 30 fps, H.264 High, `yuv420p`, bt709, `+faststart`, CRF 14 / tune animation, com o áudio próprio do `render.js` em -14 LUFS (true peak ≤ -1 dBTP).
- Loop sem emenda em compassos inteiros a 120 BPM: capa e fechamento com 8 s, cartões internos com 6 s (4 s só para slides de uma frase). Duração sempre 4, 6 ou 8 s — múltiplos de 2 compassos de 0,5 s por batida.
- Tudo é função pura do tempo `t` (`window.seek(t)`): sem timers, sem `requestAnimationFrame` no render, ruído só com semente. O render fotografa fora de ordem de propósito.
- Último quadro = quadro 0: todo efeito termina ou volta ao repouso antes do fim; nenhum movimento nos últimos 0,8 s; a "respiração" da foto termina em 5,0 s num slide de 6 s (`S.photo(t, 5.0)`); molas com `Engine.spring` (zera exatamente em `dur`).
- Sem Remotion. Um HTML por slide, Playwright fotografa quadro a quadro, FFmpeg cola. Comando: `node render.js carrossel-NN/slides/slide-XX.html carrossel-NN/slide-XX.mp4 <4|6|8>`.

### As três regras do movimento
Suavidade (nada linear: `Engine.ease.inOutCubic`, `outCubic`, `inOutSine`) · Peso (o que cai estica na queda e achata no pouso, volume constante: `Engine.kick` com squash & stretch) · Ritmo (uma batida a cada 0,5 s; todo acerto numa batida; o tempo forte para o carimbo da faixa).

### A ordem de leitura vira a ordem do movimento
Num slide estático o olho já tem um caminho (marcador → título → corpo → cards → fecho). O vivo percorre esse caminho na grade, uma coisa por batida. É o que faz o movimento "servir à ideia" em vez de enfeitar.

### Catálogo de movimento por tipo de slide (adaptado aos helpers do repo)
| Slide | Coreografia (t em s, 120 BPM) |
|---|---|
| **Capa fotográfica** (8 s) | 0 a 7,2: zoom suave da foto 1,00 → 1,03 → 1,00 (`S.photo(t, 5.0)`); a rota pontilhada avança 1 casa por batida e pulsos brancos percorrem as linhas (`S.mapSeek(t)`). 0,5: a palavra da faixa "pisa" na batida (`S.band`). 6,5 e 7,0: o traço do rodapé percorre a linha (`S.footer`). |
| **Conteúdo / regra** (6 s) | Linhas do título entram em batidas consecutivas (`S.titleLines(t, 0, -20)`). 1,0: a faixa pisa. Cards entram um por batida, com `S.kick` (deslocamento em mola + squash sutil). Palavras-chave acendem na batida (`S.word` / `S.wordK`). O fecho carimba no tempo forte. 5,2 a 6,0: repouso. |
| **Slide de par ✗/✓** | O lado ✗ entra primeiro e fica uma batida; o lado ✓ chega com carimbo; a legenda de cada um desliza de baixo; o fecho carimba no tempo forte. |
| **Slide só texto / virada** | A frase entra em duas batidas por palavras pesadas (cada uma cai e achata); a etiqueta-soma desliza em cima; nada mais. |
| **Slide tabela / checklist** | Linhas entram uma por batida de baixo com máscara (clip); os ✓ estalam. |
| **Fechamento** (8 s) | Foto com zoom suave; 1,0: a palavra-chave fica na faixa oliva; 2,0 a 5,5: o entregável entra linha por linha, uma por batida; 6,0: "precisa estar seguindo" pulsa; 6,5 e 7,0: o traço do rodapé percorre a linha. |
| **Entre slides** | Algo atravessa a borda: o card sai pela direita do slide N e entra pela esquerda do N+1 já começando a se reorganizar; a trajetória do rodapé continua. |

Proibido: tudo entrando com fade, brilho, neon, partícula. Entradas por carimbo (escala com peso), por deslize com easing, por máscara (clip) e por desenho do fio.

### Som
O áudio é o do `render.js`: kick grave em cada batida + sub contínuo de 55 Hz, mixado em -14 LUFS com limitador de pico em -1 dBTP. Não há trilha externa nem música por cima no Instagram. Os acertos do movimento caem nas batidas do kick — é o som que marca o carimbo, o pouso e o traço do rodapé.

### Storyboard (antes de animar)
Para cada slide: duração em compassos e uma linha por batida — tempo, o que se mexe, o que o som marca. Escreva a partir do catálogo acima e da ordem de leitura do slide. Mostre ao Ramon e espere o OK antes de animar.

### Armadilhas (cada uma custou uma rodada no método de origem)
1. O pouso de uma palavra achatando para os dois lados come o espaço entre as palavras: achate para a direita (`transform-origin: 0% 100%`), com metade da força.
2. O loop não fecha se a foto ainda "respira" no último quadro: a respiração termina em 5,0 s (`S.photo(t, 5.0)`), e o último quadro tem que dar 0 pixel de diferença.
3. Nunca `will-change` nem `translate3d`: o render recarrega a página a cada quadro e falha se os últimos 0,8 s diferirem do quadro 0.
4. Nunca `fetch` de JSON nem fontes por rede: o render lê por `file://`; fontes são locais, em `fonts/`.

### Testes de aceite do vivo
1. **Quadro 0 = PNG aprovado** (diferença zero, pixel por pixel).
2. **Último quadro = quadro 0** (o `render.js` já verifica: falha se houver movimento nos últimos 0,8 s).
3. **Loop sem emenda** (duração em compassos inteiros a 120 BPM; o som fecha no primeiro acorde).
4. **Formato do MP4** (1080×1350, 30 fps, H.264 yuv420p, `+faststart`, áudio AAC 192k/48 kHz, -14 LUFS, true peak ≤ -1 dBTP).
5. **Margens e cantos** limpos em todos os quadros, não só no quadro 0.

### Entrega do vivo
`carrossel-NN/slide-XX.mp4` por slide, na ordem, + tabela de notas por rodada (gancho no quadro 0, leitura no celular, suavidade, peso, sincronia do som, loop sem emenda, margens) + relatório de entrega do §2. Subir os MP4 na ordem, sem música do Instagram por cima.
