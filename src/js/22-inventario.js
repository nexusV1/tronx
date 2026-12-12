  /* ---------- Inventario: marcos, pines y luces de nombre que ya conseguiste ----------
     Acá se equipan y se quitan. Las compras y los premios siguen en la Tienda y en los sobres. */
  var ivEl = null, ivBody = null, ivTab = "fr";
  function ivBuild() {
    if (ivEl) return;
    ivEl = fh("div", "foro inv"); ivEl.id = "inv"; ivEl.hidden = true; ivEl.setAttribute("role", "dialog"); ivEl.setAttribute("aria-modal", "true"); ivEl.setAttribute("aria-label", "Inventario");
    var top = fh("header", "fo-top");
    top.appendChild(foroIcoBtn("fo-x", FO_ICO.back, "Volver", function () { closeLayer("inv"); }));
    top.appendChild(fh("div", "fo-title", "Inventario")); top.appendChild(fh("span", "fo-x fo-sp"));
    ivBody = fh("div", "fo-pbody");
    ivEl.appendChild(top); ivEl.appendChild(ivBody); document.body.appendChild(ivEl);
    registerLayer("inv", function () { ivEl.hidden = true; });
  }
  function ivOpen() { ivBuild(); ivRender(); ivEl.hidden = false; pushLayer("inv"); }
  function ivEquip(slot, id, msg) {
    var m = getMax(); m.eq[slot] = id; saveSettings();
    toast(msg); try { renderProfile(); renderMenu(); } catch (e) { /* pantallas cerradas */ }
    ivRender();
  }
  function ivTile(on, nm, rar, rc, onTap) {
    var b = fh("button", "iv-t" + (on ? " on" : "")); b.type = "button"; b.style.setProperty("--rc", rc || "#8f93c8");
    var box = fh("span", "iv-tb"); b.appendChild(box); b.appendChild(fh("b", null, nm));
    b.appendChild(fh("small", null, on ? "Equipado" : rar || "")); b.addEventListener("click", onTap);
    return { b: b, box: box };
  }
  function ivRender() {
    if (!ivBody) return;
    var m = getMax(), prof = getProfile(), b = ivBody; b.textContent = "";
    /* vista previa: así te ven en el perfil y en el Foro */
    var pv = fh("div", "iv-pv"), pw = fh("div", "iv-pw"), pa = fh("span", "iv-pa"), nm = fh("div", "iv-nm");
    paintAvatar(pa, prof); pw.appendChild(pa); pv.appendChild(pw);
    var nn = fh("span", "iv-name"); nm.appendChild(nn); pv.appendChild(nm);
    idName(nn, prof.name || "Explorador", idOwn(), 20); var ttp = idTitle(idEqId("tt")); if (ttp) { ttp.classList.add("sm"); pv.appendChild(ttp); } b.appendChild(pv);
    frApply(pw, pa, frEq() || "", 92);
    var chips = fh("div", "iv-chips");
    var frs = FR_LIST.filter(function (f) { return f.fx ? idFounder() : !!m.inv[f.id]; });
    var pns = MX_PINS.filter(function (q) { return !!m.pins[q.id]; });
    var lds = Object.keys(MX_LED).filter(function (k) { return !!m.inv["led_" + k]; });
    var nps = NP_LIST.filter(function (d) { return idOwned("np", d); }), tts = TT_LIST.filter(function (d) { return idOwned("tt", d); });
    [["fr", "Marcos", frs.length], ["np", "Placas", nps.length], ["tt", "Títulos", tts.length], ["pn", "Pines", pns.length], ["ld", "Luces", lds.length], ["pk", "Sobres", mxPkList(m).length]].forEach(function (t) {
      var c = fh("button", null, t[1] + " · " + t[2]); c.type = "button"; c.setAttribute("aria-pressed", t[0] === ivTab ? "true" : "false");
      c.addEventListener("click", function () { ivTab = t[0]; ivRender(); }); chips.appendChild(c);
    });
    b.appendChild(chips);
    var gr = fh("div", "iv-g");
    if (ivTab === "fr") {
      var none = ivTile(!frEq(), "Sin marco", "", "#8f93c8", function () { ivEquip("frame", "", "Marco quitado"); });
      none.box.appendChild(fh("span", "iv-x", "–")); if (frs.length) gr.appendChild(none.b);
      frs.forEach(function (f) {
        var on = frEq() === f.id, t = ivTile(on, f.n, f.r, mxRc(f.r, f.c), function () { ivEquip("frame", on ? "" : f.id, on ? "Marco quitado" : "Marco equipado: " + f.n); });
        var a2 = fh("span", "iv-ta"); paintAvatar(a2, prof); t.box.appendChild(a2); frApply(t.box, a2, f.id, 52); gr.appendChild(t.b);
      });
    } else if (ivTab === "pk") {
      var pkl = mxPkList(m);
      gr.className = "mx-pkl";
      pkl.forEach(function (pk, qi) {
        var c = fh("button", "mx-pkcard"); c.type = "button"; c.setAttribute("aria-label", "Abrir sobre de " + pk.s + (pk.s === 1 ? " estrella" : " estrellas"));
        var w = fh("div"); w.innerHTML = mxPkSvg(pk.s, pk.mi ? "mi" : ""); c.appendChild(w.firstChild); c.appendChild(fh("b", null, pk.mi ? "Mítico" : pk.s + (pk.s === 1 ? " estrella" : " estrellas")));
        c.addEventListener("click", function () { if (m.bk) { toast("Estás en modo prueba: restablecé tu nivel real para abrir sobres"); return; } mxPkHost = ivEl; mxPkAfter = function () { mxPkHost = null; mxPkAfter = null; ivRender(); try { renderMenu(); renderProfile(); } catch (e) { } }; mxPkOpenUi(qi); });
        gr.appendChild(c);
      });
      if (pkl.length) { var ft = fh("p", "mx-note", "Cada sobre puede traer estrellas, XP, un pin y el marco GTA VI. Probabilidad del marco por sobre: 1★ " + String(MX_PK.tiers[1].fp).replace(".", ",") + " %, 2★ " + String(MX_PK.tiers[2].fp).replace(".", ",") + " %, 3★ " + String(MX_PK.tiers[3].fp).replace(".", ",") + " %, 4★ " + String(MX_PK.tiers[4].fp).replace(".", ",") + " %, 5★ " + String(MX_PK.tiers[5].fp).replace(".", ",") + " %, 6★ " + String(MX_PK.tiers[6].fp).replace(".", ",") + " %.");
        ft.style.cssText = "grid-column:1/-1;margin:8px 4px 0"; gr.appendChild(ft); }
    } else if (ivTab === "np" || ivTab === "tt") {
      idInvTiles(gr, ivTab, prof);
    } else if (ivTab === "pn") {
      pns.forEach(function (q) {
        var on = m.eq.pin === q.id, t = ivTile(on, q.n, q.r, mxRc(q.r, "#8f93c8"), function () { ivEquip("pin", on ? "" : q.id, on ? "Pin quitado" : "Pin equipado: " + q.n); });
        t.box.innerHTML = pinSvg(q.id, 56); gr.appendChild(t.b);
      });
    } else {
      lds.forEach(function (k) {
        var on = mxLedId() === k, d = MX_LED[k], t = ivTile(on, d.n, "Luz de nombre", d.c[0], function () { ivEquip("led", on ? "" : k, on ? "Luz quitada" : "Luz equipada: " + d.n); });
        var s = fh("span", "iv-ln", prof.name || "Explorador"); mxLedApply(s, k); t.box.appendChild(s); gr.appendChild(t.b);
      });
    }
    if (!gr.children.length) {
      var em = fh("div", "iv-em");
      em.appendChild(fh("b", null, ivTab === "fr" ? "Todavía no tenés marcos" : ivTab === "np" ? "Todavía no tenés placas de nombre" : ivTab === "tt" ? "Todavía no tenés títulos" : ivTab === "pk" ? "No tenés sobres" : ivTab === "pn" ? "Todavía no tenés pines" : "Todavía no tenés luces de nombre"));
      em.appendChild(fh("p", null, ivTab === "fr" ? "Conseguilos en la Tienda de MAX, en los sobres o iniciando sesión en el Foro." : ivTab === "np" ? "Se compran en la Tienda de MAX, en la pestaña Placas." : ivTab === "tt" ? "Se compran en la Tienda de MAX o se ganan con logros." : ivTab === "pn" ? "Aparecen al abrir sobres." : ivTab === "pk" ? "Los sobres que tengas se abren desde acá." : "Eran del evento GTA VI y ya no se consiguen."));
      gr.appendChild(em); gr.className = "iv-g emp";
    }
    b.appendChild(gr);
    if (ivTab !== "pk") b.appendChild(fh("p", "iv-note", "Tocá un objeto para equiparlo y tocalo de nuevo para quitarlo. Lo que equipás se ve en tu perfil, en el menú y en el Foro."));
  }
  /* ---------- aviso animado al conseguir un marco ---------- */
  var ivRw = null;
  function ivRewardClose() { if (ivRw) { ivRw.remove(); ivRw = null; } }
  function ivReward(id) {
    var f = frById(id); if (!f) return;
    ivRewardClose();
    var m = getMax(), prof = getProfile(), calm = false; try { calm = calmOn(); } catch (e) { /* sin modo calmo */ }
    var ov = fh("div", "ivr"), card = fh("div", "ivr-c"); ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Marco conseguido");
    card.style.setProperty("--rc", mxRc(f.r, f.c));
    card.appendChild(fh("div", "ivr-k", "¡Marco nuevo!"));
    var st = fh("div", "ivr-st");
    if (!calm) for (var i = 0; i < 22; i++) {
      var p = fh("i", "ivr-p"), ang = (i / 22) * 6.2832 + (i % 3) * .2, dist = 90 + (i * 37 % 60);
      p.style.setProperty("--x", Math.round(Math.cos(ang) * dist) + "px"); p.style.setProperty("--y", Math.round(Math.sin(ang) * dist) + "px");
      p.style.setProperty("--d", (i % 6) * 40 + "ms"); p.style.background = ["#6d4dff", "#2fb8ff", "#ff5fcf", "#34e0b4", "#ffd25a", "#fff"][i % 6]; st.appendChild(p);
    }
    var pw = fh("div", "ivr-pw"), pa = fh("span", "iv-pa ivr-pa"); paintAvatar(pa, prof); pw.appendChild(pa); st.appendChild(pw); card.appendChild(st);
    card.appendChild(fh("b", "ivr-n", f.n));
    var rr = fh("span", "ivr-r", f.r); rr.style.color = mxRc(f.r, f.c); card.appendChild(rr);
    card.appendChild(fh("p", "ivr-d", "Lo conseguiste por iniciar sesión con Google y entrar al Foro. Lo vas a ver en tu Inventario."));
    var acts = fh("div", "ivr-a"), eq = frEq() === id;
    var b1 = fh("button", "ivr-b", eq ? "Listo" : "Equipar"); b1.type = "button";
    b1.addEventListener("click", function () { if (!eq) { m.eq.frame = id; saveSettings(); toast("Marco equipado: " + f.n); try { renderProfile(); renderMenu(); } catch (e) { /* cerradas */ } } closeLayer("ivr"); });
    var b2 = fh("button", "ivr-b alt", "Ver inventario"); b2.type = "button"; b2.addEventListener("click", function () { closeLayer("ivr"); setTimeout(ivOpen, 250); });
    acts.appendChild(b1); acts.appendChild(b2); card.appendChild(acts); ov.appendChild(card); document.body.appendChild(ov); ivRw = ov;
    pushLayer("ivr");
    frApply(pw, pa, id, 120);
  }
  registerLayer("ivr", ivRewardClose);
  var mnInvBtn = $("mnInv"); if (mnInvBtn) mnInvBtn.addEventListener("click", function () { closeMenuThen(ivOpen); });
