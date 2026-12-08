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
  // B-roll mudo no monitor do dossiê: [início no vídeo, início na fonte, rótulo]
  const BROLL = [[18.2, 2.3, "BORDA DA FALÉSIA"], [20.4, 12.9, "SUBIDA ÍNGREME"], [22.9, 17.3, "PAREDÃO"]];
  const PANO = { de: 5.5, ate: 11.6, offset: 5.4, fps: 60, n: 372 };   // quadros extraídos a partir de 5,4 s, 60 fps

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
    [17.0, 1450, 2290, 0.635],
    [17.6, 1400, 2950, 0.30],
    [M.bloco2 - 0.4, 1400, 2950, 0.305],
    [M.bloco2 + 0.3, 2900, 2400, 1.0],
    [M.alfa - 0.55, 2900, 2412, 1.0],
    [M.alfa - 0.05, 2900, 3700, 1.0],
    [M.panoramica - 0.3, 2900, 3712, 1.0],
    [M.panoramica, 2900, 3712, 0.82],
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
    ["tart", "MIRANTE DAS TARTARUGAS · 49 M", "KM 2,4", WP.tartarugas.x, WP.tartarugas.y, "r", -30, -128, M.mirante, 17.3],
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

  // ── Legenda ──
  const LEG = CU.legenda;
  function legendaHTML(b) {
    return b.texto.split(" ").map((w) => (b.destaque.includes(w)
      ? `<span class="hl"><i class="band"></i><i class="haste l"></i><i class="haste r"></i><span class="w">${w}</span></span>` : w)).join(" ");
  }

  // ── utilidades de visibilidade ──
  const show = (el, on) => { el.style.display = on ? "" : "none"; };
  const janela = (t, a, b) => t >= a && t < b;
  function entra(el, t, t0, dur = 0.32) {        // clipReveal + pouso 0,96 → 1 (pousa, sem escalar do zero)
    const lt = t - t0;
    FX.clipReveal(el, lt, 0, dur);
    return lt;
  }
  function sai(el, t, t1, dur = 0.2) {           // saída 30–50% mais curta que a entrada
    el.style.opacity = f(1 - E.ease.outCubic(prog(t, t1 - dur, dur)), 4);
  }
  function card(el, t, t0, t1) {
    show(el, janela(t, t0, t1));
    if (!janela(t, t0, t1)) return;
    entra(el, t, t0, 0.34);
    const u = E.ease.outCubic(prog(t, t0, 0.4));
    el.style.transform = `scale(${f(0.96 + 0.04 * u, 4)})`;
    el.style.transformOrigin = "0 0";
    sai(el, t, t1);
  }

  const imgQ = $("#quadro"), imgB = $("#broll");
  const pend = [];
  function src(img, s) {
    if (img.getAttribute("src") !== s) { img.setAttribute("src", s); pend.push(img); }
  }

  // ── seek ──
  function seek(t) {
    t = Math.round(t * 30) / 30;
    const c = camera(t);

    // 1. Mídia real
    const midia = $("#midia");
    const naMidia = t < M.mergulho + 0.4 || t >= M.panoramica;
    show(midia, naMidia);
    imgQ.style.opacity = "1";
    imgQ.style.transform = "";
    if (t < M.inserto_baia) {
      const seg = t < AB[1][0] ? AB[0] : AB[1];
      const s = seg[1] + (t - seg[0]);
      src(imgQ, `.work/frames/abertura/${pad(Math.min(300, Math.round(s * 30)))}.jpg`);
    } else if (t < M.mergulho + 0.4) {
      src(imgQ, "02-midias-reais/fotos/foto-baia-coqueirinho.jpg");
      const amb = 1 + 0.06 * E.ease.inOutSine(prog(t, M.inserto_baia, M.mergulho - M.inserto_baia));
      const punch = FX.zoomPunch(t - M.inserto_baia);
      const mergulho = prog(t, M.mergulho, 0.4);
      imgQ.style.transform = `scale(${f(amb * punch * (1 + 0.6 * Math.pow(mergulho, 3)), 4)})`;
      imgQ.style.opacity = f(1 - E.ease.inOutCubic(mergulho), 4);
    } else if (t >= M.panoramica) {
      const s = PANO.de + (t - M.panoramica) * ((PANO.ate - PANO.de) / (D - M.panoramica));
      src(imgQ, `.work/frames/pano/${pad(clamp(Math.round((s - PANO.offset) * PANO.fps), 0, PANO.n - 1))}.jpg`);
      imgQ.style.transform = `scale(${f(FX.zoomPunch(t - M.panoramica), 4)})`;
    }
    // Escurecimento progressivo do lockup (uniforme, até 0,58)
    $("#veu").style.opacity = f(0.58 * E.ease.inOutSine(prog(t, M.lockup, 0.8)), 4);

    // 2. Palco
    const palco = $("#palco");
    const noPalco = t >= M.mergulho && t < M.panoramica;
    show(palco, noPalco);
    if (noPalco) {
      palco.style.transform = `translate(${f(540 - c.cx * c.z, 2)}px, ${f(900 - c.cy * c.z, 2)}px) scale(${f(c.z, 5)})`;
      palco.style.opacity = f(E.ease.inOutCubic(prog(t, M.mergulho, 0.4)) * (1 - E.ease.inOutCubic(prog(t, M.panoramica - 0.3, 0.3))), 4);
      // traçado ao vivo
      const u = FX.drawPath(els.rota, t - M.narr_inicio, 0, 3.6);
      const L = els.rota._L, p = els.rota.getPointAtLength(L * u);
      els.cabeca.setAttribute("cx", f(p.x, 1)); els.cabeca.setAttribute("cy", f(p.y, 1));
      els.cabeca.style.display = u > 0 && u < 1 ? "" : "none";
      // seta para a enseada
      els.seta.style.display = t >= M.coqueirinho - 0.1 ? "" : "none";
      FX.drawPath(els.setaL, t - M.coqueirinho, -0.1, 0.5);
      // waypoints: acendem e pulsam por 2 batidas
      const ativo = { entrada: M.narr_inicio, plato: M.dedo, dedo: M.dedo + 0.25, tartarugas: M.mirante };
      for (const id in els.wp) {
        const w = els.wp[id], ta = ativo[id];
        w.g.style.opacity = t >= ta ? "1" : "0.35";
        const fase = t - ta;
        if (fase >= 0 && fase < 1.0) {
          const k = (fase % 0.5) / 0.5;
          w.anel.setAttribute("r", f(22 + 46 * E.ease.outCubic(k), 2));
          w.anel.style.opacity = f(1 - k, 3);
        } else { w.anel.setAttribute("r", "22"); w.anel.style.opacity = t >= ta ? "1" : "0"; }
      }
      els.perfil.style.opacity = f(E.ease.inOutSine(prog(t, 16.9, 0.6)), 3);
      show($("#dossie"), t >= M.bloco2 - 0.5 && t < M.alfa + 0.1);
      // monitor do dossiê (B-roll mudo)
      let bi = 0;
      for (let i = 0; i < BROLL.length; i++) if (t >= BROLL[i][0]) bi = i;
      const sB = BROLL[bi][1] + Math.max(0, t - BROLL[bi][0]);
      src(imgB, `.work/frames/broll/${pad(clamp(Math.round(sB * 30), 0, 745))}.jpg`);
      const rot = $("#rotBroll");
      if (rot.dataset.orig !== undefined && rot.dataset.orig !== BROLL[bi][2]) { rot.dataset.orig = BROLL[bi][2]; }
      if (rot.dataset.orig === undefined) rot.dataset.orig = BROLL[bi][2];
      rot.dataset.orig = BROLL[bi][2];
      rot.innerHTML = BROLL[bi][2];
      FX.telemetryDecode(rot, t - BROLL[bi][0], 0.05, 0.25);
      // carimbos
      const sg = $("#stGuerrilha"), sc = $("#stCategorias");
      show(sg, t >= M.guerrilha); entra(sg, t, M.guerrilha);
      sg.style.opacity = f(1 - 0.55 * prog(t, M.duas_categorias, 0.3), 3);
      show(sc, t >= M.duas_categorias); entra(sc, t, M.duas_categorias);
      // painéis comparativos
      for (const [sel, t0] of [["#pAlpha", M.alfa], ["#pBravo", M.bravo]]) {
        const p = $(sel);
        show(p, t >= t0); entra(p, t, t0, 0.34);
        p.querySelector(".barra").style.transform = `scaleY(${f(E.ease.outCubic(prog(t, t0, 0.4)), 4)})`;
        p.querySelector(".barra").style.transformOrigin = "50% 0";
      }
    }

    // 3. UI
    const tag = $("#tagTopo");
    show(tag, t < M.mergulho);
    const g = $("#gancho");
    show(g, t < 3.0);
    g.style.opacity = f(1 - prog(t, 2.8, 0.2), 4);
    const kk = E.kick(t, 0.5, 0.8, -10, 0.03);                 // peso na batida 1, depois repouso
    g.querySelectorAll(".ln")[1].style.transform = `translate(0px, ${f(kk.y, 2)}px) scale(${f(kk.sx, 4)}, ${f(kk.sy, 4)})`;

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

    const leg = $("#legenda");
    const b = t < M.lockup ? LEG.find((x) => t >= x.de && t < x.ate) : null;
    show(leg, !!b);
    if (b) {
      const h = legendaHTML(b);
      if (leg.innerHTML !== h) leg.innerHTML = h;
      leg.style.opacity = f(E.ease.outCubic(prog(t, b.de, 0.1)), 4);
    }

    const lk = $("#lock");
    show(lk, t >= M.lockup);
    if (t >= M.lockup) {
      const T = M.lockup;
      const it = [["#lkCarimbo", T + 0.0], ["#lkTitulo", T + 0.5], ["#lkDados", T + 1.5], ["#lkCta", T + 2.0], ["#lkRodape", T + 2.0]];
      for (const [s, t0] of it) { const e = $(s); e.style.visibility = t >= t0 ? "visible" : "hidden"; entra(e, t, t0); }
      const lns = $("#lkTitulo").querySelectorAll(".ln");
      lns[1].style.visibility = t >= T + 1.0 ? "visible" : "hidden";
      FX.clipReveal(lns[1], t - (T + 1.0), 0, 0.32);
    }

    const ps = pend.splice(0).map((im) => (im.complete && im.naturalWidth ? Promise.resolve() : im.decode().catch(() => {})));
    return Promise.all(ps);
  }

  // Preview do palco inteiro (3600x4800 → 1080x1440)
  function seekPalco() {
    seek(24.0);
    show($("#midia"), false); show($("#ui"), false);
    const p = $("#palco");
    show(p, true); p.style.opacity = "1";
    p.style.transform = "translate(0px, 240px) scale(0.3)";
    FX.drawPath(els.rota, 99, 0, 1); els.cabeca.style.display = "none";
    els.seta.style.display = ""; FX.drawPath(els.setaL, 99, 0, 1);
    for (const id in els.wp) { els.wp[id].g.style.opacity = "1"; els.wp[id].anel.style.opacity = "1"; els.wp[id].anel.setAttribute("r", "22"); }
    els.lblPalco.setAttribute("display", "inline"); els.perfil.style.opacity = "1"; show($("#dossie"), true);
    ["#stGuerrilha", "#stCategorias", "#pAlpha", "#pBravo"].forEach((s) => { show($(s), true); $(s).style.clipPath = ""; $(s).style.opacity = "1"; });
    const ps = pend.splice(0).map((im) => im.decode().catch(() => {}));
    return Promise.all(ps);
  }

  montarPalco();
  montarRotulos();
  window.seek = seek;
  window.seekPalco = seekPalco;
  window.ready = document.fonts.ready.then(() => Promise.all(Array.from(document.images).filter((i) => i.getAttribute("src")).map((i) => i.decode().catch(() => {}))));
})();
