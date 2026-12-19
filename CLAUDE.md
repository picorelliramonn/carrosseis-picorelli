# Carrosséis Picorelli — regras fixas do projeto

Vídeos curtos para carrossel do Instagram feitos **sem Remotion**: HTML/JS puro → Playwright (Chromium) captura quadro a quadro → FFmpeg codifica.

## Integração com o Picorelli Digital Studio (padrão permanente)
Este repositório é **público** e é um módulo de produção de carrosséis subordinado ao **Picorelli Digital Studio**, repositório **privado** `picorelli-digital-studio` do mesmo dono, branch oficial `main`.
- **Toda sessão, antes de qualquer produção:** anexar o `picorelli-digital-studio` à sessão pelos recursos autorizados, trazer a versão mais recente da `main` (clone novo ou `fetch` + `checkout` de `origin/main`) e ler o `AGENTS.md`, o `CLAUDE.md`, o `01-governanca/BRAND_SYSTEM.md` e o `06-protocolos/PROTOCOLO-INTEGRACAO-INSTAGRAM-V3.md`. Nunca trabalhar de memória nem de uma cópia antiga. Sem acesso ao Studio, avisar e não produzir.
- **Hierarquia:** as regras do Digital Studio prevalecem. Este arquivo só acrescenta as regras técnicas do motor de carrosséis daqui; em caso de conflito, vale o Studio.
- **Fluxo do Studio, na ordem:** (1) fundamentação no Science Lab + protocolo de verificação científica, que bloqueia afirmação sem ficha; (2) seleção de mídia real **autorizada** no catálogo do Media Lab, buscando os originais no Google Drive do Studio pelo conector; (3) componentes biomecânicos; (4) identidade visual; (5) Creative Lab e skills; (6) QC; (7) aprovação do dono antes de publicar.
- **Skill Instagram V3:** externa e independente, entra depois dos passos 1 e 2. Cuida de estratégia, gancho, roteiro, retenção, legenda, humanização e viralização. Não decide identidade, ciência, mídia nem motor, não executa serviço pago, não pede credencial no chat e não publica. O tom de voz (`voz.md`) é privado e vem do Studio.
- **Nada privado entra aqui:** este repositório é público. Proibido commitar documentos ou fichas do Science Lab, o catálogo do Media Lab, links ou IDs do Google Drive, fotos e vídeos do acervo sem autorização de publicação, o `voz.md`, dados pessoais ou de alunos, tokens e credenciais. Referenciar o Studio só pelo nome do arquivo ou da pasta.
- Não publicar, não gastar e não alterar este repositório ou o Studio sem aprovação do dono. Mudanças vão em branch com pull request para revisão, sem merge.

## Formato
- 1080x1350 (4:5), 30 fps.
- 1 arquivo MP4 por slide (`slide-01.mp4`, `slide-02.mp4`, ...), salvo na pasta principal.
- Loop sem emenda a 120 BPM: duração de 4, 6 ou 8 segundos (múltiplos de 2 compassos de 0,5s por batida).

## Render determinístico
- Cada slide é uma função pura do tempo exposta como `window.seek(t)` (t em segundos).
- Proibido: `setTimeout`, `setInterval`, `requestAnimationFrame` no render, transições/animações CSS, `Math.random`, `Date.now`.
- O quadro 0 já nasce completo e legível (estado de repouso = estado final).
- Sem `will-change` e sem `translate3d` (camadas do compositor tornam o pixel dependente do histórico); o `render.js` recarrega a página a cada quadro e falha se os últimos 0,8s diferirem do quadro 0.
- Nenhum movimento nos últimos 0,8s (o loop volta ao repouso antes disso).

## Área segura do Instagram
- Margem de 72px em todas as bordas (regra do carrossel 4:5; Reels 9:16 seguem as áreas seguras do Digital Studio).
- Nada nos cantos superior direito e inferior direito (ícones/indicadores do app).

## Movimento e áudio
- Movimento com suavidade (easing), peso (squash & stretch sutil) e batidas sincronizadas a 120 BPM (a cada 0,5s).
- Áudio próprio, sutil e grave, mixado em -14 LUFS (true peak ≤ -1 dBTP), em loop junto com o vídeo.

## Identidade visual
- **Principal (produção nova):** Picorelli Scientific Motion, look Oliva Fosco, conforme o `BRAND_SYSTEM.md` do Digital Studio (paleta, tipografia e selos de dados). Consultar sempre a versão da `main`.
- **Alternativa, só quando o dono pedir:** a variação editorial abaixo ("Visual limpo e tático"). É a paleta do Carrossel 1 e do `carrossel-02/`, que não são re-renderizados só por mudança de identidade. O motor compartilhado (`slides/base.css`, `scene.js`) continua com ela; carrossel novo em Oliva Fosco aplica a paleta no seu próprio CSS em `carrossel-NN/slides/`, sem editar o motor.

## Visual limpo e tático (variação editorial)
- Fundo preto fosco `#0B0B0C`.
- Texto principal branco `#F5F5F5`; secundário `#B8BBC2`.
- Destaque verde-oliva `#4F5E34` usado **apenas** como faixa retangular com hastes verticais nas pontas, atrás de palavras-chave brancas.
- Ilustrações/motion graphics: SVG puro minimalista, traço fino branco `#F5F5F5` com detalhes em verde-oliva `#73874D` (estética editorial/tática). Proibido emoji ou desenho infantil.
- Palavras entre [colchetes] no roteiro = faixa verde-oliva com hastes.
- Proibido: neon, degradê linear de tela cheia, texto gradiente, brilho/glow em caixa, explosão de partículas e @ na arte.
- Rodapé discreto no canto inferior esquerdo: "PICORELLI ASSESSORIA ESPORTIVA" sobre uma linha fina.
- Sem numeração de slide na arte (nada de "02 / 07" ou similar).

## Camadas dos slides 2+ (de trás para frente) — `S.layers({...})` em `scene.js`
- **slide-01.html é a capa aprovada: não mexer.** Ele é a fonte do sistema de linhas.
1. **Foto** (opcional): `fotos/foto-XX.jpg`, `object-fit: cover`, `object-position` escolhido para não cortar rostos; zoom suave em loop 1,00 → 1,03 → 1,00 só com `transform: scale()` (sem `translate3d`, sem `will-change`), voltando ao repouso antes dos últimos 0,8s (`S.photo(t, 5.0)`). Sem foto, o arquivo ausente é ignorado e fica o fundo preto fosco `#0B0B0C`. HEIC/outros formatos: converter para JPG ~1440px de largura com `pillow-heif`.
2. **Película editorial**: camada uniforme `rgba(11, 11, 12, 0.72)` (pode subir até 0.76 quando os gráficos pedirem); nunca degradê.
3. **Linhas do Slide 1**: malha de ruas inclinada (-14°), avenidas brancas finas e rota pontilhada oliva `#73874D` com opacidade discreta; fluxo nas batidas (`S.mapSeek(t)`: a rota avança 1 casa por batida e pulsos brancos percorrem as linhas). Sem foto, as linhas podem ficar mais presentes (`mapNoPhoto`).
4. **Conteúdo**: tipografia cinética + SVG minimalista (branco `#F5F5F5` + oliva `#73874D`).
- Casos especiais de enquadramento ficam no próprio slide: se uma foto tiver barra de interface (ex.: print do Instagram), usar `scale` base > 1 com `origin` ancorado (ex.: 1,22 → 1,25 → 1,22). Conferir a foto real antes: a foto-07 atual não tem barra e usa `center 80%` para mostrar a bandeira.

## Estrutura
- `slides/slide-XX.html` — cena de cada slide (usa `slides/engine.js`).
- `slides/engine.js` — utilitários puros de tempo (easing, batidas, mola, pulso).
- `slides/base.css` + `slides/scene.js` — estilo, camadas (foto/película/linhas) e helpers de cena compartilhados (slides 02+).
- `fonts/` — Inter / Inter Display (licença OFL), carregadas localmente.
- `render.js` — `node render.js slides/slide-01.html slide-01.mp4 4` (captura, áudio, mixagem -14 LUFS e MP4 final). Atalhos: `npm run render:02` … `npm run render:all`.
- FFmpeg: usa o do sistema; se não existir, usa o pacote npm `ffmpeg-static`.

## Carrosséis seguintes (pastas separadas)
- Cada carrossel novo vive em `carrossel-NN/` (HTML em `carrossel-NN/slides/`, vídeos em `carrossel-NN/slide-XX.mp4`); nunca sobrescrever os vídeos da raiz (carrossel 1).
- Os slides reaproveitam o motor por referência (`../../slides/engine.js`, `scene.js`, `base.css`) sem editá-los; ajustes próprios ficam em `carrossel-NN/slides/` (ex.: `c2.css`, `c2.js` com a rota de fundo acima do rodapé e o fluxo do mapa ajustado a slides de 4s).
- Atalhos: `npm run c2:01` … `npm run c2:all`.

## Modelos de referência
- **Carrossel Vivo de resultados esportivos** (aprovado em 19/12/2026): `carrosseis/prova-dos-guerreiros-resultados-2026/`. O guia está em `REFERENCIA-CARROSSEL-VIVO-RESULTADOS.md` e cobre o fluxo da fonte auditada ao pacote, a estrutura das tabelas, a hierarquia visual, a sincronização a 120 BPM e o catálogo de efeitos homologados. Para um evento novo, copiar a pasta e trocar os dados e as mídias autorizadas; fotos, vídeos e nomes de atletas ficam fora do git.

## Editor de Reels (vídeos falados 9:16)
- Sistema separado em `editor-reels/` — manual completo em `editor-reels/EDITOR.md` (formato 1080x1920, áreas seguras do Reels, jump cuts, melhor tomada, punch-ins, legendas da marca, gancho/cards via Playwright e validação com 3 prints antes do `--final`).
- Não mexe no Carrossel 1 (raiz) nem em `carrossel-02/`. Vídeos brutos e renders (`entrada/`, `saida/`) ficam fora do git.
