# Carrosséis Picorelli — regras fixas do projeto

Vídeos curtos para carrossel do Instagram feitos **sem Remotion**: HTML/JS puro → Playwright (Chromium) captura quadro a quadro → FFmpeg codifica.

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
- Margem de 72px em todas as bordas.
- Nada nos cantos superior direito e inferior direito (ícones/indicadores do app).

## Movimento e áudio
- Movimento com suavidade (easing), peso (squash & stretch sutil) e batidas sincronizadas a 120 BPM (a cada 0,5s).
- Áudio próprio, sutil e grave, mixado em -14 LUFS (true peak ≤ -1 dBTP), em loop junto com o vídeo.

## Visual limpo e tático
- Fundo preto fosco `#0B0B0C`.
- Texto principal branco `#F5F5F5`; secundário `#B8BBC2`.
- Destaque verde-oliva `#4F5E34` usado **apenas** como faixa retangular com hastes verticais nas pontas, atrás de palavras-chave brancas.
- Ilustrações/motion graphics: SVG puro minimalista, traço fino branco `#F5F5F5` com detalhes em verde-oliva `#73874D` (estética editorial/tática). Proibido emoji ou desenho infantil.
- Palavras entre [colchetes] no roteiro = faixa verde-oliva com hastes.
- Proibido: neon, degradê linear de tela cheia, texto gradiente, brilho/glow em caixa, explosão de partículas e @ na arte.
- Rodapé discreto no canto inferior esquerdo: "PICORELLI ASSESSORIA ESPORTIVA" sobre uma linha fina.
- Sem numeração de slide na arte (nada de "02 / 07" ou similar).

## Fotos de fundo
- Foto do slide XX fica em `fotos/foto-XX.jpg` (HEIC/outros formatos: converter para JPG ~1440px de largura com `pillow-heif`).
- Aplicar com `<div class="photo"><img src="../fotos/foto-XX.jpg" style="object-position: …"><i class="veil"></i></div>` logo após `<body>` e `S.photo(t, fim)` no `seek`.
- `object-fit: cover`, posição escolhida para não cortar rostos; película escura uniforme `rgba(11, 11, 12, 0.72)`.
- Zoom suave em loop 1,00 → 1,03 → 1,00, terminando antes dos últimos 0,8s.

## Estrutura
- `slides/slide-XX.html` — cena de cada slide (usa `slides/engine.js`).
- `slides/engine.js` — utilitários puros de tempo (easing, batidas, mola, pulso).
- `slides/base.css` + `slides/scene.js` — estilo e helpers de cena compartilhados (slides 02+).
- `fonts/` — Inter / Inter Display (licença OFL), carregadas localmente.
- `render.js` — `node render.js slides/slide-01.html slide-01.mp4 4` (captura, áudio, mixagem -14 LUFS e MP4 final). Atalhos: `npm run render:02` … `npm run render:all`.
- FFmpeg: usa o do sistema; se não existir, usa o pacote npm `ffmpeg-static`.
