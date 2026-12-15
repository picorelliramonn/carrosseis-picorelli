#!/usr/bin/env node
// Captura os 6 cards estáticos (1080x1920) → card-01.png … card-06.png + prancha.png (contato 3×2).
//   node motion-reels/scientific-motion/ep01-quadril-core/cards/captura-cards.js
// Cards 1, 2, 3 e 6: cards.html. Cards 4 e 5: cenas 3D (../3d/cena.html), no estado final de cada ato.
// Requer `npm install` em ../3d (Three.js r180).
const path = require("path"), fs = require("fs"), { execFileSync } = require("child_process");
let pw; try { pw = require(path.join(__dirname, "../../../../node_modules/playwright")); } catch { pw = require("playwright"); }
const { chromium } = pw;
const nome = (i) => path.join(__dirname, `card-${String(i).padStart(2, "0")}.png`);
(async () => {
  const browser = await chromium.launch({ args: ["--force-color-profile=srgb", "--disable-lcd-text"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (const i of [1, 2, 3, 6]) {
    await page.goto("file://" + path.join(__dirname, "cards.html") + "?card=" + i);
    await page.evaluate(() => window.ready);
    await page.screenshot({ path: nome(i) });
  }
  // 3D: quadro de pouso de cada ato (todas as zonas e o pulso completos)
  for (const ato of [4, 5]) {
    const pref = path.join(__dirname, `.tmp-3d-${ato}`);
    execFileSync(process.execPath, [path.join(__dirname, "../3d/captura-3d.cjs"), String(ato), "png", ({ 4: "11.9", 5: "8.9" })[ato], pref], { stdio: "inherit" });
    fs.renameSync(`${pref}-01.png`, nome(ato));
  }
  // prancha 3×2 (540x960 por card)
  const imgs = [1, 2, 3, 4, 5, 6].map((i) => `<img src="file://${nome(i)}">`).join("");
  await page.setViewportSize({ width: 1620, height: 1920 });
  await page.setContent(`<style>body{margin:0;display:grid;grid-template-columns:repeat(3,540px);background:#0B0D0A}img{width:540px;height:960px;display:block}</style>${imgs}`);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth));
  await page.screenshot({ path: path.join(__dirname, "prancha.png") });
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
