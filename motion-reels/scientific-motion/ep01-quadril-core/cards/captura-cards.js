#!/usr/bin/env node
// Captura os 6 cards estáticos (1080x1920) → card-01.png … card-06.png + prancha.png (contato 3×2).
//   node motion-reels/scientific-motion/ep01-quadril-core/cards/captura-cards.js
const path = require("path");
let pw; try { pw = require(path.join(__dirname, "../../../../node_modules/playwright")); } catch { pw = require("playwright"); }
const { chromium } = pw;
(async () => {
  const browser = await chromium.launch({ args: ["--force-color-profile=srgb", "--disable-lcd-text"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  for (let i = 1; i <= 6; i++) {
    await page.goto("file://" + path.join(__dirname, "cards.html") + "?card=" + i);
    await page.evaluate(() => window.ready);
    await page.screenshot({ path: path.join(__dirname, `card-${String(i).padStart(2, "0")}.png`) });
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
