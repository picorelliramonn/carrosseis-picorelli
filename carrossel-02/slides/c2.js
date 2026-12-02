// Carrossel 02 — ajustes locais sobre ../../slides/scene.js (sem alterar o motor do carrossel 1).
(function () {
  const S = window.Scene, NS = "http://www.w3.org/2000/svg";
  const OP = { grid: 0.10, av: 0.12, route: 0.12, pulse: 0.12 };   // camada de fundo: no máximo 10–12%

  window.C2 = {
    // Fundo escuro + linhas do carrossel 1, bem sutis; rota pontilhada na faixa acima do rodapé.
    layers(opts = {}) {
      S.layers(Object.assign({ map: 1 }, opts));
      const svg = S.mapSvg;
      svg.style.opacity = "1";
      svg.querySelector("g").setAttribute("stroke", `rgba(184,187,194,${OP.grid})`);
      svg.querySelectorAll("g")[1].setAttribute("stroke", `rgba(245,245,245,${OP.av})`);
      const d = "M-20 1188 C 220 1152, 420 1212, 640 1178 S 900 1142, 1100 1168";
      S.route.setAttribute("d", d); S.route.setAttribute("opacity", OP.route);
      S.pulseR.setAttribute("d", d); S.pulseR._L = undefined;
    },

    // Máscara: as linhas de fundo nunca passam atrás de letras, tags ou gráficos.
    maskText(sel = ".tag2, .title .line, .p, .close, .quote, .hook, #cta, .footer, .nomap") {
      const svg = S.mapSvg;
      const defs = document.createElementNS(NS, "defs"), m = document.createElementNS(NS, "mask");
      m.setAttribute("id", "c2mask"); m.setAttribute("maskUnits", "userSpaceOnUse");
      const add = (a, fill) => { const r = document.createElementNS(NS, "rect"); for (const k in a) r.setAttribute(k, a[k]); r.setAttribute("fill", fill); m.appendChild(r); };
      add({ x: 0, y: 0, width: 1080, height: 1350 }, "#fff");
      document.querySelectorAll(sel).forEach((el) => {
        const b = el.getBoundingClientRect(); if (!b.width) return;
        const p = 26;
        add({ x: b.left - p, y: b.top - p, width: b.width + 2 * p, height: b.height + 2 * p, rx: 8 }, "#000");
      });
      defs.appendChild(m); svg.insertBefore(defs, svg.firstChild);
      Array.from(svg.children).forEach((c) => c !== defs && c.setAttribute("mask", "url(#c2mask)"));
    },

    // Fluxo das linhas ajustado à duração do slide (4s ou 6s): termina antes dos últimos 0,8s.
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

    // Boot: monta a máscara com o layout já pronto (fontes carregadas, cena em repouso).
    boot(seek) {
      S.boot(seek);
      window.ready = window.ready.then(() => { C2.maskText(); seek(0); return true; });
    },
  };
})();
