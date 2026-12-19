# QC final: Carrossel Vivo, Prova dos Guerreiros 2026 (versão definitiva)

Status: **versão final aprovada pelo Ramon em 2026-12-19, 7 slides, pronta para publicação**. A publicação é manual, feita pelo Ramon. Esta é a produção de referência de Carrossel Vivo de resultados (ver `REFERENCIA-CARROSSEL-VIVO-RESULTADOS.md`).

Desempate geral **homologado pelo Ramon em 2026-12-19**: melhor colocação na Prova 4.
- 5º Picorelli Team Noite, 300 pontos (5º na Prova 4).
- 6º Ninguém é de Ferro, 300 pontos (6º na Prova 4).

A homologação está registrada em `dados/homologacao-desempate.json`, à parte; o JSON auditado não foi editado. O `qc.js` confere que a homologação bate com a ordem auditada. O empate oficial da Prova 3 continua (X4 Performance e Quarteto Fantástico, 1º com 100 pontos).

Mídia: **AUTORIZADO POR RAMON 2026-12-19**, cobrindo:
- as fotos do 1º (X4 Performance), do 2º (Quarteto Fantástico) e do 3º (Apex);
- os vídeos IMG_0227, IMG_0242 e IMG_0332, usados no slide 07;
- o lockup tfsports / Porto Saúde / Track&Field Experience.

Mesmo autorizadas, as mídias continuam fora do repositório público, porque um commit público não tem volta. Elas vão no ZIP.

## Fonte dos dados
`dados/resultados-validados.json`, cópia literal da auditoria (branch `auditoria-prova-guerreiros-2026-12-19`, pasta `dados/prova-guerreiros-2026/`). Nenhum número está digitado nos slides.
- `node qc.js` lê o DOM renderizado e compara cada célula com o JSON auditado.
  - Resultado: **310 valores conferidos, 0 falhas**.
  - Por slide: capa 2, P1 44, P2 68 (66 da tabela + 2 motivos de penalidade da nota), P3 44, P4 66, Ranking 77, Pódio 9.
- Conferência cruzada com a reapuração do placar bruto: 0 divergências.
- Empate da P3 preservado: X4 Performance e Quarteto Fantástico, 07:42, ambos 1º com 100 pontos. A próxima colocação é o 3º.
- Empate geral em 300 pontos: tag DESEMPATE nas duas linhas e nota com o critério homologado e a colocação de cada equipe na Prova 4.

## Vídeo (render.js oficial, sem alteração)
| Slide | Codec | Resolução | FPS | Quadros | Duração | Loop | Áudio |
|---|---|---|---|---|---|---|---|
| 01 a 07 | H.264 High yuv420p | 1080×1350 | 30 | 180 | 6,000 s | últimos 0,8 s idênticos ao quadro 0 | -14,2 LUFS, true peak -1,0 dBFS |

Os 7 arquivos decodificam sem erro (`ffmpeg -f null`). Cada PNG estático é o quadro 0, que é o estado final legível.

## Motion FX usados (só homologados, chamados por referência, sem edição)
Presets do motor oficial (`motion-reels/prova-dos-guerreiros/_base/efeitos.js`): `zoomPunch` e `drawPath`.

Kit Picorelli Motion FX v1.2:
- sha256 `d5a22087…642c82`, igual ao `registro-efeitos.json`.
- Vem do Studio por `tools/vendor-fx.sh`, que confere o hash. O kit fica fora do git porque este repositório é público.

| Slide | Assinatura de movimento | Efeitos (motivo narrativo) |
|---|---|---|
| Capa | zoom lento da foto, batida na faixa, punch no 390 | `zoomPunch` no total da campeã |
| P1 Cerco da Penha | duas barras fecham o cerco em cada linha, de baixo para cima | PMFX-41 Pulso concêntrico na posição do 1º (vencedor da prova), 4,1 a 5,1 s |
| P2 Caminho dos Gigantes | rastro acende e se apaga linha a linha, como passos no caminho | PMFX-46 Alvo de precisão nas penalidades reais (Ninguém é de Ferro +05:00, Alpha +00:50) |
| P3 Ascensão dos Guerreiros | cada linha sobe um degrau | `drawPath` redesenha a moldura única das duas equipes empatadas na mesma batida |
| P4 Rei do Endurance | a coluna de burpees bate como repetições a cada batida (1,0 a 3,0 s); barra corre a linha | sem PMFX, só presets |
| Pódio geral (07, slide extra) | trechos reais cortados nas batidas: esforço (0,5 s), exaustão (1,5 s), equipe (2,5 s); em 3,5 s volta à campeã e o pódio sobe 3º, 2º e 1º | `zoomPunch` na foto e nas posições; quadros dos vídeos pré-extraídos a 30 fps e desenhados em canvas (determinístico) |
| Ranking geral | colunas P1, P2, P3, P4 e Total acendem uma por batida | PMFX-49 Selo de conquista na campeã geral (conquista real), 4,0 a 5,1 s |

Regras do registro atendidas:
- no máximo 1 PMFX por elemento e por cena;
- nenhum slam (PMFX-01), flash (PMFX-12) ou transição PMFX;
- nenhum efeito de dados (PMFX-21 a 30, 43, 47), então não há selo ILUSTRATIVO;
- durações dentro do mínimo e do máximo do registro (41: 1,0 s; 46: 0,9 s; 49: 1,1 s).

Pódio de cada prova: 3º, 2º e 1º batem em 3,5 / 4,0 / 4,5 s (no Ranking, 3,0 / 3,5 / 4,0 s). Empatados batem juntos. Todo movimento termina antes de 5,2 s.

## Layout e identidade
- Oliva Fosco `#0B0D0A #202D11 #76823F #E8E9DF`; Anton, Inter Display e Inter (OFL, locais).
- Margens de 72 px; nada nos cantos superior direito e inferior direito; fonte mínima de 15 px.
- Sem ponto mediano, sem @ e sem numeração de slide.
- Assinatura PICORELLI ASSESSORIA ESPORTIVA. Selo MEDIDO nos resultados.
- Nenhuma imagem gerada por IA. A parte com o troféu composto da foto enviada foi cortada.

## Pendências para a versão definitiva
- [x] Desempate geral homologado (Ramon, 2026-12-19): melhor colocação na Prova 4.
- [x] Autorização da foto da capa e das fotos do pódio (Ramon, 2026-12-19).
- [x] Destino das fotos do 2º e do 3º lugar e dos vídeos: slide 07, Pódio geral.
- [x] Slide 07 aprovado pelo Ramon (2026-12-19), incluindo o texto.
- [ ] Aprovação final e publicação, que fica com o Ramon.

## Auditoria técnica final (render definitivo dos 7 slides)
| Slide | Vídeo | Áudio | Duração | faststart | Erros de decodificação | Loop no render.js | PSNR quadro 0 × 179 no MP4 | PSNR PNG × quadro 0 |
|---|---|---|---|---|---|---|---|---|
| 01 | H.264 High 1080×1350 yuv420p bt709 30 fps | AAC 48 kHz estéreo | 6,000 s | sim | 0 | idêntico | 44,7 dB | 39,9 dB |
| 02 | idem | idem | 6,000 s | sim | 0 | idêntico | 54,0 dB | 41,0 dB |
| 03 | idem | idem | 6,000 s | sim | 0 | idêntico | 47,0 dB | 40,4 dB |
| 04 | idem | idem | 6,000 s | sim | 0 | idêntico | 50,3 dB | 40,5 dB |
| 05 | idem | idem | 6,000 s | sim | 0 | idêntico | 51,5 dB | 40,9 dB |
| 06 | idem | idem | 6,000 s | sim | 0 | idêntico | 49,7 dB | 40,4 dB |
| 07 | idem | idem | 6,000 s | sim | 0 | idêntico | 46,9 dB | 39,3 dB |

Como ler a tabela:
- O render.js confirma que os últimos 0,8 s são idênticos ao quadro 0 já na captura. A pequena diferença de PSNR no MP4 vem só da compressão H.264 (quadro-chave × quadro P).
- O PNG é lossless e o MP4 é comprimido, por isso o PSNR entre os dois fica em torno de 40 dB. A imagem é a mesma.
- Áudio de todos os slides: -14,2 LUFS integrado, true peak -1,0 dBFS.

Outras verificações:
- Nenhuma API proibida nos slides: setTimeout, setInterval, requestAnimationFrame, Math.random, Date.now, translate3d, will-change, transition, keyframes.
- O motor oficial (`render.js`, `slides/`, `motion-reels/`) não tem diferença em relação à `main`.
- O kit Motion FX v1.2 bate com o sha256 do registro (`d5a22087…`).
- Auditoria visual dos 7 PNG: margens, cantos livres, sem ponto mediano e sem @, assinatura presente, selo MEDIDO nos resultados.
- A capa não tem o troféu gigante composto do arquivo original, cortado fora. O troféu que a equipe segura é real.
- Formato compatível com o feed do Instagram: carrossel 4:5 com vídeo H.264 e AAC, até 60 s por item.

## Correção pós-entrega: slide 03, Caminho dos Gigantes (19/12/2026, pedido do Ramon)
- **Antes:** a penalidade de +05:00 de Ninguém é de Ferro aparecia como "30 contatos indevidos do galão com o chão".
- **Depois:** +05:00 por conduta inadequada durante a prova. A Alpha segue com +00:50 por cinco contatos indevidos do galão com o chão.
- **Nota do slide:** "Penalidades: Ninguém é de Ferro: +05:00 por conduta inadequada durante a prova. / Alpha: +00:50 por cinco contatos indevidos do galão com o chão." A linha antiga sobre os 40:00 de tempo bruto da Alpha saiu, para seguir exatamente o texto pedido.
- **Sem alteração:** tempos, penalidades em segundos, tempos ajustados, pontos, colocações e classificação geral. O QC confirma isso, sem divergências.

Fonte corrigida com histórico:
- Branch `auditoria-prova-guerreiros-2026-12-19`, commit 41ae6f7.
- `resultados-validados.json` passa a ter `motivo_penalidade`, `penalidades_p2` e `historico_correcoes`. Ninguém é de Ferro fica com `contatos_galao_chao` 0.
- O `relatorio-conferencia.md` ganhou a seção Correções e a `tabelas-provas.md` foi ajustada. O valor anterior continua no git (commit f687458).
- A cópia em `dados/` deste carrossel é idêntica à corrigida.

O placar bruto do Notion lançou a penalidade como 30 "contatos" (= 300 s). Esse arquivo é um retrato histórico e não foi editado; o tempo em segundos confere.

`qc.js` passou a conferir a nota do slide 03:
- o motivo e o valor de cada penalidade precisam estar na tela;
- a justificativa antiga não pode aparecer.

Só o slide 03 foi renderizado de novo, em MP4 e PNG:
- 180 quadros, últimos 0,8 s idênticos ao quadro 0, -14,2 LUFS, decodificação sem erro;
- o alvo de precisão (PMFX-46) continua marcando as duas penalidades reais.

Os slides 01, 02 e 04 a 07 não foram tocados.
