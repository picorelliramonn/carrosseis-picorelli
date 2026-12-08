#!/usr/bin/env node
// Captura determinística do reel (window.seek). Página recarregada a cada quadro.
//   node captura.js <index.html> png <t1,t2,...|palco> <saida1.png,saida2.png,...>   → previews
//   node captura.js <index.html> stream <duracao_s>                                  → PNGs no stdout (render)
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

(async () => {
  const [, , html, modo, arg, saidas] = process.argv;
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb", "--allow-file-access-from-files"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { console.error("ERRO NA PÁGINA:", e.message); process.exitCode = 1; });
  const url = "file://" + path.resolve(html);
  const shot = async (t) => {
    await page.goto(url);
    await page.evaluate(() => window.ready);
    if (t === "palco") await page.evaluate(() => window.seekPalco());
    else await page.evaluate((t) => window.seek(t), t);
    return page.screenshot({ type: "png" });
  };
  if (modo === "png") {
    const ts = arg.split(","), out = saidas.split(",");
    for (let i = 0; i < ts.length; i++) fs.writeFileSync(out[i], await shot(ts[i] === "palco" ? "palco" : Number(ts[i])));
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
