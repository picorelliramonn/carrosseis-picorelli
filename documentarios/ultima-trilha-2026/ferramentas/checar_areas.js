// Confere se todo texto/card visível da UI (e do dossiê no palco) fica dentro da área segura do Reels:
// x 72–960, y 250–1540. Amostra a cada 0,5 s (+ quadros de pouso). Uso: node ferramentas/checar_areas.js index.html 41.5
const path = require("path"); const { chromium } = require("playwright");
(async () => {
  const [, , html, dur] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const url = "file://" + path.resolve(html); let falhas = 0, n = 0;
  for (let t = 0; t <= Number(dur) - 1 / 30; t += 0.5) {
    await p.goto(url); await p.evaluate(() => window.ready); await p.evaluate((t) => window.seek(t), t);
    const r = await p.evaluate(() => {
      const sel = "#ui .tag, #ui .titulo, #ui .tele, #ui .card, #ui .wp, #legenda, #lock .abs, #lock .rodape, #dossie .monitor, #stGuerrilha, #stCategorias, #pAlpha, #pBravo";
      return Array.from(document.querySelectorAll(sel)).filter((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden" && Number(getComputedStyle(e).opacity) > 0.05)
        .map((e) => { const q = e.getBoundingClientRect(); return { id: e.id || e.className, x0: q.left, y0: q.top, x1: q.right, y1: q.bottom }; });
    });
    for (const q of r.filter((q) => q.y1 > 0 && q.y0 < 1920 && q.x1 > 0 && q.x0 < 1080)) {
      n++;
      if (q.x0 < 70 || q.x1 > 962 || q.y0 < 248 || q.y1 > 1542) { falhas++; console.log(`t=${t.toFixed(1)} ${q.id}: x ${q.x0.toFixed(0)}–${q.x1.toFixed(0)} y ${q.y0.toFixed(0)}–${q.y1.toFixed(0)}`); }
    }
  }
  console.log(`${n} caixas conferidas · ${falhas} fora da área segura`); await b.close();
})();
