> **Referência aprovada (2026-12-19):** modelo de Carrossel Vivo para resultados esportivos. Catálogo de efeitos, tabelas, hierarquia e sincronização em `REFERENCIA-CARROSSEL-VIVO-RESULTADOS.md`.

# Prova dos Guerreiros 2026: resultados oficiais (carrossel)

Estrutura editável. Nenhum número é digitado nos slides: todos vêm de `dados/`.

```
dados/resultados-validados.json  FONTE OFICIAL: JSON auditado (branch auditoria-prova-guerreiros-2026-12-19)
dados/converter.py               só formata o JSON auditado em resultados.json + resultados.js (não recalcula)
dados/placar-notion-bruto.json   placar bruto da mesa, usado só na conferência cruzada do qc.js
slides/pdg.css, slides/pdg.js    estilo e montagem das tabelas (contrato window.seek / window.ready)
slides/slide-01..06.html         um arquivo por slide (textos e colunas editáveis no topo de cada um)
midia/                           foto da capa (recortada), lockup de realização e originais enviados
fonts/                           Anton, Inter Display e Inter (OFL)
captura.js                       captura determinística (Playwright)
qc.js                            QC: lê o texto renderizado e confere com a reapuração e com o JSON do Muse
previews/                        preview-01..06.png + painel-visual.png
```

## Comandos

```bash
python3 dados/converter.py                                # regenera resultados.json/.js a partir do JSON auditado
for i in 01 02 03 04 05 06; do node captura.js slides/slide-$i.html png 0 previews/preview-$i.png; done
(cd /tmp && node <repo>/render.js <repo>/carrosseis/prova-dos-guerreiros-resultados-2026/slides/slide-01.html <...>/slide-01.mp4 6)   # motor oficial
node qc.js                                                # sai com código 1 se houver qualquer divergência
```

Para trocar um dado: só com nova versão auditada de `resultados-validados.json`; depois `converter.py`, captura, render e `qc.js`.
