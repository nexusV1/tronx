  /* ---------- Vinculación: cuenta de Google y próximas conexiones ----------
     Usa la misma sesión que el Foro. Abajo queda reservado el espacio "Próximamente" para lo que se sume. */
  var vcEl = null, vcBody = null;
  var VC_ICO = {
    acc: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-3.800 3.800-5.600 7.500-5.600s6.700 1.800 7.500 5.600"/></svg>',
    soon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.500l1.800 4.700 4.700 1.800-4.700 1.800L12 16.500l-1.800-4.700L5.500 10l4.700-1.800zM18.500 15.500l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>'
  };
  function vincIsOpen() { return !!vcEl && !vcEl.hidden; }
  function vincBuild() {
    if (vcEl) return;
    vcEl = fh("div", "foro vinc"); vcEl.id = "vinc"; vcEl.hidden = true; vcEl.setAttribute("role", "dialog"); vcEl.setAttribute("aria-modal", "true"); vcEl.setAttribute("aria-label", "Vinculación");
    var top = fh("header", "fo-top");
    top.appendChild(foroIcoBtn("fo-x", FO_ICO.back, "Volver", function () { closeLayer("vinc"); }));
    top.appendChild(fh("div", "fo-title", "Vinculación")); top.appendChild(fh("span", "fo-x fo-sp"));
    vcBody = fh("div", "fo-pbody");
    vcEl.appendChild(top); vcEl.appendChild(vcBody); document.body.appendChild(vcEl);
    registerLayer("vinc", function () { vcEl.hidden = true; });
  }
  function vincOpen() { vincBuild(); vincRender(); vcEl.hidden = false; pushLayer("vinc"); }
  function vincRender() {
    if (!vcBody) return;
    var b = vcBody; b.textContent = "";
    b.appendChild(fh("h4", "fo-sec", "Cuentas"));
    var card = fh("div", "vc-card"), head = fh("div", "vc-head"), ic = fh("span", "vc-ic"), tx = fh("div", "vc-tx"), st = fh("span", "vc-st"), chip = fh("span", "vc-chip off", "Desconectada");
    ic.innerHTML = VC_ICO.acc; head.appendChild(ic); tx.appendChild(fh("b", null, "Google")); tx.appendChild(st); head.appendChild(tx); head.appendChild(chip); card.appendChild(head);
    card.appendChild(fh("p", "vc-p", "Con tu cuenta de Google podés participar en el Foro: publicar, comentar y dar me gusta. Tus notas siguen guardadas solo en este teléfono."));
    var acts = fh("div", "vc-acts");
    if (!foroCfg()) {
      st.textContent = "No disponible por ahora"; chip.textContent = "Sin configurar";
    } else if (!foroS) {
      st.textContent = "Sin conectar";
      acts.appendChild(foroBtn("fo-go", "Conectar con Google", foroLogin));
    } else {
      st.textContent = foroName ? "Conectada como " + foroName : "Conectada"; chip.className = "vc-chip"; chip.textContent = "Conectada";
      if (!foroName) foroApi("GET", "/rest/v1/profiles?select=name&id=eq." + foroS.uid).then(function (r) { foroName = (r && r[0] && r[0].name) || ""; if (foroName && vincIsOpen()) st.textContent = "Conectada como " + foroName; }).catch(function () {});
      acts.appendChild(foroBtn("fo-go", "Abrir el Foro", function () { closeLayer("vinc"); setTimeout(foroOpen, 300); }));
      acts.appendChild(foroBtn("fo-go alt", "Desconectar", function () { foroSignOut(); vincRender(); toast("Cuenta de Google desconectada"); }));
    }
    if (acts.children.length) card.appendChild(acts);
    b.appendChild(card);
    b.appendChild(fh("h4", "fo-sec", "Próximamente"));
    var soon = fh("div", "vc-soon"), si = fh("span", "vc-ic");
    si.innerHTML = VC_ICO.soon; soon.appendChild(si);
    soon.appendChild(fh("b", null, "Nuevas formas de vincular"));
    soon.appendChild(fh("p", null, "Estamos preparando más conexiones para tu cuenta de Tronx. Las vas a encontrar acá."));
    soon.appendChild(fh("span", "vc-chip off", "Muy pronto"));
    b.appendChild(soon);
  }
  var mnLinkBtn = $("mnLink"); if (mnLinkBtn) mnLinkBtn.addEventListener("click", function () { closeMenuThen(vincOpen); });
