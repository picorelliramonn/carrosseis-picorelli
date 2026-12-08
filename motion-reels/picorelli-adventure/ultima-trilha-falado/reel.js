// A Última Trilha do Ano — cena. window.seek(t) é função pura do tempo (devolve Promise: quadros decodificados e desenhados).
// Sem setTimeout/setInterval/rAF, sem Math.random/Date.now, sem translate3d/will-change, sem transições CSS.
(function () {
  const E = window.Engine, FX = window.Efeitos, C = window.CUES, G = C.gestos;
  const $ = (id) => document.getElementById(id);
  const cv = $("fundo");
  const ctx = cv.getContext("2d", { willReadFrequently: true });   // raster em CPU: pixel não depende do histórico
  const FPS = 30;

  const cache = {};
  const carregar = (src) => cache[src] || (cache[src] = new Promise((ok, erro) => {
    const im = new Image();
    im.onload = () => im.decode().then(() => ok(im), () => ok(im));
    im.onerror = () => erro(new Error("imagem ausente: " + src));
    im.src = src;
  }));

  const pct = (s, i) => (s ? parseFloat(s.split(" ")[i]) / 100 : 0.5);
  function quadroDe(p, t) {
    if (p.tipo === "foto") return `.quadros/${p.id}/0001.jpg`;
    const n = Math.round((p.t1 - p.t0) * FPS);
    const i = Math.min(n, Math.max(1, Math.floor((t - p.t0) * FPS + 1e-6) + 1));
    return `.quadros/${p.id}/${String(i).padStart(4, "0")}.jpg`;
  }
  const ORIGEM = { "gancho-b": "50% 42%" };                      // punch-in centrado no rosto

  async function desenhar(t) {
    const ativos = C.planos.filter((p) => t >= p.t0 - 1e-6 && t < p.t1 - 1e-6);
    let lista = ativos.filter((p) => p.sobre);
    if (!lista.length) lista = ativos.filter((p) => !p.sobre);
    if (!lista.length) lista = [C.planos[C.planos.length - 1]];
    const p = lista[0];
    const im = await carregar(quadroDe(p, Math.min(t, p.t1 - 1e-4)));
    const u = E.ease.inOutSine(E.prog(t, p.t0, p.t1 - p.t0));
    let z = p.zoom[0] + (p.zoom[1] - p.zoom[0]) * u;
    if (t >= G.ato2 && t < G.ato3) z *= FX.zoomPunch(t, p.t0, 0.18, 1.035);   // corte seco na batida com micro-impacto
    const s = Math.max(1080 / im.width, 1920 / im.height) * z;
    const w = im.width * s, h = im.height * s;
    const o = p.origem || ORIGEM[p.id];
    const x = (1080 - w) * pct(o, 0), y = (1920 - h) * pct(o, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#0B0B0C";
    ctx.fillRect(0, 0, 1080, 1920);
    ctx.drawImage(im, x, y, w, h);
  }

  const mostra = (el, v) => { el.style.display = v ? "" : "none"; return v; };
  const escala = (el, k, origem = "left center") => { el.style.transformOrigin = origem; el.style.transform = k === 1 ? "" : `scale(${k.toFixed(4)})`; };
  const marcar = (txt) => txt.replace(/\[([^\]]+)\]/g, '<span class="faixa">$1</span>');

  function legenda(t) {
    const el = $("legenda");
    const l = C.legendas.find((x) => t >= x.t0 && t < x.t1);
    if (!l) { el.innerHTML = ""; return false; }
    if (el.dataset.k !== String(l.t0)) { el.innerHTML = `<span class="bloco">${marcar(l.texto)}</span>`; el.dataset.k = String(l.t0); }
    const b = el.firstChild;
    FX.clipReveal(b, t, l.t0, 0.2);
    escala(b, FX.zoomPunch(t, l.t0, 0.16, 1.03), "center bottom");
    return true;
  }

  function card(el, t, t0, t1, atraso = 0) {
    if (!mostra(el, t >= t0 && t < t1)) return;
    FX.clipReveal(el, t, t0 + atraso, 0.3);
    escala(el, FX.zoomPunch(t, t0 + atraso, 0.18, 1.04), "left top");
  }

  async function seek(t) {
    await desenhar(t);
    const L = G.lockup, a2 = t >= G.ato2 && t < G.ato3;

    // Tag de topo (atos 1–3) e selo/rota do ato 2
    mostra($("tag"), t < G.ato4);
    mostra($("sombra-topo"), t < G.ato4);
    if (mostra($("selo"), a2)) FX.clipReveal($("selo"), t, G.ato2 + 0.5, 0.3);
    if (mostra($("rota"), a2)) {
      FX.drawPath($("rota-linha"), t, G.ato2, 2.6);
      $("rota-pont").style.strokeDashoffset = (-(t - G.ato2) * 28).toFixed(2);
      [0, 1, 2].forEach((k) => {
        const w = $("wp" + k), b = G.broll[k];
        if (!mostra(w, t >= b)) return;
        const cx = [40, 444, 848][k];
        const kk = FX.zoomPunch(t, b, 0.22, 1.5);
        w.setAttribute("transform", kk === 1 ? "" : `translate(${cx} 70) scale(${kk.toFixed(4)}) translate(${-cx} -70)`);
      });
    }

    // Ato 3: cards na palavra
    card($("card-alfa"), t, G.alfa, G.bravo);
    card($("card-bravo"), t, G.bravo, G.escolha);
    card($("par-alfa"), t, G.escolha, G.ato4);
    card($("par-bravo"), t, G.escolha, G.ato4, 0.12);

    // Legenda + sombra de base localizada
    const temLeg = legenda(t);
    mostra($("sombra-base"), temLeg || a2 || t >= L);

    // Ato 4: escurecimento só nos últimos 2,5 s + lockup
    $("veu").style.opacity = (0.58 * E.ease.outCubic(E.prog(t, L, 0.5))).toFixed(4);
    const lk = t >= L;
    mostra($("lockup"), lk); mostra($("rodape"), lk);
    if (lk) {
      [["lk1", 0.1], ["lk2", 0.25], ["lk3", 0.6], ["lk4", 0.85], ["rodape", 1.05]].forEach(([id, d]) => FX.clipReveal($(id), t, L + d, 0.32));
    }
  }

  window.seek = seek;
  window.ready = document.fonts.ready.then(() => Promise.all(["../../../fonts/InterDisplay-Black.otf"].map(() => document.fonts.load("900 40px 'Inter Display'"))));
})();
