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

  // Zoom da foto de fundo: 1,00 → 1,03 → 1,00 entre 0 e "end" (derivada nula nas pontas).
  S.photo = (t, end) => {
    const img = document.querySelector(".photo img");
    if (img) img.style.transform = `scale(${f(1 + 0.03 * E.bump(t, 0, end), 5)})`;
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
    window.ready = Promise.all([document.fonts.ready, ...imgs]).then(() => { seek(0); return true; });
    seek(0);
  };

  window.Scene = S;
})();
