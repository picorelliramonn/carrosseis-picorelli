// Prova dos Guerreiros 2026: montagem dos slides de resultado a partir de dados/resultados.js.
// Contrato do motor: window.seek(t) é função pura do tempo; window.ready resolve com fontes e imagens prontas.
// Nenhum número é digitado aqui: tudo vem de window.RESULTADOS (gerado por dados/apurar.py).
(function () {
  const E = window.Engine;
  const R = window.RESULTADOS;
  const anim = []; // {el, t0, dur, dx, dy}

  const el = (tag, cls, html) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ord = (n) => n + "º";

  function entra(node, t0, dur = 0.5, dx = 0, dy = 18) {
    anim.push({ el: node, t0, dur, dx, dy });
    return node;
  }

  function cabecalho({ eyebrow, selo, titulo, sub, subTop }) {
    const eb = el("div", "eyebrow");
    eb.appendChild(el("span", "", esc(eyebrow)));
    if (selo) eb.appendChild(el("span", "selo", esc(selo)));
    document.body.appendChild(entra(eb, 0.0, 0.45, 0, 10));
    const ti = el("div", "titulo", esc(titulo));
    ti.dataset.qc = "titulo";
    document.body.appendChild(entra(ti, 0.1, 0.55, 0, 24));
    if (sub) {
      const s = el("div", "sub", sub);
      s.style.top = subTop + "px";
      document.body.appendChild(entra(s, 0.25, 0.5, 0, 14));
    }
  }

  // cols: [{k, label, w, cls}]  (k === "eq" é a coluna flexível do nome da equipe)
  function tabela({ top, rowH, cols, rows, podio = 0, rowHPod, tags = {} }) {
    const tab = el("div", "tab");
    tab.style.top = top + "px";
    const th = el("div", "tr th");
    cols.forEach((c) => {
      const cell = el("div", "c " + (c.cls || ""), esc(c.label));
      if (c.w) cell.style.width = c.w + "px";
      th.appendChild(cell);
    });
    tab.appendChild(entra(th, 0.3, 0.4, 0, 8));
    rows.forEach((r, i) => {
      const pod = r.col <= podio;
      const tr = el("div", "tr" + (pod ? " pod" : ""));
      tr.style.height = (pod && rowHPod ? rowHPod : rowH) + "px";
      tr.dataset.qcRow = i;
      cols.forEach((c) => {
        const v = c.k === "col" ? ord(r.col) : r[c.k];
        const cell = el("div", "c " + (c.cls || ""));
        if (c.w) cell.style.width = c.w + "px";
        cell.dataset.qc = c.k;
        if (c.k === "equipe") {
          const nome = el("span", "nome", esc(v));
          nome.dataset.qc = "equipe";
          cell.removeAttribute("data-qc");
          cell.appendChild(nome);
          if (tags[r.equipe]) cell.appendChild(el("span", "tag", esc(tags[r.equipe])));
        } else {
          if (c.k === "col") cell.innerHTML = r.col + '<span class="o">º</span>';
          else cell.textContent = c.fmt ? c.fmt(v, r) : String(v);
          if (c.dim && c.dim(v, r)) cell.classList.add("dim");
        }
        if (pod && c.k === "total") cell.style.fontSize = "44px";
        tr.appendChild(cell);
      });
      tab.appendChild(entra(tr, 0.45 + i * 0.06, 0.45, -22, 0));
    });
    document.body.appendChild(tab);
    return tab;
  }

  function nota(top, html, t0 = 1.3) {
    const n = el("div", "nota", html);
    n.style.top = top + "px";
    document.body.appendChild(entra(n, t0, 0.5, 0, 10));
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
      cell.dataset.fs = fs;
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
    for (const a of anim) {
      const u = E.ease.outCubic(E.prog(t, a.t0, a.dur));
      a.el.style.opacity = u.toFixed(4);
      a.el.style.transform = u >= 1 ? "none" : `translate(${(a.dx * (1 - u)).toFixed(2)}px, ${(a.dy * (1 - u)).toFixed(2)}px)`;
    }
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

  window.PDG = { boot, cabecalho, tabela, nota, entra, el, esc, ord };
})();
