// A Última Trilha do Ano · v2 — cena. window.seek(t) é função pura do tempo (Promise: quadros decodificados e desenhados).
// Sem setTimeout/setInterval/rAF, sem Math.random/Date.now, sem translate3d/will-change, sem transições CSS.
(function () {
  const E = window.Engine, FX = window.Efeitos, C = window.CUES, G = C.gestos, R = window.ROTA;
  const $ = (id) => document.getElementById(id);
  const A = 2 / 30;                                  // gesto entra 2 quadros antes da palavra
  const cv = $("fundo");
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  const f1 = (x) => x.toFixed(1).replace(".", ",");
  const mostra = (el, v) => { el.style.display = v ? "" : "none"; return v; };
  const tr = (el, x = 0, y = 0, k = 1, o = "left top") => {
    el.style.transformOrigin = o;
    el.style.transform = (x || y ? `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) ` : "") + (k !== 1 ? `scale(${k.toFixed(4)})` : "");
  };
  const marcar = (txt) => txt.replace(/\[([^\]]+)\]/g, '<span class="faixa">$1</span>');

  // ── fundo (vídeo/foto) ────────────────────────────────────────────────────
  const cache = {};
  const carregar = (src) => cache[src] || (cache[src] = new Promise((ok, erro) => {
    const im = new Image();
    im.onload = () => im.decode().then(() => ok(im), () => ok(im));
    im.onerror = () => erro(new Error("imagem ausente: " + src));
    im.src = src;
  }));
  const pct = (s, i) => (s ? parseFloat(s.split(" ")[i]) / 100 : 0.5);
  const ORIGEM = { "gancho-b": "50% 42%" };
  const planoEm = (t) => C.planos.find((p) => t >= p.t0 - 1e-6 && t < p.t1 - 1e-6) || C.planos[C.planos.length - 1];

  async function fundo(t) {
    const p = planoEm(t);
    ctx.fillStyle = "#0B0B0C";
    ctx.fillRect(0, 0, 1080, 1920);
    $("escuro").style.opacity = (p.escuro || 0).toFixed(3);
    if (p.tipo === "mapa") return p;
    const n = Math.round((p.t1 - p.t0) * 30);
    const i = Math.min(n, Math.max(1, Math.floor((t - p.t0) * 30 + 1e-6) + 1));
    const im = await carregar(p.tipo === "foto" ? `.quadros/${p.id}/0001.jpg` : `.quadros/${p.id}/${String(i).padStart(4, "0")}.jpg`);
    const u = E.ease.inOutSine(E.prog(t, p.t0, p.t1 - p.t0));
    let z = p.zoom[0] + (p.zoom[1] - p.zoom[0]) * u;
    if (p.id === "baia") z *= 1 + 0.14 * E.ease.inOutCubic(E.prog(t, p.t1 - 0.35, 0.35));   // zoom-in para dentro do mapa
    if (p.id === "acao-2" || p.id === "alpha") z *= FX.zoomPunch(t, p.t0, 0.18, 1.04);
    const s = Math.max(1080 / im.width, 1920 / im.height) * z;
    const w = im.width * s, h = im.height * s, o = p.origem || ORIGEM[p.id];
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(im, (1080 - w) * pct(o, 0), (1920 - h) * pct(o, 1), w, h);
    return p;
  }

  // ── rota (GPX real) ───────────────────────────────────────────────────────
  const N = R ? R.n : 0, L = R ? R.dist[N - 1] : 1;
  function pontoEm(s) {                              // ponto da rota a s metros do início
    if (!R) return [0, 0];
    s = Math.max(0, Math.min(L, s));
    let a = 0, b = N - 1;
    while (b - a > 1) { const m = (a + b) >> 1; if (R.dist[m] <= s) a = m; else b = m; }
    const d = R.dist[b] - R.dist[a] || 1, u = (s - R.dist[a]) / d;
    return [R.xy[a][0] + (R.xy[b][0] - R.xy[a][0]) * u, R.xy[a][1] + (R.xy[b][1] - R.xy[a][1]) * u, a];
  }
  function trecho(s, proj) {                         // "d" do traçado de 0 até s metros
    if (!R || s <= 0) return "";
    const [x, y, a] = pontoEm(s);
    const pts = R.xy.slice(0, a + 1).concat([[x, y]]);
    return "M" + pts.map((q) => (proj ? proj(q) : q).map((v) => v.toFixed(1)).join(" ")).join("L");
  }
  let bb = [0, 0, 1, 1];
  if (R) {
    const xs = R.xy.map((q) => q[0]), ys = R.xy.map((q) => q[1]);
    bb = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  const centro = [(bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2];
  const kFit = Math.min(760 / Math.max(bb[2] - bb[0], 1), 440 / Math.max(bb[3] - bb[1], 1));
  const FOCO = [516, 725];                           // onde o foco da câmera cai na tela (entre o selo e a altimetria)
  const sDedo = R ? R.dist[R.i_dedo] : 0;

  // distância desenhada no tempo t: 0 em "Falésias", Dedo de Deus na palavra "Dedo", loop fechado em "Mirante"
  const KS = [[G.falesias - A, 0], [G.dedo - A, sDedo], [G.mirante - A, L]];
  function sEm(t) {
    if (t <= KS[0][0]) return 0;
    for (let i = 1; i < KS.length; i++) {
      if (t <= KS[i][0]) return KS[i - 1][1] + (KS[i][1] - KS[i - 1][1]) * E.ease.inOutSine(E.prog(t, KS[i - 1][0], KS[i][0] - KS[i - 1][0]));
    }
    return L;
  }
  const cabecaSuave = (t) => {                       // média do ponto desenhado nos últimos 0,8 s (câmera com peso)
    let x = 0, y = 0;
    for (let k = 0; k < 9; k++) { const p = pontoEm(sEm(t - k * 0.1)); x += p[0]; y += p[1]; }
    return [x / 9, y / 9];
  };
  function camera(t) {
    const t0 = G.mapa, tc = G.circuito - A, tf = G.falesias - A, tm = G.mirante - A;
    const kPerto = kFit * 1.7;
    if (t < t0 + 1.0) return [centro, kFit * (0.55 + 0.45 * E.ease.outCubic(E.prog(t, t0, 1.0)))];        // zoom-in de entrada
    if (t < tc) return [centro, kFit * (1 + 0.04 * E.prog(t, t0 + 1.0, tc - t0 - 1.0))];
    const ini = pontoEm(0);
    if (t < tf) {
      const u = E.ease.inOutCubic(E.prog(t, tc, tf - tc));
      return [[centro[0] + (ini[0] - centro[0]) * u, centro[1] + (ini[1] - centro[1]) * u], kFit * 1.04 + (kPerto - kFit * 1.04) * u];
    }
    const seg = cabecaSuave(t);
    if (t < tm - 0.3) return [seg, kPerto];
    const u = E.ease.inOutCubic(E.prog(t, tm - 0.3, 1.4));                                              // fecha o loop: abre o plano
    const s0 = cabecaSuave(tm - 0.3);
    return [[s0[0] + (centro[0] - s0[0]) * u, s0[1] + (centro[1] - s0[1]) * u], kPerto + (kFit - kPerto) * u];
  }

  // grade cartográfica + curvas de nível (decorativas, em torno do ponto mais alto do GPX)
  if (R) {
    const pad = 3000, x0 = Math.floor((bb[0] - pad) / 100) * 100, x1 = bb[2] + pad, y0 = Math.floor((bb[1] - pad) / 100) * 100, y1 = bb[3] + pad;
    let fina = "", forte = "";
    const ln = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#F5F5F5" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    for (let x = x0; x <= x1; x += 100) { if (x % 500) fina += ln(x, y0, x, y1); else forte += ln(x, y0, x, y1); }
    for (let y = y0; y <= y1; y += 100) { if (y % 500) fina += ln(x0, y, x1, y); else forte += ln(x0, y, x1, y); }
    $("grade").innerHTML = `<g id="g-fina">${fina}</g><g id="g-forte">${forte}</g>`;
    const pk = R.xy[R.i_alto];
    let c = "";
    for (let k = 1; k <= 16; k++) {
      const r = 45 * k, pts = [];
      for (let a = 0; a <= 96; a++) {
        const th = (a / 96) * Math.PI * 2;
        const rr = r * (1 + 0.16 * Math.sin(3 * th + k * 0.55) + 0.07 * Math.sin(5 * th + 1.7 + k * 0.3));
        pts.push(`${(pk[0] + rr * Math.cos(th) * 1.25).toFixed(1)} ${(pk[1] + rr * Math.sin(th)).toFixed(1)}`);
      }
      c += `<path d="M${pts.join("L")}Z" fill="none" stroke="#F5F5F5" stroke-opacity="${k % 4 ? 0.07 : 0.13}" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
    }
    $("curvas").innerHTML = c;
    $("rota-fantasma").setAttribute("d", trecho(L));
    const W = 888, H = 160, emin = R.ele_min, emax = R.ele_max;
    const px = (i) => (R.dist[i] / L) * W, py = (i) => 170 - ((R.ele[i] - emin) / Math.max(emax - emin, 1)) * H;
    const d = "M" + R.ele.map((_, i) => `${px(i).toFixed(1)} ${py(i).toFixed(1)}`).join("L");
    $("alti-linha").setAttribute("d", d);
    $("alti-area").setAttribute("d", d + `L${W} 170L0 170Z`);
    $("alti-tit").textContent = `${f1(R.dist_km)} KM · +${R.ganho_m} M DE GANHO`;
    $("alti-min").textContent = `MÍN ${f1(R.ele_min)} M`;
    $("alti-max").textContent = `MÁX ${f1(R.ele_max)} M`;
    $("wp2").querySelector(".num").textContent = `${Math.round(R.ele[R.i_dedo])} M`;
  }

  function mapa(t) {
    const ativo = t >= G.mapa - 0.15 && t < G.acao;
    mostra($("mapa"), ativo); mostra($("mapa-ui"), ativo && t >= G.mapa);
    ["mask-topo", "mask-base"].forEach((id) => {
      if (mostra($(id), ativo && t >= G.mapa + 0.2)) $(id).style.opacity = E.prog(t, G.mapa + 0.2, 0.5).toFixed(3);
    });
    // flash da grade cartográfica atravessando o corte
    const fl = t < G.mapa ? E.prog(t, G.mapa - 0.15, 0.15) : 1 - E.prog(t, G.mapa, 0.45);
    const fx = E.ease.outCubic(Math.max(0, Math.min(1, fl)));
    if (R) { $("g-fina").style.opacity = (0.06 + 0.5 * fx).toFixed(3); $("g-forte").style.opacity = (0.13 + 0.6 * fx).toFixed(3); }
    if (!ativo || !R) return;
    const [f, k] = camera(t);
    const vx = f[0] - FOCO[0] / k, vy = f[1] - FOCO[1] / k;
    $("mapa").setAttribute("viewBox", `${vx.toFixed(2)} ${vy.toFixed(2)} ${(1080 / k).toFixed(2)} ${(1920 / k).toFixed(2)}`);
    const tela = (q) => [(q[0] - vx) * k, (q[1] - vy) * k];
    const s = sEm(t), d = trecho(s);
    ["rota-recorte", "rota", "rota-fio"].forEach((id) => $(id).setAttribute("d", d));
    $("rota-fantasma").style.opacity = E.prog(t, G.mapa, 0.6).toFixed(3);
    const cab = tela(pontoEm(s));
    if (mostra($("cabeca"), t >= G.falesias - A && s < L - 1)) tr($("cabeca"), cab[0], cab[1]);
    // leitura ao vivo
    const [, , ia] = pontoEm(s);
    if (mostra($("leitura"), t >= G.falesias - A)) $("leitura").textContent = `KM ${f1(s / 1000)} · ${f1(R.ele[ia])} M`;
    FX.clipReveal($("selo"), t, G.mapa + 0.4, 0.3);
    // waypoints
    const WPS = [["wp1", 0, G.falesias, G.dedo - 0.25], ["wp2", sDedo, G.dedo, G.mirante - 0.2], ["wp3", L, G.mirante, G.mirante + 1.4]];
    WPS.forEach(([id, sw, tw, tfim]) => {
      const el = $(id), t0 = tw - A;
      const fimWp = id === "wp1" ? G.mirante - A : 1e9;          // o loop fecha no mesmo ponto: a entrada dá lugar ao Mirante
      if (!mostra(el, t >= t0 && t < fimWp)) return;
      const [x, y] = tela(pontoEm(sw));
      el.style.visibility = y > 440 && y < 1000 ? "" : "hidden"; // só dentro da faixa do mapa (entre o selo e a altimetria)
      el.classList.toggle("esq", x > 560);
      tr(el, x, y);
      const alvo = el.querySelector(".alvo");
      tr(alvo, 0, 0, FX.zoomPunch(t, t0, 0.22, 1.6), "center center");
      FX.clipReveal(el.querySelector(".rot"), t, t0 + 0.06, 0.25);
      const ft = el.querySelector(".foto");
      const topo = Math.max(470, Math.min(990 - 260, y > 700 ? y - 300 : y + 34));   // card sempre dentro da faixa 470–990
      ft.style.top = (topo - y).toFixed(1) + "px";
      if (mostra(ft, t < tfim)) FX.clipReveal(ft, t, t0 + 0.12, 0.3);
    });
    // pulso concêntrico do radar no Dedo de Deus
    const rd = $("radar"), t0 = G.dedo - A;
    if (mostra(rd, t >= t0 && t < G.mirante)) {
      const [x, y] = tela(pontoEm(sDedo));
      tr(rd, x, y);
      [...rd.children].forEach((r, j) => {
        const u = ((t - t0 - j * 0.33) % 1.0 + 1.0) % 1.0, vivo = t - t0 >= j * 0.33;
        const rr = 20 + 130 * E.ease.outCubic(u);
        r.style.cssText = `left:${-rr}px;top:${-rr}px;width:${2 * rr}px;height:${2 * rr}px;opacity:${vivo ? (0.9 * (1 - u)).toFixed(3) : 0}`;
      });
    }
    // altimetria: desenha junto com a rota; título decodifica no fechamento do loop
    if (mostra($("alti"), t >= G.circuito - A)) {
      FX.clipReveal($("alti"), t, G.circuito - A, 0.3);
      const pl = $("alti-linha"), Lp = pl._L || (pl._L = pl.getTotalLength());
      pl.style.strokeDasharray = `${Lp.toFixed(1)} ${Lp.toFixed(1)}`;
      pl.style.strokeDashoffset = (Lp * (1 - s / L)).toFixed(1);
      $("alti-area").style.clipPath = `inset(0 ${(100 * (1 - s / L)).toFixed(2)}% 0 0)`;
      mostra($("alti-tit"), t >= G.mirante - A);
      FX.telemetryDecode($("alti-tit"), t, G.mirante - A, 0.45);
      mostra($("alti-min"), t >= G.mirante - A); mostra($("alti-max"), t >= G.mirante - A);
    }
  }

  // ── ato 3 ──────────────────────────────────────────────────────────────────
  function ato3(t) {
    const c1 = $("carimbo1"), c2 = $("carimbo2"), tg = G.guerrilha - A, td = G.duas - A;
    if (mostra(c1, t >= tg && t < td + 0.3)) {
      FX.clipReveal(c1, t, tg, 0.25);
      c1.querySelector(".risco").style.width = `calc(${(100 * E.ease.outCubic(E.prog(t, tg + 0.45, 0.3))).toFixed(2)}% - 24px)`;
      const u = E.ease.inOutCubic(E.prog(t, td, 0.3));
      tr(c1, -60 * u, 0); c1.style.opacity = (1 - u).toFixed(3);
    }
    if (mostra(c2, t >= td && t < G.alpha)) {
      FX.clipReveal(c2, t, td + 0.05, 0.3);
      tr(c2, 60 * (1 - E.ease.outCubic(E.prog(t, td, 0.35))), 0);
    }
    const ca = $("c-alpha"), cb = $("c-bravo");
    if (mostra(ca, t >= G.alpha && t < G.bravo + 0.35)) {
      FX.clipReveal(ca, t, G.alpha, 0.35);
      const sai = E.ease.inOutCubic(E.prog(t, G.bravo, 0.32));
      tr(ca, -1150 * sai, 0, FX.zoomPunch(t, G.alpha, 0.2, 1.05));
      ca.querySelector(".prog i").style.width = (100 * E.prog(t, G.alpha + 0.3, G.bravo - G.alpha - 0.3)).toFixed(2) + "%";
    }
    if (mostra(cb, t >= G.bravo && t < G.cenario)) {
      const ent = E.ease.outCubic(E.prog(t, G.bravo + 0.05, 0.38));
      tr(cb, 1100 * (1 - ent), 0, FX.zoomPunch(t, G.bravo + 0.43, 0.2, 1.04));
      cb.querySelector(".prog i").style.width = (100 * E.prog(t, G.bravo + 0.4, G.cenario - G.bravo - 0.4)).toFixed(2) + "%";
    }
    const sp = $("split");
    if (mostra(sp, t >= G.escolha && t < G.panoramica)) {
      FX.clipReveal($("sp-h"), t, G.escolha, 0.3);
      tr($("sp-h"), 0, 0, FX.zoomPunch(t, G.escolha, 0.18, 1.04));
      FX.clipReveal($("sp-a"), t, G.categoria2 - A, 0.3);
      FX.clipReveal($("sp-b"), t, G.categoria2 - A + 0.14, 0.3);
      tr($("sp-a"), -40 * (1 - E.ease.outCubic(E.prog(t, G.categoria2 - A, 0.35))), 0);
      tr($("sp-b"), 40 * (1 - E.ease.outCubic(E.prog(t, G.categoria2 - A + 0.14, 0.35))), 40);
      $("sp-div").style.height = (420 * E.ease.inOutCubic(E.prog(t, G.categoria2 - A - 0.1, 0.45))).toFixed(1) + "px";
    }
  }

  function legenda(t) {
    const el = $("legenda");
    const l = C.legendas.find((x) => t >= x.t0 && t < x.t1);
    if (!l) { el.innerHTML = ""; el.dataset.k = ""; return false; }
    if (el.dataset.k !== String(l.t0)) { el.innerHTML = `<span class="bloco">${marcar(l.texto)}</span>`; el.dataset.k = String(l.t0); }
    FX.clipReveal(el.firstChild, t, l.t0, 0.2);
    tr(el.firstChild, 0, 0, FX.zoomPunch(t, l.t0, 0.16, 1.03), "center bottom");
    return true;
  }

  function ato4(t) {
    const P = G.panoramica, lk = t >= P;
    $("veu").style.opacity = (0.58 * E.ease.inOutSine(E.prog(t, P, 1.8))).toFixed(4);
    mostra($("lockup"), lk); mostra($("rodape"), lk);
    if (mostra($("rota-final"), lk && !!R)) {
      const kk = Math.min(700 / (bb[2] - bb[0]), 900 / (bb[3] - bb[1]));
      const proj = (q) => [640 + (q[0] - centro[0]) * kk, 820 + (q[1] - centro[1]) * kk];
      $("rf").setAttribute("d", trecho(L * E.ease.inOutCubic(E.prog(t, P + 0.2, 1.6)), proj));
      $("rota-final").style.opacity = "0.55";
    }
    if (lk) {
      [["lk1", P + 0.15], ["lk2", P + 0.4], ["lk3", P + 0.95], ["lk4", P + 1.45], ["rodape", P + 1.85]]
        .forEach(([id, t0]) => FX.clipReveal($(id), t, t0, 0.32));
    }
  }

  async function seek(t) {
    const p = await fundo(t);
    const naMapa = p.tipo === "mapa";
    mapa(t);
    ato3(t);
    const temLeg = legenda(t);
    mostra($("tag"), t < G.panoramica);
    mostra($("sombra-topo"), t < G.panoramica && !naMapa);
    mostra($("sombra-base"), (temLeg && !naMapa) || t >= G.panoramica);
    ato4(t);
  }

  window.seek = seek;
  window.ready = document.fonts.ready.then(() => document.fonts.load("900 40px 'Inter Display'"));
})();
