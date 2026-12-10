// Carrossel 03 — ajustes locais sobre ../../slides/scene.js (motor compartilhado intocado).
// Linhas de fundo em Oliva Fosco, discretas, com a rota acima do rodapé e máscara atrás do texto.
(function () {
  const S = window.Scene, NS = "http://www.w3.org/2000/svg";
  const OP = { grid: 0.08, av: 0.10, route: 0.22, pulse: 0.14 };

  window.C3 = {
    layers(opts = {}) {
      S.layers(Object.assign({ map: 1 }, opts));
      const svg = S.mapSvg;
      svg.style.opacity = "1";
      const g = svg.querySelectorAll("g");
      g[0].setAttribute("stroke", `rgba(232,233,223,${OP.grid})`);
      g[1].setAttribute("stroke", `rgba(232,233,223,${OP.av})`);
      const d = "M-20 1188 C 220 1152, 420 1212, 640 1178 S 900 1142, 1100 1168";
      S.route.setAttribute("d", d);
      S.route.setAttribute("stroke", "#76823F");
      S.route.setAttribute("opacity", OP.route);
      S.pulseR.setAttribute("d", d); S.pulseR._L = undefined;
      S.pulseR.setAttribute("stroke", "#E8E9DF");
      S.pulseA.setAttribute("stroke", "#E8E9DF");
    },

    // As linhas de fundo nunca passam atrás de texto, selos ou gráficos.
    maskText(sel = ".tag, .h .line, .p, .quote, .cite, .seal, .footer, .nomap") {
      const svg = S.mapSvg;
      const defs = document.createElementNS(NS, "defs"), m = document.createElementNS(NS, "mask");
      m.setAttribute("id", "c3mask"); m.setAttribute("maskUnits", "userSpaceOnUse");
      const add = (a, fill) => { const r = document.createElementNS(NS, "rect"); for (const k in a) r.setAttribute(k, a[k]); r.setAttribute("fill", fill); m.appendChild(r); };
      add({ x: 0, y: 0, width: 1080, height: 1350 }, "#fff");
      document.querySelectorAll(sel).forEach((el) => {
        const b = el.getBoundingClientRect(); if (!b.width) return;
        const p = 24;
        add({ x: b.left - p, y: b.top - p, width: b.width + 2 * p, height: b.height + 2 * p, rx: 8 }, "#000");
      });
      defs.appendChild(m); svg.insertBefore(defs, svg.firstChild);
      Array.from(svg.children).forEach((c) => c !== defs && c.setAttribute("mask", "url(#c3mask)"));
    },

    // Fluxo do mapa a 120 BPM, terminando antes dos últimos 0,8 s (slides de 4 ou 6 s).
    mapSeek(t, dur = 6) {
      const E = window.Engine, f = S.f;
      const beats = dur === 4 ? 5 : 9;
      let steps = 0;
      for (let k = 1; k <= beats; k++) steps += E.ease.inOutCubic(E.prog(t, k * E.BEAT - 0.1, 0.2));
      S.route.style.strokeDashoffset = f(steps >= beats ? 0 : -12 * steps, 3);
      const [r0, rd, a0, ad] = dur === 4 ? [0.5, 1.8, 1.0, 1.9] : [0.5, 2.0, 2.0, 2.2];
      S.tracer(S.pulseR, t, r0, rd, 80); S.pulseR.style.opacity = f(OP.pulse * E.bump(t, r0, rd), 4);
      S.tracer(S.pulseA, t, a0, ad, 120); S.pulseA.style.opacity = f(OP.pulse * E.bump(t, a0, ad), 4);
    },

    boot(seek) {
      S.boot(seek);
      window.ready = window.ready.then(() => { C3.maskText(); seek(0); return true; });
    },
  };
})();
