# Mídia: Google Drive privado → produção (reutilizável)

**Regra:** GitHub guarda código, templates e documentação. O Drive (`PICORELLI MEDIA LAB`) guarda as mídias.
Nenhum arquivo vira público, nada é reenviado pelo chat e nada custa: usa o **Google Drive para computador**
(gratuito), que autentica com a sua conta e mostra o acervo como pasta local no Mac.

## Por que não no ambiente em nuvem
O Claude Code na nuvem roda num contêiner sem a sua conta do Google. Para baixar de um Drive privado ele precisaria
de uma credencial OAuth (token de atualização + segredo do cliente) **dentro do contêiner**, o que este ambiente não
admite para segredos, ou de um token de acesso que expira em 1 hora (reenvio manual a cada produção). O conector do
Drive desta conversa lê e busca arquivos, mas entrega o conteúdo como texto dentro da conversa: serve para planilhas
e PDFs, não para vídeos de 20–200 MB. Por isso a produção com mídia real roda **no Mac**.

## Configuração única no Mac
1. Google Drive para computador: instale, entre com a conta dona do acervo, modo **Fazer streaming de arquivos**.
   O acervo aparece em `~/Library/CloudStorage/GoogleDrive-<conta>/Meu Drive/PICORELLI MEDIA LAB`.
   (Opcional: clique direito na pasta do projeto → "Disponível off-line" para renderizar sem esperar download.)
2. Ferramentas: `brew install ffmpeg node python` · `git clone` do repositório · `npm install` na raiz.
3. Claude Code no Mac (Terminal): `cd carrosseis-picorelli && claude`. Na primeira leitura do Drive, o macOS pede
   permissão de acesso à pasta: aceite.
4. Se a detecção automática falhar: `export PICORELLI_MEDIA_ROOT="$HOME/Library/CloudStorage/GoogleDrive-…/Meu Drive/PICORELLI MEDIA LAB"`.

## Fonte central: catálogo do Digital Studio
O catálogo oficial do Media Lab (`picorelli-digital-studio/02-media-lab/catalogo.json`, repositório **privado**) é a
única fonte de verdade. `midia.py` não o recria nem o copia: lê no clone local (pasta irmã deste repositório, ou
`PICORELLI_STUDIO`). Para cada código PL:
1. aplica as regras do Studio: só `AUTORIZADO POR RAMON AAAA-MM-DD`; testes PL-2026-0001..0012 e PL-2026-0110 bloqueados;
2. procura no Drive local o **nome original** (`nome_arquivo`), começando pela pasta de origem do catálogo;
3. confere que é o mesmo arquivo: ID do Drive gravado pelo Drive para computador (`drive_file_id`), senão tamanho em
   bytes; `--sha` confere também o SHA-256 (lê o arquivo inteiro). Sem conferência, fica PENDENTE.
Nada é renomeado nem movido. Este repositório é **público**: relatórios e folhas de contato ficam em `<projeto>/midia/`
(fora do git) e nunca levam IDs do Drive, links ou caminhos.

## Fluxo por produção
1. No projeto, `midia.json` lista os **IDs do Media Lab** candidatos (ex.: `PL-2026-0041`) e, por papel
   (`clipe-01`…), o que o roteiro precisa ver no vídeo.
2. `python3 tools/media/midia.py verificar <projeto> [--sha]` → localiza e confere cada ID pelo catálogo, lê duração/rotação/fps/HDR/áudio com ffprobe e grava `midia/_relatorio.json`.
3. `python3 tools/media/midia.py folha <projeto>` → folhas de contato (8 quadros com carimbo de tempo) em
   `midia/_controle/` para conferir **o que o vídeo realmente mostra** antes de atribuir um papel.
4. Preencha `id` e `aprovado: true` de cada papel em `midia.json` (só quando o conteúdo bate com o critério).
5. `python3 tools/media/midia.py vincular <projeto>` → cria `midia/clipe-0X.mov` como **atalho** para o original
   no Drive (sem cópia). A extração de quadros e o render leem por esse atalho.
6. Saídas finais (MP4) → copie para `PICORELLI MEDIA LAB/12-Conteudos-Finalizados/`. `midia/`, `.quadros/`,
   `.frames/` e `*.mp4` ficam fora do git (ver `.gitignore` de cada projeto).
