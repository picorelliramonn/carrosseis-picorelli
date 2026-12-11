// Carrossel 04 — helpers de animação deste episódio (funções puras de t, sobre Engine/Scene).
(function () {
  const E = window.Engine, S = window.Scene, f = S.f;
  const C4 = {};

  // Redesenho em loop: completo em t=0, recolhe rápido (r0 → r0+0,15 s) e volta a crescer em [t0, t0+dur].
  C4.redraw = (t, t0, dur, r0 = 0.2) =>
    t < t0 ? 1 - E.ease.inOutCubic(E.prog(t, r0, 0.15)) : E.ease.outCubic(E.prog(t, t0, dur));

  // Traço que se desenha (stroke-dashoffset) com o redesenho acima.
  C4.draw = (p, u) => {
    const L = p._L || (p._L = p.getTotalLength());
    p.style.strokeDasharray = `${f(L, 2)} ${f(L, 2)}`;
    p.style.strokeDashoffset = f(L * (1 - u), 2);
  };

  // Soma de pulsos curtos em cada batida de [a, b) — usado para "bater" junto com a música.
  C4.beats = (t, a, b, w = 0.32) => {
    let k = 0;
    for (let tb = a; tb < b - 1e-6; tb += E.BEAT) k += E.bump(t, tb, w);
    return k;
  };

  // Carimbo com peso em elemento HTML (eixo y), usando a mola do motor.
  C4.stamp = (node, t, t0, amp = -18) => S.kick(node, t, t0, amp, { dur: 0.8, squash: 0.05 });

  // Mistura de cores no espaço Oliva Fosco.
  C4.mix = (a, b, u) => S.mix(a, b, Math.max(0, Math.min(1, u)));

  // Linhas do título (.h .line) entram em batidas consecutivas, com peso.
  C4.lines = (t, startBeat = 0, amp = -14) =>
    S.$$(".h .line").forEach((n, i) => S.kick(n, t, (startBeat + i) * E.BEAT, amp, { dur: 0.9, squash: 0.035 }));

  window.C4 = C4;
})();
