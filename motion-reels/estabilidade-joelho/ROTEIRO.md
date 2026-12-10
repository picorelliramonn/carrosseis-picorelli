# Estabilidade do Joelho — Reels híbrido (vídeo real + overlays em código + 3D)
1080×1920 · 9:16 · 30 fps · 35 s · narração real do autor (sem voz de IA, sem beat sintético) · -14 LUFS, AAC-LC 48 kHz/192k, H.264 yuv420p.

## Narração (texto exato, 35 s)
| Beat | Tempo | Fala |
|---|---|---|
| B1 Hook | 0–6 s | Seu joelho entra pra dentro no agachamento ou no salto? O problema não é só o joelho. |
| B2 Diagnóstico | 6–14 s | Isso é valgo dinâmico: falha de estabilização. Ligamento segura a estrutura; quem controla o movimento é o músculo. Glúteo e posterior fracos, quadríceps dominante. |
| B3 Como avaliar | 14–21 s | Avalie antes de prescrever: step down unipodal e apoio em uma perna. Olhe a descida, o quadril e o tronco. |
| B4 Top 3 | 21–29 s | Priorize o posterior: slide leg, flexão na bola e elevação pélvica no TRX. Bônus: terra unipodal e saltos multidirecionais. |
| B5 Fechamento | 29–35 s | Três ajustes: foco externo, controle excêntrico e posterior equilibrado antes da carga. Salva pra aplicar no próximo treino. |

## Planos
| Plano | Tempo | Fundo | Overlay em código |
|---|---|---|---|
| hook | 0–6 | clipe-01 (mudo, cores naturais) | eixo neutro oliva × colapso medial vermelho; título com scrim localizado |
| diag | 6–14 | 3D (joelho3d.js) sobre #0B0D0A | vista explodida, LCA/LCM/LCL, glúteos + isquiotibiais (oliva) × cisalhamento/valgo (vermelho) |
| aval | 14–21 | clipe-02 | retícula quadril–joelho–tornozelo, nível pélvico e de tronco, checklist |
| ex1/ex2/ex3 | 21–23 / 23–25 / 25–27 | clipe-03/04/05 | selo 1º/2º/3º + setas de cadeia posterior (relação I:Q) |
| bonus | 27–29 | clipe-05 (película uniforme 50%) | tarja DICA BÔNUS |
| ficha | 29–35 | #0B0D0A | 3 ajustes imediatos + CTA + assinatura |

## Ajustes de fato (checados)
- Step down unipodal: teste de triagem **confiável**, não "padrão ouro" (sem padrão-ouro clínico estabelecido para valgo dinâmico).
- Slide leg: **alta** ativação de posterior (estudos de EMG põem slide leg / flexão na bola / nórdico entre os de maior ativação; não há "máxima" única).

## Pipeline
1. `preparar.py` (a escrever quando os clipes chegarem): ffprobe (rotação/duração), extração de quadros em `.quadros/<plano>/NNNN.jpg`, quadros de controle para medir as âncoras em `cues.js`.
2. Narração: ffprobe + silencedetect + transcrição por palavra → retemporizar `cues.js` (planos, legendas, ev2).
3. `node captura.js index.html quadros 35 .frames` → render.py (voz tratada + micro-impactos sutis nas trocas de beat, -14 LUFS, TP ≤ -1 dBTP).
