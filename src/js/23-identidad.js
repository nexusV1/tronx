  /* ---------- Identidad: placas de nombre, títulos, verificación del fundador y Sello Génesis ----------
     Placas y títulos son cosméticos: se compran, se ganan o se reclaman y se equipan desde el Inventario.
     La verificación, el Sello y los objetos del fundador son distintivos OFICIALES: dependen de un rol que solo
     asigna el servidor (tabla official_roles) y no se pueden comprar ni equipar sin ese rol. */
  var NP_LIST = [
    { id: "lunar", n: "Línea lunar", r: "Común", p: 200 },
    { id: "cristal", n: "Cristal", r: "Poco común", p: 450 },
    { id: "neon", n: "Neón", r: "Raro", p: 900 },
    { id: "pulso", n: "Pulso", r: "Raro", p: 1200, a: 1 },
    { id: "aurora", n: "Aurora", r: "Épico", p: 2600, a: 1 },
    { id: "circuito", n: "Circuito", r: "Épico", p: 3000, a: 1 },
    { id: "cosmos", n: "Cosmos", r: "Legendario", p: 6500, a: 1 },
    { id: "genesis", n: "Génesis", r: "Fundador", x: 1, a: 1, c: "#ffd25a" }
  ];
  var TT_LIST = [
    { id: "sonador", n: "Soñador", r: "Común", p: 150 },
    { id: "habito", n: "Hábito de hierro", r: "Poco común", ach: "s30" },
    { id: "voz", n: "Voz del Foro", r: "Poco común", ach: "fo_p10" },
    { id: "cartografo", n: "Cartógrafo estelar", r: "Poco común", p: 400 },
    { id: "cronista", n: "Cronista", r: "Raro", ach: "w50k" },
    { id: "alma", n: "Alma de la charla", r: "Raro", ach: "fo_c100" },
    { id: "brillante", n: "Mente brillante", r: "Raro", p: 1000 },
    { id: "tiempo", n: "Viajero del tiempo", r: "Épico", p: 2400, a: 1 },
    { id: "navideno", n: "Espíritu navideño", r: "Épico", cl: 1, a: 1 },
    { id: "leyenda", n: "Leyenda", r: "Legendario", p: 6000, a: 1 },
    { id: "fundador", n: "Fundador de Tronx", r: "Fundador", x: 1, a: 1, c: "#ffd25a" }
  ];
  function npById(id) { for (var i = 0; i < NP_LIST.length; i++) if (NP_LIST[i].id === id) return NP_LIST[i]; return null; }
  function ttById(id) { for (var i = 0; i < TT_LIST.length; i++) if (TT_LIST[i].id === id) return TT_LIST[i]; return null; }
  function idRc(d) { return d.c || mxRc(d.r, "#a9a6d8"); }

  /* ----- rol oficial: se lee del servidor y se guarda junto a la cuenta ----- */
  var ID_OFF = "tronx.foro.off";
  function idRole() {
    try { var v = (localStorage.getItem(ID_OFF) || "").split("|"); return foroS && v[0] === foroS.uid ? v[1] || "" : ""; } catch (e) { return ""; }
  }
  function idFounder() { return idRole() === "founder"; }
  function idOffSync() {
    if (!foroS) return;
    var uid = foroS.uid;
    foroApi("GET", "/rest/v1/profiles?select=official&id=eq." + uid).then(function (r) {
      var role = r && r[0] && r[0].official === "founder" ? "founder" : "", was = idRole();
      try { localStorage.setItem(ID_OFF, uid + "|" + role); } catch (e) { /* sin almacenamiento */ }
      if (role !== was) { try { renderProfile(); renderMenu(); } catch (e) { /* pantallas cerradas */ } if (typeof foroSyncSoon === "function") { foroCosSent = ""; foroSyncSoon(); } }
    }).catch(function () { /* sin conexión: queda lo último que dijo el servidor */ });
  }

  /* ----- lo que tengo y lo que llevo puesto ----- */
  function idOwned(kind, d) {
    if (!d) return false;
    if (d.x) return idFounder();
    try { return !!getMax().inv[(kind === "np" ? "np_" : "tt_") + d.id]; } catch (e) { return false; }
  }
  function idEqId(kind) {
    try { var m = getMax(), id = m.eq && m.eq[kind]; var d = kind === "np" ? npById(id) : ttById(id); return d && idOwned(kind, d) ? id : ""; } catch (e) { return ""; }
  }
  function idGrant(kind, id) {
    var d = kind === "np" ? npById(id) : ttById(id); if (!d || d.x) return false;
    var m = getMax(), k = (kind === "np" ? "np_" : "tt_") + id; if (m.inv[k]) return false;
    m.inv[k] = Date.now(); saveSettings(); return true;
  }
  function idOwn() {
    var m = getMax(), pin = m.eq && m.eq.pin;
    return { np: idEqId("np"), tt: idEqId("tt"), led: mxLedId(), pin: pin && m.pins && m.pins[pin] && mxPinById(pin) ? pin : "", off: idRole() };
  }
  /* de otra persona (Foro): las cosas exclusivas del fundador solo valen si el servidor la marca como fundadora */
  function idOther(pr) {
    if (!pr) return {};
    var off = pr.official === "founder" ? "founder" : "", np = foroCosOk(pr.nameplate) ? npById(pr.nameplate) : null, tt = foroCosOk(pr.title) ? ttById(pr.title) : null;
    return {
      np: np && (!np.x || off) ? np.id : "", tt: tt && (!tt.x || off) ? tt.id : "",
      led: foroCosOk(pr.led) && Object.prototype.hasOwnProperty.call(MX_LED, pr.led) ? pr.led : "", pin: foroCosOk(pr.pin) && mxPinById(pr.pin) ? pr.pin : "", off: off
    };
  }

  /* ----- dibujo: nombre dentro de su placa + pines + verificación ----- */
  function idVerifySvg(px) {
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="vfg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2a8"/><stop offset=".5" stop-color="#ffc83a"/><stop offset="1" stop-color="#d9891a"/></linearGradient></defs>'
      + '<path d="M12 1.6l2.6 1.9 3.2-.2 1 3 2.7 1.8-.9 3.1 .9 3.1-2.7 1.8-1 3-3.2-.2L12 22.4l-2.6-1.9-3.2.2-1-3-2.7-1.8.9-3.1-.9-3.1 2.7-1.8 1-3 3.2.2z" fill="url(#vfg)" stroke="#9a5d0f" stroke-width=".8" stroke-linejoin="round"/>'
      + '<path d="M7.6 12.3l3 3 5.9-6.3" fill="none" stroke="#5a3306" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function idVerify(px) {
    var b = el("button", "vfy"); b.type = "button"; b.setAttribute("aria-label", "Fundador oficial de Tronx"); b.innerHTML = idVerifySvg(px);
    b.addEventListener("click", function (e) { e.stopPropagation(); idInfo("verify"); });
    return b;
  }
  function idName(host, name, c, px) {
    host.textContent = ""; host.classList.remove("nm-led");
    var np = c.np ? npById(c.np) : null;
    var pl = el("span", "np" + (np ? " np-" + np.id + (np.a ? " np-a" : "") : " np-0")), t = el("span", "np-t"); t.textContent = name;
    if (c.led) mxLedApply(t, c.led);
    pl.appendChild(t); host.appendChild(pl);
    if (c.pin) { var sp = el("span", "nmpin"); sp.innerHTML = pinSvg(c.pin, px); sp.setAttribute("title", mxPinById(c.pin).n); host.appendChild(sp); }
    if (c.off === "founder") host.appendChild(idVerify(Math.max(16, Math.round(px * 0.95))));
  }
  var TT_CROWN = '<svg class="tt-i" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 16L1 5 7.5 10 12 1.5 16.5 10 23 5 22 16Z" fill="#E89B08" stroke="#783400" stroke-width=".9" stroke-linejoin="round"/><path d="M2 16L1 5 7.5 10 6 16Z" fill="#FFE078"/><path d="M12 1.5L16.5 10 15 16 12 16Z" fill="#A65300"/><path d="M12 1.5L7.5 10 9 16 12 16Z" fill="#FFB522"/><path d="M22 16L23 5 16.5 10 18 16Z" fill="#A65300"/><path d="M12 8.2L14.2 11.4 12 14.6 9.8 11.4Z" fill="#E040FF" stroke="#FFF1B0" stroke-width=".7" stroke-linejoin="round"/><path d="M12 8.2L9.8 11.4 12 11.4Z" fill="#F8C4FF"/><rect x="2" y="16.6" width="20" height="2.6" rx=".8" fill="#FFB522" stroke="#783400" stroke-width=".9"/><path d="M3 17.4H21" stroke="#FFF1B0" stroke-width=".6"/></svg>';
  function idTitle(id) {
    var d = id && ttById(id); if (!d) return null;
    var s = el("div", "tt tt-" + d.id + (d.a ? " tt-a" : "")), t = el("span", "tt-t"); t.textContent = d.n;
    if (d.id === "fundador") { s.innerHTML = TT_CROWN; s.appendChild(t); } else s.appendChild(t);
    return s;
  }

  /* ----- Sello Génesis (distintivo independiente, extremo derecho de la cabecera) ----- */
  function idSealSvg() {
    var T = "M24 22H72Q75 22 75 25V35Q75 38 72 38H56V74Q56 77 53 77H43Q40 77 40 74V38H24Q21 38 21 35V25Q21 22 24 22Z",
      TL = "M24 22H48V77H43Q40 77 40 74V38H24Q21 38 21 35V25Q21 22 24 22Z",
      TR = "M48 22H72Q75 22 75 25V35Q75 38 72 38H56V74Q56 77 53 77H48Z",
      A1 = "M4 54A44 16 0 0 0 92 54", A2 = "M8 54A40 12 0 0 0 88 54", A0 = "M6 54A42 14 0 0 0 90 54";
    return '<svg viewBox="0 0 96 96" width="100%" height="100%" aria-hidden="true" focusable="false"><defs>'
      + '<linearGradient id="sgG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B0"/><stop offset=".28" stop-color="#FFB522"/><stop offset=".5" stop-color="#A65300"/><stop offset=".72" stop-color="#E89B08"/><stop offset="1" stop-color="#783400"/></linearGradient>'
      + '<linearGradient id="sgL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8C4FF"/><stop offset=".4" stop-color="#E040FF"/><stop offset="1" stop-color="#8500FF"/></linearGradient>'
      + '<linearGradient id="sgD" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8500FF"/><stop offset=".6" stop-color="#7900E8"/><stop offset="1" stop-color="#310064"/></linearGradient>'
      + '<linearGradient id="sgR" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E040FF"/><stop offset=".5" stop-color="#8500FF"/><stop offset="1" stop-color="#E040FF"/></linearGradient>'
      + '<radialGradient id="sgH"><stop offset="0" stop-color="#E040FF" stop-opacity=".55"/><stop offset=".6" stop-color="#8500FF" stop-opacity=".2"/><stop offset="1" stop-color="#8500FF" stop-opacity="0"/></radialGradient>'
      + '<clipPath id="sgC"><path d="' + T + '"/></clipPath></defs>'
      + '<circle class="sg-hz" cx="48" cy="50" r="46" fill="url(#sgH)"/>'
      + '<g transform="rotate(-16 48 54)"><path d="' + A0 + '" fill="none" stroke="#8500FF" stroke-opacity=".5" stroke-width="3.4" stroke-linecap="round"/><path d="' + A1 + '" fill="none" stroke="url(#sgG)" stroke-width=".7" stroke-opacity=".7"/><path d="' + A2 + '" fill="none" stroke="url(#sgG)" stroke-width=".7" stroke-opacity=".7"/></g>'
      + '<g class="sg-t"><path d="' + T + '" transform="translate(3.2 4.4)" fill="#1c0640"/><path d="' + TL + '" fill="url(#sgL)"/><path d="' + TR + '" fill="url(#sgD)"/>'
      + '<path d="M24 23.2H72" stroke="#fff" stroke-opacity=".8" stroke-width="1.4" stroke-linecap="round"/><path d="M42.4 40V74" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" stroke-linecap="round"/><path d="M48 22V77" stroke="#310064" stroke-opacity=".55" stroke-width=".9"/><path d="M48 38L56 38 48 46Z" fill="#310064" fill-opacity=".5"/>'
      + '<g clip-path="url(#sgC)"><g transform="rotate(20 48 48)"><rect class="sg-gl" x="-30" y="0" width="12" height="96" fill="#fff" opacity=".65"/></g></g>'
      + '<path d="' + T + '" fill="none" stroke="url(#sgG)" stroke-width="2.2" stroke-linejoin="round"/><path d="' + T + '" fill="none" stroke="#FFF1B0" stroke-width=".4" stroke-opacity=".8" stroke-linejoin="round" transform="translate(0 -.4)"/>'
      + '<g class="sg-gem"><path d="M48 24L54 30.4 48 36.8 42 30.4Z" fill="#E040FF" stroke="url(#sgG)" stroke-width="1.3" stroke-linejoin="round"/><path d="M48 25.8L52 30.4 48 35 44 30.4Z" fill="#310064"/><path d="M48 25.8L44 30.4 48 30.4Z" fill="#F8C4FF"/><path d="M48 30.4L52 30.4 48 35Z" fill="#8500FF"/></g></g>'
      + '<g transform="rotate(-16 48 54)"><path d="' + A0 + '" fill="none" stroke="url(#sgR)" stroke-width="3.4" stroke-linecap="round"/><path d="' + A1 + '" fill="none" stroke="url(#sgG)" stroke-width=".8"/><path d="' + A2 + '" fill="none" stroke="url(#sgG)" stroke-width=".8"/><path class="sg-hl" d="' + A0 + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" pathLength="100" stroke-dasharray="8 92"/></g>'
      + '<path class="sg-tw" d="M12 20L13.4 15.6 14.8 20 19.2 21.4 14.8 22.8 13.4 27.2 12 22.8 7.6 21.4Z" fill="#FFF1B0"/><path class="sg-tw d2" d="M82 14L83 11 84 14 87 15 84 16 83 19 82 16 79 15Z" fill="#F8C4FF"/><path class="sg-tw d3" d="M48 3L49 6 52 7 49 8 48 11 47 8 44 7 47 6Z" fill="#FFE078"/><circle class="sg-tw d3" cx="85" cy="70" r="1.6" fill="#E040FF"/><circle class="sg-tw d4" cx="12" cy="76" r="1.3" fill="#fff"/></svg>';
  }
  function idSealPaint() {
    var s = $("pfSeal"); if (!s) return;
    var on = idFounder(); s.hidden = !on; if (!on) { s.textContent = ""; return; }
    if (!s.firstChild) { s.innerHTML = idSealSvg(); s.setAttribute("aria-label", "Sello Génesis"); }
  }

  /* ----- ventana informativa (verificación y Sello) ----- */
  var idInEl = null;
  function idInClose() { if (idInEl) { idInEl.remove(); idInEl = null; } }
  registerLayer("idin", idInClose);
  function idInfo(kind) {
    idInClose();
    var seal = kind === "seal", ov = fh("div", "idin"), c = fh("div", "idin-c");
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", seal ? "Sello Génesis" : "Fundador oficial de Tronx");
    var ic = fh("div", "idin-i"); ic.innerHTML = seal ? idSealSvg() : idVerifySvg(64); c.appendChild(ic);
    c.appendChild(fh("b", "idin-n", seal ? "Sello Génesis" : "Fundador oficial de Tronx"));
    c.appendChild(fh("p", null, seal
      ? "Es el emblema del origen de Tronx. Es un distintivo oficial del fundador: no es un pin, un título ni un marco, y no se puede comprar ni conseguir de otra forma."
      : "Esta insignia dorada identifica al creador y fundador de Tronx. La asigna el servidor a la cuenta oficial: no se puede comprar, ganar ni copiar."));
    var b = fh("button", "idin-b", "Entendido"); b.type = "button"; b.addEventListener("click", function () { closeLayer("idin"); }); c.appendChild(b);
    ov.appendChild(c); ov.addEventListener("click", function (e) { if (e.target === ov) closeLayer("idin"); });
    document.body.appendChild(ov); idInEl = ov; pushLayer("idin");
  }
  var pfSealBtn = $("pfSeal"); if (pfSealBtn) pfSealBtn.addEventListener("click", function () { idInfo("seal"); });

  /* ----- cabecera del perfil: nombre + placa + pines + verificación, título y descripción ----- */
  function idPaintHeader(p) {
    var c = idOwn(), host = $("pfNameOut");
    idName(host, p.name || "Explorador", c, 22);
    var tt = $("pfTitle"); tt.textContent = ""; var t = idTitle(c.tt); tt.hidden = !t; if (t) tt.appendChild(t);
    idSealPaint();
  }

  /* ----- Foro: debajo del nombre va el título ----- */
  function idForoWho(who, nameEl, nm, pr, px) {
    var c = idOther(pr); idName(nameEl, nm, c, px);
    var t = idTitle(c.tt); if (t) { t.classList.add("sm"); who.appendChild(t); }
  }

  /* ----- se ganan: logros con título ----- */
  function idAchGrant(achId, quiet) {
    TT_LIST.forEach(function (d) {
      if (d.ach === achId && idGrant("tt", d.id) && !quiet && typeof toast === "function") toast("Título conseguido: " + d.n);
    });
  }
  function idAchSweep() { try { Object.keys(settings.ach || {}).forEach(function (k) { if (settings.ach[k]) idAchGrant(k, true); }); } catch (e) { /* sin logros */ } }

  /* ----- Tienda: Placas y Títulos ----- */
  function idPreviewNp(d, name) {
    var s = el("span", "id-pv"); idName(s, name, { np: d.id, led: "", pin: "", off: "" }, 14); return s;
  }
  function idShop(box, m, kind, test) {
    var LST = kind === "np" ? NP_LIST : TT_LIST, nm = getProfile().name || "Explorador";
    var hd = el("div", "mx-fam"); var b0 = el("b"); b0.textContent = kind === "np" ? "Placas de nombre" : "Títulos"; hd.appendChild(b0);
    var cnt = el("span"); cnt.textContent = LST.filter(function (d) { return !d.x; }).length + (kind === "np" ? " placas" : " títulos"); hd.appendChild(cnt); box.appendChild(hd);
    var gr = el("div", "id-sg");
    LST.filter(function (d) { return !d.x; }).forEach(function (d) {
      var own = idOwn_(kind, d), on = idEqId(kind) === d.id, card = el("div", "id-sc"); card.style.setProperty("--rc", idRc(d));
      var pv = el("div", "id-sp");
      if (kind === "np") pv.appendChild(idPreviewNp(d, nm)); else { var tt = idTitle(d.id); pv.appendChild(tt); }
      card.appendChild(pv);
      var n = el("b"); n.textContent = d.n; card.appendChild(n);
      var r = el("span", "id-sr"); r.textContent = d.r + (d.a ? " · animado" : ""); r.style.color = idRc(d); card.appendChild(r);
      var btn = el("button", "mx-btn id-sb"); btn.type = "button";
      if (on) { btn.textContent = "Equipado ✓"; btn.disabled = true; }
      else if (own) { btn.textContent = "Equipar"; btn.addEventListener("click", function () { m.eq[kind] = d.id; maxSave(); toast((kind === "np" ? "Placa equipada: " : "Título equipado: ") + d.n); try { renderProfile(); renderMenu(); } catch (e) { /* cerradas */ } mxRender(); }); }
      else if (d.ach) { var a = ACH.filter(function (q) { return q.id === d.ach; })[0]; btn.textContent = "Logro: " + (a ? a.n : "secreto"); btn.disabled = true; }
      else if (d.cl) {
        var hoy = new Date(), esNav = hoy.getMonth() === 11 && hoy.getDate() === 25;
        btn.textContent = esNav ? "Reclamar" : "Se reclama el 25 de diciembre"; btn.disabled = !esNav;
        btn.addEventListener("click", function () { if (m.bk) return; idGrant(kind, d.id); m.eq[kind] = d.id; maxSave(); toast("Título conseguido: " + d.n); mxRender(); });
      } else {
        btn.textContent = "Comprar · ⭐ " + fmtMx(d.p); btn.disabled = test || m.stars < d.p;
        btn.addEventListener("click", function () {
          if (m.bk || m.stars < d.p) return; m.stars -= d.p; m.inv[(kind === "np" ? "np_" : "tt_") + d.id] = Date.now(); m.eq[kind] = d.id; maxSave();
          toast((kind === "np" ? "Placa conseguida: " : "Título conseguido: ") + d.n); try { renderProfile(); renderMenu(); } catch (e) { /* cerradas */ } mxRender();
        });
      }
      card.appendChild(btn); gr.appendChild(card);
    });
    box.appendChild(gr);
    var note = el("p", "mx-note"); note.textContent = (kind === "np" ? "La placa envuelve tu nombre. " : "El título aparece debajo de tu nombre y también en el Foro. ") + "Tus estrellas: " + fmtMx(m.stars) + " ⭐"; box.appendChild(note);
  }
  function idOwn_(kind, d) { return idOwned(kind, d); }

  /* ----- Inventario: pestañas Placas y Títulos ----- */
  function idInvTiles(gr, kind, prof) {
    var LST = kind === "np" ? NP_LIST : TT_LIST, cur = idEqId(kind);
    LST.filter(function (d) { return idOwned(kind, d); }).forEach(function (d) {
      var on = cur === d.id, t = ivTile(on, d.n, d.r, idRc(d), function () { ivEquip(kind, on ? "" : d.id, on ? (kind === "np" ? "Placa quitada" : "Título quitado") : (kind === "np" ? "Placa equipada: " : "Título equipado: ") + d.n); });
      if (kind === "np") t.box.appendChild(idPreviewNp(d, prof.name || "Explorador")); else { var tt = idTitle(d.id); t.box.appendChild(tt); }
      t.b.classList.add("wide"); gr.appendChild(t.b);
    });
  }

  (function () { idAchSweep(); if (foroS) setTimeout(idOffSync, 1500); })();
