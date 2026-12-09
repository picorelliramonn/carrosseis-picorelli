// Figuras vetoriais (marcadores de captura de movimento): ossos em traço fino #E8E9DF, articulações com marcador #76823F.
// Tudo é string SVG gerada a partir do tempo local — função pura, sem estado.
window.Fig = (function () {
  const E = window.Engine;
  const C = { txt: "#E8E9DF", ol: "#76823F", tj: "#202D11", al: "#C83E3B", bg: "#0B0D0A", sec: "#9EA393" };
  const n = (v) => (Math.abs(v) < 1e-9 ? 0 : v).toFixed(1);
  const lerp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

  // Interpola poses-chave [[t, {junta: [x, y]}], ...] com inOutCubic entre chaves.
  function pose(chaves, lt) {
    if (lt <= chaves[0][0]) return chaves[0][1];
    for (let i = 1; i < chaves.length; i++) {
      if (lt <= chaves[i][0]) {
        const u = E.ease.inOutCubic(E.prog(lt, chaves[i - 1][0], chaves[i][0] - chaves[i - 1][0]));
        const a = chaves[i - 1][1], b = chaves[i][1], o = {};
        for (const k in a) o[k] = lerp(a[k], b[k] || a[k], u);
        return o;
      }
    }
    return chaves[chaves.length - 1][1];
  }

  const seg = (a, b, cor = C.txt, w = 6, op = 1, dash = "") =>
    `<line x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  const marc = (p, cor = C.ol, r = 10) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="${C.bg}" stroke="${cor}" stroke-width="4"/>`;
  const cab = (p, r = 26) => `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${r}" fill="none" stroke="${C.txt}" stroke-width="5"/>`;
  const poli = (pts, cor = C.txt, w = 5, fill = "none", op = 1) =>
    `<polyline points="${pts.map((p) => n(p[0]) + "," + n(p[1])).join(" ")}" fill="${fill}" stroke="${cor}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

  // Traço que se desenha (fração u do comprimento) — equivalente ao drawPath, calculado em string.
  function linhaParcial(pts, u, cor = C.ol, w = 5, op = 1) {
    if (u <= 0) return "";
    let L = 0; const ds = [];
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); ds.push(d); L += d; }
    let alvo = L * Math.min(1, u); const out = [pts[0]];
    for (let i = 1; i < pts.length && alvo > 0; i++) {
      if (ds[i - 1] <= alvo) { out.push(pts[i]); alvo -= ds[i - 1]; }
      else { out.push(lerp(pts[i - 1], pts[i], alvo / ds[i - 1])); alvo = 0; }
    }
    return poli(out, cor, w, "none", op);
  }

  // Seta (corpo + ponta) de a para b.
  function seta(a, b, cor = C.ol, w = 7, ponta = 26) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const p1 = [b[0] - ponta * Math.cos(ang - 0.45), b[1] - ponta * Math.sin(ang - 0.45)];
    const p2 = [b[0] - ponta * Math.cos(ang + 0.45), b[1] - ponta * Math.sin(ang + 0.45)];
    const base = [b[0] - ponta * 0.8 * Math.cos(ang), b[1] - ponta * 0.8 * Math.sin(ang)];
    return seg(a, base, cor, w) + `<polygon points="${n(b[0])},${n(b[1])} ${n(p1[0])},${n(p1[1])} ${n(p2[0])},${n(p2[1])}" fill="${cor}"/>`;
  }

  // Arco de ângulo na articulação j entre os segmentos j→a e j→b.
  function arco(j, a, b, r = 46, cor = C.ol, w = 4) {
    const a1 = Math.atan2(a[1] - j[1], a[0] - j[0]), a2 = Math.atan2(b[1] - j[1], b[0] - j[0]);
    let d = a2 - a1; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const p1 = [j[0] + r * Math.cos(a1), j[1] + r * Math.sin(a1)], p2 = [j[0] + r * Math.cos(a1 + d), j[1] + r * Math.sin(a1 + d)];
    return `<path d="M${n(p1[0])} ${n(p1[1])} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${n(p2[0])} ${n(p2[1])}" fill="none" stroke="${cor}" stroke-width="${w}"/>`;
  }

  // Vista lateral: cabeça, ombro, quadril, joelho, tornozelo, ponta do pé (+ perna de trás opcional, mais apagada).
  function lateral(P, o = {}) {
    let s = "";
    if (P.joelho2) s += seg(P.quadril, P.joelho2, C.txt, 5, 0.35) + seg(P.joelho2, P.tornozelo2, C.txt, 5, 0.35) + seg(P.tornozelo2, P.pe2, C.txt, 5, 0.35);
    s += seg(P.ombro, P.quadril) + seg(P.quadril, P.joelho) + seg(P.joelho, P.tornozelo) + seg(P.tornozelo, P.pe);
    if (P.mao) s += seg(P.ombro, P.mao, C.txt, 5, 0.8);
    s += cab(P.cabeca);
    const corJ = o.corJoelho || C.ol;
    s += marc(P.ombro) + marc(P.quadril) + marc(P.joelho, corJ, 12) + marc(P.tornozelo);
    return s;
  }

  // Vista frontal: quadris E/D, joelhos, tornozelos, pés, ombros, cabeça.
  function frontal(P, o = {}) {
    const meioQ = lerp(P.qE, P.qD, 0.5), meioO = lerp(P.oE, P.oD, 0.5);
    let s = seg(P.qE, P.qD, C.txt, 6) + seg(meioQ, meioO, C.txt, 6) + seg(P.oE, P.oD, C.txt, 6);
    for (const L of ["E", "D"]) s += seg(P["q" + L], P["j" + L]) + seg(P["j" + L], P["t" + L]) + seg(P["t" + L], P["p" + L], C.txt, 6);
    s += cab(P.cabeca);
    const cj = o.corJoelho || C.ol;
    s += marc(P.qE) + marc(P.qD) + marc(P.jE, cj, 12) + marc(P.jD, cj, 12) + marc(P.tE) + marc(P.tD);
    return s;
  }

  return { C, n, lerp, pose, seg, marc, cab, poli, linhaParcial, seta, arco, lateral, frontal };
})();
