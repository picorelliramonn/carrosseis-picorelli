// Última Trilha 2026 — cena única, função pura do tempo: window.seek(t) (t em segundos, quadro = round(t*30)).
// Proibido: setTimeout, setInterval, requestAnimationFrame, Date.now, Math.random, translate3d, will-change, CSS animado.
// Tempos de fala: cues.js (gerado por ferramentas/gerar_cues.py a partir de tempos.json).
(function () {
  const E = window.Engine, FX = window.Efeitos, R = window.ROTA, CU = window.CUES, M = CU.marcos, D = CU.duracao;
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s) => document.querySelector(s);
  const f = (x, d = 3) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(d);
  const pad = (n) => String(n).padStart(4, "0");
  const clamp = E.clamp, lerp = E.lerp, prog = E.prog;
  const mk = (p, tag, a = {}) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };

  // Cortes da abertura — os MESMOS de ferramentas/montar_voz.py (jump cut na pausa 1,98–2,80 s)
  const AB = [[0.0, 0.5], [1.605, 2.675]];            // [tempo do vídeo, tempo da fonte]

  // Mídia em tela cheia por cena: [vt0, vt1, pasta, src0, src1, fps, nQuadros]  (100% muda; áudio só no mix)
  const W = M.bloco2 - 0.3;                           // início da cortina (wipe) mapa → Guerrilha
  const CLIPES = [
    [W, M.guerrilha - 0.05, "guerrilha", 0.3, 3.5, 60, 804],               // travessia na ponte flutuante
    [M.guerrilha - 0.05, M.duas_categorias, "guerrilha", 9.3, 11.0, 60, 804], // puxada da caminhonete
    [M.duas_categorias, M.alfa, "guerrilha", 11.2, 13.35, 60, 804],          // rede de escalada
    [M.alfa, M.bravo, "drone", 0.0, 4.3, 30, 131],                          // drone: fila correndo (ALPHA)
    [M.bravo, M.panoramica, "bravo", 0.0, 3.55, 30, 108],                   // caminhada na trilha da falésia (BRAVO), ~0,83x
    [M.corte_pano, D, "pano", 7.6, 11.6, 60, 246, 7.5],                     // só a paisagem limpa, a partir de "Escolha sua categoria"
  ];

  // ── Câmera virtual (centro no palco + zoom). Interpolação inOutCubic, zoom geométrico. ──
  const CAM = [
    [M.mergulho, 1150, 2150, 0.12],
    [M.narr_inicio, 1150, 2150, 0.34],
    [M.coqueirinho - 0.45, 1150, 2150, 0.355],
    [M.coqueirinho + 0.15, 1700, 2330, 0.62],
    [M.dedo - 0.3, 1700, 2360, 0.63],
    [M.dedo + 0.25, 1450, 3550, 0.62],
    [M.mirante - 0.3, 1460, 3530, 0.63],
    [M.mirante + 0.25, 1450, 2300, 0.62],
    [W, 1480, 2290, 0.66],
    [M.bloco2, 1560, 2260, 1.15],                     // zoom cartográfico rápido junto com a cortina
  ];
  function camera(t) {
    if (t <= CAM[0][0]) return { cx: CAM[0][1], cy: CAM[0][2], z: CAM[0][3] };
    for (let i = 0; i < CAM.length - 1; i++) {
      const a = CAM[i], b = CAM[i + 1];
      if (t <= b[0]) {
        const u = E.ease.inOutCubic(prog(t, a[0], b[0] - a[0]));
        return { cx: lerp(a[1], b[1], u), cy: lerp(a[2], b[2], u), z: Math.exp(lerp(Math.log(a[3]), Math.log(b[3]), u)) };
      }
    }
    const l = CAM[CAM.length - 1];
    return { cx: l[1], cy: l[2], z: l[3] };
  }
  const proj = (c, x, y) => [(x - c.cx) * c.z + 540, (y - c.cy) * c.z + 900];

  // ── Palco: retícula, curvas de nível ilustrativas, rota real, waypoints, perfil ──
  const svg = $("#mapa");
  const WP = Object.fromEntries(R.waypoints.map((w) => [w.id, w]));
  const els = {};
  function montarPalco() {
    const g = mk(svg, "g", { stroke: "rgba(245,245,245,0.06)", "stroke-width": 2 });
    for (let x = 0; x <= 3600; x += 120) mk(g, "line", { x1: x, x2: x, y1: 0, y2: 4800 });
    for (let y = 0; y <= 4800; y += 120) mk(g, "line", { x1: 0, x2: 3600, y1: y, y2: y });
    const cr = mk(svg, "g", { stroke: "rgba(245,245,245,0.16)", "stroke-width": 3 });
    for (let x = 240; x < 3600; x += 480) for (let y = 240; y < 4800; y += 480) mk(cr, "path", { d: `M${x - 16} ${y}H${x + 16}M${x} ${y - 16}V${y + 16}` });
    // Curvas de nível ILUSTRATIVAS (sem cota): laços concêntricos determinísticos em torno do platô
    const cn = mk(svg, "g", { fill: "none", stroke: "rgba(184,187,194,0.10)", "stroke-width": 3 });
    for (let k = 1; k <= 11; k++) {
      let d = "";
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2;
        const r = 170 * k * (1 + 0.10 * Math.sin(3 * a + k * 0.7) + 0.06 * Math.sin(5 * a - k * 1.3));
        d += (i ? "L" : "M") + f(1350 + r * 0.62 * Math.cos(a), 1) + " " + f(2650 + r * 1.05 * Math.sin(a), 1);
      }
      mk(cn, "path", { d: d + "Z" });
    }
    // Rota real (542 pontos): base apagada + traçado oliva desenhado ao vivo
    mk(svg, "path", { d: R.path, fill: "none", stroke: "rgba(245,245,245,0.16)", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round" });
    els.rota = mk(svg, "path", { d: R.path, fill: "none", stroke: "#73874D", "stroke-width": 11, "stroke-linecap": "round", "stroke-linejoin": "round" });
    els.cabeca = mk(svg, "circle", { r: 16, fill: "#F5F5F5" });
    // Seta "COQUEIRINHO →" apontando para a enseada (leste)
    els.seta = mk(svg, "g", { stroke: "#F5F5F5", "stroke-width": 5, fill: "none", "stroke-linecap": "round" });
    els.setaL = mk(els.seta, "path", { d: "M1900 2330 H2330", "stroke-dasharray": "18 16" });
    mk(els.seta, "path", { d: "M2296 2300 L2334 2330 L2296 2360" });
    // Waypoints
    els.wp = {};
    for (const w of R.waypoints) {
      const gg = mk(svg, "g");
      const anel = mk(gg, "circle", { cx: w.x, cy: w.y, r: 22, fill: "none", stroke: "#73874D", "stroke-width": 5 });
      mk(gg, "circle", { cx: w.x, cy: w.y, r: 20, fill: "#0B0B0C", stroke: "#F5F5F5", "stroke-width": 6 });
      const miolo = mk(gg, "circle", { cx: w.x, cy: w.y, r: 8, fill: "#73874D" });
      els.wp[w.id] = { g: gg, anel, miolo };
    }
    // Perfil de altimetria real
    const [px0, py0, px1, py1] = R.perfil_caixa;
    const pg = els.perfil = mk(svg, "g");
    mk(pg, "line", { x1: px0, x2: px1, y1: py1, y2: py1, stroke: "rgba(245,245,245,0.3)", "stroke-width": 3 });
    mk(pg, "path", { d: R.perfil_path, fill: "none", stroke: "#F5F5F5", "stroke-width": 5, "stroke-linejoin": "round" });
    const ip = R.waypoints.find((w) => w.id === "plato").idx;
    const xp = px0 + (R.acum_m[ip] / R.acum_m[R.acum_m.length - 1]) * (px1 - px0);
    mk(pg, "line", { x1: xp, x2: xp, y1: py0 - 40, y2: py1, stroke: "#73874D", "stroke-width": 4, "stroke-dasharray": "12 10" });
    mk(pg, "circle", { cx: xp, cy: py0, r: 14, fill: "#73874D" });
    const tx = (x, y, s, txt, cor = "#B8BBC2", w = 600) => { const n = mk(pg, "text", { x, y, fill: cor, "font-family": "InterText", "font-weight": w, "font-size": s, "letter-spacing": s * 0.18 }); n.textContent = txt; return n; };
    tx(px0, py0 - 90, 80, "PERFIL DE ALTIMETRIA · 3,2 KM");
    tx(xp + 36, py0 + 10, 88, "52,4 M", "#F5F5F5", 700);
    tx(px0, py1 + 110, 72, "1,8 M");
    tx(px1 - 300, py1 + 110, 80, "+76 M", "#F5F5F5", 700);
    // Rótulos grandes só para o preview do palco inteiro
    els.lblPalco = mk(svg, "g", { display: "none" });
    const POS = { entrada: [w0 => w0.x + 44, w0 => w0.y + 18, "start"], tartarugas: [w0 => w0.x - 40, w0 => w0.y - 50, "end"],
      plato: [w0 => w0.x - 700, w0 => w0.y + 100, "start"], dedo: [w0 => w0.x + 430, w0 => w0.y + 100, "end"] };
    for (const w of R.waypoints) {
      const P = POS[w.id];
      const n = mk(els.lblPalco, "text", { x: P[0](w), y: P[1](w), "text-anchor": P[2], fill: "#F5F5F5", "font-family": "InterDisplay", "font-weight": 700, "font-size": 60, "letter-spacing": 5 });
      n.textContent = `${w.nome} · ${Math.round(w.ele)} M`;
    }
    const nq = mk(els.lblPalco, "text", { x: 1960, y: 2290, fill: "#F5F5F5", "font-family": "InterDisplay", "font-weight": 700, "font-size": 60, "letter-spacing": 5 });
    nq.textContent = "COQUEIRINHO";
  }

  // ── Rótulos de waypoint projetados na tela ──
  // [id, título, sub, âncora no palco (x,y), alinhamento, dx, dy, de, até]
  const ROT = [
    ["entrada", "ENTRADA DAS FALÉSIAS", "KM 0", WP.entrada.x, WP.entrada.y, "l", 26, -22, M.narr_inicio + 0.3, M.coqueirinho - 0.25],
    ["coq", "COQUEIRINHO →", "ENSEADA", 2330, 2330, "r", 0, -112, M.coqueirinho, M.dedo - 0.2],
    ["plato", "PLATÔ DAS FALÉSIAS · 52 M", "PONTO MAIS ALTO · KM 1,2", WP.plato.x, WP.plato.y, "l", -20, 40, M.dedo, M.mirante - 0.05],
    ["dedo", "DEDO DE DEUS · 40 M", "MIRANTE · KM 1,5", WP.dedo.x, WP.dedo.y, "r", 20, -128, M.dedo + 0.25, M.mirante - 0.05],
    ["tart", "MIRANTE DAS TARTARUGAS · 49 M", "KM 2,4", WP.tartarugas.x, WP.tartarugas.y, "r", -30, -128, M.mirante, W],
  ];
  function montarRotulos() {
    const box = $("#rotulos");
    els.rot = ROT.map((r) => {
      const d = document.createElement("div");
      d.className = "wp scrim";
      d.innerHTML = `<span class="s">${r[2]}</span>${r[1]}`;
      box.appendChild(d);
      return d;
    });
  }
  // Régua tática da abertura (marcas a cada 48 px na borda esquerda da área útil)
  function montarRegua() {
    const g = $("#regua");
    for (let y = 360; y <= 1440; y += 48) mk(g, "line", { x1: 72, x2: y % 192 === 0 ? 96 : 86, y1: y, y2: y });
  }

  // ── Ato 3, plano B: retícula topográfica, barras de distância reais (0–10 km), fotos e tipografia cinética ──
  function montarPlanoB() {
    const s = $("#topo");
    els.topoG = mk(s, "g");
    const gg = mk(els.topoG, "g", { stroke: "rgba(245,245,245,0.07)", "stroke-width": 1.5 });
    for (let x = 72; x <= 1080; x += 96) mk(gg, "line", { x1: x, x2: x, y1: -96, y2: 2016 });
    for (let y = -96; y <= 2016; y += 96) mk(gg, "line", { x1: 0, x2: 1080, y1: y, y2: y });
    const cn = mk(els.topoG, "g", { fill: "none", stroke: "rgba(115,135,77,0.22)", "stroke-width": 2 });
    for (let k = 1; k <= 9; k++) {
      let d = "";
      for (let i = 0; i <= 96; i++) {
        const a = (i / 96) * Math.PI * 2, r = 90 * k * (1 + 0.12 * Math.sin(3 * a + k) + 0.07 * Math.sin(5 * a - k * 1.7));
        d += (i ? "L" : "M") + f(760 + r * 0.9 * Math.cos(a), 1) + " " + f(900 + r * 1.2 * Math.sin(a), 1);
      }
      mk(cn, "path", { d: d + "Z" });
    }
    const b = $("#barras"), x0 = 72, px = 88.8;          // escala 0–10 km na largura útil
    // [categoria, rótulo, km de falésias, mín, máx] — falésias em oliva, resto do percurso em branco, faixa mín–máx em #4F5E34
    const LIN = [["BRAVO", "4 A 6 KM · 3,2 KM FALÉSIAS", 3.2, 4, 6], ["ALPHA", "8 A 10 KM · ±6 KM FALÉSIAS", 6, 8, 10]];
    els.barras = LIN.map((l, i) => {
      const y = 1110 + i * 76;
      const tx = mk(b, "text", { x: x0, y, class: "barlab" });
      tx.innerHTML = `${l[0]} <tspan class="s">· ${l[1]}</tspan>`;
      mk(b, "rect", { x: x0, y: y + 14, width: 10 * px, height: 14, fill: "rgba(245,245,245,0.08)" });
      const resto = mk(b, "rect", { x: x0, y: y + 14, width: 0, height: 14, fill: "#F5F5F5" });
      const fal = mk(b, "rect", { x: x0, y: y + 14, width: 0, height: 14, fill: "#73874D" });
      const faixa = mk(b, "rect", { x: x0 + l[3] * px, y: y + 14, width: 0, height: 14, fill: "#4F5E34" });
      return { tx, resto, fal, faixa, l };
    });
    const lg = mk(b, "g");
    mk(lg, "rect", { x: x0, y: 1252, width: 14, height: 14, fill: "#73874D" });
    const lt = mk(lg, "text", { x: x0 + 24, y: 1265, class: "escala" }); lt.textContent = "FALÉSIAS";
    mk(lg, "rect", { x: x0 + 170, y: 1252, width: 14, height: 14, fill: "#4F5E34" });
    const lt2 = mk(lg, "text", { x: x0 + 194, y: 1265, class: "escala" }); lt2.textContent = "VARIAÇÃO DO PERCURSO";
    els.legBarras = lg;
    for (const k of [0, 5, 10]) {
      mk(b, "line", { x1: x0 + k * px, x2: x0 + k * px, y1: 1300, y2: 1312, stroke: "#B8BBC2", "stroke-width": 2 });
      const e = mk(b, "text", { x: x0 + k * px - (k === 10 ? 60 : 0), y: 1332, class: "escala" }); e.textContent = `${k} KM`;
    }
  }
  function planoB(t) {
    const on = janela(t, M.panoramica, M.corte_pano);
    show($("#planoB"), on);
    if (!on) return;
    els.topoG.setAttribute("transform", `translate(0 ${f(((t - M.panoramica) * 24) % 96, 2)})`);   // deriva lenta da retícula
    card($("#pbFoto1"), t, M.panoramica + 0.25, M.corte_pano + 1);
    card($("#pbFoto2"), t, M.panoramica + 0.5, M.corte_pano + 1);
    for (const [sel, t0, t1] of [["#pbK1", M.panoramica + 0.05, M.percurso - 0.05], ["#pbK2", M.percurso - 0.05, M.corte_pano + 1]]) {
      const k = $(sel); show(k, janela(t, t0, t1));
      if (!janela(t, t0, t1)) continue;
      const u = E.outBack(prog(t, t0, 0.4), 1.6);
      const beat = Math.floor((t - t0) / E.BEAT) * E.BEAT + t0;      // pulso rítmico a cada batida
      const pulso = 0.02 * E.bump(t, beat, 0.3);
      k.style.transform = `scale(${f(0.95 + 0.05 * u + pulso, 4)})`;
      FX.clipReveal(k, t - t0, 0, 0.3);
    }
    els.barras.forEach((r, i) => {
      const t0 = M.panoramica + 0.5 + i * E.BEAT, px = 88.8, l = r.l;
      const u = E.ease.outCubic(prog(t, t0, 0.45));
      r.fal.setAttribute("width", f(u * l[2] * px, 1));
      r.resto.setAttribute("width", f(u * l[3] * px, 1));
      r.faixa.setAttribute("width", f(E.ease.outCubic(prog(t, t0 + 0.3, 0.35)) * (l[4] - l[3]) * px, 1));
      r.tx.style.opacity = f(clamp((t - t0) / 0.15), 3);
    });
    els.legBarras.style.opacity = f(clamp((t - M.panoramica - 1.3) / 0.2), 3);
  }

  // ── Legenda: pílula centralizada, palavra ativa acesa ──
  const LEG = CU.legenda;
  function legendaHTML(b, t) {
    const ws = b.texto.split(" ");
    let ativa = 0;
    b.palavras_de.forEach((p, i) => { if (t >= p) ativa = i; });
    return ws.map((w, i) => `<span class="p${i === ativa ? " on" : ""}${b.destaque.includes(w) ? " kw" : ""}">${w}</span>`).join(" ");
  }

  // ── utilidades ──
  const show = (el, on) => { el.style.display = on ? "" : "none"; };
  const janela = (t, a, b) => t >= a && t < b;
  function entra(el, t, t0, dur = 0.32) { FX.clipReveal(el, t - t0, 0, dur); }
  function sai(el, t, t1, dur = 0.2) { el.style.opacity = f(1 - E.ease.outCubic(prog(t, t1 - dur, dur)), 4); }
  function pop(el, t, t0) {                        // pouso 0,95 → 1 com leve ultrapassagem (outBack), na batida
    const u = E.outBack(prog(t, t0, 0.4), 1.6);
    el.style.transform = `scale(${f(0.95 + 0.05 * u, 4)})`;
    el.style.opacity = f(clamp((t - t0) / 0.1), 4);
  }
  function card(el, t, t0, t1) {
    show(el, janela(t, t0, t1));
    if (!janela(t, t0, t1)) return;
    entra(el, t, t0, 0.34);
    el.style.transform = `scale(${f(0.96 + 0.04 * E.ease.outCubic(prog(t, t0, 0.4)), 4)})`;
    el.style.transformOrigin = "0 0";
    sai(el, t, t1);
  }

  const imgQ = $("#quadro");
  const pend = [];
  function src(img, s) { if (img.getAttribute("src") !== s) { img.setAttribute("src", s); pend.push(img); } }

  function midiaClipe(t) {
    for (const c of CLIPES) if (t >= c[0] && t < c[1]) {
      const s = c[3] + (t - c[0]) * ((c[4] - c[3]) / (c[1] - c[0]));
      const off = c[7] || 0;
      return { arq: `.work/frames/${c[2]}/${pad(clamp(Math.round((s - off) * c[5]), 0, c[6] - 1))}.jpg`, t0: c[0] };
    }
    return null;
  }

  // ── seek ──
  function seek(t) {
    t = Math.round(t * 30) / 30;
    const c = camera(t);

    // 1. Mídia real (tela cheia, cor natural)
    const midia = $("#midia");
    const clipe = midiaClipe(t);
    const naMidia = t < M.mergulho + 0.4 || !!clipe;
    show(midia, naMidia);
    imgQ.style.opacity = "1"; imgQ.style.transform = "";
    midia.style.zIndex = t >= W ? "2" : "";
    midia.style.clipPath = "";
    if (t < M.inserto_baia) {
      const seg = t < AB[1][0] ? AB[0] : AB[1];
      src(imgQ, `.work/frames/abertura/${pad(Math.min(300, Math.round((seg[1] + (t - seg[0])) * 30)))}.jpg`);
    } else if (t < M.mergulho + 0.4) {
      src(imgQ, "02-midias-reais/fotos/foto-baia-coqueirinho.jpg");
      const amb = 1 + 0.06 * E.ease.inOutSine(prog(t, M.inserto_baia, M.mergulho - M.inserto_baia));
      const mg = prog(t, M.mergulho, 0.4);
      imgQ.style.transform = `scale(${f(amb * FX.zoomPunch(t - M.inserto_baia) * (1 + 0.6 * Math.pow(mg, 3)), 4)})`;
      imgQ.style.opacity = f(1 - E.ease.inOutCubic(mg), 4);
    } else if (clipe) {
      src(imgQ, clipe.arq);
      imgQ.style.transform = `scale(${f(FX.zoomPunch(t - clipe.t0), 4)})`;
      if (t < M.bloco2) {                              // cortina cartográfica esq. → dir. com fio oliva
        const u = E.ease.inOutCubic(prog(t, W, 0.3));
        midia.style.clipPath = `inset(0 ${f(100 * (1 - u), 2)}% 0 0)`;
      }
    }
    const wipe = $("#wipe");
    show(wipe, janela(t, W, M.bloco2));
    wipe.style.left = f(1080 * E.ease.inOutCubic(prog(t, W, 0.3)) - 3, 1) + "px";
    $("#veu").style.opacity = f(0.58 * E.ease.inOutSine(prog(t, M.lockup, 0.8)), 4);

    // 2. Palco cartográfico
    const palco = $("#palco");
    const noPalco = t >= M.mergulho && t < M.bloco2;
    show(palco, noPalco);
    if (noPalco) {
      palco.style.transform = `translate(${f(540 - c.cx * c.z, 2)}px, ${f(900 - c.cy * c.z, 2)}px) scale(${f(c.z, 5)})`;
      palco.style.opacity = f(E.ease.inOutCubic(prog(t, M.mergulho, 0.4)), 4);
      const u = FX.drawPath(els.rota, t - M.narr_inicio, 0, 3.6);
      const L = els.rota._L, p = els.rota.getPointAtLength(L * u);
      els.cabeca.setAttribute("cx", f(p.x, 1)); els.cabeca.setAttribute("cy", f(p.y, 1));
      els.cabeca.style.display = u > 0 && u < 1 ? "" : "none";
      els.seta.style.display = t >= M.coqueirinho - 0.1 ? "" : "none";
      FX.drawPath(els.setaL, t - M.coqueirinho, -0.1, 0.5);
      const ativo = { entrada: M.narr_inicio, plato: M.dedo, dedo: M.dedo + 0.25, tartarugas: M.mirante };
      for (const id in els.wp) {
        const w = els.wp[id], ta = ativo[id], fase = t - ta;
        w.g.style.opacity = t >= ta ? "1" : "0.35";
        if (fase >= 0 && fase < 1.0) {
          const k = (fase % 0.5) / 0.5;
          w.anel.setAttribute("r", f(22 + 46 * E.ease.outCubic(k), 2));
          w.anel.style.opacity = f(1 - k, 3);
        } else { w.anel.setAttribute("r", "22"); w.anel.style.opacity = t >= ta ? "1" : "0"; }
      }
      els.perfil.style.opacity = "0";
    }

    // 3. UI — abertura
    const naAbertura = t < M.mergulho;
    show($("#miras"), naAbertura);
    if (naAbertura) {
      const y = 360 + ((Math.floor(t / E.BEAT) * 48) % 1104);          // marca da régua avança 1 casa por batida
      $("#reguaMarca").setAttribute("y1", y); $("#reguaMarca").setAttribute("y2", y);
    }
    show($("#tagTopo"), naAbertura);
    const bd = $("#badge"); show(bd, naAbertura); entra(bd, t, 0.45, 0.32);
    const g = $("#gancho");
    show(g, t < 3.0);
    g.style.opacity = f(1 - prog(t, 2.8, 0.2), 4);
    const kk = E.kick(t, 0.5, 0.8, -10, 0.03);
    g.querySelectorAll(".ln")[1].style.transform = `translate(0px, ${f(kk.y, 2)}px) scale(${f(kk.sx, 4)}, ${f(kk.sy, 4)})`;
    const chD = $("#chipDomingo"); show(chD, janela(t, M.domingo - 0.05, 3.2)); entra(chD, t, M.domingo - 0.05); sai(chD, t, 3.2, 0.15);
    const kT = $("#kinTrilha"); show(kT, janela(t, M.ultima_trilha - 0.05, M.do_brasil - 0.05)); pop(kT, t, M.ultima_trilha - 0.05);
    const kB = $("#kinBrasil"); show(kB, janela(t, M.do_brasil - 0.05, M.mergulho + 0.15)); pop(kB, t, M.do_brasil - 0.05);
    if (t >= M.mergulho) kB.style.opacity = f(1 - prog(t, M.mergulho, 0.15), 3);
    // bloco de distâncias: entra quando o gancho sai (3,0 s), logo no início, sob as palavras cinéticas
    const chK = $("#chipKm"); show(chK, janela(t, 3.0, M.mergulho)); entra(chK, t, 3.0, 0.34);
    FX.telemetryDecode($("#chipKmV"), t - 3.0, 0.1, 0.4);
    FX.telemetryDecode($("#chipKmV2"), t - 3.0, 0.35, 0.35);

    // UI — mapa
    const tele = $("#tele");
    show(tele, janela(t, M.narr_inicio, M.coqueirinho - 0.1));
    entra(tele, t, M.narr_inicio);
    FX.telemetryDecode($("#teleV"), t - M.narr_inicio, 0.25, 0.5);
    FX.telemetryDecode($("#teleV2"), t - M.narr_inicio, 0.5, 0.35);
    sai(tele, t, M.coqueirinho - 0.1);
    card($("#cardFalesias"), t, M.narr_inicio + 1.0, M.coqueirinho - 0.1);
    card($("#cardBaia"), t, M.coqueirinho + 0.05, M.dedo - 0.05);
    card($("#cardPlaca"), t, M.dedo + 0.1, M.mirante - 0.05);
    els.rot.forEach((d, i) => {
      const r = ROT[i], on = noPalco && janela(t, r[8], r[9]);
      show(d, on);
      if (!on) return;
      const [x, y] = proj(c, r[3], r[4]);
      const w = d.offsetWidth;
      d.style.left = f(clamp(r[5] === "l" ? x + r[6] : x + r[6] - w, 72, 960 - w), 1) + "px";
      d.style.top = f(y + r[7], 1) + "px";
      entra(d, t, r[8], 0.3);
      sai(d, t, r[9]);
    });

    // UI — Guerrilha e categorias
    const sg = $("#stGuerrilha");
    show(sg, janela(t, M.bloco2 + 0.2, M.alfa));
    entra(sg.querySelector(".selo"), t, M.bloco2 + 0.2);
    const sgt = $("#stGuerrilhaT"); sgt.style.visibility = t >= M.guerrilha ? "visible" : "hidden"; entra(sgt, t, M.guerrilha);
    const sc = $("#stCategorias"); show(sc, janela(t, M.duas_categorias, M.alfa)); entra(sc, t, M.duas_categorias);
    for (const [sel, t0, t1] of [["#pAlpha", M.alfa, M.bravo], ["#pBravo", M.bravo, M.panoramica]]) {
      const p = $(sel);
      show(p, janela(t, t0, t1)); entra(p, t, t0, 0.34);
      p.querySelector(".barra").style.transform = `scaleY(${f(E.ease.outCubic(prog(t, t0, 0.4)), 4)})`;
      p.querySelector(".barra").style.transformOrigin = "50% 0";
    }

    planoB(t);

    // Legenda
    const leg = $("#legenda"), pil = $("#pilula");
    const b = t < M.lockup ? LEG.find((x) => t >= x.de && t < x.ate) : null;
    show(leg, !!b);
    if (b) {
      const h = legendaHTML(b, t);
      if (pil.innerHTML !== h) pil.innerHTML = h;
      const u = E.ease.outCubic(prog(t, b.de, 0.15));
      pil.style.opacity = f(u, 4);
      pil.style.transform = `translate(0px, ${f(12 * (1 - u), 2)}px)`;
    }

    // Lockup final
    const lk = $("#lock");
    show(lk, t >= M.lockup);
    if (t >= M.lockup) {
      const T = M.lockup;
      for (const [s, t0] of [["#lkCarimbo", T], ["#lkTitulo", T + 0.5], ["#lkDados", T + 1.5], ["#lkCta", T + 2.0], ["#lkRodape", T + 2.0]]) {
        const e = $(s); e.style.visibility = t >= t0 ? "visible" : "hidden"; entra(e, t, t0);
      }
      const lns = $("#lkTitulo").querySelectorAll(".ln");
      lns[1].style.visibility = t >= T + 1.0 ? "visible" : "hidden";
      FX.clipReveal(lns[1], t - (T + 1.0), 0, 0.32);
    }

    const ps = pend.splice(0).map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => {})));
    return Promise.all(ps);
  }

  montarPalco();
  montarRotulos();
  montarRegua();
  montarPlanoB();
  window.seek = seek;
  window.ready = document.fonts.ready.then(() => Promise.all(Array.from(document.images).filter((i) => i.getAttribute("src")).map((i) => i.decode().catch(() => {}))));
})();
