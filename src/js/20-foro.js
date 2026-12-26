  /* ---------- foro (Supabase) ----------
     Notas, stickers e imágenes compartidos entre usuarios. Habla con Supabase por fetch (sin librerías) y entra con Google por PKCE.
     La dirección y la clave pública del proyecto se escriben en www/js/foro-config.js. Pasos completos en SETUP-FORO.md.
     Todo lo que viene de otros usuarios se pinta con textContent: nunca se interpreta como HTML. */
  var FORO_REDIRECT = "com.tronx.notas://foro-auth";
  var FS_KEY = "tronx.foro.session", FP_KEY = "tronx.foro.pkce";
  var FORO_PHOTO_RE = /^[0-9a-f-]{36}\/a[0-9a-z]{1,12}\.jpg$/;
  var FORO_PATH_RE = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(png|jpg|webp)$/;
  var foroS = null, foroName = "", foroHandle = "", foroEl = null, foroTab = "all", foroSort = "new", foroQ = "", foroPosts = [], foroLiked = {}, foroEnd = false, foroBusy = false, foroTok = 0, foroPanelOn = false, foroUrls = [], foroRefreshing = null;
  try { foroS = JSON.parse(lsGet(FS_KEY) || "null"); } catch { foroS = null; }
  if (!foroS || !foroS.at || !foroS.rt || !foroS.uid) foroS = null;

  function foroCfg() { var c = window.TRONX_FORO || {}; return typeof c.url === "string" && /^https:\/\/[^\/\s]+$/.test(c.url) && typeof c.key === "string" && c.key ? c : null; }
  function foroNative() { var cap = window.Capacitor; return !!(cap && cap.isNativePlatform && cap.isNativePlatform()); }
  function fh(tag, cls, txt) { var e = el(tag, cls); if (txt != null) e.textContent = txt; return e; }
  function foroBtn(cls, txt, fn) { var b = fh("button", cls, txt); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; }
  function foroErr(status, msg) { var e = new Error(msg); e.status = status; return e; }
  function foroUuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function foroAgo(iso) {
    var t = Date.parse(iso); if (!t) return "";
    var s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "ahora"; if (s < 3600) return "hace " + Math.floor(s / 60) + " min"; if (s < 86400) return "hace " + Math.floor(s / 3600) + " h"; if (s < 604800) return "hace " + Math.floor(s / 86400) + " d";
    return new Date(t).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  }
  function foroPhotoUrl(path) { var c = foroCfg(); return c && typeof path === "string" && FORO_PHOTO_RE.test(path) ? c.url + "/storage/v1/object/public/foro/" + path : ""; }
  function foroMedia(path) { var c = foroCfg(); return c && typeof path === "string" && FORO_PATH_RE.test(path) ? c.url + "/storage/v1/object/public/foro/" + path : ""; }

  /* ---------- contadores para los logros ---------- */
  function foStats() { if (!settings.foro || typeof settings.foro !== "object" || Array.isArray(settings.foro)) settings.foro = {}; return settings.foro; }
  function foStatDone() { try { achCheck(false); saveSettings(); } catch (e) { /* logros no disponibles */ } }
  function foStat(k, n) { var f = foStats(); f[k] = (+f[k] || 0) + (n || 1); foStatDone(); }
  function foStatMax(k, n) { var f = foStats(); n = Math.floor(+n) || 0; if (n > (+f[k] || 0)) { f[k] = n; foStatDone(); } }
  function foStatOnce(k) { var f = foStats(); if (!f[k]) { f[k] = Date.now(); foStatDone(); } }
  function foStatDay() { var f = foStats(), d = new Date(), k = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); if (!f.d || typeof f.d !== "object") f.d = {}; if (!f.d[k]) { var ks = Object.keys(f.d); if (ks.length > 60) delete f.d[ks[0]]; f.d[k] = 1; foStatDone(); } }
  function foStatPost(kind, t, body, hasImg) {
    var f = foStats(), d = new Date(), h = d.getHours(), m = d.getMonth() + 1, dd = d.getDate(), txt = (t + " " + body);
    f.p = (+f.p || 0) + 1;
    if (kind === "note") f.pn = (+f.pn || 0) + 1; else if (kind === "sticker") f.ps = (+f.ps || 0) + 1;
    if (kind === "image" || (kind === "text" && hasImg)) f.pi = (+f.pi || 0) + 1;
    if (h < 5) f.fn = (+f.fn || 0) + 1;
    if ((m === 12 && (dd === 24 || dd === 25 || dd === 31)) || (m === 1 && dd === 1)) f.fh = (+f.fh || 0) + 1;
    if (body.length >= 4000) f.pg = (+f.pg || 0) + 1;
    if (/tronx/i.test(txt)) f.tx = (+f.tx || 0) + 1;
    try { var mx = getMax(), e = mx.eq || {}; if (frEq() && e.pin && mxPinById(e.pin) && mxLedId()) f.fs = (+f.fs || 0) + 1; } catch (er) { /* sin equipo */ }
    foStatDone();
  }

  /* ---------- sesión ---------- */
  function foroSave(r) {
    if (!r || !r.access_token || !r.refresh_token || !r.user || !r.user.id) throw foroErr(0, "Respuesta inválida");
    abcySrvTok(r);
    foroS = { at: r.access_token, rt: r.refresh_token, exp: Date.now() + (Number(r.expires_in) || 3600) * 1000, uid: String(r.user.id) };
    lsSet(FS_KEY, JSON.stringify(foroS));
  }
  function foroSignOut() {
    var c = foroCfg(); if (c && foroS) fetch(c.url + "/auth/v1/logout", { method: "POST", headers: { apikey: c.key, Authorization: "Bearer " + foroS.at } }).catch(function () {});
    foroOut();
  }
  function foroOut() { foroS = null; foroOffAsked = false; foroName = ""; foroHandle = ""; foroPosts = []; foroLiked = {}; try { localStorage.removeItem(FS_KEY); } catch { /* sin acceso */ } }
  function foroParse(r) {
    abcySrvDate(r);   /* hora del servidor para el calendario del marco Absoluto Infinito */
    return r.text().then(function (t) {
      var j = null; try { j = t ? JSON.parse(t) : null; } catch { j = null; }
      if (!r.ok) throw foroErr(r.status, (j && (j.message || j.msg || j.error_description || j.error)) || "Error " + r.status);
      return j;
    });
  }
  function foroNet(p) { return p.catch(function (e) { if (e && e.status != null) throw e; throw foroErr(0, "Sin conexión. Probá de nuevo"); }); }
  function foroRefresh() {
    if (foroRefreshing) return foroRefreshing;
    var c = foroCfg(); if (!c || !foroS) return Promise.reject(foroErr(401, "Iniciá sesión"));
    foroRefreshing = foroNet(fetch(c.url + "/auth/v1/token?grant_type=refresh_token", { method: "POST", headers: { apikey: c.key, "Content-Type": "application/json" }, body: JSON.stringify({ refresh_token: foroS.rt }) }).then(foroParse)).then(foroSave).catch(function (e) {
      if (e.status === 400 || e.status === 401) { foroOut(); foroRender(); }
      throw e;
    }).then(function () { foroRefreshing = null; }, function (e) { foroRefreshing = null; throw e; });
    return foroRefreshing;
  }
  function foroApi(method, path, body, extra) {
    var c = foroCfg(); if (!c) return Promise.reject(foroErr(0, "El foro todavía no está configurado"));
    if (!foroS) return Promise.reject(foroErr(401, "Iniciá sesión"));
    return (foroS.exp - Date.now() > 60000 ? Promise.resolve() : foroRefresh()).then(function () {
      var h = Object.assign({ apikey: c.key, Authorization: "Bearer " + foroS.at }, extra || {}), init = { method: method, headers: h };
      if (body !== undefined) { if (body instanceof Blob) init.body = body; else { init.body = JSON.stringify(body); h["Content-Type"] = "application/json"; } }
      return foroNet(fetch(c.url + path, init).then(foroParse));
    });
  }

  /* ---------- entrar con Google (PKCE) ---------- */
  function b64u(buf) { return b64(buf).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function foroRedirectUrl() { return foroNative() ? FORO_REDIRECT : location.origin + location.pathname; }
  function foroLogin() {
    var c = foroCfg(); if (!c) return;
    if (!(window.crypto && crypto.subtle && window.TextEncoder)) { toast("Este dispositivo no permite iniciar sesión"); return; }
    var rnd = crypto.getRandomValues(new Uint8Array(48)), ver = b64u(rnd);
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(ver)).then(function (d) {
      lsSet(FP_KEY, ver);
      var url = c.url + "/auth/v1/authorize?provider=google&redirect_to=" + encodeURIComponent(foroRedirectUrl()) + "&code_challenge=" + b64u(d) + "&code_challenge_method=s256";
      var br = capPlugin("Browser");
      if (br && br.open) br.open({ url: url }).catch(function () { window.location.href = url; }); else window.location.href = url;
    }).catch(function () { toast("No se pudo iniciar el acceso con Google"); });
  }
  function foroExchange(code, ver) {
    var c = foroCfg(); if (!c) return;
    foroNet(fetch(c.url + "/auth/v1/token?grant_type=pkce", { method: "POST", headers: { apikey: c.key, "Content-Type": "application/json" }, body: JSON.stringify({ auth_code: code, code_verifier: ver }) }).then(foroParse)).then(function (r) {
      foroSave(r); try { var f0 = foStats(); if (!f0.g) f0.g = Date.now(); f0.li = (+f0.li || 0) + 1; foStatDone(); } catch (e) { /* sin logros */ }
      var br = capPlugin("Browser"); if (br && br.close) { try { br.close().catch(function () {}); } catch { /* no hace falta */ } }
      if (document.getElementById("splash") && window.TronxUniverse && TronxUniverse.enter) { TronxUniverse.enter(); setTimeout(function () { foroOpen(); }, 1500); }
      else if (vincIsOpen()) vincRender(); else if (!foroEl || foroEl.hidden) foroOpen(); else foroRender();
      toast("Sesión iniciada");
    }).catch(function (e) { toast("No se pudo iniciar sesión: " + e.message); });
  }
  function foroAuthUrl(u) {
    if (typeof u !== "string" || u.indexOf(FORO_REDIRECT) !== 0) return;
    var q = (u.split("?")[1] || "").split("#")[0], p = new URLSearchParams(q), code = p.get("code"), ver = lsGet(FP_KEY);
    try { localStorage.removeItem(FP_KEY); } catch { /* sin acceso */ }
    if (!code || !ver) { toast(p.get("error_description") || "No se pudo iniciar sesión"); return; }
    foroExchange(code, ver);
  }
  (function () {
    var ap = capPlugin("App");
    if (ap && ap.addListener) {
      try { ap.addListener("appUrlOpen", function (e) { foroAuthUrl(e && e.url); }); } catch { /* sin plugin */ }
      try { if (ap.getLaunchUrl) ap.getLaunchUrl().then(function (r) { if (r && r.url) foroAuthUrl(r.url); }).catch(function () {}); } catch { /* sin plugin */ }
    }
    /* versión web: Google vuelve a la misma página con ?code= */
    if (!foroNative()) {
      var p = new URLSearchParams(location.search), code = p.get("code"), ver = lsGet(FP_KEY);
      if (code && ver) { try { localStorage.removeItem(FP_KEY); history.replaceState(history.state, "", location.pathname); } catch { /* sin acceso */ } foroExchange(code, ver); }
    }
  })();

  /* ---------- pantalla del foro ---------- */
  var FO_ICO = {
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2H4.500z"/><path d="M10 21h4"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.500" r="3.800"/><path d="M4.500 20c.8-3.800 3.800-5.600 7.500-5.600s6.700 1.800 7.500 5.600"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z"/></svg>',
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14a1.500 1.500 0 0 1 1.500 1.500v8A1.500 1.500 0 0 1 19 16H10l-4.500 3.500V16H5a1.500 1.500 0 0 1-1.500-1.500v-8A1.500 1.500 0 0 1 5 5z"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5.500" r="1.600"/><circle cx="12" cy="12" r="1.600"/><circle cx="12" cy="18.500" r="1.600"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
  };
  function foroIcoBtn(cls, ico, label, fn) { var b = foroBtn(cls); b.innerHTML = ico; b.setAttribute("aria-label", label); if (fn) b.addEventListener("click", fn); return b; }
  var FO_TABS = [["all", "Todo"], ["mine", "Mías"], ["note", "Notas"], ["text", "Texto"], ["sticker", "Stickers"], ["image", "Imágenes"]], FO_KIND = { note: "Nota", text: "Texto", sticker: "Sticker", image: "Imagen" };
  var foBodyEl, foScroll = 0, foBell, foBadge, foSearch, foList, foMore, foMsg, foFab, foTabs, foPan, foPanBody, foPanTitle, foSheet, foSheetBox;

  function foroBuild() {
    if (foroEl) return;
    foroEl = fh("div", "foro"); foroEl.id = "foro"; foroEl.hidden = true; foroEl.setAttribute("role", "dialog"); foroEl.setAttribute("aria-modal", "true"); foroEl.setAttribute("aria-label", "Foro de Tronx");
    var top = fh("header", "fo-top");
    top.appendChild(foroIcoBtn("fo-x", FO_ICO.x, "Salir del foro", function () { closeLayer("foro"); }));
    top.appendChild(fh("div", "fo-title", "Foro"));
    var hr = fh("div", "fo-hr");
    foBell = foroIcoBtn("fo-x fo-bell", FO_ICO.bell, "Avisos", function () { if (foroS) foroOpenAvisos(); else toast("Iniciá sesión para ver tus avisos"); }); foBell.hidden = true;
    foBadge = fh("i", "fo-badge"); foBadge.hidden = true; foBell.appendChild(foBadge); hr.appendChild(foBell);
    hr.appendChild(foroIcoBtn("fo-x", FO_ICO.user, "Mi cuenta", function () { if (foroS) foroOpenAccount(); else toast("Iniciá sesión para ver tu cuenta"); }));
    top.appendChild(hr);
    foroEl.appendChild(top);
    foTabs = fh("div", "fo-tabs"); foTabs.setAttribute("role", "tablist");
    FO_TABS.forEach(function (t) {
      var b = foroBtn("fo-tab", t[1], function () { if (foroTab === t[0]) return; foroTab = t[0]; foroPaintTabs(); foroReload(); });
      b.dataset.k = t[0]; b.setAttribute("role", "tab"); foTabs.appendChild(b);
    });
    var srt = foroBtn("fo-tab fo-sort", "Populares", function () { foroSort = foroSort === "top" ? "new" : "top"; foroPaintTabs(); foroReload(); });
    srt.dataset.k = "_sort"; srt.setAttribute("aria-pressed", "false"); foTabs.appendChild(srt);
    foroEl.appendChild(foTabs);
    foSearch = fh("form", "fo-search"); foSearch.setAttribute("role", "search");
    var si = fh("input", "fo-in"); si.type = "search"; si.maxLength = 60; si.placeholder = "Buscar texto o @usuario"; si.setAttribute("aria-label", "Buscar en el Foro"); si.enterKeyHint = "search";
    foSearch.appendChild(si);
    foSearch.addEventListener("submit", function (e) { e.preventDefault(); var v = si.value.replace(/[,()*%\\:"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60); if (v === foroQ) return; foroQ = v; if (v.charAt(0) === "@" && v.length > 1) foStat("sa"); si.blur(); foroReload(); });
    si.addEventListener("input", function () { if (!si.value && foroQ) { foroQ = ""; foroReload(); } });
    foroEl.appendChild(foSearch);
    var body = foBodyEl = fh("div", "fo-body"); foMsg = fh("div", "fo-msg"); foList = fh("div", "fo-list"); foMore = foroBtn("fo-more", "Ver más", function () { foroLoad(true); }); foMore.hidden = true;
    body.appendChild(foMsg); body.appendChild(foList); body.appendChild(foMore); foroEl.appendChild(body);
    foFab = foroBtn("fo-fab"); foFab.innerHTML = FO_ICO.plus + "<span>Publicar</span>"; foFab.addEventListener("click", foroOpenCompose); foroEl.appendChild(foFab);

    foPan = fh("div", "fo-pan"); foPan.hidden = true; foPan.setAttribute("role", "dialog"); foPan.setAttribute("aria-modal", "true");
    var pt = fh("header", "fo-top"); pt.appendChild(foroIcoBtn("fo-x", FO_ICO.back, "Volver", function () { closeLayer("fopan"); }));
    foPanTitle = fh("div", "fo-title"); pt.appendChild(foPanTitle); pt.appendChild(fh("span", "fo-x fo-sp"));
    foPanBody = fh("div", "fo-pbody"); foPan.appendChild(pt); foPan.appendChild(foPanBody); foroEl.appendChild(foPan);

    foSheet = fh("div", "fo-sheet"); foSheet.hidden = true; foSheetBox = fh("div", "fo-sbox"); foSheet.appendChild(foSheetBox);
    foSheet.addEventListener("click", function (e) { if (e.target === foSheet) closeLayer("fosheet"); });
    foroEl.appendChild(foSheet);
    document.body.appendChild(foroEl);
    registerLayer("foro", function () { foroEl.hidden = true; foroPanelUrls(); });
    registerLayer("fopan", function () { foPan.hidden = true; foPanBody.textContent = ""; foroPanelUrls(); foroUnder(false); });
    registerLayer("fosheet", function () { foSheet.hidden = true; foSheetBox.textContent = ""; });
  }
  function foroPanelUrls() { foroUrls.forEach(function (u) { try { URL.revokeObjectURL(u); } catch { /* ya liberada */ } }); foroUrls = []; }
  function foroPaintTabs() { Array.prototype.forEach.call(foTabs.children, function (b) { var srtB = b.dataset.k === "_sort", on = srtB ? foroSort === "top" : b.dataset.k === foroTab; b.classList.toggle("on", on); if (srtB) b.setAttribute("aria-pressed", on ? "true" : "false"); else b.setAttribute("aria-selected", on ? "true" : "false"); }); }
  /* números del Foro bajo el botón del menú: me gusta, visitas y comentarios de tus publicaciones */
  var FO_STATS = "tronx.foro.stats", foStAt = 0, foStT = 0, foIdT = 0, foStTm = [];
  function foroStatsCache() { try { var o = JSON.parse(localStorage.getItem(FO_STATS) || "null"); return o && o.u === (foroS && foroS.uid) ? o : null; } catch (e) { return null; } }
  function foroStatsFmt(x) { return x >= 10000 ? (Math.round(x / 100) / 10).toString().replace(".", ",") + " mil" : String(x); }
  /* cada número empieza a contar cuando su tarjeta aparece */
  var FO_DELAY = { v: 1000, l: 1650, c: 2400 };
  function foroStatsPaint(o, from, wait) {
    var box = $("mnForoStats"); if (!box) return;
    var calm = false; try { calm = calmOn(); } catch (e) { /* sin modo calmo */ }
    ["l", "v", "c"].forEach(function (k) {
      var n = box.querySelector('[data-k="' + k + '"]'), to = Math.max(0, +o[k] || 0), a = Math.max(0, +(from && from[k]) || 0);
      if (!n) return;
      if (calm || a === to) { n.textContent = foroStatsFmt(to); return; }
      n.textContent = foroStatsFmt(a);
      foStTm.push(setTimeout(function () {
        var t0 = 0, step = function (t) { if (!t0) t0 = t; var f = Math.min(1, (t - t0) / 800); n.textContent = foroStatsFmt(Math.round(a + (to - a) * (1 - Math.pow(1 - f, 3)))); if (f < 1 && box.isConnected) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }, wait ? FO_DELAY[k] : 0));
    });
  }
  /* recorridos del circuito: salen del ícono (izquierda, arriba y derecha) con giros de 45° */
  var FO_CW = { v: 112, l: 112, c: 138 }, FO_CH = 26, FO_ZH = 96;
  function foroCircuit() {
    var li = $("mnForoLi"), ic = li && li.querySelector("#mnForo .mn-ic"), box = $("mnForoStats"); if (!li || !ic || !box) return;
    var lr = li.getBoundingClientRect(), ir = ic.getBoundingClientRect(), W = lr.width;
    if (!W || !ir.width) return;
    var il = ir.left - lr.left, irr = ir.right - lr.left, it = ir.top - lr.top, icx = il + ir.width / 2, icy = it + ir.height / 2, M = 14;
    var pos = { v: [M, 8], l: [76, 52], c: [W - M - FO_CW.c, 8] };
    ["v", "l", "c"].forEach(function (k) { var e = box.querySelector(".fs." + k); e.style.width = FO_CW[k] + "px"; e.style.left = pos[k][0] + "px"; e.style.top = pos[k][1] + "px"; });
    var x1 = Math.max(5, il - 6), vy = 8 + FO_CH / 2, ly = 52 + FO_CH / 2, stripY = it - 8, xc = pos.c[0] + FO_CW.c / 2, ce = 8 + FO_CH;
    var D = {
      v: "M" + il + " " + icy + " L" + x1 + " " + (icy - (il - x1)) + " L" + x1 + " " + (vy + (pos.v[0] - x1)) + " L" + pos.v[0] + " " + vy,
      l: "M" + icx + " " + it + " L" + icx + " " + (ly + 24) + " L" + (icx + 24) + " " + ly + " L" + pos.l[0] + " " + ly,
      c: "M" + irr + " " + icy + " L" + (irr + 8) + " " + (icy - 8) + " L" + (irr + 8) + " " + (stripY + 10) + " L" + (irr + 18) + " " + stripY + " L" + (xc - 12) + " " + stripY + " L" + xc + " " + (stripY - 12) + " L" + xc + " " + ce
    };
    var end = { v: [pos.v[0], vy], l: [pos.l[0], ly], c: [xc, ce] }, st = { v: [il, icy], l: [icx, it], c: [irr, icy] };
    ["v", "l", "c"].forEach(function (k) {
      li.querySelectorAll(".g" + k).forEach(function (pa) { pa.setAttribute("d", D[k]); pa.setAttribute("pathLength", "1"); });
      var sp = li.querySelector(".fc-sp.s" + k); sp.style.offsetPath = 'path("' + D[k] + '")';
      var id = li.querySelector(".fc-id.i" + k); id.style.offsetPath = 'path("' + D[k] + '")';
      li.style.setProperty("--" + k + "x", st[k][0] + "px"); li.style.setProperty("--" + k + "y", st[k][1] + "px");
      var ex = end[k]; li.style.setProperty("--e" + k + "x", ex[0] + "px"); li.style.setProperty("--e" + k + "y", ex[1] + "px");
    });
    li.style.setProperty("--icx", icx + "px"); li.style.setProperty("--icy", icy + "px");
  }
  function foroMenuStats() {
    var li = $("mnForoLi"), box = $("mnForoStats"); if (!li || !box) return;
    clearTimeout(foStT); foStTm.forEach(clearTimeout); foStTm = []; li.classList.remove("show"); clearInterval(foIdT);
    if (!foroS) { li.classList.remove("fc-on"); return; }
    var cached = foroStatsCache(), zero = { l: 0, v: 0, c: 0 };
    li.classList.add("fc-on"); foroStatsPaint(cached || zero, zero, true);
    foStT = setTimeout(function () {
      foroCircuit(); li.classList.add("show");
      /* chispa ocasional por los circuitos: se lanza de a una con un temporizador (una animación infinita mantenía la tarjeta repintándose todo el tiempo) */
      var ids = ["iv", "il", "ic"], ik = 0; clearInterval(foIdT);
      foIdT = setInterval(function () {
        if (!li.isConnected || !li.classList.contains("show")) { clearInterval(foIdT); return; }
        if (!li.offsetParent) return;
        var e = li.querySelector(".fc-id." + ids[ik++ % 3]); if (!e) return;
        e.classList.add("go"); e.addEventListener("animationend", function () { e.classList.remove("go"); }, { once: true });
      }, 7000);
    }, 420);
    if (Date.now() - foStAt < 45000) return;
    foStAt = Date.now();
    foroApi("GET", "/rest/v1/posts?select=likes_count,comments_count,views_count&author=eq." + foroS.uid + "&limit=1000").then(function (r) {
      if (!Array.isArray(r)) return;
      var o = { u: foroS.uid, l: 0, v: 0, c: 0 };
      r.forEach(function (x) { o.l += +x.likes_count || 0; o.v += +x.views_count || 0; o.c += +x.comments_count || 0; });
      try { localStorage.setItem(FO_STATS, JSON.stringify(o)); } catch (e) { /* sin almacenamiento */ }
      foroStatsPaint(o, cached || zero, true);
    }).catch(function () { /* sin red: quedan los últimos números */ });
  }
  /* visitas: una publicación ajena cuenta cuando se ve en pantalla un segundo */
  var foViewQ = [], foViewSent = {}, foViewT = 0, foViewIO = null, foViewTm = {};
  function foroViewFlush() {
    foViewT = 0; if (!foroS || !foViewQ.length) return;
    var ids = foViewQ.splice(0, 40), rows = ids.map(function (id) { return { post_id: id, viewer: foroS.uid }; });
    foroApi("POST", "/rest/v1/post_views", rows, { Prefer: "resolution=ignore-duplicates,return=minimal" }).catch(function () { /* se reintenta al volver a verla */ ids.forEach(function (id) { delete foViewSent[id]; }); });
  }
  function foroViewWatch(card, p) {
    if (!foroS || !("IntersectionObserver" in window) || p.author === foroS.uid || foViewSent[p.id]) return;
    if (!foViewIO) foViewIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var id = e.target.dataset.id;
        if (e.isIntersecting) { if (!foViewTm[id]) foViewTm[id] = setTimeout(function () { delete foViewTm[id]; if (foViewSent[id]) return; foViewSent[id] = 1; foViewQ.push(id); foViewIO.unobserve(e.target); if (!foViewT) foViewT = setTimeout(foroViewFlush, 2500); }, 1000); }
        else if (foViewTm[id]) { clearTimeout(foViewTm[id]); delete foViewTm[id]; }
      });
    }, { threshold: 0.6 });
    foViewIO.observe(card);
  }
  function foroOpen() {
    foroBuild(); foroEl.hidden = false; pushLayer("foro"); foroRender();
  }
  function foroRender() {
    if (!foroEl) return;
    var c = foroCfg();
    foList.textContent = ""; foMore.hidden = true; foMsg.textContent = ""; foMsg.className = "fo-msg"; foFab.hidden = true; foTabs.hidden = true; foSearch.hidden = true; foBell.hidden = true;
    if (!c) {
      foMsg.appendChild(fh("b", null, "El foro todavía no está configurado"));
      foMsg.appendChild(fh("p", null, "Falta conectar el proyecto de Supabase. Los pasos están en SETUP-FORO.md."));
      return;
    }
    if (!foroS) { foroLoginView(); return; }
    foTabs.hidden = false; foSearch.hidden = false; foFab.hidden = false; foBell.hidden = false; foroPaintTabs(); foroSyncCos(); foroAvisos(false); foStatOnce("g"); foroGiveFrame(); foStatDay(); foroOwnStats();
    if (!foroName || !foroHandle) foroApi("GET", "/rest/v1/profiles?select=name,handle&id=eq." + foroS.uid).then(function (r) { foroName = (r && r[0] && r[0].name) || ""; foroHandle = (r && r[0] && r[0].handle) || ""; foroAutoHandle(); }).catch(function () {});
    foroReload();
  }
  function foroGiveFrame() {
    try {
      var m = getMax(); if (m.bk || (m.inv && m.inv.foro)) return;
      m.inv.foro = Date.now(); if (!frEq()) m.eq.frame = "foro";
      saveSettings(); try { ivReward("foro"); } catch (e2) { toast("Marco conseguido: Voces del Foro"); }
    } catch (e) { /* sin marcos */ }
  }
  function foroOwnStats() {
    var u = foroS && foroS.uid; if (!u) return;
    foroApi("GET", "/rest/v1/posts?select=likes_count&author=eq." + u + "&limit=500").then(function (r) { if (Array.isArray(r)) foStatMax("lr", r.reduce(function (a, x) { return a + (+x.likes_count || 0); }, 0)); }).catch(function () {});
  }
  function foroLoginView() {
    foMsg.className = "fo-msg fo-login";
    foMsg.appendChild(fh("b", null, "Compartí notas, stickers e imágenes"));
    foMsg.appendChild(fh("p", null, "Entrá con tu cuenta de Google para ver y publicar. Tus notas siguen siendo privadas: solo se publica lo que vos elegís."));
    var g = foroBtn("fo-google", "Continuar con Google", foroLogin); foMsg.appendChild(g);
    var rules = fh("ul", "fo-rules");
    ["Se muestra solo un apodo que podés cambiar, no tu nombre ni tu correo.", "No publiques datos personales ni contenido ofensivo, ilegal o que no sea tuyo.", "Podés reportar y bloquear. Con varios reportes un contenido se oculta, y las cuentas que abusen se suspenden.", "Podés borrar tus publicaciones y tu cuenta cuando quieras."].forEach(function (t) { rules.appendChild(fh("li", null, t)); });
    foMsg.appendChild(rules);
    foMsg.appendChild(fh("p", "fo-fine", "Al continuar aceptás estas reglas."));
  }

  /* ---------- feed ---------- */
  function foroReload() { foroPosts = []; foroEnd = false; foList.textContent = ""; foMore.hidden = true; foroLoad(false); }
  function foroLoad(more) {
    if (foroBusy && more) return;
    var tok = ++foroTok; foroBusy = true; foMsg.className = "fo-msg"; foMsg.textContent = more ? "" : "Cargando…";
    var q = "/rest/v1/posts?select=id,author,kind,title,body,media_path,likes_count,comments_count,created_at,edited_at,profiles!posts_author_fkey(name,handle,frame,pin,led,nameplate,title,official,avatar,color,photo)&order=" + (foroSort === "top" ? "likes_count.desc,created_at.desc" : "created_at.desc") + "&limit=20";
    if (foroTab === "mine") q += "&author=eq." + foroS.uid; else if (foroTab !== "all") q += "&kind=eq." + foroTab;
    if (foroQ.charAt(0) === "@") { var hq = foroQ.slice(1).replace(/[^a-zA-Z0-9_]/g, "").toLowerCase(); if (hq) q = q.replace("profiles!posts_author_fkey(", "profiles!posts_author_fkey!inner(") + "&profiles.handle=ilike.*" + hq + "*"; }
    else if (foroQ) q += "&or=" + encodeURIComponent("(title.ilike.*" + foroQ + "*,body.ilike.*" + foroQ + "*)");
    if (more && foroPosts.length) q += foroSort === "top" ? "&offset=" + foroPosts.length : "&created_at=lt." + encodeURIComponent(foroPosts[foroPosts.length - 1].created_at);
    foroApi("GET", q).then(function (rows) {
      if (tok !== foroTok) return;
      rows = Array.isArray(rows) ? rows : []; foroEnd = rows.length < 20;
      var ids = rows.map(function (p) { return p.id; });
      var lk = ids.length ? foroApi("GET", "/rest/v1/likes?select=post_id&post_id=in.(" + ids.join(",") + ")").catch(function () { return []; }) : Promise.resolve([]);
      return lk.then(function (l) {
        if (tok !== foroTok) return;
        (l || []).forEach(function (x) { foroLiked[x.post_id] = true; });
        foroPosts = foroPosts.concat(rows); foroBusy = false; foMsg.textContent = "";
        rows.forEach(function (p) { foList.appendChild(foroCard(p, false)); });
        foMore.hidden = foroEnd;
        if (!foroPosts.length) { foMsg.className = "fo-msg"; if (foroQ) { foMsg.appendChild(fh("b", null, "No encontramos nada")); foMsg.appendChild(fh("p", null, "Probá con otras palabras.")); } else { foMsg.appendChild(fh("b", null, "Todavía no hay publicaciones")); foMsg.appendChild(fh("p", null, "Sé la primera persona en compartir algo con el botón Publicar.")); } }
      });
    }).catch(function (e) {
      if (tok !== foroTok) return; foroBusy = false; foMsg.className = "fo-msg fo-bad"; foMsg.textContent = e.message || "No se pudo cargar el foro";
      if (more) foMore.hidden = false;
    });
  }
  /* marco, pin y luz de nombre: solo se dibujan ids que existen en esta app */
  function foroAt(pr) { return pr && typeof pr.handle === "string" && /^[a-z0-9_]{3,20}$/.test(pr.handle) ? "@" + pr.handle + " · " : ""; }
  function foroHandleBase(n) { return String(n || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 14); }
  /* la primera vez tu @usuario pasa a ser el nombre de tu perfil, tal cual; si ya lo tiene otra persona se le suma un número (luciano1, luciano2…) y te avisa */
  function foroAutoHandle() {
    if (!foroS || !/^tronx[0-9a-f]{5}$/.test(foroHandle)) return;
    var uid0 = foroS.uid, done = ""; try { done = localStorage.getItem(FO_HSET) || ""; } catch (e) { /* sin almacenamiento */ }
    if (done === uid0) return;
    var base = ""; try { base = foroHandleBase(getProfile().name); } catch (e) { return; }
    if (base.length < 3) return;
    var tries = [base]; for (var k = 1; k <= 12; k++) tries.push(base + k); tries.push(base + (100 + Math.floor(Math.random() * 900)));
    (function next(i) {
      if (i >= tries.length) { try { localStorage.setItem(FO_HSET, uid0); } catch (e) { /* sin almacenamiento */ } return; }
      foroApi("PATCH", "/rest/v1/profiles?id=eq." + uid0, { handle: tries[i] }, { Prefer: "return=minimal" }).then(function () {
        foroHandle = tries[i]; try { localStorage.setItem(FO_HSET, uid0); } catch (e) { /* sin almacenamiento */ }
        if (i > 0) toast("@" + base + " ya lo tiene otra persona, así que tu usuario es @" + tries[i] + ". Podés cambiarlo en Mi cuenta.");
        if (foroEl && !foroEl.hidden) foroReload();
      }).catch(function (e) { if (e && (e.status === 409 || e.status === 400)) next(i + 1); });
    })(0);
  }
  function foroCosOk(v) { return typeof v === "string" && /^[a-z0-9_]{1,24}$/.test(v); }
  function foroAvatar(nm, pr) {
    var w = fh("span", "fo-avw"), a = fh("span", "fo-av", nm.slice(0, 1).toUpperCase()); w.appendChild(a);
    var pu = pr ? foroPhotoUrl(pr.photo) : "";
    if (pu) {
      var im = fh("img"); im.alt = ""; im.decoding = "async"; im.loading = "lazy"; im.addEventListener("error", function () { im.remove(); a.classList.remove("lnk"); a.textContent = nm.slice(0, 1).toUpperCase(); });
      a.textContent = ""; im.src = pu; a.appendChild(im); a.classList.add("lnk");
    } else try {
      var ic = pr && typeof pr.avatar === "string" && /^(e|s):/.test(pr.avatar) ? cleanIcon(pr.avatar) : "", ci = pr ? Math.round(Number(pr.color)) : 0;
      if (ic || ci > 0) { a.textContent = ""; paintAvatar(a, { mode: ic ? "e" : "i", emoji: ic, photo: "", color: ci >= 0 && ci < PF_COLORS.length ? ci : 0, name: nm }); a.classList.add("lnk"); }
    } catch (e) { /* queda la inicial */ }
    try { if (pr && foroCosOk(pr.frame) && frById(pr.frame) && (!frById(pr.frame).fx || pr.official === "founder")) { frApply(w, a, pr.frame, 36, true); } } catch (e) { /* sin marco */ }
    return w;
  }
  function foroDeco(node, pr, px) {
    if (!pr) return;
    try {
      if (foroCosOk(pr.led) && Object.prototype.hasOwnProperty.call(MX_LED, pr.led)) mxLedApply(node, pr.led);
      if (foroCosOk(pr.pin) && mxPinById(pr.pin)) { var sp = fh("span", "nmpin"); sp.innerHTML = pinSvg(pr.pin, px); sp.setAttribute("title", mxPinById(pr.pin).n); node.appendChild(sp); }
    } catch (e) { /* sin adornos */ }
  }
  var foroOffAsked = false, foroCosSent = "", FO_LNAME = "tronx.foro.lname", FO_HSET = "tronx.foro.hset";
  var foroCosShown = false, foroSyncErr = 0, foroSyncT = 0, foroPhotoBusy = false, FO_PHOTO = "tronx.foro.photo";
  function foroSyncSoon() { if (!foroS) return; clearTimeout(foroSyncT); foroSyncT = setTimeout(foroSyncCos, 2500); }
  function foroSyncFail(e) { try { console.warn("foro sync", e && e.message); } catch (er) { /* sin consola */ } if (!foroSyncErr) { foroSyncErr = 1; toast("No se pudo actualizar tu perfil en el Foro" + (e && e.message ? ": " + e.message : "")); } }
  function foroDataBlob(u) {
    var m = /^data:(image\/[a-z0-9.+-]+);base64,(.*)$/i.exec(u || ""); if (!m) return null;
    var bin = atob(m[2]), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new Blob([arr], { type: m[1] });
  }
  /* la foto de perfil se achica y se sube una sola vez; si cambia o la sacás, se reemplaza o se borra */
  function foroSyncPhoto(photo) {
    if (!foroS || foroPhotoBusy) return;
    var uid0 = foroS.uid, k = uid0 + "|" + (photo ? photo.length + ":" + photo.slice(-40) : ""), st = {};
    try { st = JSON.parse(localStorage.getItem(FO_PHOTO) || "{}") || {}; } catch (e) { st = {}; }
    if (st.k === k) return;
    var old = st.u === uid0 && typeof st.p === "string" ? st.p : "";
    function done(path) { try { localStorage.setItem(FO_PHOTO, JSON.stringify({ k: k, u: uid0, p: path })); } catch (e) { /* sin almacenamiento */ } foroPhotoBusy = false; }
    function dropOld() { if (old && FORO_PHOTO_RE.test(old)) foroApi("DELETE", "/storage/v1/object/foro/" + old).catch(function () {}); }
    foroPhotoBusy = true;
    if (!photo) {
      if (!old) { done(""); return; }
      foroApi("PATCH", "/rest/v1/profiles?id=eq." + uid0, { photo: "" }, { Prefer: "return=minimal" }).then(function () { dropOld(); done(""); }).catch(function (e) { foroPhotoBusy = false; foroSyncFail(e); });
      return;
    }
    var blob = foroDataBlob(photo); if (!blob) { foroPhotoBusy = false; return; }
    var path = uid0 + "/a" + Date.now().toString(36) + ".jpg";
    foroShrink(blob, 256, "image/jpeg", 0.82).then(function (jb) {
      return foroApi("POST", "/storage/v1/object/foro/" + path, jb, { "Content-Type": "image/jpeg", "x-upsert": "false" });
    }).then(function () {
      return foroApi("PATCH", "/rest/v1/profiles?id=eq." + uid0, { photo: path }, { Prefer: "return=minimal" });
    }).then(function () { dropOld(); done(path); if (foroEl && !foroEl.hidden) foroReload(); }).catch(function (e) { foroPhotoBusy = false; foroApi("DELETE", "/storage/v1/object/foro/" + path).catch(function () {}); foroSyncFail(e); });
  }
  function foroSyncCos() {
    if (!foroS) return;
    if (!foroOffAsked) { foroOffAsked = true; idOffSync(); }
    var fr = "", pn = "", ld = "", av = "", co = 0, ln = "", ph = "", np = "", tt = "";
    try {
      var m = getMax(); fr = frEq(); var id = m.eq && m.eq.pin; if (id && m.pins && m.pins[id] && mxPinById(id)) pn = id; ld = mxLedId(); np = idEqId("np"); tt = idEqId("tt");
      var pf = getProfile(); co = pf.color; ln = pf.name; av = pf.mode === "e" && /^(e|s):/.test(pf.emoji) ? pf.emoji : ""; ph = pf.mode === "p" ? pf.photo : "";
    } catch (e) { foroSyncFail(e); return; }
    foroSyncPhoto(ph);
    var key = foroS.uid + "|" + fr + "|" + pn + "|" + ld + "|" + np + "|" + tt + "|" + av + "|" + co + "|" + ln; if (key === foroCosSent) return;
    var body = { frame: fr, pin: pn, led: ld, nameplate: np, title: tt, avatar: av.slice(0, 24), color: co }, lk = "";
    /* el nombre del Foro sigue al nombre de tu perfil: solo se cambia cuando el perfil cambia */
    try { lk = localStorage.getItem(FO_LNAME) || ""; } catch (e) { /* sin almacenamiento */ }
    var mark = foroS.uid + "|" + ln, nameSync = !!ln && lk !== mark; if (nameSync) body.name = ln.slice(0, 24);
    foroApi("PATCH", "/rest/v1/profiles?id=eq." + foroS.uid, body, { Prefer: "return=minimal" }).then(function () {
      foroCosSent = key; if (nameSync) { foroName = ln.slice(0, 24); try { localStorage.setItem(FO_LNAME, mark); } catch (e) { /* sin almacenamiento */ } }
      if (foroEl && !foroEl.hidden && !foroCosShown) { foroCosShown = true; foroReload(); }
    }).catch(foroSyncFail);
  }
  function foroCard(p, full) {
    var card = fh("article", "fo-card"); card.dataset.id = p.id; if (!full) foroViewWatch(card, p);
    var head = fh("div", "fo-head"), nm = (p.profiles && p.profiles.name) || "Usuario";
    head.appendChild(foroAvatar(nm, p.profiles));
    var who = fh("div", "fo-who"), wb = fh("b", null, nm); who.appendChild(wb); idForoWho(who, wb, nm, p.profiles, 16); who.appendChild(fh("span", null, foroAt(p.profiles) + foroAgo(p.created_at) + " · " + (FO_KIND[p.kind] || "") + (p.edited_at ? " · editado" : "")));
    head.appendChild(who); head.appendChild(foroIcoBtn("fo-dots", FO_ICO.more, "Más opciones", function (e) { e.stopPropagation(); foroPostMenu(p); }));
    card.appendChild(head);
    var main = fh("div", "fo-main");
    if (p.title) main.appendChild(fh("h3", "fo-h", p.title));
    if (p.body) main.appendChild(fh("p", full ? "fo-t full" : "fo-t", p.body));
    var src = foroMedia(p.media_path);
    if (src) { var im = fh("img", "fo-img " + (p.kind === "sticker" ? "stk" : "")); im.loading = "lazy"; im.alt = p.title || FO_KIND[p.kind] || "Imagen"; im.src = src; im.addEventListener("error", function () { im.hidden = true; }); im.addEventListener("click", function (e) { e.stopPropagation(); foroZoom(src, im.alt); }); main.appendChild(im); }
    if (!full) { main.classList.add("tap"); main.addEventListener("click", function () { foroOpenPost(p); }); }
    card.appendChild(main);
    var act = fh("div", "fo-act");
    var lk = foroBtn("fo-lk"); lk.innerHTML = FO_ICO.heart + "<b></b>"; lk.dataset.lk = p.id; lk.addEventListener("click", function () { foroLike(p); }); act.appendChild(lk);
    var cm = foroBtn("fo-cm"); cm.innerHTML = FO_ICO.msg + "<b></b>"; cm.querySelector("b").textContent = p.comments_count; cm.setAttribute("aria-label", "Comentarios"); if (!full) cm.addEventListener("click", function () { foroOpenPost(p); }); act.appendChild(cm);
    card.appendChild(act); foroPaintLike(p, lk);
    return card;
  }
  function foroPaintLike(p, b) { b.classList.toggle("on", !!foroLiked[p.id]); b.setAttribute("aria-pressed", foroLiked[p.id] ? "true" : "false"); b.setAttribute("aria-label", "Me gusta"); b.querySelector("b").textContent = p.likes_count; }
  function foroLike(p) {
    var on = !foroLiked[p.id]; foroLiked[p.id] = on; p.likes_count = Math.max(0, p.likes_count + (on ? 1 : -1));
    var paint = function () { Array.prototype.forEach.call(foroEl.querySelectorAll("[data-lk]"), function (b) { if (b.dataset.lk === p.id) foroPaintLike(p, b); }); };
    paint();
    var req = on ? foroApi("POST", "/rest/v1/likes", { post_id: p.id, user_id: foroS.uid }, { Prefer: "return=minimal" }) : foroApi("DELETE", "/rest/v1/likes?post_id=eq." + p.id + "&user_id=eq." + foroS.uid);
    if (on) req.then(function () { foStat("l"); if (p.author === foroS.uid) foStatOnce("ls"); }).catch(function () {});
    req.catch(function (e) { foroLiked[p.id] = !on; p.likes_count = Math.max(0, p.likes_count + (on ? -1 : 1)); paint(); toast(e.message); });
  }
  function foroRemovePost(p) { foroPosts = foroPosts.filter(function (x) { return x.id !== p.id; }); Array.prototype.forEach.call(foList.children, function (c) { if (c.dataset && c.dataset.id === p.id) c.remove(); }); }
  function foroRemoveAuthor(id) { foroPosts.filter(function (x) { return x.author === id; }).forEach(foroRemovePost); }

  /* ---------- menú de acciones ---------- */
  function foroSheetOpen(title, items) {
    foSheetBox.textContent = ""; foSheetBox.appendChild(fh("div", "fo-st", title));
    items.forEach(function (it) { foSheetBox.appendChild(foroBtn("fo-si" + (it.bad ? " bad" : ""), it.t, function () { closeLayer("fosheet"); setTimeout(it.fn, 190); })); });
    foSheetBox.appendChild(foroBtn("fo-si cancel", "Cancelar", function () { closeLayer("fosheet"); }));
    foSheet.hidden = false; pushLayer("fosheet");
  }
  function foroReport(body) {
    foroSheetOpen("¿Por qué lo reportás?", [["Spam o publicidad", "spam"], ["Contenido ofensivo o acoso", "ofensivo"], ["Datos personales o ilegal", "ilegal"], ["Otro motivo", "otro"]].map(function (r) {
      return { t: r[0], fn: function () {
        foroApi("POST", "/rest/v1/reports", Object.assign({ reporter: foroS.uid, reason: r[1] }, body), { Prefer: "return=minimal" }).then(function () { toast("Gracias, lo vamos a revisar"); }).catch(function (e) { toast(e.status === 409 ? "Ya lo reportaste" : e.message); });
      } };
    }));
  }
  function foroBlock(id, name) {
    foroApi("POST", "/rest/v1/blocks", { blocker: foroS.uid, blocked: id }, { Prefer: "return=minimal" }).then(function () { foroRemoveAuthor(id); toast("Bloqueaste a " + name); if (foroPanelOpen()) closeLayer("fopan"); }).catch(function (e) { toast(e.status === 409 ? "Ya está bloqueado" : e.message); });
  }
  function foroCanSave(p) { return (p.kind === "note" || p.kind === "text") && !!((p.title || "").trim() || (p.body || "").trim()); }
  function foroSaveNote(p) {
    var now = Date.now(), n = normalize({ id: uid(), type: "text", title: (p.title || "").slice(0, 120), body: (p.body || "").slice(0, 5000), items: [], parent: "", folder: "", tags: [], createdAt: now, updatedAt: now });
    notes.set(n.id, n); schedulePersist(); renderAll(); toast("Guardada en tus notas"); foStat("sv");
  }
  function foroPostMenu(p) {
    var nm = (p.profiles && p.profiles.name) || "esta persona", opts = [];
    if (foroCanSave(p)) opts.push({ t: "Guardar en mis notas", fn: function () { foroSaveNote(p); } });
    if (p.author === foroS.uid) { opts.push({ t: "Editar", fn: function () { foroOpenEdit(p); } }); opts.push({ t: "Eliminar", bad: true, fn: function () { foroDeletePost(p); } }); foroSheetOpen("Tu publicación", opts); return; }
    opts.push({ t: "Reportar publicación", fn: function () { foroReport({ post_id: p.id }); } }, { t: "Bloquear a " + nm, bad: true, fn: function () { foroBlock(p.author, nm); } });
    foroSheetOpen("Publicación de " + nm, opts);
  }
  function foroOpenEdit(p) {
    var b = foroPanel("Editar publicación"), title = fh("input", "fo-in"), text = fh("textarea", "fo-in fo-ta"), err = fh("div", "fo-bad"), go = foroBtn("fo-go", "Guardar cambios");
    title.type = "text"; title.maxLength = 120; title.placeholder = "Título"; title.value = p.title || "";
    text.maxLength = 5000; text.rows = 8; text.placeholder = "Texto"; text.value = p.body || "";
    b.appendChild(fh("p", "fo-hint", "Podés cambiar el título y el texto. La imagen no se puede cambiar.")); b.appendChild(title); b.appendChild(text); b.appendChild(err); b.appendChild(go);
    go.addEventListener("click", function () {
      if (go.disabled) return; err.textContent = "";
      var t = title.value.trim(), body = text.value.trim();
      if ((p.kind === "note" || p.kind === "text") && !t && !body && !p.media_path) { err.textContent = "Escribí algo"; return; }
      if (t === (p.title || "") && body === (p.body || "")) { closeLayer("fopan"); return; }
      go.disabled = true; go.textContent = "Guardando…";
      foroApi("PATCH", "/rest/v1/posts?id=eq." + p.id, { title: t, body: body }, { Prefer: "return=minimal" }).then(function () { closeLayer("fopan"); toast("Cambios guardados"); foStat("ed"); foroReload(); })
        .catch(function (e) { err.textContent = e.message || "No se pudo guardar"; go.disabled = false; go.textContent = "Guardar cambios"; });
    });
  }
  var foZoom = null;
  function foroZoom(src, alt) {
    if (!foZoom) {
      foZoom = fh("div", "fo-zoom"); foZoom.hidden = true; foZoom.setAttribute("role", "dialog"); foZoom.setAttribute("aria-label", "Imagen ampliada");
      foZoom.appendChild(fh("img")); foZoom.addEventListener("click", function () { closeLayer("fozoom"); }); foroEl.appendChild(foZoom);
      registerLayer("fozoom", function () { foZoom.hidden = true; foZoom.firstChild.removeAttribute("src"); });
    }
    foStat("zm"); foZoom.firstChild.src = src; foZoom.firstChild.alt = alt || "Imagen"; foZoom.hidden = false; pushLayer("fozoom");
  }
  function foroDeletePost(p) {
    foroApi("DELETE", "/rest/v1/posts?id=eq." + p.id).then(function () {
      if (p.media_path && FORO_PATH_RE.test(p.media_path)) foroApi("DELETE", "/storage/v1/object/foro/" + p.media_path).catch(function () {});
      foroRemovePost(p); if (foroPanelOpen()) closeLayer("fopan"); toast("Publicación eliminada");
    }).catch(function (e) { toast(e.message); });
  }
  function foroPanelOpen() { return !!foPan && !foPan.hidden; }
  /* con un panel abierto se deja de dibujar el feed de atrás: menos trabajo y sin parpadeos al escribir */
  function foroUnder(on) {
    if (!foroEl || foroEl.classList.contains("pan") === on) return;
    if (on) foScroll = foBodyEl.scrollTop;
    foroEl.classList.toggle("pan", on);
    if (!on) foBodyEl.scrollTop = foScroll;
  }
  function foroPanel(title) { foPanTitle.textContent = title; foPanBody.textContent = ""; foPan.hidden = false; foroUnder(true); pushLayer("fopan"); return foPanBody; }

  /* ---------- una publicación con sus comentarios ---------- */
  function foroOpenPost(p) {
    var b = foroPanel(FO_KIND[p.kind] || "Publicación");
    b.appendChild(foroCard(p, true));
    if (foroCanSave(p)) b.appendChild(foroBtn("fo-opt fo-savebtn", "Guardar en mis notas", function () { foroSaveNote(p); }));
    var box = fh("div", "fo-cms"), st = fh("div", "fo-msg", "Cargando comentarios…");
    b.appendChild(fh("h4", "fo-sec", "Comentarios")); b.appendChild(st); b.appendChild(box);
    var form = fh("form", "fo-cform"), inp = fh("input", "fo-in"); inp.type = "text"; inp.maxLength = 1000; inp.placeholder = "Escribí un comentario"; inp.setAttribute("aria-label", "Comentario");
    var send = foroBtn("fo-send", "Enviar"); send.type = "submit"; form.appendChild(inp); form.appendChild(send); b.appendChild(form);
    function load() {
      foroApi("GET", "/rest/v1/comments?select=id,author,body,created_at,profiles!comments_author_fkey(name,handle,frame,pin,led,nameplate,title,official,avatar,color,photo)&post_id=eq." + p.id + "&order=created_at.asc&limit=100").then(function (rows) {
        if (!foroPanelOpen() || !box.isConnected) return;
        box.textContent = ""; st.textContent = (rows || []).length ? "" : "Todavía no hay comentarios";
        (rows || []).forEach(function (c) {
          var it = fh("div", "fo-c"), nm = (c.profiles && c.profiles.name) || "Usuario", hd = fh("div", "fo-ch");
          var cb = fh("b", null, nm), cw = fh("div", "fo-cw"); idForoWho(cw, cb, nm, c.profiles, 14); cw.insertBefore(cb, cw.firstChild); hd.appendChild(cw); hd.appendChild(fh("span", null, foroAt(c.profiles) + foroAgo(c.created_at)));
          hd.appendChild(foroIcoBtn("fo-dots sm", FO_ICO.more, "Más opciones", function () {
            if (c.author === foroS.uid) foroSheetOpen("Tu comentario", [{ t: "Eliminar", bad: true, fn: function () { foroApi("DELETE", "/rest/v1/comments?id=eq." + c.id).then(function () { p.comments_count = Math.max(0, p.comments_count - 1); load(); }).catch(function (e) { toast(e.message); }); } }]);
            else foroSheetOpen("Comentario de " + nm, [{ t: "Reportar comentario", fn: function () { foroReport({ comment_id: c.id }); } }, { t: "Bloquear a " + nm, bad: true, fn: function () { foroBlock(c.author, nm); } }]);
          }));
          it.appendChild(hd); it.appendChild(fh("p", null, c.body)); box.appendChild(it);
        });
      }).catch(function (e) { st.className = "fo-msg fo-bad"; st.textContent = e.message; });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var t = inp.value.trim(); if (!t || send.disabled) return; send.disabled = true;
      foroApi("POST", "/rest/v1/comments", { post_id: p.id, author: foroS.uid, body: t.slice(0, 1000) }, { Prefer: "return=minimal" }).then(function () { inp.value = ""; p.comments_count++; load(); foStat("c"); if (p.author === foroS.uid) foStatOnce("ce"); if (/tronx/i.test(t)) foStat("tx"); }).catch(function (er) { toast(er.message); }).then(function () { send.disabled = false; });
    });
    load();
  }

  /* ---------- publicar ---------- */
  function foroShrink(blob, max, type, q) {
    return new Promise(function (res, rej) {
      var u = URL.createObjectURL(blob), im = new Image();
      im.onload = function () {
        URL.revokeObjectURL(u);
        var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * s)), h = Math.max(1, Math.round(im.naturalHeight * s));
        var cv = document.createElement("canvas"); cv.width = w; cv.height = h; var c = cv.getContext("2d");
        if (type === "image/jpeg") { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); }
        c.drawImage(im, 0, 0, w, h);
        cv.toBlob(function (b) { if (b) res(b); else rej(new Error("No se pudo preparar la imagen")); }, type, q);
      };
      im.onerror = function () { URL.revokeObjectURL(u); rej(new Error("No se pudo leer la imagen")); };
      im.src = u;
    });
  }
  function foroNoteText(n) {
    if (n.type === "list") return n.items.filter(function (i) { return i.t.trim(); }).map(function (i) { return (i.done ? "[x] " : "[ ] ") + i.t; }).join("\n");
    return n.body;
  }
  function foroShareable() {
    var out = [];
    notes.forEach(function (n) { if (!n.lock && !n.enc && !n.trashedAt && !isEmptyNote(n) && (n.title.trim() || foroNoteText(n).trim())) out.push(n); });
    return out.sort(function (a, b) { return b.updatedAt - a.updatedAt; }).slice(0, 30);
  }
  function foroOpenCompose() {
    var b = foroPanel("Nueva publicación"), kind = "text", pick = null, file = null;
    var seg = fh("div", "fo-seg"), area = fh("div", "fo-comp"), err = fh("div", "fo-bad");
    var title = fh("input", "fo-in"); title.type = "text"; title.maxLength = 120; title.placeholder = "Título";
    var text = fh("textarea", "fo-in fo-ta"); text.maxLength = 5000; text.rows = 6; text.placeholder = "Escribí algo";
    var go = foroBtn("fo-go", "Publicar");
    function paint() {
      Array.prototype.forEach.call(seg.children, function (x) { x.classList.toggle("on", x.dataset.k === kind); });
      area.textContent = ""; pick = null; file = null; foroPanelUrls();
      if (kind === "note") {
        area.appendChild(fh("p", "fo-hint", "Elegí una nota. Se publica solo el texto que ves abajo (sin imágenes) y podés cambiarlo antes. Las notas con PIN no aparecen."));
        var list = fh("div", "fo-pick"), items = foroShareable();
        if (!items.length) list.appendChild(fh("div", "fo-msg", "No tenés notas para compartir"));
        items.forEach(function (n) {
          var r = foroBtn("fo-opt", n.title.trim() || foroNoteText(n).trim().slice(0, 40));
          r.addEventListener("click", function () { Array.prototype.forEach.call(list.children, function (x) { x.classList.remove("on"); }); r.classList.add("on"); pick = n; title.value = n.title.trim().slice(0, 120); text.value = foroNoteText(n).slice(0, 5000); });
          list.appendChild(r);
        });
        area.appendChild(list); area.appendChild(title); area.appendChild(text);
      } else if (kind === "sticker") {
        area.appendChild(fh("p", "fo-hint", "Elegí uno de tus stickers."));
        var g = fh("div", "fo-grid");
        if (!myStk.length) g.appendChild(fh("div", "fo-msg", "Todavía no creaste stickers. Hacelos desde Mis stickers."));
        myStk.forEach(function (s) {
          var t = foroBtn("fo-stk"); t.setAttribute("aria-label", s.n);
          imgGet("stk:" + s.id).then(function (bl) { if (!bl || !t.isConnected) return; var u = URL.createObjectURL(bl); foroUrls.push(u); var im = fh("img"); im.alt = ""; im.src = u; t.appendChild(im); });
          t.addEventListener("click", function () { Array.prototype.forEach.call(g.children, function (x) { x.classList.remove("on"); }); t.classList.add("on"); pick = s; if (!title.value) title.value = s.n; });
          g.appendChild(t);
        });
        area.appendChild(g); area.appendChild(title);
      } else {
        var opt = kind === "text";
        area.appendChild(fh("p", "fo-hint", opt ? "Escribí lo que quieras. Si querés, sumale una imagen." : "Elegí una imagen de tu galería. Se achica y se quitan sus datos ocultos (como la ubicación) antes de subirla."));
        var inp = fh("input"); inp.type = "file"; inp.accept = "image/*"; inp.hidden = true;
        var prev = fh("img", "fo-prev"); prev.hidden = true; prev.alt = "Vista previa";
        var ch = foroBtn("fo-opt on", opt ? "Agregar imagen (opcional)" : "Elegir imagen", function () { inp.click(); });
        var rm = foroBtn("fo-opt", "Quitar imagen", function () { file = null; inp.value = ""; prev.hidden = true; rm.hidden = true; ch.textContent = "Agregar imagen (opcional)"; }); rm.hidden = true;
        inp.addEventListener("change", function () {
          var f = inp.files && inp.files[0]; if (!f) return;
          if (!/^image\//.test(f.type)) { toast("Ese archivo no es una imagen"); return; }
          file = f; var u = URL.createObjectURL(f); foroUrls.push(u); prev.src = u; prev.hidden = false; rm.hidden = !opt; ch.textContent = "Cambiar imagen";
        });
        if (opt) { area.appendChild(title); area.appendChild(text); area.appendChild(ch); area.appendChild(rm); area.appendChild(inp); area.appendChild(prev); text.rows = 6; text.placeholder = "¿Qué querés compartir?"; }
        else { area.appendChild(ch); area.appendChild(inp); area.appendChild(prev); area.appendChild(title); area.appendChild(text); text.rows = 3; text.placeholder = "Descripción (opcional)"; }
      }
    }
    [["text", "Texto"], ["note", "Nota"], ["sticker", "Sticker"], ["image", "Imagen"]].forEach(function (k) { var x = foroBtn("fo-sg", k[1], function () { kind = k[0]; title.value = ""; text.value = ""; text.rows = 6; text.placeholder = "Escribí algo"; paint(); }); x.dataset.k = k[0]; seg.appendChild(x); });
    b.appendChild(seg); b.appendChild(area); b.appendChild(err); b.appendChild(go); paint();
    go.addEventListener("click", function () {
      if (go.disabled) return; err.textContent = "";
      var t = title.value.trim(), body = text.value.trim();
      if (kind === "note" && !t && !body) { err.textContent = "Elegí una nota o escribí algo"; return; }
      if (kind === "text" && !t && !body && !file) { err.textContent = "Escribí algo o sumá una imagen"; return; }
      if (kind === "sticker" && !pick) { err.textContent = "Elegí un sticker"; return; }
      if (kind === "image" && !file) { err.textContent = "Elegí una imagen"; return; }
      go.disabled = true; go.textContent = "Publicando…";
      var media = Promise.resolve(null);
      if (kind === "sticker") media = imgGet("stk:" + pick.id).then(function (bl) {
        if (!bl) throw new Error("No se encontró el sticker");
        return (bl.type === "image/png" && bl.size <= 900000 ? Promise.resolve(bl) : foroShrink(bl, 384, "image/png")).then(function (o) { return { blob: o, ext: "png" }; });
      });
      else if ((kind === "image" || kind === "text") && file) media = foroShrink(file, 1280, "image/jpeg", 0.82).then(function (o) { return { blob: o, ext: "jpg" }; });
      media.then(function (m) {
        if (m && m.blob.size > 1048576) throw new Error("La imagen pesa demasiado");
        var path = m ? foroS.uid + "/" + foroUuid() + "." + m.ext : null;
        var up = m ? foroApi("POST", "/storage/v1/object/foro/" + path, m.blob, { "Content-Type": m.blob.type, "x-upsert": "false" }) : Promise.resolve();
        return up.then(function () {
          return foroApi("POST", "/rest/v1/posts", { author: foroS.uid, kind: kind, title: t, body: body, media_path: path }, { Prefer: "return=minimal" }).catch(function (e) {
            if (path) foroApi("DELETE", "/storage/v1/object/foro/" + path).catch(function () {});
            throw e;
          });
        });
      }).then(function () { closeLayer("fopan"); toast("Publicado"); foStatPost(kind, t, body, !!file); foroReload(); }).catch(function (e) { err.textContent = e.message || "No se pudo publicar"; go.disabled = false; go.textContent = "Publicar"; });
    });
  }

  /* ---------- mi cuenta ---------- */
  /* ---------- avisos: comentarios nuevos en tus publicaciones ---------- */
  var FO_SEEN = "tronx.foro.seen";
  function foroSeen() { try { return (localStorage.getItem(FO_SEEN) || "").split("|")[0] === foroS.uid ? localStorage.getItem(FO_SEEN).split("|")[1] || "" : ""; } catch (e) { return ""; } }
  function foroSetSeen(t) { try { localStorage.setItem(FO_SEEN, foroS.uid + "|" + t); } catch (e) { /* sin almacenamiento */ } }
  function foroAviQ() { return "/rest/v1/comments?select=id,post_id,body,created_at,profiles!comments_author_fkey(name),posts!comments_post_id_fkey!inner(author,title)&posts.author=eq." + foroS.uid + "&author=neq." + foroS.uid + "&order=created_at.desc&limit=30"; }
  function foroAvisos(open) {
    if (!foroS) return Promise.resolve();
    return foroApi("GET", foroAviQ()).then(function (rows) {
      rows = Array.isArray(rows) ? rows : []; if (rows.length) foStatMax("rc", 1); var seen = foroSeen(), n = rows.filter(function (r) { return r.created_at > seen; }).length;
      foBadge.textContent = n > 9 ? "9+" : String(n); foBadge.hidden = !n; foBell.setAttribute("aria-label", n ? "Avisos (" + n + " nuevos)" : "Avisos");
      return rows;
    }).catch(function () { return []; });
  }
  function foroOpenAvisos() {
    var b = foroPanel("Avisos"), st = fh("div", "fo-msg", "Cargando…"); b.appendChild(st);
    foroAvisos(true).then(function (rows) {
      if (!foroPanelOpen() || !st.isConnected) return;
      var seen = foroSeen(); st.textContent = "";
      if (!rows.length) { st.className = "fo-msg"; st.appendChild(fh("b", null, "Sin avisos")); st.appendChild(fh("p", null, "Acá vas a ver quién comenta tus publicaciones.")); return; }
      rows.forEach(function (r) {
        var it = foroBtn("fo-av-it" + (r.created_at > seen ? " new" : "")), nm = (r.profiles && r.profiles.name) || "Alguien", tt = (r.posts && r.posts.title) || "tu publicación";
        var t = fh("div", "fo-av-t"); t.appendChild(fh("b", null, nm)); t.appendChild(document.createTextNode(" comentó en ")); t.appendChild(fh("b", null, tt.slice(0, 40)));
        it.appendChild(t); it.appendChild(fh("p", null, r.body.slice(0, 120))); it.appendChild(fh("span", null, foroAgo(r.created_at)));
        it.addEventListener("click", function () {
          foroApi("GET", "/rest/v1/posts?select=id,author,kind,title,body,media_path,likes_count,comments_count,created_at,edited_at,profiles!posts_author_fkey(name,handle,frame,pin,led,nameplate,title,official,avatar,color,photo)&id=eq." + r.post_id).then(function (pp) {
            if (pp && pp[0]) foroOpenPost(pp[0]); else toast("Esa publicación ya no está");
          }).catch(function (e) { toast(e.message); });
        });
        b.appendChild(it);
      });
      foroSetSeen(rows[0].created_at); foBadge.hidden = true;
    });
  }
  function foroOpenAccount() {
    var b = foroPanel("Mi cuenta");
    b.appendChild(fh("h4", "fo-sec", "Tu apodo"));
    b.appendChild(fh("p", "fo-hint", "Es lo que ven los demás. Sale del nombre de tu perfil de Tronx (no se usa tu nombre de Google ni tu correo) y podés cambiarlo acá."));
    var row = fh("form", "fo-cform"), inp = fh("input", "fo-in"); inp.type = "text"; inp.maxLength = 24; inp.value = foroName; inp.setAttribute("aria-label", "Apodo");
    var sv = foroBtn("fo-send", "Guardar"); sv.type = "submit"; row.appendChild(inp); row.appendChild(sv); b.appendChild(row);
    row.addEventListener("submit", function (e) {
      e.preventDefault(); var v = inp.value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
      if (v.length < 2) { toast("Usá al menos 2 caracteres"); return; }
      foroApi("PATCH", "/rest/v1/profiles?id=eq." + foroS.uid, { name: v.slice(0, 24) }, { Prefer: "return=minimal" }).then(function () { foroName = v.slice(0, 24); toast("Apodo guardado"); }).catch(function (er) { toast(er.message); });
    });
    b.appendChild(fh("h4", "fo-sec", "Tu usuario"));
    b.appendChild(fh("p", "fo-hint", "Es único: no puede repetirse. Solo letras minúsculas, números y guion bajo (3 a 20)."));
    var hrow = fh("form", "fo-cform"), hin = fh("input", "fo-in"); hin.type = "text"; hin.maxLength = 20; hin.value = foroHandle; hin.autocapitalize = "none"; hin.autocomplete = "off"; hin.setAttribute("aria-label", "Usuario");
    var hsv = foroBtn("fo-send", "Guardar"); hsv.type = "submit"; hrow.appendChild(fh("span", "fo-at", "@")); hrow.appendChild(hin); hrow.appendChild(hsv); b.appendChild(hrow);
    hrow.addEventListener("submit", function (e) {
      e.preventDefault(); var v = hin.value.trim().toLowerCase().replace(/^@/, "");
      if (!/^[a-z0-9_]{3,20}$/.test(v)) { toast("Usá 3 a 20 letras, números o guion bajo"); return; }
      if (v === foroHandle) { toast("Ese ya es tu usuario"); return; }
      foroApi("PATCH", "/rest/v1/profiles?id=eq." + foroS.uid, { handle: v }, { Prefer: "return=minimal" }).then(function () { foroHandle = v; hin.value = v; toast("Usuario guardado"); foStat("hn"); })
        .catch(function (er) { toast(er.status === 409 ? "Ese usuario ya está en uso" : er.message || "No se pudo guardar"); });
    });
    b.appendChild(fh("h4", "fo-sec", "Personas bloqueadas"));
    var bl = fh("div", "fo-bl", "Cargando…"); b.appendChild(bl);
    foroApi("GET", "/rest/v1/blocks?select=blocked,profiles!blocks_blocked_fkey(name)").then(function (rows) {
      bl.textContent = ""; if (!(rows || []).length) { bl.textContent = "No bloqueaste a nadie."; return; }
      rows.forEach(function (r) {
        var it = fh("div", "fo-bi"); it.appendChild(fh("span", null, (r.profiles && r.profiles.name) || "Usuario"));
        it.appendChild(foroBtn("fo-link", "Desbloquear", function () { foroApi("DELETE", "/rest/v1/blocks?blocker=eq." + foroS.uid + "&blocked=eq." + r.blocked).then(function () { it.remove(); toast("Desbloqueado"); foroReload(); }).catch(function (e) { toast(e.message); }); }));
        bl.appendChild(it);
      });
    }).catch(function (e) { bl.textContent = e.message; });
    b.appendChild(fh("h4", "fo-sec", "Sesión"));
    b.appendChild(foroBtn("fo-go alt", "Cerrar sesión", function () {
      foroSignOut(); closeLayer("fopan"); foroRender(); toast("Sesión cerrada");
    }));
    var del = foroBtn("fo-go danger", "Borrar mi cuenta y mis publicaciones"), armed = 0;
    del.addEventListener("click", function () {
      if (!armed) { armed = 1; del.textContent = "Tocá otra vez para borrar todo, sin vuelta atrás"; setTimeout(function () { armed = 0; del.textContent = "Borrar mi cuenta y mis publicaciones"; }, 5000); return; }
      del.disabled = true; del.textContent = "Borrando…";
      Promise.all([foroApi("GET", "/rest/v1/posts?select=media_path&author=eq." + foroS.uid + "&media_path=not.is.null"), foroApi("GET", "/rest/v1/profiles?select=photo&id=eq." + foroS.uid)]).then(function (rs) {
        var paths = (rs[0] || []).map(function (r) { return r.media_path; }).filter(function (x) { return FORO_PATH_RE.test(x); });
        var ph = rs[1] && rs[1][0] && rs[1][0].photo; if (FORO_PHOTO_RE.test(ph || "")) paths.push(ph);
        return paths.length ? foroApi("DELETE", "/storage/v1/object/foro", { prefixes: paths }) : null;
      }).then(function () { return foroApi("POST", "/rest/v1/rpc/delete_my_account", {}); }).then(function () {
        foroOut(); closeLayer("fopan"); foroRender(); toast("Tu cuenta fue borrada");
      }).catch(function (e) { del.disabled = false; del.textContent = "Borrar mi cuenta y mis publicaciones"; toast(e.message); });
    });
    b.appendChild(del);
  }

  var mnForo = $("mnForo"); if (mnForo) mnForo.addEventListener("click", function () { closeMenuThen(foroOpen); });
  /* pantalla de bienvenida: iniciar sesión arriba y entrar sin cuenta abajo */
  (function () {
    var lb = $("loginBtn"), eb = $("enterBtn"); if (!lb || !eb || foroS || !foroCfg()) return;
    lb.hidden = false; var l = eb.querySelector(".lbl"); if (l) l.textContent = "Entrar sin iniciar sesión";
    lb.addEventListener("click", foroLogin);
  })();
