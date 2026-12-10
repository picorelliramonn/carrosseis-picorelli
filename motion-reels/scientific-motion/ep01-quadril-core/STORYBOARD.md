# Quadril e core para corredores iniciantes · Reel documental científico

**Status:** os seis cards estáticos aguardam aprovação. Nada foi animado nem renderizado.
**Formato:** 1080×1920 (9:16), 30 fps, 120 BPM (0,5 s por tempo), cerca de 68 s, sem apresentador.
**Linha visual:** Picorelli Scientific Motion. Fundo `#0B0B0C`, texto `#F5F5F5` / `#B8BBC2`, faixa `#4F5E34` com hastes, traço e dados em `#73874D`.

## 1. Skills e motores usados

| Recurso | Papel neste reel |
|---|---|
| Skill `reel-motion` | Fluxo brief → cards → construção → QA. O motor é o **A, editorial**: a palavra entra quando é dita, um molde por frase e corte seco. |
| Skill `motion-effects` | Presets de animação para a fase seguinte: `clipReveal` (manchetes e faixa), `drawPath` (gráficos, carro, anatomia, cadeia), `telemetryDecode` (só nas tags), `zoomPunch` (só no fundo com foto). Também define as curvas e as áreas seguras. |
| Skill `media-director` | Tratamento da mídia real: quase P&B, película 0,74–0,76 e zoom contínuo. |
| `motion-reels/prova-dos-guerreiros/_base/` | `engine.js`, `efeitos.js`, `captura.js` e `render.py` (mix -14 LUFS, export iOS). Usados **por referência**, sem edição. Um adaptador próprio fica nesta pasta, porque o `serie.js` assina "RTX SPORTS \| PICORELLI" e aqui vai só PICORELLI. |
| `fonts/` | Inter Display Black (números), Inter (legendas e rótulos) e **Anton** (manchetes). A Anton foi adicionada com licença OFL 1.1 (`fonts/Anton-OFL.txt`, pacote `@fontsource/anton`). |
| Mídia real | `ep01-prova-01/corrida.mp4`, do próprio repositório. Dois quadros tratados ficam em `midia/`. |

Nenhum recurso de terceiros sem licença. Nenhuma imagem gerada por IA. Nenhum logo de revista.

## 2. Verificação da referência

Leppänen M, et al. *Hip and core exercise programme prevents running-related overuse injuries in adult novice recreational runners: a three-arm randomised controlled trial (Run RCT).* Br J Sports Med, 2024. doi:10.1136/bjsports-2023-107926

**Limite da verificação:** a rede desta sessão bloqueia bjsm.bmj.com, doi.org e os repositórios abertos (JYX e Tampere). Por isso conferi os números em resumos secundários que concordam entre si (Physiotutors, The Physiotherapy Lab, RunSafe, blog do BJSM e protocolo ISRCTN), e não no PDF original. Antes de publicar, confira as linhas abaixo no abstract.

| Dado no roteiro/tela | Encontrado | Situação |
|---|---|---|
| 325 corredores iniciantes adultos | 325 (245 mulheres, 80 homens) | ✓ |
| 24 semanas | Acompanhamento semanal por questionário durante 24 semanas | ✓ |
| Três grupos | Quadril e core (n=108), pé e tornozelo (n=111), controle (n=106) | ✓ |
| Controle = alongamento estático | Alongamento estático "placebo" | ✓ |
| Mesmo programa de corrida | Todos os grupos tinham o mesmo programa de corrida | ✓ |
| "Antes de correr" | Exercícios feitos antes da corrida, 2× por semana, 20–30 min, com fisioterapeuta | ✓ (protocolo e blog do BJSM) |
| HR 0,66 | Incidência de lesões de membros inferiores, quadril e core × controle: **HR 0,66 (IC 95% 0,45–0,97)** | ✓ |
| −39% | Prevalência semanal média de lesões por sobrecarga: **PRR 0,61 (IC 95% 0,39–0,96)** | ✓ |
| −52% | Prevalência de lesões substanciais por sobrecarga: **PRR 0,48 (IC 95% 0,27–0,90)** | ✓ |
| (fora do roteiro) | Lesões agudas: sem diferença significativa. Pé e tornozelo: não reduziu lesões por sobrecarga em relação ao controle. | Fica fora da tela, mas limita o que se pode afirmar. |

### Ajustes sugeridos no roteiro (precisão)

1. "Em 2024, pesquisadores acompanharam…" → **"Num estudo publicado em 2024, pesquisadores acompanharam…"**. 2024 é o ano de publicação; a coleta foi anterior e eu não confirmei as datas.
2. "…resultados importantes na redução de lesões por sobrecarga" se sustenta. Na tela, o card 3 diz sempre "× controle (alongamento)" e traz a nota "Resultado deste estudo, com corredores iniciantes adultos; não garante ausência de lesão". Assim o vídeo não vira promessa de prevenção.
3. A metáfora liga pneus a pé e tornozelo. Isso é imagem didática, não resultado do estudo. Não acrescente uma fala dizendo que "o estudo mostrou que pé e tornozelo não funciona".

## 3. Storyboard (cerca de 68 s; tempos finais sairão da narração gravada)

Cortes caem na batida (múltiplos de 0,5 s). A virada de energia acontece aos 36 s (53%), quando os dados dão lugar à metáfora.

| Ato · card | Tempo | Narração | Tela (movimento herói) | Som |
|---|---|---|---|---|
| **1 · Gancho** | 0:00–0:10 | "Você começou a correr. Comprou um tênis novo, ganhou uma planilha e começou a aumentar a quilometragem. Mas será que preparou seu corpo para suportar tudo isso?" | Quadro 0: corredor real (P&B, película) e "VOCÊ COMEÇOU A CORRER." em Anton. Aos 3,5 s as tags TÊNIS NOVO · PLANILHA · + QUILOMETRAGEM decodificam e a linha da quilometragem se desenha subindo. Aos 6 s, corte para **SEU CORPO ESTÁ [PREPARADO?]** com a faixa fechando na batida. A linha "preparo do corpo ?" fica parada, pontilhada. | Impacto grave no quadro 0 |
| **2 · O estudo** | 0:10–0:24 | "Num estudo publicado em 2024… 325 corredores iniciantes durante 24 semanas. Todos seguiram o mesmo programa de corrida. A diferença estava no que faziam antes de correr." | Tag RUN RCT · BR J SPORTS MED · 2024 decodifica. "325" pousa (pop). A matriz de 325 pontos acende em blocos, uma linha por batida, e se divide em três grupos; quadril e core ganha o oliva. A pista atravessa os três grupos (drawPath) e a faixa fecha em "antes". | Clique em cada grupo |
| **3 · Resultados** | 0:24–0:36 | "O grupo que fortaleceu quadril e core apresentou resultados importantes na redução de lesões por sobrecarga." | Gráfico de floresta: a linha 1,0 = controle se desenha, o intervalo 0,45–0,97 abre e o quadrado 0,66 pousa. Depois as barras −39% e −52% crescem contra o contorno do controle, uma a cada 4 s. A nota de IC e limite fica ≥ 2 s na tela. | Pop em cada número |
| **4 · Metáfora** | 0:36–0:46 | "Imagine seu corpo como um carro. Não adianta cuidar apenas dos pneus e esquecer a direção e a suspensão." | Virada de energia: menos texto e mais traço. O carro se desenha em linha, as chamadas PNEUS, SUSPENSÃO e DIREÇÃO acendem nas batidas e as correspondências descem: pé e tornozelo, quadril, core. | Risco do traço |
| **5 · Anatomia e cadeia** | 0:46–0:56 | "Seu corpo funciona como um sistema integrado." | Pelve e membros inferiores em traço técnico (vista anterior). O glúteo médio recebe hachura oliva (estabilizador) e a faixa lombopélvica marca o core. Um pulso percorre a cadeia pontilhada solo → tornozelo → joelho → quadril → tronco, uma articulação por batida. | Thump por articulação |
| **6 · Método e fecho** | 0:56–1:08 | "É por isso que, na minha metodologia, correr é apenas uma parte da preparação. Força, estabilidade e controle do movimento. Não quero apenas que você corra mais rápido. Quero que você consiga continuar correndo. Performance não se improvisa. Se constrói." | 0:56: CORRIDA aparece como um bloco entre quatro. FORÇA, ESTABILIDADE e CONTROLE DO MOVIMENTO empilham na batida, um tijolo por item. 1:00: as duas frases sobre continuar correndo, em legenda grande. 1:04: corte para o corredor real (rima com a abertura) e **PERFORMANCE NÃO SE IMPROVISA. [SE CONSTRÓI.]**. Os últimos 0,8 s ficam parados. | Boom final, depois só a cama |

**Legendas dinâmicas:** a legenda fica na faixa y 1286–1420, acima do rodapé e fora dos 380 px da base. A palavra já falada aparece em branco, a próxima em cinza 34%, e a palavra-chave entra na faixa oliva. Quando a manchete já repete a fala (fecho), a legenda some para não duplicar o texto.

**Áudio:** trilha própria, grave e sutil (`_base/trilha.py`), mixada com a narração em -14 LUFS e true peak ≤ -1 dBTP pelo `render.py`. A narração precisa ser **gravada pelo Ramon**: não vou gerar voz por IA. A cerca de 115–125 palavras/min, os ~125 palavras do roteiro dão 62–68 s.

## 4. Mapa de emendas

`1 → 2` corte seco na batida 20 (10,0 s): a linha da quilometragem do card 1 vira a régua sob a matriz de pontos (match cut de linha). · `2 → 3` corte seco: a pista oliva se estende e vira o eixo do gráfico de floresta. · `3 → 4` corte seco na virada de energia. · `4 → 5` match cut: a mola da suspensão está na mesma posição da cabeça do fêmur. · `5 → 6` a cadeia pontilhada sobe e vira a coluna de blocos. · `6 → 1` o fecho repete a foto e a película da abertura, como convite ao replay.

## 5. Tokens e proibições

Curvas: entrada `outCubic` (0,30–0,50 s); pop `outBack 1.6` só em números; deslocamento `inOutCubic`; drift `inOutSine`. O movimento começa 2 quadros antes da batida. No máximo ⅓ dos elementos se movem por quadro. Proibido: neon, glow, degradê de tela cheia, texto gradiente, partículas, glitch/RGB, emoji, numeração de slide, @, `translate3d`, `will-change`, `Math.random`, `setTimeout`/`rAF`.

## 6. Risco principal e plano B

**"Anatomia 3D do quadril":** o repositório não tem modelo 3D anatômico licenciado, e eu não uso imagem sem autorização. O card 5 usa **line-art técnica própria** (SVG, hachura para dar volume). É esquemática, não um atlas.
Plano B, se você quiser volume real: um modelo aberto, como BodyParts3D ou Z-Anatomy (Creative Commons BY-SA, exige crédito; conferir a licença exata antes), renderizado em traço branco sobre preto. Isso precisa da sua autorização e de rede liberada para baixar.

## 7. Arquivos

- `cards/cards.html`: os 6 cards (`?card=1` … `?card=6`).
- `cards/captura-cards.js`: gera `card-01.png` … `card-06.png` e a prancha.
- `cards/prancha.png`: os 6 cards lado a lado.
- `midia/abertura.jpg`, `midia/fecho.jpg`: quadros tratados de `ep01-prova-01/corrida.mp4`.
