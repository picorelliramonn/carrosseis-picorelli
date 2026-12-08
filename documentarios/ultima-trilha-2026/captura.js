#!/usr/bin/env node
// Captura determinística (window.seek). Página recarregada a cada quadro: nenhum pixel depende do histórico.
//   node captura.js <index.html> png <t1,t2,...> <prefixo>   → PNGs 1080x1920 (previews)
//   node captura.js <index.html> mapa <arquivo.png>            → visão inteira do palco (canvas 4200x5200 em 1/4)
//   node captura.js <index.html> stream <duracao_s>            → PNGs concatenados no stdout (render)
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));

(async () => {
  const [, , html, modo, arg, saida] = process.argv;
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb", "--disable-checker-imaging", "--disable-gpu"] });
  const mapa = modo === "mapa";
  const url = "file://" + path.resolve(html) + (mapa ? "?mapa=1" : "");
  // Página nova a cada quadro: o cache de imagens reduzidas não carrega estado de um quadro para o outro.
  const shot = async (t) => {
    const ctx = await browser.newContext({ viewport: mapa ? { width: 1050, height: 1300 } : { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => { console.error("Erro na página:", e.message); process.exit(1); });
    await page.goto(url);
    await page.evaluate(() => window.ready);
    await page.evaluate((t) => window.seek(t), t);
    // Espera duas pinturas: as fotos reduzidas já decodificadas na escala final (evita cintilação entre cargas).
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const png = await page.screenshot({ type: "png" });
    await ctx.close();
    return png;
  };
  if (mapa) {
    fs.writeFileSync(arg, await shot(999));
  } else if (modo === "png") {
    const ts = arg.split(",").map(Number);
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(`${saida}-${String(i + 1).padStart(2, "0")}.png`, await shot(ts[i]));
  } else {
    const N = Math.round(Number(arg) * 30);
    for (let i = 0; i < N; i++) {
      const png = await shot(i / 30);
      if (!process.stdout.write(png)) await new Promise((r) => process.stdout.once("drain", r));
      if (i % 30 === 0) process.stderr.write(`\r  quadro ${i}/${N}`);
    }
    process.stderr.write(`\r  quadro ${N}/${N}\n`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
