# A base invisível: quadril e core para corredores iniciantes

Pré-produção de um minidocumentário científico vertical: 1080 × 1920, 30 fps, cerca de 73 s, sem apresentador.
**Status: aguardando aprovação.** Nada foi animado nem renderizado e nenhum motor original foi alterado.

---

## 1. Inventário do repositório e escolha do motor

| Recurso | Onde está | Uso nesta produção |
|---|---|---|
| Motor `documentario-esportivo` | **Não existe no repositório** | Não há o que reaproveitar |
| Skill `reel-motion` (Reels 9:16 sem aparecer) | `.claude/skills/reel-motion` | **Skill principal.** Segue o fluxo dela: brief, motor, cards estáticos como portão de aprovação, construção, QA |
| Motor D, Documentário (mini-documentário de arquivo) | `reel-motion/references/motores-sem-aparecer.md` | **Motor escolhido**: estrutura em atos, corte a cada 1,5 s em média, moldes foto/diagrama/rótulos/palavras, cama de piano e cordas, boom nas viradas |
| Motor de render `window.seek(t)` | `motion-reels/prova-dos-guerreiros/_base/` (`engine.js`, `efeitos.js`, `captura.js`, `render.py`, `trilha.py`, `mixar_voz.py`) | Usado **por referência**, sem editar nada |
| Presets de movimento | skill `motion-effects` (`clipReveal`, `drawPath`, `zoomPunch`, `telemetryDecode`, `microShake`) | Mesma gramática de curvas, transições e QA |
| Tratamento de mídia | skill `media-director` | Dessaturação, película, grão, zoom contínuo |
| Fontes | `fonts/` (Inter Display Black/Bold, Inter) | Tipografia principal |
| Mídia real da equipe | `prova-dos-guerreiros/ep0X/midia`, `fotos/` | Imagens esportivas (ver item 7) |

**Por que o Motor D:** é o único motor documental do repositório. Os outros três (Editorial, Dentro do mundo e Quadro tático) são para opinião ou tese de marketing. Duas adaptações, para não misturar motores:
- O Motor D foi descrito para 30 a 60 s. Aqui são 73 s, e o próprio manual diz que "roteiro maior = mais planos". O ritmo de corte é o mesmo.
- O "CTA" do Motor D vira o **fechamento** que você definiu. Nada de "comenta" nem de palavra-código.

**O que é novo e fica só na pasta deste minidoc** (`motion-reels/minidoc-quadril-core/`):
- `fonts/Anton-Regular.woff2`: Anton (licença SIL OFL, Google Fonts). Não existia no repositório.
- `cards/doc.css` e `cards/doc.js`: importam o `serie.css` da série sem editá-lo e acrescentam Anton, a legenda dinâmica, o wireframe 3D e um rodapé só com "PICORELLI ASSESSORIA ESPORTIVA". O `serie.js` tem a assinatura "RTX SPORTS | PICORELLI" fixa no código, por isso a produção terá o seu próprio registro de cenas, baseado no `serie.js`, em vez de editar o motor.

---

## 2. Conferência do artigo original

**Leppänen M, Viiala J, Kaikkonen P, Tokola K, Vasankari T, Nigg BM, Krosshaug T, Werthner P, Parkkari J, Pasanen K.** *Hip and core exercise programme prevents running-related overuse injuries in adult novice recreational runners: a three-arm randomised controlled trial (Run RCT).* Br J Sports Med. 2024;58(13):722–732. doi:10.1136/bjsports-2023-107926. Conferido no PubMed (38724071) e no texto completo de acesso aberto (JYX, Universidade de Jyväskylä).

**Desenho**
- Ensaio clínico randomizado com 3 braços. 325 corredores iniciantes adultos (18 a 55 anos, menos de 2 anos de corrida, até 20 km por semana) começaram a intervenção: 245 mulheres e 80 homens.
- **Quadril e core**, 108 pessoas: 8 exercícios de força e controle neuromuscular.
- **Tornozelo e pé**, 111 pessoas: 8 exercícios de força e controle neuromuscular.
- **Controle**, 106 pessoas: 8 alongamentos estáticos.
- Os exercícios eram feitos antes da corrida, em sessões de 20 a 35 min, 2 vezes por semana com supervisão de fisioterapeutas, mais sessões em casa.
- Todos seguiram o mesmo programa de corrida por 24 semanas. As lesões foram registradas por questionário semanal.

**Resultados usados no vídeo** (sempre quadril e core comparado ao alongamento estático)

| Desfecho | Valor | Como aparece no vídeo |
|---|---|---|
| Lesões nos membros inferiores (HR) | 0,66 (IC95% 0,45–0,97) | "risco 34% menor" |
| Prevalência semanal de lesão por sobrecarga (PRR) | 0,61 (0,39–0,96) | "39% menos frequentes" |
| Prevalência de lesão por sobrecarga substancial (PRR) | 0,48 (0,27–0,90) | "as que mais atrapalham o treino: 52% menos" |
| Incidência por 1.000 h de corrida | Quadril e core 17,2 · Tornozelo e pé 26,6 · Controle 24,8 | Gráfico de barras dos 3 grupos |
| Tornozelo e pé comparado ao controle (HR) | 1,06 (0,74–1,50), sem diferença | "não teve essa redução" |

**Ficam fora da narração, de propósito, mas registrados aqui**
- Tornozelo e pé teve mais lesões agudas (HR 3,60; IC 1,20–10,86), mas com poucos casos: 23 contra 4. Quadril e core também teve HR de lesão aguda acima de 1 (2,08), sem significância estatística. Os autores tratam esses achados como de baixo poder estatístico. Citar isso em 73 s geraria alarme sem contexto.
- Limitações declaradas pelos autores: participantes e fisioterapeutas sabiam o grupo de cada um; as lesões foram autorrelatadas; a amostra tinha maioria de mulheres; o treino foi guiado por fisioterapeutas em condição ideal; a adesão média ficou em 87 a 89% por semana.

**Regras de comunicação aplicadas**
- Todo número é **média de grupo** e sempre comparado ao alongamento. Nunca "você vai ter 34% menos lesão".
- A cadeia cinética (pelve cai, joelho entra) é apresentada como **mecanismo proposto**, com selo em tela. Não é resultado medido no estudo.
- O card de resultados traz a frase fixa "Resultados médios de grupo, em treino supervisionado. Não são diagnóstico nem promessa individual."
- O HR e o IC aparecem pequenos sob cada número, para quem quiser conferir.

---

## 3. Roteiro completo (narração, cerca de 193 palavras, cerca de 73 s)

Palavras entre [colchetes] ganham a faixa verde-oliva com hastes na legenda.

| Ato | Tempo | Narração |
|---|---|---|
| 1 · Gancho | 0,0–5,0 | Você preparou seu [corpo] para correr? Ou só comprou o tênis? |
| 2 · Contexto | 5,0–12,0 | Quem começa a correr pensa em quilômetros, ritmo e planilha. Quase ninguém pensa na [base] que sustenta cada passada. |
| 3 · Anatomia | 12,0–22,5 | Na corrida, cada apoio acontece numa perna só. Quem segura a pelve nesse instante é o [quadril]: glúteo médio, glúteo máximo. E, logo acima, o [core]. |
| 4 · Cadeia cinética | 22,5–30,5 | Quando essa base falha, a pelve tende a cair, o joelho tende a entrar, e a [carga] se espalha pela cadeia. |
| 5 · O estudo | 30,5–43,5 | Em 2024, um estudo finlandês acompanhou trezentos e vinte e cinco corredores [iniciantes] por vinte e quatro semanas. Mesmo plano de corrida. Três grupos. Antes de cada treino: [quadril] e core, tornozelo e pé, ou alongamento estático. |
| 6 · Resultados | 43,5–60,5 | No grupo de quadril e core, o risco de lesão nas pernas foi [34%] menor do que no alongamento. Lesões por sobrecarga: [39%] menos frequentes. As que mais atrapalham o treino: [52%] menos. O grupo de tornozelo e pé não teve essa redução. |
| 7 · Ressalva | 60,5–67,5 | São médias de grupo, com treino guiado por fisioterapeutas. Não é diagnóstico individual. É um sinal: [base] antes de volume. |
| 8 · Fechamento | 67,5–73,0 | Performance não se improvisa. [Se constrói.] |

Na fala, os números vão por extenso. Na tela, em algarismos (325, 24, −34%).
**Voz:** gravação real, tom grave e calmo, cerca de 160 palavras por minuto, com pausas curtas e iguais. A skill proíbe voz gerada por IA dentro do repositório. Os tempos finais saem da gravação (corte por palavra), não da tabela acima.

---

## 4. Storyboard (8 atos, 34 planos)

O corte médio é de cerca de 2,1 s. O Motor D pede 1,5 s, mas os planos de dado respeitam o piso de leitura da `motion-effects` (0,35 s por palavra). Nenhum plano passa de 2,9 s sem uma mudança interna. Card = card estático correspondente (item 6).

| # | Tempo | Molde (Motor D) | Visual | Texto em tela | Movimento herói | Som |
|---|---|---|---|---|---|---|
| **Ato 1 · Gancho** |||||||
| 1 | 0,0–1,5 | foto | Corredor na rua, Oliva Fosco, push-in 1,00→1,08 | VOCÊ PREPAROU (Anton) | `clipReveal` por linha, pousa na batida | boom grave no quadro 1 |
| 2 | 1,5–3,0 | foto | Mesmo plano, corte para o terço dos pés | SEU [CORPO] / PARA CORRER? | faixa oliva cresce com as hastes | clique |
| 3 | 3,0–5,0 | palavras | Fundo preto, retícula | OU SÓ COMPROU O TÊNIS? (Inter Display Black) | uma palavra por vez, nasce a 0,72× | clique por palavra |
| **Ato 2 · Contexto** |||||||
| 4 | 5,0–6,8 | rótulos | Grade tática | QUILÔMETROS · RITMO · PLANILHA | rótulos em cascata, um por batida | thump por rótulo |
| 5 | 6,8–8,6 | foto | Grupo correndo (grupo-corrida), película 0,78 | (só a legenda) | zoom contínuo 1,00→1,05 | cama |
| 6 | 8,6–10,3 | palavras | Preto | QUASE NINGUÉM PENSA NA | palavra a palavra | clique |
| 7 | 10,3–12,0 | palavras | Preto | [BASE] (gigante, 200 px) | faixa oliva com mola | thump grave |
| **Ato 3 · Anatomia 3D** (card 02) |||||||
| 8 | 12,0–14,0 | diagrama | Wireframe 3D da pelve surge com `drawPath` | A BASE / [INVISÍVEL] | pelve gira 0°→32° (projeção em JS) | risco |
| 9 | 14,0–16,0 | diagrama | Apoio unipodal: um fêmur acende em branco, o outro apaga | APOIO NUMA PERNA SÓ (tag) | rotação continua | cama |
| 10 | 16,0–18,0 | diagrama | Glúteo médio preenche em oliva (leque da crista ao trocânter) | GLÚTEO MÉDIO · ESTABILIZA A PELVE | `drawPath` + preenchimento | thump |
| 11 | 18,0–20,0 | diagrama | Glúteo máximo, posterior, tracejado | GLÚTEO MÁXIMO · EXTENSÃO E CONTROLE | `drawPath` | thump |
| 12 | 20,0–22,5 | diagrama | A cinta do core se desenha acima da pelve | CORE · TRANSVERSO E OBLÍQUOS | anéis em sequência, um por batida | thump |
| **Ato 4 · Cadeia cinética** (card 03) |||||||
| 13 | 22,5–24,5 | diagrama | Figura em apoio, cadeia oliva pé→joelho→quadril→tronco | QUANDO A BASE / [CEDE] · selo MECANISMO PROPOSTO | a cadeia se desenha de baixo para cima | risco |
| 14 | 24,5–26,5 | diagrama | Segunda figura: pelve cai do lado livre | PELVE CAI | inclinação com `move` e uma `microShake` | boom (virada 1) |
| 15 | 26,5–28,5 | diagrama | O joelho desloca para dentro do eixo | JOELHO ENTRA | seta oliva | thump |
| 16 | 28,5–30,5 | foto | Avanço (strength), película 0,80 | a [carga] se espalha… (legenda) | zoom 1,00→1,06 | cama |
| **Ato 5 · O estudo** (card 04) |||||||
| 17 | 30,5–32,5 | arquivo | Fundo preto, "documento" do artigo: título e revista digitados | BJSM · 2024 · RUN RCT | `telemetryDecode` na tag | boom (virada 2) |
| 18 | 32,5–34,5 | anos rolando | Contador | 325 INICIANTES | contador rola em 0,6 s | clique |
| 19 | 34,5–36,5 | anos rolando | Contador | 24 SEMANAS | contador rola | clique |
| 20 | 36,5–38,0 | foto | Grupo correndo, película 0,84 | MESMO PLANO DE CORRIDA | push-in | cama |
| 21 | 38,0–39,5 | rótulos | Três colunas sobem | [3 GRUPOS.] | colunas em cascata | thump ×3 |
| 22 | 39,5–41,5 | rótulos | A coluna A acende em oliva | QUADRIL E CORE · 108 | borda oliva desenhada | thump |
| 23 | 41,5–43,5 | rótulos | B e controle acendem em branco | TORNOZELO E PÉ · 111 / ALONGAMENTO · 106 | — | thump |
| **Ato 6 · Resultados** (card 05) |||||||
| 24 | 43,5–45,5 | diagrama | Barras crescem do zero na mesma batida | LESÕES POR 1.000 H | barras com `enter` | risco |
| 25 | 45,5–47,5 | diagrama | Barra do quadril e core assenta em 17,2; as outras em 26,6 e 24,8 | números tabulares | contador nos rótulos | clique |
| 26 | 47,5–49,5 | palavras | Punch-in no número | [−34%] (Anton 220 px) | `pop`, pousa na batida | thump grave |
| 27 | 49,5–51,5 | palavras | Mesmo plano | HR 0,66 · IC95% 0,45–0,97 | `telemetryDecode` | clique |
| 28 | 51,5–53,5 | palavras | Número 2 | [−39%] · SOBRECARGA | `pop` | thump |
| 29 | 53,5–56,0 | palavras | Número 3 | [−52%] · A QUE MAIS ATRAPALHA | `pop` | thump |
| 30 | 56,0–60,5 | diagrama | Volta às barras; a barra de tornozelo e pé fica marcada | SEM REDUÇÃO EM TORNOZELO E PÉ | a barra pisca uma vez na batida | cama |
| **Ato 7 · Ressalva** |||||||
| 31 | 60,5–63,5 | foto | Aquecimento em grupo, película 0,80 | MÉDIAS DE GRUPO · NÃO É DIAGNÓSTICO INDIVIDUAL | texto fixo, sem efeito | cama sozinha (respiro) |
| 32 | 63,5–67,5 | palavras | Preto | BASE ANTES DE [VOLUME] | palavra a palavra | clique |
| **Ato 8 · Fechamento** (card 06) |||||||
| 33 | 67,5–70,5 | foto | Avanço, Oliva Fosco | PERFORMANCE / NÃO SE IMPROVISA. (Anton) | `clipReveal` por linha | boom (virada 3) |
| 34 | 70,5–73,0 | foto | Mesmo plano, frame travado | [SE CONSTRÓI.] + fonte do artigo | faixa oliva com mola, depois repouso total | fim da cama |

**Rima com a abertura:** o plano 34 repete o enquadramento e a tipografia Anton do plano 1, um convite ao replay.

---

## 5. Sequência visual e linguagem

- **Curva de energia:** frio (gancho e contexto) → técnico (anatomia e cadeia) → virada para dado na marca de 30,5 s (42%) → pico nos números (47–56 s, 65–77%) → respiro na ressalva → impacto no fechamento. A `motion-effects` pede virada a 50–60%; aqui a virada de conteúdo vem antes porque o ato de números é o mais longo.
- **Alternância claro/escuro** a cada 1 a 3 planos: foto tratada, depois quadro tático preto, depois foto.
- **Tipografia:** Anton só nos dois ganchos de impacto (planos 1–2 e 33) e nos números grandes (−34%, −39%, −52%). Inter Display Black nos títulos, Inter 500/600 em apoio, tags e fonte.
- **Paleta:** preto fosco `#0B0B0C`, off-white `#F5F5F5` (secundário `#B8BBC2`), verde militar `#4F5E34` (só na faixa com hastes) e `#73874D` (traços e músculos).
- **Tratamento cinematográfico Oliva Fosco** (definido aqui, porque não existia no repositório): dessaturação de 83% (`saturacao 0.17`, `contraste 1.18`, `brilho −0.03`, o preset da série), viragem oliva leve nas sombras (`colorbalance` rs −0,03 · gs +0,02 · bs −0,06), grão fino, vinheta do `render.py` e película uniforme de 0,72 a 0,84. Sem degradê de tela cheia, glow ou neon. Já está aplicado nos JPGs de `midia/`.
- **Anatomia 3D:** o repositório não tem motor 3D. A pelve é um **wireframe 3D projetado em JS** (anéis, sacro, sínfise, fêmures), determinístico, que gira em função de `t`. O selo "MODELO ESQUEMÁTICO 3D" fica em tela. Os músculos são planos oliva translúcidos. Não é uma reconstrução anatômica fiel.
- **Legendas dinâmicas:** frase inteira na área y 1300–1420. A palavra falada fica em branco cheio, as já ditas em cinza `#B8BBC2`, as futuras invisíveis, e a palavra-chave ganha a faixa oliva. A sincronia sai dos tempos por palavra da narração gravada (o `transcrever_e_cortar.py` do `editor-reels` já faz isso). A legenda fica oculta quando o texto em tela é a própria fala (planos 1–3, 33–34).
- **Áreas seguras do Reels:** topo 250, base 380, direita 120, esquerda 72. Todos os cards foram conferidos.
- **Áudio:** cama de piano e cordas em tom menor, sem bateria (`trilha.py`), cerca de 20 LU abaixo da voz. Boom em 3 viradas (24,5 · 30,5 · 67,5), thump nos rótulos, clique nas palavras soltas. Mix final em −14 LUFS, true peak ≤ −1 dBTP.

---

## 6. Os seis cards estáticos (portão de aprovação)

Arquivos em `cards/card-0X-*.png`, 1080 × 1920, com palavras, fontes, cores e mídia reais. Folha de contato em `cards-contato.jpg`.

| Card | Plano | O que se move primeiro | Emenda com o próximo |
|---|---|---|---|
| 01 · Gancho | 1–2 | Linha 1 da Anton (`clipReveal`), depois a faixa em CORPO | Corte seco para "OU SÓ COMPROU O TÊNIS?" no preto |
| 02 · Anatomia | 8–12 | Traço da pelve (`drawPath`), depois rotação e músculos em sequência | Match cut: a pelve do wireframe vira a pelve da figura no card 03 |
| 03 · Cadeia cinética | 13–15 | A cadeia oliva sobe do pé ao tronco, depois a figura "que cede" inclina | Corte para a foto do avanço |
| 04 · O estudo | 17–23 | Tag decodificada, depois contadores e colunas em cascata | A coluna A (oliva) vira a barra oliva do gráfico (morph) |
| 05 · Resultados | 24–30 | Barras crescem juntas, depois punch-in em −34% | Corte seco para a foto da ressalva |
| 06 · Fechamento | 33–34 | Anton linha a linha, depois a faixa em SE CONSTRÓI | Fim, com repouso total nos últimos 0,8 s |

---

## 7. Decisões que precisam do seu OK antes de animar

1. **Narração:** quem grava (você ou outra voz)? Sem a gravação real, os tempos ficam estimados.
2. **Imagens:** reaproveitei fotos da equipe que já estão no repositório e em episódios publicados (corredor-rua, grupo-corrida, avanco, aquecimento-grupo). Confirme se as pessoas que aparecem autorizaram o uso neste conteúdo, ou mande outras mídias.
3. **Anton:** foi acrescentada só nesta pasta, não em `fonts/`.
4. **Motor:** Motor D Documentário estendido para 73 s, ou prefere outro dos motores existentes?

## 8. Próximos passos depois da aprovação

Montar `index.html` e `episodio.json` nesta pasta, registrar as cenas sem editar `_base/`, gerar os previews (`render.py --previews`), fazer o QA da `motion-effects` e só então o `--final`. Nada é publicado: postar fica com você.
