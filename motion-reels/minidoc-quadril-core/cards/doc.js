// MINIDOC QUADRIL & CORE — utilitários dos cards estáticos (determinísticos, sem tempo real).
// Na produção, estas funções viram funções puras de t chamadas dentro de window.seek(t).
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const mk = (p, tag, a = {}) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };

  // Grade tática estática (mesma malha da retícula da série: 96 px, cruzes a cada 384 px).
  function grade(alfa = 0.10) {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "grade"); svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.left = "0px"; svg.style.top = "0px";
    const g = mk(svg, "g", { stroke: `rgba(245,245,245,${alfa})`, "stroke-width": 1 });
    for (let x = 72; x <= 1080; x += 96) mk(g, "line", { x1: x, x2: x, y1: 0, y2: 1920 });
    for (let y = 58; y <= 1920; y += 96) mk(g, "line", { x1: 0, x2: 1080, y1: y, y2: y });
    const c = mk(svg, "g", { stroke: `rgba(245,245,245,${alfa + 0.04})`, "stroke-width": 2 });
    for (let x = 72; x <= 1080; x += 384) for (let y = 250; y <= 1920; y += 384) mk(c, "path", { d: `M${x - 10} ${y} H${x + 10} M${x} ${y - 10} V${y + 10}` });
    document.body.insertBefore(svg, document.body.firstChild);
  }

  // Legenda dinâmica: frase inteira, palavra "agora" no índice i; [palavra] = faixa oliva.
  function legenda(el, frase, i) {
    const ws = frase.split(" ");
    el.innerHTML = ws.map((w, k) => {
      const kw = /^\[.*\][.,:;!?]*$/.test(w), txt = w.replace(/[[\]]/g, "");
      const cls = k < i ? "w" : k === i ? "w agora" : "w futura";
      return kw ? `<span class="${cls} kw">${txt}</span>` : `<span class="${cls}">${txt}</span>`;
    }).join(" ");
  }

  // Projeção 3D simples (yaw/pitch + perspectiva) para o wireframe anatômico esquemático.
  function projetor(yaw, pitch, cx, cy, escala, dist = 1400) {
    const cy_ = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return ([x, y, z]) => {
      const x1 = x * cy_ + z * sy, z1 = -x * sy + z * cy_;
      const y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
      const k = dist / (dist + z2);
      return [cx + x1 * k * escala, cy + y2 * k * escala, z2];
    };
  }
  function polyline(g, pts, P, attrs) {
    const d = pts.map((p, i) => { const [x, y] = P(p); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
    return mk(g, "path", Object.assign({ d }, attrs));
  }

  // Wireframe com profundidade: segmento atrás do plano médio fica mais apagado.
  function wire(g, pts, P, attrs, atras = 0.32) {
    const q = pts.map(P);
    for (let i = 1; i < q.length; i++) {
      const z = (q[i - 1][2] + q[i][2]) / 2;
      mk(g, "line", Object.assign({ x1: q[i - 1][0].toFixed(1), y1: q[i - 1][1].toFixed(1), x2: q[i][0].toFixed(1), y2: q[i][1].toFixed(1), "stroke-opacity": z > 0 ? atras : 1 }, attrs));
    }
  }

  window.Doc = { mk, grade, legenda, projetor, polyline, wire };
})();
