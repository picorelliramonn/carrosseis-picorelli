# Relatório de QC: Prova dos Guerreiros 2026 / Resultados oficiais

Data: 2026-12-19. Gerado por `node qc.js` (detalhe em `qc/relatorio-qc.json`).

## 1. Números renderizados x dados

- **297 valores** lidos do texto renderizado (DOM após `seek`) e conferidos um a um com uma reapuração independente das fórmulas oficiais do Notion: **0 divergências**.
- Comparação com o **JSON auditado pelo Muse: PENDENTE: dados/muse-auditado.json não fornecido**. O relatório e o JSON do Muse não estão em `picorelli-digital-studio` nem em `carrosseis-picorelli` (main e branches) nem no Notion. Assim que `dados/muse-auditado.json` for adicionado, o `qc.js` compara automaticamente e falha se houver qualquer diferença.
- Nomes das equipes: ok (texto idêntico ao placar; a caixa alta é só estilo CSS e o prefixo numérico de inscrição foi omitido).

| Slide | Linhas | Valores conferidos | Fonte mínima | Erros |
|---|---|---|---|---|
| slide-01 | 0 | 0 | 15 px | 0 |
| slide-02 | 11 | 44 | 15 px | 0 |
| slide-03 | 11 | 66 | 15 px | 0 |
| slide-04 | 11 | 44 | 15 px | 0 |
| slide-05 | 11 | 66 | 15 px | 0 |
| slide-06 | 11 | 77 | 15 px | 0 |

## 2. Regras aplicadas (fórmulas lidas do Notion)

- Pontos por colocação: 100, 95, 90, 85, 80, 70, 60, 50, 40, 30, 20 (máx. 400).
- Empate exato divide colocação e pontos; a próxima colocação é saltada.
- Caminho dos Gigantes: tempo ajustado = tempo bruto + 10 s por contato indevido.
- Rei do Endurance: tempo ajustado = tempo de corrida − 1 s por burpee válido (mínimo 0).
- Geral: total de pontos; desempate pelo menor tempo ajustado no Rei do Endurance, depois pelo menor tempo do Cerco da Penha.

## 3. Pontos de atenção para o Ramon

- **Empate oficial (Ascensão):** X4 Performance e Quarteto fantástico, 07:42, ambos 1º com 100 pontos; Apex é 3º.
- **Empate em pontos no geral:** Picorelli team noite e Ninguém é de ferro, 300 pontos. Pela fórmula oficial, Picorelli team noite fica em 5º (08:44 contra 10:07 no Rei do Endurance).
- **Tempos redondos no Caminho dos Gigantes:** Alpha 40:00 bruto (5 contatos) e Kbdlo 20:00. Parecem tempo-limite; confirmar com a arbitragem se devem aparecer assim.
- **Foto da capa:** a imagem enviada tem uma montagem artificial (troféu gigante no céu). Usei só a parte real (equipe com o troféu e as medalhas). A foto **não está registrada no Media Lab** (`catalogo.json`); registrar com `AUTORIZADO POR RAMON 2026-12-19` antes de publicar. Não identifiquei a equipe na arte.

## 4. Identidade e área segura

- Paleta Oliva Fosco, Anton + Inter Display + Inter. Margens de 72 px respeitadas em todos os textos e no lockup; cantos superior e inferior direitos livres.
- Sem ponto mediano, sem @, sem numeração de slide, sem imagem gerada por IA. Rodapé "PICORELLI ASSESSORIA ESPORTIVA" sobre linha fina.
- Selo **MEDIDO** em todos os slides com números.
