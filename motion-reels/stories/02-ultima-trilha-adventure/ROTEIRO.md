# Story — Última trilha do ano · Picorelli Adventure (9:16, 24 s, 120 BPM)

Sem caixinha de pergunta: CTA para comentar/responder "TRILHA".
Paleta: oliva #202D11 · oliva da logo #76823F · preto #0B0D0A · off-white #E8E9DF.
Áreas livres: topo 250 px (nome do perfil) e base 340 px (responder/enviar). Barra oliva de "progresso da rota" fixa logo abaixo da UI do topo.

## 1. Sequência segundo a segundo (batida = 0,5 s)
| Tempo | Imagem | Texto na tela | Motion |
|---|---|---|---|
| 0,0–2,5 | atleta subindo a rampa de madeira (câmera lenta suave) | PICORELLI ADVENTURE (etiqueta) → **DOMINGO / TEM…** | etiqueta entra em chicote lateral com motion blur; linhas sobem por máscara com blur vertical; "…" pisca na batida |
| 2,5–6,0 | fundo preto fosco | logo **Picorelli Adventure** (sem fundo) + ÚLTIMA TRILHA DO ANO | 3 traçados de trilha se desenham; logo revelada por varredura + escala 1,08→1 com peso; luz de recorte atravessa a logo |
| 6,0–9,5 | rastejando sob troncos no barro | **A ÚLTIMA / TRILHA / DO ANO** | transição em chicote (deslize + blur direcional); "TRILHA" em faixa oliva entra de lado |
| 9,5–11,5 | foto do atleta na mata (zoom lento) | **BARRO, / SUPERAÇÃO** | impacto seco no corte e em "SUPERAÇÃO" |
| 11,5–14,0 | turma caminhando com guias/staff | **E A TURMA REUNIDA / PARA FECHAR / O CICLO.** | cascata por batida; "O CICLO." em faixa oliva |
| 14,0–17,0 | turma comemorando (câmera lenta) | **QUER / IR?** | "IR?" quica com squash & stretch sutil |
| 17,0–24,0 | foto do grupo sob a tenda (zoom lento) | logo pequena + **COMENTA / "TRILHA" / AQUI EMBAIXO** | balão de comentário entra e "TRILHA" é digitado letra a letra; seta para baixo pulsa na batida (20–22,5 s) |
| 22,5–24,0 | — | (tudo parado) | repouso para o loop |

Elemento contínuo: rota pontilhada oliva fluindo acima da área de resposta, com um ponto off-white percorrendo a rota a cada 2 compassos.

## 2. Textos exatos
- DOMINGO TEM…
- A ÚLTIMA TRILHA DO ANO
- BARRO, SUPERAÇÃO E A TURMA REUNIDA PARA FECHAR O CICLO.
- QUER IR? COMENTA "TRILHA" AQUI EMBAIXO.

## Áudio
- 120 BPM, batida seca e grave (bumbo + clap + chimbal em colcheias), impacto seco em cada corte (2,5 · 6 · 9,5 · 11,5 · 14 · 17 s) e em "SUPERAÇÃO" (10,5 s).
- Mixado em -14 LUFS, true peak ≤ -1 dBTP, AAC LC 48 kHz (iOS).
- Versão `-so-impactos` para usar com música do Instagram: escolha algo de 115–125 BPM, energia alta, estilo trap/percussivo ou rock instrumental.

## 3. Prompt pronto (para gerar/animar em outra ferramenta)
> Story vertical 9:16, 1080x1920, 24 s, 120 BPM, motion graphics editorial com estética tática de aventura. Paleta: preto fosco #0B0D0A, verde oliva militar #202D11 e #76823F, off-white #E8E9DF; sem neon, sem degradê chamativo. Use os vídeos e fotos reais da Picorelli Adventure (rampa de madeira, rastejo no barro, turma caminhando com staff, grupo comemorando) com película escura uniforme e leve tom oliva, cortes secos na batida e transições em chicote com motion blur direcional. Tipografia condensada e pesada (estilo Anton), caixa alta, entradas cinéticas por máscara de baixo para cima com blur vertical; palavras-chave em faixa retangular oliva. Sequência: 0–2,5 s "DOMINGO TEM…"; 2,5–6 s logo Picorelli Adventure sem fundo, revelada por traçados de trilha que se desenham, escala suave e luz de recorte, com "ÚLTIMA TRILHA DO ANO"; 6–9,5 s "A ÚLTIMA TRILHA DO ANO"; 9,5–14 s "BARRO, SUPERAÇÃO E A TURMA REUNIDA PARA FECHAR O CICLO."; 14–17 s "QUER IR?"; 17–24 s "COMENTA "TRILHA" AQUI EMBAIXO" com um balão de comentário digitando TRILHA e seta pulsando para baixo. Rota pontilhada oliva fluindo no terço inferior. Deixe livres 250 px no topo e 340 px na base para a interface do Instagram. Últimos 1,5 s sem movimento para o loop.

## Arquivos
- `story-ultima-trilha-adventure.mp4` (com trilha) · `story-ultima-trilha-adventure-so-impactos.mp4`
- Render: `python3 motion-reels/prova-dos-guerreiros/_base/render.py motion-reels/stories/02-ultima-trilha-adventure --final`
