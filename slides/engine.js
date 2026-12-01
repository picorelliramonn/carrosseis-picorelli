// Utilitários puros de tempo — nada aqui depende de relógio, rAF ou aleatoriedade.
(function () {
  const BPM = 120;
  const BEAT = 60 / BPM; // 0,5s

  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, u) => a + (b - a) * u;

  const ease = {
    inOutCubic: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    outCubic: (u) => 1 - Math.pow(1 - u, 3),
    inOutSine: (u) => -(Math.cos(Math.PI * u) - 1) / 2,
  };

  // Progresso normalizado 0..1 de um intervalo [t0, t0+dur].
  const prog = (t, t0, dur) => clamp((t - t0) / dur);

  // Mola amortecida que nasce e morre em zero (valor e derivada nulos no fim).
  // Pico ≈ 0,45 de "amp". Retorna 0 fora do intervalo.
  function spring(t, t0, dur, amp = 1, cycles = 1.5, decay = 3.5) {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    return amp * Math.exp(-decay * u) * Math.sin(2 * Math.PI * cycles * u) * (1 - u) * (1 - u);
  }

  // Velocidade normalizada da mola (≈ -1..1), usada para squash & stretch.
  function springVel(t, t0, dur, cycles = 1.5, decay = 3.5) {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0; // repouso exato fora do intervalo (quadro 0 limpo)
    const h = 1 / 480;
    const v = (spring(t + h, t0, dur, 1, cycles, decay) - spring(t - h, t0, dur, 1, cycles, decay)) / (2 * h);
    return v / ((2 * Math.PI * cycles) / dur);
  }

  // "Batida com peso": deslocamento em mola + squash & stretch sutil proporcional à velocidade.
  function kick(t, t0, dur, amp, squash = 0.03) {
    const y = spring(t, t0, dur, amp);
    const v = springVel(t, t0, dur);
    const s = squash * v;
    return { y, sx: 1 - s * 0.5, sy: 1 + s };
  }

  // Corcova suave 0→1→0 (sin²), derivada nula nas pontas.
  function bump(t, t0, dur) {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    const s = Math.sin(Math.PI * u);
    return s * s;
  }

  // Pulso com platô: sobe (up s), segura (hold s), desce (down s). 0 fora do intervalo.
  function pulse(t, t0, hold, up = 0.25, down = 0.35) {
    const a = ease.inOutCubic(prog(t, t0, up));
    const b = ease.inOutCubic(prog(t, t0 + up + hold, down));
    return a * (1 - b);
  }

  // Ease-out com leve ultrapassagem (peso ao assentar). Exato em 0 e 1.
  function outBack(u, s = 1.6) {
    if (u <= 0) return 0;
    if (u >= 1) return 1;
    const c3 = s + 1;
    return 1 + c3 * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  }

  window.Engine = { BPM, BEAT, clamp, lerp, ease, prog, spring, springVel, kick, bump, pulse, outBack };
})();
