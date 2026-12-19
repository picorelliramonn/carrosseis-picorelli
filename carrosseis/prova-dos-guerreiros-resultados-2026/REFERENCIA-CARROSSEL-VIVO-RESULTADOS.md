# Referência: Carrossel Vivo de resultados esportivos

Esta é a produção de referência da Picorelli Assessoria Esportiva para divulgar resultados de evento: Prova dos Guerreiros 2026, 7 slides vivos.
- Aprovada por Ramon em 2026-12-19.
- Branch `claude/prova-dos-guerreiros-resultados-2026`.

Use esta pasta como modelo para os próximos eventos. Copie a estrutura, troque os dados e as mídias e mantenha as regras abaixo.

## 1. Fluxo de produção (na ordem)
1. **Fonte auditada.** Copie literalmente o JSON da auditoria para `dados/resultados-validados.json`. Nada é digitado na arte.
   - Correções entram na fonte, com `historico_correcoes`, e nunca direto no slide.
2. **Homologações à parte.** Desempates e decisões do organizador ficam em arquivo próprio (ex.: `dados/homologacao-desempate.json`). O JSON auditado não é editado por causa delas.
3. **Conversão.** `python3 dados/converter.py` gera `resultados.js` (`window.RESULTADOS`). O script só formata e não recalcula nada.
4. **Montagem.** Cada slide é `slides/slide-NN.html` e chama `PDG.boot`, `PDG.cabecalho`, `PDG.tabela` e `PDG.anim.<assinatura>`.
5. **QC.** `node qc.js` lê o DOM renderizado e confere cada célula com a fonte, sem tolerância. Também verifica:
   - margens e cantos;
   - fonte mínima de 15 px;
   - ausência de ponto mediano e de @;
   - o texto das notas.
   Só segue com **0 falhas**.
6. **Render.** `node <raiz>/render.js slides/slide-NN.html slide-NN.mp4 6`, com o motor oficial sem edição. Rode um diretório de trabalho por slide, porque o render cria `.frames` no diretório atual.
7. **Auditoria final.** Para cada MP4, confira:
   - ffprobe: H.264 High, 1080×1350, yuv420p, 30 fps, 180 quadros, AAC;
   - faststart;
   - `ffmpeg -f null` sem erros;
   - PSNR entre o quadro 0 e o PNG;
   - nenhuma diferença do motor em relação à `main`.
8. **Pacote.** Monte a pasta `publicacao-instagram/` com `NN-slide.mp4`, `NN-slide.png`, `QC-FINAL.md` e `LEIA-ME.txt`, mais o ZIP com o projeto completo. A publicação é sempre manual, pelo Ramon.

## 2. Estrutura do carrossel
| # | Slide | Função | Dados |
|---|---|---|---|
| 01 | Capa | gancho: evento, data, local, campeã e total | foto real autorizada da campeã + lockup da realização |
| 02 a 05 | Uma prova por slide | resultado oficial completo da prova | tabela das N equipes |
| 06 | Ranking geral | soma das provas e classificação final | tabela com P1 a P4 e Total |
| 07 | Pódio geral (emoção) | fechamento: o que o evento representou | fotos do 1º, 2º e 3º + trechos de vídeo reais + frase + lockup |

## 3. Tabelas
Todas as tabelas usam a mesma grade: largura de 936 px, de x 72 a 1008.

| Coluna | Largura | Fonte | Alinhamento | Observação |
|---|---|---|---|---|
| Pos. | 86 a 100 px | Anton 34 px + ordinal "º" em Inter 17 px | esquerda | o "º" em Anton parece "0"; sempre use o span `.o` |
| Equipe | flexível | Inter Display ExtraBold 27 px, caixa alta | esquerda | nome oficial, sem abreviar; `ajustar()` reduz até 18 px; tag opcional (EMPATE, DESEMPATE) |
| Tempos / valores | 124 a 200 px | Inter Display Bold 29 px, `tabular-nums` | direita | penalidade 0 em cinza (`dim`) |
| Pts / Total | 112 a 140 px | Anton 34 a 44 px | direita | célula com fundo militar `#202D11` de cima a baixo |

Alturas das linhas e posição das notas:
- Linhas: 66 px com 11 equipes e 4 colunas; 64 px com 6 colunas; 56 px no ranking, com o pódio em 80 px.
- Cabeçalho da tabela: Inter 15 px, espaçamento de 0,16 em, `#E8E9DF` com opacidade reduzida.
- Pódio (1º a 3º): fundo `rgba(32,45,17,.55)` e barra oliva de 5 px à esquerda.
- Nota de regra: Inter 19 px abaixo da tabela, com o topo entre 1064 e 1100 px. Nunca no canto inferior direito.

Empates:
- **Empate oficial:** mesma colocação nas duas linhas, tag EMPATE e nota explicando a próxima colocação (ex.: "A próxima colocação é o 3º").
- **Desempate homologado:** tag DESEMPATE e nota com o critério e a posição de cada equipe no critério.
- **Desempate não homologado:** tag EMPATE e a nota "critério proposto aguarda homologação". Nunca invente desempate.

## 4. Hierarquia visual (Oliva Fosco)
Paleta:
- fundo `#0B0D0A`;
- militar `#202D11`;
- oliva `#76823F`;
- off-white `#E8E9DF`.

Do mais forte para o mais fraco:
1. **Título** da prova: Anton 96 px, caixa alta, topo em 116 px, ajustado para no máximo 790 px de largura.
2. **Números do pódio** (Pts / Total): Anton, sobre fundo militar.
3. **Nomes das equipes:** Inter Display ExtraBold.
4. **Eyebrow:** "Prova N / Resultado oficial", Inter 21 px oliva, com o selo **MEDIDO** (dado real).
5. **Subtítulo:** a regra da prova em uma linha ("Menor tempo vence a prova").
6. **Nota de regra** e **rodapé** "PICORELLI ASSESSORIA ESPORTIVA" (Inter 15 px, sobre linha fina, canto inferior esquerdo).

Regras fixas:
- margens de 72 px;
- nada nos cantos superior direito e inferior direito;
- sem numeração de slide, sem ponto mediano e sem @;
- nunca escrever "TEAM" na assinatura (nomes oficiais de equipe são mantidos);
- só fotos e vídeos reais com `AUTORIZADO POR RAMON AAAA-MM-DD`; nada gerado por IA.
- Se a foto enviada tiver montagem ou composição, recorte e use só a parte real.

## 5. Sincronização (120 BPM, batida de 0,5 s, loop de 6 s)
| Janela | O que acontece |
|---|---|
| 0,0 s | quadro final completo e legível (repouso = estado final) |
| 0,5 a 3,0 s | varredura sequencial: uma linha a cada meia batida, do último para o primeiro colocado (`inicio = 0,5 + k × 0,25`) |
| linha + 0,2 a 0,25 s | o valor decisivo da linha bate (escala de até 7%) |
| 3,5 / 4,0 / 4,5 s | pódio: 3º, 2º e 1º batem (flash oliva + `zoomPunch` na posição e nos pontos); empatados batem juntos |
| ranking | adianta uma batida (3,0 / 3,5 / 4,0 s) para o selo de conquista caber |
| até 5,2 s | todo movimento termina |
| 5,2 a 6,0 s | repouso absoluto; o `render.js` exige quadros idênticos ao quadro 0 |

Áudio: o grave do próprio `render.js`, -14 LUFS, true peak de -1 dBTP.

## 6. Catálogo de efeitos usados
Todos são homologados e chamados por referência, sem edição. Kit Picorelli Motion FX v1.2, sha256 `d5a22087…642c82`, trazido por `tools/vendor-fx.sh`, que confere o hash.

| Slide | Assinatura (cada prova é visualmente diferente) | Efeito do banco | Motivo narrativo | Parâmetros |
|---|---|---|---|---|
| Capa | zoom lento da foto (1,00 → 1,04 → 1,00) + batida na faixa + punch no total | `zoomPunch` (`_base/efeitos.js`) | destacar o placar da campeã | punch 3,5 s, de 1,2, 0,45 s |
| Prova de tempo (Cerco) | duas barras oliva fecham o cerco sobre cada linha | PMFX-41 Pulso concêntrico | marcar o vencedor da prova | posição do 1º, 4,1 a 5,1 s, 210 px |
| Prova com penalidade (Caminho) | rastro oliva acende e se apaga, como passos | PMFX-46 Alvo de precisão | apontar só as penalidades reais | célula de penalidade, linha + 0,1 s, 0,9 s, 150 px |
| Prova com empate (Ascensão) | cada linha sobe um degrau (−9 px) | `drawPath` | moldura única das equipes empatadas, redesenhada na batida do 1º | 0,6 s |
| Prova de endurance | a coluna de repetições bate em todas as batidas de 1,0 a 3,0 s + barra corre a linha | (só presets) | ritmo de repetições | escala de 6% por batida |
| Ranking geral | colunas P1, P2, P3, P4 e Total acendem uma por batida | PMFX-49 Selo de conquista | campeã geral (conquista real) | texto "1º", 4,0 a 5,1 s, 240 px |
| Pódio / emoção | trechos reais cortados nas batidas (esforço, exaustão, equipe), volta à campeã e o pódio sobe | `zoomPunch` + `drawPath` | contar o evento com imagens reais | quadros de vídeo pré-extraídos a 30 fps e desenhados em canvas |

Regras do registro que valem sempre:
- no máximo 1 PMFX por elemento e 2 por cena;
- no máximo 1 slam (PMFX-01) e 1 flash (PMFX-12) por peça;
- no máximo 1 transição PMFX;
- duração dentro do mínimo e do máximo do registro;
- não usar efeitos de dados (PMFX-21 a 30, 43, 47): eles exigem o selo ILUSTRATIVO e conflitam com MEDIDO.

Os efeitos são desenhados em canvas sobre o elemento-alvo; fora da janela, o canvas fica limpo e com opacidade 0.

Vídeo dentro do slide:
- Nunca use `<video>`: a busca de quadro é assíncrona e quebra o determinismo.
- Extraia os quadros com ffmpeg (`crop` + `scale` + `fps=30`), pré-carregue no `ready` e desenhe com `drawImage`.
- O quadro 0 e o repouso final são a foto estática.

## 7. Arquivos para copiar num próximo evento
- `slides/pdg.css` e `slides/pdg.js`: biblioteca de cabeçalho, tabela, animações e efeitos.
- `slides/slide-NN.html`: os modelos de cada tipo de slide.
- `dados/converter.py`: adapte as chaves ao JSON do evento.
- `qc.js`: ajuste o mapa `esperado` às colunas.
- `captura.js`: PNG de um instante.
- `tools/vendor-fx.sh`: traz o kit de efeitos do Studio.

O que muda por evento:
- dados e homologações;
- nomes das provas e subtítulos com a regra;
- quantidade de colunas;
- fotos, trechos de vídeo e lockup do realizador;
- a frase do slide de emoção.

## 8. Lições desta produção
- Fonte única: corrigir o motivo de uma penalidade exigiu mudar a fonte auditada (com histórico) e reconferir. A nota do slide é sempre gerada dos dados.
- Uma penalidade não é sempre por contato: guarde o **motivo** por equipe (`motivo_penalidade`).
- Desempate só aparece como decidido depois de homologado por escrito.
- As mídias de pessoas ficam fora do repositório público mesmo autorizadas; elas vão no ZIP de entrega.
