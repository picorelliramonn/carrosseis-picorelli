// PROVA DOS GUERREIROS — motor da série. Função pura do tempo: window.seek(t).
// Proibido: setTimeout, rAF no render, Math.random, Date.now, translate3d, will-change.
(function () {
  const E = window.Engine, NS = "http://www.w3.org/2000/svg", B = E.BEAT;
  const f = (x, d = 3) => (Math.abs(x) < 1e-9 ? 0 : x).toFixed(d);
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const mk = (p, tag, a = {}) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
  const W = 1080, H = 1920;
  const cenas = [];

  // ── Retícula tática de fundo (10–12%), com recorte atrás dos textos ─────────
  function reticula() {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.style.left = "0px"; svg.style.top = "0px";
    const defs = mk(svg, "defs"), m = mk(defs, "mask", { id: "furos", maskUnits: "userSpaceOnUse" });
    mk(m, "rect", { x: 0, y: 0, width: W, height: H, fill: "#fff" });
    const furos = mk(m, "g");
    const g = mk(svg, "g", { mask: "url(#furos)" });
    const grade = mk(g, "g", { stroke: "rgba(245,245,245,0.10)", "stroke-width": 1 });
    for (let x = 72; x <= W; x += 96) mk(grade, "line", { x1: x, x2: x, y1: 0, y2: H });
    for (let y = 58; y <= H; y += 96) mk(grade, "line", { x1: 0, x2: W, y1: y, y2: y });
    const cruzes = mk(g, "g", { stroke: "rgba(245,245,245,0.12)", "stroke-width": 2 });
    const marcas = [];
    for (let x = 72; x <= W; x += 384) for (let y = 250; y <= H; y += 384) {
      const c = mk(cruzes, "path", { d: `M${x - 10} ${y} H${x + 10} M${x} ${y - 10} V${y + 10}` });
      marcas.push(c);
    }
    // Linha de varredura: desce 1 casa da grade por compasso.
    const scan = mk(g, "line", { x1: 0, x2: W, stroke: "rgba(115,135,77,0.12)", "stroke-width": 2 });
    document.body.insertBefore(svg, document.body.firstChild);
    return { furos, marcas, scan };
  }

  // ── Registro de cenas ─────────────────────────────────────────────────────
  // Serie.cena("#c1", 0, 4, (lt, el, t) => { … })  — lt: tempo local da cena.
  // Fundo em vídeo: <section class="cena" data-fundo="c1"> usa os quadros tratados em .frames-video/c1/
  // (gerados pelo render.py a partir do episodio.json), com película escura por cima.
  function cena(sel, t0, t1, fn) {
    const el = $(sel), c = { el, t0, t1, fn, fundo: null };
    if (el.dataset.fundo || el.dataset.foto) {
      const d = document.createElement("div");
      d.className = "fundo";
      d.innerHTML = '<img alt=""><i class="veil"></i>' + (el.hasAttribute("data-veil-topo") ? '<i class="veil-topo"></i>' : "");
      // Película: data-veil na cena (fixo) > ajuste automático do render.py (window.VEIL, 0,72–0,82 pelo brilho) > 0,72 do CSS.
      const auto = (window.VEIL || {})[el.id];
      const alfa = el.dataset.veil ? Number(el.dataset.veil) : auto;
      if (alfa) d.querySelector(".veil").style.background = `rgba(11, 11, 12, ${alfa})`;
      el.insertBefore(d, el.firstChild);
      if (el.dataset.foto) {   // foto tratada (.frames-video/<cena>.jpg) com zoom contínuo 1,00 → data-zoom
        c.foto = { img: d.querySelector("img"), src: `.frames-video/${el.dataset.foto}.jpg`, zoom: Number(el.dataset.zoom || 1.07), zoom0: Number(el.dataset.zoom0 || 1.0) };
        if (el.dataset.origem) c.foto.img.style.transformOrigin = el.dataset.origem;   // ex.: "60% 20%" (zoom apontando para o topo)
      } else {
        c.fundo = { img: d.querySelector("img"), dir: `.frames-video/${el.dataset.fundo}/` };
      }
    }
    cenas.push(c);
  }

  // Assinatura das duas marcas (rodapé padrão da série).
  const ASSINATURA = "RTX SPORTS | PICORELLI ASSESSORIA ESPORTIVA";
  function rodape() {
    if ($(".rodape")) return;
    const r = document.createElement("div");
    r.className = "rodape";
    r.innerHTML = `<div class="rule"><i></i></div><div class="label">${ASSINATURA}</div>`;
    document.body.appendChild(r);
  }

  // Entrada elástica e corte seco na saída.
  function entrada(el, lt) {
    const u = E.outBack(E.prog(lt, 0, 0.4), 1.5);
    el.style.transform = `translate(0px, ${f(48 * (1 - u))}px)`;
    el.style.opacity = f(E.clamp(lt / 0.12), 4);
  }

  // Linhas do título pisam nas batidas a partir de t0 local; a faixa trava na batida da sua linha.
  function titulo(el, lt, t0 = 0) {
    $$(".titulo .line", el).forEach((n, i) => {
      const tb = t0 + i * B, k = E.kick(lt, tb, 0.8, -22, 0.035);
      n.style.transform = `translate(0px, ${f(k.y)}px) scale(${f(k.sx, 5)}, ${f(k.sy, 5)})`;
      n.style.opacity = f(E.clamp((lt - tb + 0.06) / 0.1), 4);
      const hl = $(".hl", n);
      if (hl) faixa(hl, lt, tb + B);
    });
  }
  function faixa(hl, lt, t0) {
    const grow = E.outBack(E.prog(lt, t0 - 0.25, 0.25), 1.4);
    const bv = E.springVel(lt, t0, 0.9), bs = E.spring(lt, t0, 0.9, 1);
    $(".band", hl).style.transform = `scale(${f(grow * (1 + 0.05 * bs), 5)}, ${f(1 - 0.06 * Math.abs(bv), 5)})`;
    const hp = E.bump(lt, t0, 0.4) * 0.25;
    $$(".haste", hl).forEach((h) => (h.style.transform = `scaleY(${f(Math.min(grow, 1) * (1 + hp), 5)})`));
  }
  // Itens entrando em cascata (um por batida a partir de t0).
  function cascata(nodes, lt, t0, passo = B) {
    nodes.forEach((n, i) => {
      const tb = t0 + i * passo, u = E.outBack(E.prog(lt, tb, 0.4), 1.7);
      n.style.transform = `translate(${f(-40 * (1 - u))}px, 0px)`;
      n.style.opacity = f(E.clamp((lt - tb) / 0.12), 4);
    });
  }
  function surge(n, lt, t0, dy = 24) {
    const u = E.outBack(E.prog(lt, t0, 0.4), 1.6);
    n.style.transform = `translate(0px, ${f(dy * (1 - u))}px)`;
    n.style.opacity = f(E.clamp((lt - t0) / 0.12), 4);
  }

  // ── Seek global ───────────────────────────────────────────────────────────
  let ret = null;
  function seek(t) {
    const carregando = [];
    cenas.forEach((c, i) => {
      const ativa = t >= c.t0 && (t < c.t1 || (i === cenas.length - 1 && t <= c.t1 + 1e-6));
      c.el.style.display = ativa ? "" : "none";
      if (!ativa) return;
      const lt = t - c.t0;
      if (c.fundo) {        // quadro do vídeo no mesmo tempo da cena (30 fps), sem animar o contêiner do fundo
        const n = Math.min(Math.floor(lt * 30 + 1e-6) + 1, Math.round((c.t1 - c.t0) * 30));
        const src = `${c.fundo.dir}${String(n).padStart(4, "0")}.jpg`;
        if (!c.fundo.img.src.endsWith(src)) { c.fundo.img.src = src; carregando.push(c.fundo.img.decode().catch(() => {})); }
      }
      if (c.foto) {
        if (!c.foto.img.src.endsWith(c.foto.src)) { c.foto.img.src = c.foto.src; carregando.push(c.foto.img.decode().catch(() => {})); }
        const u = E.clamp(lt / (c.t1 - c.t0));
        c.foto.img.style.transform = `scale(${f(c.foto.zoom0 + (c.foto.zoom - c.foto.zoom0) * u, 5)})`;   // câmera contínua: data-zoom0 → data-zoom
      }
      entrada(c.el, lt); c.fn(lt, c.el, t);
      if (c.fundo || c.foto) {
        const imgFundo = (c.fundo || c.foto).img; imgFundo.parentNode.style.transform = `translate(0px, ${f(-parseFloat(c.el.style.transform.split(",")[1] || 0))}px)`
          + (c.el._punch && c.el._punch !== 1 ? ` scale(${f(c.el._punch, 5)})` : "");   // zoomPunch no fundo (Efeitos.zoomPunch)
      }
    });
    // Retícula: cruzes pulsam na batida, varredura desce por compasso.
    const beat = (t % B) / B, pulso = Math.exp(-beat * 6);
    ret.marcas.forEach((m, i) => m.setAttribute("stroke-opacity", f(0.55 + 0.45 * pulso * ((i + Math.floor(t / B)) % 3 === 0 ? 1 : 0.35), 3)));
    const y = 250 + ((Math.floor(t / (4 * B)) % 13) * 96) + 96 * E.ease.inOutCubic((t % (4 * B)) / (4 * B));
    ret.scan.setAttribute("y1", f(y)); ret.scan.setAttribute("y2", f(y));
    // Rodapé: some nas cenas marcadas com data-sem-rodape; traço claro percorre a linha a cada 4 compassos.
    const semRodape = cenas.some((c) => c.el.style.display !== "none" && c.el.hasAttribute("data-sem-rodape"));
    if ($(".rodape")) $(".rodape").style.display = semRodape ? "none" : "";
    const r = $(".rodape .rule i");
    if (r) { const u = (t % 8) / 8; r.style.transform = `translate(${f(348 * E.ease.inOutCubic(u))}px, 0px)`; r.style.opacity = f(E.bump(t % 8, 0, 8), 4); }
    // Furos da máscara: nada da retícula passa atrás de textos/gráficos da cena ativa.
    while (ret.furos.firstChild) ret.furos.removeChild(ret.furos.firstChild);
    $$(".cena:not([style*='display: none']) .txt, .cena:not([style*='display: none']) svg, .rodape").forEach((el) => {
      const b = el.getBoundingClientRect(); if (!b.width) return;
      mk(ret.furos, "rect", { x: f(b.left - 22), y: f(b.top - 22), width: f(b.width + 44), height: f(b.height + 44), rx: 8, fill: "#000" });
    });
    return Promise.all(carregando);     // a captura espera o quadro do vídeo carregar
  }

  function boot() {
    rodape();
    ret = reticula();
    window.seek = seek;
    window.ready = document.fonts.ready.then(() => seek(0)).then(() => true);
    seek(0);
  }

  window.Serie = { E, B, f, $, $$, mk, cena, titulo, faixa, cascata, surge, boot };
})();
