# Próximo passo (no Mac, Claude Code local)
Pré-requisito: configuração única de `tools/media/README.md`.

Cole no Claude Code, dentro do repositório, na branch `claude/funny-hamilton-7d1326`:

> Projeto `motion-reels/estabilidade-joelho/`. Rode `python3 tools/media/midia.py verificar` e `folha` neste projeto.
> Abra cada folha de contato em `midia/_controle/` e descreva, para PL-2026-0029, 0041–0045, 0095 e 0096, só o que
> se vê: movimento, vista (frontal/lateral), corpo inteiro ou cortado, duração útil. Compare com os critérios de
> `midia.json → papeis` e preencha `midia/AVALIACAO.md` (apto / apto com ressalva / inapto, com motivo). Não atribua
> um papel a um vídeo que não mostra o movimento pedido. Depois pare e me mostre a avaliação.

Depois da minha aprovação: `vincular`, extrair quadros, medir as âncoras no vídeo real (cues.js), previews 1–5,
e só então o render com a narração real (-14 LUFS, AAC-LC 48 kHz/192k, H.264 yuv420p).
