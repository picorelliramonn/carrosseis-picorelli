// Linha do tempo (35 s). PROVISÓRIA: será retemporizada pela narração real (ffprobe + silencedetect + transcrição),
// e as âncoras do atleta (px no quadro 1080x1920) medidas nos clipes reais.
window.CUES = {
  duracao: 35.0, fps: 30,
  beats: [
    { id: "b1", t0: 0.0, t1: 6.0 }, { id: "b2", t0: 6.0, t1: 14.0 }, { id: "b3", t0: 14.0, t1: 21.0 },
    { id: "b4", t0: 21.0, t1: 29.0 }, { id: "b5", t0: 29.0, t1: 35.0 },
  ],
  // tipo video: quadros em .quadros/<id>/0001.jpg… (preparar.py); "de" = ponto de entrada no clipe (s)
  planos: [
    { id: "hook", tipo: "video", fonte: "clipe-01", t0: 0.0, t1: 6.0, de: 0.0, zoom: [1.0, 1.04], origem: "50% 55%" },
    { id: "diag", tipo: "3d", t0: 6.0, t1: 14.0 },
    { id: "aval", tipo: "video", fonte: "clipe-02", t0: 14.0, t1: 21.0, de: 0.0, zoom: [1.0, 1.03], origem: "50% 55%" },
    { id: "ex1", tipo: "video", fonte: "clipe-03", t0: 21.0, t1: 23.0, de: 0.0, zoom: [1.04, 1.06], origem: "50% 60%", ex: 1 },
    { id: "ex2", tipo: "video", fonte: "clipe-04", t0: 23.0, t1: 25.0, de: 0.0, zoom: [1.04, 1.06], origem: "50% 60%", ex: 2 },
    { id: "ex3", tipo: "video", fonte: "clipe-05", t0: 25.0, t1: 27.0, de: 0.0, zoom: [1.04, 1.06], origem: "50% 60%", ex: 3 },
    { id: "bonus", tipo: "video", fonte: "clipe-05", t0: 27.0, t1: 29.0, de: 2.0, zoom: [1.06, 1.08], origem: "50% 60%", escuro: 0.5 },
    { id: "ficha", tipo: "ficha", t0: 29.0, t1: 35.0 },
  ],
  // pontos-chave locais (s) do Beat 2, sincronizados com a fala
  ev2: { explode: 0.4, ligamento: 2.6, musculo: 4.4, quadriceps: 6.0 },
  // âncoras provisórias (px); medir nos clipes reais
  ancoras: {
    hook: { quadril: [610, 1010], joelho: [560, 1210], tornozelo: [620, 1420], colapso: 1.4 },
    aval: { quadrilE: [470, 960], quadrilD: [610, 960], ombroE: [455, 700], ombroD: [625, 700],
      quadril: [610, 960], joelho: [585, 1170], tornozelo: [612, 1380] },
    ex1: [[330, 1180], [600, 1080]], ex2: [[330, 1180], [600, 1080]], ex3: [[330, 1180], [600, 1080]],
  },
  // legenda em pílula (texto exato da narração; tempos provisórios)
  legendas: [
    { t0: 0.0, t1: 1.6, texto: "Seu joelho entra pra dentro" }, { t0: 1.6, t1: 3.4, texto: "no agachamento ou no salto?" },
    { t0: 3.4, t1: 6.0, texto: "Isso tem nome, e a causa raramente é uma só." },
    { t0: 6.0, t1: 7.4, texto: "É o valgo dinâmico." }, { t0: 7.4, t1: 9.6, texto: "Controle de quadril e tronco," },
    { t0: 9.6, t1: 12.2, texto: "mobilidade de tornozelo e técnica de aterrissagem entram juntos." }, { t0: 12.2, t1: 14.0, texto: "Não é só fraqueza." },
    { t0: 14.0, t1: 15.8, texto: "Avalie antes de prescrever:" }, { t0: 15.8, t1: 18.4, texto: "step down e apoio em uma perna, de frente." },
    { t0: 18.4, t1: 21.0, texto: "Olhe joelho, pelve e tronco na descida." },
    { t0: 21.0, t1: 23.0, texto: "No plano, força de posterior" }, { t0: 23.0, t1: 25.0, texto: "entra junto com equilíbrio, salto e aterrissagem:" },
    { t0: 25.0, t1: 29.0, texto: "slide leg, flexão na bola e TRX." },
    { t0: 29.0, t1: 31.2, texto: "Três ajustes: foco externo," }, { t0: 31.2, t1: 33.2, texto: "descida controlada e carga só com técnica estável." },
    { t0: 33.2, t1: 35.0, texto: "Salva pra aplicar no próximo treino." },
  ],
};
