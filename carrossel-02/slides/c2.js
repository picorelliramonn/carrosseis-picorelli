// Carrossel 02 — ajustes locais sobre ../../slides/scene.js (sem alterar o motor do carrossel 1).
(function () {
  const S = window.Scene;
  // Fundo escuro + linhas do carrossel 1; a rota pontilhada desce para a faixa livre acima do rodapé
  // (no topo ela cruzaria a tag superior).
  window.C2 = {
    layers(opts = {}) {
      S.layers(Object.assign({ map: 1.4 }, opts));
      const d = "M-20 1188 C 220 1152, 420 1212, 640 1178 S 900 1142, 1100 1168";
      S.route.setAttribute("d", d);
      S.pulseR.setAttribute("d", d);
      S.pulseR._L = undefined;
    },
    // Fluxo das linhas ajustado à duração do slide (4s ou 6s): termina antes dos últimos 0,8s.
    mapSeek(t, dur = 6) {
      const E = window.Engine, f = S.f;
      const beats = dur === 4 ? 5 : 9;                      // última batida em 2,5s (4s) ou 4,5s (6s)
      let steps = 0;
      for (let k = 1; k <= beats; k++) steps += E.ease.inOutCubic(E.prog(t, k * E.BEAT - 0.1, 0.2));
      S.route.style.strokeDashoffset = f(steps >= beats ? 0 : -12 * steps, 3);
      const op = Math.min(1, 0.55 * S.mapAmt);
      const [r0, rd, a0, ad] = dur === 4 ? [0.5, 1.8, 1.0, 1.9] : [0.5, 2.0, 2.0, 2.2];
      S.tracer(S.pulseR, t, r0, rd, 80); S.pulseR.style.opacity = f(op * E.bump(t, r0, rd), 4);
      S.tracer(S.pulseA, t, a0, ad, 120); S.pulseA.style.opacity = f(op * 0.8 * E.bump(t, a0, ad), 4);
    },
  };
})();
