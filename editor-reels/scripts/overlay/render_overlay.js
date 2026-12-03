#!/usr/bin/env node
// Renderiza um overlay HTML (window.seek) como sequência PNG com transparência (alpha).
// Uso: node render_overlay.js <template.html> <params.json> <saida_dir> <duracao_s>
// Também grava <saida_dir>/caixas.json com as caixas (.box) para checar as áreas seguras.
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../../node_modules/playwright"));

(async () => {
  const [, , tpl, paramsFile, outDir, durArg] = process.argv;
  const dur = Number(durArg), FPS = 30, N = Math.round(dur * FPS);
  const params = Object.assign(JSON.parse(fs.readFileSync(paramsFile, "utf8")), { dur });
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--force-color-profile=srgb"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.addInitScript((p) => { window.PARAMS = p; }, params);
  const url = "file://" + path.resolve(tpl);
  for (let i = 0; i < N; i++) {
    await page.goto(url);                                     // recarrega: pixel depende só de t
    await page.evaluate(() => window.ready);
    await page.evaluate((t) => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(outDir, String(i).padStart(5, "0") + ".png"), omitBackground: true });
  }
  // Caixas no meio do overlay (tudo visível) para validar as áreas seguras.
  await page.goto(url); await page.evaluate(() => window.ready); await page.evaluate((t) => window.seek(t), dur * 0.5);
  const caixas = await page.evaluate(() => [...document.querySelectorAll(".box")].map((e) => {
    const r = e.getBoundingClientRect(); return { id: e.id, x0: r.left, y0: r.top, x1: r.right, y1: r.bottom };
  }));
  fs.writeFileSync(path.join(outDir, "caixas.json"), JSON.stringify(caixas));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
