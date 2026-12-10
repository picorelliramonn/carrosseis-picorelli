#!/usr/bin/env node
// Captura determinística de um episódio (window.seek). Página recarregada a cada quadro.
//   node captura.js <index.html> png <t1,t2,...> <prefixo>   → PNGs estáticos (previews)
//   node captura.js <index.html> stream <duracao_s>           → PNGs concatenados no stdout (render)
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../../node_modules/playwright"));

(async () => {
  const [, , html, modo, arg, prefixo] = process.argv;
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: Number(process.env.CAPTURA_ALTURA || 1920) }, deviceScaleFactor: 1 });
  const url = /^https?:\/\//.test(html) ? html : "file://" + path.resolve(html);
  const shot = async (t) => {
    await page.goto(url);
    await page.evaluate(() => window.ready);
    await page.evaluate((t) => window.seek(t), t);
    return page.screenshot({ type: "png" });
  };
  if (modo === "png") {
    const ts = arg.split(",").map(Number);
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(`${prefixo}-${String(i + 1).padStart(2, "0")}.png`, await shot(ts[i]));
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
