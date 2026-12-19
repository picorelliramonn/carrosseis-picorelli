#!/usr/bin/env node
// Captura determinística dos slides 1080x1350 (window.seek). Página recarregada a cada quadro.
//   node captura.js <slide.html> png <t1,t2,...> <arq1.png,arq2.png,...>  → previews
//   node captura.js <slide.html> stream <duracao_s>                       → PNGs concatenados no stdout
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));

(async () => {
  const [, , html, modo, arg, saidas] = process.argv;
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  const url = "file://" + path.resolve(html);
  const shot = async (t) => {
    await page.goto(url);
    await page.evaluate(() => window.ready);
    await page.evaluate((t) => window.seek(t), t);
    return page.screenshot({ type: "png" });
  };
  if (modo === "png") {
    const ts = arg.split(",").map(Number), nomes = saidas.split(",");
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(nomes[i], await shot(ts[i]));
  } else {
    const N = Math.round(Number(arg) * 30);
    for (let i = 0; i < N; i++) {
      const png = await shot(i / 30);
      if (!process.stdout.write(png)) await new Promise((r) => process.stdout.once("drain", r));
    }
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
