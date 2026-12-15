# Quadril e core para corredores iniciantes | Reel documental científico (ep01, vídeo de referência da série)

**Status:** os seis cards estáticos aguardam aprovação. Os atos 4 e 5 já são cenas 3D determinísticas (`3d/cena.html`). Nada foi animado em sequência nem renderizado em MP4. A narração (`NARRACAO.md`) aguarda a gravação do Ramon.
**Formato:** 1080×1920 (9:16), 30 fps, 120 BPM (0,5 s por tempo), cerca de 70 s, sem apresentador.
**Paleta deste episódio (definida pelo Ramon):** preto fosco `#0B0D0A`, off-white `#E8E9DF`, secundário `#A5AA9D`, verde militar `#202D11`, oliva `#76823F` (faixa com hastes e zonas 3D). Manchetes em **Anton**.
**Rodapé:** "PICORELLI ASSESSORIA ESPORTIVA" sobre linha fina. Sem RTX SPORTS.

> A paleta acima substitui, só neste episódio, a do `CLAUDE.md` do repositório (`#0B0B0C` / `#F5F5F5` / `#4F5E34` / `#73874D`). Se ela virar o padrão da série, o `CLAUDE.md` e a skill `reel-motion` precisam ser atualizados numa alteração própria.

## 1. Skills e recursos

**Sincronização (15/12/2026):** `git pull` sem novidades em `carrosseis-picorelli`. Não existe skill de 3D em nenhuma branch deste repositório. No Digital Studio entrou a `motion-effects-pro` (HyperFrames + GSAP; tokens de curva, caixa segura e lista de proibidos, coerentes com a `motion-effects` daqui). O recurso 3D de verdade é a biblioteca biomecânica do Studio (`03-biblioteca-biomecanica/3d/`, cenas 3D-01 a 3D-05), de onde vieram o modelo e o método de pose da cadeia.

| Recurso | Papel neste reel |
|---|---|
| Skill `reel-motion` | Fluxo brief → cards → construção → QA. Motor **A, editorial**: a palavra entra quando é dita, um movimento herói por cena, corte seco na batida. |
| Skill `motion-effects` | Presets `clipReveal`, `drawPath`, `telemetryDecode` (só tags), `zoomPunch` (só no fundo com foto); curvas, durações e áreas seguras. |
| Skill `media-director` | Mídia real: quase P&B, película 0,74–0,76, zoom contínuo. |
| `motion-effects-pro` (Studio) | Referência de tokens e proibições. O motor HyperFrames/GSAP **não** entra aqui: o repositório usa `window.seek(t)`. |
| `3d/` | Cenas WebGL (Three.js r180) com o atlas anatômico **Écorché**: volume, profundidade e luz reais. `window.seek(t)` puro, sem relógio. |
| `motion-reels/prova-dos-guerreiros/_base/` | `engine.js`, `efeitos.js`, `captura.js`, `render.py` por referência, sem edição. |
| `fonts/` | Anton (manchetes, OFL 1.1), Inter Display e Inter. |

### Modelo 3D e crédito obrigatório

`3d/model/ecorche.meshopt.glb` é licenciado em **CC BY-SA 4.0** (texto em `3d/model/LICENSES/`, detalhes em `3d/model/ATTRIBUTION.md`). Crédito que deve ir **na legenda do post** e fica no repositório:

> Anatomia 3D: Écorché (github.com/Charleeh/ecorche), CC BY-SA 4.0. Baseado em BodyParts3D, © The Database Center for Life Science, CC BY 4.0, e Z-Anatomy, de Gauthier Kervyn, CC BY-SA 4.0.

As poses do ato 5 são **ilustrativas** (cinemática direta a partir da cena 3D-05 do Studio), não dados medidos.

## 2. Verificação da referência

Leppänen M, et al. *Hip and core exercise programme prevents running-related overuse injuries in adult novice recreational runners: a three-arm randomised controlled trial (Run RCT).* Br J Sports Med, 2024. doi:10.1136/bjsports-2023-107926

**Limite da verificação:** a rede desta sessão bloqueia bjsm.bmj.com, doi.org e os repositórios abertos (JYX e Tampere). Conferi os números em resumos secundários concordantes (Physiotutors, The Physiotherapy Lab, RunSafe, blog do BJSM e protocolo ISRCTN), não no PDF. Antes de publicar, confira as linhas abaixo no abstract.

| Dado no roteiro/tela | Encontrado | Situação |
|---|---|---|
| 325 corredores iniciantes adultos | 325 (245 mulheres, 80 homens) | ✓ |
| 24 semanas | Acompanhamento semanal por questionário durante 24 semanas | ✓ |
| Três grupos | Quadril e core (n=108), pé e tornozelo (n=111), controle (n=106) | ✓ |
| Controle = alongamento estático | Alongamento estático "placebo" | ✓ |
| Mesmo programa de corrida | Todos os grupos tinham o mesmo programa de corrida | ✓ |
| "Antes de correr" | Exercícios antes da corrida, 2× por semana, 20–30 min, com fisioterapeuta | ✓ |
| HR 0,66 | Lesões de membros inferiores, quadril e core × controle: **HR 0,66 (IC 95% 0,45–0,97)** | ✓ |
| −39% | Prevalência semanal de lesões por sobrecarga: **PRR 0,61 (IC 95% 0,39–0,96)** | ✓ |
| −52% | Prevalência de lesões substanciais por sobrecarga: **PRR 0,48 (IC 95% 0,27–0,90)** | ✓ |
| (fora do roteiro) | Lesões agudas: sem diferença. Pé e tornozelo: não reduziu lesões por sobrecarga em relação ao controle. | Fica fora da fala, mas limita o que se pode afirmar. |

Regras de precisão aplicadas na `NARRACAO.md`: "Num estudo publicado em 2024"; resultado sempre "em relação ao alongamento estático"; foco em **lesões por sobrecarga**; nenhuma promessa de prevenção; a metáfora dos pneus é didática e não diz que pé e tornozelo "não funciona".

## 3. Storyboard (cerca de 70 s; tempos finais sairão da narração gravada)

Cortes na batida (múltiplos de 0,5 s). Virada de energia aos 35 s (50%), quando os dados dão lugar ao corpo 3D. O mapa detalhado, evento a evento, está em **`batidas.json`**.

| Ato | Tempo | Narração (resumo) | Tela (movimento herói) | Fonte |
|---|---|---|---|---|
| **1 Gancho** | 0:00–0:08 | "Você começou a correr… você preparou o seu corpo pra aguentar isso?" | Quadro 0: corredor real (P&B, película) e manchete. Tags decodificam, a linha da quilometragem sobe. Corte para **SEU CORPO ESTÁ [PREPARADO?]**. | card 1 |
| **2 O estudo** | 0:08–0:21 | "Num estudo publicado em 2024… 325 corredores iniciantes… antes de correr." | "325" pousa; a matriz acende uma linha por batida e se divide em 3 grupos; a faixa fecha em "antes". | card 2 |
| **3 O resultado** | 0:21–0:35 | "Quem fortaleceu quadril e core teve menos lesões por sobrecarga do que quem fazia só alongamento estático." | Floresta HR 0,66; barras −39% e −52% contra o controle; nota de IC e limite ≥ 2 s. | card 3 |
| **4 O carro (3D)** | 0:35–0:47 | "Pensa no seu corpo como um carro. Pé e tornozelo são os pneus. O quadril é a suspensão. O core é a direção." | Corpo inteiro em 3D; a câmera orbita devagar. Cada zona acende em oliva **na palavra**: PNEUS (pé e tornozelo), SUSPENSÃO (quadril), DIREÇÃO (core e tronco). | `3d/cena.html?ato=4` |
| **5 A cadeia (3D)** | 0:47–0:56 | "Seu corpo funciona como um sistema integrado. A força sobe do pé…" | Passada em apoio médio, vista lateral. Glúteo médio e core em oliva; o pulso sobe pé → tornozelo → joelho → quadril → core, uma articulação por batida. | `3d/cena.html?ato=5` |
| **6 Método e fecho** | 0:56–1:10 | "…correr é só uma parte… Performance não se improvisa. Se constrói." | Blocos FORÇA, ESTABILIDADE, CONTROLE empilham na batida; corte para o corredor real e **PERFORMANCE NÃO SE IMPROVISA. [SE CONSTRÓI.]**; últimos 0,8 s parados. | card 6 |

**Legendas dinâmicas:** faixa y 1286–1420 (nas cenas 3D, y 1330), acima do rodapé e fora dos 380 px da base. Palavra falada em branco, próxima em cinza, palavra-chave na faixa oliva. As legendas dos cards ainda trazem o texto antigo e serão trocadas pela transcrição da gravação.

**Áudio:** narração **gravada pelo Ramon** (sem voz sintética), trilha própria grave e sutil, mix em -14 LUFS e true peak ≤ -1 dBTP, mesmo tratamento de voz do Reel 12.

## 4. Mapa de emendas

`1 → 2` corte seco: a linha da quilometragem vira a régua sob a matriz de pontos. | `2 → 3` a pista oliva vira o eixo do gráfico de floresta. | `3 → 4` corte seco na virada de energia, do gráfico para o corpo 3D. | `4 → 5` match cut: o quadril do ato 4 cai no mesmo ponto da tela do ato 5, e a câmera continua a mesma luz. | `5 → 6` o pulso chega ao core e a coluna vira a pilha de blocos. | `6 → 1` o fecho repete a foto e a película da abertura, como convite ao replay.

## 5. Mídia real nova (vídeo do aquecimento, 15/12/2026)

O MOV enviado (34 s, 1080×1920) mostra o grupo aquecendo na orla (elevação de joelhos, avanço, mobilidade em dupla), depois correndo e a bandeira PICORELLI ASSESSORIA ESPORTIVA. Proposta:

- **Ato 2**, em "antes de correr": 2–3 s do aquecimento no fundo, com película 0,76, atrás da matriz.
- **Ato 6**, no fecho: o grupo correndo e a bandeira, no lugar de `midia/fecho.jpg`.

Há vários adultos identificáveis e nenhuma criança vista. O arquivo **fica fora do git** (repositório público); entra só no render local. Confirme que os alunos que aparecem autorizam o uso.

## 6. Tokens e proibições

Curvas: entrada `outCubic` (0,30–0,50 s); pop `outBack 1.6` só em números; deslocamento `inOutCubic`; câmera e drift `inOutSine`. Movimento começa 2 quadros antes da batida; no máximo ⅓ dos elementos se movem por quadro. Proibido: neon, glow, degradê de tela cheia, texto gradiente, partículas, glitch/RGB, emoji, numeração de slide, @, ponto mediano, `translate3d`, `will-change`, `Math.random`, `setTimeout`/`rAF`.

## 7. Checagens feitas

- `node 3d/captura-3d.cjs <4|5> checar`: mesmo t visitado depois de outros dá os mesmos pixels (determinístico), e todo texto fica em x 72–960, y 250–1540. **OK nos dois atos.**
- Cards 1–6 regenerados na paleta nova; prancha conferida a olho.
- Não verificado: render em sequência (MP4), áudio, legendas reais.

## 8. Arquivos

- `NARRACAO.md`: roteiro de narração por ato para o Ramon gravar.
- `batidas.json`: mapa de cortes e eventos na batida (provisório até a gravação).
- `cards/cards.html` (`?card=1|2|3|6`), `cards/captura-cards.js` (gera `card-01..06.png` e `prancha.png`; os cards 4 e 5 saem do 3D).
- `3d/cena.html` (`?ato=4|5`), `3d/captura-3d.cjs` (`png`, `stream`, `checar`), `3d/package.json` (`npm install` instala o Three.js r180), `3d/model/` (modelo e licença).
- `midia/abertura.jpg`, `midia/fecho.jpg`: quadros tratados de `ep01-prova-01/corrida.mp4`.
