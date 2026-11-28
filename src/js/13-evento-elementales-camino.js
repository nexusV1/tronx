  /* ---------- Elementales: núcleos, recompensa diaria, misiones diarias y Camino ---------- */
  var EL_LV = [{ n: 8, x: 20 }, { n: 22, x: 30 }, { n: 45, f: 1 }, { n: 70, p: 1 }, { n: 100, x: 60 }, { n: 130, l: 1 }, { n: 160, x: 120 }];
  var EL_LG = [2, 2, 3, 3, 4, 4, 6];
  var EL_MD = {
    a: { n: "Escribí 100 palabras", t: 100, e: "✍️", u: "palabras", r: 3, g: function (c) { return c.wordsD; } },
    b: { n: "Creá 2 notas", t: 2, e: "📝", u: "notas", r: 3, g: function (c) { return c.notesD; } },
    c: { n: "Tildá 5 casillas de una lista", t: 5, e: "☑️", u: "casillas", r: 3, g: function (c) { return c.tasksD; } },
    d: { n: "Editá 3 notas", t: 3, e: "✏️", u: "ediciones", r: 3, g: function (c) { return c.touchD; } },
    e: { n: "Sumá 10 minutos de enfoque", t: 10, e: "🎯", u: "minutos", r: 4, g: function (c) { return c.focusD; } },
    f: { n: "Completá 1 sesión de enfoque", t: 1, e: "⏱️", u: "sesión", r: 4, g: function (c) { return c.sessD; } },
    g: { n: "Escribí 250 palabras", t: 250, e: "📖", u: "palabras", r: 4, g: function (c) { return c.wordsD; } }
  };
  function elCore(id, px) {
    var P = EL_PAL[id] || EL_PAL.fuego, g = "elcg_" + id, i, a, pts = [];
    for (i = 0; i < 6; i++) { a = (i * 60 + 30) * Math.PI / 180; pts.push((20 + 13.5 * Math.cos(a)).toFixed(1) + " " + (20 + 13.5 * Math.sin(a)).toFixed(1)); }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="' + px + '" height="' + px + '" aria-hidden="true" style="stroke:none"><defs><radialGradient id="' + g + '" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="' + P.gl + '"/><stop offset="1" stop-color="' + P.f0 + '"/></radialGradient></defs>' +
      '<circle cx="20" cy="20" r="19" fill="' + P.gl + '" opacity=".22"/><path d="M' + pts.join("L") + 'Z" fill="url(#' + g + ')" style="stroke:' + P.dk + '" stroke="' + P.dk + '" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<path d="M20 6.5L20 20L8.3 26.8M20 20L31.7 26.8" fill="none" style="stroke:#fff" stroke="#fff" stroke-width=".8" opacity=".4" stroke-linejoin="round"/><path d="M12.4 13.4L17.6 10.6" fill="none" style="stroke:#fff" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".85"/></svg>';
  }
  function elSt(m) {
    var s = elGet(m);
    s.n = Math.max(0, Math.floor(+s.n || 0)); s.lc = Math.max(0, Math.min(EL_LV.length, Math.floor(+s.lc || 0)));
    if (!s.lg || typeof s.lg !== "object" || Array.isArray(s.lg)) s.lg = { d: "", i: 0, c: 0 };
    s.lg.i = Math.max(0, Math.min(EL_LG.length - 1, Math.floor(+s.lg.i || 0))); s.lg.c = Math.max(0, Math.floor(+s.lg.c || 0));
    if (!s.cl || typeof s.cl !== "object" || Array.isArray(s.cl)) s.cl = {};
    if (!s.inv || typeof s.inv !== "object" || Array.isArray(s.inv)) s.inv = {};
    return s;
  }
  function elLvReached(s) { var n = 0; while (n < EL_LV.length && s.n >= EL_LV[n].n) n++; return n; }
  function elMisDaily(c) { var L = ["a", "b", "c", "d", "e", "f", "g"], i = c.dn % 7; return [L[i], L[(i + 2) % 7], L[(i + 4) % 7]]; }
  function elLgDue(s) { return s.lg.d !== dayKey(Date.now()); }
  function elLgClaim() {
    var m = getMax(), s = elSt(m); if (m.bk || !elActive() || !elLgDue(s)) return;
    var q = EL_LG[s.lg.i]; s.lg.d = dayKey(Date.now()); s.lg.i = (s.lg.i + 1) % EL_LG.length; s.lg.c++; s.n += q;
    maxSave(); toast("Recompensa diaria: +" + q + " núcleos"); mxRender();
  }
  function elMisClaim(key, d) {
    var m = getMax(), s = elSt(m); if (m.bk || !elActive() || s.cl[key]) return;
    s.cl[key] = Date.now(); s.n += d.r; maxSave(); toast("Misión completada: +" + d.r + " núcleos"); mxRender();
  }
  function elLvText(lv, id) {
    var g = EL[id].g;
    return lv.x ? lv.x + " estrellas" : lv.f ? "Marco de " + g : lv.p ? "Pin de " + g : "Luz de " + g;
  }
  function elLvClaim(k) {
    var m = getMax(), s = elSt(m), lv = EL_LV[k]; if (m.bk || !elActive() || s.lc !== k || k >= elLvReached(s)) return;
    s.lc = k + 1;
    if (lv.x) grantXp(0, lv.x); else s.inv[lv.f ? "f" : lv.p ? "p" : "l"] = Date.now();
    maxSave(); toast("Nivel " + (k + 1) + ": " + elLvText(lv, s.e)); mxRender();
  }
  function elMisCard(d, prog, claimed, onClaim, id) {
    var done = prog >= d.t, pct = claimed ? 100 : Math.min(100, Math.floor(prog / d.t * 100)), card = mk("div", "mx-card mx-evm" + (claimed ? " ok" : done ? " rdy" : ""));
    var top = mk("div", "mx-evm-t"); top.appendChild(mk("span", "mx-evm-e", d.e)); top.appendChild(mk("b", null, d.n)); top.appendChild(mk("em", "mx-evm-k" + (d.r > 3 ? " h" : ""), "Diaria")); card.appendChild(top);
    var pr = mk("div", "mx-evm-p"), pb = mk("div", "mx-evm-pb"), pi = el("i"); pi.style.width = pct + "%"; pb.appendChild(pi); pr.appendChild(pb); pr.appendChild(mk("span", "mx-evm-pc", pct + " %")); card.appendChild(pr);
    card.appendChild(mk("div", "mx-evm-s", claimed ? "Misión completada" : done ? "Lista para reclamar" : "Faltan " + fmtMx(d.t - prog) + " " + d.u));
    var r = mk("div", "mx-evm-r"), ic = mk("span", "mx-evm-si"); ic.innerHTML = elCore(id, 26); r.appendChild(ic); r.appendChild(mk("b", null, "+" + d.r)); r.appendChild(mk("span", "pl", "núcleos")); r.appendChild(mk("span", "sp"));
    if (claimed) r.appendChild(mk("span", "mx-evm-ok", "✓ Reclamada"));
    else { var bt = mk("button", "mx-evm-bt", "Reclamar"); bt.type = "button"; bt.disabled = !done || !!getMax().bk; bt.addEventListener("click", onClaim); r.appendChild(bt); }
    card.appendChild(r); return card;
  }
  function elCaminoRender(box, m) {
    var s = elSt(m), id = s.e, c = mxCtx(), wrap = mk("div", "mx-elcm"); wrap.setAttribute("data-el", id);
    /* saldo de núcleos */
    var bal = mk("div", "mx-card mx-sxb"), ic = mk("div", "ic"); ic.innerHTML = elCore(id, 44); bal.appendChild(ic);
    var tx = mk("div", "tx"); tx.appendChild(mk("small", null, "Tus núcleos de " + EL[id].k)); tx.appendChild(mk("b", null, fmtMx(s.n))); bal.appendChild(tx); wrap.appendChild(bal);
    /* Camino */
    var rch = elLvReached(s), lc = mk("div", "mx-card"); lc.appendChild(mk("b", null, "Camino de " + EL[id].g + " · Nivel " + rch + " / " + EL_LV.length));
    var lo = rch ? EL_LV[rch - 1].n : 0, hi = rch < EL_LV.length ? EL_LV[rch].n : lo;
    var pb = mk("div", "mx-pb"), pi = el("i"); pi.style.width = (rch >= EL_LV.length ? 100 : Math.round((s.n - lo) / (hi - lo) * 100)) + "%"; pb.appendChild(pi); lc.appendChild(pb);
    lc.appendChild(mk("p", "mx-note", rch >= EL_LV.length ? "¡Completaste todos los niveles del Camino!" : "Llevás " + fmtMx(s.n) + " núcleos · faltan " + fmtMx(hi - s.n) + " para el nivel " + (rch + 1) + "."));
    EL_LV.forEach(function (lv, k) {
      var st = k < s.lc ? "ok" : k < rch ? "rdy" : "", row = mk("div", "mx-lv " + st); row.appendChild(mk("span", "n", String(k + 1)));
      var t = mk("div", "t"); t.appendChild(mk("b", null, elLvText(lv, id))); t.appendChild(mk("small", null, "Necesitás " + lv.n + " núcleos")); row.appendChild(t);
      if (k < s.lc) row.appendChild(mk("span", "dn", "✓ Reclamado"));
      else { var bt = mk("button", "mx-btn", "Reclamar"); bt.type = "button"; bt.disabled = !!m.bk || k !== s.lc || k >= rch; bt.addEventListener("click", function () { elLvClaim(k); }); row.appendChild(bt); }
      lc.appendChild(row);
    });
    wrap.appendChild(lc);
    /* recompensa diaria */
    var due = elLgDue(s), done = due ? s.lg.i : (s.lg.i === 0 && s.lg.c > 0 ? EL_LG.length : s.lg.i), card = mk("div", "mx-card mx-lg");
    var hd = mk("div", "mx-lg-h"); hd.appendChild(mk("b", null, "Recompensa diaria")); hd.appendChild(mk("em", null, due ? "Hoy: día " + (s.lg.i + 1) + " de " + EL_LG.length : "Reclamada hoy")); card.appendChild(hd);
    var gr = mk("div", "mx-lg-g");
    EL_LG.forEach(function (q, i) {
      var t = mk("div", "mx-lg-t" + (i < done ? " ok" : "") + (due && i === s.lg.i ? " today" : "") + (i === EL_LG.length - 1 ? " big" : "")), w = mk("span", "mx-lg-i");
      t.appendChild(mk("small", null, "Día " + (i + 1))); w.innerHTML = elCore(id, 26); t.appendChild(w); t.appendChild(mk("span", "q", "+" + q));
      if (i < done) t.appendChild(mk("i", "ck", "✓")); gr.appendChild(t);
    });
    card.appendChild(gr);
    if (due) { var cb = mk("button", "mx-btn", "Reclamar: " + EL_LG[s.lg.i] + " núcleos"); cb.type = "button"; cb.disabled = !!m.bk; cb.addEventListener("click", elLgClaim); card.appendChild(cb); }
    else card.appendChild(mk("p", "mx-note", "Volvé mañana para reclamar el día " + (s.lg.i + 1) + ": " + EL_LG[s.lg.i] + " núcleos."));
    wrap.appendChild(card);
    /* misiones diarias */
    wrap.appendChild(mk("div", "mx-sec", "Misiones diarias"));
    wrap.appendChild(mk("p", "mx-note", "Tres misiones que se renuevan todos los días a las 00:00. Cada una te da núcleos de tu elemento."));
    elMisDaily(c).forEach(function (k) { var d = EL_MD[k], key = "ed:" + c.dk + ":" + k; wrap.appendChild(elMisCard(d, d.g(c), !!s.cl[key], function () { elMisClaim(key, d); }, id)); });
    if (m.bk) wrap.appendChild(mk("p", "mx-note", "Estás en modo prueba: restablecé tu nivel real para reclamar."));
    box.appendChild(wrap);
  }
