// Linha do tempo PROVISÓRIA (35 s, do ROTEIRO.md). Quando a narração chegar, render.py --cues reescreve este arquivo
// com os tempos da palavra falada (o plano corta 0–0,25 s antes da 1ª palavra da frase).
window.CUES = {
  duracao: 35.0,
  planos: [
    { id: "p01", t0: 0.0, t1: 1.8 }, { id: "p02", t0: 1.8, t1: 3.6 }, { id: "p03", t0: 3.6, t1: 5.5 },
    { id: "p04", t0: 5.5, t1: 7.3 }, { id: "p05", t0: 7.3, t1: 9.4 }, { id: "p06", t0: 9.4, t1: 11.5 },
    { id: "p07", t0: 11.5, t1: 13.5 }, { id: "p08", t0: 13.5, t1: 15.0 }, { id: "p09", t0: 15.0, t1: 17.5 },
    { id: "p10", t0: 17.5, t1: 20.0 }, { id: "p11", t0: 20.0, t1: 21.6 }, { id: "p12", t0: 21.6, t1: 23.2 },
    { id: "p13", t0: 23.2, t1: 24.7 }, { id: "p14", t0: 24.7, t1: 26.2 }, { id: "p15", t0: 26.2, t1: 28.5 },
    { id: "p16", t0: 28.5, t1: 33.0 }, { id: "p17", t0: 33.0, t1: 35.0 },
  ],
};
