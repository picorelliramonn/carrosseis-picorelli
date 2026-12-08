// Picorelli Adventure: A Última Trilha do Ano (2026). Plano contínuo sobre um palco cartográfico de 4200x5200.
// Tudo é função pura do tempo: window.seek(t). Sem setTimeout/setInterval/rAF, sem Math.random, sem transições CSS,
// sem translate3d/will-change. Tempos dos gestos vêm de cues.js (palavras da narração, com 2 quadros de antecipação).
(function () {
  const E = window.Engine, F = window.Efeitos, C = window.CUES, G = C.gestos, DUR = C.duracao;
  const MAPA = new URLSearchParams(location.search).has("mapa");
  const NS = "http://www.w3.org/2000/svg";
  const io = E.ease.inOutCubic, oc = E.ease.outCubic, sine = E.ease.inOutSine;
  const P = E.prog, lerp = E.lerp, clamp = E.clamp;
  const cam = document.getElementById("cam"), base = document.getElementById("base"), topo = document.getElementById("topo");
  const objs = document.getElementById("objs"), hud = document.getElementById("hud"), veil = document.getElementById("veil");
  const n2 = (x) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(2);
  if (MAPA) document.body.classList.add("mapa");

  function svg(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function div(cls, parent, html, style) {
    const e = document.createElement("div");
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    if (style) Object.assign(e.style, style);
    if (parent) parent.appendChild(e);
    return e;
  }
  const BAND = '<span class="bd"><i class="b"></i><i class="h l"></i><i class="h r"></i></span>';
  const hl = (txt, parent, x, y, size) => div("hl", parent, BAND + `<span>${txt}</span>`, { left: x + "px", top: y + "px", fontSize: (size || 52) + "px" });
  // Pop com peso: 95% → 100% + fade (nunca de zero).
  const pop = (t, t0, dur = 0.36) => { const u = P(t, t0, dur); return { o: oc(clamp(u * 2.2)), s: lerp(0.95, 1, E.outBack(u, 1.6)) }; };

  // ── 1. Relevo: curvas de nível por marching squares sobre um campo de altura determinístico ──────────────
  const HILLS = [[2400, 3000, 900, 700, 1.0], [3300, 4300, 700, 600, 1.15], [900, 900, 800, 900, 0.8], [3600, 1200, 900, 700, 0.9],
    [1100, 4700, 700, 500, 0.75], [2600, 4950, 600, 500, 0.85], [1700, 2000, 600, 500, 0.5], [3900, 2700, 500, 700, 0.6], [300, 3300, 500, 600, 0.55]];
  const alt = (x, y) => {
    let v = 0;
    for (const [cx, cy, sx, sy, a] of HILLS) { const dx = (x - cx) / sx, dy = (y - cy) / sy; v += a * Math.exp(-(dx * dx + dy * dy)); }
    return v + 0.12 * Math.sin(x / 530 + y / 770) * Math.cos(y / 610) + 0.06 * Math.sin(x / 233 - y / 317);
  };
  const S = 40, NX = Math.ceil(4200 / S) + 1, NY = Math.ceil(5200 / S) + 1;
  const HG = new Float32Array(NX * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) HG[j * NX + i] = alt(i * S, j * S);
  const CASOS = { 1: [["L", "B"]], 2: [["B", "R"]], 3: [["L", "R"]], 4: [["T", "R"]], 5: [["L", "T"], ["B", "R"]], 6: [["T", "B"]], 7: [["L", "T"]],
    8: [["L", "T"]], 9: [["T", "B"]], 10: [["T", "R"], ["L", "B"]], 11: [["T", "R"]], 12: [["L", "R"]], 13: [["B", "R"]], 14: [["L", "B"]] };
  function curvas(niveis) {
    let d = "";
    for (const L of niveis) {
      for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
        const a = HG[j * NX + i], b = HG[j * NX + i + 1], c = HG[(j + 1) * NX + i + 1], dd = HG[(j + 1) * NX + i];
        const k = ((a > L) << 3) | ((b > L) << 2) | ((c > L) << 1) | (dd > L);
        if (k === 0 || k === 15) continue;
        const x0 = i * S, y0 = j * S, f = (p, q) => (L - p) / (q - p);
        const pt = { T: [x0 + S * f(a, b), y0], R: [x0 + S, y0 + S * f(b, c)], B: [x0 + S * f(dd, c), y0 + S], L: [x0, y0 + S * f(a, dd)] };
        for (const [p, q] of CASOS[k]) d += `M${pt[p][0].toFixed(1)} ${pt[p][1].toFixed(1)}L${pt[q][0].toFixed(1)} ${pt[q][1].toFixed(1)}`;
      }
    }
    return d;
  }
  const niv = (de, passo, n) => Array.from({ length: n }, (_, i) => de + i * passo);
  const gMapa = svg("g", {}, base);
  // Grade cartográfica: linhas a cada 600 px e cruzetas a cada 300 px.
  let grade = "", cruz = "";
  for (let x = 0; x <= 4200; x += 600) grade += `M${x} 0V5200`;
  for (let y = 0; y <= 5200; y += 600) grade += `M0 ${y}H4200`;
  for (let x = 300; x < 4200; x += 300) for (let y = 300; y < 5200; y += 300) cruz += `M${x - 8} ${y}h16M${x} ${y - 8}v16`;
  svg("path", { d: grade, stroke: "#E8E9DF", "stroke-opacity": 0.035, "stroke-width": 2, fill: "none" }, gMapa);
  svg("path", { d: cruz, stroke: "#E8E9DF", "stroke-opacity": 0.14, "stroke-width": 2, fill: "none" }, gMapa);
  const niveis = niv(0.1, 0.12, 17);
  svg("path", { d: curvas(niveis.filter((_, i) => i % 4)), stroke: "#E8E9DF", "stroke-opacity": 0.085, "stroke-width": 2, fill: "none" }, gMapa);
  svg("path", { d: curvas(niveis.filter((_, i) => !(i % 4))), stroke: "#E8E9DF", "stroke-opacity": 0.12, "stroke-width": 3.2, fill: "none" }, gMapa);
  // Curvas intermediárias: o terreno "muda" (entram na palavra "muda").
  const finas = svg("path", { d: curvas(niv(0.16, 0.12, 16)), stroke: "#E8E9DF", "stroke-opacity": 0.075, "stroke-width": 1.6, fill: "none", opacity: 0 }, gMapa);
  // Linha de costa (aproximada) e oceano a leste.
  let costa = "M4060 3180";
  for (let y = 3260; y <= 5200; y += 80) costa += `L${(4080 + 28 * Math.sin(y / 140) + 16 * Math.sin(y / 53)).toFixed(1)} ${y}`;
  svg("path", { d: costa, stroke: "#E8E9DF", "stroke-opacity": 0.4, "stroke-width": 3, fill: "none" }, gMapa);
  const oceano = svg("text", { x: 4160, y: 3900, fill: "#A3A699", "font-family": "InterText", "font-weight": 600, "font-size": 22, "letter-spacing": "0.3em",
    transform: "rotate(90 4160 3900)" }, gMapa);
  oceano.textContent = "OCEANO ATLÂNTICO";

  // ── 2. Abertura / carimbo da expedição (zona A) ────────────────────────────────────────────────────────
  div("aTag abs", objs, "<i></i>PICORELLI ADVENTURE · DOCUMENTÁRIO", { left: "1640px", top: "100px" });
  const aTit = div("aTit abs", objs, "A ÚLTIMA<br>TRILHA<br>DO ANO", { left: "1634px", top: "176px" });
  div("aCoord abs", objs, "<small>COORDENADAS · APROX.</small>07°18′ S<br>034°48′ O<br>CONDE · PB", { left: "1640px", top: "700px" });
  div("aTag abs", objs, "<i></i>EXPEDIÇÃO · 13/12/2026", { left: "1640px", top: "1010px" });
  const SX = 2290, SY = 905;
  const mira = svg("g", { stroke: "#E8E9DF", "stroke-width": 2, fill: "none", "stroke-opacity": 0.6 }, base);
  const miraH = svg("path", { d: `M${SX - 300} ${SY}H${SX + 300}` }, mira);
  const miraV = svg("path", { d: `M${SX} ${SY - 290}V${SY + 290}` }, mira);
  const selo = svg("g", {}, topo);
  svg("circle", { cx: SX, cy: SY, r: 178, fill: "#202D11", stroke: "#E8E9DF", "stroke-width": 4 }, selo);
  svg("circle", { cx: SX, cy: SY, r: 136, fill: "none", stroke: "#E8E9DF", "stroke-width": 1.6 }, selo);
  svg("path", { id: "aro", d: `M${SX - 157} ${SY}a157 157 0 1 1 314 0a157 157 0 1 1 -314 0`, fill: "none" }, selo);
  const aro = svg("text", { fill: "#E8E9DF", "font-family": "InterText", "font-weight": 600, "font-size": 23, "letter-spacing": "0.16em" }, selo);
  const tp = svg("textPath", { href: "#aro" }, aro);
  tp.textContent = "PICORELLI ADVENTURE · 2026 · PICORELLI ADVENTURE · 2026 ·";
  svg("path", { d: `M${SX - 74} ${SY - 18}l38 -52l22 26l34 -58l54 84z`, fill: "none", stroke: "#E8E9DF", "stroke-width": 3, "stroke-linejoin": "round" }, selo);
  const s26 = svg("text", { x: SX, y: SY + 46, fill: "#E8E9DF", "font-family": "InterDisplay", "font-weight": 900, "font-size": 58, "text-anchor": "middle" }, selo);
  s26.textContent = "2026";
  const sUT = svg("text", { x: SX, y: SY + 84, fill: "#A3A699", "font-family": "InterText", "font-weight": 600, "font-size": 17, "letter-spacing": "0.22em", "text-anchor": "middle" }, selo);
  sUT.textContent = "ÚLTIMA TRILHA";

  // ── 3. Arquivo fotográfico do ano (zona B) ─────────────────────────────────────────────────────────────
  const REG = {
    b1: { cx: 850, cy: 1500, w: 820, ar: 933 / 1400, rot: -2, cap: "REG. 01 · <em>ARQUIVO 2026 · RODA DE TREINO</em>", lit: G.asfalto - 1.2 },
    b2: { cx: 1850, cy: 1800, w: 820, ar: 933 / 1400, rot: 1.5, cap: "REG. 02 · <em>BRIEFING GERAL</em>", lit: G.ritmo - 0.4 },
    b3: { cx: 2850, cy: 1550, w: 500, ar: 1000 / 563, rot: -1, cap: "REG. 03 · <em>A TURMA</em>", lit: G.rotina - 0.4 },
    b4: { cx: 3450, cy: 2150, w: 580, ar: 1.5, rot: 2, cap: "REG. 04 · <em>MATA FECHADA</em>", lit: G.esforco - 0.4 },
    b5: { cx: 3250, cy: 3120, w: 440, ar: 1400 / 788, rot: -2.5, cap: "REG. 05 · <em>TRAVESSIA NA ÁGUA</em>", lit: G.terreno - 0.5 },
    b6: { cx: 2350, cy: 2950, w: 500, ar: 1400 / 788, rot: 1, cap: "REG. 06 · <em>EM FILA</em>", lit: G.inclinacao - 0.4 },
    b7: { cx: 1500, cy: 2850, w: 560, ar: 1.5, rot: -1.5, cap: "REG. 07 · <em>ROTA NA AREIA</em>", lit: G.atencao - 1.0 },
    b8: { cx: 700, cy: 2750, w: 540, ar: 1.5, rot: 2.5, cap: "REG. 08 · <em>MESMO PASSO</em>", lit: G.grupo - 0.1 },
    falesia: { src: "r-falesia", cx: 3540, cy: 3850, w: 400, ar: 1400 / 986, rot: 2, cap: "PONTO · <em>FALÉSIAS</em>", lit: G.falesias - 0.1 },
    mirante: { src: "r-mirante", cx: 2750, cy: 4960, w: 360, ar: 1400 / 1110, rot: -2, cap: "PONTO · <em>MIRANTE</em>", lit: G.subidas - 0.1 },
    coq: { src: "r-coqueirinho", cx: 3790, cy: 4440, w: 320, ar: 1400 / 787, rot: 1.5, cap: "DESTINO · <em>COQUEIRINHO</em>", lit: G.tecnica - 0.1 },
  };
  const imgs = [];
  for (const [id, r] of Object.entries(REG)) {
    r.h = Math.round(r.w * r.ar);
    r.el = div("reg", objs, `<div class="fr"><img src="midia/${r.src || id}.jpg"></div><i class="cn tl"></i><i class="cn tr"></i><i class="cn bl"></i><i class="cn br"></i><div class="cap">${r.cap}</div>`,
      { left: r.cx - r.w / 2 + "px", top: r.cy - r.h / 2 + "px", width: r.w + "px", height: r.h + "px" });
    imgs.push(r.el.querySelector("img"));
  }
  const pRel = (r, fx, fy) => [r.cx + (fx - 0.5) * r.w, r.cy + (fy - 0.5) * r.h];   // ponto relativo dentro da foto

  // Etiquetas técnicas que cravam na palavra.
  const TAGS = [
    ["ASFALTO", 480, 1700, G.asfalto], ["RITMO", 1410, 1990, G.ritmo], ["PLANILHA", 1880, 1460, G.planilha], ["ROTINA", 2560, 1930, G.rotina],
    ["ESFORÇO", 3175, 1690, G.esforco], ["TERRENO", 2900, 2620, G.terreno], ["INCLINAÇÃO", 2010, 2440, G.inclinacao], ["PERNA", 2480, 3320, G.perna],
    ["ATENÇÃO", 1200, 2380, G.atencao],
  ].map(([txt, x, y, t]) => ({ el: hl(txt, objs, x, y), t }));

  // Gestos vetoriais sobre as fotos.
  const gest = svg("g", { fill: "none", stroke: "#E8E9DF", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" }, topo);
  const elipse = (cx, cy, rx, ry, rot) => {   // traço "à mão": volta e meia com raio levemente variável (determinístico)
    let d = "";
    for (let i = 0; i <= 72; i++) {
      const a = -2.2 + (i / 72) * Math.PI * 2.15, k = 1 + 0.06 * Math.sin(i * 0.9);
      const x = rx * k * Math.cos(a), y = ry * k * Math.sin(a), c = Math.cos(rot), s = Math.sin(rot);
      d += (i ? "L" : "M") + (cx + x * c - y * s).toFixed(1) + " " + (cy + x * s + y * c).toFixed(1);
    }
    return svg("path", { d }, gest);
  };
  const [rlx, rly] = pRel(REG.b4, 0.765, 0.765);
  const gRelogio = elipse(rlx, rly, 92, 74, 0.1);
  const gRisco = svg("path", { d: `M${rlx - 120} ${rly + 92}L${rlx + 120} ${rly - 92}`, stroke: "#E8E9DF" }, gest);
  const [arx, ary] = pRel(REG.b7, 0.45, 0.87);
  const gAreia = elipse(arx, ary, 215, 90, -0.03);
  const gSeta = svg("path", { d: "M2650 3260C2690 3020 2720 2840 2760 2600M2722 2668L2760 2600L2786 2676" }, gest);
  const gAnel = svg("circle", { cx: REG.b5.cx, cy: REG.b5.cy, r: 100, stroke: "#E8E9DF", "stroke-width": 4, opacity: 0 }, base);

  // Linhas tracejadas ligando os registros (desenhadas por amostragem: o tracejado não "anda").
  function amostrar(d) {
    const p = svg("path", { d, fill: "none", stroke: "none" }, base);
    const L = p.getTotalLength(), pts = [];
    for (let s = 0; s <= L; s += 8) { const q = p.getPointAtLength(s); pts.push([q.x, q.y, s]); }
    const q = p.getPointAtLength(L); pts.push([q.x, q.y, L]);
    p.remove();
    return { L, pts };
  }
  function parcial(a, s) {
    if (s <= 0) return "M0 0";
    let d = "";
    for (let i = 0; i < a.pts.length; i++) {
      const [x, y, si] = a.pts[i];
      if (si > s) { const [x0, y0, s0] = a.pts[i - 1], u = (s - s0) / (si - s0); d += `L${(x0 + (x - x0) * u).toFixed(1)} ${(y0 + (y - y0) * u).toFixed(1)}`; break; }
      d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    return d;
  }
  function ponto(a, s) {
    s = clamp(s, 0, a.L);
    for (let i = 1; i < a.pts.length; i++) if (a.pts[i][2] >= s) {
      const [x0, y0, s0] = a.pts[i - 1], [x, y, s1] = a.pts[i], u = (s - s0) / (s1 - s0 || 1);
      return { x: x0 + (x - x0) * u, y: y0 + (y - y0) * u };
    }
    return { x: a.pts[a.pts.length - 1][0], y: a.pts[a.pts.length - 1][1] };
  }
  const ordem = ["b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8"].map((k) => REG[k]);
  const LIG = amostrar("M" + ordem.map((r) => `${r.cx} ${r.cy}`).join("L"));
  const gLig = svg("path", { d: "M0 0", fill: "none", stroke: "#E8E9DF", "stroke-opacity": 0.55, "stroke-width": 3, "stroke-dasharray": "14 16" }, base);
  // Ligações do arquivo ao dossiê e da rota às fotos de ponto (estáticas, discretas).
  const ligRota = svg("path", { d: "M3345 4110L2985 4262M3302 4980L2932 4960M3765 4900L3785 4728", fill: "none", stroke: "#E8E9DF", "stroke-opacity": 0, "stroke-width": 3, "stroke-dasharray": "10 14" }, base);
  const pulsoLig = svg("circle", { r: 16, fill: "#E8E9DF", opacity: 0 }, topo);

  // ── 4. Dossiê técnico da saída (zona D) ────────────────────────────────────────────────────────────────
  const hi = (txt, key) => `<span class="hi" data-t="${key}">${BAND}<span>${txt}</span></span>`;
  const dos = div("dos", objs, `<i class="pin" style="left:22px"></i><i class="pin" style="right:22px"></i>
    <div class="dtag">DOSSIÊ TÉCNICO · SAÍDA</div><div class="dtit">ÚLTIMA TRILHA 2026</div><hr>
    <div class="drow"><b>DATA</b><p>${hi("13/12", "d13")} · ${hi("DOMINGO", "domingo")}</p></div>
    <div class="drow"><b>ENCONTRO</b><p class="m">04:30 · POSTO DA ENTRADA DE JACUMÃ</p></div>
    <div class="drow"><b>CHEGADA AO LOCAL</b><p>04:50</p></div>
    <div class="drow"><b>SAÍDA</b><p>${hi("05:00", "picorelli")}</p></div>
    <div class="drow"><b>LOCAL</b><p>TABATINGA → ${hi("COQUEIRINHO", "adventure")}</p></div>
    <div class="drow"><b>DISTÂNCIA</b><p>${hi("6 A 8 KM", "fecha")}</p></div>
    <div class="drow" style="border:0"><b>TERRENO</b><p>${hi("EM FALÉSIAS", "calendario")} · MATA · PEDRAS</p></div>`,
  { left: "420px", top: "3575px", transform: "rotate(-1.2deg)" });
  const dosRows = [...dos.querySelectorAll(".dtag,.dtit,.drow")];
  const dosHi = [...dos.querySelectorAll(".hi")].map((e) => ({ bd: e.querySelector(".bd"), t: G[e.dataset.t] }));
  const carimbo = div("carimbo", objs, "FECHA O<br>CALENDÁRIO<small>PICORELLI ADVENTURE · 2026</small>", { left: "760px", top: "4480px" });

  // ── 5. O percurso (zona C): rota aproximada Tabatinga → Coqueirinho ────────────────────────────────────
  const WP = [
    { k: "tabatinga", x: 1950, y: 3700, nome: "TABATINGA", sub: "SAÍDA", lado: "dir" },
    { k: "dedo", x: 2520, y: 3870, nome: "DEDO DE DEUS", sub: "WP 01", lado: "dir" },
    { k: "mata", x: 2360, y: 4230, nome: "MATA ABERTA", sub: "WP 02", lado: "esq" },
    { k: "falesias", x: 2960, y: 4280, nome: "FALÉSIAS", sub: "WP 03", lado: "dir" },
    { k: "offroad", x: 2700, y: 4560, nome: "OFF-ROAD", sub: "WP 04", lado: "esq" },
    { k: "pedras", x: 3150, y: 4680, nome: "PEDRAS", sub: "WP 05", lado: "dir" },
    { k: "subidas", x: 3320, y: 4980, nome: "SUBIDAS", sub: "WP 06", lado: "esq" },
    { k: "coqueirinho", x: 3760, y: 4920, nome: "COQUEIRINHO", sub: "CHEGADA", lado: "esq" },
  ];
  let dRota = `M${WP[0].x} ${WP[0].y}`;
  for (let i = 0; i < WP.length - 1; i++) {
    const p0 = WP[i - 1] || WP[i], p1 = WP[i], p2 = WP[i + 1], p3 = WP[i + 2] || p2;
    dRota += `C${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6} ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6} ${p2.x} ${p2.y}`;
  }
  const ROTA = amostrar(dRota);
  for (const w of WP) {        // comprimento acumulado em cada waypoint (a curva passa exatamente por eles)
    let best = 0, bd = 1e9;
    for (const [x, y, s] of ROTA.pts) { const dd = (x - w.x) ** 2 + (y - w.y) ** 2; if (dd < bd) { bd = dd; best = s; } }
    w.s = best;
  }
  WP[0].s = 0; WP[WP.length - 1].s = ROTA.L;
  const rFantasma = svg("path", { d: "M0 0", fill: "none", stroke: "#E8E9DF", "stroke-opacity": 0.5, "stroke-width": 4, "stroke-dasharray": "4 18", "stroke-linecap": "round" }, base);
  const rLarga = svg("path", { d: "M0 0", fill: "none", stroke: "#4F5E34", "stroke-width": 16, "stroke-linecap": "round", "stroke-linejoin": "round" }, base);
  const rMiolo = svg("path", { d: "M0 0", fill: "none", stroke: "#E8E9DF", "stroke-width": 3, "stroke-dasharray": "12 14" }, base);
  // Quando a cabeça do traçado chega em cada waypoint (na palavra).
  const RK = [[G.coqueirinho + 0.17, 0], ...WP.slice(1, -1).map((w) => [G[w.k] + 2 / 30, w.s]), [G.tecnica + 2 / 30, ROTA.L]];
  function cabeca(t) {
    if (t <= RK[0][0]) return 0;
    for (let i = 0; i < RK.length - 1; i++) if (t < RK[i + 1][0]) return lerp(RK[i][1], RK[i + 1][1], io(P(t, RK[i][0], RK[i + 1][0] - RK[i][0])));
    return ROTA.L;
  }
  const nos = WP.map((w) => {
    const g = svg("g", { transform: `translate(${w.x} ${w.y})` }, topo);
    const i = svg("g", {}, g);
    svg("circle", { r: 18, fill: "#0B0D0A", stroke: "#E8E9DF", "stroke-width": 4 }, i);
    svg("circle", { r: 8, fill: "#4F5E34" }, i);
    const lab = div("wl" + (w.lado === "esq" ? " esq" : ""), objs, `<b>${w.sub}</b><span>${w.nome}</span>`,
      { left: w.x + (w.lado === "esq" ? -34 : 34) + "px", top: w.y - 52 + "px" });
    return { w, g: i, lab, t: w.k === "tabatinga" ? G.tabatinga : w.k === "coqueirinho" ? G.coqueirinho : G[w.k] };
  });
  // Bandeira de chegada.
  const bandeira = svg("g", { transform: "translate(3760 4920)" }, topo);
  svg("path", { d: "M0 -18V-150", stroke: "#E8E9DF", "stroke-width": 4 }, bandeira);
  svg("path", { d: "M0 -150H74L60 -126L74 -102H0Z", fill: "#4F5E34", stroke: "#E8E9DF", "stroke-width": 2 }, bandeira);
  const km = hl("6 A 8 KM", objs, 1560, 3400, 104);
  const kmSub = div("mtag", objs, "TRAÇADO APROXIMADO · SEM ESCALA", { left: "1570px", top: "3548px" });
  const pulsoRota = svg("circle", { r: 26, fill: "#E8E9DF", opacity: 0 }, topo);

  // ── 6. HUD: altimetria, legenda e lockup final ─────────────────────────────────────────────────────────
  const alti = div("alti", hud, '<div class="t"><span>ALTIMETRIA · PERFIL APROXIMADO</span><span>TABATINGA → COQUEIRINHO</span></div>');
  const aSvg = svg("svg", { width: 844, height: 108, viewBox: "0 0 844 108" }, alti);
  const PERF = [[0, 0.12], [WP[1].s, 0.55], [WP[2].s, 0.28], [WP[3].s, 0.8], [WP[4].s, 0.36], [WP[5].s, 0.62], [WP[6].s, 1], [ROTA.L, 0.08]];
  const perfil = (s) => {
    for (let i = 0; i < PERF.length - 1; i++) if (s <= PERF[i + 1][0]) {
      const u = (s - PERF[i][0]) / (PERF[i + 1][0] - PERF[i][0]);
      return lerp(PERF[i][1], PERF[i + 1][1], sine(u)) + 0.025 * Math.sin(s / 37) * Math.sin(Math.PI * u);
    }
    return PERF[PERF.length - 1][1];
  };
  const aPt = (s) => [(s / ROTA.L) * 844, 100 - perfil(s) * 86];
  let aD = "";
  for (let i = 0; i <= 200; i++) { const [x, y] = aPt((i / 200) * ROTA.L); aD += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
  svg("path", { d: "M0 104H844", stroke: "#E8E9DF", "stroke-opacity": 0.3, "stroke-width": 2 }, aSvg);
  svg("path", { d: aD, fill: "none", stroke: "#E8E9DF", "stroke-opacity": 0.22, "stroke-width": 2, "stroke-dasharray": "3 7" }, aSvg);
  for (const w of WP.slice(1, -1)) svg("path", { d: `M${aPt(w.s)[0].toFixed(1)} 104v-8`, stroke: "#E8E9DF", "stroke-opacity": 0.5, "stroke-width": 2 }, aSvg);
  const aVivo = svg("path", { d: "M0 0", fill: "none", stroke: "#E8E9DF", "stroke-width": 4, "stroke-linejoin": "round" }, aSvg);
  const aPonto = svg("circle", { r: 9, fill: "#4F5E34", stroke: "#E8E9DF", "stroke-width": 3 }, aSvg);

  const leg = div("leg", hud, "");
  const lk = {
    tag: div("lk lkTag", hud, "<i></i>PICORELLI ADVENTURE · 13/12/2026"),
    tit: div("lk lkTit", hud, '<span class="ln">A ÚLTIMA</span><span class="ln">TRILHA</span><span class="ln">DO ANO</span>'),
    cta: div("lk lkCta", hud, ""),
    dm: div("lk lkDm", hud, "CHAMA NO DIRECT<small>para garantir sua vaga</small>"),
    sig: div("lk lkSig", hud, "<i></i><p>PICORELLI ADVENTURE | PICORELLI ASSESSORIA ESPORTIVA</p>"),
  };
  const ctaHl = hl("VAGAS LIMITADAS", lk.cta, 0, 0, 64);
  ctaHl.style.position = "relative";
  if (MAPA) { hud.style.display = "none"; veil.style.display = "none"; }

  // ── 7. Câmera virtual 2D ───────────────────────────────────────────────────────────────────────────────
  const foco = (r, z) => [r.cx, r.cy + 120 / z, z];
  const SEGUE = (t) => { const p = ponto(ROTA, cabeca(t)); return [p.x, p.y + 150, 0.8]; };
  const KF = [
    [0, 2100, 760, 1.0], [3.3, 2100, 760, 1.06],
    [G.asfalto - 0.76, ...foco(REG.b1, 0.95)], [5.6, ...foco(REG.b1, 0.95)],
    [G.ritmo - 0.05, ...foco(REG.b2, 0.95)], [7.6, ...foco(REG.b2, 0.95)],
    [G.rotina - 0.05, ...foco(REG.b3, 0.95)], [9.05, ...foco(REG.b3, 0.95)],
    [G.esforco + 0.02, ...foco(REG.b4, 0.95)], [10.05, ...foco(REG.b4, 0.95)],
    [11.25, 3530, 2240, 1.22], [12.25, 3530, 2240, 1.22],
    [13.05, ...foco(REG.b5, 0.95)], [14.35, ...foco(REG.b5, 0.95)],
    [G.inclinacao, ...foco(REG.b6, 0.95)], [16.75, ...foco(REG.b6, 0.95)],
    [17.4, ...foco(REG.b7, 1.05)], [18.7, ...foco(REG.b7, 1.05)],
    [19.6, 2090, 2350, 0.3], [21.05, 2090, 2350, 0.3],
    [G.no, 800, 4226, 0.95], [28.95, 800, 4226, 0.95],
    [29.95, 2050, 3850, 0.85], [33.55, 2050, 3850, 0.85],
    [34.55, 2950, 4350, 0.5], [35.75, 2950, 4350, 0.5],
    [36.45, SEGUE], [45.0, SEGUE],
    [48.7, 2100, 2600, 0.257], [1e9, 2100, 2600, 0.257],
  ];
  const kv = (k, t) => (typeof k[1] === "function" ? k[1](t) : [k[1], k[2], k[3]]);
  function camera(t) {
    let i = 0;
    while (i < KF.length - 2 && t >= KF[i + 1][0]) i++;
    const a = KF[i], b = KF[i + 1], A = kv(a, t), B = kv(b, t);
    const u = io(P(t, a[0], b[0] - a[0]));
    return [lerp(A[0], B[0], u), lerp(A[1], B[1], u), Math.exp(lerp(Math.log(A[2]), Math.log(B[2]), u))];
  }

  // ── 8. seek(t) ─────────────────────────────────────────────────────────────────────────────────────────
  window.seek = function (t) {
    if (MAPA) {
      cam.style.transform = "scale(0.25)";
    } else {
      const [x, y, z] = camera(t);
      cam.style.transform = `translate(${n2(540 - x * z)}px, ${n2(960 - y * z)}px) scale(${z.toFixed(5)})`;
    }

    // Abertura: mira na coordenada, selo crava em "ano".
    F.drawPath(miraH, t, G.um, 0.6);
    F.drawPath(miraV, t, G.um + 0.1, 0.6);
    const sp = P(t, G.ano, 0.34);
    const ss = lerp(1.12, 1, E.outBack(sp, 1.6));
    selo.setAttribute("opacity", n2(oc(clamp(sp * 2))));
    selo.setAttribute("transform", `translate(${SX} ${SY}) rotate(-8) scale(${ss.toFixed(4)}) translate(${-SX} ${-SY})`);

    // Fotos entram em foco quando a câmera chega.
    for (const r of Object.values(REG)) {
      const u = oc(P(t, r.lit, 0.45));
      r.el.style.opacity = n2(lerp(0.4, 1, u));
      r.el.style.transform = `scale(${lerp(0.975, 1, u).toFixed(4)})`;
    }
    for (const g of TAGS) F.clipReveal(g.el, t, g.t, 0.32);

    // Gestos sobre as fotos.
    F.drawPath(gRelogio, t, G.relogio, 0.5);
    F.drawPath(gRisco, t, G.naomede, 0.24);
    F.drawPath(gSeta, t, G.inclinacao, 0.6);
    F.drawPath(gAreia, t, G.atencao, 0.55);
    const an = P(t, G.muda, 0.9);
    gAnel.setAttribute("r", n2(lerp(120, 900, oc(an))));
    gAnel.setAttribute("opacity", n2(an > 0 && an < 1 ? 0.55 * (1 - an) : 0));
    finas.setAttribute("opacity", n2(oc(P(t, G.muda, 0.7))));

    // Arquivo conectado e pulso no mesmo passo.
    gLig.setAttribute("d", parcial(LIG, LIG.L * io(P(t, G.grupo, 0.8))));
    const pl = P(t, G.mesmo, 0.75);
    const pq = ponto(LIG, LIG.L * sine(pl));
    pulsoLig.setAttribute("cx", n2(pq.x)); pulsoLig.setAttribute("cy", n2(pq.y));
    pulsoLig.setAttribute("opacity", n2(pl > 0 && pl < 1 ? 0.9 * Math.sin(Math.PI * pl) ** 0.5 : 0));

    // Dossiê: linhas entram na chegada; faixas nas palavras; carimbo trava em "2026".
    dosRows.forEach((r, i) => F.clipReveal(r, t, G.no - 0.55 + i * 0.07, 0.3));
    for (const h of dosHi) F.clipReveal(h.bd, t, h.t, 0.3);
    const cp = pop(t, G.a2026, 0.34);
    const [shx, shy] = F.microShake(t, G.a2026 + 0.3);
    carimbo.style.opacity = n2(cp.o);
    carimbo.style.transform = `translate(${n2(shx)}px, ${n2(shy)}px) rotate(-7deg) scale(${lerp(1.18, 1, E.outBack(P(t, G.a2026, 0.34), 1.6)).toFixed(4)})`;

    // Percurso.
    F.clipReveal(km, t, G.km6, 0.32);
    kmSub.style.opacity = n2(oc(P(t, G.km6 + 0.25, 0.3)));
    rFantasma.setAttribute("d", parcial(ROTA, ROTA.L * io(P(t, G.tabatinga + 0.12, 1.9))));
    rFantasma.setAttribute("opacity", n2(1 - oc(P(t, 44.6, 0.6)) * 0.6));
    const sc = cabeca(t);
    const dParc = parcial(ROTA, sc);
    rLarga.setAttribute("d", dParc);
    rMiolo.setAttribute("d", dParc);
    for (const n of nos) {
      const p = pop(t, n.t, 0.36);
      n.g.setAttribute("opacity", n2(p.o));
      n.g.setAttribute("transform", `scale(${p.s.toFixed(4)})`);
      F.clipReveal(n.lab, t, n.t + 0.04, 0.3);
    }
    const bp = pop(t, G.coqueirinho, 0.36);
    bandeira.setAttribute("opacity", n2(bp.o));
    ligRota.setAttribute("stroke-opacity", n2(0.5 * oc(P(t, G.falesias, 0.4))));
    // Pulso que percorre a rota inteira em "aberto".
    const pr = P(t, G.aberto, 0.9);
    const pp = ponto(ROTA, ROTA.L * sine(pr));
    pulsoRota.setAttribute("cx", n2(pp.x)); pulsoRota.setAttribute("cy", n2(pp.y));
    pulsoRota.setAttribute("opacity", n2(pr > 0 && pr < 1 ? Math.sin(Math.PI * pr) : 0));

    if (MAPA) return;

    // Altimetria acompanha a cabeça do traçado.
    const av = oc(P(t, G.coqueirinho + 0.1, 0.4)) * (1 - E.ease.inOutCubic(P(t, 44.9, 0.4)));
    alti.style.opacity = n2(av);
    let ad = "";
    for (let i = 0; i <= 120; i++) { const s = (i / 120) * sc; const [x, y] = aPt(s); ad += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); }
    aVivo.setAttribute("d", sc > 0 ? ad : "M0 0");
    const [ax, ay] = aPt(sc);
    aPonto.setAttribute("cx", n2(ax)); aPonto.setAttribute("cy", n2(ay));

    // Legenda editorial (mudo): um bloco por vez, revelação seca.
    const b = C.legendas.find((l) => t >= l.t0 && t < l.t1);
    if (b) {
      if (leg.textContent !== b.texto) leg.textContent = b.texto;
      leg.style.display = "block";
      F.clipReveal(leg, t, b.t0, 0.22);
    } else leg.style.display = "none";

    // Lockup final sobre o mapa inteiro (película uniforme, sem degradê).
    aTit.style.opacity = n2(1 - io(P(t, 45.6, 0.8)));   // o título do carimbo cede lugar ao do lockup
    veil.style.opacity = n2(0.76 * io(P(t, 45.9, 1.0)));
    F.clipReveal(lk.tag, t, G.ultima - 0.2, 0.3);
    [...lk.tit.children].forEach((ln, i) => F.clipReveal(ln, t, G.ultima + i * 0.1, 0.34));
    F.clipReveal(ctaHl, t, G.chama, 0.32);
    F.clipReveal(lk.dm, t, G.direct, 0.32);
    F.clipReveal(lk.sig, t, G.vaga, 0.34);
  };

  // Cada registro vira um <canvas> desenhado uma vez: foto ("cover"), moldura off-white e cantoneiras oliva, já com a
  // inclinação aplicada dentro do canvas. Assim o elemento HTML não gira (rotação CSS deixava o contorno instável entre
  // cargas da página) e o pixel não depende do cache de decodificação de imagens do navegador.
  const PAD = 64;
  function emCanvas(r) {
    const img = r.el.querySelector("img"), W = r.w, H = r.h;
    const cv = document.createElement("canvas");
    cv.width = W + PAD * 2; cv.height = H + PAD * 2;
    cv.style.cssText = `position:absolute;left:${-PAD}px;top:${-PAD}px;width:${W + PAD * 2}px;height:${H + PAD * 2}px`;
    const cx = cv.getContext("2d", { willReadFrequently: true });   // canvas em software: sem camada de compositor
    cx.imageSmoothingQuality = "high";
    cx.translate(PAD + W / 2, PAD + H / 2);
    cx.rotate((r.rot * Math.PI) / 180);
    cx.fillStyle = "#141712"; cx.fillRect(-W / 2, -H / 2, W, H);
    const k = Math.max(W / img.naturalWidth, H / img.naturalHeight), sw = W / k, sh = H / k;
    cx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, -W / 2, -H / 2, W, H);
    cx.strokeStyle = "#E8E9DF"; cx.lineWidth = 6; cx.strokeRect(-W / 2 + 3, -H / 2 + 3, W - 6, H - 6);
    cx.strokeStyle = "#4F5E34"; cx.lineWidth = 7; cx.lineCap = "butt";
    const o = 22 - 3.5, L = 46;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * (W / 2 + o), y = sy * (H / 2 + o);
      cx.beginPath(); cx.moveTo(x, y - sy * (L - 3.5)); cx.lineTo(x, y); cx.lineTo(x - sx * (L - 3.5), y); cx.stroke();
    }
    r.el.querySelector(".fr").remove();
    r.el.querySelectorAll(".cn").forEach((c) => c.remove());
    r.el.insertBefore(cv, r.el.firstChild);
  }
  window.ready = Promise.all([document.fonts.ready, ...imgs.map((i) => i.decode())]).then(() => { Object.values(REG).forEach(emCanvas); window.seek(0); });
})();
