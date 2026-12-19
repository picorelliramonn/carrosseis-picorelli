# Prova dos Guerreiros 2026: resultados oficiais (carrossel)

Estrutura editável. Nenhum número é digitado nos slides: todos vêm de `dados/`.

```
dados/placar-notion-bruto.json   dados brutos lançados pela mesa (Notion, PLACAR OFICIAL / 11 EQUIPES)
dados/apurar.py                  aplica as fórmulas oficiais do Notion e gera resultados.json + resultados.js
dados/resultados.json            resultado apurado (fonte única dos slides)
dados/muse-auditado.json         (a fornecer) JSON auditado pelo Muse; o qc.js compara automaticamente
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
python3 dados/apurar.py                                   # recalcula resultados.json/.js
for i in 01 02 03 04 05 06; do node captura.js slides/slide-$i.html png 3 previews/preview-$i.png; done
node qc.js                                                # sai com código 1 se houver qualquer divergência
```

Para trocar um dado: corrija `dados/placar-notion-bruto.json`, rode `apurar.py`, recapture e rode `qc.js`.
