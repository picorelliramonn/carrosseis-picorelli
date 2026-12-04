// PROVA DOS GUERREIROS — pacote de efeitos sutis (presets por nome). Função pura do tempo: chame dentro do
// callback da cena, passando o tempo local (lt). Sem setTimeout, sem rAF, sem Math.random, sem translate3d/will-change.
// Uso moderado: 1 efeito por elemento, durações curtas — a estética tática vem do layout, não do efeito.
(function () {
  const E = window.Engine;
  const f = (x, d = 3) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(d);
  const outQuart = (u) => 1 - Math.pow(1 - u, 4);

  const Efeitos = {
    // Revelação seca da esquerda para a direita via clip-path (títulos e faixa verde-oliva).
    // Margens negativas no inset preservam hastes e acentos que saem da caixa da linha.
    clipReveal(el, lt, t0 = 0, dur = 0.32) {
      const u = E.prog(lt, t0, dur);
      if (u >= 1) { el.style.clipPath = ""; return 1; }
      const r = 100 * (1 - outQuart(u));
      el.style.clipPath = `inset(-45% ${f(Math.min(r, 100), 2)}% -45% -6%)`;
      return u;
    },

    // Pulso discreto de escala na entrada da cena (1,04 → 1,00 em 0,16 s). Retorna o fator de escala.
    zoomPunch(lt, t0 = 0, dur = 0.16, de = 1.04) {
      const u = E.prog(lt, t0, dur);
      return de + (1 - de) * E.ease.outCubic(u);
    },

    // Desenha um <path>/<line> do SVG em tempo real (stroke-dashoffset).
    drawPath(path, lt, t0 = 0, dur = 0.9) {
      const L = path._L || (path._L = path.getTotalLength());
      const u = E.ease.inOutCubic(E.prog(lt, t0, dur));
      path.style.strokeDasharray = `${f(L, 2)} ${f(L, 2)}`;
      path.style.strokeDashoffset = f(L * (1 - u), 2);
      return u;
    },

    // Decodificação rápida (0,25 s) de tags técnicas pequenas: caracteres "embaralhados" que assentam da esquerda
    // para a direita. Determinística (hash do índice e do quadro). Preserva <br>.
    telemetryDecode(el, lt, t0 = 0, dur = 0.25) {
      if (el.dataset.orig === undefined) el.dataset.orig = el.innerHTML;
      const u = E.prog(lt, t0, dur);
      if (u >= 1) { if (el.innerHTML !== el.dataset.orig) el.innerHTML = el.dataset.orig; return 1; }
      const tmp = document.createElement("div");
      const partes = el.dataset.orig.split(/<br\s*\/?>/i).map((p) => { tmp.innerHTML = p; return tmp.textContent; });
      const total = partes.reduce((a, p) => a + p.length, 0);
      const SIMB = "0123456789/#:·+=<>";
      const quadro = Math.floor(lt * 30);
      let k = 0;
      const esc = (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] || c);
      el.innerHTML = partes.map((p) => [...p].map((c) => {
        const i = k++;
        if (c === " " || i < u * total) return esc(c);
        const h = Math.abs(Math.sin((i + 1) * 12.9898 + quadro * 78.233) * 43758.5453) % 1;
        return esc(SIMB[Math.floor(h * SIMB.length)]);
      }).join("")).join("<br>");
      return u;
    },

    // Tremida tática curta em 2D (2–3 px em 0,12 s), só para alertas e travas pontuais. Retorna [dx, dy].
    microShake(lt, t0, dur = 0.12, amp = 2.5) {
      const u = E.prog(lt, t0, dur);
      if (u <= 0 || u >= 1) return [0, 0];
      const env = 1 - u;
      return [amp * env * Math.sin(u * Math.PI * 6), amp * 0.6 * env * Math.cos(u * Math.PI * 5)];
    },
  };

  window.Efeitos = Efeitos;
})();
