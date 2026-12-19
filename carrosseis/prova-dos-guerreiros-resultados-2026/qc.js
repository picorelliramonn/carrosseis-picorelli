#!/usr/bin/env node
// QC dos 6 slides: lê o texto RENDERIZADO (DOM após seek) e confere, valor por valor e com nomes exatos,
//   com dados/resultados-validados.json (fonte oficial auditada). Conferência cruzada extra: reapuração das
//   fórmulas da mesa a partir de dados/placar-notion-bruto.json (só para alertar; não é fonte da arte).
// Também confere margens de 72 px, cantos direitos livres, ponto mediano, @ e tamanho mínimo de fonte.
//   node qc.js  → qc/relatorio-qc.json + resumo no terminal (código de saída 1 se houver falha)
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));
const D = (f) => path.join(__dirname, f);

// ---------- (a) FONTE OFICIAL: JSON auditado (lido direto, sem passar pelo converter.py) ----------
const A = JSON.parse(fs.readFileSync(D("dados/resultados-validados.json"), "utf8"));
const penal = (s) => (s ? "+" + String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0") : "0");
const porCol = (l, k = "colocacao") => [...l].sort((x, y) => x[k] - y[k]);
const esperado = {
  "slide-02": porCol(A.prova1).map((r) => ({ col: r.colocacao + "º", equipe: r.equipe, tempo: r.tempo, pontos: String(r.pontos) })),
  "slide-03": porCol(A.prova2).map((r) => ({ col: r.colocacao + "º", equipe: r.equipe, tempo_bruto: r.tempo_bruto, penalidade: penal(r.penalidade_segundos), tempo_ajustado: r.tempo_ajustado, pontos: String(r.pontos) })),
  "slide-04": porCol(A.prova3).map((r) => ({ col: r.colocacao + "º", equipe: r.equipe, tempo: r.tempo, pontos: String(r.pontos) })),
  "slide-05": porCol(A.prova4).map((r) => ({ col: r.colocacao + "º", equipe: r.equipe, tempo_corrida: r.tempo_corrida, burpees: String(r.burpees_validos), tempo_ajustado: r.tempo_ajustado, pontos: String(r.pontos) })),
  "slide-06": porCol(A.classificacao_geral, "posicao").map((r) => ({ col: r.posicao + "º", equipe: r.equipe, p1: String(r.pontos_provas[0]), p2: String(r.pontos_provas[1]), p3: String(r.pontos_provas[2]), p4: String(r.pontos_provas[3]), total: String(r.total) })),
  "slide-07": porCol(A.classificacao_geral, "posicao").filter((r) => r.posicao <= 3).map((r) => ({ col: r.posicao + "º", equipe: r.equipe, total: String(r.total) })),
  "slide-01": null,
};
// Desempate homologado: a ordem da tela deve seguir dados/homologacao-desempate.json.
const H = JSON.parse(fs.readFileSync(D("dados/homologacao-desempate.json"), "utf8"));
H.ordem_300.forEach((h) => { const g = A.classificacao_geral.find((r) => r.equipe === h.equipe); if (!g || g.posicao !== h.posicao || g.total !== h.total) throw new Error("homologação diverge do JSON auditado: " + h.equipe); });
// Nota de penalidades do slide 03: motivo e valor de cada equipe penalizada, conforme a fonte auditada.
const notaP2 = A.prova2.filter((r) => r.penalidade_segundos > 0).map((r) => `${r.equipe}: ${penal(r.penalidade_segundos)} por ${r.motivo_penalidade}.`);
const capa = { campea: A.classificacao_geral.find((r) => r.posicao === 1).equipe, campea_total: String(A.classificacao_geral.find((r) => r.posicao === 1).total) };

// ---------- (b) conferência cruzada: reapuração das fórmulas da mesa a partir do placar bruto ----------
const bruto = JSON.parse(fs.readFileSync(D("dados/placar-notion-bruto.json"), "utf8"));
const PTS = bruto.regras.pontos_por_colocacao;
const seg = (s) => { const [m, x] = s.split(":").map(Number); return m * 60 + x; };
const mmss = (t) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
// O placar bruto do Notion lançou a penalidade de conduta de Ninguém é de Ferro como 30 "contatos" (= 300 s);
// o tempo em segundos confere com a fonte corrigida (motivo: conduta inadequada).
const eq = bruto.equipes.map((e) => ({ equipe: e.equipe, p1: seg(e.p1), p2: seg(e.p2_bruto) + 10 * e.p2_contatos, p3: seg(e.p3), p4: Math.max(0, seg(e.p4_corrida) - e.p4_burpees) }));
const col = (k, x) => 1 + eq.filter((o) => o[k] < x[k]).length;
eq.forEach((x) => ["p1", "p2", "p3", "p4"].forEach((k) => { x[k + "c"] = col(k, x); x[k + "p"] = PTS[x[k + "c"] - 1]; }));
eq.forEach((x) => (x.total = x.p1p + x.p2p + x.p3p + x.p4p));
const cruz = [];
const nk = (s) => s.toLowerCase();
const achar = (nome) => eq.find((x) => nk(x.equipe) === nk(nome));
const cmp = (rot, a, b) => { if (String(a) !== String(b)) cruz.push(`${rot}: auditado=${a} reapurado=${b}`); };
A.prova1.forEach((r) => { const x = achar(r.equipe); cmp(r.equipe + " P1 tempo", r.tempo, mmss(x.p1)); cmp(r.equipe + " P1 col", r.colocacao, x.p1c); cmp(r.equipe + " P1 pts", r.pontos, x.p1p); });
A.prova2.forEach((r) => { const x = achar(r.equipe); cmp(r.equipe + " P2 ajust", r.tempo_ajustado, mmss(x.p2)); cmp(r.equipe + " P2 col", r.colocacao, x.p2c); cmp(r.equipe + " P2 pts", r.pontos, x.p2p); });
A.prova3.forEach((r) => { const x = achar(r.equipe); cmp(r.equipe + " P3 tempo", r.tempo, mmss(x.p3)); cmp(r.equipe + " P3 col", r.colocacao, x.p3c); cmp(r.equipe + " P3 pts", r.pontos, x.p3p); });
A.prova4.forEach((r) => { const x = achar(r.equipe); cmp(r.equipe + " P4 ajust", r.tempo_ajustado, mmss(x.p4)); cmp(r.equipe + " P4 col", r.colocacao, x.p4c); cmp(r.equipe + " P4 pts", r.pontos, x.p4p); });
A.classificacao_geral.forEach((r) => { const x = achar(r.equipe); cmp(r.equipe + " total", r.total, x.total); cmp(r.equipe + " soma", r.total, r.pontos_provas.reduce((a, b) => a + b, 0)); });

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const rel = { data: new Date().toISOString().slice(0, 10), fonte: "dados/resultados-validados.json (auditoria 19/12/2026)", conferencia_cruzada: cruz.length ? cruz : "ok: 0 divergências entre o JSON auditado e a reapuração do placar bruto", slides: {} };
  let falhas = 0;
  for (const s of ["slide-01", "slide-02", "slide-03", "slide-04", "slide-05", "slide-06", "slide-07"]) {
    await page.goto("file://" + D(`slides/${s}.html`));
    await page.evaluate(() => window.ready);
    await page.evaluate(() => window.seek(0));
    const info = await page.evaluate(() => {
      const linhas = [...document.querySelectorAll("[data-qc-row]")].map((tr) => {
        const o = {};
        tr.querySelectorAll("[data-qc]").forEach((c) => (o[c.dataset.qc] = c.textContent.trim()));
        return o;
      });
      const textos = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode;
        if (!n.textContent.trim() || n.parentElement.closest("script,style,title")) continue;
        const r = document.createRange(); r.selectNodeContents(n);
        const b = r.getBoundingClientRect();
        textos.push({ t: n.textContent.trim(), x0: b.left, y0: b.top, x1: b.right, y1: b.bottom, fs: parseFloat(getComputedStyle(n.parentElement).fontSize) });
      }
      const imgs = [...document.querySelectorAll("img.lockup")].map((i) => { const b = i.getBoundingClientRect(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; });
      const capa = {};
      document.querySelectorAll('.capa-c [data-qc]').forEach((n) => (capa[n.dataset.qc] = n.textContent.trim()));
      return { capa, linhas, textos, imgs, titulo: (document.querySelector('[data-qc="titulo"]') || {}).textContent };
    });
    const r = { erros: [], linhas: info.linhas.length, min_fonte_px: Math.min(...info.textos.map((t) => t.fs)) };
    // números x reapuração
    if (esperado[s]) {
      const exp = esperado[s];
      if (info.linhas.length !== exp.length) r.erros.push(`linhas ${info.linhas.length} != ${exp.length}`);
      exp.forEach((e, i) => Object.keys(e).forEach((k) => {
        const v = (info.linhas[i] || {})[k];
        if (v !== e[k]) r.erros.push(`linha ${i + 1} ${k}: tela="${v}" esperado="${e[k]}"`);
      }));
      r.valores_conferidos = exp.length * Object.keys(exp[0]).length;
    }
    if (s === "slide-03") { const nota = await page.evaluate(() => document.querySelector(".nota").innerText.replace(/\s+/g, " ")); notaP2.forEach((x) => { if (!nota.includes(x)) r.erros.push("nota P2 sem: " + x); }); if (/30 contatos|contatos \(\+05:00\)/.test(nota)) r.erros.push("nota P2 com justificativa antiga"); r.valores_conferidos += notaP2.length; }
    if (s === "slide-01") { for (const k of Object.keys(capa)) if (info.capa[k] !== capa[k]) r.erros.push(`capa ${k}: tela="${info.capa[k]}" esperado="${capa[k]}"`); r.valores_conferidos = 2; }
    // texto proibido
    const todo = info.textos.map((t) => t.t).join(" ");
    if (todo.includes("·")) r.erros.push("ponto mediano na arte");
    if (todo.includes("@")) r.erros.push("@ na arte");
    // margens e cantos
    const caixas = [...info.textos, ...info.imgs];
    caixas.forEach((b) => {
      if (b.x0 < 71.5 || b.y0 < 71.5 || b.x1 > 1008.5 || b.y1 > 1278.5) r.erros.push(`fora da margem de 72 px: "${b.t || "lockup"}" [${b.x0.toFixed(0)},${b.y0.toFixed(0)},${b.x1.toFixed(0)},${b.y1.toFixed(0)}]`);
      if (b.x1 > 880 && b.y0 < 110) r.erros.push(`canto superior direito ocupado: "${b.t || "lockup"}"`);
      if (b.x1 > 820 && b.y1 > 1160) r.erros.push(`canto inferior direito ocupado: "${b.t || "lockup"}"`);
    });
    if (r.min_fonte_px < 15) r.erros.push(`fonte mínima ${r.min_fonte_px}px < 15px`);
    falhas += r.erros.length;
    rel.slides[s] = r;
  }
  await browser.close();
  falhas += cruz.length;
  fs.mkdirSync(D("qc"), { recursive: true });
  fs.writeFileSync(D("qc/relatorio-qc.json"), JSON.stringify(rel, null, 2) + "\n");
  for (const [s, r] of Object.entries(rel.slides)) console.log(`${s}: ${r.erros.length ? "FALHA" : "OK"}  linhas=${r.linhas} valores=${r.valores_conferidos || 0} fonte_min=${r.min_fonte_px}px` + (r.erros.length ? "\n   " + r.erros.join("\n   ") : ""));
  console.log("Conferência cruzada:", Array.isArray(rel.conferencia_cruzada) ? rel.conferencia_cruzada.join("; ") : rel.conferencia_cruzada, "| falhas:", falhas);
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
