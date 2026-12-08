# PORTÃO 1 — Plano do filme · Picorelli Adventure — A Última Trilha do Ano (2026)

Reels 9:16 · 1080×1920 · 30 fps · **53,96 s** (narração 52,46 s + 1,5 s de respiro/lockup).

## 1. Arquivos encontrados

**01-narracao/**
- `narracao.m4a`: AAC 48 kHz estéreo · **52,458 s** · -18,7 LUFS integrado (a mixagem final vai para -14 LUFS).
- `transcricao.json`: faster-whisper `medium`, tempo por palavra (base do `cues.json`).

**02-fotos-reais/** (12 fotos JPEG, nenhuma `.heic` para converter)

| Arquivo | Conteúdo | Tamanho |
|---|---|---|
| campo-01-travessia-alagado-mochila | atleta de costas, mochila camuflada, água na mata | 1290×2293 |
| campo-02-briefing-areia-close | treinador risca o percurso na areia (P&B) | 1717×2576 |
| campo-03-travessia-alagado-fila | fila atravessando o alagado | 1284×2282 |
| campo-04-briefing-areia-grupo | briefing na areia, equipe em volta | 1717×2576 |
| campo-05-briefing-turma-agachada | turma grande agachada nas instruções | 2576×1717 |
| campo-06-fala-treinador | treinador falando na roda | 2576×1717 |
| campo-07-treinador-mata | treinador suado na mata | 1717×2576 |
| foto-aerea | praia e coqueiral vistos de cima (Coqueirinho) | 1080×1920 |
| foto-falesia | falésia vermelha e mar | 1014×1440 |
| foto-grupo | turma reunida sob a tenda | 563×1000 |
| foto-mirante | mirante da falésia | 1080×1920 |
| foto-placas | placa "A natureza em si…" no mirante | 1142×1440 |

- Rota: **sem `.gpx` nem print**. O traçado Tabatinga → Coqueirinho é redesenhado de forma aproximada e marcado no mapa como "TRAÇADO APROXIMADO".

**03-referencias-de-estilo/**: vazia.

## 2. Transcrição (correções no texto da legenda)

> Um ano inteiro de treino passa rápido. Foram meses de asfalto, ritmo, planilha e rotina, mas tem um esforço que o relógio sozinho não mede. É quando o terreno muda. Quando a inclinação exige perna, a trilha exige atenção e o grupo anda no mesmo passo. No dia 13 de dezembro, neste domingo, a Picorelli Adventure fecha o calendário de 2026. São de 6 a 8 quilômetros, na saída de Tabatinga, em sentido a Coqueirinho: Dedo de Deus, mata aberta, falésias, off-road, um trecho de pedras, subidas e muita técnica. A última trilha do ano. O mapa já está aberto. Chama no Direct para garantir sua vaga.

- O Whisper ouviu "Picorela de Ventura"; a legenda usa **PICORELLI ADVENTURE**.
- 13/12/2026 cai mesmo num domingo (conferido).

## 3. Palco cartográfico (canvas 4200×5200)

Câmera = um único wrapper `translate(x, y) scale(z)`. As coordenadas abaixo são o **centro da viewport no canvas**; z = 1 é 1:1 (a viewport cobre 1080×1920 px do canvas).

| Zona | Centro no canvas | Conteúdo |
|---|---|---|
| A · Carimbo | (2100, 700) | curvas de nível, grade, coordenadas aproximadas de Coqueirinho/Conde-PB (7°18′ S · 34°48′ O), selo PICORELLI ADVENTURE · 2026 |
| B · Arquivo do ano | faixa y 1400–3200 | B1 campo-06 (900, 1450) · B2 campo-05 (1800, 1650) · B3 foto-grupo (2700, 1500) · B4 campo-07 (3400, 1950) · B5 campo-01 (3300, 2750) · B6 campo-03 (2500, 2950) · B7 campo-02 (1600, 2850) · B8 campo-04 (800, 3150), ligadas por linhas tracejadas |
| D · Dossiê | (900, 3950) | cartão de briefing: 13/12 · 05:00 · COQUEIRINHO · 6 A 8 KM · EM FALÉSIAS |
| C · Rota | (1900, 4000) → (3800, 4800) | Tabatinga → Dedo de Deus → mata aberta → falésias (foto-falesia cravada) → pedras/subidas → Coqueirinho (foto-aerea + foto-mirante); altimetria embaixo (2800, 4950) |
| E · Lockup | camada de tela sobre o mapa inteiro | título, CTA e assinatura dentro da área segura |

## 4. Plano contínuo

Os gestos pousam na palavra; o movimento começa cerca de 2 quadros (0,067 s) antes. Câmera em `power2.inOut`; chegadas em `ease-out`.

| Tempo | Trecho exato da narração | Câmera (x, y, z) | Objeto em foco | Gesto SVG na palavra |
|---|---|---|---|---|
| 0,00–3,30 | "Um ano inteiro de treino passa rápido." | (2100, 700, 1,00 → 1,06) push-in lento | A · carimbo da expedição | curvas de nível já visíveis no quadro 0; coordenadas decodificam em 0,78; selo **PICORELLI ADVENTURE · 2026** crava em "ano" (1,44); tique do contador de dias corre até "rápido" (2,98) |
| 3,30–4,40 | (respiro) | viagem A → B1 (900, 1450, 0,95) | trajeto sobre o mapa | linha tracejada se desenha à frente da câmera |
| 4,40–9,10 | "Foram meses de asfalto, ritmo, planilha e rotina," | B1 → B2 → B3: (900, 1450) → (1800, 1650) → (2700, 1500), z 0,95 | campo-06, campo-05, foto-grupo | etiquetas técnicas cravam na palavra: ASFALTO (5,20) · RITMO (6,52) · PLANILHA (7,46) · ROTINA (8,28), cada uma presa numa foto com cantoneira |
| 9,10–12,20 | "mas tem um esforço que o relógio sozinho não mede." | B4 (3400, 1950, 0,95 → 1,25) zoom no rosto/pulso | campo-07 treinador na mata | sublinhado em "esforço" (9,90); círculo riscado no relógio do pulso em "relógio" (10,58); traço cortando "--:--" em "não mede" (11,28) |
| 12,20–14,50 | "É quando o terreno muda." | B4 → B5 (3300, 2750, 1,00) | campo-01 travessia na água | em "muda" (13,50) a grade urbana dá lugar a curvas de nível mais densas, um pulso grave no mapa |
| 14,50–16,80 | "Quando a inclinação exige perna," | B5 → B6 (2500, 2950, 1,00) | campo-03 fila no alagado | seta em rampa sobe junto com "inclinação" (15,00); sublinhado em "perna" (15,90) |
| 16,80–18,70 | "a trilha exige atenção" | B6 → B7 (1600, 2850, 1,10) | campo-02 risco na areia | círculo riscado sobre o desenho na areia em "atenção" (18,10) |
| 18,70–21,60 | "e o grupo anda no mesmo passo." | B7 → B8 (800, 3150, 1,00) e recuo para (1800, 2300, 0,55) | campo-04 e o arquivo inteiro | em "grupo" (19,34) as linhas tracejadas ligam as 8 fotos; em "mesmo passo" (20,22–20,58) um pulso único corre por todas |
| 21,60–28,90 | "No dia 13 de dezembro, neste domingo, a Picorelli Adventure fecha o calendário de 2026." | D (900, 3950, 1,00) | dossiê técnico | [13/12] crava em "13" (22,34); DEZEMBRO em 23,02; [DOMINGO] em 24,30; [05:00] em 25,10; carimbo FECHA O CALENDÁRIO 2026 trava em "2026" (27,66) |
| 28,90–33,40 | "São de 6 a 8 quilômetros, na saída de Tabatinga," | D → início da rota (1900, 4000, 0,85) | [6 A 8 KM] e waypoint Tabatinga | [6 A 8 KM] em "6" (30,42), números em tabular-nums; ponto TABATINGA acende em "Tabatinga" (33,50) |
| 33,40–36,10 | "em sentido a Coqueirinho:" | panorâmica rápida até (3800, 4800, 0,70) e volta | destino | rota-fantasma tracejada se projeta; bandeira COQUEIRINHO crava em "Coqueirinho" (35,68) |
| 36,10–45,00 | "Dedo de Deus, mata aberta, falésias, off-road, um trecho de pedras, subidas e muita técnica." | câmera acompanha a ponta do traçado (2400, 4100) → (3800, 4750), z 0,80 | rota se riscando ao vivo + altimetria | `stroke-dashoffset` avança; waypoints acendem: DEDO DE DEUS (36,40) · MATA ABERTA (38,16) · FALÉSIAS (39,78, foto-falesia entra em foco) · OFF-ROAD (40,72) · PEDRAS (42,82) · SUBIDAS (43,24, pico da altimetria) · TÉCNICA (44,26) |
| 45,00–48,70 | "A última trilha do ano. O mapa já está aberto." | pull-out contínuo (3000, 3600, 0,80) → (2100, 2600, 0,257) | o mapa inteiro conectado | título **A ÚLTIMA TRILHA DO ANO** trava em "última" (46,24); em "aberto" (48,70) a rota inteira fecha com um pulso |
| 48,70–52,46 | "Chama no Direct para garantir sua vaga." | parada em (2100, 2600, 0,257) | lockup | [VAGAS LIMITADAS] crava em "chama" (49,44); CHAMA NO DIRECT em "direct" (49,92); assinatura PICORELLI ADVENTURE \| PICORELLI ASSESSORIA ESPORTIVA em "vaga" (51,50) |
| 52,46–53,96 | (respiro) | parada | lockup | nada se move (cauda estática para o loop) |

## 5. Legendas (mudo)

Blocos de 2 a 4 palavras com `clipReveal`, ancorados na janela segura da viewport (topo 250 px, base 380 px, direita 120 px). O texto segue a transcrição corrigida da seção 2.

## 6. Pendências para confirmar

1. **Rota:** sem `.gpx` ou print, o traçado é aproximado. Se você mandar o print, redesenho fielmente.
2. **Waypoints com horário:** o briefing traz "ponto de encontro → posto da entrada de Jacumã → 04:30 → chegada 04:50", mas a narração fala de Tabatinga → Coqueirinho. Proposta: no dossiê, ENCONTRO 04:30 · POSTO ENTRADA DE JACUMÃ · CHEGADA 04:50 · SAÍDA 05:00; na rota, os pontos da narração.
3. **Coordenadas:** aproximadas de Coqueirinho (7°18′ S · 34°48′ O) até vir o ponto exato.
