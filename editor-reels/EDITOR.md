# Editor de Reels Picorelli — manual fixo

Sistema automatizado de edição de vídeos falados (Reels 9:16) com a identidade dos carrosséis (ver `../CLAUDE.md`).
Tudo deste sistema fica em `editor-reels/`; nada aqui altera o Carrossel 1 (raiz) nem `carrossel-02/`.

```
editor-reels/
  entrada/            vídeos brutos (fora do git)
  saida/<video>/      inspeção, plano de corte, prints de validação e o MP4 final (fora do git)
  scripts/            comum.py · inspecionar.py · transcrever_e_cortar.py · renderizar_reels.py
  scripts/overlay/    gancho.html · card.html · base.css · render_overlay.js (Playwright, PNG com alpha)
  requirements.txt    faster-whisper · opencv-python-headless<5 · numpy
```

## Fluxo (sempre nesta ordem)

```bash
python3 editor-reels/scripts/inspecionar.py editor-reels/entrada/VIDEO.mp4
python3 editor-reels/scripts/transcrever_e_cortar.py editor-reels/entrada/VIDEO.mp4
#   revisar editor-reels/saida/VIDEO/plano-de-corte.md (EDL) e, se quiser, editar o .json
python3 editor-reels/scripts/renderizar_reels.py editor-reels/saida/VIDEO/plano-de-corte.json
#   conferir os 3 prints em editor-reels/saida/VIDEO/validacao/
python3 editor-reels/scripts/renderizar_reels.py editor-reels/saida/VIDEO/plano-de-corte.json --final
```

1. **Inspecionar**: duração, resolução, rotação, áudio; detecta o rosto (OpenCV, mediana de 12 quadros) e salva prints do bruto e do recorte 9:16 com as áreas proibidas em vermelho.
2. **Transcrever e cortar**: transcrição com tempo por palavra (faster-whisper `small`, CPU) ou `--srt arquivo.srt`; mapa de silêncios (FFmpeg `silencedetect`); gera `plano-de-corte.json` (fonte da verdade) + `plano-de-corte.md` (EDL legível).
3. **Validar** (render sem `--final`): monta tudo e extrai 3 prints (gancho, meio com legenda, final) + versões com guias das áreas seguras + `validacao.json` com avisos.
4. **Exportar** (`--final`): MP4 final em `saida/VIDEO/VIDEO-reels.mp4`.

## Regras obrigatórias

### Formato de saída
- 1080x1920 (9:16), 30 fps, H.264 High, `yuv420p`, `+faststart`, BT.709; AAC 192 kbps 48 kHz.
- Áudio: `highpass` 80 Hz → redução leve de ruído (`afftdn`) → compressão suave (2,5:1) → ganho medido até **-14 LUFS** com limitador (true peak ≤ -1 dBTP). O ganho é ajustado em até 4 passes rápidos só de áudio.

### Áreas seguras do Reels (nada de texto, legenda ou gráfico)
- **250 px** superiores · **380 px** inferiores · **120 px** da borda direita. Margem editorial esquerda de 72 px.
- O render checa as caixas do gancho/cards e a posição do rosto; qualquer violação aparece em "Áreas seguras: ATENÇÃO".

### Corte de silêncios (jump cuts)
- Pausas **> 0,35 s** são removidas, mantendo **0,08 s** de respiro antes e depois da fala (não corta respiração nem fica robótico).
- Detector principal: **Silero VAD** (vem com o faster-whisper) — separa voz de vento/ruído de ambiente, então funciona em gravação externa. Sem ele: `silencedetect` com limiar adaptativo (mediana do áudio − 7 dB).
- Micro-fades de 12 ms em cada emenda de áudio (sem estalos).

### Melhor tomada (anti-erro)
- Frases repetidas: se uma das 3 frases seguintes recomeça igual (similaridade ≥ 80%), a anterior é descartada e **fica a última tomada limpa**.
- Gaguejos: palavra repetida em sequência ("eu eu") ou par repetido ("a gente a gente") → corta a primeira ocorrência.
- Por padrão os cortes entram com `"aplicar": true`. Com `--revisar`, tomadas/gaguejos entram como `false` até você aprovar no JSON. Pausas sempre entram aplicadas (podem ser desligadas no JSON).

### Ritmo visual (retenção)
- Punch-in **seco** 1,00 ↔ **1,07** ancorado no rosto a cada troca de ideia (início de frase mantida; sem transcrição, após pausa longa > 0,45 s). O 1º bloco abre em 1,00. Sem zoom lento.
- Recorte 9:16 "cover" com o rosto a ~38% da altura (longe das legendas e da zona inferior).

### Legendas dinâmicas (identidade da marca)
- Blocos de **2 a 4 palavras** (≤ ~22 caracteres), Inter Display Bold, caixa alta, branco `#F5F5F5`, contorno escuro sutil + sombra leve.
- Blocos por ideia: palavras de ligação ("pra", "da", "na"…) não fecham bloco; palavra solta que fecha frase ("né?") volta pro bloco anterior.
- Erro de transcrição: corrija o texto da palavra em `plano.palavras[].w` no JSON e rode o render de novo (os tempos continuam valendo).
- **Palavra falada** destacada com "marca-texto" verde-oliva `#4F5E34` atrás do branco; um bloco por vez na tela.
- Posição: terço médio-inferior, logo acima da zona de 380 px (base em 1490 px), margens 72 px (esq.) e 120 px (dir.).

### Gancho e motion graphics (Playwright + HTML/SVG, PNG com alpha)
- **Gancho** nos primeiros 3 s: título cinético em caixa alta (104 px), faixa verde-oliva `#4F5E34` com hastes verticais em `[palavra]`, linhas entrando nas batidas de 120 BPM e saída limpa nos últimos 0,45 s. Texto em `plano.gancho.texto` (padrão: primeira frase mantida, até 6 palavras); quebra manual com `|`; `tag` opcional acima.
- **Cards** (opcional, no máximo 2) sobre película `rgba(11,11,12,0.78)` com barra oliva, para números, listas ou comparações:
  ```json
  "cards": [
    {"tipo": "lista", "titulo": "3 erros", "itens": ["…", "…", "…"], "inicio": 12.4, "duracao": 3.0},
    {"tipo": "numero", "titulo": "Janela do estímulo", "valor": "48H", "inicio": 20.0},
    {"tipo": "comparacao", "titulo": "Volume", "a": {"rotulo": "Sozinho", "valor": "1x", "nivel": 0.3},
                                             "b": {"rotulo": "Com método", "valor": "4x", "nivel": 0.9}, "inicio": 31.0}
  ]
  ```
  `inicio` é no tempo do vídeo **bruto** (é mapeado para o tempo editado); use `"tempo": "saida"` para informar no tempo final.
- Mesmo contrato dos carrosséis: função pura `window.seek(t)`, página recarregada a cada quadro, sem `translate3d`/`will-change`, sem neon/glow.

### Validação antes do render final
- Sempre conferir os 3 prints (`print-01-gancho`, `print-02-meio-legenda`, `print-03-final` + versões `-guias`) e o `validacao.json` antes de rodar `--final`.

## Transcrição: modos
- **faster-whisper** (`small`, int8, CPU): ativo. O modelo (~460 MB) é baixado do Hugging Face no 1º uso e fica em `~/.cache/huggingface`. Na nuvem, o ambiente `carrosseis-picorelli` libera `huggingface.co` e as CDNs do modelo.
- **SRT externo**: `--srt legenda.srt` (o tempo de cada legenda é distribuído entre as palavras).
- **Só silêncios**: sem Whisper e sem SRT, corta pausas e faz punch-ins nas pausas longas, mas sem legendas nem detecção de tomadas.

## Instalação (máquina nova)
```bash
pip install -r editor-reels/requirements.txt
```
FFmpeg (com libass e libx264), Node e Playwright já são usados pelo projeto.
