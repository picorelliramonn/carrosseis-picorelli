/* Atlas de Trilhas — consome data/trilhas.json (gerado por build_map.py) e pontos.json. */
(() => {
  "use strict";

  // ------------------------------------------------------------ paletas
  // Terreno: 4 matizes categóricos (passos escuros validados) + textura como 2ª codificação,
  // porque 4 cores nunca se separam bem para daltônicos em todos os pares.
  const TERRENO = {
    areia:    { nome: "Areia",          cor: "#d28e05", textura: "pontos" },
    mata:     { nome: "Mata",           cor: "#0aac23", textura: "liso" },
    rocha:    { nome: "Falésia/Rocha",  cor: "#e76624", textura: "hachura45" },
    estradao: { nome: "Estradão",       cor: "#338ced", textura: "hachura135" },
  };
  const ORDEM_TERRENO = ["areia", "mata", "rocha", "estradao"]; // mesma ordem do build_map.py

  // Magnitude (D+, distância): rampa sequencial de um só matiz (oliva), do discreto ao brilhante.
  const SEQ_OLIVA = ["#6B7F45", "#93A85E", "#BDD07E", "#E6F2B0"];
  // Dificuldade: rampa sequencial quente (ordinal) + rótulo e pips sempre ao lado.
  const SEQ_DIF = ["#F3D9A4", "#F0AE5E", "#E2762F", "#C8442A"];

  const LENTES = {
    dplus: {
      titulo: "Lente · Ganho de elevação (D+)", curto: "D+",
      valor: (t) => t.stats.dmais_m, fmt: (t) => `${fmtN(t.stats.dmais_m, 0)} m`,
      cortes: [0, 150, 400, 800], rotulos: ["< 150 m", "150 – 400 m", "400 – 800 m", "≥ 800 m"], cores: SEQ_OLIVA,
    },
    dificuldade: {
      titulo: "Lente · Dificuldade técnica", curto: "Nível",
      valor: (t) => t.dificuldade.nivel, fmt: (t) => t.dificuldade.rotulo,
      cortes: [0, 1, 2, 3], rotulos: ["Fácil", "Moderado", "Técnico", "Extremo"], cores: SEQ_DIF,
    },
    distancia: {
      titulo: "Lente · Distância total", curto: "Km",
      valor: (t) => t.stats.distancia_km, fmt: (t) => `${fmtN(t.stats.distancia_km, 1)} km`,
      cortes: [0, 5, 10, 20], rotulos: ["< 5 km", "5 – 10 km", "10 – 20 km", "≥ 20 km"], cores: SEQ_OLIVA,
    },
  };

  const POI_TIPOS = {
    mirante:   { cat: "maravilha", nome: "Mirante" },
    praia:     { cat: "maravilha", nome: "Praia" },
    cachoeira: { cat: "maravilha", nome: "Cachoeira" },
    marco:     { cat: "maravilha", nome: "Marco" },
    agua:      { cat: "apoio", nome: "Água" },
    resgate:   { cat: "apoio", nome: "Resgate" },
    sombra:    { cat: "apoio", nome: "Sombra" },
    abrigo:    { cat: "apoio", nome: "Abrigo" },
  };

  // ------------------------------------------------------------ util
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtN = (v, d = 1) => (v == null ? "—" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const fmtMin = (m) => {
    if (m == null) return "—";
    const h = Math.floor(m / 60), mm = Math.round(m % 60);
    return h ? `${h}h${String(mm).padStart(2, "0")}` : `${mm} min`;
  };
  const faixa = (lente, t) => {
    const v = lente.valor(t);
    let i = 0;
    lente.cortes.forEach((c, k) => { if (v >= c) i = k; });
    return i;
  };
  const corLente = (lente, t) => lente.cores[faixa(lente, t)];

  function texturaSVG(id, cor, tipo) {
    const fundo = `<rect width="8" height="8" fill="${cor}" fill-opacity=".22"/>`;
    const marca = {
      liso: "",
      pontos: `<circle cx="2" cy="2" r="1.1" fill="${cor}" fill-opacity=".9"/><circle cx="6" cy="6" r="1.1" fill="${cor}" fill-opacity=".9"/>`,
      hachura45: `<path d="M-2 2l4-4M0 8l8-8M6 10l4-4" stroke="${cor}" stroke-width="1.3" stroke-opacity=".9"/>`,
      hachura135: `<path d="M-2 6l4 4M0 0l8 8M6 -2l4 4" stroke="${cor}" stroke-width="1.3" stroke-opacity=".9"/>`,
    }[tipo];
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="8" height="8">${fundo}${marca}</pattern>`;
  }
  const amostraTerreno = (k) =>
    `<svg viewBox="0 0 16 14" aria-hidden="true"><defs>${texturaSVG("sw-" + k, TERRENO[k].cor, TERRENO[k].textura)}</defs>` +
    `<path d="M4 1h8l4 6-4 6H4L0 7z" fill="url(#sw-${k})" stroke="${TERRENO[k].cor}" stroke-width="1"/></svg>`;

  function iconePOI(tipo, tam = 26) {
    const apoio = POI_TIPOS[tipo]?.cat === "apoio";
    const glifo = {
      mirante: `<path d="M8 17l5-7 3 4 2-3 3 6" fill="none" stroke="#F5F5F5" stroke-width="1.5" stroke-linejoin="round"/><circle cx="18" cy="8" r="1.6" fill="#F5F5F5"/>`,
      praia: `<path d="M7 15c2-2 4 2 6 0s4 2 6 0M7 18.5c2-2 4 2 6 0s4 2 6 0" fill="none" stroke="#F5F5F5" stroke-width="1.4"/>`,
      cachoeira: `<path d="M10 7v12M13 7v12M16 7v12" stroke="#F5F5F5" stroke-width="1.4"/>`,
      marco: `<path d="M13 6v14M13 7h6l-2 3 2 3h-6" fill="none" stroke="#F5F5F5" stroke-width="1.4"/>`,
      agua: `<path d="M13 6c3 4 5 7 5 9a5 5 0 0 1-10 0c0-2 2-5 5-9z" fill="none" stroke="#F5F5F5" stroke-width="1.5"/>`,
      resgate: `<path d="M13 7v12M7 13h12" stroke="#F5F5F5" stroke-width="2.2"/>`,
      sombra: `<path d="M7 13a6 6 0 0 1 12 0zM13 13v7" fill="none" stroke="#F5F5F5" stroke-width="1.4"/>`,
      abrigo: `<path d="M7 18l6-10 6 10zM11 18v-3h4v3" fill="none" stroke="#F5F5F5" stroke-width="1.4"/>`,
    }[tipo] || `<circle cx="13" cy="13" r="3" fill="#F5F5F5"/>`;
    // Maravilha: hexágono oliva (selo de "maravilha"); Apoio: quadrado chanfrado escuro com borda branca.
    const base = apoio
      ? `<path d="M6 2h14l4 4v14l-4 4H6l-4-4V6z" fill="#0B0B0C" stroke="#F5F5F5" stroke-width="1.3"/>`
      : `<path d="M13 1l11 6v12l-11 6L2 19V7z" fill="#4F5E34" stroke="#C9A85C" stroke-width="1.3"/>`;
    return `<svg width="${tam}" height="${tam}" viewBox="0 0 26 26" aria-hidden="true">${base}${glifo}</svg>`;
  }

  // ------------------------------------------------------------ estado
  const estado = { trilhas: [], pontos: [], lente: "dplus", sel: null, camadas: {}, mostrarHex: true, satelite: false };

  // ------------------------------------------------------------ mapa
  const svgRenderer = L.svg({ padding: 0.5 });
  const map = L.map("map", { zoomControl: false, renderer: svgRenderer, preferCanvas: false, attributionControl: true });
  L.control.zoom({ position: "bottomright" }).addTo(map);

  const baseTatico = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 20, subdomains: "abcd",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  });
  const baseSat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19, attribution: "Imagens &copy; Esri, Maxar, Earthstar Geographics",
  });
  baseTatico.addTo(map);
  map.setView([-7.32, -34.8], 13);

  const grupoHex = L.layerGroup().addTo(map);
  const grupoTrilhas = L.layerGroup().addTo(map);
  const grupoPOI = L.layerGroup().addTo(map);
  const cursor = L.circleMarker([0, 0], { radius: 7, color: "#0B0B0C", weight: 2, fillColor: "#F5F5F5", fillOpacity: 1, interactive: false });

  function instalarTexturas() {
    const svg = svgRenderer._container;
    if (!svg || svg.querySelector("#tx-defs")) return;
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defs.id = "tx-defs";
    defs.innerHTML = ORDEM_TERRENO.map((k) => texturaSVG("tx-" + k, TERRENO[k].cor, TERRENO[k].textura)).join("");
    svg.insertBefore(defs, svg.firstChild);
  }

  // ------------------------------------------------------------ carregar
  async function carregar() {
    let dados;
    try {
      dados = await fetch("data/trilhas.json", { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    } catch (e) {
      $("#resumo").textContent = "Não achei data/trilhas.json — rode python3 build_map.py e abra via servidor local.";
      return;
    }
    let pontos = [];
    try {
      const pj = await fetch("pontos.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : { pontos: [] }));
      pontos = pj.pontos || [];
    } catch (e) {
      console.warn("pontos.json inválido:", e);
      $("#resumo").textContent = "Aviso: pontos.json com erro de sintaxe (veja o console).";
    }
    estado.trilhas = dados.trilhas;
    estado.parametros = dados.parametros;
    estado.pontos = resolverPontos(pontos, dados.trilhas);

    const km = dados.trilhas.reduce((s, t) => s + t.stats.distancia_km, 0);
    const dmais = dados.trilhas.reduce((s, t) => s + t.stats.dmais_m, 0);
    $("#resumo").textContent = `${dados.trilhas.length} trilha${dados.trilhas.length === 1 ? "" : "s"} · ${fmtN(km, 1)} km · D+ ${fmtN(dmais, 0)} m`;

    desenharHex();
    desenharTrilhas();
    instalarTexturas();
    pintarHex();
    desenharPOIs();
    montarLegendaTerreno();
    aplicarLente(estado.lente);
    montarAlmanaque(dados);

    if (dados.trilhas.length) {
      const b = L.latLngBounds(dados.trilhas.flatMap((t) => t.bbox));
      map.fitBounds(b, { paddingTopLeft: [300, 90], paddingBottomRight: [40, 40] });
    }
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash && dados.trilhas.some((t) => t.id === hash)) selecionar(hash);
  }

  // pontos.json → posição no mapa + km no perfil
  function resolverPontos(lista, trilhas) {
    const out = [];
    lista.forEach((p) => {
      const alvos = p.trilha === "*" ? trilhas : trilhas.filter((t) => t.id === p.trilha);
      if (!alvos.length) console.warn(`pontos.json: trilha "${p.trilha}" não encontrada (ids: ${trilhas.map((t) => t.id).join(", ")})`);
      alvos.forEach((t) => {
        const pf = t.perfil;
        let idx, lat = p.lat, lon = p.lon;
        if (typeof p.km === "number") {
          idx = indicePorKm(pf, p.km);
          lat = pf.lat[idx]; lon = pf.lon[idx];
        } else if (typeof lat === "number" && typeof lon === "number") {
          idx = indicePorLatLon(pf, lat, lon);
          const dist = map.distance([lat, lon], [pf.lat[idx], pf.lon[idx]]);
          if (dist > 400) idx = null; // longe do traçado: aparece no mapa, mas não no perfil
        } else {
          console.warn("pontos.json: ponto sem km nem lat/lon:", p);
          return;
        }
        const cat = p.categoria || POI_TIPOS[p.tipo]?.cat || "maravilha";
        out.push({ ...p, categoria: cat, trilhaId: t.id, lat, lon, idx, kmPerfil: idx != null ? pf.d[idx] : null });
      });
    });
    return out;
  }
  function indicePorKm(pf, km) {
    let best = 0;
    for (let i = 0; i < pf.d.length; i++) if (Math.abs(pf.d[i] - km) < Math.abs(pf.d[best] - km)) best = i;
    return best;
  }
  function indicePorLatLon(pf, lat, lon) {
    const k = Math.cos((lat * Math.PI) / 180);
    let best = 0, bd = Infinity;
    for (let i = 0; i < pf.lat.length; i++) {
      const d = (pf.lat[i] - lat) ** 2 + ((pf.lon[i] - lon) * k) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  // ------------------------------------------------------------ camadas
  function desenharHex() {
    estado.trilhas.forEach((t) => {
      t.setores.celulas.forEach((c) => {
        const poly = L.polygon(c.poly, { weight: 1, fillOpacity: 1, opacity: 0.55, className: "hex" });
        poly._terreno = c.terreno;
        poly._trilha = t.id;
        poly.bindTooltip(
          `<b>Setor · ${TERRENO[c.terreno].nome}</b><br><small>rampa máx. ${fmtN(c.rampa_max, 0)}% · elev. ${fmtN(c.ele, 0)} m · desde km ${fmtN(c.km_ini, 1)}</small>`,
          { className: "hud-tip", sticky: true }
        );
        poly.on("click", () => selecionar(t.id));
        poly.addTo(grupoHex);
      });
    });
  }
  function pintarHex() {
    grupoHex.eachLayer((p) => {
      const dim = estado.sel && p._trilha !== estado.sel;
      p.setStyle({ color: TERRENO[p._terreno].cor, fillColor: `url(#tx-${p._terreno})`, opacity: dim ? 0.15 : 0.55, fillOpacity: dim ? 0.25 : 1 });
    });
  }

  function desenharTrilhas() {
    estado.trilhas.forEach((t) => {
      const casco = L.polyline(t.linha, { color: "#0B0B0C", weight: 8, opacity: 0.9, interactive: false });
      const linha = L.polyline(t.linha, { weight: 3.5, opacity: 1, lineCap: "round", lineJoin: "round" });
      const toque = L.polyline(t.linha, { weight: 18, opacity: 0, color: "#000" }); // área de clique maior que o traço
      const inicio = L.marker(t.inicio, { icon: L.divIcon({ className: "", html: '<div class="start-marker"></div>', iconSize: [12, 12] }), keyboard: false });
      inicio.bindTooltip(`<b>${esc(t.nome)}</b><br><small>largada</small>`, { className: "hud-tip", direction: "top", offset: [0, -8] });
      [casco, linha, toque, inicio].forEach((l) => l.addTo(grupoTrilhas));
      toque.bindTooltip(() => `<b>${esc(t.nome)}</b><br><small>${LENTES[estado.lente].fmt(t)} · clique para abrir a ficha</small>`, { className: "hud-tip", sticky: true });
      toque.on("click", () => selecionar(t.id));
      inicio.on("click", () => selecionar(t.id));
      toque.on("mousemove", (e) => { if (estado.sel === t.id) moverCursor(indicePorLatLon(t.perfil, e.latlng.lat, e.latlng.lng), true); });
      toque.on("mouseout", () => { if (estado.sel === t.id) esconderCursor(); });
      estado.camadas[t.id] = { casco, linha, toque, inicio };
    });
  }

  function desenharPOIs() {
    grupoPOI.clearLayers();
    estado.pontos.forEach((p) => {
      const m = L.marker([p.lat, p.lon], {
        icon: L.divIcon({ className: "poi-marker", html: iconePOI(p.tipo, 24), iconSize: [24, 24], iconAnchor: [12, 12] }),
        zIndexOffset: 500,
      });
      m.bindTooltip(
        `<b>${esc(p.nome)}</b><br><small>${p.categoria === "apoio" ? "Apoio" : "Maravilha"} · ${esc(POI_TIPOS[p.tipo]?.nome || p.tipo)}${p.kmPerfil != null ? ` · km ${fmtN(p.kmPerfil, 1)}` : ""}</small>`,
        { className: "hud-tip", direction: "top", offset: [0, -12] }
      );
      m.on("click", () => selecionar(p.trilhaId));
      m.addTo(grupoPOI);
    });
  }

  // ------------------------------------------------------------ lentes
  function aplicarLente(id) {
    estado.lente = id;
    const lente = LENTES[id];
    document.querySelectorAll(".lens").forEach((b) => {
      const on = b.dataset.lens === id;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-selected", on);
    });
    estado.trilhas.forEach((t) => {
      const c = estado.camadas[t.id];
      const sel = estado.sel === t.id;
      const dim = estado.sel && !sel;
      c.linha.setStyle({ color: corLente(lente, t), weight: sel ? 5.5 : 3.5, opacity: dim ? 0.35 : 1 });
      c.casco.setStyle({ weight: sel ? 10 : 8, opacity: dim ? 0.4 : 0.9 });
      if (sel) { c.casco.bringToFront(); c.linha.bringToFront(); c.toque.bringToFront(); }
    });
    // legenda
    $("#legend-title").textContent = lente.titulo;
    $("#legend").innerHTML = lente.rotulos.map((rot, i) => {
      const n = estado.trilhas.filter((t) => faixa(lente, t) === i).length;
      const pips = id === "dificuldade" ? `<span class="dif-pips">${pipsHTML(i)}</span>` : "";
      return `<li><span class="sw" style="background:${lente.cores[i]}"></span>${pips}${rot}<span class="n">${n} trilha${n === 1 ? "" : "s"}</span></li>`;
    }).join("");
    montarLista();
    if (estado.sel) preencherFicha(estado.trilhas.find((t) => t.id === estado.sel));
  }
  const pipsHTML = (nivel) => [0, 1, 2, 3].map((k) => `<i style="background:${k <= nivel ? SEQ_DIF[nivel] : ""}"></i>`).join("");

  function montarLista() {
    const lente = LENTES[estado.lente];
    const ordenadas = [...estado.trilhas].sort((a, b) => lente.valor(b) - lente.valor(a) || a.nome.localeCompare(b.nome));
    $("#lista").innerHTML = ordenadas.map((t) => `
      <li class="item ${estado.sel === t.id ? "is-on" : ""}" data-id="${esc(t.id)}" tabindex="0">
        <span class="item-sw" style="background:${corLente(lente, t)}"></span>
        <div>
          <div class="item-name">${esc(t.nome)}${t.ficticia ? '<span class="tag-ficticia">fictícia</span>' : ""}</div>
          <div class="item-meta">${fmtN(t.stats.distancia_km, 1)} km · D+ ${fmtN(t.stats.dmais_m, 0)} m · ${esc(t.dificuldade.rotulo)}</div>
        </div>
        <div class="item-val">${esc(lente.fmt(t))}<small>${lente.curto}</small></div>
      </li>`).join("");
  }

  function montarLegendaTerreno() {
    $("#legend-terrain").innerHTML = ORDEM_TERRENO.map((k) => `<li>${amostraTerreno(k)}${TERRENO[k].nome}</li>`).join("");
  }

  // ------------------------------------------------------------ seleção / ficha
  function selecionar(id) {
    const t = estado.trilhas.find((x) => x.id === id);
    if (!t) return;
    estado.sel = id;
    history.replaceState(null, "", "#" + encodeURIComponent(id));
    aplicarLente(estado.lente);
    pintarHex();
    preencherFicha(t);
    $("#ficha").classList.add("is-open");
    document.body.classList.add("ficha-aberta");
    $("#ficha").setAttribute("aria-hidden", "false");
    const larga = window.innerWidth > 820;
    map.fitBounds(t.bbox, larga
      ? { paddingTopLeft: [300, 100], paddingBottomRight: [440, 40], maxZoom: 17 }
      : { paddingTopLeft: [20, 160], paddingBottomRight: [20, window.innerHeight * 0.64], maxZoom: 17 });
  }
  function fecharFicha() {
    estado.sel = null;
    history.replaceState(null, "", location.pathname + location.search);
    $("#ficha").classList.remove("is-open");
    document.body.classList.remove("ficha-aberta");
    $("#ficha").setAttribute("aria-hidden", "true");
    esconderCursor();
    aplicarLente(estado.lente);
    pintarHex();
  }

  function preencherFicha(t) {
    const s = t.stats;
    $("#f-kicker").textContent = `${t.ficticia ? "Trilha fictícia · " : ""}${s.circular ? "Circuito" : "Travessia"}${t.data ? " · registrada em " + new Date(t.data + "T12:00:00").toLocaleDateString("pt-BR") : ""}`;
    $("#f-nome").textContent = t.nome;
    $("#f-selos").innerHTML =
      `<span class="selo" title="${esc(t.selo.motivo)}">${esc(t.selo.nome)}</span>` +
      `<span class="selo alt"><span class="dif-pips">${pipsHTML(t.dificuldade.nivel)}</span>${esc(t.dificuldade.rotulo)}</span>`;
    const tempoSub = s.tempo_registrado_min != null
      ? `registrado ${fmtMin(s.tempo_registrado_min)}${s.tempo_movimento_min != null ? ` · em mov. ${fmtMin(s.tempo_movimento_min)}` : ""}`
      : "sem horário no GPX";
    $("#f-yields").innerHTML = [
      ["Distância", `${fmtN(s.distancia_km, 2)}<small>km</small>`, s.circular ? "ida e volta ao início" : "ponto a ponto"],
      ["Ganho D+", `${fmtN(s.dmais_m, 0)}<small>m</small>`, `D− ${fmtN(s.dmenos_m, 0)} m · ${fmtN(s.dmais_por_km, 0)} m/km`],
      ["Tempo est.", fmtMin(s.tempo_estimado_min), tempoSub],
      ["Esforço", `${fmtN(s.km_esforco, 1)}<small>km-e</small>`, `rampa p95 ${fmtN(s.rampa_p95, 0)}%`],
    ].map(([k, v, sub]) => `<div class="yield"><div class="yield-v">${v}</div><div class="yield-k">${k}</div><div class="yield-sub">${sub}</div></div>`).join("");
    $("#f-elev-range").textContent = `mín ${fmtN(s.ele_min_m, 0)} m · máx ${fmtN(s.ele_max_m, 0)} m`;

    // terreno
    const tbar = ORDEM_TERRENO.filter((k) => t.terreno[k] > 0)
      .map((k) => `<div title="${TERRENO[k].nome} ${fmtN(t.terreno[k], 0)}%" style="flex:${t.terreno[k]};background:${TERRENO[k].cor}"></div>`).join("");
    $("#f-terreno").innerHTML = `<div class="tbar">${tbar}</div><div class="trows">${ORDEM_TERRENO.map((k) =>
      `<div>${amostraTerreno(k)}${TERRENO[k].nome}<b>${fmtN(t.terreno[k], 0)}%</b></div>`).join("")}</div>`;

    $("#f-dif-label").textContent = t.dificuldade.rotulo;
    $("#f-motivos").innerHTML = t.dificuldade.motivos.map((m) => `<li>${esc(m)}</li>`).join("") +
      `<li>Selo “${esc(t.selo.nome)}”: ${esc(t.selo.motivo)}</li>`;

    // POIs
    const meus = estado.pontos.filter((p) => p.trilhaId === t.id).sort((a, b) => (a.kmPerfil ?? 1e9) - (b.kmPerfil ?? 1e9));
    const lista = (cat) => {
      const ps = meus.filter((p) => p.categoria === cat);
      if (!ps.length) return `<li class="vazio">Nenhum ponto. Adicione em <code>pontos.json</code> (categoria "${cat}").</li>`;
      return ps.map((p) => `<li data-lat="${p.lat}" data-lon="${p.lon}" data-idx="${p.idx ?? ""}">
        <span class="poi-ico">${iconePOI(p.tipo)}</span>
        <div><div class="poi-name">${esc(p.nome)}</div>${p.nota ? `<div class="poi-nota">${esc(p.nota)}</div>` : ""}</div>
        <span class="poi-km">${p.kmPerfil != null ? "km " + fmtN(p.kmPerfil, 1) : "fora do traçado"}</span></li>`).join("");
    };
    $("#f-maravilhas").innerHTML = lista("maravilha");
    $("#f-apoio").innerHTML = lista("apoio");

    const f = t.fonte || {};
    $("#f-fonte").innerHTML = `Fonte: <code>${esc(t.arquivo)}</code> (${esc(f.formato)}${f.criador ? " · " + esc(f.criador.split(" - ")[0]) : ""})` +
      `${f.autor ? " · autor " + esc(f.autor) : ""}${f.link ? ` · <a href="${esc(f.link)}" target="_blank" rel="noopener">original</a>` : ""} · ${s.pontos_gpx} pontos.`;

    desenharGrafico(t, meus);
  }

  // ------------------------------------------------------------ gráfico do perfil
  let grafico = null;
  function desenharGrafico(t, pois) {
    const box = $("#chart");
    const W = box.clientWidth || 360, H = box.clientHeight || 190;
    const m = { t: 26, r: 8, b: 30, l: 36 };
    const pf = t.perfil;
    const dMax = pf.d[pf.d.length - 1] || 1;
    let eMin = Math.min(...pf.e), eMax = Math.max(...pf.e);
    const passoY = escolherPasso((eMax - eMin) || 10, 3);
    eMin = Math.floor(eMin / passoY) * passoY;
    eMax = Math.max(eMin + passoY, Math.ceil(eMax / passoY) * passoY);
    const x = (d) => m.l + (d / dMax) * (W - m.l - m.r);
    const yBase = H - m.b - 10; // espaço para a faixa de terreno
    const y = (e) => yBase - ((e - eMin) / (eMax - eMin)) * (yBase - m.t);

    let linha = "", area = "";
    pf.d.forEach((d, i) => { linha += `${i ? "L" : "M"}${x(d).toFixed(1)},${y(pf.e[i]).toFixed(1)}`; });
    area = `${linha}L${x(dMax).toFixed(1)},${yBase}L${x(0).toFixed(1)},${yBase}Z`;

    // grade e eixos (recessivos)
    let grade = "";
    for (let e = eMin; e <= eMax + 1e-6; e += passoY) {
      grade += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(e)}" y2="${y(e)}" stroke="#2B2E27" stroke-width="1"/>` +
        `<text x="${m.l - 6}" y="${y(e) + 3.5}" text-anchor="end" fill="#80848C" font-size="10">${fmtN(e, 0)}</text>`;
    }
    const passoX = escolherPasso(dMax, 5);
    for (let d = 0; d <= dMax + 1e-6; d += passoX) {
      grade += `<text x="${x(d)}" y="${H - 6}" text-anchor="middle" fill="#80848C" font-size="10">${fmtN(d, passoX < 1 ? 1 : 0)}</text>`;
    }
    grade += `<text x="${W - m.r}" y="${H - 6}" text-anchor="end" fill="#80848C" font-size="10">km</text>` +
      `<text x="${m.l - 6}" y="${y(eMax) - 10}" text-anchor="end" fill="#80848C" font-size="10">m</text>`;

    // faixa de terreno sob o eixo
    let faixaT = "", ini = 0;
    for (let i = 1; i <= pf.d.length; i++) {
      if (i === pf.d.length || pf.terreno[i] !== pf.terreno[ini]) {
        const k = ORDEM_TERRENO[pf.terreno[ini]];
        faixaT += `<rect x="${x(pf.d[ini])}" y="${yBase + 4}" width="${Math.max(1, x(pf.d[Math.min(i, pf.d.length - 1)]) - x(pf.d[ini]))}" height="6" fill="${TERRENO[k].cor}"><title>${TERRENO[k].nome}</title></rect>`;
        ini = i;
      }
    }

    // POIs no perfil
    const marcas = pois.filter((p) => p.idx != null).map((p) =>
      `<line x1="${x(pf.d[p.idx])}" x2="${x(pf.d[p.idx])}" y1="${y(pf.e[p.idx])}" y2="${m.t - 2}" stroke="#C9A85C" stroke-width="1" stroke-dasharray="2 2"/>` +
      `<g transform="translate(${Math.max(m.l, x(pf.d[p.idx]) - 8)},${m.t - 22})">${iconePOI(p.tipo, 16)}</g>`).join("");

    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Perfil de elevação de ${esc(t.nome)}">
      ${grade}
      <path d="${area}" fill="#73874D" fill-opacity=".22"/>
      <path d="${linha}" fill="none" stroke="#F5F5F5" stroke-width="2" stroke-linejoin="round"/>
      ${faixaT}${marcas}
      <g class="cross" style="display:none"><line y1="${m.t}" y2="${yBase}" stroke="#F5F5F5" stroke-width="1" stroke-opacity=".6"/><circle r="4.5" fill="#F5F5F5" stroke="#0B0B0C" stroke-width="2"/></g>
      <rect class="hit" x="${m.l}" y="0" width="${W - m.l - m.r}" height="${H}" fill="transparent"/>
    </svg><div class="tip"></div>`;

    grafico = { t, x, y, box, W, m };
    const hit = box.querySelector(".hit");
    const onMove = (ev) => {
      const r = hit.getBoundingClientRect();
      const px = (((ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left) / r.width) * (W - m.l - m.r) + m.l;
      const d = ((px - m.l) / (W - m.l - m.r)) * dMax;
      moverCursor(indicePorKm(pf, d), false);
    };
    hit.addEventListener("mousemove", onMove);
    hit.addEventListener("touchmove", (e) => { e.preventDefault(); onMove(e); }, { passive: false });
    hit.addEventListener("mouseleave", esconderCursor);
    hit.addEventListener("touchend", esconderCursor);
  }

  function escolherPasso(faixaV, alvo) {
    const bruto = faixaV / alvo;
    const p10 = 10 ** Math.floor(Math.log10(bruto));
    return [1, 2, 2.5, 5, 10].map((k) => k * p10).find((v) => v >= bruto) || p10 * 10;
  }

  // cursor sincronizado gráfico ↔ mapa
  function moverCursor(i, doMapa) {
    if (!grafico) return;
    const { t, x, y, box, W } = grafico;
    const pf = t.perfil;
    const cx = x(pf.d[i]), cy = y(pf.e[i]);
    const cross = box.querySelector(".cross");
    cross.style.display = "";
    cross.querySelector("line").setAttribute("x1", cx);
    cross.querySelector("line").setAttribute("x2", cx);
    cross.querySelector("circle").setAttribute("cx", cx);
    cross.querySelector("circle").setAttribute("cy", cy);
    const tip = box.querySelector(".tip");
    const escala = box.clientWidth / W;
    tip.style.display = "block";
    tip.style.left = `${Math.min(Math.max(cx * escala, 70), box.clientWidth - 70)}px`;
    tip.style.top = `${cy * escala - 10}px`;
    const k = ORDEM_TERRENO[pf.terreno[i]];
    tip.innerHTML = `<b>km ${fmtN(pf.d[i], 2)}</b> · ${fmtN(pf.e[i], 0)} m<br><span>rampa ${pf.rampa[i] > 0 ? "+" : ""}${fmtN(pf.rampa[i], 0)}% · ${TERRENO[k].nome}</span>`;
    cursor.setLatLng([pf.lat[i], pf.lon[i]]);
    if (!map.hasLayer(cursor)) cursor.addTo(map);
    if (!doMapa && !map.getBounds().pad(-0.05).contains(cursor.getLatLng())) map.panTo(cursor.getLatLng(), { animate: true });
  }
  function esconderCursor() {
    if (map.hasLayer(cursor)) map.removeLayer(cursor);
    if (!grafico) return;
    const c = grafico.box.querySelector(".cross"), tip = grafico.box.querySelector(".tip");
    if (c) c.style.display = "none";
    if (tip) tip.style.display = "none";
  }

  // ------------------------------------------------------------ almanaque
  function montarAlmanaque(dados) {
    const p = dados.parametros || {};
    const fat = p.fator_terreno || {};
    $("#alm-criterios").innerHTML = `
      <h3>Distância, D+ e perfil</h3>
      <p>A distância soma os trechos entre pontos do GPX pela fórmula de haversine. O perfil é reamostrado em passos iguais (até 600 pontos) e a elevação é suavizada numa janela de <b>${p.janela_suave_m ?? 25} m</b>. O <b>D+</b> só conta subidas que acumulam pelo menos <b>${p.histerese_m ?? 2} m</b> (histerese) — isso evita somar o “tremido” do GPS. A rampa (%) é medida numa janela de ${p.janela_rampa_m ?? 30} m.</p>
      <h3>Dificuldade técnica</h3>
      <p>Base pelo <b>quilômetro-esforço</b> = km + D+/100 (cada 100 m de subida “vale” 1 km plano):</p>
      <table><tr><th>Nível</th><th>Km-esforço</th><th>Leitura</th></tr>
        <tr><td><span class="dif-pips">${pipsHTML(0)}</span>Fácil</td><td>&lt; 8</td><td>Iniciantes, piso estável.</td></tr>
        <tr><td><span class="dif-pips">${pipsHTML(1)}</span>Moderado</td><td>8 – 16</td><td>Exige ritmo e água.</td></tr>
        <tr><td><span class="dif-pips">${pipsHTML(2)}</span>Técnico</td><td>16 – 28</td><td>Subidas longas, uso das mãos às vezes.</td></tr>
        <tr><td><span class="dif-pips">${pipsHTML(3)}</span>Extremo</td><td>≥ 28</td><td>Volume alto; só com experiência.</td></tr></table>
      <p>Sobe <b>+1 nível</b> se a rampa p95 (a inclinação que só 5% do percurso supera) passar de 20% ou se ≥ 30% do trajeto for Falésia/Rocha; sobe mais <b>+1</b> se a rampa p95 passar de 35%.</p>
      <h3>Setores hexagonais e terreno</h3>
      <p>Uma grade de hexágonos (raio adaptado ao tamanho da trilha, de 60 a 500 m) cobre o traçado. Cada setor é classificado pelo que o GPS mostra dentro dele — é uma <b>estimativa</b>, não um levantamento de campo:</p>
      <table><tr><th>Terreno</th><th>Regra (na ordem)</th></tr>
        <tr><td>${amostraTerreno("rocha")} Falésia/Rocha</td><td>rampa ≥ 18% em algum ponto, ou desnível interno ≥ 15 m com rampa média ≥ 12%</td></tr>
        <tr><td>${amostraTerreno("areia")} Areia</td><td>elevação média ≤ 8 m (planície de praia) e rampa &lt; 8%</td></tr>
        <tr><td>${amostraTerreno("estradao")} Estradão</td><td>rampa &lt; 6%, traçado reto (≥ 92%) e velocidade ≥ 4,5 km/h quando há horário</td></tr>
        <tr><td>${amostraTerreno("mata")} Mata</td><td>o restante (sinuoso, ondulado)</td></tr></table>
      <h3>Tempo estimado</h3>
      <p>Soma de cada trecho pela <b>função de Tobler</b> (6 km/h × e<sup>−3,5·|rampa+0,05|</sup>), multiplicada pelo fator do piso: ${ORDEM_TERRENO.map((k) => `${TERRENO[k].nome} ×${fmtN(fat[k], 2)}`).join(" · ")}. Não inclui paradas. Se o GPX tem horário, a ficha mostra também o tempo registrado e o tempo em movimento.</p>
      <h3>Selos de especialização</h3>
      <p>Rota de Subida (≥ 60 m de D+ por km) · Rota de Falésia (≥ 25% rocha) · Trilha Costeira Rápida (≥ 40% areia e até 12 km) · Travessia de Mata (≥ 50% mata) · Estradão de Ritmo (≥ 50% estradão) · Expedição de Resistência (≥ 20 km) · Rota Mista. O primeiro critério atendido vence. “Circuito” quando o fim fica perto do início.</p>
      <h3>Lentes</h3>
      <p>As cores das lentes usam faixas fixas (não relativas), então uma trilha nova não repinta as outras.</p>`;

    $("#alm-fontes").innerHTML = `
      <p>Arquivos lidos de <code>./trilhas</code> e compilados por <code>build_map.py</code> em ${new Date(dados.gerado_em).toLocaleString("pt-BR")}.</p>
      <table><tr><th>Trilha</th><th>Arquivo</th><th>Origem</th></tr>
      ${dados.trilhas.map((t) => `<tr><td>${esc(t.nome)}${t.ficticia ? ' <span class="tag-ficticia">fictícia</span>' : ""}</td>
        <td><code>${esc(t.arquivo)}</code><br><small>${t.stats.pontos_gpx} pontos${t.stats.tem_elevacao ? "" : " · sem elevação"}</small></td>
        <td>${esc((t.fonte.criador || t.fonte.formato).split(" - ")[0])}${t.fonte.autor ? "<br>" + esc(t.fonte.autor) : ""}${t.fonte.link ? `<br><a href="${esc(t.fonte.link)}" target="_blank" rel="noopener">link original</a>` : ""}</td></tr>`).join("")}
      </table>
      <p>Mapa base: © OpenStreetMap / CARTO (tático) e Esri World Imagery (satélite). Pontos de interesse: <code>pontos.json</code>.</p>`;
  }

  // ------------------------------------------------------------ eventos
  document.querySelectorAll(".lens").forEach((b) => b.addEventListener("click", () => aplicarLente(b.dataset.lens)));
  $("#lista").addEventListener("click", (e) => { const li = e.target.closest(".item"); if (li) selecionar(li.dataset.id); });
  $("#lista").addEventListener("keydown", (e) => { const li = e.target.closest(".item"); if (li && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); selecionar(li.dataset.id); } });
  $("#ficha-close").addEventListener("click", fecharFicha);
  ["#f-maravilhas", "#f-apoio"].forEach((s) => $(s).addEventListener("click", (e) => {
    const li = e.target.closest("li[data-lat]");
    if (!li) return;
    map.setView([+li.dataset.lat, +li.dataset.lon], Math.max(map.getZoom(), 16));
    if (li.dataset.idx !== "") moverCursor(+li.dataset.idx, true);
  }));
  $("#toggle-hex").addEventListener("click", (e) => {
    estado.mostrarHex = !estado.mostrarHex;
    e.currentTarget.setAttribute("aria-pressed", estado.mostrarHex);
    estado.mostrarHex ? grupoHex.addTo(map) : map.removeLayer(grupoHex);
  });
  $("#toggle-base").addEventListener("click", (e) => {
    estado.satelite = !estado.satelite;
    e.currentTarget.setAttribute("aria-pressed", estado.satelite);
    map.removeLayer(estado.satelite ? baseTatico : baseSat);
    (estado.satelite ? baseSat : baseTatico).addTo(map);
    map.getPane("tilePane").classList.toggle("is-sat", estado.satelite);
  });
  const almanaque = $("#almanac");
  $("#open-almanac").addEventListener("click", () => { almanaque.hidden = false; $("#almanac-close").focus(); });
  $("#almanac-close").addEventListener("click", () => { almanaque.hidden = true; });
  almanaque.addEventListener("click", (e) => { if (e.target === almanaque) almanaque.hidden = true; });
  document.querySelectorAll(".alm-tab").forEach((b) => b.addEventListener("click", () => {
    document.querySelectorAll(".alm-tab").forEach((x) => x.classList.toggle("is-on", x === b));
    document.querySelectorAll(".alm-page").forEach((p) => { p.hidden = p.dataset.page !== b.dataset.tab; });
  }));
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!almanaque.hidden) almanaque.hidden = true;
    else if (estado.sel) fecharFicha();
  });
  let redim;
  window.addEventListener("resize", () => {
    clearTimeout(redim);
    redim = setTimeout(() => { if (estado.sel) preencherFicha(estado.trilhas.find((t) => t.id === estado.sel)); }, 150);
  });

  carregar();
})();
