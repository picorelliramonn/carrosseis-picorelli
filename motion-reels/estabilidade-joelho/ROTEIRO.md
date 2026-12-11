# Estabilidade do Joelho — Reels híbrido (vídeo real + overlays em código + 3D)
1080×1920 · 9:16 · 30 fps · 35 s · narração real do autor (sem voz de IA, sem beat sintético) · -14 LUFS, AAC-LC 48 kHz/192k, H.264 yuv420p.

## Narração v2 (texto exato, 35 s) — revisada pela evidência
| Beat | Tempo | Fala |
|---|---|---|
| B1 Hook | 0–6 s | Seu joelho entra pra dentro no agachamento ou no salto? Isso tem nome, e a causa raramente é uma só. |
| B2 Diagnóstico | 6–14 s | É o valgo dinâmico. Controle de quadril e tronco, mobilidade de tornozelo e técnica de aterrissagem entram juntos. Não é só fraqueza. |
| B3 Como avaliar | 14–21 s | Avalie antes de prescrever: step down e apoio em uma perna, de frente. Olhe joelho, pelve e tronco na descida. |
| B4 Treino | 21–29 s | No plano, força de posterior entra junto com equilíbrio, salto e aterrissagem: slide leg, flexão na bola e TRX. |
| B5 Fechamento | 29–35 s | Três ajustes: foco externo, descida controlada e carga só com técnica estável. Salva pra aplicar no próximo treino. |

(v1, substituída: atribuía o valgo a "glúteo e posterior fracos, quadríceps dominante" e mandava "priorizar o posterior".)

## Revisão científica (o que mudou e por quê)
- **Valgo dinâmico é multifatorial e depende da tarefa.** A relação entre força de quadril e valgo é conflitante:
  em adultos saudáveis, 2 estudos acharam correlação negativa, 2 positiva e 3 nenhuma (Alzahrani 2021); em mulheres,
  a associação apareceu só na aterrissagem unipodal balística, não no agachamento unipodal (Dix 2019). Força de
  tronco, amplitude de tornozelo (dorsiflexão) e ativação de glúteo máximo têm associação moderada (Sports Med 2016).
  → O roteiro não atribui mais a causa só a fraqueza muscular nem a "dominância de quadríceps".
- **Cisalhamento anterior por quadríceps** é um mecanismo de carga no LCA (plano sagital), não a causa do valgo
  (plano frontal). → No 3D do B2, o vetor vermelho de cisalhamento sai do papel de "causa"; os fatores mostrados
  passam a ser quadril/tronco, tornozelo e aterrissagem, com o valgo como vetor resultante.
- **Prevenção funciona como pacote.** Programas neuromusculares multicomponentes (equilíbrio, força, pliometria,
  técnica com feedback) reduzem lesão do LCA em ~50% (meta-análise de meta-análises, 2018). → "Priorize o posterior"
  virou "força de posterior entra junto com equilíbrio, salto e aterrissagem".
- **Relação I:Q** não tem limiar validado para liberar carga. → O item "equilibrar posterior e quadríceps antes de
  subir carga" virou "carga só com técnica estável"; a tag "Relação I:Q" sai dos overlays do B4.
- **Step down** é triagem confiável, não padrão-ouro; slide leg é de **alta** (não "máxima") ativação de posterior.
- **Foco externo**: efeito pequeno no valgo, mas consistente com aprendizagem motora; mantido como ajuste.
- Overlays numéricos (ângulos) só se medidos no próprio vídeo; sem câmera frontal adequada, sem número.

Fontes: [Alzahrani 2021](https://pubmed.ncbi.nlm.nih.gov/34300118/) · [Dix 2019](https://pubmed.ncbi.nlm.nih.gov/29859898/) ·
[Sports Med 2016](https://link.springer.com/10.1007/s40279-016-0519-8) · [PeerJ 2021 (quadril × tornozelo)](https://peerj.com/articles/11731) ·
[Meta-análise de meta-análises 2018](https://pubmed.ncbi.nlm.nih.gov/29737024/) · [Componentes críticos do treino neuromuscular 2016](https://pubmed.ncbi.nlm.nih.gov/27251898/)

## Mídia (Drive privado)
Candidatos do Media Lab: PL-2026-0029, 0041, 0042, 0043, 0044, 0045, 0095, 0096 — ver `midia.json` e
`PROXIMO-PASSO-MAC.md`. Conteúdo de cada vídeo ainda **não conferido**: o catálogo com esses IDs não foi encontrado
pelo conector do Drive nem no Notion, e os arquivos do Media Lab não têm o ID no nome.

## Planos
| Plano | Tempo | Fundo | Overlay em código |
|---|---|---|---|
| hook | 0–6 | clipe-01 (mudo, cores naturais) | eixo neutro oliva × colapso medial vermelho; título com scrim localizado |
| diag | 6–14 | 3D (joelho3d.js) sobre #0B0D0A | vista explodida, LCA/LCM/LCL, glúteos + isquiotibiais (oliva) × cisalhamento/valgo (vermelho) |
| aval | 14–21 | clipe-02 | retícula quadril–joelho–tornozelo, nível pélvico e de tronco, checklist |
| ex1/ex2/ex3 | 21–23 / 23–25 / 25–27 | clipe-03/04/05 | selo 1º/2º/3º + setas de cadeia posterior |
| bonus | 27–29 | clipe-05 (película uniforme 50%) | tarja DICA BÔNUS |
| ficha | 29–35 | #0B0D0A | 3 ajustes imediatos + CTA + assinatura |

## Ajustes de fato (v1)
- Step down unipodal: teste de triagem **confiável**, não "padrão ouro" (sem padrão-ouro clínico estabelecido para valgo dinâmico).
- Slide leg: **alta** ativação de posterior (estudos de EMG põem slide leg / flexão na bola / nórdico entre os de maior ativação; não há "máxima" única).

## Pipeline
1. `preparar.py` (a escrever quando os clipes chegarem): ffprobe (rotação/duração), extração de quadros em `.quadros/<plano>/NNNN.jpg`, quadros de controle para medir as âncoras em `cues.js`.
2. Narração: ffprobe + silencedetect + transcrição por palavra → retemporizar `cues.js` (planos, legendas, ev2).
3. `node captura.js index.html quadros 35 .frames` → render.py (voz tratada + micro-impactos sutis nas trocas de beat, -14 LUFS, TP ≤ -1 dBTP).
