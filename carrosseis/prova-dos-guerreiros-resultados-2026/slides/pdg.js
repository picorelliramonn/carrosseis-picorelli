// Prova dos Guerreiros 2026: montagem e animação dos slides de resultado (Carrossel Vivo, Picorelli Studio).
// Contrato do motor (render.js, não alterado): window.seek(t) é função pura do tempo; window.ready resolve com
// fontes e imagens. O quadro 0 já é o estado final legível; todo movimento acontece no meio do loop de 6 s e
// volta ao repouso exato antes de 5,2 s (render.js confere que os últimos 0,8 s são idênticos ao quadro 0).
// Efeitos usados (todos homologados, chamados por referência, sem edição):
//   presets do motor oficial  _base/efeitos.js: zoomPunch, drawPath
//   Picorelli Motion FX v1.2  PicorelliFX.draw: PMFX-41 (pulso concêntrico), PMFX-46 (alvo de precisão),
//                             PMFX-49 (selo de conquista). Nenhum efeito de dados (PMFX-21 a 30) é usado.
// Nenhum número é digitado aqui: tudo vem de window.RESULTADOS (gerado de dados/resultados-validados.json).
(function () {
  const R = window.RESULTADOS;
  const Ef = window.Efeitos;
  const fx = []; // funções (t) => void, aplicadas em ordem a cada seek
  const depois = []; // montagens que dependem do layout final (posições), rodadas após ajustar()
  const BEAT = 0.5; // 120 BPM

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ord = (n) => n + "º";

  // Pulso 0 → 1 → 0 em [t0, t0+dur]; exatamente 0 fora da janela.
  const pulso = (t, t0, dur) => {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    const s = Math.sin(Math.PI * u);
    return s * s;
  };
  // Batida de escala: sobe rápido e assenta; exatamente 0 fora da janela.
  const batida = (t, t0, dur, amp) => {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    return amp * Math.sin(Math.PI * Math.pow(u, 0.6)) * (1 - u * 0.35);
  };
  const escala = (node, s) => (node.style.transform = s === 0 ? "none" : `scale(${(1 + s).toFixed(4)})`);
  // zoomPunch do motor oficial, aplicado só dentro da janela (fora dela, repouso exato).
  const punch = (t, t0, dur, de) => (t > t0 && t < t0 + dur ? Ef.zoomPunch(t, t0, dur, de) - 1 : 0);
  const opac = (node, a) => (node.style.opacity = a === 0 ? "0" : a.toFixed(4));

  // Overlay Canvas de um efeito PMFX, centrado num ponto. O kit desenha centrado no próprio canvas,
  // então o tamanho do canvas define a escala do efeito. Fora da janela: canvas limpo e opacidade 0.
  function pmfx(id, { x, y, size, t0, dur, options = {} }) {
    const c = el("canvas", "pmfx");
    c.width = size;
    c.height = size;
    c.style.left = Math.round(x - size / 2) + "px";
    c.style.top = Math.round(y - size / 2) + "px";
    c.dataset.pmfx = id;
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    fx.push((t) => {
      ctx.clearRect(0, 0, size, size);
      const lt = t - t0;
      if (lt <= 0 || lt >= dur) { c.style.opacity = "0"; return; }
      const env = Math.min(1, lt / 0.08, (dur - lt) / 0.18);
      c.style.opacity = env.toFixed(4);
      window.PicorelliFX.draw(ctx, id, lt, Object.assign({ duration: dur, fontFamily: "Anton, Inter, sans-serif" }, options));
    });
    return c;
  }

  function cabecalho({ eyebrow, selo, titulo, sub, subTop }) {
    const eb = el("div", "eyebrow");
    eb.appendChild(el("span", "", esc(eyebrow)));
    if (selo) eb.appendChild(el("span", "selo", esc(selo)));
    document.body.appendChild(eb);
    const ti = el("div", "titulo", esc(titulo));
    ti.dataset.qc = "titulo";
    document.body.appendChild(ti);
    if (sub) {
      const s = el("div", "sub", sub);
      s.style.top = subTop + "px";
      document.body.appendChild(s);
    }
  }

  // Monta a tabela e devolve as referências de cada linha para as animações próprias de cada prova.
  function tabela({ top, rowH, cols, rows, podio = 3, rowHPod, tags = {} }) {
    const tab = el("div", "tab");
    tab.style.top = top + "px";
    const th = el("div", "tr th");
    const thCells = {};
    cols.forEach((c) => {
      const cell = el("div", "c " + (c.cls || ""), esc(c.label));
      if (c.w) cell.style.width = c.w + "px";
      thCells[c.k] = cell;
      th.appendChild(cell);
    });
    tab.appendChild(th);
    const linhas = rows.map((r, i) => {
      const pod = r.col <= podio;
      const tr = el("div", "tr" + (pod ? " pod" : ""));
      tr.style.height = (pod && rowHPod ? rowHPod : rowH) + "px";
      tr.dataset.qcRow = i;
      const camada = el("div", "camada");
      tr.appendChild(camada);
      const cells = {};
      cols.forEach((c) => {
        const cell = el("div", "c " + (c.cls || ""));
        if (c.w) cell.style.width = c.w + "px";
        cell.dataset.qc = c.k;
        let v;
        if (c.k === "equipe") {
          v = el("span", "nome", esc(r.equipe));
          v.dataset.qc = "equipe";
          cell.removeAttribute("data-qc");
          cell.appendChild(v);
          if (tags[r.equipe]) cell.appendChild(el("span", "tag", esc(tags[r.equipe])));
        } else if (c.k === "col") {
          v = el("span", "v", r.col + '<span class="o">º</span>');
          cell.appendChild(v);
        } else {
          v = el("span", "v", esc(c.fmt ? c.fmt(r[c.k], r) : String(r[c.k])));
          cell.appendChild(v);
          if (c.dim && c.dim(r[c.k], r)) cell.classList.add("dim");
        }
        if (pod && c.k === "total") cell.style.fontSize = "44px";
        cells[c.k] = { cell, v };
        tr.appendChild(cell);
      });
      tab.appendChild(tr);
      return { r, i, k: rows.length - 1 - i, pod, tr, camada, cells };
    });
    document.body.appendChild(tab);
    return { tab, linhas, thCells };
  }

  // ---------- Assinaturas de movimento (uma por prova) ----------
  // Varredura sequencial: uma linha a cada meia batida, do último colocado para o primeiro (0,5 s → 3,0 s).
  const inicio = (L) => 0.5 + L.k * (BEAT / 2);
  // Pódio: 3º, 2º e 1º batem nas batidas de 3,5 s, 4,0 s e 4,5 s; empates batem juntos.
  // (o Ranking adianta uma batida: 3,0 / 3,5 / 4,0 s, para o selo de conquista caber antes de 5,2 s)
  const tPodio = (L, podio = 3, base = 3.5) => base + (podio - L.r.col) * BEAT;

  function podio(linhas, { chave = "pontos", base = 3.5 } = {}) {
    linhas.filter((L) => L.pod).forEach((L) => {
      const tb = tPodio(L, 3, base);
      const flash = el("div", "flash");
      L.tr.insertBefore(flash, L.tr.firstChild);
      fx.push((t) => {
        opac(flash, 0.5 * pulso(t, tb, 0.5));
        escala(L.cells.col.v, punch(t, tb, 0.42, 1.22));
        const alvo = L.cells[chave];
        if (alvo) escala(alvo.v, punch(t, tb + 0.06, 0.4, 1.14));
      });
    });
  }

  // P1 Cerco da Penha: duas barras fecham o cerco sobre cada linha, das bordas para o centro.
  function animCerco(T) {
    T.linhas.forEach((L) => {
      const a = el("div", "barra"), b = el("div", "barra");
      L.camada.append(a, b);
      const t0 = inicio(L);
      fx.push((t) => {
        const p = pulso(t, t0, 0.55);
        const u = Math.min(1, Math.max(0, (t - t0) / 0.55));
        opac(a, 0.45 * p); opac(b, 0.45 * p);
        a.style.transform = p === 0 ? "none" : `translateX(${(-120 + u * 470).toFixed(1)}px)`;
        b.style.transform = p === 0 ? "none" : `translateX(${(936 - u * 470).toFixed(1)}px)`;
        escala(L.cells.pontos.v, batida(t, t0 + 0.25, 0.4, 0.07));
      });
    });
    podio(T.linhas);
    // PMFX-41 (pulso concêntrico) nasce na posição do 1º colocado e acompanha a batida do vencedor (4,1 s a 5,1 s).
    const L1 = T.linhas.find((L) => L.r.col === 1);
    depois.push(() => {
      const b = L1.cells.col.v.getBoundingClientRect();
      pmfx("PMFX-41", { x: b.left + b.width / 2, y: b.top + b.height / 2, size: 210, t0: tPodio(L1) - 0.4, dur: 1.0 });
    });
  }

  // P2 Caminho dos Gigantes: o rastro acende linha a linha e fica aceso meia batida, como passos no caminho;
  // a penalidade ganha o alvo de precisão (PMFX-46) quando a linha da equipe penalizada acende.
  function animCaminho(T) {
    T.linhas.forEach((L) => {
      const rastro = el("div", "rastro");
      L.camada.appendChild(rastro);
      const t0 = inicio(L);
      fx.push((t) => {
        const u = (t - t0) / 0.75;
        const a = u <= 0 || u >= 1 ? 0 : u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8;
        opac(rastro, 0.38 * a);
        rastro.style.transform = a === 0 ? "none" : `scaleX(${Math.min(1, u / 0.35).toFixed(4)})`;
        escala(L.cells.tempo_ajustado.v, batida(t, t0 + 0.25, 0.4, 0.07));
      });
      if (L.r.penalidade_segundos > 0) {
        depois.push(() => {
          const b = L.cells.penalidade.v.getBoundingClientRect();
          pmfx("PMFX-46", { x: b.left + b.width / 2, y: b.top + b.height / 2, size: 150, t0: t0 + 0.1, dur: 0.9 });
        });
      }
    });
    podio(T.linhas);
  }

  // P3 Ascensão dos Guerreiros: cada linha sobe um degrau, de baixo para cima; o empate do 1º lugar ganha
  // uma moldura única ao redor das duas linhas, redesenhada (drawPath) na mesma batida do 1º lugar.
  function animAscensao(T) {
    T.linhas.forEach((L) => {
      const degrau = el("div", "degrau");
      L.camada.appendChild(degrau);
      const t0 = inicio(L);
      fx.push((t) => {
        const p = pulso(t, t0, 0.5);
        L.tr.style.transform = p === 0 ? "none" : `translateY(${(-9 * p).toFixed(2)}px)`;
        opac(degrau, p);
        escala(L.cells.pontos.v, batida(t, t0 + 0.2, 0.4, 0.07));
      });
    });
    podio(T.linhas);
    const emp = T.linhas.filter((L) => T.linhas.some((o) => o !== L && o.r.col === L.r.col && L.pod));
    if (emp.length > 1) {
      depois.push(() => {
        const a = emp[0].tr.getBoundingClientRect(), z = emp[emp.length - 1].tr.getBoundingClientRect();
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("class", "moldura");
        const x = a.left + 1.5, y = a.top + 1.5, w = a.width - 3, h = z.bottom - a.top - 3;
        svg.setAttribute("width", 1080); svg.setAttribute("height", 1350);
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", `M${x} ${y + h / 2} V${y} H${x + w} V${y + h} H${x} Z`);
        svg.appendChild(path);
        document.body.appendChild(svg);
        const tb = tPodio(emp[0]);
        fx.push((t) => {
          if (t > tb && t < tb + 0.6) Ef.drawPath(path, t, tb, 0.6);
          else { path.style.strokeDasharray = ""; path.style.strokeDashoffset = ""; }
        });
      });
    }
  }

  // P4 Rei do Endurance: a coluna de burpees bate como repetições, em todas as batidas de 1,0 s a 3,0 s;
  // a varredura sobe com uma barra única e o tempo ajustado assenta depois de cada linha.
  function animEndurance(T) {
    T.linhas.forEach((L) => {
      const barra = el("div", "barra");
      L.camada.appendChild(barra);
      const t0 = inicio(L);
      fx.push((t) => {
        const p = pulso(t, t0, 0.55);
        const u = Math.min(1, Math.max(0, (t - t0) / 0.55));
        opac(barra, 0.4 * p);
        barra.style.transform = p === 0 ? "none" : `translateX(${(-120 + u * 1060).toFixed(1)}px)`;
        let rep = 0;
        for (let b = 1.0; b <= 3.0; b += BEAT) rep += batida(t, b, 0.3, 0.06);
        escala(L.cells.burpees.v, rep);
        escala(L.cells.tempo_ajustado.v, batida(t, t0 + 0.25, 0.4, 0.07));
      });
    });
    podio(T.linhas);
  }

  // Ranking geral: as colunas P1 a P4 somam uma a uma (uma por batida) e fecham no total; o pódio bate e a
  // campeã recebe o selo de conquista (PMFX-49) no 1º lugar.
  function animGeral(T) {
    const ordem = ["p1", "p2", "p3", "p4", "total"];
    depois.push(() => {
      const tb = T.tab.getBoundingClientRect();
      ordem.forEach((k, j) => {
        const c = T.thCells[k].getBoundingClientRect();
        const faixa = el("div", "coluna");
        faixa.style.left = Math.round(c.left - tb.left) + "px";
        faixa.style.width = Math.round(c.width) + "px";
        T.tab.appendChild(faixa);
        const t0 = 0.5 + j * BEAT;
        fx.push((t) => {
          opac(faixa, 0.22 * pulso(t, t0, 0.5));
          T.linhas.forEach((L) => escala(L.cells[k].v, batida(t, t0 + 0.08 + L.i * 0.012, 0.38, k === "total" ? 0.08 : 0.06)));
        });
      });
      const L1 = T.linhas.find((L) => L.r.col === 1);
      const nome = L1.cells.equipe.v.getBoundingClientRect();
      const p1 = L1.cells.p1.cell.getBoundingClientRect();
      const r = L1.tr.getBoundingClientRect();
      const cx = Math.min(nome.right + 70, (nome.right + p1.left + 40) / 2 + 20);
      pmfx("PMFX-49", { x: cx, y: r.top + r.height / 2, size: 240, t0: tPodio(L1, 3, 3.0), dur: 1.1, options: { text: "1º" } });
    });
    podio(T.linhas, { chave: "total", base: 3.0 });
  }

  function nota(top, html) {
    const n = el("div", "nota", html);
    n.style.top = top + "px";
    document.body.appendChild(n);
    return n;
  }

  function rodape() {
    const r = el("div", "rodape");
    r.appendChild(el("div", "linha"));
    r.appendChild(el("div", "txt", "PICORELLI ASSESSORIA ESPORTIVA"));
    document.body.appendChild(r);
  }

  // Reduz a fonte do nome até caber na célula (determinístico, roda uma vez após as fontes).
  function ajustar() {
    document.querySelectorAll(".tr:not(.th) .c.eq").forEach((cell) => {
      const nome = cell.querySelector(".nome");
      const tag = cell.querySelector(".tag");
      const livre = () => cell.clientWidth - 14 - (tag ? tag.offsetWidth + 12 : 0);
      let fs = parseFloat(getComputedStyle(cell).fontSize);
      while (nome.offsetWidth > livre() && fs > 18) {
        fs -= 0.5;
        cell.style.fontSize = fs + "px";
      }
    });
    document.querySelectorAll(".titulo").forEach((t) => {
      let fs = parseFloat(getComputedStyle(t).fontSize);
      while (t.getBoundingClientRect().width > 790 && fs > 60) {
        fs -= 1;
        t.style.fontSize = fs + "px";
      }
    });
  }

  function seek(t) {
    for (const f of fx) f(t);
  }

  function boot(montar) {
    window.ready = (async () => {
      montar(R);
      rodape();
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => (i.complete ? 0 : new Promise((r) => (i.onload = i.onerror = r)))));
      ajustar();
      depois.forEach((f) => f());
      seek(0);
    })();
    window.seek = seek;
  }

  window.PDG = {
    boot, cabecalho, tabela, nota, el, esc, ord, pulso, batida, escala, punch, pmfx, fx,
    anim: { cerco: animCerco, caminho: animCaminho, ascensao: animAscensao, endurance: animEndurance, geral: animGeral },
  };
})();
