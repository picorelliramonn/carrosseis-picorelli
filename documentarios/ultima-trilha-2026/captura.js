#!/usr/bin/env node
// Captura determinística (window.seek). Página recarregada a cada quadro: nenhum pixel depende do histórico.
//   node captura.js <index.html> png <t1,t2,...> <prefixo>   → PNGs 1080x1920 (previews)
//   node captura.js <index.html> mapa <arquivo.png>            → visão inteira do palco (canvas 4200x5200 em 1/4)
//   node captura.js <index.html> quadros <duracao_s> <pasta>   → 00000.png… em disco (render; retoma de onde parou)
const path = require("path");
const fs = require("fs");
const { chromium } = require(path.join(__dirname, "../../node_modules/playwright"));

(async () => {
  const [, , html, modo, arg, saida] = process.argv;
  const ARGS = {  args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb", "--disable-checker-imaging", "--disable-gpu"] };
  let browser = await chromium.launch(ARGS);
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
    // Cada quadro vai para o disco; se o Chromium travar num print, o navegador é reiniciado e o quadro refeito.
    const N = Math.round(Number(arg) * 30);
    fs.mkdirSync(saida, { recursive: true });
    for (let i = 0; i < N; i++) {
      const arq = path.join(saida, String(i).padStart(5, "0") + ".png");
      if (fs.existsSync(arq)) continue;
      for (let tent = 1; ; tent++) {
        try {
          const png = await Promise.race([shot(i / 30), new Promise((_, rej) => setTimeout(() => rej(new Error("quadro travou")), 45000))]);
          fs.writeFileSync(arq + ".tmp", png); fs.renameSync(arq + ".tmp", arq);
          break;
        } catch (e) {
          process.stderr.write(`\n  quadro ${i}: ${e.message.split("\n")[0]} (tentativa ${tent}) → reiniciando o navegador\n`);
          if (tent >= 5) throw e;
          await browser.close().catch(() => {});
          browser = await chromium.launch(ARGS);
        }
      }
      if (i % 30 === 0) process.stderr.write(`\r  quadro ${i}/${N}`);
    }
    process.stderr.write(`\r  quadro ${N}/${N}\n`);
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
