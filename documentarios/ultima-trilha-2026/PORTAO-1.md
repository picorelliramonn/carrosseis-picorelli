# Última Trilha 2026 — Portão 1 (auditoria técnica + roteiro de tempos)

Reel 1080×1920 · 30 fps · 120 BPM · **48,0 s** (96 batidas). Projeto novo, do zero; nada da v1/v2, sem `render160.py`.

## 1. Auditoria de mídia

| Arquivo no projeto | Origem | Conferência |
|---|---|---|
| `01-narracao/narracao-principal.m4a` | `Voz picorelli vídeo narrado .m4a` | **42,7 s de arquivo** (não 28,6 s): 3,4 s de silêncio no início e 4,3 s no fim. Fala útil 3,40–38,34 = **34,9 s**. -14,1 LUFS, pico -1,3 dB. |
| `02-midias-reais/01-abertura-falada.mov` | `copy_3D72F66E…` | 10,03 s · HEVC 720×1280 30 fps. Fala 0,70–8,96 s. -19,3 LUFS (≈5 dB abaixo da narração → nivelar). |
| `02-midias-reais/02-broll-acao.mov` | `copy_45493B16…` | **AUSENTE.** Não veio nos anexos nem existe em nenhum branch do repositório. |
| `02-midias-reais/03-panoramica-final.mov` | `copy_44022209…` | 11,61 s · HEVC 720×1280 **60 fps**. 0:05.5–11.6 = giro sobre a enseada (6,1 s). Uso a 0,5× com quadros reais (60→30 fps) = 12,2 s, sem mistura de quadros. |
| `02-midias-reais/rota-falesias.gpx` | `GPX TRILHA ÚLTIMA DO ANO.gpx` | 542 trackpoints conferidos. |
| `fotos/foto-baia-coqueirinho.jpg` | `IMG_0046.jpeg` | Baía com coqueiros vista do alto. |
| `fotos/foto-placa-dedo-de-deus.jpg` | **`IMG_0039.jpeg`** (não IMG_0038) | Placa "MIRANTE DEDO DE DEUS · Coqueirinho Conde-PB" confirmada no conteúdo. Rotação EXIF aplicada. |
| `fotos/foto-falesias.jpg` | `IMG_9993` (chegou **.jpeg**, não .heic) | Falésia vermelha sobre a praia. Regravado em JPG qualidade 95. |
| descartada | `IMG_9982.jpeg` | Praia/maceió — fora, como pedido. `90022C2A` não veio. |
| não encontradas | `8AA4EE7C`, `D46CA172`, `84FE10CC`, `E60BB6A6`, `6C0A6EAE`, `A80D0A08` | Não estão no workspace nem no repositório. |

Conflito de skill resolvido pelo pedido: `media-director` manda dessaturar 80–85%; aqui a cor fica **natural** (sem P&B) e o scrim `#0B0B0C` só atrás dos blocos de texto.

## 2. GPX real → SVG (`03-mapa/rota-falesias.svg`, `03-mapa/rota.json`)

- **3,212 km** · ele **1,8 → 52,4 m** · ganho **+75,7 m (+76)** — bate com os dados travados.
- Trilha circular: termina a 37 m do início.
- Waypoints (trackpoint mais próximo): Entrada (km 0,00 · 7 m) · **Platô km 1,16 · 52,4 m** · Dedo de Deus km 1,46 · **40,3 m** · Mirante das Tartarugas km 2,42 · 48,6 m.
- Palco 3600×4800, escala 2,81 px/m, norte para cima; faixa x 2300–3450 livre para o dossiê; perfil de altimetria em y 3980–4420.

## 3. Mapa de fala (`cues.json`)

Sem transcrição automática: tempos medidos por envelope RMS + `silencedetect`/`volumedetect`, palavras encaixadas pela transcrição fornecida. Narração entra com deslocamento **+6,20 s** (fala começa em 9,60 s, na batida).

## 4. Linha do tempo

| Tempo | Cena | Fala | Tela |
|---|---|---|---|
| 0,0–7,9 | Abertura (take original, cor natural) | "Depois de muitos pedidos… paisagens" | tag `— PICORELLI ADVENTURE · 13/12` + carimbo `A ÚLTIMA TRILHA DO [ANO.]` (0–3 s) + legenda |
| 7,9–9,1 | Inserto baía | "…mais bonitas do Brasil" | foto-baia zoom 1,00→1,06 |
| 9,1–9,6 | ZOOM para o mapa | — | mergulho na malha, pousa em 9,60 |
| 9,6–13,9 | Mapa: traçado | "Mais de três quilômetros pelo circuito das falésias" | drawPath + `3,2 KM · +76 M` + card foto-falesias |
| 13,9–19,5 | Mapa: waypoints | "chegando em Coqueirinho, passando pelo Dedo de Deus, Mirante das Tartarugas" | COQUEIRINHO 14,0 · DEDO DE DEUS 15,5 + card placa · MIRANTE 17,5 + card baía |
| 19,5–27,5 | Dossiê lateral | "Diferente da última trilha… Etapa Guerrilha… duas categorias" | monitor com B-roll mudo · `ETAPA GUERRILHA` 23,7 → `2 CATEGORIAS · 13/12` 26,0 |
| 27,5–36,0 | Categorias | "Categoria Alfa… correndo; Categoria Bravo… caminhando" | `01 · ALPHA` 28,0 · `02 · BRAVO` 32,0 (virada de energia ≈ 56%) |
| 36,0–45,0 | Panorâmica muda | "O cenário tá incrível… Picorelli Adventure" | giro sobre Coqueirinho + legenda |
| 45,0–48,0 | Lockup | — | escurece a 0,58 · `ESCOLHA SUA CATEGORIA` · `A ÚLTIMA TRILHA / DO [ANO.]` · `DOMINGO · 13/12 · ALPHA OU BRAVO` · CTA · rodapé |

Impactos graves (sem beat): 7,9 · 9,6 · 14,0 · 15,5 · 17,5 · 19,5 · 23,5 · 28,0 · 32,0 · 36,0 · 45,0.

## 5. Pontos para o OK

1. **B-roll ausente** (`copy_45493B16…`, 38,5 s). Sem ele, o monitor do dossiê usa plano B: subida da falésia da própria abertura (0,0–2,0 s, muda) + foto-falesias.
2. **"DEDO DE DEUS · 52 M"**: pelo GPX, 52,4 m é o **Platô** (km 1,16); o Dedo de Deus está a 40 m. Proposta: `PLATÔ · 52 M` como waypoint próprio e `DEDO DE DEUS · 40 M`.
3. **COQUEIRINHO** não tem coordenada nos dados travados. Proposta: rótulo direcional `COQUEIRINHO →` na borda leste da rota (lado da baía), não como ponto do GPX. Se tiver a coordenada, uso.
4. **Áudio**: o `_base/render.py` gera trilha com `trilha.py`; como bateria/beat sintético está proibido, o render deste projeto terá mix próprio (vozes + impactos graves apenas), reaproveitando `_base/captura.js`, `efeitos.js` e o preset de exportação iOS, sem editar `_base/`.
