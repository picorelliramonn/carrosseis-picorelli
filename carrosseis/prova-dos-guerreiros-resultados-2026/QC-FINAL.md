# QC final: Carrossel Vivo, Prova dos Guerreiros 2026 (pré-definitivo)

Status: **pré-definitivo**. A versão definitiva espera dois OKs do Ramon:
1. homologação do desempate geral (Picorelli Team Noite × Ninguém é de Ferro, 300 pontos);
2. autorização da fotografia da capa (`AUTORIZADO POR RAMON AAAA-MM-DD`).

## Fonte dos dados
`dados/resultados-validados.json`, cópia literal da auditoria (branch `auditoria-prova-guerreiros-2026-12-19`, pasta `dados/prova-guerreiros-2026/`). Nenhum número está digitado nos slides.
- `node qc.js` lê o DOM renderizado e compara cada célula com o JSON auditado.
  - Resultado: **299 valores conferidos, 0 falhas**.
  - Por slide: capa 2, P1 44, P2 66, P3 44, P4 66, Ranking 77.
- Conferência cruzada com a reapuração do placar bruto: 0 divergências.
- Empate da P3 preservado: X4 Performance e Quarteto Fantástico, 07:42, ambos 1º com 100 pontos. A próxima colocação é o 3º.
- Empate geral em 300 pontos: mantido com tag EMPATE e nota "critério proposto aguarda homologação". Nenhum desempate foi inventado.

## Vídeo (render.js oficial, sem alteração)
| Slide | Codec | Resolução | FPS | Quadros | Duração | Loop | Áudio |
|---|---|---|---|---|---|---|---|
| 01 a 06 | H.264 High yuv420p | 1080×1350 | 30 | 180 | 6,000 s | últimos 0,8 s idênticos ao quadro 0 | -14,2 LUFS, true peak -1,0 dBFS |

Os 6 arquivos decodificam sem erro (`ffmpeg -f null`). Cada PNG estático é o quadro 0, que é o estado final legível.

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
- [ ] Desempate geral homologado pela organização.
- [ ] Autorização da foto da capa. Até lá, a foto, o preview-01, o painel e os MP4 ficam fora do repositório público.
- [ ] Destino da foto do 2º colocado (Quarteto Fantástico) e dos vídeos IMG_0332, IMG_0227 e IMG_0242: recebidos e ainda não usados na arte.
