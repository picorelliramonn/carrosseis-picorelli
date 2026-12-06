// Carrossel TRT13 2026 — helpers de cena. Tudo é função pura de t (window.seek), sem translate3d/will-change.
// Usa ../../../slides/engine.js (motor do carrossel 1) e o pacote _base/efeitos.js da série (só leitura).
(function () {
  const E = window.Engine, B = E.BEAT, NS = "http://www.w3.org/2000/svg";
  const f = (x, d = 3) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(d);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mk = (p, tag, a = {}) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
  const T = { E, B, f, $, $$, mk };
  let fotoBg = null, ret = null;

  // ── Fundo: foto opcional (zoom contínuo) + degradês localizados + retícula/curvas do "Picorelli Runners" ──
  // grads: [[y0, y1, alfaTopo, alfaBase], ...] — faixas horizontais escuras só onde há texto (nunca tela cheia).
  T.fundo = ({ foto = null, pos = "50% 50%", z0 = 1.0, z1 = 1.05, origem = "50% 50%", grads = [], grade = 0.08, curvas = null } = {}) => {
    const body = document.body, first = body.firstChild;
    if (foto) {
      const d = document.createElement("div");
      d.className = "fundo";
      d.innerHTML = `<img alt="" src="../midia/${foto}" style="object-position:${pos};transform-origin:${origem}">`;
      grads.forEach(([y0, y1, a0, a1]) => {
        const g = document.createElement("i");
        g.className = "grad";
        g.style.top = y0 + "px"; g.style.height = y1 - y0 + "px";
        g.style.background = `linear-gradient(to bottom, rgba(11,11,12,${a0}), rgba(11,11,12,${a1}))`;
        d.appendChild(g);
      });
      body.insertBefore(d, first);
      fotoBg = { img: d.querySelector("img"), z0, z1 };
    }
    // Retícula: malha de ruas inclinada (-14°) do slide 1 + marcas táticas, 8–10%.
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1350); svg.setAttribute("viewBox", "0 0 1080 1350");
    svg.setAttribute("class", "ret");
    const defs = mk(svg, "defs"), m = mk(defs, "mask", { id: "furos", maskUnits: "userSpaceOnUse" });
    mk(m, "rect", { x: 0, y: 0, width: 1080, height: 1350, fill: "#fff" });
    const furos = mk(m, "g");
    const g = mk(svg, "g", { mask: "url(#furos)" });
    const grid = mk(g, "g", { stroke: `rgba(184,187,194,${grade})`, "stroke-width": 1 });
    const a = (-14 * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a);
    for (let k = -30; k <= 30; k++) {
      const d = k * 58;
      mk(grid, "line", { x1: 540 + d * ca - 1600 * sa, y1: 675 + d * sa + 1600 * ca, x2: 540 + d * ca + 1600 * sa, y2: 675 + d * sa - 1600 * ca });
      mk(grid, "line", { x1: 540 - d * sa - 1600 * ca, y1: 675 + d * ca - 1600 * sa, x2: 540 - d * sa + 1600 * ca, y2: 675 + d * ca + 1600 * sa });
    }
    const cruzes = mk(g, "g", { stroke: `rgba(232,233,223,${f(grade + 0.02, 3)})`, "stroke-width": 2 });
    for (let x = 72; x <= 1008; x += 312) for (let y = 300; y <= 1150; y += 284) mk(cruzes, "path", { d: `M${x - 9} ${y} H${x + 9} M${x} ${y - 9} V${y + 9}` });
    // Curvas de nível (mesma construção da "serra" do slide 1), opcionais.
    if (curvas) {
      const [cx, cy, esc] = curvas;
      const cg = mk(g, "g", { fill: "none", "stroke-linejoin": "round" });
      [260, 210, 160, 112, 70].forEach((R, i) => {
        let d = "";
        for (let j = 0; j <= 96; j++) {
          const th = (j / 96) * 2 * Math.PI, r = esc * R * (1 + 0.10 * Math.sin(3 * th + i) + 0.05 * Math.sin(5 * th + 2 * i));
          d += (j ? "L" : "M") + f(cx + 1.55 * r * Math.cos(th), 2) + " " + f(cy + 0.62 * r * Math.sin(th), 2);
        }
        mk(cg, "path", { d: d + "Z", stroke: i === 4 ? "rgba(115,135,77,0.45)" : `rgba(184,187,194,${f(0.07 + i * 0.02, 3)})`, "stroke-width": i === 4 ? 2 : 1.5 });
      });
    }
    const fundoEl = $(".fundo");
    body.insertBefore(svg, fundoEl ? fundoEl.nextSibling : body.firstChild);
    ret = { furos };
  };

  // Zoom suave contínuo da foto de fundo (z0 → z1 ao longo do slide), só scale().
  T.zoom = (img, t, dur, z0, z1) => { img.style.transform = `scale(${f(z0 + (z1 - z0) * E.ease.inOutSine(E.clamp(t / dur)), 5)})`; };

  // Linhas do título: entram com clipReveal + batida com peso; a tarja pisa na batida seguinte.
  T.titulo = (t, t0 = 0, root = document) => {
    $$(".title .line", root).forEach((n, i) => {
      const tb = t0 + i * B;
      Efeitos.clipReveal(n, t, tb - 0.02, 0.32);
      const k = E.kick(t, tb, 0.8, -18, 0.03);
      n.style.transform = `translate(0px, ${f(k.y)}px) scale(${f(k.sx, 5)}, ${f(k.sy, 5)})`;
      n.style.opacity = f(E.clamp((t - tb + 0.06) / 0.1), 4);
      const hl = $(".hl", n);
      if (hl) T.tarja(hl, t, tb + B * 0.5);
    });
  };
  // Tarja verde-oliva: cresce da esquerda, "pisa" (squash sutil) e as hastes pulsam uma vez.
  T.tarja = (hl, t, t0) => {
    const grow = E.outBack(E.prog(t, t0 - 0.25, 0.28), 1.4);
    const bv = E.springVel(t, t0, 0.9), bs = E.spring(t, t0, 0.9, 1);
    $(".band", hl).style.transform = `scale(${f(grow * (1 + 0.04 * bs), 5)}, ${f(1 - 0.05 * Math.abs(bv), 5)})`;
    const hp = E.bump(t, t0 + B, 0.4) * 0.22;
    $$(".haste", hl).forEach((h) => (h.style.transform = `scaleY(${f(Math.min(grow, 1) * (1 + hp), 5)})`));
  };
  // Entrada curta de bloco (sobe 20px e assenta).
  T.surge = (n, t, t0, dy = 20) => {
    const u = E.outBack(E.prog(t, t0, 0.4), 1.5);
    n.style.transform = `translate(0px, ${f(dy * (1 - u))}px)`;
    n.style.opacity = f(E.clamp((t - t0) / 0.12), 4);
  };
  // Revela um bloco (clipReveal) e garante opacidade.
  T.revela = (n, t, t0, dur = 0.32) => { n.style.opacity = t >= t0 - 0.02 ? "1" : "0"; Efeitos.clipReveal(n, t, t0, dur); };
  // Traçado tracejado que "se desenha": máscara com drawPath sobre o path tracejado.
  T.tracejado = (maskPath, t, t0, dur) => Efeitos.drawPath(maskPath, t, t0, dur);
  // Pulso de waypoint (anel que abre uma vez quando o traçado chega).
  T.ponto = (g, ring, t, t0) => {
    const on = t >= t0, k = E.kick(t, t0, 0.5, 0.45, 0);
    g.style.opacity = on ? "1" : "0.35";
    g.setAttribute("transform", `${g.dataset.base} scale(${f(1 + (on ? k.y : 0), 4)})`);
    const u = E.prog(t, t0, 0.6);
    ring.setAttribute("r", f(14 + 26 * E.ease.outCubic(u)));
    ring.setAttribute("opacity", f(0.8 * E.bump(t, t0, 0.6), 4));
  };

  // Linha de coordenadas + rodapé fixo.
  T.base = ({ geo = false } = {}) => {
    if (geo) { const g = document.createElement("div"); g.className = "geo"; g.innerHTML = "JOÃO PESSOA · PB &nbsp;—&nbsp; 7°07′S 34°52′W"; document.body.appendChild(g); }
    const r = document.createElement("div"); r.className = "footer";
    r.innerHTML = '<div class="rule"><i></i></div><div class="label">PICORELLI ASSESSORIA ESPORTIVA</div>';
    document.body.appendChild(r);
  };
  const rodape = (t, dur) => {
    const r = $(".footer .rule i"); if (!r) return;
    const u = E.ease.inOutCubic(E.prog(t, 1.0, dur - 2.0));
    r.style.transform = `translate(${f(u * 348)}px, 0px)`;
    r.style.opacity = f(E.bump(t, 1.0, dur - 2.0), 4);
  };

  // Marcas de canto dos cards.
  const cantos = () => $$(".card").forEach((c) => ["tl", "tr", "bl", "br"].forEach((k) => { const s = document.createElement("span"); s.className = "cm " + k; c.appendChild(s); }));

  // Furos na retícula: nada passa atrás de textos, fotos e gráficos.
  const furar = () => {
    if (!ret) return;
    while (ret.furos.firstChild) ret.furos.removeChild(ret.furos.firstChild);
    $$(".kicker, .title, .p, .geo, .footer, .nomap").forEach((el) => {
      const b = el.getBoundingClientRect(); if (!b.width) return;
      mk(ret.furos, "rect", { x: f(b.left - 22), y: f(b.top - 22), width: f(b.width + 44), height: f(b.height + 44), rx: 8, fill: "#000" });
    });
  };

  // Boot: aguarda fontes e imagens, monta a máscara no layout final e expõe window.seek(t).
  T.boot = (cena, dur) => {
    cantos();
    const seek = (t) => {
      if (fotoBg) T.zoom(fotoBg.img, t, dur, fotoBg.z0, fotoBg.z1);
      cena(t);
      rodape(t, dur);
    };
    window.seek = seek;
    window.DUR = dur;
    const imgs = Array.from(document.images).map((i) => (i.complete ? i.decode().catch(() => {}) : new Promise((r) => { i.onload = i.onerror = r; }).then(() => i.decode().catch(() => {}))));
    window.ready = Promise.all([document.fonts.ready, ...imgs]).then(() => { seek(dur); furar(); seek(0); return true; });
    seek(0);
  };

  window.TRT = T;
})();
