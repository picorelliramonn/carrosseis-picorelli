# Próximo passo (no Mac, Claude Code local)
Pré-requisitos (uma vez): `tools/media/README.md` — Google Drive para computador logado, `brew install ffmpeg node python`,
este repositório e o **picorelli-digital-studio** (privado) clonados lado a lado, `npm install` neste.

```
~/workspace/carrosseis-picorelli        (branch claude/funny-hamilton-7d1326)
~/workspace/picorelli-digital-studio    (branch main, git pull)
```

Cole no Claude Code, dentro de `carrosseis-picorelli`:

> Projeto `motion-reels/estabilidade-joelho/`. Rode `python3 tools/media/midia.py raiz`, depois `verificar` (com `--sha`)
> e `folha` neste projeto. Abra cada folha em `midia/_controle/` e descreva, para cada PL de `midia.json`, só o que se vê:
> movimento, vista, corpo inteiro ou cortado, trecho útil (s). Compare com `papeis` (proposto + critério) e preencha
> `midia/AVALIACAO.md` (apto / apto com ressalva / inapto, com motivo). Não atribua um papel a um vídeo que não mostra o
> movimento pedido; não grave IDs do Drive, links ou trechos do catálogo em arquivos versionados. Pare e me mostre.

Depois da aprovação do Ramon: preencher `id` + `aprovado: true` em `midia.json`, `vincular`, extrair os quadros dos planos
(`.quadros/<plano>/NNNN.jpg`, 30 fps, a partir de `de`), medir as âncoras (cues.js), regenerar os 5 previews com o vídeo
real e só então o render final com a narração real (-14 LUFS, TP ≤ -1 dBTP, AAC-LC 48 kHz/192k, H.264 yuv420p).
O MP4 aprovado vai para `PICORELLI MEDIA LAB/12-Conteudos-Finalizados/`.
