// Estabilidade do Joelho — híbrido: vídeo real (mudo, cores naturais) + overlays biomecânicos em código + 3D (Beat 2).
// window.seek(t) é função pura do tempo e devolve uma Promise (quadro do vídeo decodificado e desenhado).
// A captura abre uma página nova por quadro: nada depende do histórico. Sem rAF/setTimeout/Math.random/Date.now.
(function () {
  const E = window.Engine, FX = window.Efeitos, C = window.CUES;
  const $ = (id) => document.getElementById(id);
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const pr = (t, a, d) => E.prog(t, a, d);
  const oc = E.ease.outCubic, io = E.ease.inOutCubic;
  const r1 = (x) => Math.round(x * 10) / 10;
  const marca = (s) => s.replace(/\[([^\]]+)\]/g, '<span class="tarja">$1</span>');
  const surge = (lt, t0, d = 0.3) => { const k = oc(pr(lt, t0, d)); return `opacity:${k.toFixed(3)};transform:scale(${(0.95 + 0.05 * k).toFixed(4)});transform-origin:left center;`; };
  const OL = "#76823F", AL = "#C83E3B", TX = "#E8E9DF";

  // ── fundo: quadro do clipe real (cover) ou cartão "clipe pendente" ───────────────────────────
  const ctx = $("fundo").getContext("2d");
  const carregar = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const pct = (s, i) => (s ? parseFloat(s.split(" ")[i]) / 100 : 0.5);
  function pendente(p) {
    ctx.fillStyle = "#151912"; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = "rgba(118,130,63,0.55)"; ctx.lineWidth = 2; ctx.setLineDash([14, 12]);
    ctx.strokeRect(74, 252, 884, 1286); ctx.setLineDash([]);
    ctx.fillStyle = "rgba(232,233,223,0.32)"; ctx.font = "600 26px Inter"; ctx.textAlign = "center";
    ctx.fillText(`${p.fonte.toUpperCase()} · VÍDEO REAL PENDENTE`, 516, 900);
  }
  async function fundo(t, p) {
    ctx.fillStyle = "#0B0D0A"; ctx.fillRect(0, 0, 1080, 1920);
    if (p.tipo !== "video") return;
    const n = Math.round((p.t1 - p.t0) * 30);
    const i = Math.min(n, Math.max(1, Math.floor((t - p.t0) * 30 + 1e-6) + 1));
    const im = await carregar(`.quadros/${p.id}/${String(i).padStart(4, "0")}.jpg`);
    if (!im) return pendente(p);
    const u = E.ease.inOutSine(pr(t, p.t0, p.t1 - p.t0));
    let z = (p.zoom[0] + (p.zoom[1] - p.zoom[0]) * u) * (p.ex ? FX.zoomPunch(t, p.t0, 0.18, 1.04) : 1);
    const s = Math.max(1080 / im.width, 1920 / im.height) * z;
    const w = im.width * s, h = im.height * s;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(im, (1080 - w) * pct(p.origem, 0), (1920 - h) * pct(p.origem, 1), w, h);
  }

  // ── primitivas do HUD ───────────────────────────────────────────────────────────────────────
  const linha = (a, b, cor, w = 3, extra = "") => `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${cor}" stroke-width="${w}" ${extra}/>`;
  function seta(a, b, cor, w = 6, k = 1) {               // seta desenhada de a até a+(b-a)*k
    if (k <= 0) return "";
    const e = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const ang = Math.atan2(e[1] - a[1], e[0] - a[0]), L = 26;
    const p1 = [e[0] - L * Math.cos(ang - 0.42), e[1] - L * Math.sin(ang - 0.42)], p2 = [e[0] - L * Math.cos(ang + 0.42), e[1] - L * Math.sin(ang + 0.42)];
    return linha(a, [e[0] - 12 * Math.cos(ang), e[1] - 12 * Math.sin(ang)], cor, w, 'stroke-linecap="round"') +
      `<polygon points="${r1(e[0])},${r1(e[1])} ${r1(p1[0])},${r1(p1[1])} ${r1(p2[0])},${r1(p2[1])}" fill="${cor}"/>`;
  }
  function reticula([x, y], r, cor = OL, k = 1) {
    if (k <= 0) return "";
    const rr = r * (1.6 - 0.6 * k);
    return `<g stroke="${cor}" fill="none" stroke-width="3" opacity="${k.toFixed(3)}"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(rr)}"/>
      ${linha([x - rr - 16, y], [x - rr + 8, y], cor, 3)}${linha([x + rr - 8, y], [x + rr + 16, y], cor, 3)}
      ${linha([x, y - rr - 16], [x, y - rr + 8], cor, 3)}${linha([x, y + rr - 8], [x, y + rr + 16], cor, 3)}</g>
      <circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="${cor}" opacity="${k.toFixed(3)}"/>`;
  }
  const rot = (txt, x, y, k, cls = "") => (k > 0 ? `<div class="rot ${cls}" style="${cls.includes("d") ? `right:${1080 - x}px` : `left:${x}px`};top:${r1(y)}px;opacity:${k.toFixed(3)}">${txt}</div>` : "");
  const chk = (txt, sub, k, marcado) => `<div class="chk" style="${surge(k.lt, k.t0)}"><i>${marcado ? '<svg width="44" height="44" viewBox="0 0 44 44"><polyline points="10,23 18,31 34,13" fill="none" stroke="#E8E9DF" stroke-width="5" stroke-linecap="square"/></svg>' : ""}</i><span>${txt}${sub ? `<small>${sub}</small>` : ""}</span></div>`;

  // ── beats ───────────────────────────────────────────────────────────────────────────────────
  // B1 — hook sobre o clipe-01: alinhamento neutro (oliva) × colapso medial (vermelho).
  function hook(lt) {
    const A = C.ancoras.hook, q = A.quadril, t = A.tornozelo;
    const k = io(pr(lt, A.colapso, 0.7));
    const neutro = [q[0] + (t[0] - q[0]) * ((A.joelho[1] - q[1]) / (t[1] - q[1])), A.joelho[1]];
    const j = [neutro[0] + (A.joelho[0] - neutro[0]) * k, A.joelho[1]];
    const kn = oc(pr(lt, 0.3, 0.5)), kv = oc(pr(lt, A.colapso, 0.5));
    let svg = `<g opacity="${kn.toFixed(3)}">${linha([q[0], q[1] - 90], [t[0], t[1] + 60], OL, 4, 'stroke-dasharray="14 10"')}</g>`;
    if (kv > 0) {
      svg += `<g opacity="${kv.toFixed(3)}"><polyline points="${r1(q[0])},${r1(q[1])} ${r1(j[0])},${r1(j[1])} ${r1(t[0])},${r1(t[1])}" fill="none" stroke="${AL}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="${r1(j[0])}" cy="${r1(j[1])}" r="13" fill="#0B0D0A" stroke="${AL}" stroke-width="5"/></g>`;
      svg += seta([neutro[0] + 70, j[1] - 70], [j[0] + 26, j[1] - 10], AL, 6, kv);
    }
    svg += reticula(q, 16, OL, kn) + reticula(t, 16, OL, kn);
    const html = `<div class="bloco" style="top:318px"><div class="scrim"><div class="tit">Seu joelho entra<br>para dentro no<br>agachamento ou<br>no salto?</div>
        <div class="sub" style="${surge(lt, 3.6)}">O problema não é só o joelho.</div></div></div>
      ${rot("ALINHAMENTO NEUTRO", q[0] + 40, q[1] - 120, kn)}
      ${rot("VALGO DINÂMICO", j[0] - 40, j[1] + 52, kv, "d al")}`;
    return { svg, html };
  }

  // B2 — diagnóstico em 3D (vista explodida) + título.
  function diag(lt) {
    const o = window.Joelho3D.render(lt, C.ev2);
    const html = `<div class="bloco" style="top:318px"><div class="tag">Diagnóstico · vista explodida</div>
      <div class="tit" style="margin-top:12px">${marca(lt < C.ev2.ligamento ? "Valgo dinâmico =<br>falha de [estabilização]" : "Ligamento segura.<br>[Músculo] controla.")}</div></div>`;
    return { svg: o.svg, html: o.html + html };
  }

  // B3 — avaliação sobre o clipe-02: retícula quadril–joelho–tornozelo, nível pélvico e tronco, checklist.
  function aval(lt) {
    const A = C.ancoras.aval;
    const k1 = oc(pr(lt, 0.5, 0.5)), k2 = oc(pr(lt, 1.0, 0.5)), k3 = oc(pr(lt, 4.6, 0.5));
    const mq = [(A.quadrilE[0] + A.quadrilD[0]) / 2, (A.quadrilE[1] + A.quadrilD[1]) / 2], mo = [(A.ombroE[0] + A.ombroD[0]) / 2, (A.ombroE[1] + A.ombroD[1]) / 2];
    let svg = "";
    if (k1 > 0) svg += `<g opacity="${k1.toFixed(3)}">${linha([A.quadril[0], A.quadril[1]], [A.quadril[0], A.tornozelo[1] + 40], TX, 2, 'stroke-dasharray="10 9" opacity="0.7"')}
      <polyline points="${A.quadril.join(",")} ${A.joelho.join(",")} ${A.tornozelo.join(",")}" fill="none" stroke="${OL}" stroke-width="5"/></g>`;
    svg += reticula(A.quadril, 22, OL, k1) + reticula(A.joelho, 26, OL, k1) + reticula(A.tornozelo, 20, OL, k1);
    if (k2 > 0) {
      const ext = 90;
      svg += `<g opacity="${k2.toFixed(3)}">${linha([A.quadrilE[0] - ext, A.quadrilE[1]], [A.quadrilD[0] + ext, A.quadrilD[1]], OL, 4)}
        ${linha([A.quadrilE[0] - ext, A.quadrilE[1] - 14], [A.quadrilE[0] - ext, A.quadrilE[1] + 14], OL, 4)}${linha([A.quadrilD[0] + ext, A.quadrilD[1] - 14], [A.quadrilD[0] + ext, A.quadrilD[1] + 14], OL, 4)}
        ${linha([A.ombroE[0] - ext, A.ombroE[1]], [A.ombroD[0] + ext, A.ombroD[1]], OL, 4)}
        ${linha(mq, [mo[0], mo[1] - 60], OL, 3, 'stroke-dasharray="6 8"')}</g>`;
    }
    const html = `<div class="bloco" style="top:318px"><div class="scrim"><div class="tag">Como avaliar</div>
        <div class="tit g" style="margin-top:8px">${marca("Avalie antes<br>de [prescrever]")}</div></div></div>
      ${rot("NÍVEL DO TRONCO", 956, mo[1] - 26, k2, "d")}${rot("NÍVEL PÉLVICO", 956, mq[1] - 80, k2, "d")}
      ${rot("QUADRIL", 956, A.quadril[1] - 26, k1, "d")}
      ${rot("JOELHO", 956, A.joelho[1] - 26, k1, "d")}${rot("TORNOZELO", 956, A.tornozelo[1] - 26, k1, "d")}
      <div class="bloco" style="top:590px;width:520px">
        ${chk("Single leg step down", "triagem confiável do controle do joelho", { lt, t0: 0.8 }, lt >= 2.2)}
        ${chk("Absorção de impacto", "controle de tronco e quadril na descida", { lt, t0: 4.6 }, lt >= 5.6)}</div>`;
    return { svg, html };
  }

  // B4 — top 3 com selos táticos e setas de ativação posterior (relação I:Q).
  const EX = {
    1: ["Slide leg", "Alta ativação de posterior"],
    2: ["Fit ball flexion", "Flexão de joelho na bola"],
    3: ["TRX elevação pélvica", "Glúteos + isquiotibiais"],
  };
  function exercicio(lt, p) {
    const [nome, sub] = EX[p.ex], [a, b] = C.ancoras["ex" + p.ex];
    const k = oc(pr(lt, 0.25, 0.6));
    const svg = seta(a, b, OL, 8, k) + seta([a[0], a[1] + 60], [b[0], b[1] + 60], OL, 5, oc(pr(lt, 0.4, 0.6)));
    const html = `<div class="bloco" style="top:318px"><div class="scrim" style="padding:22px"><div class="selo" style="${surge(lt, 0)}">
        <span class="n">${p.ex}<sup>º</sup></span><span class="nome">${nome}<small>${sub}</small></span></div></div></div>
      ${rot("RELAÇÃO I:Q · CADEIA POSTERIOR", Math.min(a[0], 560), Math.max(a[1], b[1]) + 90, k)}`;
    return { svg, html };
  }
  function bonus(lt) {
    const html = `<div class="bloco" style="top:700px"><div class="bonus" style="${surge(lt, 0.05)}">
      <span class="tit" style="font-size:52px"><span class="tarja">DICA BÔNUS</span></span>
      <div class="txt">Troque single leg squat puro por <b style="font-weight:600;border-bottom:4px solid #76823F">single leg deadlift + transverse hop</b>.</div></div></div>`;
    return { svg: "", html };
  }

  // B5 — ficha tática + CTA + assinatura.
  function ficha(lt) {
    const lin = (n, txt, t0) => `<div class="lin" style="${surge(lt, t0)}"><span class="n">${n}</span><span>${txt}</span></div>`;
    const html = `<div class="bloco" style="top:330px"><div class="tag">Regra de ouro</div>
      <div class="ficha" style="margin-top:22px"><div class="cab">3 ajustes imediatos<br>no treino</div>
        ${lin(1, "Foco externo com cone/bastão", 0.4)}${lin(2, "Equilíbrio visual e controle excêntrico", 1.3)}
        ${lin(3, "Equilibrar posterior e quadríceps antes de subir carga", 2.2)}</div>
      <div class="cta" style="margin-top:44px;${surge(lt, 4.2)}"><b>Salve</b> para aplicar no próximo treino →</div></div>`;
    return { svg: "", html };
  }

  const planoEm = (t) => C.planos.find((p) => t >= p.t0 - 1e-6 && t < p.t1 - 1e-6) || C.planos[C.planos.length - 1];
  async function seek(t) {
    const p = planoEm(t), lt = t - p.t0;
    await fundo(t, p);
    $("gl").style.display = p.tipo === "3d" ? "block" : "none";
    $("fundo").style.display = p.tipo === "3d" ? "none" : "block";
    $("escuro").style.opacity = String(p.escuro || 0);
    const o = p.id === "hook" ? hook(lt) : p.id === "diag" ? diag(lt) : p.id === "aval" ? aval(lt)
      : p.ex ? exercicio(lt, p) : p.id === "bonus" ? bonus(lt) : ficha(lt);
    $("hud").innerHTML = o.svg;
    $("texto").innerHTML = o.html;
    const lg = C.legendas.find((l) => t >= l.t0 && t < l.t1);
    $("pilula").firstElementChild.textContent = lg ? lg.texto : "";
    $("rodape").style.display = p.id === "ficha" ? "block" : "none";
    $("turb").setAttribute("seed", String(1 + (Math.floor(t * 30) % 97)));
  }
  window.seek = seek;
  window.ready = document.fonts.ready.then(() => true);
})();
