// Estabilidade do Joelho — dossiê biomecânico vetorial (Motor D · Documentário, adaptado).
// window.seek(t) é função pura do tempo. Sem setTimeout/rAF/Math.random/Date.now, sem translate3d/will-change, sem transição CSS.
(function () {
  const E = window.Engine, F = window.Fig, C = F.C, Q = window.CUES;
  const $ = (id) => document.getElementById(id);
  const n = F.n;
  const pr = (lt, t0, d) => E.prog(lt, t0, d);
  const oc = (u) => E.ease.outCubic(u);

  // ── texto ──────────────────────────────────────────────────────────────────
  const marca = (s) => s.replace(/\[([^\]]+)\]/g, '<span class="tarja">$1</span>');
  // Digitação letra a letra (28 car./s) preservando [tarja]; cursor só enquanto digita.
  function digita(s, lt, t0 = 0, cps = 30) {
    const k = Math.floor(Math.max(0, lt - t0) * cps);
    let out = "", c = 0, emTarja = false, fim = true;
    for (const ch of s) {
      if (ch === "[") { out += '<span class="tarja">'; emTarja = true; continue; }
      if (ch === "]") { out += "</span>"; emTarja = false; continue; }
      if (c >= k) { fim = false; break; }
      out += ch === "<" ? "&lt;" : ch; c++;
    }
    if (emTarja) out += "</span>";
    return out + (fim ? "" : '<span class="cursor"></span>');
  }
  const surge = (lt, t0, d = 0.3) => { const u = oc(pr(lt, t0, d)); return `opacity:${u.toFixed(3)};transform:scale(${(0.94 + 0.06 * u).toFixed(4)});transform-origin:left center;`; };
  const revela = (lt, t0, d = 0.32) => { const u = 1 - Math.pow(1 - pr(lt, t0, d), 4); return `clip-path:inset(-30% ${(100 * (1 - u)).toFixed(2)}% -30% -4%);`; };
  const chk = (txt, est) => `<div class="chk" style="${est}"><i><svg width="46" height="46" viewBox="0 0 46 46"><polyline points="11,24 19,32 35,14" fill="none" stroke="#E8E9DF" stroke-width="5" stroke-linecap="square"/></svg></i><span>${txt}</span></div>`;

  // ── palco ──────────────────────────────────────────────────────────────────
  const chao = (y, x0 = 140, x1 = 940) => F.seg([x0, y], [x1, y], C.sec, 2, 0.6) +
    Array.from({ length: Math.floor((x1 - x0) / 40) }, (_, i) => F.seg([x0 + 20 + i * 40, y + 4], [x0 + 6 + i * 40, y + 22], C.sec, 1.5, 0.35)).join("");
  const grade = () => {
    let s = "";
    for (let x = 72; x <= 960; x += 74) s += F.seg([x, 560], [x, 1480], C.txt, 1, 0.05);
    for (let y = 560; y <= 1480; y += 74) s += F.seg([72, y], [960, y], C.txt, 1, 0.05);
    return s;
  };
  const desce = (svg, dy) => `<g transform="translate(0 ${dy})">${svg}</g>`;
  const cam = (svg, k, cx = 540, cy = 1000) => `<g transform="translate(${n(cx)} ${n(cy)}) scale(${k.toFixed(4)}) translate(${n(-cx)} ${n(-cy)})">${svg}</g>`;
  // fita de arquivo (pedaço de fita adesiva sobre a colagem) — polígono, sem rotação CSS
  const fita = (x, y, w = 150, h = 40, inc = 10) => `<polygon points="${x},${y + inc} ${x + w},${y} ${x + w + 4},${y + h} ${x + 4},${y + h + inc}" fill="#E8E9DF" opacity="0.10"/>`;
  const molduraColagem = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#10130E" stroke="#E8E9DF" stroke-opacity="0.18" stroke-width="2"/>` + fita(x - 30, y - 18) + fita(x + w - 120, y + h - 22, 150, 40, -10);

  // ── poses ──────────────────────────────────────────────────────────────────
  const DJ = [ // drop jump, vista lateral (caixa à esquerda)
    [0.0, { cabeca: [400, 640], ombro: [400, 690], quadril: [405, 860], joelho: [415, 960], tornozelo: [405, 1058], pe: [450, 1062], mao: [380, 840] }],
    [0.35, { cabeca: [412, 662], ombro: [410, 712], quadril: [420, 878], joelho: [450, 972], tornozelo: [410, 1058], pe: [455, 1062], mao: [370, 850] }],
    [0.85, { cabeca: [560, 700], ombro: [555, 750], quadril: [575, 915], joelho: [620, 1005], tornozelo: [598, 1105], pe: [645, 1112], mao: [500, 860] }],
    [1.2, { cabeca: [640, 860], ombro: [636, 910], quadril: [660, 1060], joelho: [700, 1150], tornozelo: [668, 1238], pe: [712, 1242], mao: [600, 1020] }],
    [1.7, { cabeca: [690, 930], ombro: [682, 980], quadril: [640, 1118], joelho: [732, 1168], tornozelo: [672, 1238], pe: [716, 1242], mao: [760, 1060] }],
  ];
  const fr = (dx, cola) => ({ // vista frontal; cola = 0 (alinhado) → 1 (valgo)
    cabeca: [540 + dx, 610], oE: [455 + dx, 680], oD: [625 + dx, 680], qE: [478 + dx, 880 + 30 * cola], qD: [602 + dx, 880 + 30 * cola],
    jE: [470 + dx + 52 * cola, 1060 + 6 * cola], jD: [610 + dx - 52 * cola, 1060 + 6 * cola], tE: [468 + dx, 1238], tD: [612 + dx, 1238],
    pE: [440 + dx, 1250], pD: [640 + dx, 1250],
  });

  // ── planos ─────────────────────────────────────────────────────────────────
  const P = {};
  P.p01 = (lt, d) => { // drop jump em câmera lenta
    const k = 1.35 - 0.35 * oc(pr(lt, 0, d));
    const Pz = F.pose(DJ, lt);
    const svg = grade() + cam(`<rect x="300" y="1062" width="190" height="176" fill="none" stroke="${C.ol}" stroke-width="3"/>` + chao(1240) + F.lateral(Pz), k, 560, 1020);
    const html = `<div class="bloco" style="top:330px"><div class="tit g">Seu joelho entra<br>para dentro</div></div>
      <div class="rot c" style="left:72px;top:1330px">REGISTRO · DROP JUMP · CÂMERA LENTA</div>`;
    return { svg, html };
  };
  P.p02 = (lt, d) => { // colapso em valgo (vista frontal) + alerta
    const u = E.ease.inOutCubic(pr(lt, 0.15, 0.7));
    const Pz = fr(0, u);
    let svg = molduraColagem(250, 560, 580, 760) + chao(1250, 280, 800);
    // linha de referência quadril–tornozelo (alinhamento esperado) e desvio do joelho
    const ref = (q, t) => F.seg(q, t, C.al, 3, 0.9 * u, "10 10");
    svg += ref(Pz.qE, Pz.tE) + ref(Pz.qD, Pz.tD);
    svg += F.frontal(Pz, { corJoelho: u > 0.5 ? C.al : C.ol });
    if (u > 0.4) {
      svg += F.seta([Pz.jE[0] - 70, Pz.jE[1]], [Pz.jE[0] - 18, Pz.jE[1]], C.al, 5, 20) + F.seta([Pz.jD[0] + 70, Pz.jD[1]], [Pz.jD[0] + 18, Pz.jD[1]], C.al, 5, 20);
      svg += F.arco(Pz.jE, Pz.qE, Pz.tE, 44, C.al, 4);
    }
    svg = grade() + desce(svg, 150);
    const html = `<div class="bloco" style="top:330px"><div class="tit">Seu joelho entra para dentro <span style="color:#E8E9DF">${digita("no agachamento ou no salto?", lt, 0.05, 34)}</span></div></div>
      <div class="rot" style="left:150px;top:1180px;${revela(lt, 0.75)}"><span class="alerta">● VALGO DINÂMICO</span></div>`;
    return { svg, html };
  };
  P.p03 = (lt) => { // palavras, uma por vez
    const grupos = [[0.0, "O problema"], [0.55, "não é só"], [1.1, "o [joelho]."]];
    let atual = grupos[0], i0 = 0;
    grupos.forEach((g, i) => { if (lt >= g[0]) { atual = g; i0 = i; } });
    const u = oc(pr(lt, atual[0], 0.35));
    const sc = 0.72 + 0.28 * u;
    const html = `<div class="bloco" style="top:860px;text-align:left"><div class="palavra" style="transform:scale(${sc.toFixed(4)});transform-origin:left center">${marca(atual[1])}</div>
</div>`;
    return { svg: grade(), html };
  };
  P.p04 = (lt) => { // título digitado
    const Pz = fr(0, 1);
    const svg = desce(`<g opacity="0.35">${F.frontal(Pz)}</g>` + chao(1250, 300, 780), 230);
    const html = `<div class="bloco" style="top:330px"><div class="tag" style="color:#9EA393;margin-bottom:22px">Diagnóstico</div>
      <div class="tit g">${digita("Valgo dinâmico = falha de [estabilização]", lt, 0.0, 34)}</div></div>`;
    return { svg, html };
  };
  P.p05 = (lt) => { // diagrama do joelho: ligamentos seguram, músculo controla
    let s = "";
    // fêmur (distal) e côndilos
    s += F.poli([[470, 560], [478, 840], [440, 900], [452, 950], [530, 962], [548, 940], [566, 962], [636, 950], [650, 900], [612, 840], [620, 560]], C.txt, 5);
    // tíbia (platô e diáfise) e fíbula
    s += F.poli([[438, 1000], [652, 1000], [628, 1070], [600, 1100], [596, 1400]], C.txt, 5) + F.poli([[438, 1000], [470, 1070], [492, 1100], [496, 1400]], C.txt, 5);
    s += F.poli([[668, 1060], [690, 1080], [676, 1110], [666, 1400]], C.txt, 4);
    // ligamentos (desenhados em cascata)
    const lcm = [[442, 905], [440, 1000], [458, 1120]], lcl = [[650, 905], [672, 990], [680, 1066]], lca = [[575, 930], [545, 965], [520, 998]];
    s += F.linhaParcial(lcm, oc(pr(lt, 0.15, 0.35)), C.ol, 8) + F.linhaParcial(lca, oc(pr(lt, 0.4, 0.35)), C.ol, 8) + F.linhaParcial(lcl, oc(pr(lt, 0.65, 0.35)), C.ol, 8);
    // músculo controla: linhas de força em volta
    const m = oc(pr(lt, 1.05, 0.5));
    s += F.linhaParcial([[380, 640], [360, 900], [380, 1180]], m, C.txt, 3, 0.7) + F.linhaParcial([[710, 640], [730, 900], [710, 1180]], m, C.txt, 3, 0.7);
    s += m > 0.9 ? F.seta([360, 760], [360, 700], C.txt, 3, 16) + F.seta([730, 760], [730, 700], C.txt, 3, 16) : "";
    const html = `<div class="bloco" style="top:330px"><div class="tit">${marca("Ligamento segura.<br>[Músculo] controla.")}</div></div>
      <div class="rot c" style="left:140px;top:1290px;${revela(lt, 0.2)}">LCM</div>
      <div class="rot c" style="left:474px;top:1290px;${revela(lt, 0.45)}">LCA</div>
      <div class="rot c" style="left:760px;top:1100px;${revela(lt, 0.7)}">LCL</div>
      <div class="rot" style="left:72px;top:1530px;color:#9EA393;${revela(lt, 1.1)}">MEDIAL ← · → LATERAL · JOELHO DIREITO, VISTA ANTERIOR</div>`;
    s = grade() + desce(s + F.seg([368, 1200], [442, 1120], C.ol, 2, pr(lt, 0.2, 0.2)) + F.seg([520, 1180], [528, 1000], C.ol, 2, pr(lt, 0.45, 0.2)) + F.seg([756, 1006], [680, 1030], C.ol, 2, pr(lt, 0.7, 0.2)), 110);
    return { svg: s, html };
  };
  P.p06 = (lt) => { // cadeia posterior: glúteo médio + isquiotibiais
    let s = "";
    // pelve (vista posterior)
    s += F.poli([[330, 640], [400, 600], [500, 650], [540, 700], [580, 650], [680, 600], [750, 640], [720, 760], [640, 820], [540, 840], [440, 820], [360, 760], [330, 640]], C.txt, 4);
    s += F.poli([[510, 700], [540, 830], [570, 700]], C.txt, 3, "none", 0.7);
    // fêmures
    s += F.seg([440, 830], [470, 1240], C.txt, 6) + F.seg([640, 830], [610, 1240], C.txt, 6);
    s += F.marc([400, 815]) + F.marc([680, 815]) + F.marc([470, 1240], C.ol, 12) + F.marc([610, 1240], C.ol, 12);
    // glúteo médio (leque da crista ilíaca ao trocânter)
    const g = oc(pr(lt, 0.15, 0.4));
    const gm = (sx) => `<polygon points="${[[540 + sx * 160, 620], [540 + sx * 230, 640], [540 + sx * 160, 815], [540 + sx * 90, 700]].map((p) => n(p[0]) + "," + n(p[1])).join(" ")}" fill="${C.ol}" fill-opacity="${(0.45 * g).toFixed(3)}" stroke="${C.ol}" stroke-width="3" stroke-opacity="${g.toFixed(3)}"/>`;
    s += gm(-1) + gm(1);
    // isquiotibiais (da tuberosidade isquiática para trás do joelho)
    const h = oc(pr(lt, 0.6, 0.45));
    for (const sx of [-1, 1]) {
      s += F.linhaParcial([[540 + sx * 50, 840], [540 + sx * 55, 1050], [540 + sx * 40, 1290]], h, C.ol, 7);
      s += F.linhaParcial([[540 + sx * 70, 840], [540 + sx * 105, 1050], [540 + sx * 120, 1290]], h, C.ol, 7);
    }
    s = grade() + desce(s, 110);
    const html = `<div class="bloco" style="top:330px"><div class="tag" style="color:#9EA393;margin-bottom:18px">Causa #1</div>
      <div class="tit">${marca("Glúteos + isquiotibiais [fracos]")}</div></div>
      <div class="rot c" style="left:72px;top:1440px;${revela(lt, 0.2)}">GLÚTEO MÉDIO · ABDUTOR</div>
      <div class="rot c" style="left:72px;top:1494px;${revela(lt, 0.65)}">ISQUIOTIBIAIS · FLEXORES</div>`;
    return { svg: s, html };
  };
  P.p07 = (lt) => { // quadríceps dominante = cisalhamento anterior (vista lateral do joelho)
    let s = "";
    const fe = [[430, 640], [520, 960]], ti = [[520, 1000], [470, 1400]];
    s += F.seg(fe[0], fe[1], C.txt, 10) + F.seg(ti[0], ti[1], C.txt, 10) + F.poli([[470, 990], [580, 1000]], C.txt, 6);
    s += F.marc([520, 980], C.ol, 16);
    s += `<ellipse cx="590" cy="940" rx="18" ry="34" fill="none" stroke="${C.txt}" stroke-width="4"/>`; // patela
    const q = oc(pr(lt, 0.15, 0.4)), sh = oc(pr(lt, 0.55, 0.35)), hm = oc(pr(lt, 0.95, 0.35));
    s += F.linhaParcial([[600, 980], [600, 900], [520, 640]], q, C.ol, 14); // quadríceps (força grande)
    if (q > 0.95) s += F.seta([548, 720], [528, 660], C.ol, 14, 34);
    if (sh > 0) s += F.seta([520, 1040], [520 + 220 * sh, 1040], C.ol, 9, 30); // cisalhamento anterior
    s += F.linhaParcial([[430, 1050], [400, 900], [380, 700]], hm, C.txt, 3, 0.55); // isquiotibiais fracos
    s = grade() + desce(s, 90);
    const html = `<div class="bloco" style="top:330px"><div class="tit">${marca("Quadríceps dominante =<br>mais [cisalhamento]")}</div></div>
      <div class="rot c" style="left:640px;top:780px;${revela(lt, 0.2)}">QUADRÍCEPS</div>
      <div class="rot c" style="left:620px;top:1170px;${revela(lt, 0.6)}">TÍBIA ANTERIORIZA</div>
      <div class="rot" style="left:110px;top:1270px;color:#9EA393;${revela(lt, 1.0)}">POSTERIOR FRACO</div>`;
    return { svg: s, html };
  };
  P.p08 = (lt) => { // título digitado + ficha de triagem vazia
    let s = `<rect x="72" y="760" width="888" height="560" fill="#10130E" stroke="${C.ol}" stroke-width="2"/>` + fita(100, 740);
    ["QUADRIL", "JOELHO", "TORNOZELO", "TRONCO"].forEach((r, i) => {
      s += F.seg([110, 880 + i * 110], [920, 880 + i * 110], C.txt, 1.5, 0.25);
      s += `<rect x="830" y="${828 + i * 110}" width="40" height="40" fill="none" stroke="${C.ol}" stroke-width="3"/>`;
    });
    const html = `<div class="bloco" style="top:330px"><div class="tit g">${digita("Avalie antes de [prescrever]", lt, 0.0, 30)}</div></div>
      ${["QUADRIL", "JOELHO", "TORNOZELO", "TRONCO"].map((r, i) => `<div class="rot" style="left:110px;top:${836 + i * 110}px;${revela(lt, 0.4 + i * 0.12)}">${r}</div>`).join("")}`;
    return { svg: s, html };
  };
  const SD = [ // step down unipodal, vista frontal (apoio na perna direita da imagem, sobre a caixa)
    [0.0, { cabeca: [560, 560], oE: [478, 630], oD: [642, 630], qE: [500, 820], qD: [620, 820], jE: [494, 990], jD: [622, 990], tE: [494, 1130], tD: [622, 1150], pE: [470, 1140], pD: [650, 1160] }],
    [1.3, { cabeca: [560, 640], oE: [478, 710], oD: [642, 710], qE: [500, 900], qD: [620, 900], jE: [496, 1050], jD: [624, 1040], tE: [500, 1230], tD: [622, 1150], pE: [476, 1238], pD: [650, 1160] }],
    [2.4, { cabeca: [560, 560], oE: [478, 630], oD: [642, 630], qE: [500, 820], qD: [620, 820], jE: [494, 990], jD: [622, 990], tE: [494, 1130], tD: [622, 1150], pE: [470, 1140], pD: [650, 1160] }],
  ];
  const stepDown = (lt, k, cx, cy, extra = "") => {
    const Pz = F.pose(SD, lt);
    let s = `<rect x="560" y="1160" width="260" height="90" fill="none" stroke="${C.ol}" stroke-width="3"/>` + chao(1250, 200, 880);
    s += F.seg([Pz.qD[0], 760], [Pz.qD[0], 1180], C.ol, 2.5, 0.9, "12 10"); // prumo quadril–joelho–tornozelo
    s += F.frontal(Pz) + extra;
    return cam(s, k, cx, cy);
  };
  P.p09 = (lt, d) => ({
    svg: grade() + desce(stepDown(lt, 1.0 + 0.03 * pr(lt, 0, d), 560, 1000), -120),
    html: `<div class="bloco" style="top:330px"><div class="tag" style="color:#9EA393">Triagem funcional</div></div>
      <div class="rot c" style="left:72px;top:1290px;${revela(lt, 0.6)}">PRUMO QUADRIL–JOELHO–TORNOZELO</div>
      <div class="bloco" style="top:1360px">${chk("Single leg step down + apoio unipodal", surge(lt, 0.15))}</div>`,
  });
  P.p10 = (lt) => {
    const k = 1.0 + 0.2 * oc(pr(lt, 0, 0.5));
    const Pz = F.pose(SD, lt + 1.0);
    const ex = F.arco(Pz.jD, Pz.qD, Pz.tD, 40, C.ol, 3);
    return {
      svg: grade() + desce(stepDown(lt + 1.0, k, 620, 1040, ex), -60),
      html: `<div class="bloco" style="top:330px"><div class="tag" style="color:#9EA393">Triagem funcional</div></div>
        <div class="bloco" style="top:1300px">${chk("Single leg step down + apoio unipodal", "opacity:0.55")}
        ${chk("Observe a queda: impacto · tronco · quadril", surge(lt, 0.2))}</div>`,
    };
  };
  P.p11 = (lt) => { // relação I:Q — balança que nivela
    const ang = 12 * (1 - E.ease.inOutCubic(pr(lt, 0.35, 0.7)));
    const r = (ang * Math.PI) / 180, L = 300;
    const a = [540 - L * Math.cos(r), 1080 + L * Math.sin(r)], b = [540 + L * Math.cos(r), 1080 - L * Math.sin(r)];
    let s = F.seg([540, 1080], [540, 1300], C.txt, 5) + F.seg([460, 1300], [620, 1300], C.txt, 5) + F.seg(a, b, C.txt, 6) + F.marc([540, 1080], C.ol, 14);
    s += `<rect x="${n(a[0] - 70)}" y="${n(a[1] - 130)}" width="140" height="110" fill="${C.tj}" stroke="${C.ol}" stroke-width="3"/>`;
    s += `<rect x="${n(b[0] - 70)}" y="${n(b[1] - 130)}" width="140" height="110" fill="none" stroke="${C.txt}" stroke-width="3"/>`;
    const html = `<div class="bloco" style="top:330px"><div class="tit">${digita("Priorize posterior (relação I:Q) e [coativação]", lt, 0.0, 34)}</div></div>
      <div class="rot" style="left:${n(a[0] - 18)}px;top:${n(a[1] - 96)}px;font-size:40px;font-family:'Inter Display';font-weight:900">I</div>
      <div class="rot" style="left:${n(b[0] - 18)}px;top:${n(b[1] - 96)}px;font-size:40px;font-family:'Inter Display';font-weight:900">Q</div>
      <div class="rot" style="left:72px;top:1380px;color:#9EA393;${revela(lt, 0.5)}">I:Q = ISQUIOTIBIAIS : QUADRÍCEPS</div>`;
    return { svg: grade() + s, html };
  };
  // exercícios em decúbito dorsal (vista lateral): ombros no chão, quadril elevado, calcanhares no apoio
  const supino = (hipY, heelX, extra = "", apoio = "") => {
    const ombro = [300, 1170], cabeca = [244, 1160], quadril = [540, hipY];
    const calc = [heelX, 1150];
    // joelho: resolve triângulo (coxa 230, perna 230)
    const dx = calc[0] - quadril[0], dy = calc[1] - quadril[1], D = Math.hypot(dx, dy), Lc = 230;
    const h = Math.sqrt(Math.max(0, Lc * Lc - (D / 2) * (D / 2)));
    const mid = [quadril[0] + dx / 2, quadril[1] + dy / 2];
    const joelho = [mid[0] + (dy / D) * h * -1, mid[1] + (dx / D) * h * -1 + 0];
    const j = joelho[1] < mid[1] ? joelho : [mid[0] - (dy / D) * h * -1, mid[1] - (dx / D) * h * -1];
    let s = chao(1200, 160, 940) + apoio;
    s += F.seg(ombro, quadril) + F.seg(quadril, j) + F.seg(j, calc) + F.seg(calc, [calc[0] + 30, calc[1] - 40], C.txt, 6) + F.seg(ombro, [380, 1195], C.txt, 5, 0.8);
    s += F.cab(cabeca) + F.marc(ombro) + F.marc(quadril) + F.marc(j, C.ol, 12) + F.marc(calc);
    // isquiotibiais acesos
    s += F.seg([quadril[0] + 10, quadril[1] + 16], [j[0] - 10, j[1] + 22], C.ol, 9, 0.9);
    return s + extra;
  };
  const exercicio = (ord, nome, sub, lt) => `<div class="bloco" style="top:330px;display:flex;gap:30px;align-items:center">
      <div class="selo" style="${surge(lt, 0.0, 0.25)}">${ord}<sup>º</sup></div>
      <div><div class="tit" style="font-size:70px;${revela(lt, 0.08)}">${nome}</div>${sub ? `<div class="sub" style="margin-top:8px;${revela(lt, 0.3)}">${sub}</div>` : ""}</div></div>`;
  const vaiVolta = (lt, t0, per) => 0.5 - 0.5 * Math.cos((2 * Math.PI * Math.max(0, lt - t0)) / per);
  P.p12 = (lt) => {
    const u = vaiVolta(lt, 0.2, 1.2), heel = 860 - 140 * u, hip = 1090 - 20 * u;
    const ap = `<rect x="${n(heel - 34)}" y="1182" width="68" height="16" fill="none" stroke="${C.ol}" stroke-width="3"/>`;
    return { svg: grade() + supino(hip, heel, "", ap), html: exercicio(1, "Slide leg", "Alta ativação de posterior", lt) };
  };
  P.p13 = (lt) => {
    const u = vaiVolta(lt, 0.2, 1.2), bx = 840 - 110 * u, hip = 1060 - 20 * u;
    const ap = `<circle cx="${n(bx)}" cy="1130" r="70" fill="none" stroke="${C.ol}" stroke-width="4"/>` + F.seg([bx, 1130], [bx + 50 * Math.cos(u * 4), 1130 + 50 * Math.sin(u * 4)], C.ol, 2, 0.6);
    return { svg: grade() + supino(hip, bx, "", ap).replace(/1150/g, "1060"), html: exercicio(2, "Fit ball flexion", "", lt) };
  };
  P.p14 = (lt) => {
    const u = E.ease.inOutSine(vaiVolta(lt, 0.15, 1.3)), hip = 1180 - 110 * u;
    const ap = F.seg([800, 600], [780, 1120], C.ol, 3) + F.seg([812, 600], [800, 1120], C.ol, 3) + `<rect x="784" y="585" width="40" height="20" fill="${C.ol}"/>`;
    return { svg: grade() + supino(hip, 790, "", ap).replace(/cy="1150"/g, 'cy="1120"'), html: exercicio(3, "TRX elevação pélvica", "", lt) };
  };
  const SLDL = [
    [0.0, { cabeca: [520, 620], ombro: [520, 670], quadril: [530, 900], joelho: [535, 1060], tornozelo: [530, 1230], pe: [575, 1240], joelho2: [535, 1060], tornozelo2: [528, 1228], pe2: [572, 1238], mao: [522, 880] }],
    [0.8, { cabeca: [330, 860], ombro: [370, 880], quadril: [560, 920], joelho: [550, 1075], tornozelo: [530, 1230], pe: [575, 1240], joelho2: [700, 960], tornozelo2: [840, 1000], pe2: [860, 1040], mao: [390, 1080] }],
    [1.6, { cabeca: [520, 620], ombro: [520, 670], quadril: [530, 900], joelho: [535, 1060], tornozelo: [530, 1230], pe: [575, 1240], joelho2: [535, 1060], tornozelo2: [528, 1228], pe2: [572, 1238], mao: [522, 880] }],
  ];
  P.p15 = (lt) => { // bônus
    let s = desce(chao(1245, 200, 880) + F.lateral(F.pose(SLDL, lt)), 130);
    const hop = oc(pr(lt, 0.9, 0.5));
    [[0, -1], [0.87, -0.5], [0.87, 0.5]].forEach(([x, y], i) => { if (hop > 0) s += F.seta([800, 800], [800 + 110 * x * hop, 800 + 110 * y * hop], C.ol, 5, 18); void i; });
    s = grade() + s;
    const html = `<div class="bloco" style="top:330px"><div class="tag" style="${revela(lt, 0)}"><span class="tarja" style="padding:4px 14px">Bônus</span></div>
      <div class="sub" style="margin-top:22px;${revela(lt, 0.1)}">Troque o single leg squat puro por</div>
      <div class="tit" style="margin-top:10px;${revela(lt, 0.3)}">Single leg deadlift<br>+ transverse hop</div></div>
      <div class="rot c" style="left:640px;top:880px;${revela(lt, 1.0)}">SALTOS MULTIDIRECIONAIS</div>`.replace("top:880px", "top:900px");
    return { svg: s, html };
  };
  P.p16 = (lt) => { // ficha-resumo
    const linhas = ["Foco externo (cone/bastão)", "Equilíbrio + controle excêntrico", "Posterior × quadríceps antes da carga"];
    const html = `<div class="bloco ficha" style="top:330px;${revela(lt, 0, 0.35)}"><div class="cab">3 ajustes imediatos<br>no treino</div>
      ${linhas.map((l, i) => `<div class="lin" style="${surge(lt, 0.6 + i * 1.1)}"><div class="n">${i + 1}</div><div>${l}</div></div>`).join("")}</div>`;
    return { svg: grade(), html };
  };
  P.p17 = (lt) => {
    const u = oc(pr(lt, 0.1, 0.4));
    const s = `<path d="M480 760 h120 v190 l-60 -46 l-60 46 Z" fill="none" stroke="${C.ol}" stroke-width="6" opacity="${u.toFixed(3)}"/>`;
    const html = `<div class="bloco" style="top:1040px"><div class="cta" style="${revela(lt, 0.2)}"><b>Salve</b> para aplicar<br>no próximo treino →</div></div>`;
    return { svg: grade() + s, html };
  };

  // ── seek ───────────────────────────────────────────────────────────────────
  function seek(t) {
    const pl = Q.planos.find((p) => t >= p.t0 && t < p.t1) || Q.planos[Q.planos.length - 1];
    const lt = t - pl.t0, d = pl.t1 - pl.t0;
    const r = P[pl.id](lt, d);
    $("palco").innerHTML = r.svg;
    $("texto").innerHTML = r.html;
    $("rodape").style.display = pl.id === "p16" || pl.id === "p17" ? "" : "none";
    $("turb").setAttribute("seed", String(1 + (Math.floor(t * 30) % 97)));   // grão de arquivo, determinístico por quadro
  }
  window.seek = seek;
  window.ready = document.fonts.ready.then(() => document.fonts.load("900 40px 'Inter Display'"));
})();
