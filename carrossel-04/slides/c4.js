// Granulação estática (semente fixa) + rodapé padrão.
(function () {
  const g = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  g.setAttribute("class", "grain"); g.setAttribute("viewBox", "0 0 1080 1350");
  g.innerHTML = '<filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="1080" height="1350" filter="url(#n)"/>';
  document.body.appendChild(g);
  const s = document.createElement("div"); s.className = "sig";
  s.innerHTML = '<div class="rule"></div><div class="l">PICORELLI ASSESSORIA ESPORTIVA</div>';
  document.body.appendChild(s);
})();
