# Corte por palavras

Regras adaptadas do motor de corte da skill de origem (`skill-reel/corte/`), reescritas para o motor do repo. A execução do corte pode ser feita pelo sistema `editor-reels/` existente (transcrição + plano de corte) — este arquivo define **o que** decidir, não o script que executa.

## A regra em uma frase

**Você decide o que fica lendo; o som decide onde cortar.** A escolha das tomadas é editorial, feita sobre o texto real de cada trecho. O ponto exato do corte é medido no áudio (volume e timbre), nunca no tempo de palavra da transcrição — o tempo de palavra chega deslocado em décimos de segundo e, em silêncio longo, chega inventado.

## Glossário

| Termo | Significado |
|---|---|
| **Bruto** | A gravação original, sem cortes. Fonte de todos os tempos "da fonte". |
| **Tomada** | Cada vez que uma frase foi dita. Uma frase pode ter de 1 a 4 tomadas no bruto. |
| **Retomada** | Uma tomada repetida porque a anterior não ficou boa. |
| **Falsa largada** | Uma tomada que começa e é abandonada, às vezes numa palavra só ("Então..."). |
| **Vício (de fala)** | Hesitação sem conteúdo: "éé", "ããã", "hum", "eh", ou uma conjunção esticada ("eeee"). |
| **Keep** | Um trecho do bruto escolhido para ficar (`from`/`to` em segundos da fonte). É a decisão editorial. |
| **Emenda** | O ponto onde dois trechos se encontram no corte final. |
| **Vale (de energia)** | O instante mais silencioso perto de um ponto de corte. Cortar no vale não corta palavra. |
| **Tempo da fonte / tempo do corte** | Segundos no bruto vs. segundos no vídeo cortado. **Nunca misture os dois.** |

## Fluxo

1. **Mapa de tomadas:** detecte a fala pela energia do áudio e transcreva **cada trecho sozinho**, com folga de ~0,15 s de cada lado. Não transcreva o vídeo inteiro de uma vez: em silêncios longos a transcrição inventa fala (em geral repetindo a frase anterior) e os tempos saem errados. Leia o mapa inteiro antes de escolher. Retomadas aparecem como linhas parecidas em sequência; falsas largadas, como linhas curtas terminando em "...".
2. **Keeps:** escreva a lista de keeps (`from`, `to` em segundos **da fonte**, na ordem do vídeo final) com um `why` por keep — qual tomada é e o que foi pulado. Depois, transcreva cada keep palavra a palavra **com um prompt cheio de vícios** ("éé, ããã, hum, né"): com esse prompt a transcrição **escreve** as hesitações em vez de apagá-las, e o corte consegue removê-las.
3. **Motor de corte:** aplique os keeps e remova pausas e vícios internos. Saem `clean.mp4` (30 fps, keyframe a cada 1 s), o áudio do corte, a EDL (lista de trechos com tempo na fonte e no corte) e o transcript palavra a palavra no tempo do corte.
4. **Conferência:** leia a conferência **inteira**. Se algum critério falhar, volte aos keeps e corte de novo.
5. **Só se a edição visual já existia** e o corte mudou: remapeie os tempos do corte antigo para o novo alinhando as palavras em comum e interpolando entre elas. Nunca recronometre à mão.

## Regras dos keeps

- **Uma frase, uma tomada: a melhor completa.** Descarte as incompletas (terminam em "...", param no meio) e as com tropeço audível (palavra trocada, gagueira, palavra repetida). Entre as completas, a padrão é a **mais recente** — quem grava repete até sair bom. Exceção: se a mais recente for mais longa, tiver muleta ("a partir daí, então", "por exemplo" sobrando) ou soar mais arrastada, e outra for igualmente completa e mais enxuta, fica a enxuta. Reel premia densidade.
- **Falsa largada de uma palavra também sai.** Se duas tomadas estão a menos de 1 s uma da outra, o `from` vai **colado** no início da tomada boa, para a folga não alcançar a falsa largada.
- **Folga de 0,1 a 0,2 s** em volta do texto. A folga **não pode alcançar a tomada vizinha**.
- **Juntar tomadas** só vale quando cada pedaço começa e termina em fim de frase ou de oração (nunca no meio de uma palavra ou de um sintagma) e o resultado fica mais correto ou mais enxuto.
- **Se tomadas diferentes dizem coisas diferentes**, escolha pela informação correta. Se não der para saber qual é a correta, **pergunte** a quem gravou. Nos outros casos, decida e registre no `why`.
- **Sempre sai:** "alô, alô", teste de som, tosse, pigarro, "deixa eu refazer", comentário fora do roteiro, risada que não faz parte do conteúdo, falsas largadas e frases abandonadas.
- **Primeira sílaba comida:** adiante o `from` em 0,1–0,2 s, ou proteja o intervalo do bruto inteiro e corte de novo.

## Como o motor decide o que é fala

- O áudio é analisado em quadros de 10 ms, medindo **volume** e **timbre** (energia grave 80–900 Hz vs. aguda 2–7 kHz). Voz tem dominância grave; respiração e "sss" são agudas e baixas — com limiar só de volume, a respiração passa como fala e a pausa fica longa.
- Os limiares são **calibrados pelo nível da gravação** (p90 da fala), não fixos: uma voz gravada baixa precisa de limiares mais baixos, e vice-versa.
- **Pausas internas:** buracos de até 0,20 s dentro de uma frase **ficam** — é o respiro natural entre palavras; tirar deixa a fala robótica. Silêncio maior sai.
- **Vícios:** hesitação pura ("aa", "ee", "eh", "ah", "hum") sai inteira; conjunção esticada ("e", "a", "um" com 0,45–1,6 s) fica só com os primeiros 0,14 s. Acima de 1,6 s é retomada ou pausa longa — decisão editorial, não automática.
- **Bordas:** o corte cai no **vale** de energia mais próximo, procurando para fora do texto; margem de 0,06 s antes do primeiro som e 0,14 s depois do último (protege o ataque da palavra e o "s" final). Fade de 8 ms na entrada e 12 ms na saída de cada trecho (sem estalo).
- **J/L:** nas emendas reais (onde saiu ≥ 0,25 s), alterne J e L com deslocamento de 4 quadros (0,133 s): no J o som da próxima frase entra antes da imagem; no L a imagem chega antes do som. A emenda soa natural, como numa conversa real. Para desligar, deslocamento 0.
- **Ilhas de som** menores que 0,07 s saem (estalos de boca, clique de mouse). Trechos a menos de 0,08 s um do outro se fundem.

## Formato do transcript (o que a montagem consome)

```json
{"words": [{"text": "palavra", "start": 0.00, "end": 0.25}], "audio_duration_secs": 38.77}
```

- Tempos em segundos **do corte**, com palavra a palavra (`start`/`end`).
- Guarde o transcript original da transcrição e corrija por **tempo**, não por texto, quando a palavra se repete ("A" de "IA" × "A partir").
- Correções típicas de transcrição em PT-BR neste nicho (corrigir na legenda, antes de montar): nomes de produto como a marca escreve; palavra-código do CTA em CAIXA ALTA.
- A EDL de cada trecho registra: início no bruto (`src`), duração, início no corte (`out`), duração em quadros e o deslocamento de imagem J/L (`vshift`: + = J, − = L, 0 = corte reto).

## Critérios de conferência (não entregue sem todos)

| Bloco | Critério de aceite |
|---|---|
| Texto do corte | Cada frase do roteiro presente uma vez só, nenhuma palavra comida, nenhum verbo faltando. Erro de **nome** da transcrição não reprova: corrige-se na legenda. |
| Repetições coladas | "Nenhuma" — a mesma palavra ou expressão (1 a 4 palavras) duas vezes seguidas. Uma repetição intencional ("muito, muito fácil") pode ficar, desde que registrada. |
| Emendas (±2 s, sem prompt de vícios) | Todas legíveis e coerentes: sem meia palavra, sem retomada murmurada, sem palavra duplicada. Começar no meio da frase é a transcrição engolindo o começo de recorte curto, não defeito do corte: confirme na janela vizinha. |
| Pausas > 0,25 s | "Nenhuma". |

**Teste final de ouvido.** A conferência automática não substitui assistir ao `clean.mp4` uma vez. A sincronia de boca e a naturalidade das emendas só se validam vendo.

## Armadilhas da transcrição

| Armadilha | O que fazer |
|---|---|
| Inventa fala em silêncio longo | Mapear tomadas pela energia e transcrever trecho a trecho. |
| Tempos de palavra errados | Nunca cortar pelo tempo de palavra; cortar pelo som. |
| Esconde repetição ("Então... Então, ao invés" vira um "Então" só) | Emendas conferidas sozinhas + caça a repetições. |
| Engole o começo de recorte curto | Janela de ±2 s; confirmar na janela vizinha ou no texto inteiro. |
| Prompt de vícios em janela curta inventa vícios | Prompt de vícios só nos keeps; emendas **sem** prompt. |
| Pula uma frase na transcrição longa | Transcrever só aquela janela antes de concluir que sumiu. |
| Erra nomes | Corrigir na legenda; passar os nomes próprios como contexto da transcrição. |

## Diagnóstico (sintoma → causa → ajuste)

| Sintoma | Causa provável | Ajuste |
|---|---|---|
| Frase dobrada ou "então então" | Keep pegou uma falsa largada ou duas tomadas | Mover `from`/`to`; separar em dois keeps. |
| Primeira sílaba comida | Palavra soprada abaixo do limiar, ou `from` atrasado | Adiantar `from` 0,1–0,2 s; proteger o intervalo. |
| Final da palavra cortado ("slide" em vez de "slides") | Margem final curta para essa voz, ou keep `to` curto | Estender `to`; subir a margem final para 0,18 s. |
| Respiração audível entre frases | Limiares baixos demais para essa gravação | Subir os limiares ~2 dB (recalibrar pelo p90). |
| Palavras inteiras sumindo em trechos baixos | Limiares altos demais (voz baixa, microfone longe) | Descer os limiares ~2 dB; proteger o trecho. |
| Fala soando "metralhadora", sem respiro | Pausa interna máxima pequena | Subir o buraco que fica para 0,25 s. |
| Pausas ainda perceptíveis | Buraco grande, ou silêncio com ruído alto (ar-condicionado) | Baixar o buraco para 0,15 s; conferir se o ruído não passa como fala. |
| "Éé" que ficou | A transcrição não escreveu o vício | Forçar a saída do intervalo. |
| Hesitação que deveria ficar foi cortada | Vício detectado em contexto intencional | Proteger o início dela. |
| Estalo na emenda | Corte fora do vale | Conferir se a borda do keep não está dentro de palavra; folga maior. |
| Emenda parecendo "pulo" de imagem | J/L desligado ou pequeno | J/L de 4 ou 6 quadros. |
| Boca fora de sincronia perto da emenda | J/L grande demais para aquele trecho | J/L de 2 ou 0 quadros. |

**Mude um parâmetro por vez** e registre o que mudou, em que tipo de gravação e por quê. Se vale para todas as gravações, mude o padrão; se vale só para um tipo (lapela, ambiente ruidoso), anote como perfil em vez de trocar o padrão.

## Entrega do corte

```
Corte pronto: <caminho do clean.mp4> · <duração bruto> → <duração corte>
Tomadas usadas: <lista com tempo na fonte e o "why">
Ficou de fora: <falsas largadas, frases abandonadas, testes, tosse...>
Vícios removidos: <n>
Conferência: repetições ok · emendas ok · pausas ok
Incertezas: <decisões de conteúdo tomadas; o que só se valida ouvindo>
```

Nunca apague o bruto. A pasta de trabalho do corte é descartável e pode ser refeita.
