// Prova dos Guerreiros 2026: montagem dos slides de resultado a partir de dados/resultados.js.
// Contrato do motor (render.js): window.seek(t) é função pura do tempo; window.ready resolve com fontes e imagens.
// Carrossel Vivo: o quadro 0 já é o estado final legível; o movimento acontece no meio do loop e volta ao
// repouso exato antes dos últimos 0,8 s (render.js confere que esses quadros são idênticos ao quadro 0).
// Nenhum número é digitado aqui: tudo vem de window.RESULTADOS (gerado de dados/resultados-validados.json).
(function () {
  const R = window.RESULTADOS;
  const fx = []; // funções (t) => void

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ord = (n) => n + "º";

  // Pulso suave 0 → 1 → 0 em [t0, t0+dur]; exatamente 0 fora da janela.
  const pulso = (t, t0, dur) => {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    const s = Math.sin(Math.PI * u);
    return s * s;
  };
  // Escala com batida (sobe rápido, assenta com leve rebote) e repouso exato.
  const batida = (t, t0, dur, amp) => {
    const u = (t - t0) / dur;
    if (u <= 0 || u >= 1) return 0;
    return amp * Math.sin(Math.PI * Math.pow(u, 0.6)) * (1 - u * 0.35);
  };
  const escala = (node, s) => (node.style.transform = s === 0 ? "none" : `scale(${(1 + s).toFixed(4)})`);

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

  // cols: [{k, label, w, cls, fmt, dim}]
  // Animação sequencial: varredura linha a linha do último para o primeiro (uma a cada 0,25 s, meia batida),
  // depois o pódio bate na ordem 3º, 2º, 1º nas batidas de 3,5 s, 4,0 s e 4,5 s. Empates batem juntos.
  function tabela({ top, rowH, cols, rows, podio = 3, rowHPod, tags = {} }) {
    const tab = el("div", "tab");
    tab.style.top = top + "px";
    const th = el("div", "tr th");
    cols.forEach((c) => {
      const cell = el("div", "c " + (c.cls || ""), esc(c.label));
      if (c.w) cell.style.width = c.w + "px";
      th.appendChild(cell);
    });
    tab.appendChild(th);
    const n = rows.length;
    rows.forEach((r, i) => {
      const pod = r.col <= podio;
      const tr = el("div", "tr" + (pod ? " pod" : ""));
      tr.style.height = (pod && rowHPod ? rowHPod : rowH) + "px";
      tr.dataset.qcRow = i;
      const scan = el("div", "scan");
      const flash = el("div", "flash");
      tr.appendChild(flash);
      tr.appendChild(scan);
      const cells = {};
      cols.forEach((c) => {
        const cell = el("div", "c " + (c.cls || ""));
        if (c.w) cell.style.width = c.w + "px";
        cell.dataset.qc = c.k;
        if (c.k === "equipe") {
          const nome = el("span", "nome", esc(r.equipe));
          nome.dataset.qc = "equipe";
          cell.removeAttribute("data-qc");
          cell.appendChild(nome);
          if (tags[r.equipe]) cell.appendChild(el("span", "tag", esc(tags[r.equipe])));
        } else if (c.k === "col") {
          const v = el("span", "v", r.col + '<span class="o">º</span>');
          cell.appendChild(v);
          cells.colv = v;
        } else {
          const v = el("span", "v", esc(c.fmt ? c.fmt(r[c.k], r) : String(r[c.k])));
          cell.appendChild(v);
          if (c.dim && c.dim(r[c.k], r)) cell.classList.add("dim");
          if (c.cls === "pts" || c.cls === "total") cells.ptsv = v;
        }
        if (pod && c.k === "total") cell.style.fontSize = "44px";
        tr.appendChild(cell);
      });
      tab.appendChild(tr);

      const k = n - 1 - i; // de baixo para cima
      const t0 = 0.5 + k * 0.25;
      const tPod = pod ? 3.5 + (podio - r.col) * 0.5 : null;
      fx.push((t) => {
        const p = pulso(t, t0, 0.6);
        scan.style.opacity = p === 0 ? "0" : (0.4 * p).toFixed(4);
        scan.style.transform = p === 0 ? "none" : `translateX(${(((t - t0) / 0.6) * 1000 - 160).toFixed(1)}px)`;
        let s = batida(t, t0 + 0.2, 0.45, 0.08);
        let f = 0;
        let sp = 0;
        if (tPod !== null) {
          s += batida(t, tPod, 0.5, 0.14);
          sp = batida(t, tPod, 0.5, 0.16);
          f = pulso(t, tPod, 0.5);
        }
        if (cells.ptsv) escala(cells.ptsv, s);
        if (cells.colv) escala(cells.colv, sp);
        flash.style.opacity = f === 0 ? "0" : (0.5 * f).toFixed(4);
      });
    });
    document.body.appendChild(tab);
    return tab;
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
      seek(0);
    })();
    window.seek = seek;
  }

  window.PDG = { boot, cabecalho, tabela, nota, el, esc, ord, pulso, batida, escala, fx };
})();
