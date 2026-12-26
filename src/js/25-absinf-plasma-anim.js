  /* ---------- Absoluto Infinito · animación del plasma circular (fase 9.1) ----------
     Método: el plasma se descompone en tres capas aditivas (plasma profundo, corrientes principales, filamentos) que suman el aspecto
     estático aprobado. Cada capa se genera UNA vez en 3 instantes de evolución (Web Worker; la textura nunca se regenera por fotograma).
     Por fotograma solo cambian atributos baratos: giro horario de cada capa (12 s / 8 s / 6 s por vuelta) y fundidos entre instantes
     de evolución (las turbulencias cambian de forma a su propio ritmo, independiente del giro). Las descargas son trazos vectoriales
     reutilizados (pool). Tiempo transcurrido real (dt), pausa fuera de pantalla, 60 fps con reducción estable a 30 fps. */
  /* tiempos de reposo (s por vuelta / por ciclo de evolución). Los rápidos anteriores (12/8/6 y 24/15/9) quedan reservados para la sobrecarga: abAnim.set(el,{speed:1.75,turbulence:1.3}) */
  var ABA = { turns: { deep: 21, main: 14.5, fil: 10.5 }, evo: { deep: 31.3, main: 19.6, fil: 11.8 }, fast: { turns: { deep: 12, main: 8, fil: 6 }, evo: { deep: 24, main: 15, fil: 9 } }, keys: 3, step: 3.14, N: 512 };
  function abaGen(K) {
    abEnergia._k = abEnergia._k || {};
    if (abEnergia._k[K] || typeof document === "undefined") return;
    var st = abEnergia._k[K] = { ready: false, urls: [], t0: 0 }, N = ABA.N, got = 0, total = ABA.keys, t0 = Date.now();
    function done(k, ly, canvas) {
      canvas.toBlob(function (b) {
        st.urls[k * 3 + ly] = URL.createObjectURL(b);
        if (++got === total * 3) { st.ready = true; st.ms = Date.now() - t0; }
      }, "image/png");
    }
    function paint(k, res, n) {
      for (var ly = 0; ly < 3; ly++) {
        var cv = document.createElement("canvas"); cv.width = cv.height = n;
        cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(res[ly]), n, n), 0, 0);
        done(k, ly, cv);
      }
    }
    var wk = null;
    try {
      var src = "var ABE_DEFAULTS=" + JSON.stringify(ABE_DEFAULTS) + ";" + abEnergiaPixels.toString() +
        ";onmessage=function(e){var d=e.data,r=abEnergiaPixels(d.K,d.N,{layers:true,time:d.time}),o=[],b=[],i;for(i=0;i<3;i++){o.push(r.layers[i].buffer);}postMessage({k:d.k,n:d.N,l:o},o);};";
      wk = new Worker(URL.createObjectURL(new Blob([src], { type: "text/javascript" })));
      wk.onmessage = function (e) { paint(e.data.k, e.data.l, e.data.n); };
      wk.onerror = function () { wk = null; fb(); };
      for (var k = 0; k < total; k++) wk.postMessage({ K: K, N: N, time: k * ABA.step, k: k });
      st.via = "worker";
    } catch (e) { wk = null; fb(); }
    function fb() {
      if (st.fb) return; st.fb = 1; st.via = "hilo principal"; got = 0; st.urls = []; var n = 320, k = 0;
      (function nx() { if (k >= total) return; var r = abEnergiaPixels(K, n, { layers: true, time: k * ABA.step }); paint(k, r.layers.map(function (l) { return l.buffer; }), n); k++; setTimeout(nx, 60); })();
    }
  }
  /* markup de las capas (se inserta dentro de data-energia-anillo; se rellena el href cuando las texturas están listas) */
  function abaMarkup(K, RC) {
    var CX = 618, CY = 604, x = CX - RC, w = 2 * RC, names = ["deep", "main", "fil"], i, j, s = '<g data-aba-layers="1" opacity="0">';
    for (i = 0; i < 3; i++) {
      s += '<g' + (i ? ' style="mix-blend-mode:plus-lighter"' : '') + ' data-aba-l="' + names[i] + '"><g data-aba-rot="1">';
      for (j = 0; j < ABA.keys; j++) s += '<image data-aba-k="' + (j * 3 + i) + '" x="' + x + '" y="' + (CY - RC) + '" width="' + w + '" height="' + w + '" preserveAspectRatio="none"' + (j ? ' opacity="0"' : '') + '/>';
      s += '</g></g>';
    }
    s += '</g><g data-aba-dis="1" style="mix-blend-mode:plus-lighter">';
    for (i = 0; i < 2; i++) s += '<g data-aba-d="' + i + '" opacity="0"><path data-aba-w="1" fill="none" stroke="#8a3dff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/><path data-aba-c="1" fill="none" stroke="#f1e8ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>';
    return s + '</g>';
  }
  /* controlador */
  var abAnim = (function () {
    var G = { speed: 1, brightness: 1, turbulence: 1, density: 1, discharge: 1, orbSpeed: 1, orbIntensity: 1, orbTrail: 1, orbThickness: 1, orbExpansion: 0, partCount: 1, partIntensity: 1, partSpeed: 1, partRate: 1, partDir: -90, crySpeed: 1, cryIntensity: 1, metSpeed: 1, metIntensity: 1 }, roots = [], raf = 0, last = 0, manual = false, mT = -1, vis = null, mode30 = false, lastR = 0, fpsEma = 16.7, cost = 0, costN = 0, scan = 0, io = null;
    var low = (typeof navigator !== "undefined") && ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2));
    if (low) mode30 = true;
    function sm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
    function prng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var q = Math.imul(s ^ s >>> 15, 1 | s); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
    function mk(el) {
      if (el.hasAttribute("data-abi-root")) return abiMk(el, roots.length + 1);
      var K = parseFloat(el.getAttribute("data-aba-k")) || 1, R0 = 333, RC = R0 + (440 - R0) * K, n = roots.length + 1, r = {
        el: el, K: K, RC: RC, T: 0, pr: { deep: 0, main: 0, fil: 0 }, ev: { deep: 0, main: 0, fil: 0 }, ctl: {}, vis: true, on: 0, fade: 0,
        stat: el.querySelector("[data-energia]"), lay: el.querySelector("[data-aba-layers]"), L: {}, D: [], rnd: prng(7919 * n + 13), id: n
      };
      ["deep", "main", "fil"].forEach(function (nm) { var g = el.querySelector('[data-aba-l="' + nm + '"]'); r.L[nm] = { g: g, rot: g.querySelector("[data-aba-rot]"), im: [].slice.call(g.querySelectorAll("image")) }; });
      [].slice.call(el.querySelectorAll("[data-aba-d]")).forEach(function (g, i) {
        r.D.push({ g: g, w: g.querySelector("[data-aba-w]"), c: g.querySelector("[data-aba-c]"), t0: (i ? 3.1 : 1.3) + r.rnd(), d: 0.4, built: false });
      });
      return r;
    }
    function bolt(r, s) {
      var a = r.rnd() * Math.PI * 2, R0 = 333, ri = R0 + (r.RC - R0) * (0.12 + 0.25 * r.rnd()), L = (r.RC - R0) * (0.5 + 0.4 * r.rnd()), m = 6 + Math.floor(r.rnd() * 4), i, p = [], tw = a + (r.rnd() < .5 ? 1 : -1) * 0.5, d = "", b = "";
      for (i = 0; i <= m; i++) {
        var rr = ri + L * i / m + (i ? (r.rnd() - .5) * 7 : 0), aa = a + (i && i < m ? (r.rnd() - .5) * 0.035 : 0);
        p.push([618 + rr * Math.cos(aa), 604 + rr * Math.sin(aa)]);
      }
      p.forEach(function (q, k) { d += (k ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); });
      var bi = 2 + Math.floor(r.rnd() * (m - 3)), q0 = p[bi], bl = 14 + 14 * r.rnd(), ba = a + (r.rnd() < .5 ? 1 : -1) * (0.05 + 0.04 * r.rnd()), br = ri + L * bi / m + bl;
      b = "M" + q0[0].toFixed(1) + " " + q0[1].toFixed(1) + "L" + (618 + br * Math.cos(ba)).toFixed(1) + " " + (604 + br * Math.sin(ba)).toFixed(1);
      s.w.setAttribute("d", d + b); s.c.setAttribute("d", d + b);
    }
    function ctl(r, k) { var v = r.ctl[k] != null ? r.ctl[k] : G[k]; return ABR.ph ? v * abrMul(r.kind || "ring", k, ABR.c) : v; }
    function upd(r, dt) {
      if (r.kind === "inf") return abiUpd(r, dt, ctl, sm);
      if (r.kind === "orb") return aboUpd(r, dt, ctl, sm);
      if (r.kind === "part") return abpUpd(r, dt, ctl, sm);
      if (r.kind === "cry") return abcUpd(r, dt, ctl, sm);
      if (r.kind === "met") return abmUpd(r, dt, ctl, sm);
      if (r.kind === "rup") return abrUpdR(r, dt);
      if (r.kind === "crk") return abrUpdC(r, dt);
      if (r.kind === "xpl") return abrUpdX(r, dt);
      if (r.kind === "linf") return abrUpdL(r, dt);
      if (r.kind === "lzo") return abrUpdZ(r, dt);
      var sp = ctl(r, "speed"), tu = ctl(r, "turbulence"), de = ctl(r, "density"), br = ctl(r, "brightness"), dc = ctl(r, "discharge"), nm, k = abEnergia._k && abEnergia._k[r.K];
      if (!k) return;
      if (!r.on) {
        if (!k.ready) return;
        r.L.deep.im.concat(r.L.main.im, r.L.fil.im).forEach(function (im) { im.setAttribute("href", k.urls[+im.getAttribute("data-aba-k")]); });
        r.on = 1;
      }
      r.T += dt * sp;
      if (r.on === 1) { r.fade = Math.min(1, r.fade + dt / 1.0); r.lay.setAttribute("opacity", r.fade.toFixed(3)); if (r.stat) r.stat.setAttribute("opacity", (1 - r.fade).toFixed(3)); if (r.fade >= 1) { r.on = 2; if (r.stat) r.stat.setAttribute("display", "none"); } }
      var M = ABA.keys - 1;
      ["deep", "main", "fil"].forEach(function (nm) {
        r.pr[nm] += dt * sp; r.ev[nm] += dt * sp * tu;
        var L = r.L[nm], p = (r.ev[nm] / ABA.evo[nm]) % 2, q = M * (p < 1 ? p : 2 - p), j;
        L.rot.setAttribute("transform", "rotate(" + (360 * (r.pr[nm] / ABA.turns[nm]) % 360).toFixed(3) + " 618 604)");
        for (j = 1; j < ABA.keys; j++) L.im[j].setAttribute("opacity", sm(q - (j - 1)).toFixed(3));
        if (nm !== "deep") L.g.setAttribute("opacity", Math.min(1, de * (nm === "fil" ? 0.5 + 0.5 * tu : 1)).toFixed(3));
      });
      r.L.deep.g.setAttribute("opacity", Math.min(1, 0.7 + 0.3 * de).toFixed(3));
      r.lay.parentNode.style.filter = br === 1 ? "" : "brightness(" + br + ")";
      r.D.forEach(function (s) {
        var u = (r.T - s.t0) / s.d, o = 0;
        if (u >= 1) { s.built = false; s.t0 = r.T + (2 + 3 * r.rnd()) / Math.max(0.05, dc); s.d = 0.25 + 0.35 * r.rnd(); u = -1; }
        if (u >= 0) { if (!s.built) { bolt(r, s); s.built = true; } o = Math.sin(Math.PI * u); o = o * o * dc; }
        s.g.setAttribute("opacity", Math.min(1, o).toFixed(3));
      });
    }
    function frame(ts) {
      raf = 0;
      if (!manual) {
        var dtm = last ? ts - last : 16.7; last = ts;
        if (dtm > 0 && dtm < 200) fpsEma = fpsEma * 0.95 + dtm * 0.05;
        if (!mode30 && fpsEma > 24 && ++frame.slow > 90) mode30 = true; if (fpsEma <= 24) frame.slow = 0;
        if (!mode30 || ts - lastR >= 28) { var dt = Math.min(0.1, (ts - (lastR || ts - 16.7)) / 1000); lastR = ts; run(dt); }
      }
      sched();
    }
    frame.slow = 0;
    function run(dt) {
      var t0 = performance.now(); if (hk) hk();
      abrStep(dt);
      roots.forEach(function (r) { if (vv(r) && r.el.isConnected) upd(r, dt); });
      cost = cost * 0.9 + (performance.now() - t0) * 0.1; costN++;
    }
    function vv(r) { var sv = r.el.ownerSVGElement || r.el; return r.vis && sv._abvis !== false; }
    function active() { return roots.some(function (r) { return vv(r) && r.el.isConnected; }); }
    function sched() { if (!raf && !manual && !document.hidden && active()) raf = requestAnimationFrame(frame); }
    function rescan() {
      roots = roots.filter(function (r) { return r.el.isConnected; });
      [].slice.call(document.querySelectorAll("[data-aba-root],[data-abi-root]")).forEach(function (el) {
        if (el._abr) return; el._abr = 1;
        var r = mk(el); roots.push(r); el._abr = r;
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(el.ownerSVGElement || el); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-destellos]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abp) return;
        var r = abpMk(g, sv, roots.length + 1); sv._abp = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-orb-en]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abo) return;
        var r = aboMk(sv, roots.length + 1); sv._abo = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-gc-en],[data-cr]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abc) return;
        var r = abcMk(sv, roots.length + 1); sv._abc = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-mt-en],[data-mi]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abm) return;
        var r = abmMk(sv, roots.length + 1); sv._abm = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-gc-ck]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abk) return;
        var r = abrMkC(sv, roots.length + 1); sv._abk = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-rup-en]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abr) return;
        var r = abrMk(sv, roots.length + 1); sv._abr = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-xpl]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abx) return;
        var r = abrMkX(sv, roots.length + 1); sv._abx = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-lnf]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abl) return;
        var r = abrMkL(sv, roots.length + 1); sv._abl = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      [].slice.call(document.querySelectorAll("[data-zroot]")).forEach(function (g) {
        var sv = g.ownerSVGElement; if (!sv || sv._abz) return;
        var r = abrMkZ(sv, roots.length + 1); sv._abz = r; roots.push(r);
        if (typeof IntersectionObserver !== "undefined") { if (!io) io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._abvis = e.isIntersecting; }); sched(); }); try { io.observe(sv); } catch (e) { } }
      });
      sched();
    }
    /* 10.7 · el buscador de marcos nuevos ya no corre para siempre: se arma unos segundos cuando se dibuja un marco (o al volver a la app) y se apaga solo; oculta la app no hace nada */
    var hk = null, started = false, scanUntil = 0;
    function scanTick() { if (document.hidden) { clearInterval(scan); scan = 0; return; } rescan(); if (Date.now() > scanUntil) { clearInterval(scan); scan = 0; } }
    function arm() { if (typeof document === "undefined") return; scanUntil = Date.now() + 6000; if (!scan) scan = setInterval(scanTick, 500); }
    function seqReset() { roots.forEach(function (r) { if (r.kind === "rup" || r.kind === "crk" || r.kind === "xpl" || r.kind === "linf" || r.kind === "lzo") r.reset(); }); abRuptura.cancel(); }
    function adv(dt) { abrStep(dt); roots.forEach(function (r) { if (vv(r) && r.el.isConnected) upd(r, dt); }); }
    function start() {
      if (typeof document === "undefined" || started) return; started = true;
      arm(); rescan();
      document.addEventListener("visibilitychange", function () { if (document.hidden) { last = 0; lastR = 0; } else { arm(); sched(); } });
    }
    return {
      start: start, rescan: rescan, arm: arm, hook: function (f) { hk = f; }, seqReset: seqReset, adv: adv, jump: function (dq) { abrStep(dq); }, active: active,
      /* controles independientes (por raíz o globales) para la futura animación de sobrecarga: speed, brightness, turbulence, density, discharge */
      set: function (el, o) { var k; if (!el) { for (k in o) G[k] = o[k]; return; } roots.forEach(function (r) { var sv = r.el.ownerSVGElement || r.el; if (el === r.el || el === sv || (el.contains && (el.contains(r.el)))) for (k in o) r.ctl[k] = o[k]; }); },
      get: function () { return G; },
      /* modo determinista (captura de vídeo): fija el tiempo en ms avanzando en pasos consecutivos */
      setTime: function (ms) { manual = true; if (raf) { cancelAnimationFrame(raf); raf = 0; } if (mT < 0 || ms < mT) { roots.forEach(function (r) { r.T = 0; if (r.kind === "orb") { r.T = 0; r.Tp = 0; r.cache = null; return; } if (r.kind === "part") { r.reset(); return; } if (r.kind === "cry" || r.kind === "met") { r.T = 0; return; } if (r.kind === "rup" || r.kind === "crk" || r.kind === "xpl" || r.kind === "linf" || r.kind === "lzo") { r.reset(); return; } r.pr = r.kind === "inf" ? { main: 0, fil: 0 } : { deep: 0, main: 0, fil: 0 }; r.ev = r.kind === "inf" ? { base: 0, main: 0, fil: 0 } : { deep: 0, main: 0, fil: 0 }; if (r.D) r.D.forEach(function (s, i) { s.t0 = (i ? 3.1 : 1.3) + r.rnd(); s.built = false; }); }); mT = 0; abRuptura.cancel(); } rescanNow(); var dt = (ms - mT) / 1000; mT = ms; abrStep(dt); roots.forEach(function (r) { r.vis = true; upd(r, dt); }); },
      stats: function () { return { mode: mode30 ? "30fps" : "60fps", frameMs: +fpsEma.toFixed(1), updateMs: +cost.toFixed(3), frames: costN, roots: roots.length }; },
      ready: function () { var k, o = abEnergia._k || {}; for (k in o) if (o[k].ready) return o[k]; return null; },
      ready2: function () { return !!(abInfEnergia._k && abInfEnergia._k.ready); },
      forceFps: function (v) { mode30 = v === 30; }
    };
    function rescanNow() { rescan(); }
  })();
  if (typeof window !== "undefined") window.abAnim = abAnim;
  if (typeof document !== "undefined") { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", abAnim.start); else abAnim.start(); }

  /* ---------- fase 9.2 · plasma del infinito ----------
     Cada lóbulo: capa base (nebulosa y masas, sin giro, solo evoluciona por fundidos), capa de corrientes y capa de filamentos
     (aditivas) que giran alrededor del centro del lóbulo en sentido opuesto (derecho antihorario, izquierdo horario: en el cruce
     ambas bajan, así el flujo es continuo). Una concentración luminosa con cola recorre la lemniscata completa cada 16 s y se
     desvanece al acercarse al cruce (el metal la tapa) para reaparecer en el otro lóbulo. Pulsación ±10 % en contrafase. */
  var ABI = { box: { x0: -13, y0: -86, w: 172, h: 172 }, ppu: 1.3, rmax: 78,  keys: 3, step: 3.3, period: 16, turns: { main: 24, fil: 16 }, evo: { base: 40, main: 26, fil: 17 }, pulse: 0.1, pulseT: 8, A: 104, B: 66, cx: 73 };
  function abiGen() {
    abInfEnergia._k = abInfEnergia._k || null;
    if (abInfEnergia._k || typeof document === "undefined") return;
    var st = abInfEnergia._k = { ready: false, urls: { R: [], L: [] } }, got = 0, total = 2 * ABI.keys * 3, t0 = Date.now(), via = "worker";
    function paint(key, k, res, n) {
      for (var ly = 0; ly < 3; ly++) (function (ly) {
        var cv = document.createElement("canvas"); cv.width = cv.height = n;
        cv.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(res[ly]), n, n), 0, 0);
        cv.toBlob(function (b) { st.urls[key][k * 3 + ly] = URL.createObjectURL(b); if (++got === total) { st.ready = true; st.ms = Date.now() - t0; st.via = via; } }, "image/png");
      })(ly);
    }
    var src = "var ABI_BOX=" + JSON.stringify(ABI_BOX) + ",ABI_DEFAULTS=" + JSON.stringify(ABI_DEFAULTS) + ";" + abInfNoise.toString() + ";" + abInfEnergiaPixels.toString() +
      ";onmessage=function(e){var d=e.data,r=abInfEnergiaPixels(d.side,d.ppu,{layers:true,time:d.time,box:d.box,rmax:d.rmax,noEdge:true}),o=r.layers.map(function(l){return l.buffer;});postMessage({key:d.key,k:d.k,n:r.W,l:o},o);};";
    try {
      var url = URL.createObjectURL(new Blob([src], { type: "text/javascript" }));
      ["R", "L"].forEach(function (key) {
        var wk = new Worker(url); wk.onmessage = function (e) { paint(e.data.key, e.data.k, e.data.l, e.data.n); };
        wk.onerror = function () { fb(); };
        for (var k = 0; k < ABI.keys; k++) wk.postMessage({ side: key === "R" ? 1 : -1, ppu: ABI.ppu, time: k * ABI.step, box: ABI.box, rmax: ABI.rmax, key: key, k: k });
      });
    } catch (e) { fb(); }
    function fb() {
      if (st.fb) return; st.fb = 1; via = "hilo principal"; got = 0; st.urls = { R: [], L: [] }; var q = [];
      ["R", "L"].forEach(function (key) { for (var k = 0; k < ABI.keys; k++) q.push([key, k]); });
      (function nx() { var it = q.shift(); if (!it) return; var r = abInfEnergiaPixels(it[0] === "R" ? 1 : -1, 1, { layers: true, time: it[1] * ABI.step, box: ABI.box, rmax: ABI.rmax, noEdge: true }); paint(it[0], it[1], r.layers.map(function (l) { return l.buffer; }), r.W); setTimeout(nx, 80); })();
    }
  }
  function abiMarkup(side) {
    var B = ABI.box, x = side > 0 ? B.x0 : -B.x0 - B.w, cx = side > 0 ? ABI.cx : -ABI.cx, nm = ["base", "main", "fil"], i, j, s = '<g data-abi-lay="1" opacity="0" style="isolation:isolate">';
    for (i = 0; i < 3; i++) {
      s += '<g data-abi-l="' + nm[i] + '"><g data-abi-rot="1">';
      for (j = 0; j < ABI.keys; j++) s += '<image data-abi-k="' + (j * 3 + i) + '" x="' + x + '" y="' + B.y0 + '" width="' + B.w + '" height="' + B.h + '" preserveAspectRatio="none"' + (j ? ' opacity="0"' : '') + '/>';
      s += '</g></g>';
    }
    s += '<g data-abi-t="1">';
    for (i = 0; i < 4; i++) s += '<circle r="' + [24, 19, 15, 11][i] + '" fill="url(#abiTr)" opacity="0"/>';
    /* viñeta estática del lóbulo (la aprobada: oscurece hacia el borde elíptico), común a todas las capas: así no gira con ellas */
    s += '</g><rect x="-170" y="-70" width="340" height="140" fill="url(#abiEd' + (side > 0 ? 'R' : 'L') + ')"/></g>';
    return s;
  }
  function abiMk(el, n) {
    var r = { kind: "inf", el: el, K: 0, T: 0, pr: { main: 0, fil: 0 }, ev: { base: 0, main: 0, fil: 0 }, ctl: {}, vis: true, on: 0, fade: 0, id: n, lobes: [] };
    [].slice.call(el.querySelectorAll("[data-energia-infinito]")).forEach(function (g, i) {
      var o = { side: i ? -1 : 1, g: g, stat: g.querySelector("[data-abi-static]"), lay: g.querySelector("[data-abi-lay]"), L: {}, c: [].slice.call(g.querySelectorAll("circle")) };
      ["base", "main", "fil"].forEach(function (nm) { var q = g.querySelector('[data-abi-l="' + nm + '"]'); o.L[nm] = { g: q, rot: q.querySelector("[data-abi-rot]"), im: [].slice.call(q.querySelectorAll("image")) }; });
      r.lobes.push(o);
    });
    return r;
  }
  function abiUpd(r, dt, ctl, sm) {
    var k = abInfEnergia._k; if (!k) return;
    var sp = ctl(r, "speed"), tu = ctl(r, "turbulence"), de = ctl(r, "density"), br = ctl(r, "brightness"), M = ABI.keys - 1;
    if (!r.on) {
      if (!k.ready) return;
      r.lobes.forEach(function (o) { var u = k.urls[o.side > 0 ? "R" : "L"]; ["base", "main", "fil"].forEach(function (nm) { o.L[nm].im.forEach(function (im) { im.setAttribute("href", u[+im.getAttribute("data-abi-k")]); }); }); });
      r.on = 1;
    }
    r.T += dt * sp;
    var fd = null;
    if (r.on === 1) { r.fade = Math.min(1, r.fade + dt); fd = r.fade; if (fd >= 1) r.on = 2; }
    r.pr.main += dt * sp; r.pr.fil += dt * sp; r.ev.base += dt * sp * tu; r.ev.main += dt * sp * tu; r.ev.fil += dt * sp * tu;
    var tt = 2 * Math.PI * r.T / ABI.period, pl = Math.sin(2 * Math.PI * r.T / ABI.pulseT) * ABI.pulse;
    r.lobes.forEach(function (o) {
      var dir = o.side > 0 ? -1 : 1, cx = o.side * ABI.cx;
      if (fd != null) { o.lay.setAttribute("opacity", fd.toFixed(3)); if (o.stat) { o.stat.setAttribute("opacity", (1 - fd).toFixed(3)); if (r.on === 2) o.stat.setAttribute("display", "none"); } }
      ["base", "main", "fil"].forEach(function (nm) {
        var L = o.L[nm], p = (r.ev[nm] / ABI.evo[nm]) % 2, q = M * (p < 1 ? p : 2 - p), j;
        if (nm !== "base") L.rot.setAttribute("transform", "rotate(" + (dir * 360 * (r.pr[nm] / ABI.turns[nm]) % 360).toFixed(3) + " " + cx + " 0)");
        for (j = 1; j < ABI.keys; j++) L.im[j].setAttribute("opacity", sm(q - (j - 1)).toFixed(3));
        if (nm !== "base") L.g.setAttribute("opacity", Math.min(1, de).toFixed(3));
      });
      var b = br * (1 + (o.side > 0 ? pl : -pl)); o.lay.style.filter = Math.abs(b - 1) < 0.002 ? "" : "brightness(" + b.toFixed(3) + ")";
      o.c.forEach(function (c, i) {
        var t = tt - i * 0.2, x = ABI.A * Math.sin(t), y = ABI.B * Math.sin(t) * Math.cos(t), f = sm((Math.abs(x) - 6) / 30);
        c.setAttribute("cx", x.toFixed(2)); c.setAttribute("cy", y.toFixed(2)); c.setAttribute("opacity", (f * [1, 0.75, 0.5, 0.3][i]).toFixed(3));
      });
    });
  }

  /* ---------- fase 9.3 · órbita dimensional ----------
     Una sola trayectoria elíptica completa (la de abOrbita: ABO_DEFAULTS.ell). La cabeza avanza a velocidad angular uniforme (una vuelta cada 12 s),
     también por las zonas ocultas; en los tramos visibles ilumina los cuadriláteros estáticos de cada pieza (los de atrás quedan bajo el metal, los de
     delante encima, por el orden de dibujo ya aprobado). Controles independientes para la futura sobrecarga:
     orbSpeed (circulación), orbIntensity (luminosidad), orbTrail (longitud de la estela), orbThickness (grosor energético), orbExpansion (escala radial, 0 = fija). */
  var ABO = { period: 10, th0: 2.9, trail: 0.15, pulse: 0.08, pulseT: 7, base: 0.7, swell: 0.055, taus: [0.085, 0.045, 0.024], amp: [0.95, 1, 1], cx: 618, cy: 604 };
  function aboMk(sv, n) {
    var r = { kind: "orb", el: sv, K: 0, T: 0, Tp: 0, ctl: {}, vis: true, on: 2, id: n, cache: null, ex: 0, pcs: [], st: [].slice.call(sv.querySelectorAll("[data-orb-st]")), grp: [].slice.call(sv.querySelectorAll("[data-orbita]")) };
    [].slice.call(sv.querySelectorAll("[data-orb-en]")).forEach(function (g) {
      var L = [].slice.call(g.children).map(function (q) { return [].slice.call(q.children); }), th = L[0].map(function (e) { return +e.getAttribute("data-t"); }), w = L[0].map(function (e) { return +e.getAttribute("data-w"); });
      r.pcs.push({ L: L, th: th, w: w, last: [0, 1, 2, 3].map(function () { return new Float32Array(th.length).fill(-1); }) });
    });
    return r;
  }
  function aboUpd(r, dt, ctl, sm) {
    var sp = ctl(r, "orbSpeed"), ig = ctl(r, "orbIntensity"), tm = ctl(r, "orbTrail"), tk = ctl(r, "orbThickness"), ex = ctl(r, "orbExpansion"), i, l, pc, TP = 2 * Math.PI;
    r.T += dt * sp; r.Tp += dt;
    var thh = ABO.th0 + TP * r.T / ABO.period, Ltr = ABO.trail * tm, wl = [1, tk, Math.sqrt(tk), 1];
    for (var pi = 0; pi < r.pcs.length; pi++) {
      pc = r.pcs[pi];
      for (i = 0; i < pc.th.length; i++) {
        var d = (thh - pc.th[i]) % TP; if (d < 0) d += TP; if (d > TP * 0.97) d -= TP;
        var f = d / TP, a = 0, tf = 0;
        if (f > -0.04 && f < Ltr) { a = f < 0 ? Math.exp(-(f * f) / 0.00016) : 1; tf = 1 - sm((f - 0.55 * Ltr) / (0.45 * Ltr)); }
        for (l = 0; l < 4; l++) {
          var o = 0;
          if (l === 0) { var fs = (f - 0.5 * ABO.swell) / ABO.swell; o = Math.exp(-fs * fs) * pc.w[i] * ig * 0.9; if (o < 0.01) o = 0; }
          else if (a > 0) { o = pc.w[i] * ig * tf * ABO.amp[l - 1] * wl[l] * (f < 0 ? a : Math.exp(-f / ABO.taus[l - 1])); if (o > 1) o = 1; }
          if (o > 0 && ABR.u > 0) { o *= 1 + ABR.u * (0.5 * Math.sin(5 * pc.th[i] + 8 * r.Tp) + 0.32 * Math.sin(11 * pc.th[i] - 12 * r.Tp + l)); if (o > 1) o = 1; if (o < 0) o = 0; }
          if (Math.abs(o - pc.last[l][i]) > 0.006 || (o === 0 && pc.last[l][i] !== 0)) { pc.last[l][i] = o; pc.L[l][i].setAttribute("fill-opacity", o.toFixed(3)); }
        }
      }
    }
    var pu = ABO.base * ((1 - ABO.pulse) + ABO.pulse * (0.5 + 0.5 * Math.sin(TP * r.Tp / ABO.pulseT)));
    r.st.forEach(function (g) { g.setAttribute("opacity", pu.toFixed(3)); });
    if (ex !== r.ex) { r.ex = ex; var sc = 1 + ex, tr = ex ? "translate(" + (ABO.cx * (1 - sc)).toFixed(2) + " " + (ABO.cy * (1 - sc)).toFixed(2) + ") scale(" + sc.toFixed(4) + ")" : ""; r.grp.forEach(function (g) { if (tr) g.setAttribute("transform", tr); else g.removeAttribute("transform"); }); }
  }

  /* ---------- fase 9.4 · partículas y destellos cósmicos ----------
     Se reutilizan los 6 destellos y 10 micropartículas ya dibujados (data-destello) como un conjunto de capacidad fija: cada ranura recorre su ciclo
     (espera, aparición, permanencia, desvanecimiento) con parámetros aleatorios generados solo al empezar el ciclo; no se crean ni destruyen nodos.
     Controles para la futura sobrecarga: partCount (0-1, fracción de ranuras activas), partIntensity, partSpeed (desplazamiento de micropartículas),
     partRate (frecuencia de aparición), partDir (dirección del movimiento en grados; -90 = hacia arriba). */
  var ABQ = { cx: 618, cy: 604, star: { inT: [0.8, 1.5], stayT: [2, 5], outT: [1, 2], wait: [0.2, 1.6], min: 5, jit: [10, 14] }, micro: { life: [5, 9], wait: [0.1, 0.9], min: 10, travel: [18, 44], lat: [3, 9], jit: 9 }, flash: { every: [4, 8], dur: 1.5 } };
  function abpRng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
  function abpMk(g, sv, n) {
    var r = { kind: "part", el: sv, K: 0, ctl: {}, vis: true, on: 2, id: n, stars: [], micro: [] };
    [].slice.call(g.children).forEach(function (e) {
      var tr = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(e.getAttribute("transform") || ""); if (!tr) return;
      var o = { g: e, x: +tr[1], y: +tr[2], o: +e.getAttribute("opacity") || 1, id: e.getAttribute("data-destello") };
      o.layers = { glow: e.querySelector('[data-capa="resplandor"]'), halo: e.querySelector('[data-capa="halo"]'), rays: e.querySelector('[data-capa="rayos"]'), core: e.querySelector('[data-capa="nucleo"]') };
      o.r0 = Math.sqrt((o.x - ABQ.cx) * (o.x - ABQ.cx) + (o.y - ABQ.cy) * (o.y - ABQ.cy)); o.ux = (o.x - ABQ.cx) / (o.r0 || 1); o.uy = (o.y - ABQ.cy) / (o.r0 || 1);
      (o.id.charAt(0) === "p" ? r.stars : r.micro).push(o);
    });
    r.reset = function () {
      r.T = 0; r.rnd = abpRng(4417 + 31 * n); r.flash = null; r.nextFlash = 3 + 3 * r.rnd();
      r.stars.forEach(function (o, i) { abpStar(r, o, true); });
      r.micro.forEach(function (o, i) { abpMicro(r, o, true); });
    };
    r.reset();
    return r;
  }
  function abpR(r, a, b) { return a + (b - a) * r.rnd(); }
  function abpStar(r, o, init) {   /* nuevo ciclo: espera y parámetros aleatorios */
    var C = ABQ.star, vis = 0; r.stars.forEach(function (q) { if (q.st > 0) vis++; });
    o.st = 0; o.t = 0; o.d = init ? abpR(r, 0, 1.0) : abpR(r, C.wait[0], C.wait[1]); if (!init && vis < C.min) o.d = abpR(r, 0.05, 0.3);
    o.jx = 0; o.jy = 0; o.op = 0; o.sc = 1;
    o.f1 = abpR(r, 0.22, 0.6); o.f2 = abpR(r, 0.5, 1.1); o.f3 = abpR(r, 0.18, 0.5); o.p1 = abpR(r, 0, 6.28); o.p2 = abpR(r, 0, 6.28); o.p3 = abpR(r, 0, 6.28);
    o.dIn = abpR(r, C.inT[0], C.inT[1]); o.dStay = abpR(r, C.stayT[0], C.stayT[1]); o.dOut = abpR(r, C.outT[0], C.outT[1]);
  }
  function abpStart(r, o) {   /* al aparecer: pequeña variación de posición (solo hacia afuera, nunca hacia la foto) */
    var dx = o.x - ABQ.cx, dy = o.y - ABQ.cy, L = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / L, uy = dy / L, out = abpR(r, 0, ABQ.star.jit[0]), tg = abpR(r, -ABQ.star.jit[1], ABQ.star.jit[1]);
    o.jx = ux * out - uy * tg; o.jy = uy * out + ux * tg;
  }
  function abpMicro(r, o, init) {
    var C = ABQ.micro, vis = 0; r.micro.forEach(function (q) { if (q.st > 0) vis++; });
    o.st = 0; o.t = 0; o.d = init ? abpR(r, 0, 1.2) : abpR(r, C.wait[0], C.wait[1]); if (!init && vis < C.min) o.d = abpR(r, 0.05, 0.25);
    o.life = abpR(r, C.life[0], C.life[1]); o.travel = abpR(r, C.travel[0], C.travel[1]); o.lat = abpR(r, C.lat[0], C.lat[1]) * (r.rnd() < 0.5 ? -1 : 1); o.lf = abpR(r, 0.6, 1.2); o.lp = abpR(r, 0, 6.28);
    o.lev = abpR(r, 0.55, 1.25); o.jx = abpR(r, -C.jit, C.jit); o.jy = abpR(r, -C.jit, C.jit); o.u = 0;
    o.tv = o.travel; if (init && r.rnd() < 0.75) { o.st = 1; o.u = r.rnd(); o.d = 0; }
  }
  function abpUpd(r, dt, ctl, sm) {
    var cnt = ctl(r, "partCount"), ig = ctl(r, "partIntensity"), spd = ctl(r, "partSpeed"), rate = Math.max(0.05, ctl(r, "partRate")), da = ctl(r, "partDir") * Math.PI / 180, TP = 2 * Math.PI, i, o;
    r.T += dt; var pc0 = ABR.c * 45 + ABR.u * 30;
    var ns = Math.round(cnt * r.stars.length), nm = Math.round(cnt * r.micro.length);
    /* destello especial */
    r.nextFlash -= dt;
    if (!r.flash && r.nextFlash <= 0) {
      var cand = r.stars.filter(function (q) { return q.st === 2; });
      if (cand.length) { var f = cand[Math.floor(r.rnd() * cand.length)]; if (f.d - f.t < ABQ.flash.dur) f.d = f.t + ABQ.flash.dur; r.flash = { o: f, t: 0 }; r.nextFlash = abpR(r, ABQ.flash.every[0], ABQ.flash.every[1]); } else r.nextFlash = 0.4;
    }
    for (i = 0; i < r.stars.length; i++) {
      o = r.stars[i];
      if (o.st === 0 && i >= ns) { o.g.setAttribute("opacity", "0"); continue; }
      o.t += dt * (o.st === 0 ? rate : 1);
      if (o.t >= o.d) {
        if (o.st === 0) { o.st = 1; o.t = 0; o.d = o.dIn; abpStart(r, o); }
        else if (o.st === 1) { o.st = 2; o.t = 0; o.d = o.dStay; }
        else if (o.st === 2) { o.st = 3; o.t = 0; o.d = o.dOut; }
        else { abpStar(r, o, false); if (r.flash && r.flash.o === o) { r.flash = null; } }
      }
      var op = 0, sc = 1, tw = 0.65 + 0.35 * Math.min(1, Math.max(0, 0.5 + 0.5 * (0.65 * Math.sin(TP * o.f1 * r.T + o.p1) + 0.35 * Math.sin(TP * o.f2 * r.T + o.p2)))), ss = 1.025 + 0.125 * Math.sin(TP * o.f3 * r.T + o.p3);
      if (o.st === 1) { var e = sm(o.t / o.d); op = e * tw; sc = ss * (0.45 + 0.55 * e); }
      else if (o.st === 2) { op = tw; sc = ss; }
      else if (o.st === 3) { var e2 = 1 - sm(o.t / o.d); op = e2 * tw; sc = ss * (0.7 + 0.3 * e2); }
      var fb = 0, fl = r.flash && r.flash.o === o;
      if (fl) { var fu = r.flash.t / ABQ.flash.dur; if (fu >= 1) { r.flash = null; fl = false; fb = 0; o.fx = 1; } else { var bs = Math.sin(Math.PI * fu); fb = bs * bs; } }
      if (o.st === 0) { if (o.op !== 0) { o.op = 0; o.g.setAttribute("opacity", "0"); } continue; }
      o.g.setAttribute("opacity", Math.min(1, o.o * ig * op * (1 + 0.35 * fb)).toFixed(3));
      o.g.setAttribute("transform", "translate(" + (o.x + o.jx - o.ux * Math.min(pc0, Math.max(0, o.r0 - 400))).toFixed(2) + " " + (o.y + o.jy - o.uy * Math.min(pc0, Math.max(0, o.r0 - 400))).toFixed(2) + ") scale(" + (sc).toFixed(3) + ")");
      o.op = 1;
      if (fb > 0 || o.fx) {
        var L = o.layers; o.fx = 0;
        if (L.core) L.core.setAttribute("transform", "scale(" + (1 + 0.45 * fb).toFixed(3) + ")");
        if (L.rays) L.rays.setAttribute("transform", "scale(" + (1 + 0.9 * fb).toFixed(3) + ")");
        if (L.halo) L.halo.setAttribute("transform", "scale(" + (1 + 0.55 * fb).toFixed(3) + ")");
        if (L.glow) L.glow.setAttribute("transform", "scale(" + (1 + 0.35 * fb).toFixed(3) + ")");
      }
    }
    if (r.flash) r.flash.t += dt;
    for (i = 0; i < r.micro.length; i++) {
      o = r.micro[i];
      if (o.st === 0) {
        if (i >= nm) { o.g.setAttribute("opacity", "0"); continue; }
        o.t += dt * rate;
        if (o.t >= o.d) {
          o.st = 1; o.u = 0;
          var ux = Math.cos(da), uy = Math.sin(da), tv = o.travel, bx = o.x + o.jx - ABQ.cx, by = o.y + o.jy - ABQ.cy, rr, n2 = 0;
          do { rr = Math.sqrt((bx + ux * tv) * (bx + ux * tv) + (by + uy * tv) * (by + uy * tv)); tv *= 0.85; } while (rr < o.r0 - 12 && ++n2 < 20 && tv > 6);
          o.tv = Math.max(6, tv / 0.85 > o.travel ? o.travel : tv);
        }
        else { if (o.op !== 0) { o.op = 0; o.g.setAttribute("opacity", "0"); } continue; }
      }
      o.u += dt * spd / o.life;
      if (o.u >= 1) { abpMicro(r, o, false); o.g.setAttribute("opacity", "0"); o.op = 0; continue; }
      var u = o.u, env = Math.min(1, u / 0.22) * Math.min(1, (1 - u) / 0.3), es = u * u * (3 - 2 * u), ux2 = Math.cos(da), uy2 = Math.sin(da), px = -uy2, py = ux2, lat = o.lat * Math.sin(TP * o.lf * u + o.lp) * Math.sin(Math.PI * u);
      env = env * env * (3 - 2 * env);
      o.g.setAttribute("opacity", Math.min(1, o.o * o.lev * ig * env).toFixed(3));
      o.g.setAttribute("transform", "translate(" + (o.x + o.jx + ux2 * o.tv * es + px * lat - o.ux * Math.min(pc0, Math.max(0, o.r0 - 400))).toFixed(2) + " " + (o.y + o.jy + uy2 * o.tv * es + py * lat - o.uy * Math.min(pc0, Math.max(0, o.r0 - 400))).toFixed(2) + ")");
      o.op = 1;
    }
  }

  /* ---------- fase 9.5 · cristales ----------
     Solo luz interna: capas de resplandor ya dibujadas dentro de cada cristal (opacidad 0 = cristal aprobado) cuya opacidad sube y baja; no hay
     cambios de escala, posición ni forma. Cristal grande: ciclo de 6 s; la energía nace en el centro (halo + destello), recorre las facetas hacia
     ambas puntas y vuelve despacio al reposo. Cristales del infinito: pulsación menos intensa (45 %) y desfasada entre sí.
     Controles: crySpeed (ritmo del ciclo), cryIntensity (luminosidad). */
  var ABC = { period: 6, small: { period: 5.2, amp: 0.72, off: [0.12, 0.56] }, big: { halo: [0.26, 0.26, 0.55], sup: [0.4, 0.26, 0.5], inf: [0.4, 0.26, 0.5], tipsup: [0.56, 0.22, 0.55], tipinf: [0.56, 0.22, 0.55], flare: [0.27, 0.16, 0.6] } };
  /* fase 10.1: nivel de luz sostenido por la carga: [carga a la que empieza (núcleo primero, luego facetas y puntas), nivel máximo] */
  var ABRW = { halo: 0.9, flare: 0.75, sup: 0.7, inf: 0.7, tipsup: 0.5, tipinf: 0.5 };
  var ABRC = { halo: [0, 0.9], flare: [0.05, 0.6], sup: [0.12, 0.85], inf: [0.12, 0.85], tipsup: [0.35, 0.85], tipinf: [0.35, 0.85] };
  function abcMk(sv, n) {
    var r = { kind: "cry", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, gc: {}, sm: {} };
    [].slice.call(sv.querySelectorAll("[data-gc]")).forEach(function (e) { r.gc[e.getAttribute("data-gc")] = { e: e, v: -1 }; });
    [].slice.call(sv.querySelectorAll("[data-cr]")).forEach(function (e) { r.sm[e.getAttribute("data-cr")] = { e: e, v: -1 }; });
    return r;
  }
  function abcBell(u, c, w) { var d = Math.abs(u - c) / w; if (d >= 1) return 0; var x = 1 - d; return x * x * (3 - 2 * x); }
  function abcSet(o, v) { if (Math.abs(v - o.v) > 0.004 || (v === 0 && o.v !== 0)) { o.v = v; o.e.setAttribute("opacity", v.toFixed(3)); } }
  function abcUpd(r, dt, ctl, sm) {
    var sp = ctl(r, "crySpeed"), ig = ctl(r, "cryIntensity"), k;
    r.T += dt * sp;
    var u = (r.T / ABC.period) % 1;
    for (k in r.gc) { var c = ABC.big[k]; if (c) { var pv = Math.min(1, ig * c[2] / 0.55 * 1.0 * abcBell(u, c[0], c[1])), rq = ABRC[k]; if (rq && ABR.c > 0) { var lv = abrSm((ABR.c - rq[0]) / (1 - rq[0])) * rq[1], wk = ABR.wake * ABRW[k] * rq[1]; if (wk > lv) lv = wk; if (k === "halo") lv = Math.max(lv, 0.95 * ABR.conc); else if (k === "flare") lv = Math.max(lv, 0.5 * ABR.conc + 0.4 * ABR.kp); else if (k === "sup" || k === "inf") lv = Math.max(lv, 0.5 * ABR.conc + 0.28 * ABR.kp); else if (k === "tipsup" || k === "tipinf") lv = Math.max(lv, 0.4 * ABR.kp); pv = 1 - (1 - pv) * (1 - lv); } if (ABZ.cf > 0 && (k === "halo" || k === "flare" || k === "sup" || k === "inf" || k === "tipsup" || k === "tipinf")) pv = 1 - (1 - pv) * (1 - 0.9 * ABZ.cf); abcSet(r.gc[k], pv); } }
    var S = ABC.small, uu;
    if (r.sm.sup) { uu = ((r.T / S.period) + S.off[0]) % 1; abcSet(r.sm.sup, 1 - (1 - Math.min(1, ig * S.amp * 0.9 * abcBell(uu, 0.5, 0.5))) * (1 - Math.max(ABR.cs * 0.9, ABR.sb))); }
    if (r.sm.inf) { uu = ((r.T / S.period) + S.off[1]) % 1; abcSet(r.sm.inf, 1 - (1 - Math.min(1, ig * S.amp * 0.9 * abcBell(uu, 0.5, 0.5))) * (1 - Math.max(ABR.cs * 0.9, ABR.sb))); }
    if (ABZ.cf > 0) { if (r.sm.sup) abcSet(r.sm.sup, 1 - (1 - r.sm.sup.v) * (1 - 0.9 * ABZ.cf)); if (r.sm.inf) abcSet(r.sm.inf, 1 - (1 - r.sm.inf.v) * (1 - 0.9 * ABZ.cf)); }
  }

  /* ---------- fase 9.6 · reflejos metálicos dinámicos ----------
     Hojas del marco: cada tramo tiene su propio ciclo (8-14 s) y un recorrido de 3-5 s; la mancha de luz sigue la línea media de la hoja, nace,
     alcanza el máximo y se apaga (sin² del avance), con menos intensidad en las zonas bajas (sombra). Infinito: un recorrido de 5 s cada 13 s
     por toda la curva (ambos lóbulos). Todo es opacidad / gradientTransform / guiones: no cambia ninguna geometría. Controles: metSpeed, metIntensity. */
  var ABM = { inf: { per: 13, dur: 5, off: 8.4 }, face: [108, 90, 1], crest: [72, 60, 1] };
  function abmMk(sv, n) {
    var r = { kind: "met", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, tr: [], mi: [], ru: [] }, g = {};
    [].slice.call(sv.querySelectorAll("[data-mtg]")).forEach(function (e) { g[e.getAttribute("data-mtg")] = e; });
    [].slice.call(sv.querySelectorAll("[data-mt]")).forEach(function (e) {
      var k = e.getAttribute("data-mt"), c = k.slice(-1) === "c", f = e.getAttribute("data-mtt"), o = { e: e, g: g[k], w: parseFloat(e.getAttribute("data-mtw")) || 1, crest: c, k: k.slice(0, -1), v: -1, gt: "" };
      if (f) { var q = f.split(",").map(Number); o.per = q[0]; o.dur = q[1]; o.off = q[2]; o.smp = e.getAttribute("data-mtp").split(";").map(function (z) { return z.split(",").map(Number); }); }
      r.tr.push(o);
    });
    r.tr.forEach(function (o) { if (!o.smp) { var m = r.tr.filter(function (z) { return z.k === o.k && z.smp; })[0]; if (m) { o.per = m.per; o.dur = m.dur; o.off = m.off; o.smp = m.smp; } } });
    [].slice.call(sv.querySelectorAll("[data-mi]")).forEach(function (e) { var l = e.getAttribute("data-mil").split(",").map(Number); r.mi.push({ e: e, len: l[0], op: l[1], v: -1 }); });
    [].slice.call(sv.querySelectorAll("[data-ru]")).forEach(function (e) { r.ru.push({ e: e, k: e.getAttribute("data-ru"), v: -1 }); });
    return r;
  }
  function abmUpd(r, dt, ctl, sm) {
    var sp = ctl(r, "metSpeed"), ig = ctl(r, "metIntensity"), i, o, T, lo, n, s, e, pos, f, j, a, b, u, x, y, an, lf, env, m, am, v;
    r.T += dt * sp; T = r.T;
    for (i = 0; i < r.ru.length; i++) { o = r.ru[i]; v = o.k === "core" ? Math.min(1, Math.pow(ABR.c, 1.2) * 0.95 + 0.25 * ABR.ov) : Math.min(1, ABR.c * 0.9 + ABR.ov * 0.35 * (0.5 + 0.5 * Math.sin(T * 17 + 1)) * (0.6 + 0.4 * Math.sin(T * 29))); v = Math.max(v, ABZ.up * (o.k === "core" ? 0.95 : 0.6)); if (Math.abs(v - o.v) > 0.004 || (v === 0 && o.v !== 0)) { o.v = v; o.e.setAttribute("opacity", v.toFixed(3)); } }
    for (i = 0; i < r.tr.length; i++) {
      o = r.tr[i]; if (!o.smp) continue;
      lo = (T + o.off) % o.per;
      if (lo < o.dur) {
        n = Math.floor((T + o.off) / o.per); s = lo / o.dur; e = s * 0.6 + 0.4 * s * s * (3 - 2 * s); pos = n % 2 ? 1 - e : e;
        f = pos * 20; j = Math.min(19, Math.floor(f)); u = f - j; a = o.smp[j]; b = o.smp[j + 1];
        x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u; an = a[2] + (b[2] - a[2]) * u; lf = a[3] + (b[3] - a[3]) * u;
        env = Math.sin(Math.PI * s); env *= env;
        m = o.crest ? ABM.crest : ABM.face;
        v = Math.min(1, ig * m[2] * lf * env * o.w);
        o.e.setAttribute("opacity", v.toFixed(3)); o.v = v;
        if (o.g) o.g.setAttribute("gradientTransform", "translate(" + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + an.toFixed(1) + ") scale(" + m[0] + " " + m[1] + ")");
      } else if (o.v !== 0) { o.v = 0; o.e.setAttribute("opacity", "0"); }
    }
    if (r.mi.length) {
      var I = ABM.inf; lo = (T + I.off) % I.per;
      var fs = ABZ.mp >= 0 ? Math.sin(Math.PI * ABZ.mp) : 0, fe = fs * fs, ae = 0;
      if (lo < I.dur) { var sa_ = lo / I.dur; ae = Math.sin(Math.PI * sa_); ae *= ae; }
      if (fe > ae) {
        /* 10.6.3.1 · reflejo breve que recorre la estructura metálica del infinito al encontrarse las corrientes */
        s = ABZ.mp; e = s * 0.7 + 0.3 * s * s * (3 - 2 * s); pos = e * 100; env = fe;
        for (i = 0; i < r.mi.length; i++) { o = r.mi[i]; o.e.setAttribute("stroke-dashoffset", (-(pos - o.len / 2)).toFixed(2)); o.e.setAttribute("opacity", Math.min(1, ig * o.op * 1.92 * 1.25 * env).toFixed(3)); o.v = 1; }
      } else if (lo < I.dur) {
        n = Math.floor((T + I.off) / I.per); s = lo / I.dur; e = s * 0.7 + 0.3 * s * s * (3 - 2 * s); pos = (n % 2 ? 1 - e : e) * 100; env = Math.sin(Math.PI * s); env *= env;
        for (i = 0; i < r.mi.length; i++) { o = r.mi[i]; o.e.setAttribute("stroke-dashoffset", (-(pos - o.len / 2)).toFixed(2)); o.e.setAttribute("opacity", Math.min(1, ig * o.op * 1.92 * env).toFixed(3)); o.v = 1; }
      } else for (i = 0; i < r.mi.length; i++) { o = r.mi[i]; if (o.v !== 0) { o.v = 0; o.e.setAttribute("opacity", "0"); } }
    }
  }

