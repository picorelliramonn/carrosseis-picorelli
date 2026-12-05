// Utilitários estáticos (sem aleatoriedade): granulação com semente fixa e filetes cinéticos por tabela.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const g = document.createElementNS(NS, "svg");
  g.setAttribute("class", "grain"); g.setAttribute("viewBox", "0 0 1080 1350");
  g.innerHTML = '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" stitchTiles="stitch"/>' +
    '<feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#n)"/>';
  document.body.appendChild(g);
  ["key", "fall"].forEach((c) => { const d = document.createElement("div"); d.className = c; document.body.insertBefore(d, document.body.firstChild); });
  // window.kin([[x, y, comprimento, opacidade], ...], ânguloGraus)
  window.kin = function (linhas, ang = -14) {
    const k = document.createElement("div"); k.className = "kin";
    linhas.forEach(([x, y, w, o]) => { const i = document.createElement("i");
      Object.assign(i.style, { left: x + "px", top: y + "px", width: w + "px", opacity: o, transform: `rotate(${ang}deg)` }); k.appendChild(i); });
    document.body.insertBefore(k, document.querySelector(".stage") || null);
  };
})();
// box(rig, {x, y, w, h, d, cls, z}) → volume com frente, topo (luz) e lateral esquerda (sombra).
window.box = function (rig, o) {
  const b = document.createElement("div"); b.className = "box " + (o.cls || "");
  Object.assign(b.style, { left: o.x + "px", top: o.y + "px", width: o.w + "px", height: o.h + "px",
    transform: `translateZ(${o.z || 0}px)` + (o.t ? " " + o.t : "") });
  b.innerHTML = `<i class="sd" style="width:${o.d}px"></i><i class="tp" style="height:${o.d}px"></i><i class="fr"></i>` + (o.html || "");
  rig.appendChild(b); return b;
};
