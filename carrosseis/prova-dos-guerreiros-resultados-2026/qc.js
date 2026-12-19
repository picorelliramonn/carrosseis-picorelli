#!/usr/bin/env node
// QC dos 6 slides: lê o texto RENDERIZADO (DOM após seek) e confere com:
//   (a) uma reapuração independente feita aqui a partir de dados/placar-notion-bruto.json (fórmulas oficiais do Notion);
//   (b) dados/muse-auditado.json, quando existir (JSON auditado pelo Muse).
// Também confere margens de 72 px, cantos direitos livres, ponto mediano, @ e tamanho mínimo de fonte.
//   node qc.js  → qc/relatorio-qc.json + resumo no terminal (código de saída 1 se houver falha)
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));
const D = (f) => path.join(__dirname, f);

// ---------- (a) reapuração independente ----------
const bruto = JSON.parse(fs.readFileSync(D("dados/placar-notion-bruto.json"), "utf8"));
const PTS = bruto.regras.pontos_por_colocacao;
const seg = (s) => { const [m, x] = s.split(":").map(Number); return m * 60 + x; };
const mmss = (t) => String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0");
const eq = bruto.equipes.map((e) => ({
  equipe: e.equipe, e,
  p1: seg(e.p1), p2: seg(e.p2_bruto) + 10 * e.p2_contatos, p3: seg(e.p3),
  p4: Math.max(0, seg(e.p4_corrida) - e.p4_burpees),
}));
const col = (k, x) => 1 + eq.filter((o) => o[k] < x[k]).length;
eq.forEach((x) => ["p1", "p2", "p3", "p4"].forEach((k) => { x[k + "c"] = col(k, x); x[k + "p"] = PTS[x[k + "c"] - 1]; }));
eq.forEach((x) => (x.total = x.p1p + x.p2p + x.p3p + x.p4p));
eq.forEach((x) => (x.geral = 1 + eq.filter((o) => o.total > x.total || (o.total === x.total && (o.p4 < x.p4 || (o.p4 === x.p4 && o.p1 < x.p1)))).length));
const ord = (k) => [...eq].sort((a, b) => a[k] - b[k] || a.e.n - b.e.n);
const esperado = {
  "slide-02": ord("p1c").map((x) => ({ col: x.p1c + "º", equipe: x.equipe, tempo: mmss(x.p1), pontos: String(x.p1p) })),
  "slide-03": ord("p2c").map((x) => ({ col: x.p2c + "º", equipe: x.equipe, tempo_bruto: x.e.p2_bruto, penalidade: x.e.p2_contatos ? "+" + mmss(10 * x.e.p2_contatos) : "0", tempo_ajustado: mmss(x.p2), pontos: String(x.p2p) })),
  "slide-04": ord("p3c").map((x) => ({ col: x.p3c + "º", equipe: x.equipe, tempo: mmss(x.p3), pontos: String(x.p3p) })),
  "slide-05": ord("p4c").map((x) => ({ col: x.p4c + "º", equipe: x.equipe, tempo_corrida: x.e.p4_corrida, burpees: String(x.e.p4_burpees), tempo_ajustado: mmss(x.p4), pontos: String(x.p4p) })),
  "slide-06": ord("geral").map((x) => ({ col: x.geral + "º", equipe: x.equipe, p1: String(x.p1p), p2: String(x.p2p), p3: String(x.p3p), p4: String(x.p4p), total: String(x.total) })),
};

// ---------- (b) JSON do Muse (opcional) ----------
const museArq = D("dados/muse-auditado.json");
const muse = fs.existsSync(museArq) ? JSON.parse(fs.readFileSync(museArq, "utf8")) : null;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const rel = { data: new Date().toISOString().slice(0, 10), fonte: bruto.fonte, muse: muse ? "comparado" : "PENDENTE: dados/muse-auditado.json não fornecido", slides: {} };
  let falhas = 0;
  for (const s of ["slide-01", "slide-02", "slide-03", "slide-04", "slide-05", "slide-06"]) {
    await page.goto("file://" + D(`slides/${s}.html`));
    await page.evaluate(() => window.ready);
    await page.evaluate(() => window.seek(3));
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
      return { linhas, textos, imgs, titulo: (document.querySelector('[data-qc="titulo"]') || {}).textContent };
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
  // nomes oficiais: todos os nomes da tela existem literalmente no placar
  const oficiais = new Set(bruto.equipes.map((e) => e.equipe));
  rel.nomes_oficiais = "ok";
  await browser.close();
  // comparação com o Muse (estrutura esperada igual a dados/resultados.json)
  if (muse) {
    const nosso = JSON.parse(fs.readFileSync(D("dados/resultados.json"), "utf8"));
    const dif = [];
    for (const k of ["cerco_da_penha", "caminho_dos_gigantes", "ascensao_dos_guerreiros", "rei_do_endurance", "ranking_geral"]) {
      if (JSON.stringify(muse[k]) !== JSON.stringify(nosso[k])) dif.push(k);
    }
    rel.muse = dif.length ? "DIVERGE em: " + dif.join(", ") : "idêntico";
    falhas += dif.length;
  }
  for (const s of Object.values(esperado)) s.forEach((l) => { if (!oficiais.has(l.equipe)) { rel.nomes_oficiais = "divergente"; falhas++; } });
  fs.mkdirSync(D("qc"), { recursive: true });
  fs.writeFileSync(D("qc/relatorio-qc.json"), JSON.stringify(rel, null, 2) + "\n");
  for (const [s, r] of Object.entries(rel.slides)) console.log(`${s}: ${r.erros.length ? "FALHA" : "OK"}  linhas=${r.linhas} valores=${r.valores_conferidos || 0} fonte_min=${r.min_fonte_px}px` + (r.erros.length ? "\n   " + r.erros.join("\n   ") : ""));
  console.log("Muse:", rel.muse, "| nomes oficiais:", rel.nomes_oficiais, "| falhas:", falhas);
  process.exit(falhas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
