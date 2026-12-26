  /* ---------- Fase 10.7 · Transformación automática del marco Absoluto Infinito ----------
     Cuatro estados que se repiten en ciclos: Eternidad Sellada → Ruptura de la Eternidad → Eternidad Liberada → Reconstrucción y sellado → Eternidad Sellada…
     Sellada y Liberada duran un tiempo aleatorio propio en cada ciclo; la ruptura y la reconstrucción usan las animaciones ya aprobadas (duración fija).
     El estado NO se guarda ni se escribe en ninguna parte: es una función pura de (semilla del dueño, instante de inicio del dueño, hora actual).
       · semilla = hash del id del perfil · inicio = created_at del perfil (ambos ya están en la tabla "profiles" del Foro, legibles por cualquier visitante)
       · sin cuenta, la semilla y el inicio se generan una vez en el dispositivo y quedan en los ajustes (settings.max.cyc)
     Los mismos datos dan el mismo calendario en cualquier dispositivo y cuentan el tiempo aunque la app esté cerrada.
     La hora de referencia es la del servidor (se calcula la diferencia con el reloj del dispositivo al hablar con el Foro); sin servidor se usa el reloj del dispositivo.
     Sin temporizadores propios: lo mueve el mismo bucle de animación, que solo corre cuando el marco se ve; al volver a verse se calcula el estado actual. */
  var ABCY = { R: 13.5, Z: 19.2, P: [[60, 300, 0.15], [300, 900, 0.25], [900, 1800, 0.25], [1800, 3600, 0.2], [3600, 7200, 0.15]], NAMES: ["sellada", "ruptura", "liberada", "reconstruccion"] };
  /* hash entero determinista (mismos resultados en todos los motores: solo enteros de 32 bits) */
  function abcyH(seed, n, k) {
    var h = (seed ^ Math.imul(n + 1, 0x9E3779B1) ^ Math.imul(k + 1, 0x85EBCA6B)) | 0;
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d); h = Math.imul(h ^ (h >>> 15), 0x846ca68b); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function abcySeedOf(id) { var h = 0x811c9dc5, i; id = String(id); for (i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193); } return h | 0; }
  /* duración (s enteros) del ciclo n; k=0 sellada, k=1 liberada: primero se elige el intervalo según su probabilidad y después el valor dentro del intervalo */
  function abcyDur(seed, n, k) {
    var u = abcyH(seed, n, 2 * k), c = 0, i = 0;
    for (; i < ABCY.P.length - 1; i++) { c += ABCY.P[i][2]; if (u < c) break; }
    return ABCY.P[i][0] + Math.floor(abcyH(seed, n, 2 * k + 1) * (ABCY.P[i][1] - ABCY.P[i][0]));
  }
  /* contexto de un dueño: {s: semilla, t: inicio en ms}; se guardan los inicios acumulados de los ciclos ya calculados */
  function abcyCtxMk(s, t) { return { s: s | 0, t: +t, cum: [0] }; }
  function abcyCycle(cx, n) {
    var c = cx.cum; while (c.length <= n) { var m = c.length - 1; c.push(c[m] + abcyDur(cx.s, m, 0) + ABCY.R + abcyDur(cx.s, m, 1) + ABCY.Z); }
    var a = c[n], ds = abcyDur(cx.s, n, 0), dl = abcyDur(cx.s, n, 1);
    return { n: n, b: [a, a + ds, a + ds + ABCY.R, a + ds + ABCY.R + dl, a + ds + ABCY.R + dl + ABCY.Z] };
  }
  /* estado en el instante now (ms): {n, st 0-3, t s dentro del estado, t0/t1 ms del tramo} */
  function abcyAt(cx, now) {
    var el = Math.max(0, (now - cx.t) / 1000), c = cx.cum, lo, hi, n, cy, st;
    while (c[c.length - 1] <= el) abcyCycle(cx, c.length);
    lo = 0; hi = c.length - 2;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (c[mid] <= el) lo = mid; else hi = mid - 1; }
    n = lo; cy = abcyCycle(cx, n);
    for (st = 3; st > 0 && el < cy.b[st]; st--);
    return { n: n, st: st, t: el - cy.b[st], dur: cy.b[st + 1] - cy.b[st], t0: cx.t + cy.b[st] * 1000, t1: cx.t + cy.b[st + 1] * 1000, cx: cx };
  }

  /* ---------- hora de referencia ---------- */
  var ABCYK = { ld: 0, off: 0, srv: 0, hi: 0, shift: 0 };   /* off: servidor − dispositivo (ms) · srv: 1 si se midió contra el servidor · hi: la hora de referencia nunca retrocede · shift: solo desarrollo */
  /* la hora de referencia no retrocede por pequeñas diferencias entre muestras (menos de 10 s); un salto mayor hacia atrás es una corrección real del reloj y se acepta enseguida, así nunca queda el calendario adelantado esperando que la hora real lo alcance */
  function abcyNow() { var t = Date.now() + ABCYK.off; if (t < ABCYK.hi && t > ABCYK.hi - 10000) t = ABCYK.hi; else ABCYK.hi = t; return t + ABCYK.shift; }
  function abcyCyc(mk) { try { var m = getMax(); if (!m.cyc || typeof m.cyc !== "object") { if (!mk) return {}; m.cyc = {}; } return m.cyc; } catch (e) { return {}; } }   /* solo se crea el registro cuando alguien usa el marco: quien no lo usa no guarda nada */
  function abcySave() { try { saveSettings(); } catch (e) { /* sin ajustes */ } }
  function abcyLoadClock() { var c = abcyCyc(); if (typeof c.off === "number" && isFinite(c.off) && Math.abs(c.off) < 3.2e9) { ABCYK.off = c.off; ABCYK.srv = c.srv ? 1 : 0; } }
  /* una muestra de la hora del servidor (ms): del encabezado Date de las respuestas del Foro o del vencimiento de la sesión */
  function abcySrv(ms) {
    if (!(ms > 1.6e12 && ms < 4.1e12)) return;
    var off = ms - Date.now(); if (ABCYK.srv && Math.abs(off - ABCYK.off) < 1500) return;   /* cambios mínimos no valen una escritura */
    ABCYK.off = off; ABCYK.srv = 1; ABCYK.hi = 0; var c = abcyCyc(false); if (c.t > 0) { c.off = off; c.srv = 1; delete c.hi; abcySave(); }
  }
  function abcySrvDate(r) { try { var d = r && r.headers && r.headers.get("date"), t = d ? Date.parse(d) : NaN; if (t > 0) abcySrv(t + 500); } catch (e) { /* encabezado no visible */ } }
  function abcySrvTok(r) { try { if (r && r.expires_at && r.expires_in) abcySrv((+r.expires_at - +r.expires_in) * 1000); } catch (e) { /* sin dato */ } }

  /* ---------- datos del dueño ---------- */
  var ABCYS = { cx: null, view: null, M: -1, last: 0, seg: null, cxs: null, tryAt: 0, drift: 0, fetching: false, vis: {} };
  var ABCY_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  function abcySelfUid() { try { return (typeof foroS !== "undefined" && foroS && foroS.uid) || ""; } catch (e) { return ""; } }
  function abcyFetchOwner(uid) {
    if (typeof foroApi !== "function" || !ABCY_UUID.test(uid)) return Promise.reject(new Error("sin foro"));
    return foroApi("GET", "/rest/v1/profiles?select=id,created_at&id=eq." + uid).then(function (r) {
      var t = r && r[0] && Date.parse(r[0].created_at); if (!(t > 0)) throw new Error("sin perfil");
      return abcyCtxMk(abcySeedOf(uid), t);
    });
  }
  /* el propio: caché local (cuenta o dispositivo); con cuenta se confirma una vez contra el servidor y no se vuelve a consultar */
  function abcySelf() {
    var c = abcyCyc(), uid = abcySelfUid();
    if (uid) {
      if (c.u === uid && c.t > 0) return ABCYS.cx && ABCYS.cx.k === uid ? ABCYS.cx : (ABCYS.cx = Object.assign(abcyCtxMk(c.s, c.t), { k: uid }));
      if (!ABCYS.fetching && Date.now() >= ABCYS.tryAt) {
        ABCYS.fetching = true;
        abcyFetchOwner(uid).then(function (cx) { var cc = abcyCyc(true); cc.u = uid; cc.s = cx.s; cc.t = cx.t; if (ABCYK.srv) { cc.off = ABCYK.off; cc.srv = 1; } abcySave(); ABCYS.cx = null; ABCYS.fetching = false; ABCYS.M = -1; if (window.abAnim) abAnim.arm(); }).catch(function () { ABCYS.fetching = false; ABCYS.tryAt = Date.now() + 60000; });
      }
      return null;   /* hasta tener los datos del servidor el marco queda sellado */
    }
    if (!(c.t > 0)) { c = abcyCyc(true); c.u = ""; c.s = (Math.floor(Math.random() * 4294967296)) | 0; c.t = abcyNow(); if (ABCYK.srv) { c.off = ABCYK.off; c.srv = 1; } abcySave(); }
    return ABCYS.cx && ABCYS.cx.k === "" ? ABCYS.cx : (ABCYS.cx = Object.assign(abcyCtxMk(c.s, c.t), { k: "" }));
  }
  /* visitante: el mismo cálculo con los datos del dueño del perfil que se visita (se piden una vez y se guardan 10 minutos en memoria) */
  function abcyVisit(uid) {
    var v = ABCYS.vis[uid], now = Date.now(); if (v && now - v.at < 600000) return Promise.resolve(v.cx);
    return abcyFetchOwner(uid).then(function (cx) { var ks = Object.keys(ABCYS.vis); if (ks.length > 20) delete ABCYS.vis[ks[0]]; ABCYS.vis[uid] = { cx: cx, at: now }; return cx; });
  }

  /* ---------- puente con la animación ---------- */
  /* entrar en medio de un estado (primera vez, volver tras ocultarse, reapertura): se lleva la secuencia al punto exacto saltando el reloj y repitiendo solo la última ventana de 1,5-2 s, que es la única parte con memoria (estelas, chispas); el resto de la animación es función del tiempo */
  function abcySeek(st, t) {
    ABCYS.M = st; abAnim.seqReset(); if (!st) return;
    abRuptura.test({ charge: 3.5, hold: null, release: 0 });
    var i, n, W = 1.5;
    function win(q) { var w = Math.min(W, q); abAnim.jump(q - w); n = Math.round(w / 0.05); for (i = 0; i < n; i++) abAnim.adv(0.05); }
    if (st === 1) win(t);
    else if (st === 2) win(ABCY.R + t);
    else {
      win(ABCY.R + 6.5); abRuptura.lazos(); abAnim.adv(0.05);   /* el primer cuadro después de activar los lazos arma el plan de captura */
      if (t > 0.05 + W) abAnim.jump(t - 0.05 - W); n = Math.round(Math.min(W, t - 0.05) / 0.05); for (i = 0; i < n; i++) abAnim.adv(0.05);
    }
    ABCYS.drift = 0;
  }
  function abcyTick() {
    if (!ABCYK.ld) { ABCYK.ld = 1; abcyLoadClock(); }
    var now = abcyNow(), gap = now - ABCYS.last, cx = ABCYS.view || abcySelf(), seg = ABCYS.seg, st, t, M = ABCYS.M;
    ABCYS.last = now;
    if (!cx) { if (M) { abAnim.seqReset(); ABCYS.M = 0; } return; }
    if (!seg || seg.cx !== cx || now >= seg.t1 || now < seg.t0) seg = ABCYS.seg = abcyAt(cx, now);
    st = seg.st; t = (now - seg.t0) / 1000;
    if (M < 0 || gap > 1500 || gap < 0 || ABCYS.cxs !== cx) { ABCYS.cxs = cx; return abcySeek(st, t); }
    if (st !== M) {
      if (M === 0 && st === 1 && t < 1.5) { abRuptura.test({ charge: 3.5, hold: null, release: 0 }); ABCYS.M = 1; }
      else if (M === 1 && st === 2) ABCYS.M = 2;
      else if (M === 2 && st === 3 && t < 1.5) { abRuptura.lazos(); ABCYS.M = 3; }
      else if (M === 3 && st === 0) { abRuptura.cancel(); ABCYS.M = 0; }
      else abcySeek(st, t);
      return;
    }
    /* deriva del reloj de animación frente a la hora real (cuadros perdidos): se corrige solo si pasa de 0,6 s */
    if (st === 1 || st === 3) {
      if (ABR.ph) { var exp = st === 1 ? t : (ABZ.t0 == null ? -9 : ABZ.t0 + t); if (Math.abs(ABR.q - exp) > 0.6) abcySeek(st, t); }
      else if (t < 15) abcySeek(st, t);   /* ruptura o reconstrucción sin secuencia activa (después del fin natural ya no se reinicia) */
    }
  }
  function abcyHook() { try { abcyTick(); } catch (e) { /* el calendario nunca debe detener la animación */ } }
  (function abcyInit() {
    if (typeof window === "undefined" || typeof abAnim === "undefined") return;
    abAnim.hook(abcyHook);
  })();

  /* ---------- herramientas de desarrollo (no existen para el usuario final: solo si el dispositivo tiene la marca "tronx.dev107") ---------- */
  (function abcyDevInit() {
    var on = false; try { on = typeof localStorage !== "undefined" && localStorage.getItem("tronx.dev107") === "1"; } catch (e) { on = false; }
    if (!on || typeof window === "undefined") return;
    function cxOf(x) { return x && x.cum ? x : abcyCtxMk(abcySeedOf(x.id || x.u || "x"), typeof x.t === "number" ? x.t : Date.parse(x.created)); }
    var D = {
      /* estado actual (o el de un dueño dado en un instante dado) */
      info: function () { var cx = ABCYS.view || abcySelf(); if (!cx) return { sin: "datos del dueño pendientes" }; var s = abcyAt(cx, abcyNow()); return { estado: ABCY.NAMES[s.st], ciclo: s.n, t: +s.t.toFixed(2), dur: +s.dur.toFixed(1), restan: +((s.t1 - abcyNow()) / 1000).toFixed(1), animacion: ABCYS.M, q: +ABR.q.toFixed(2), servidor: ABCYK.srv, off: Math.round(ABCYK.off), shift: ABCYK.shift }; },
      at: function (owner, ms) { var s = abcyAt(cxOf(owner), ms == null ? abcyNow() : ms); return { estado: ABCY.NAMES[s.st], ciclo: s.n, t: +s.t.toFixed(2) }; },
      cycle: function (owner, n) { var c = abcyCycle(cxOf(owner), n); return { ciclo: n, sellada: abcyDur(cxOf(owner).s, n, 0), ruptura: ABCY.R, liberada: abcyDur(cxOf(owner).s, n, 1), reconstruccion: ABCY.Z, inicios_s: c.b }; },
      /* forzar un estado: mueve la hora de referencia al inicio del estado pedido (primer pasaje futuro) y deja correr el calendario normal */
      go: function (name, t) {
        var st = typeof name === "number" ? name : ABCY.NAMES.indexOf(name), cx = ABCYS.view || abcySelf(), now = abcyNow(), s = abcyAt(cx, now), cy = abcyCycle(cx, s.n), tgt;
        if (st < 0 || !cx) return false;
        tgt = cx.t + cy.b[st] * 1000; if (tgt + 1000 * ((t || 0)) < now - 1000 * s.t && st < s.st) tgt = cx.t + abcyCycle(cx, s.n + 1).b[st] * 1000;
        ABCYK.shift += tgt + 1000 * (t || 0) - now; ABCYS.seg = null; return D.info();
      },
      skip: function (sec) { ABCYK.shift += sec * 1000; ABCYS.seg = null; return D.info(); },
      hours: function (h) { return D.skip(h * 3600); },
      /* cierre y reapertura: se descarta todo lo que está en memoria del calendario y se vuelve a leer de los ajustes; gapSec = tiempo que pasó con la app cerrada */
      reopen: function (gapSec) { ABCYK.shift += (gapSec || 0) * 1000; ABCYK.hi = 0; ABCYK.ld = 0; ABCYS.cx = null; ABCYS.cxs = null; ABCYS.seg = null; ABCYS.M = -1; ABCYS.last = 0; abAnim.arm(); return D.info(); },
      /* ver el calendario de otro dueño (visitante) en lugar del propio */
      visit: function (owner) { ABCYS.view = cxOf(owner); ABCYS.seg = null; ABCYS.M = -1; return D.info(); },
      visitUid: function (uid) { return abcyVisit(uid).then(function (cx) { ABCYS.view = cx; ABCYS.seg = null; ABCYS.M = -1; return D.info(); }); },
      normal: function () { ABCYK.shift = 0; ABCYS.view = null; ABCYS.seg = null; ABCYS.M = -1; return D.info(); },
      seek: function (st, t) { ABCYS.cxs = null; return abcySeek(st, t); }, consts: ABCY, dur: abcyDur, seed: abcySeedOf, mk: abcyCtxMk, atCx: abcyAt
    };
    window.abcyDev = D;
  })();
