# Story — Última trilha do ano · Litoral Sul · Picorelli Adventure (9:16, 24 s, 120 BPM)

Sem caixinha de pergunta: CTA para comentar/responder "TRILHA". Sem rastejo, sem obstáculos, sem a palavra "barro".
Paleta: oliva #202D11 · oliva da logo #76823F · preto #0B0D0A · off-white #E8E9DF.
Áreas livres: topo 250 px e base 340 px. Barra oliva de "progresso da rota" logo abaixo da UI do topo.

## Sequência (ajustada à fala real do Chamada 2.mov)
| Tempo | Imagem | Texto na tela | Legenda (fala dela) |
|---|---|---|---|
| 0,0–6,5 | ela falando (0,25–6,75 s do original) | DOMINGO TEM… | UMA TRILHA TOTALMENTE [ORGANIZADA] · [BALIZADA], COM VÁRIOS [GUIAS] · [EQUIPE DE ENFERMAGEM] |
| 6,5–10,5 | ela falando (6,85–10,85 s) | [LITORAL SUL] + A ÚLTIMA TRILHA DO ANO | TOTALMENTE [SEGURA] · QUALQUER PESSOA [PODE FAZER] |
| 10,5–12,5 | atleta na mata | LITORAL [SUL] | — |
| 12,5–14,5 | turma comemorando no gramado | GUIAS, SEGURANÇA [E TURMA REUNIDA.] | — |
| 14,5–17,0 | fundo preto + logo sem fundo | ÚLTIMA TRILHA DO ANO · LITORAL SUL | — |
| 17,0–18,5 | ela: "o que vocês estão esperando?" (11,0–12,5 s) | QUER IR [NO LITORAL SUL?] | O QUE VOCÊS ESTÃO [ESPERANDO?] |
| 18,5–19,5 | turma comemorando | QUER IR [NO LITORAL SUL?] | — |
| 19,5–24,0 | foto do grupo + logo pequena | COMENTA ["TRILHA"] AQUI EMBAIXO + balão digitando TRILHA + seta | — |
| 22,5–24,0 | (tudo parado) | | |

Ajustes em relação ao roteiro pedido:
- A fala dela dura mais que os 5,5 s previstos; as cenas seguiram o tempo real das frases para não cortar palavras.
- O vídeo original já tem legenda queimada e música por baixo. A legenda queimada fica coberta pela faixa preta da
  nossa legenda; a música original foi removida (voz isolada) para não brigar com a batida de 120 BPM.
- Trechos "todo mês!" e "aguardem as próximas divulgações" ficaram de fora (contradizem "última do ano").

## Textos exatos
- DOMINGO TEM…
- A ÚLTIMA TRILHA DO ANO
- LITORAL SUL
- GUIAS, SEGURANÇA E TURMA REUNIDA.
- QUER IR NO LITORAL SUL? COMENTA "TRILHA" AQUI EMBAIXO.

## Áudio
- Voz original dela (isolada da música do vídeo) em 0–10,5 s e 17–18,5 s, sincronizada com a boca.
- Base 120 BPM por baixo, abaixada ~13 dB enquanto ela fala; impactos secos em 6,5 · 10,5 · 12,5 · 14,5 · 17 · 18,5 · 19,5 s.
- -14 LUFS, true peak ≤ -1 dBTP, AAC LC 48 kHz.
- `-so-impactos`: voz + impactos, para colocar música do Instagram (115–125 BPM) bem baixa por baixo.

## Prompt pronto
> Story vertical 9:16, 1080x1920, 24 s, 120 BPM, motion graphics editorial com estética tática de aventura. Paleta: preto fosco #0B0D0A, verde oliva #202D11 e #76823F, off-white #E8E9DF; sem neon. Abra com a fala real da mulher do vídeo da Picorelli Adventure (trilha organizada, balizada, vários guias, equipe de enfermagem, segura e para qualquer pessoa), com legenda dinâmica em caixa alta numa faixa preta inferior e palavras-chave em faixa oliva; título "DOMINGO TEM…" sobre o peito, fora do rosto. Depois, cortes na batida com transições em chicote e motion blur direcional: "A ÚLTIMA TRILHA DO ANO" com etiqueta "LITORAL SUL"; atleta na mata com "LITORAL SUL"; turma comemorando com "GUIAS, SEGURANÇA E TURMA REUNIDA."; logo Picorelli Adventure sem fundo revelada por traçados de rota, escala suave e luz de recorte; a fala "o que vocês estão esperando?" com "QUER IR NO LITORAL SUL?"; fechamento com "COMENTA "TRILHA" AQUI EMBAIXO", balão digitando TRILHA e seta pulsando para baixo. Sem cenas de rastejo ou obstáculos e sem a palavra "barro". Livre 250 px no topo e 340 px na base. Últimos 1,5 s parados.

## Render
```
python3 motion-reels/prova-dos-guerreiros/_base/render.py motion-reels/stories/02-ultima-trilha-litoral-sul --final
python3 motion-reels/stories/02-ultima-trilha-litoral-sul/mix.py
```
(a voz isolada `midia/fala-voz.wav` foi gerada com Demucs a partir dos 13 s iniciais do Chamada 2.mov)
