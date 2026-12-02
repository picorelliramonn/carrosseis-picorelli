// Helpers de cena (DOM) — tudo derivado só de t. Usa window.Engine.
(function () {
  const E = window.Engine;
  const S = {};
  const f = (x, d = 3) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(d);
  S.f = f;
  S.$ = (id) => document.getElementById(id);
  S.$$ = (sel) => Array.from(document.querySelectorAll(sel));

  // Batida com peso em elemento HTML (eixo y ou x).
  S.kick = (node, t, t0, amp, { dur = 0.9, squash = 0.035, axis = "y" } = {}) => {
    const k = E.kick(t, t0, dur, amp, squash);
    node.style.transform = axis === "y"
      ? `translate(0px, ${f(k.y)}px) scale(${f(k.sx, 5)}, ${f(k.sy, 5)})`
      : `translate(${f(k.y)}px, 0px) scale(${f(k.sy, 5)}, ${f(k.sx, 5)})`;
  };

  // Transform em <g> SVG com origem (ox, oy).
  S.g = (node, { x = 0, y = 0, r = 0, sx = 1, sy = 1, ox = 0, oy = 0 } = {}) => {
    node.setAttribute("transform",
      `translate(${f(x + ox)} ${f(y + oy)}) rotate(${f(r)}) scale(${f(sx, 5)} ${f(sy, 5)}) translate(${f(-ox)} ${f(-oy)})`);
  };

  // Linhas do título entram em batidas consecutivas.
  S.titleLines = (t, startBeat = 0, amp = -20) =>
    S.$$(".title .line").forEach((n, i) => S.kick(n, t, (startBeat + i) * E.BEAT, amp));

  // Faixa "pisa" na batida t0 e as hastes pulsam nas duas batidas seguintes.
  S.band = (hl, t, t0) => {
    const band = hl.querySelector(".band");
    const bv = E.springVel(t, t0, 1.0);
    const bs = E.spring(t, t0, 1.0, 1);
    band.style.transform = `scale(${f(1 + 0.05 * bs, 5)}, ${f(1 - 0.06 * Math.abs(bv), 5)})`;
    const hp = E.bump(t, t0 + E.BEAT, 0.45) * 0.22 + E.bump(t, t0 + 2 * E.BEAT, 0.45) * 0.14;
    hl.querySelectorAll(".haste").forEach((h) => (h.style.transform = `scaleY(${f(1 + hp, 5)})`));
  };
  S.bands = (t, times) => S.$$(".hl").forEach((hl, i) => S.band(hl, t, times[i] ?? times[times.length - 1]));

  // Traço claro percorrendo a linha do rodapé.
  S.footer = (t, t0 = 1.0, dur = 3.0) => {
    const r = S.$("runner");
    const u = E.ease.inOutCubic(E.prog(t, t0, dur));
    r.style.transform = `translate(${f(u * (420 - 72))}px, 0px)`;
    r.style.opacity = f(E.bump(t, t0, dur), 4);
  };

  // ── Camadas de fundo (slides 02+) ────────────────────────────────────────
  // 1 Foto (se existir) · 2 Película uniforme · 3 Linhas do mapa do Slide 1 · 4 Conteúdo (HTML do slide)
  const NS = "http://www.w3.org/2000/svg";
  const mk = (p, tag, a) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
  S.mk = mk;

  S.layers = ({ foto = null, pos = "center 50%", veil = 0.72, scale = 1, origin = "50% 50%", map = 1, mapNoPhoto = map } = {}) => {
    const req = map; map = Math.max(map, mapNoPhoto);   // desenha na intensidade máxima e atenua via opacidade
    const body = document.body, first = body.firstChild;
    if (foto) {
      const d = document.createElement("div");
      d.className = "photo";
      d.innerHTML = `<img alt="" src="../fotos/${foto}" style="object-position:${pos};transform-origin:${origin}"><i class="veil" style="background:rgba(11,11,12,${veil})"></i>`;
      d.querySelector("img").dataset.base = scale;
      body.insertBefore(d, first);
    }
    // Linhas do Slide 1: malha de ruas inclinada, avenidas brancas finas e rota pontilhada oliva.
    const svg = document.createElementNS(NS, "svg");
    ["width", "height"].forEach((k, i) => svg.setAttribute(k, [1080, 1350][i]));
    svg.setAttribute("viewBox", "0 0 1080 1350");
    svg.setAttribute("class", "maplayer");
    svg.style.left = "0px"; svg.style.top = "0px";
    const grid = mk(svg, "g", { stroke: `rgba(184,187,194,${f(0.07 * map, 3)})`, "stroke-width": 1 });
    const a = (-14 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    for (let k = -30; k <= 30; k++) {
      const d = k * 58;
      mk(grid, "line", { x1: 540 + d * ca - 1600 * sa, y1: 675 + d * sa + 1600 * ca, x2: 540 + d * ca + 1600 * sa, y2: 675 + d * sa - 1600 * ca });
      mk(grid, "line", { x1: 540 - d * sa - 1600 * ca, y1: 675 + d * ca - 1600 * sa, x2: 540 - d * sa + 1600 * ca, y2: 675 + d * ca + 1600 * sa });
    }
    const av = mk(svg, "g", { fill: "none", stroke: `rgba(245,245,245,${f(0.13 * map, 3)})`, "stroke-width": 1.5 });
    S.avA = mk(av, "path", { d: "M-20 968 C 300 950, 620 930, 1100 896" });
    mk(av, "path", { d: "M-20 1196 C 320 1176, 640 1140, 1100 1098" });
    const ROUTE = "M-20 150 C 220 112, 420 178, 640 142 S 900 104, 1100 132";
    S.route = mk(svg, "path", { d: ROUTE, fill: "none", stroke: "#73874D", "stroke-width": 3, "stroke-linecap": "round", "stroke-dasharray": "1 11", opacity: f(Math.min(1, 0.6 * map), 3) });
    S.pulseA = mk(svg, "path", { d: "M-20 968 C 300 950, 620 930, 1100 896", fill: "none", stroke: "#F5F5F5", "stroke-width": 2, "stroke-linecap": "round" });
    S.pulseR = mk(svg, "path", { d: ROUTE, fill: "none", stroke: "#F5F5F5", "stroke-width": 2.5, "stroke-linecap": "round" });
    S.mapAmt = map;
    S.mapSvg = svg;
    svg.style.opacity = f(foto ? req / map : mapNoPhoto / map, 4);
    S.mapNoPhoto = mapNoPhoto / map;
    body.insertBefore(svg, first);
  };

  // Fluxo sutil do mapa: pontos da rota avançam 1 casa por batida; pulsos brancos percorrem as linhas.
  S.mapSeek = (t) => {
    if (!S.route) return;
    let steps = 0;
    for (let k = 1; k <= 9; k++) steps += E.ease.inOutCubic(E.prog(t, k * E.BEAT - 0.1, 0.2));
    S.route.style.strokeDashoffset = f(steps >= 9 ? 0 : -12 * steps, 3);
    const op = Math.min(1, 0.55 * S.mapAmt);
    S.tracer(S.pulseR, t, 0.5, 2.0, 80); S.pulseR.style.opacity = f(op * E.bump(t, 0.5, 2.0), 4);
    S.tracer(S.pulseA, t, 2.0, 2.2, 120); S.pulseA.style.opacity = f(op * 0.8 * E.bump(t, 2.0, 2.2), 4);
  };

  // Zoom da foto: base → base+0,03 → base entre 0 e "end" (derivada nula nas pontas). Só scale().
  S.photo = (t, end) => {
    const img = document.querySelector(".photo img");
    if (img) img.style.transform = `scale(${f(Number(img.dataset.base || 1) + 0.03 * E.bump(t, 0, end), 5)})`;
  };

  // Palavra com pulso cinético (inline-block): salta na batida e acende (sem escala → não invade vizinhas).
  S.wordK = (node, t, t0, hold = 0.4) => {
    const u = E.pulse(t, t0, hold, 0.15, 0.35);
    const k = E.kick(t, t0, 0.6, -14, 0);
    node.style.color = S.mix("#B8BBC2", "#F5F5F5", u);
    node.style.transform = `translate(0px, ${f(k.y)}px)`;
  };

  // Mistura de cores hex (u: 0..1).
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  S.mix = (a, b, u) => {
    const A = hex(a), B = hex(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * u)).join(",")})`;
  };
  // Destaque de palavra no texto: secundário → branco → secundário.
  S.word = (node, t, t0, hold = 0.6) => (node.style.color = S.mix("#B8BBC2", "#F5F5F5", E.pulse(t, t0, hold)));

  // Traçador: segmento que percorre um path (o path base continua visível).
  S.tracer = (p, t, t0, dur, seg = 40) => {
    const L = p._L || (p._L = p.getTotalLength());
    const u = E.ease.inOutCubic(E.prog(t, t0, dur));
    p.style.strokeDasharray = `${f(seg, 2)} ${f(L + seg, 2)}`;
    p.style.strokeDashoffset = f(seg - u * (L + seg), 2);
    p.style.opacity = f(E.bump(t, t0, dur), 4);
  };

  // Tracejado rolando k períodos inteiros (fim idêntico ao início).
  S.scroll = (p, t, t0, dur, period, k, dir = -1) => {
    const u = E.prog(t, t0, dur);
    const off = u <= 0 || u >= 1 ? 0 : dir * period * k * E.ease.inOutSine(u);
    p.style.strokeDashoffset = f(off, 3);
  };

  // Marcas de canto dos cards.
  S.corners = () => S.$$(".card").forEach((c) => ["tl", "tr", "bl", "br"].forEach((k) => {
    const s = document.createElement("span"); s.className = "cm " + k; c.appendChild(s);
  }));

  S.boot = (seek) => {
    S.corners();
    window.seek = seek;
    const imgs = Array.from(document.images).map((i) => (i.complete ? i.decode().catch(() => {}) : new Promise((r) => { i.onload = i.onerror = r; }).then(() => i.decode().catch(() => {}))));
    window.ready = Promise.all([document.fonts.ready, ...imgs]).then(() => {
      // Foto ausente → remove a camada e fica o fundo preto fosco.
      document.querySelectorAll(".photo img").forEach((i) => {
        if (!i.naturalWidth) { i.closest(".photo").remove(); if (S.mapSvg) S.mapSvg.style.opacity = f(S.mapNoPhoto, 4); }
      });
      seek(0); return true;
    });
    seek(0);
  };

  window.Scene = S;
})();
