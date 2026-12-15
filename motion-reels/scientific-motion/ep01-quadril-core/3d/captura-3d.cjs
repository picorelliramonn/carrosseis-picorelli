#!/usr/bin/env node
// Captura determinística das cenas 3D do ep01 (WebGL via SwiftShader, sem GPU).
// Serve a raiz do repositório por HTTP local (módulos ES + GLB exigem mesma origem),
// carrega a página UMA vez e chama window.seek(t) quadro a quadro.
//   node captura-3d.cjs <ato> png <t1,t2,...> <prefixo>     → <prefixo>-01.png …
//   node captura-3d.cjs <ato> stream [duracao_s]            → PNGs no stdout (para o FFmpeg)
//   node captura-3d.cjs <ato> checar                        → determinismo + área segura do texto
const fs = require("fs"), path = require("path"), http = require("http");
const RAIZ = path.resolve(__dirname, "../../../..");
let pw; try { pw = require(path.join(RAIZ, "node_modules/playwright")); } catch { pw = require("playwright"); }
const TIPOS = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json",
  ".glb": "model/gltf-binary", ".woff2": "font/woff2", ".otf": "font/otf", ".png": "image/png", ".jpg": "image/jpeg" };
const [, , ato = "4", modo = "png", arg = "0", prefixo = path.join(__dirname, "previa")] = process.argv;

const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split("?")[0]));
  if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": TIPOS[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
});
srv.listen(0, "127.0.0.1", async () => {
  const url = `http://127.0.0.1:${srv.address().port}/${path.relative(RAIZ, path.join(__dirname, "cena.html"))}?ato=${ato}`;
  const browser = await pw.chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text",
    "--force-color-profile=srgb", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.setDefaultTimeout(240000);
    page.on("pageerror", (e) => console.error("PAGEERROR:", e.message));
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) console.error("CONSOLE:", m.text()); });
    await page.goto(url);
    await page.waitForFunction(() => window.ready === true);
    const shot = async (t) => { await page.evaluate((t) => window.seek(t), t); return page.screenshot({ type: "png" }); };
    if (modo === "checar") {
      // 1) determinismo: o mesmo t, visitado depois de outros, dá os mesmos pixels;
      // 2) área segura: toda caixa de texto em x 72–960, y 250–1540.
      const dur = await page.evaluate(() => window.DURACAO), crypto = require("crypto");
      const h = (b) => crypto.createHash("sha256").update(b).digest("hex").slice(0, 12);
      const alvos = [0, dur / 3, dur * 0.66, dur - 0.1], ida = [];
      for (const t of alvos) ida.push(h(await shot(t)));
      let falhas = 0;
      for (const [i, t] of [...alvos].reverse().entries()) {
        const v = h(await shot(t)), a = ida[alvos.length - 1 - i];
        if (v !== a) falhas++; console.log(`seek ${t.toFixed(2)} s: ${a} ${v === a ? "=" : "≠ " + v}`);
      }
      for (const t of [0, dur - 0.1]) {
        await page.evaluate((t) => window.seek(t), t);
        const fora = await page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) =>
          e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) &&
          getComputedStyle(e).opacity !== "0" && getComputedStyle(e).visibility !== "hidden").map((e) => {
            const r = e.getBoundingClientRect(); return { txt: e.textContent.trim().slice(0, 30), x0: r.left, x1: r.right, y0: r.top, y1: r.bottom };
          }).filter((b) => b.x1 > b.x0 && (b.x0 < 72 || b.x1 > 960 || b.y0 < 250 || b.y1 > 1540)));
        fora.forEach((b) => console.log(`FORA t=${t}: "${b.txt}" x ${b.x0 | 0}–${b.x1 | 0} y ${b.y0 | 0}–${b.y1 | 0}`));
        falhas += fora.length;
      }
      console.log(falhas ? `REPROVADO: ${falhas} falha(s)` : "OK: determinístico e dentro da área segura");
      process.exitCode = falhas ? 1 : 0;
    } else if (modo === "png") {
      const ts = arg.split(",").map(Number);
      for (let i = 0; i < ts.length; i++) fs.writeFileSync(`${prefixo}-${String(i + 1).padStart(2, "0")}.png`, await shot(ts[i]));
    } else {
      const dur = Number(arg) || await page.evaluate(() => window.DURACAO), N = Math.round(dur * 30);
      for (let i = 0; i < N; i++) {
        const png = await shot(i / 30);
        if (!process.stdout.write(png)) await new Promise((r) => process.stdout.once("drain", r));
        if (i % 30 === 0) process.stderr.write(`\r  quadro ${i}/${N}`);
      }
      process.stderr.write(`\r  quadro ${N}/${N}\n`);
    }
  } finally { await browser.close(); srv.close(); }
});
