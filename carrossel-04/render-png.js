#!/usr/bin/env node
// Carrossel 04: renderiza cada slides/slide-XX.html em slide-XX.png (1080x1350, 4:5).
//   node Carrossel 04/render-png.js            → todos
//   node Carrossel 04/render-png.js 01 03      → só os indicados
const path = require("path"), fs = require("fs");
const { chromium } = require(path.join(__dirname, "../node_modules/playwright"));
(async () => {
  const dir = path.join(__dirname, "slides");
  const pedidos = process.argv.slice(2);
  const arqs = fs.readdirSync(dir).filter((f) => /^slide-\d+\.html$/.test(f)).filter((f) => !pedidos.length || pedidos.some((n) => f.includes(n))).sort();
  const b = await chromium.launch({ args: ["--force-color-profile=srgb", "--disable-lcd-text"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  for (const f of arqs) {
    await p.goto("file://" + path.join(dir, f));
    await p.evaluate(() => document.fonts.ready);
    const out = path.join(__dirname, f.replace(".html", ".png"));
    await p.screenshot({ path: out, clip: { x: 0, y: 0, width: 1080, height: 1350 } });
    console.log("ok", path.relative(process.cwd(), out));
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
