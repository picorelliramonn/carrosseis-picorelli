# Relatório de QC: Prova dos Guerreiros 2026 / Resultados oficiais (Carrossel Vivo)

Data: 2026-12-19. Gerado por `node qc.js` (detalhe em `qc/relatorio-qc.json`).

## 1. Fonte e conferência dos números

- **Fonte única da arte:** `dados/resultados-validados.json`, cópia literal da auditoria (branch `auditoria-prova-guerreiros-2026-12-19`, `dados/prova-guerreiros-2026/`). `dados/converter.py` só formata; não recalcula.
- **299 valores** lidos do texto renderizado (DOM no quadro 0, que é o estado final do loop) e conferidos um a um com o JSON auditado, com nomes de equipe exatos: **0 divergências**.
- **Conferência cruzada:** ok: 0 divergências entre o JSON auditado e a reapuração do placar bruto. A reapuração usa as fórmulas da mesa (Notion) sobre o placar bruto e serve só como alerta.

| Slide | Linhas | Valores conferidos | Fonte mínima | Erros |
|---|---|---|---|---|
| slide-01 | 0 | 2 | 15 px | 0 |
| slide-02 | 11 | 44 | 15 px | 0 |
| slide-03 | 11 | 66 | 15 px | 0 |
| slide-04 | 11 | 44 | 15 px | 0 |
| slide-05 | 11 | 66 | 15 px | 0 |
| slide-06 | 11 | 77 | 15 px | 0 |

## 2. Vídeo (motor oficial `render.js`)

| Item | Resultado |
|---|---|
| Formato | 6 MP4, 1080 × 1350, 30 fps, H.264 High, yuv420p, 6,000 s cada |
| Loop | últimos 0,8 s idênticos ao quadro 0 nos 6 slides (checagem do render.js) |
| Decodificação | `ffmpeg -f null` sem erro nos 6 |
| Áudio | trilha grave do motor, −14,2 LUFS, pico −1,0 dBFS |

## 3. Pontos que dependem de decisão

- **Empate geral em 300 pontos** (Picorelli Team Noite e Ninguém é de Ferro): o JSON lista 5º e 6º, mas o critério (melhor colocação na Prova 4) está como *proposto, depende homologação organizador*. A arte mantém 5º e 6º do JSON, marca as duas linhas com EMPATE e diz que o critério aguarda homologação. Nada de desempate inventado.
- **Empate da Prova 3** preservado: X4 Performance e Quarteto Fantástico em 1º com 100 pontos, Apex em 3º. As duas linhas batem juntas na animação.
- **Alpha, Prova 2:** 40:00 de tempo bruto por extrapolar o tempo geral + 5 contatos (+00:50) = 40:50, como no JSON. Está na nota do slide.
- **Foto da capa:** a auditoria não localizou foto autorizada no Media Lab. A capa usa a foto dos campeões enviada no chat, só a parte real, sem a montagem do troféu no céu. Ela, o `slide-01.mp4` e as prévias com a foto ficam fora do GitHub (repositório público) até o registro `AUTORIZADO POR RAMON` no Media Lab.
- **"TEAM":** a assinatura é sempre PICORELLI ASSESSORIA ESPORTIVA; "Picorelli Team Noite" aparece só por ser o nome oficial de uma equipe.

## 4. Identidade e área segura

- Oliva Fosco (`#0B0D0A`, `#202D11`, `#76823F`, `#E8E9DF`); Anton, Inter Display e Inter.
- Margens de 72 px respeitadas; cantos direitos livres; sem ponto mediano, sem @, sem numeração de slide, sem IA. Selo MEDIDO nos slides com números.
- Pódio 1º a 3º destacado em todas as provas (faixa oliva lateral, fundo militar e batida da colocação).
