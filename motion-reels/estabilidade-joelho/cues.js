// Linha do tempo (35 s), roteiro v3. PROVISÓRIA: será retemporizada pela narração real (ffprobe + silencedetect +
// transcrição), e as âncoras do atleta (px no quadro 1080x1920) medidas nos clipes reais, no Mac.
// "pl" = registro do Media Lab PROPOSTO para o papel (midia.json); só vira definitivo após a folha de contato.
// selo: ARQUIVO (vídeo real) · ESQUEMÁTICO (3D) · QUALITATIVO (ficha), sempre visível na tela.
window.CUES = {
  duracao: 35.0, fps: 30,
  beats: [
    { id: "b1", t0: 0.0, t1: 6.0 }, { id: "b2", t0: 6.0, t1: 14.0 }, { id: "b3", t0: 14.0, t1: 21.0 },
    { id: "b4", t0: 21.0, t1: 29.0 }, { id: "b5", t0: 29.0, t1: 35.0 },
  ],
  // tipo video: quadros em .quadros/<id>/0001.jpg…; "de" = ponto de entrada no clipe (s)
  planos: [
    { id: "hook", tipo: "video", fonte: "clipe-01", pl: "PL-2026-0029", rotulo: "Agachamento · frontal", t0: 0.0, t1: 3.2, de: 0.1, zoom: [1.0, 1.03], origem: "50% 55%" },
    { id: "hook2", tipo: "video", fonte: "clipe-02", pl: "PL-2026-0095", rotulo: "Salto · lateral", t0: 3.2, t1: 6.0, de: 0.0, zoom: [1.0, 1.03], origem: "50% 55%" },
    { id: "diag", tipo: "3d", t0: 6.0, t1: 14.0 },
    { id: "aval", tipo: "video", fonte: "clipe-03", pl: "PL-2026-0042", rotulo: "Apoio unipodal · frontal", t0: 14.0, t1: 21.0, de: 3.0, zoom: [1.0, 1.03], origem: "50% 55%" },
    { id: "ex1", tipo: "video", fonte: "clipe-04", pl: "PL-2026-0043", rotulo: "Terra unilateral · lateral", t0: 21.0, t1: 23.0, de: 4.0, zoom: [1.04, 1.06], origem: "50% 60%", ex: 1 },
    { id: "ex2", tipo: "video", fonte: "clipe-05", pl: "PL-2026-0045", rotulo: "Agachamento búlgaro · lateral", t0: 23.0, t1: 25.0, de: 1.0, zoom: [1.06, 1.08], origem: "45% 60%", ex: 2 },
    { id: "ex3", tipo: "video", fonte: "clipe-06", pl: "PL-2026-0041", rotulo: "Avanço com bola · lateral", t0: 25.0, t1: 27.0, de: 2.0, zoom: [1.04, 1.06], origem: "50% 60%", ex: 3 },
    { id: "salto", tipo: "video", fonte: "clipe-07", pl: "PL-2026-0096", rotulo: "Salto horizontal · lateral", t0: 27.0, t1: 29.0, de: 0.5, zoom: [1.02, 1.04], origem: "40% 60%", ex: 4 },
    { id: "ficha", tipo: "ficha", t0: 29.0, t1: 35.0 },
  ],
  // pontos-chave locais (s) do Beat 2, sincronizados com a fala (fatores entram juntos; valgo = resultante)
  ev2: { explode: 0.2, ligamento: 0.9, quadril: 1.4, tornozelo: 3.6, aterrissagem: 4.9, valgo: 6.1 },
  // âncoras provisórias (px); medir nos clipes reais
  ancoras: {
    hook: { quadril: [610, 1010], joelho: [585, 1210], tornozelo: [620, 1420] },
    aval: { quadrilE: [470, 960], quadrilD: [610, 960], ombroE: [455, 700], ombroD: [625, 700],
      quadril: [610, 960], joelho: [585, 1170], tornozelo: [612, 1380] },
  },
  // legenda em pílula (texto exato da narração v3; tempos provisórios)
  legendas: [
    { t0: 0.0, t1: 1.6, texto: "Seu joelho entra pra dentro" }, { t0: 1.6, t1: 3.4, texto: "no agachamento ou no salto?" },
    { t0: 3.4, t1: 6.0, texto: "Isso tem nome, e a causa raramente é uma só." },
    { t0: 6.0, t1: 7.4, texto: "É o valgo dinâmico." }, { t0: 7.4, t1: 9.6, texto: "Controle de quadril e tronco," },
    { t0: 9.6, t1: 12.2, texto: "mobilidade de tornozelo e técnica de aterrissagem entram juntos." }, { t0: 12.2, t1: 14.0, texto: "Não é só fraqueza." },
    { t0: 14.0, t1: 15.8, texto: "Avalie antes de prescrever:" }, { t0: 15.8, t1: 18.4, texto: "apoio em uma perna, de frente." },
    { t0: 18.4, t1: 21.0, texto: "Olhe joelho, pelve e tronco no movimento." },
    { t0: 21.0, t1: 23.0, texto: "No plano: terra unilateral," }, { t0: 23.0, t1: 25.0, texto: "agachamento búlgaro," },
    { t0: 25.0, t1: 27.0, texto: "avanço com carga," }, { t0: 27.0, t1: 29.0, texto: "junto com salto e aterrissagem." },
    { t0: 29.0, t1: 31.2, texto: "Três ajustes: foco externo," }, { t0: 31.2, t1: 33.2, texto: "descida controlada e carga só com técnica estável." },
    { t0: 33.2, t1: 35.0, texto: "Salva pra aplicar no próximo treino." },
  ],
};
