#!/usr/bin/env node
// Render determinístico: HTML (window.seek) → PNG por quadro (Playwright/Chromium) → MP4 (FFmpeg).
// Uso: node render.js slides/slide-01.html slide-01.mp4 4
const path = require("path");
const fs = require("fs");
const { spawn, spawnSync } = require("child_process");
const { chromium } = require("playwright");

const W = 1080, H = 1350, FPS = 30, BPM = 120;
const STILL_TAIL = 0.8;     // nenhum movimento nos últimos 0,8s
const TARGET_LUFS = -14;

const [, , htmlArg, outArg, durArg] = process.argv;
if (!htmlArg || !outArg) {
  console.error("Uso: node render.js <slide.html> <saida.mp4> <4|6|8>");
  process.exit(1);
}
const DUR = Number(durArg || 4);
if (![4, 6, 8].includes(DUR)) throw new Error("Duração deve ser 4, 6 ou 8 segundos (loop a 120 BPM).");
const FRAMES = Math.round(DUR * FPS);

function ffmpegBin() {
  const sys = spawnSync("ffmpeg", ["-version"]);
  if (sys.status === 0) return "ffmpeg";
  try { return require("ffmpeg-static"); } catch { throw new Error("FFmpeg não encontrado. Rode: npm install ffmpeg-static"); }
}
const FF = ffmpegBin();

function run(args, { capture = false } = {}) {
  const r = spawnSync(FF, ["-hide_banner", "-y", ...args], { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.status !== 0) { console.error(r.stderr); throw new Error("ffmpeg falhou"); }
  return capture ? r.stderr : "";
}

// Áudio próprio: kick grave (queda de 90→45 Hz) em cada batida + sub contínuo de 55 Hz.
// 55 Hz × 4s = 220 ciclos inteiros → loop sem emenda. Acento no tempo 1 de cada compasso.
function makeAudio(wavRaw, wavFinal) {
  const beat = 60 / BPM;
  const kick =
    `sin(2*PI*(45*mod(t,${beat}) + 45*0.035*(1-exp(-mod(t,${beat})/0.035))))` +
    `*exp(-mod(t,${beat})/0.11)*(1-exp(-mod(t,${beat})/0.002))` +
    `*if(lt(mod(t,${beat * 4}),${beat}),1.0,0.62)`;
  const sub = `0.10*sin(2*PI*55*t)*(0.75+0.25*cos(2*PI*t/${beat * 2}))`;
  const expr = `0.55*${kick}+${sub}`;
  run(["-f", "lavfi", "-i", `aevalsrc=exprs='${expr}|${expr}':s=48000:d=${DUR}`,
       "-af", "lowpass=f=180,highpass=f=28", "-c:a", "pcm_s24le", wavRaw]);

  // Medição EBU R128 e ganho linear até -14 LUFS, com limitador de pico em -1 dBTP.
  const m = run(["-i", wavRaw, "-af", "ebur128=peak=true", "-f", "null", "-"], { capture: true });
  const I = Number([...m.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1]);
  const gain = TARGET_LUFS - I;
  run(["-i", wavRaw, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:level=false:attack=1:release=40`,
       "-c:a", "pcm_s24le", wavFinal]);
  const chk = run(["-i", wavFinal, "-af", "ebur128=peak=true", "-f", "null", "-"], { capture: true });
  const I2 = [...chk.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop()[1];
  const P2 = [...chk.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].pop()[1];
  console.log(`Áudio: ${I2} LUFS integrado, true peak ${P2} dBFS`);
}

(async () => {
  const htmlPath = path.resolve(htmlArg);
  const outPath = path.resolve(outArg);
  const tmp = path.resolve(".frames");
  fs.mkdirSync(tmp, { recursive: true });
  const videoOnly = path.join(tmp, "video.mp4");
  const wavRaw = path.join(tmp, "raw.wav");
  const wavFinal = path.join(tmp, "audio.wav");

  makeAudio(wavRaw, wavFinal);

  // Rasterização completa e sem cache de escala por quadro → mesmo t, mesmos pixels.
  const browser = await chromium.launch({ args: ["--run-all-compositor-stages-before-draw", "--disable-partial-raster", "--disable-lcd-text", "--force-color-profile=srgb"] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  await page.goto("file://" + htmlPath);
  await page.evaluate(() => window.ready);

  const enc = spawn(FF, ["-hide_banner", "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "14", "-tune", "animation",
    "-pix_fmt", "yuv420p", "-profile:v", "high",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
    "-g", String(FRAMES), "-r", String(FPS), videoOnly], { stdio: ["pipe", "inherit", "inherit"] });
  const encDone = new Promise((res, rej) => enc.on("close", (c) => (c === 0 ? res() : rej(new Error("x264 falhou")))));

  let first = null;
  const stillFrom = Math.round((DUR - STILL_TAIL) * FPS);
  const moving = [];
  for (let i = 0; i < FRAMES; i++) {
    // Página recarregada a cada quadro: o pixel depende só de t, nunca do histórico do compositor.
    await page.goto("file://" + htmlPath);
    await page.evaluate(() => window.ready);
    await page.evaluate((t) => window.seek(t), i / FPS);
    const png = await page.screenshot({ type: "png", animations: "disabled" });
    if (i === 0) first = png;
    if (i >= stillFrom && !png.equals(first)) moving.push(i);
    if (!enc.stdin.write(png)) await new Promise((r) => enc.stdin.once("drain", r));
  }
  enc.stdin.end();
  await encDone;
  await browser.close();

  if (moving.length) throw new Error(`Movimento nos últimos ${STILL_TAIL}s (quadros ${moving.join(", ")}). Ajuste a cena.`);
  console.log(`Vídeo: ${FRAMES} quadros; últimos ${STILL_TAIL}s idênticos ao quadro 0 (loop sem emenda).`);

  run(["-i", videoOnly, "-i", wavFinal, "-map", "0:v", "-map", "1:a",
       "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
       "-t", String(DUR), "-movflags", "+faststart", outPath]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("Pronto:", outPath);
})().catch((e) => { console.error(e); process.exit(1); });
