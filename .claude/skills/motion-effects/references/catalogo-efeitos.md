# Catálogo de efeitos — adaptado ao motor da série

Motor: `window.seek(t)` (`_base/serie.js`) + `_base/engine.js` (`Engine.ease`, `prog`, `spring`, `springVel`, `outBack`, `pulse`) + `_base/efeitos.js` (`window.Efeitos`) + `_base/render.py`.
Todo exemplo abaixo é função pura de `lt` (tempo local da cena) dentro de `cena("#cX", t0, t1, (lt, el) => { … })`.
Nada de GSAP, HyperFrames, `requestAnimationFrame`, `Math.random`, `translate3d` ou `will-change`.

Equivalências de curva (o rascunho original usava GSAP):
| GSAP | Motor da série |
|---|---|
| `power3.out` / `power4.out` | `Engine.ease.outCubic` / `1 - (1-u)^4` (outQuart, usado em `clipReveal`) |
| `power2.inOut` | `Engine.ease.inOutCubic` |
| `power2.in` (saída) | `u => u*u*u` (inverso de outCubic) |
| `back.out(1.7)` | `Engine.outBack(u, 1.6)` |
| `sine.inOut` | `Engine.ease.inOutSine` |
| `expo.out` | `u => u >= 1 ? 1 : 1 - Math.pow(2, -10*u)` (definir local na cena) |
| `ease: "none"` | `u` linear |

---

## 1. Tipografia cinética / palavra por palavra
- **Quando:** ganchos, listas, frases que precisam ser entendidas no mudo. Uma ideia por tela, uma palavra herói por frase, palavra ativa destacada (scale-up + faixa `#4F5E34`).
- **Evitar:** frase inteira na tela de uma vez (1–4 palavras, máx. 3 linhas); animar toda palavra; texto que nunca para; pesos finos no herói; mais de um acento (o único acento é a faixa verde-oliva).
- **Parâmetros:** entrada de palavra 6–10 f (punchy) / 12–20 f (calmo); stagger 2–4 f/palavra (1–2 f/letra); stagger total ≤ 0,5 s; overshoot 5–15% com settle em 4–8 f; saídas 0,12–0,18 s, entradas 0,18–0,35 s; segurar cada frase ≥ 0,35 s depois de pousar.
- **Variantes no motor:**
  1. *scale-pop hold*: `u = E.prog(lt, t0, 0.3); s = 0.95 + 0.05 * E.outBack(u, 1.6); opacity = u; y = 24 * (1 - E.ease.outCubic(u))`.
  2. *mask rise*: pai `overflow:hidden`, filho `transform: translateY(${110 * (1 - outQuart(u))}%)`, 0,35 s.
  3. *slam* (raro, alerta): escala 1,10→1,00 em 0,22 s + `Efeitos.microShake` — conta como o shake do vídeo.
  4. *stretch*: `scaleY 1.06 → 1` com `outBack`, 0,3 s (sutil; o rascunho usava 1,6 — exagerado para o tático).
  5. *letter cascade*: só em palavra curta de gancho; offset por letra = índice × 0,025 s.
- **Escala de tipo (1080 px de largura):** herói 180–320 px em caixa alta, preenchendo 50–80% da largura útil; conectoras 60–90 px; palavra-chave ~1,4× as vizinhas; line-height 0,92–1,0; tracking 2–6 em linhas de impacto.
- **QA:** preview 0,3 s depois de cada frase pousar + um no meio da saída.

## 2. Máscaras de revelação (baseline rise / wipe / clip)
- **Quando:** reveal padrão de títulos, cards de estatística, nomes, faixa verde-oliva. Preferir clip a fade (clip lê editorial; fade lê slideshow).
- **Evitar:** usar só esse movimento o vídeo todo; wipe de borda dura; revelar dois elementos independentes em paralelo.
- **Parâmetros:** mask rise 10–14 f com `enter`, 0 rotação; wipe esq.→dir. 12–18 f; squash no pouso `scaleY 0,92–0,95 / scaleX 1,05–1,08`, recuperar em 4–6 f.
- **No motor:** `Efeitos.clipReveal(el, lt, t0, 0.32)` (inset com margem negativa para hastes/acentos). Mask rise: pai `overflow:hidden` + `translateY(%)`. Para feather, usar `mask-image` com stop de 2–4 px **calculado por quadro** (nunca transição CSS).

## 3. Telemetria / overlays de dados (pace, distância, FC)
- **Quando:** só quando o número prova algo que a imagem não prova (pace segurado sob pressão, FC no momento decisivo, split batendo PB). Formatos: (a) faixa mínima com **uma** métrica no topo da área útil (abaixo dos 250 px); (b) card de dados completo num beat *cool* depois da ação; (c) callout por limiar ("FC 187 — zona 5").
- **Evitar:** números HUD falsos (**banido**); mais de uma métrica ao vivo; dashboard permanente; jitter decimal; contador animado por relógio de parede.
- **Parâmetros:** dado vem de FIT/GPX/cronometragem real, sincronizado ao tempo do vídeo; valor entra `opacity 0→1, y 8→0` em 0,35 s (`outCubic`) 0,05 s depois do rótulo; segurar o card ≥ 1,5–2 s parado. Valor 120–200 px, rótulo/unidade 48–64 px, `tabular-nums`.
- **No motor:** dados como objeto JS no `index.html` do episódio (ou JSON lido antes do `seek`); contador = `Math.round(lerp(a, b, E.ease.outCubic(u)))` — função de `lt`, nunca incremento acumulado. Tags pequenas: `Efeitos.telemetryDecode`.

## 4. Speed ramp
- **Quando:** só no contato-chave (1–2 maiores momentos): desacelerar na aproximação, segurar no ponto mais lento, voltar seco quando a ação resolve.
- **Evitar:** rampar footage 24/30 fps abaixo de ~30% sem interpolação; rampa fora da batida; rampar todo lance; mudança de velocidade plana chamada de rampa.
- **Parâmetros:** aproximação **0,4–0,6×**, pico 3–5× em 3 f na saída; filmar 60/120 fps o que vai desacelerar.
- **No motor:** operação de mídia, não de DOM — fica no pré-processamento de fundos do `render.py` (`preparar_fundos`: `setpts` + `fps`, e `"suave": true` usa `framerate=...` com mistura de quadros). A rampa deve começar/terminar numa batida (múltiplo de 0,5 s). Overlays seguem o mesmo relógio `t`.
  ```bash
  # trecho lento (0,5×) com mistura de quadros, 30 fps constante
  ffmpeg -i in.mov -vf "setpts=2.0*PTS,framerate=fps=30:interp_start=0:interp_end=255:scene=100" -an lento.mp4
  ```

## 5. Cortes guiados por sound design
- **Quando:** sempre. Todo corte, pop de palavra e reveal pousa numa batida (120 BPM → 0,5 s = 15 f) ou num SFX.
- **Evitar:** cortar no vocal em vez do kick; esticar a música > ~8%; SFX inaudível ou sangrando no corte; impacto visual sem som.
- **Parâmetros:** pousar movimentos 2–3 f antes; níveis de partida — whoosh 0,7, impacto 0,55–0,6, pop 0,4 (mixar de ouvido); música ~0,12 sob voz e ~0,45 nas pausas, rampa de 0,3 s.
- **No motor:** a trilha grave da série vem de `_base/trilha.py` e a voz de `_base/mixar_voz.py`; o `render.py` normaliza tudo em **-14 LUFS / TP ≤ -1 dBTP** e exporta no preset iOS. Conferir que limites de cena (`cena(sel, t0, t1)`) caem em múltiplos de 0,5 s ± 2 f.

## 6. Transições rítmicas
- **Gramática (enum fechado):** `CUT | CUT_ON_ACTION | MATCH_CUT | WHIP_PAN | WHIP_TILT | DIP_WHITE | DIP_BLACK | ZOOM | MORPH | DISSOLVE_RARE`.
- **Quando:** hard cut é o padrão. Cut on action no pico de velocidade, com direção casada. Match cut quando o herói está na mesma posição/tamanho dos dois lados. Whip para ideia nova. Dip-to-white 8–12 f antes de replay; dip-to-black antes de card.
- **Evitar:** dissolve fora de mudança de tempo/lugar (12–24 f); qualquer tipo fora do enum; whip sem motion blur; dois movimentos de câmera na mesma batida; transição que não responde "o que este plano dá que o anterior não dava?" → hard cut.
- **Parâmetros:** whip 6–10 f com blur + stretch horizontal (3 f de cada lado do corte); zoom 0,2–0,4 s; morph 15–24 f só para ícone de mesmo traço.
- **Atenção:** DIP_WHITE em sequência rápida é risco de fotossensibilidade — no máximo 1 por vídeo.

## 7. Zoom / punch-in
- **Quando:** gancho (impacto), lock-in depois do gancho (push lento), ênfase em palavra/dado, revelar o payoff, apontar o que está sendo nomeado na mídia. Anti-morte: depois de qualquer pouso, push lento durante o hold.
- **Evitar:** zoom em todo corte; zoom que leve texto para fora da área segura; punch-in sem batida/SFX; "dar um zoom" sem nomear o movimento.
- **Parâmetros:** push lento 1,00→1,06 no hold (`inOutCubic`); drift 1→1,014 linear; punch-in 1,04→1,00 em 0,16 s (`Efeitos.zoomPunch`); zoom de foto em loop 1,00→1,03→1,00.
- **No motor:** câmera = um wrapper com **um único** `transform: scale()` (2D); nunca animar o mesmo transform na camada de conteúdo e na de câmera. `zoomPunch` só no fundo (o `serie.js` aplica `el._punch`).

## 8. Glitch / frames de impacto (flash, RGB split, shake)
- **Padrão tático da série: ZERO.** Cada exceção precisa ser justificada no brief.
- **Quando (exceção):** só pontuação — primeiro segundo do gancho, batida dura, frame exato de um contato.
- **Evitar (duro):** em todo corte; > 0,5 s; empilhado com outra transição barulhenta; sobre mídia com macrobloco; flashes brancos em sequência (fotossensibilidade).
- **Parâmetros (se aprovado):** 0,1–0,3 s; flash 2–6 f com o frame mais claro na batida; shake de colisão 2–3 f. Limite 1–2 por vídeo, sempre com SFX e na batida. Legenda parada e legível durante o efeito.
- **No motor:** o único "impacto" já disponível é `Efeitos.microShake` (≤ 3 px, 0,12 s, 1–2× por vídeo). RGB split, flash e glitch **não** existem em `efeitos.js` por decisão de estilo — não adicionar sem pedido explícito.

---

## Export FFmpeg (referência — o `render.py` já faz isso)
```bash
# vídeo: sequência de quadros → H.264
ffmpeg -framerate 30 -i frame-%05d.png -c:v libx264 -preset slow -crf 16 -tune film \
  -pix_fmt yuv420p -profile:v high -level 4.1 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -r 30 video.mp4
```
```bash
# mux com áudio normalizado no preset iOS validado
ffmpeg -i video.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1:LRA=11" \
  -c:a aac -profile:a aac_low -b:a 192k -ar 48000 -ac 2 -shortest -movflags +faststart final.mp4
```
Spec final: 1080×1920, H.264 High 4.1, **30 fps constante** (nunca VFR), `yuv420p`, bt709, dimensões pares, AAC-LC 192k 48 kHz estéreo, **-14 LUFS**, TP ≤ -1 dBTP, `+faststart`. Keyframes densos se necessário: `-g 30 -keyint_min 30`.

## Ressalvas
- Percentuais de retenção e tokens de duração são prática de criadores, não pesquisa revisada — ponto de partida, testar.
- Não existe safe zone orgânica oficial; a nossa (250/380/120) é a validada para Reels. A caixa 768×960 (x=120, y=288) é síntese de terceiros para TikTok/Shorts.
- Tamanhos de telemetria são interpolados — validar nos previews.

## Fontes
- HyperFrames — https://github.com/heygen-com/hyperframes (referência conceitual; não usado no motor)
- Skill motion-graphics (needcraft) — https://www.awesomeskills.dev/en/skill/needcraft-skills-motion-graphics
- Skill kinetic-typography — https://github.com/PHANTOMTONYT/motion-design-skills
- vibe-editing MOTION.md — https://github.com/davidcervinka/vibe-editing/blob/HEAD/MOTION.md
- Sports-highlight skill — https://llmmart.ai/artifacts/sports-highlight
- Code-rendered video playbook — https://github.com/zvoque/docs/blob/HEAD/code-rendered-video-playbook.md
- Safe zones — https://www.wavevision.io/blog/tiktok-reels-shorts-safe-zones
- FFmpeg Reels — https://www.ffmpeg-micro.com/blog/best-video-settings-for-instagram-reels-bitrate-resolution-ffmpeg-preset
