# Estabilidade do Joelho — Reels híbrido (vídeo real + overlays em código + 3D)
1080×1920 · 9:16 · 30 fps · 35 s · narração real do autor (sem voz de IA, sem beat sintético) · -14 LUFS, AAC-LC 48 kHz/192k, H.264 yuv420p.

## Narração v3 (texto exato, 35 s) — evidência revisada + só exercícios que existem no acervo
| Beat | Tempo | Fala |
|---|---|---|
| B1 Hook | 0–6 s | Seu joelho entra pra dentro no agachamento ou no salto? Isso tem nome, e a causa raramente é uma só. |
| B2 Diagnóstico | 6–14 s | É o valgo dinâmico. Controle de quadril e tronco, mobilidade de tornozelo e técnica de aterrissagem entram juntos. Não é só fraqueza. |
| B3 Como avaliar | 14–21 s | Avalie antes de prescrever: apoio em uma perna, de frente. Olhe joelho, pelve e tronco no movimento. |
| B4 Treino | 21–29 s | No plano: terra unilateral, agachamento búlgaro, avanço com carga, junto com salto e aterrissagem. |
| B5 Fechamento | 29–35 s | Três ajustes: foco externo, descida controlada e carga só com técnica estável. Salva pra aplicar no próximo treino. |

v3 × v2: B3 troca "step down" por "apoio em uma perna" e B4 troca "slide leg, flexão na bola e TRX" pelos exercícios
do acervo; a dica bônus (single leg deadlift + transverse hop) sai, porque o acervo não tem transverse hop.
(v1, substituída: atribuía o valgo a "glúteo e posterior fracos, quadríceps dominante" e mandava "priorizar o posterior".)

## Compatibilidade do acervo com o roteiro (pelo catálogo do Media Lab; confirmar na folha de contato)
| PL | O que o catálogo registra | Papel proposto | Situação |
|---|---|---|---|
| 0029 | agachamento na caixa, frontal, vertical, 3,4 s | B1 0–3,2 s | apto com ressalva: o catálogo não registra joelho entrando → sem vetor de valgo sobre o atleta |
| 0095 | salto horizontal parado, lateral, 6,5 s | B1 3,2–6 s | apto com ressalva: lateral não mostra o plano frontal; só ilustra "no salto" |
| 0042 | terra unilateral com halter + equilíbrio, frontal, 23,7 s | B3 avaliação | apto com ressalva: é apoio unipodal frontal, não step down (narração ajustada) |
| 0043 | terra unilateral com miniband, lateral, 23,4 s | B4 1º | apto com ressalva: anotação branca no início → entrar depois dela |
| 0045 | agachamento búlgaro com bola + arremesso, lateral, 16,6 s | B4 2º | apto com ressalva: objeto no canto → enquadrar fora |
| 0041 | avanço caminhando com bola, lateral, 19,3 s | B4 3º | apto |
| 0096 | salto horizontal, lateral, 12,6 s | B4 salto | apto com ressalva: atleta sai do quadro → usar o início |
| 0044 | stiff unilateral + knee drive com miniband | reserva (B3/B4) | não usado na v3 |

Fora do acervo (não aparecem no Reel): slide leg curl, flexão na bola suíça, TRX, single leg step down, transverse hop,
drop jump frontal. Para voltar com eles, gravar e catalogar no Media Lab primeiro.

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

**Governança (Digital Studio, passo 1), estado em 2026-12-11:** fichas prontas no Science Lab, lidas no texto
completo (branch `claude/funny-hamilton-7d1326` do Studio): `alzahrani-2021.md` (força de quadril × valgo: associação
conflitante → sustenta "não é só fraqueza") e `sahabuddin-2021.md` (influência de quadril/tronco e tornozelo/pé; exercício
reduziu valgo em 7 de 10 estudos, metade com alto risco de viés). Pendentes (`PENDENTES.md` #9–12): Dix 2019, Sports Med
2016, meta-análise 2018 e componentes críticos 2016. **Sem ficha:** "técnica de aterrissagem" como fator do valgo
(B2) e qualquer número de redução de lesão; até a ficha existir, esse trecho fica bloqueado para o render final.

Fontes: [Alzahrani 2021](https://pubmed.ncbi.nlm.nih.gov/34300118/) · [Dix 2019](https://pubmed.ncbi.nlm.nih.gov/29859898/) ·
[Sports Med 2016](https://link.springer.com/10.1007/s40279-016-0519-8) · [PeerJ 2021 (quadril × tornozelo)](https://peerj.com/articles/11731) ·
[Meta-análise de meta-análises 2018](https://pubmed.ncbi.nlm.nih.gov/29737024/) · [Componentes críticos do treino neuromuscular 2016](https://pubmed.ncbi.nlm.nih.gov/27251898/)

## Mídia (Drive privado, catálogo do Digital Studio)
Os vídeos são localizados no Mac por `tools/media/midia.py`, que lê o catálogo oficial do Media Lab no clone privado
do picorelli-digital-studio (nome original + ID do Drive / tamanho / SHA-256, com as regras de autorização do Studio).
Este repositório é público: aqui ficam só os códigos PL e os critérios (`midia.json`). Ver `PROXIMO-PASSO-MAC.md`.

## Planos
| Plano | Tempo | Fundo | Selo | Overlay em código |
|---|---|---|---|---|
| hook / hook2 | 0–3,2 / 3,2–6 | clipe-01 (0029) / clipe-02 (0095) | ARQUIVO | linha quadril–joelho–pé "o que observar"; tag salto · aterrissagem |
| diag | 6–14 | 3D (joelho3d.js) | ESQUEMÁTICO | LCA/LCM/LCL; fatores quadril e tronco, tornozelo, aterrissagem (oliva) → valgo resultante (vermelho) |
| aval | 14–21 | clipe-03 (0042) | ARQUIVO | retícula quadril–joelho–tornozelo, nível pélvico e de tronco, checklist qualitativo |
| ex1/ex2/ex3/salto | 21–23 / 23–25 / 25–27 / 27–29 | clipe-04/05/06/07 | ARQUIVO | selo 1º/2º/3º/+ com nome do exercício |
| ficha | 29–35 | #0B0D0A | QUALITATIVO | 3 ajustes imediatos + CTA + assinatura |

## Ajustes de fato (v1)
- Step down unipodal: teste de triagem **confiável**, não "padrão ouro" (sem padrão-ouro clínico estabelecido para valgo dinâmico).
- Slide leg: **alta** ativação de posterior (estudos de EMG põem slide leg / flexão na bola / nórdico entre os de maior ativação; não há "máxima" única).

## Pipeline
1. `preparar.py` (a escrever quando os clipes chegarem): ffprobe (rotação/duração), extração de quadros em `.quadros/<plano>/NNNN.jpg`, quadros de controle para medir as âncoras em `cues.js`.
2. Narração: ffprobe + silencedetect + transcrição por palavra → retemporizar `cues.js` (planos, legendas, ev2).
3. `node captura.js index.html quadros 35 .frames` → render.py (voz tratada + micro-impactos sutis nas trocas de beat, -14 LUFS, TP ≤ -1 dBTP).
