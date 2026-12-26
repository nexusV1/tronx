  /* ---------- Fase 10 · Ruptura de la Eternidad (animación especial del marco Absoluto Infinito) ----------
     Secuencia independiente por etapas. 10.1 = acumulación de energía (3 s): una "carga" c (0..1) con curva suave que crece sobre todo en el último segundo
     modula, sin tocar las animaciones ambientales, los controles de cada una (plasma, infinito, órbita, partículas) y los niveles de luz de los cristales.
     La activación es solo manual, para pruebas: abRuptura.test({charge, hold, release}) / abRuptura.cancel(). Las etapas siguientes (fragmentación,
     expansión, reconstrucción) se añaden como nuevas fases del mismo reloj. Sin flashes, vibraciones, cambios de escala del avatar ni movimiento del avatar. */
  var ABR = { c: 0, cs: 0, ph: 0, t: 0, q: 0, rel: 1, cfg: null, delay: 0.4, wake: 0, st: -1, ov: 0, u: 0, au: 0, sb: 0, ds: -1, conc: 0, kq: 0, kp: 0, pre: 0, ex: -1, pz: 0 };
  var ABX = { p0: 5.7, p1: 6.2, e: 6.35 };
  var ABZ = { t0: null, cons: 0, rc: 0, tsm: 0, sch: null, sp: -1, up: 0, cf: 0, cl: 0, sa: 0, mp: -1, pb: 0 };
  function abrZReset() { ABZ.t0 = null; ABZ.sch = null; ABZ.sp = -1; ABZ.up = 0; ABZ.cf = 0; ABZ.mp = -1; ABZ.pb = 0; ABZ.cl = 0; ABZ.sa = 0; ABZ.cons = 0; ABZ.rc = 0; }   /* fase 10.6.1: instante (reloj de la secuencia) de la activación manual de los lazos de energía */   /* fase 10.3: últimos 0,5 s de preparación · pausa de tensión (0,15 s) · explosión */
  function abrSm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
  function abrCurve(s) { s = s < 0 ? 0 : s > 1 ? 1 : s; return abrSm(Math.pow(s, 2.2)); }
  function abrWin(q, a, b) { return q <= a || q >= b ? -1 : (q - a) / (b - a); }
  /* acontecimientos de la sobrecarga (fase 10.1.1), en segundos desde el inicio de la secuencia:
     despertar 0-0,7 · corrientes 0,7-2 · sobrecarga del infinito 2-2,7 · inestabilidad 2,7-3,5 (y se mantiene en la carga máxima) */
  function abrEvents() {
    var q = ABR.q, xd = 1, r;
    ABR.ex = q >= ABX.e ? q - ABX.e : -1;
    if (ABR.ex >= 0) { xd = 1 - abrSm(ABR.ex / 2.2); ABR.c *= xd; ABR.cs *= xd; ABR.rel *= xd; }
    r = ABR.rel;
    ABR.pre = q < ABX.p0 ? 0 : Math.min(1, abrSm((q - ABX.p0) / (ABX.p1 - ABX.p0))) * (ABR.ex >= 0 ? 1 - abrSm(ABR.ex / 0.3) : 1); ABR.pz = q >= ABX.p1 && q < ABX.e ? 1 : 0;
    ABR.wake = abrSm(q / 0.7) * r;
    ABR.st = q > 0.7 && q < 2.8 ? (q - 0.7) / 1.3 : -1;
    ABR.ov = abrSm((q - 1.9) / 0.6) * r;
    ABR.u = abrSm((q - 2.7) / 0.8) * r;
    ABR.au = abrSm((q - 2.4) / 1.3) * r;
    var b = abrWin(q, 1.95, 2.75); ABR.sb = b < 0 ? 0 : Math.pow(Math.sin(Math.PI * b), 2);
    ABR.ds = abrWin(q, 2.0, 2.75);
    ABR.conc = abrSm((q - 2.4) / 1.1) * r;
    ABR.kq = q < 3.4 ? 0 : Math.min(1, (q - 3.4) / 2.8); ABR.kp = ABR.kq * r;
  }
  /* paso del reloj de la secuencia (una vez por fotograma) */
  function abrStep(dt) {
    if (!ABR.ph) return;
    var C = ABR.cfg, d = ABR.delay;
    ABR.t += dt; ABR.q += dt;
    if (ABR.ph === 1 && ABR.t >= C.charge) { ABR.ph = 2; ABR.t -= C.charge; }
    if (ABR.ph === 2 && C.hold != null && ABR.t >= C.hold) { if (C.release) { ABR.ph = 3; ABR.t -= C.hold; } else ABR.t = C.hold; }
    if (ABR.ph === 3 && ABR.t >= C.release) { ABR.ph = 0; ABR.t = 0; ABR.q = 0; ABR.c = 0; ABR.cs = 0; ABR.rel = 1; abrEvents(); ABR.wake = ABR.ov = ABR.u = ABR.au = ABR.sb = ABR.conc = ABR.kq = ABR.kp = ABR.pre = ABR.pz = 0; ABR.ex = -1; ABR.st = ABR.ds = -1; return; }
    if (ABR.ph === 1) { ABR.c = abrCurve(ABR.t / C.charge); ABR.cs = abrCurve((ABR.t - d) / (C.charge - d)); ABR.rel = 1; }
    else if (ABR.ph === 2) { ABR.c = 1; ABR.cs = 1; ABR.rel = 1; }
    else { ABR.c = 1 - abrSm(ABR.t / C.release); ABR.cs = 1 - abrSm((ABR.t - 0.25) / (C.release - 0.25)); ABR.rel = ABR.c; }
    abrEvents();
    abrSeal();
  }
  /* 10.6.3 · calendario del sellado (s en segundos desde la activación de los lazos): mantener 0,5 · activación 0,5 · regeneración 2,6 · núcleo 0,5 · pulsación 1,8 · calma 1,0 */
  function abrSeal() {
    var S = ABZ.sch; ABZ.sp = -1; ABZ.up = 0; ABZ.cf = 0; ABZ.mp = -1; ABZ.pb = 0;
    if (!S || ABZ.t0 == null || !ABR.ph) return;
    var zu = ABR.q - ABZ.t0, tm = S.s3 + 1.1;
    if (zu >= S.s3 && zu < S.s3 + 1.6) ABZ.sp = (zu - S.s3) / 1.1;
    /* reacción del infinito superior: subida suave, pico al encontrarse las corrientes y descenso coseno de 1,8 s (la calma completa dura 1,5 s tras la pulsación) */
    var dd = zu - (tm + 0.15);
    ABZ.up = abrSm((zu - (tm - 0.6)) / 0.6) * (dd <= 0 ? 1 : 0.5 * (1 + Math.cos(Math.PI * Math.min(1, dd / 1.8))));
    ABZ.cf = Math.exp(-Math.pow((zu - (tm + 0.4)) / 0.35, 2)) * abrSm((zu - (tm - 0.3)) / 0.3);
    var pd = zu - (tm + 0.3);
    ABZ.pb = abrSm((zu - (tm - 0.3)) / 0.5) * (pd <= 0 ? 1 : 0.5 * (1 + Math.cos(Math.PI * Math.min(1, pd / 1.5))));
    if (zu >= tm - 0.05 && zu < tm + 1.25) ABZ.mp = (zu - (tm - 0.05)) / 1.3;
    if (zu >= S.end) abRuptura.cancel();
  }
  /* multiplicadores de los controles de cada animación según la carga */
  function abrMul(kind, k, c) {
    if (kind === "inf") { var o = ABR.ov; return k === "speed" ? 1 + 0.5 * c + 0.9 * o + 0.6 * ABZ.up : k === "brightness" ? 1 + 0.4 * c + 0.35 * o + 1.0 * ABZ.up : k === "turbulence" ? 1 + 0.4 * c + 1.4 * o + 0.9 * ABZ.up : k === "density" ? 1 + 0.2 * c : 1; }
    if (kind === "orb") return k === "orbSpeed" ? 1 + c : k === "orbThickness" ? 1 + 0.3 * c : k === "orbIntensity" ? 1 + 0.3 * c : k === "orbTrail" ? 1 + 0.2 * c : 1;
    if (kind === "part") return k === "partIntensity" ? 1 + 0.8 * c + 0.9 * ABZ.pb : 1;
    if (kind === "cry" || kind === "met" || kind === "rup" || kind === "crk" || kind === "xpl" || kind === "linf" || kind === "lzo") return 1;
    return k === "speed" ? 1 + 2 * c : k === "brightness" ? 1 + 0.45 * c : k === "discharge" ? 1 + 1.4 * c : k === "turbulence" ? 1 + 0.5 * c : k === "density" ? 1 + 0.2 * c : 1;
  }
  var abRuptura = {
    test: function (o) { o = o || {}; ABR.cfg = { charge: o.charge || 3.5, hold: o.hold != null ? o.hold : null, release: o.release || 0 }; ABR.ph = 1; ABR.t = 0; ABR.q = 0; ABR.c = 0; ABR.cs = 0; ABR.rel = 1; abrEvents(); },
    /* 10.6.1 · activación manual de los lazos de energía (con Eternidad Liberada ya establecida) y su cancelación */
    lazos: function () { ABZ.t0 = ABR.q; },
    lazosCancel: function () { abrZReset(); },
    cancel: function () { abrZReset(); ABR.ph = 0; ABR.t = 0; ABR.q = 0; ABR.c = 0; ABR.cs = 0; ABR.rel = 1; ABR.wake = ABR.ov = ABR.u = ABR.au = ABR.sb = ABR.conc = ABR.kq = ABR.kp = ABR.pre = ABR.pz = 0; ABR.ex = -1; ABR.st = ABR.ds = -1; },
    /* 10.5 · estado actual de los fragmentos (posición, orientación, matriz 2×3, inclinación) y coordenadas originales dentro del cristal, para la futura reconstrucción */
    fragmentos: function (i) { var xs = ABR.xs || [], r = xs[i == null ? xs.length - 1 : i]; if (!r) return []; return r.fr.map(function (f) { var o = f.fq || {}; return { id: o.id, origen: [f.P[0], f.P[1]], pts: o.pts, area: o.area, pos: f.st ? [f.st.x, f.st.y] : [f.P[0], f.P[1]], rot: f.st ? f.st.rot : 0, matriz: f.st ? f.st.m.slice() : [1, 0, 0, 1], inclinacion: f.st ? f.st.tilt.slice() : [0, 0], energia: f.en || 0 }; }); },
    state: function () { return { fase: ABR.ph, kp: +ABR.kp.toFixed(3), q: +ABR.q.toFixed(3), c: +ABR.c.toFixed(3), cs: +ABR.cs.toFixed(3), u: +ABR.u.toFixed(3), st: +ABR.st.toFixed(3), ex: +ABR.ex.toFixed(3) }; }
  };
  if (typeof window !== "undefined") window.abRuptura = abRuptura;

  /* ---------- capas visuales de la sobrecarga (opacidad 0 en reposo; las anima abAnim, tipo "rup") ----------
     aura (detrás del marco) · corrientes de energía por el canal de plasma (entre el plasma y el metal) · descargas eléctricas (sobre el metal) · despertar del cristal. */
  var ABRG = { cx: 618, cy: 604, r: 381, th0: 176.5, th1: 14, ccx: 627, ccy: 1008 };
  function abRupEl(K) {
    var G = ABRG, R0 = 333, rc = R0 + (G.r - R0) * (K / 0.8), f = function (v) { return Math.round(v * 10) / 10; };
    function pa(th, r) { var t = th * Math.PI / 180; return [G.cx + r * Math.sin(t), G.cy - r * Math.cos(t)]; }
    function st(a) { return a.map(function (z) { return '<stop offset="' + z[0] + '" stop-color="' + z[1] + '" stop-opacity="' + z[2] + '"/>'; }).join(""); }
    var defs = "<defs>"
      + '<radialGradient id="abrAu" gradientUnits="userSpaceOnUse" cx="' + G.cx + '" cy="' + G.cy + '" r="570">' + st([[0, "#7A2BFF", 0], [0.8, "#7A2BFF", 0], [0.86, "#8A3BFF", 0.5], [0.93, "#9A55FF", 0.26], [1, "#7A2BFF", 0]]) + "</radialGradient>"
      + '<radialGradient id="abrBl" cx=".5" cy=".5" r=".5">' + st([[0, "#FFFFFF", 0.95], [0.18, "#EBDDFF", 0.8], [0.5, "#A862FF", 0.38], [1, "#7A2BFF", 0]]) + "</radialGradient>"
      + '<radialGradient id="abrCh" cx=".5" cy=".5" r=".5">' + st([[0, "#F0CCFF", 0.95], [0.35, "#B44CFF", 0.68], [0.7, "#7A1CFF", 0.3], [1, "#6500D9", 0]]) + "</radialGradient>"
      + '<radialGradient id="abrCc" cx=".5" cy=".5" r=".5">' + st([[0, "#FFFFFF", 1], [0.3, "#F4E6FF", 0.8], [0.7, "#C58BFF", 0.28], [1, "#A25BFF", 0]]) + "</radialGradient>"
      + '<clipPath id="abrOut"><path clip-rule="evenodd" d="M' + (G.cx - 760) + " " + G.cy + "a760 760 0 1 0 1520 0a760 760 0 1 0 -1520 0M" + (G.cx - R0) + " " + G.cy + "a" + R0 + " " + R0 + " 0 1 1 " + 2 * R0 + " 0a" + R0 + " " + R0 + " 0 1 1 " + (-2 * R0) + ' 0Z"/></clipPath>'
      + "</defs>";
    var aura = '<g data-rup="aura" opacity="0"><circle cx="' + G.cx + '" cy="' + G.cy + '" r="570" fill="url(#abrAu)"/></g>';
    var pre = '<g data-rup="cbh" opacity="0"><ellipse cx="0" cy="0" rx="190" ry="240" fill="url(#abrCh)"/></g><g data-rup="cbc" opacity="0"><ellipse cx="0" cy="0" rx="62" ry="100" fill="url(#abrCc)"/><ellipse cx="0" cy="0" rx="150" ry="9" fill="url(#abrCc)"/><ellipse cx="0" cy="0" rx="9" ry="120" fill="url(#abrCc)"/></g>';
    function arc(sd) { var a = pa(G.th0, rc), b = pa(sd > 0 ? G.th1 : 360 - G.th1, rc); return "M" + f(a[0]) + " " + f(a[1]) + "A" + f(rc) + " " + f(rc) + " 0 0 " + (sd > 0 ? 0 : 1) + " " + f(b[0]) + " " + f(b[1]); }
    var GL = [[4, 0.16], [9, 0.18], [15, 0.2], [22, 0.22], [30, 0.22], [38, 0.22]], CO = [[1.5, 0.4], [3.5, 0.4], [6, 0.45], [9, 0.45], [13, 0.45]];
    function side(sd) {
      var d = arc(sd), o = '<g data-rs="' + (sd > 0 ? "R" : "L") + '" data-rrc="' + f(rc) + '">';
      o += '<path data-rp="af" d="' + d + '" pathLength="100" stroke="#A24DFF" stroke-width="46" stroke-linecap="butt" stroke-dasharray="0 1000" opacity="0" fill="none"/>';
      GL.forEach(function (l, i) { o += '<path data-rp="g' + i + '" data-len="' + l[0] + '" data-op="' + l[1] + '" d="' + d + '" pathLength="100" stroke="#B86BFF" stroke-width="38" stroke-linecap="round" stroke-dasharray="' + l[0] + ' 1000" stroke-dashoffset="0" opacity="0" fill="none"/>'; });
      CO.forEach(function (l, i) { o += '<path data-rp="c' + i + '" data-len="' + l[0] + '" data-op="' + l[1] + '" d="' + d + '" pathLength="100" stroke="' + (i > 2 ? "#FFFFFF" : "#E9D9FF") + '" stroke-width="' + (15 - 2 * i) + '" stroke-linecap="round" stroke-dasharray="' + l[0] + ' 1000" stroke-dashoffset="0" opacity="0" fill="none"/>'; });
      o += '<ellipse data-rp="bl" cx="0" cy="0" rx="88" ry="56" fill="url(#abrBl)" opacity="0"/>';
      var j; for (j = 0; j < 5; j++) o += '<path data-rp="fg' + j + '" stroke="#A25BFF" stroke-width="11" stroke-linejoin="round" stroke-linecap="round" opacity="0" fill="none" d="M0 0"/><path data-rp="fc' + j + '" stroke="#F3E8FF" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round" opacity="0" fill="none" d="M0 0"/>';
      for (j = 0; j < 3; j++) o += '<path data-rp="bg' + j + '" stroke="#A25BFF" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" opacity="0" fill="none" d="M0 0"/><path data-rp="bc' + j + '" stroke="#F3E8FF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity="0" fill="none" d="M0 0"/>';
      return o + "</g>";
    }
    var str = '<g data-rup-en="1" fill="none">' + side(1) + side(-1) + "</g>";
    var top = '<g data-rup-top="1" fill="none">', i;
    for (i = 0; i < 10; i++) top += '<g data-rb="' + i + '" opacity="0"><path data-rbp="g" stroke="#9B4DFF" stroke-width="6.5" stroke-linejoin="round" stroke-linecap="round" opacity=".6" d="M0 0"/><path data-rbp="c" stroke="#F6EEFF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" d="M0 0"/></g>';
    top += "</g>";
    return { defs: defs, aura: aura, pre: '<g clip-path="url(#abrOut)"><g transform="translate(' + G.ccx + " " + G.ccy + ')" data-rup-cb="1">' + pre + "</g></g>", str: str, top: top };
  }

  /* ---- driver de las capas ---- */
  function abrRng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
  function abrMk(sv, n) {
    var r = { kind: "rup", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, seed: 9100 + 17 * n, sd: {}, bolts: [], cb: {}, aura: null, ds: [], fq: -1 };
    r.rnd = abrRng(r.seed);
    function q(sel) { return sv.querySelector(sel); }
    [].slice.call(sv.querySelectorAll("[data-rs]")).forEach(function (g) {
      var o = { g: g, rc: +g.getAttribute("data-rrc"), sgn: g.getAttribute("data-rs") === "R" ? 1 : -1, gl: [], co: [], v: {} };
      [].slice.call(g.querySelectorAll("[data-rp]")).forEach(function (e) {
        var k = e.getAttribute("data-rp");
        if (k === "af") o.af = e; else if (k === "bl") o.bl = e;
        else if (k.charAt(0) === "g" && k.length === 2) o.gl.push({ e: e, len: +e.getAttribute("data-len"), op: +e.getAttribute("data-op"), v: -1 });
        else if (k.charAt(0) === "c" && k.length === 2) o.co.push({ e: e, len: +e.getAttribute("data-len"), op: +e.getAttribute("data-op"), v: -1 });
        else o.v[k] = e;
      });
      r.sd[o.sgn] = o;
    });
    [].slice.call(sv.querySelectorAll("[data-rb]")).forEach(function (g) { r.bolts.push({ g: g, gp: g.querySelector('[data-rbp="g"]'), cp: g.querySelector('[data-rbp="c"]'), t: 0, d: 0, on: false, v: -1 }); });
    ["cbh", "cbc"].forEach(function (k) { r.cb[k] = q('[data-rup="' + k + '"]'); });
    r.aura = q('[data-rup="aura"]');
    r.ds = [].slice.call(sv.querySelectorAll("[data-rd]")).map(function (e) { var l = e.getAttribute("data-rdl").split(",").map(Number); return { e: e, len: l[0], op: l[1] }; });
    r.reset = function () { r.rnd = abrRng(r.seed); r.bolts.forEach(function (b) { b.on = false; b.v = -1; b.g.setAttribute("opacity", "0"); }); r.fq = -1; r.nb = 0; };
    r.reset();
    return r;
  }
  function abrPt(rc, th) { var t = th * Math.PI / 180; return [ABRG.cx + rc * Math.sin(t), ABRG.cy - rc * Math.cos(t)]; }
  function abrJag(r, o, q, headP) {
    /* filamentos eléctricos irregulares alrededor de la cabeza: se regeneran cada ~50 ms con una semilla del instante */
    var rr = abrRng(Math.floor(q * 20) * 131 + (o.sgn > 0 ? 7 : 19)), j, k, pts, p0, len, th, rd, amp, d, b, vi, bd, a, bth, br, dtot = ABRG.th0 - ABRG.th1;
    function P(pp, off) { var th2 = o.sgn > 0 ? ABRG.th0 - dtot * pp / 100 : 360 - (ABRG.th0 - dtot * pp / 100); return abrPt(o.rc + off, th2); }
    for (j = 0; j < 5; j++) {
      p0 = headP - (2 + 22 * rr()); len = 12 + 16 * rr(); amp = 6 + 6 * rr(); pts = []; vi = [];
      for (k = 0; k <= 8; k++) { var pp = p0 + len * k / 8, off = (k === 0 || k === 8) ? (rr() - 0.5) * 6 : (rr() - 0.5) * 2 * amp; if (pp < 0 || pp > 100) { pts.push(null); vi.push(null); continue; } a = P(pp, off); pts.push(a); }
      d = ""; pts.forEach(function (a2) { if (a2) d += (d ? "L" : "M") + a2[0].toFixed(1) + " " + a2[1].toFixed(1); });
      o.v["fg" + j].setAttribute("d", d || "M0 0"); o.v["fc" + j].setAttribute("d", d || "M0 0");
      if (j < 3) {
        /* ramificación corta que sale de un vértice del filamento */
        bd = ""; vi = 2 + Math.floor(rr() * 4); b = pts[vi];
        if (b) { var s1 = (rr() < 0.5 ? -1 : 1), e1 = P(p0 + len * vi / 8 + 1.4 + 2 * rr(), s1 * (16 + 14 * rr())), e2 = P(p0 + len * vi / 8 + 3 + 3 * rr(), s1 * (22 + 16 * rr())); bd = "M" + b[0].toFixed(1) + " " + b[1].toFixed(1) + "L" + e1[0].toFixed(1) + " " + e1[1].toFixed(1) + "L" + e2[0].toFixed(1) + " " + e2[1].toFixed(1); }
        o.v["bg" + j].setAttribute("d", bd || "M0 0"); o.v["bc" + j].setAttribute("d", bd || "M0 0");
      }
    }
  }
  function abrBolt(r, b, u) {
    var rr = r.rnd, th = rr() * 360, rin = 396 + 10 * rr(), len = 52 + 44 * rr(), n = 6, k, pts = [], a, d, t = th * Math.PI / 180, rad, sd = (rr() - 0.5) * 0.05;
    for (k = 0; k <= n; k++) { rad = rin + len * k / n; a = th + (k === 0 ? 0 : (rr() - 0.5) * 2.2 * (k < n ? 1 : 0.6)) + sd * k * 20; pts.push(abrPt(rad * 1, a)); }
    d = "M" + pts.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
    var vi = 2 + Math.floor(rr() * 3), s1 = rr() < 0.5 ? -1 : 1, e1 = abrPt(rin + len * (vi + 1.3) / n, th + s1 * (2.2 + 1.6 * rr())), e2 = abrPt(rin + len * (vi + 2.1) / n, th + s1 * (3.4 + 2 * rr()));
    d += "M" + pts[vi][0].toFixed(1) + " " + pts[vi][1].toFixed(1) + "L" + e1[0].toFixed(1) + " " + e1[1].toFixed(1) + "L" + e2[0].toFixed(1) + " " + e2[1].toFixed(1);
    b.gp.setAttribute("d", d); b.cp.setAttribute("d", d); b.t = 0; b.d = 0.14 + 0.18 * rr(); b.on = true; b.fl = rr();
  }
  /* fase 11 · grupos de efectos de la ruptura: sin secuencia activa (ABR.ph===0) se sacan del render con display="none"; al activarse se restituyen antes de dibujar */
  function abrCull(r, off) {
    var l = r.cull; if (!l) { l = r.cull = [].slice.call(r.el.querySelectorAll(r.kind === "xpl" ? "[data-xpl]" : "[data-rup-en],[data-rup-top]")); r.culled = false; }
    if (off === r.culled) return; r.culled = off;
    for (var i = 0; i < l.length; i++) { if (off) l[i].setAttribute("display", "none"); else l[i].removeAttribute("display"); }
  }
  function abrUpdR(r, dt) {
    if (!ABR.ph) { if (r.idle) return; r.idle = 1; abrCull(r, true); } else { r.idle = 0; abrCull(r, false); }
    var q = ABR.q, s = ABZ.sp >= 0 ? ABZ.sp : ABR.st, afd = ABZ.sp >= 0 ? 1 - abrSm((s - 1.0) / 0.4) : 1, i, o, sg, p, v, e, h, th, th2, rr, pt, an, dtot = ABRG.th0 - ABRG.th1;
    /* despertar del cristal: destello central + halo violeta expansivo */
    var wb = abrWin(q, 0, 1.3), hv = 0, cv = 0, sc = 1;
    if (wb >= 0 && ABR.ph) { var qq = q; cv = qq < 0.12 ? abrSm(qq / 0.12) : Math.exp(-(qq - 0.12) / 0.32); hv = (qq < 0.2 ? abrSm(qq / 0.2) : Math.exp(-(qq - 0.2) / 0.55)) * 1.0; sc = 0.45 + 1.25 * (1 - Math.exp(-qq / 0.45)); }
    if (ABR.conc > 0 && ABR.ph) { var cz = ABR.conc * (0.55 + 0.12 * Math.sin(q * 9)); if (cz > hv) hv = cz; if (sc < 1 + 0.3 * ABR.conc) sc = 0.9 + 0.3 * ABR.conc; cv = Math.max(cv, ABR.conc * 0.4 + 0.25 * ABR.kp); }
    var cbh = r.cb.cbh, cbc = r.cb.cbc;
    if (cbh) { cbh.setAttribute("opacity", Math.min(1, hv).toFixed(3)); cbh.setAttribute("transform", "scale(" + sc.toFixed(3) + ")"); }
    if (cbc) { cbc.setAttribute("opacity", Math.min(1, cv).toFixed(3)); cbc.setAttribute("transform", "scale(" + (0.7 + 0.5 * cv).toFixed(3) + ")"); }
    if (r.aura) r.aura.setAttribute("opacity", Math.min(1, ABR.au * 0.9 * (0.9 + 0.1 * Math.sin(q * 5))).toFixed(3));
    /* corrientes */
    var on = s >= 0 && ABR.ph;
    for (sg = -1; sg <= 1; sg += 2) {
      o = r.sd[sg]; if (!o) continue;
      if (!on) {
        if (o.vis) { o.vis = false; o.af.setAttribute("opacity", "0"); o.bl.setAttribute("opacity", "0"); o.gl.concat(o.co).forEach(function (l) { l.e.setAttribute("opacity", "0"); }); for (var k in o.v) o.v[k].setAttribute("opacity", "0"); }
        /* el brillo residual del canal sigue a la carga mientras dura la sobrecarga */
        if (ABR.ph && ABR.q >= 2.7) { o.vis2 = true; o.af.setAttribute("opacity", (0.38 * ABR.rel).toFixed(3)); o.af.setAttribute("stroke-dasharray", "100 1000"); }
        else if (o.vis2) { o.vis2 = false; o.af.setAttribute("opacity", "0"); }
        continue;
      }
      o.vis = true; o.vis2 = false;
      var g = s <= 1 ? 0.55 * s + 0.45 * s * s : 1 + 1.45 * (s - 1);
      p = 100 * g;
      var fin = abrSm(s / 0.1), tail = 1 - abrSm((p - 100) / 40);
      /* pulsación final (10.6.3.1): +40 % de intensidad y estela de plasma que se acorta y se apaga detrás de la cabeza */
      var kP = ABZ.sp >= 0 ? 1.4 : 1;
      if (ABZ.sp >= 0) { var tl = Math.max(0.01, Math.min(p, 26)); o.af.setAttribute("stroke-dasharray", tl.toFixed(2) + " 1000"); o.af.setAttribute("stroke-dashoffset", (-(p - tl)).toFixed(2)); }
      else { o.af.setAttribute("stroke-dasharray", Math.max(0, Math.min(100, p)).toFixed(2) + " 1000"); o.af.setAttribute("stroke-dashoffset", "0"); }
      o.af.setAttribute("opacity", Math.min(1, 0.4 * (ABZ.sp >= 0 ? 1.4 : 1) * fin * afd * Math.min(1, 0.4 + p / 60)).toFixed(3));
      o.gl.forEach(function (l) { l.e.setAttribute("stroke-dashoffset", (-(p - l.len)).toFixed(2)); l.e.setAttribute("opacity", Math.min(1, l.op * fin * 1.5 * kP).toFixed(3)); });
      o.co.forEach(function (l) { l.e.setAttribute("stroke-dashoffset", (-(p - l.len)).toFixed(2)); l.e.setAttribute("opacity", Math.min(1, l.op * fin * 1.6 * kP).toFixed(3)); });
      var pc = Math.max(0, Math.min(100, p));
      th = ABRG.th0 - dtot * pc / 100; th2 = o.sgn > 0 ? th : 360 - th; pt = abrPt(o.rc, th2); an = (th2 + 90 * (o.sgn > 0 ? -1 : 1) + 180) * 1;
      an = th2 * 1 + (o.sgn > 0 ? -90 : 90);
      o.bl.setAttribute("transform", "translate(" + pt[0].toFixed(1) + " " + pt[1].toFixed(1) + ") rotate(" + th2.toFixed(1) + ")" + (kP > 1 ? " scale(1.4)" : ""));
      o.bl.setAttribute("opacity", Math.min(1, fin * (p <= 100 ? 1 : 1 - abrSm((p - 100) / 12))).toFixed(3));
      var fo = fin * Math.max(0, 1 - abrSm((p - 112) / 26));
      var q2 = q; abrJag(r, o, q2, pc);
      for (i = 0; i < 5; i++) { var fl = 0.55 + 0.45 * Math.abs(Math.sin(q * 41 + i * 2.3 + o.sgn)); o.v["fg" + i].setAttribute("opacity", Math.min(1, 0.5 * fo * fl * kP).toFixed(3)); o.v["fc" + i].setAttribute("opacity", Math.min(1, 0.95 * fo * fl * kP).toFixed(3)); }
      for (i = 0; i < 3; i++) { var fl2 = 0.5 + 0.5 * Math.abs(Math.sin(q * 33 + i * 1.7 + o.sgn)); o.v["bg" + i].setAttribute("opacity", Math.min(1, 0.45 * fo * fl2 * kP).toFixed(3)); o.v["bc" + i].setAttribute("opacity", Math.min(1, 0.9 * fo * fl2 * kP).toFixed(3)); }
    }
    /* descarga luminosa recorriendo la trayectoria del infinito */
    if (r.ds.length) {
      var dsv = ABR.ds;
      if (dsv >= 0 && ABR.ph) { var pos = (dsv * 0.7 + 0.3 * dsv * dsv * (3 - 2 * dsv)) * 100, env = Math.sin(Math.PI * dsv); env = Math.min(1, env * 1.25); r.ds.forEach(function (l) { l.e.setAttribute("stroke-dashoffset", (-(pos - l.len / 2)).toFixed(2)); l.e.setAttribute("opacity", Math.min(1, l.op * 1.6 * env).toFixed(3)); }); r.dsOn = true; }
      else if (r.dsOn) { r.dsOn = false; r.ds.forEach(function (l) { l.e.setAttribute("opacity", "0"); }); }
    }
    /* descargas temporales entre el plasma y el metal */
    var u = ABR.u;
    if (u > 0 && ABR.ph) {
      r.nb = (r.nb || 0) + dt * (1.2 + 6.5 * u);
      while (r.nb >= 1) { r.nb -= 1; for (i = 0; i < r.bolts.length; i++) if (!r.bolts[i].on) { abrBolt(r, r.bolts[i], u); break; } }
    }
    for (i = 0; i < r.bolts.length; i++) {
      var b = r.bolts[i]; if (!b.on) continue;
      b.t += dt; if (b.t >= b.d) { b.on = false; b.g.setAttribute("opacity", "0"); continue; }
      var bu = b.t / b.d, bv = Math.sin(Math.PI * Math.min(1, bu * 1.15)); bv *= (0.65 + 0.35 * Math.abs(Math.sin(b.t * 120 + b.fl * 9)));
      b.g.setAttribute("opacity", Math.min(1, bv * (0.55 + 0.45 * u)).toFixed(3));
    }
    if (!ABR.ph && r.bolts.length) r.bolts.forEach(function (b) { if (b.on) { b.on = false; b.g.setAttribute("opacity", "0"); } });
  }

  /* ---- fase 10.2 / 10.2.1: driver del agrietamiento del cristal inferior ----
     Cada grieta es una cinta de ancho variable con punta afilada (sin terminaciones redondeadas) dibujada en capas: halo tenue, sombra violeta oscura en un borde,
     hueco oscuro, reflejo fino en el borde opuesto, luz interior y un pulso de energía que la recorre. El cristal NO se mueve: ningún transform sobre él. */
  function abrMkC(sv, n) {
    var r = { kind: "crk", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, seed: 3300 + 13 * n, edges: [], lk: [], sp: [], shown: false, ckg: sv.querySelector("[data-gc-ck]"), lkg: sv.querySelector("[data-gc-lk]"), C: null };
    [].slice.call(sv.querySelectorAll("[data-ck]")).forEach(function (g) {
      var b = g.getAttribute("data-ckb").split(",").map(Number), P = [], W = [];
      g.getAttribute("data-ckd").split(";").forEach(function (z) { var q = z.split(",").map(Number); P.push([q[0], q[1]]); W.push(q[2]); });
      var o = { g: g, b: b[0], d: b[1], crit: b[2] === 1, kind: b[3], amp: b[4], f1: b[5], s1: b[6], s2: b[7], P: P, W: W, m: P.length - 1, p: -1, ph: (+g.getAttribute("data-ck") * 1.713) % 6.28, pl: [], key: "" };
      o.pl = [].slice.call(g.querySelectorAll("[data-ckp]")); r.edges.push(o);
    });
    [].slice.call(sv.querySelectorAll("[data-lk]")).forEach(function (e) { var q = e.getAttribute("data-lke").split(",").map(Number); r.lk.push({ e: e, ed: q[0], w: q[1], x: +e.getAttribute("cx"), y: +e.getAttribute("cy"), v: -1 }); });
    [].slice.call(sv.querySelectorAll("[data-sp]")).forEach(function (e) { r.sp.push({ e: e, t: 0, d: 0, on: false }); });
    var fd = window.abGranFragData; r.C = fd ? fd.centro : [627, 1008];
    r.reset = function () { r.rnd = abrRng(r.seed); r.sn = 0; r.hide(); };
    r.hide = function () {
      if (!r.shown) return; r.shown = false;
      if (r.ckg) r.ckg.setAttribute("display", "none"); if (r.lkg) r.lkg.setAttribute("display", "none");
      r.edges.forEach(function (o) { o.p = -1; o.pk = null; o.key = ""; o.sd6 = 0; o.cl = 0; if (o.mag) { o.mag = 0; if (o.pl[0]) o.pl[0].setAttribute("fill", "#8F3BFF"); o.pl[6].setAttribute("fill", "#E4CCFF"); } if (o.soft) { o.soft = false; o.pl[2].setAttribute("fill", "#08001e"); o.pl[2].setAttribute("fill-opacity", "0.85"); o.pl[1].setAttribute("fill-opacity", "0.7"); } o.g.setAttribute("display", "none"); });
      r.sp.forEach(function (s) { s.on = false; s.e.setAttribute("opacity", "0"); }); r.lk.forEach(function (l) { l.v = -1; l.e.setAttribute("opacity", "0"); });
    };
    r.reset();
    return r;
  }
  /* banda entre los desplazamientos a·w y b·w (a<b) a cada lado de la línea media, entre los parámetros t0 y t1 (en segmentos) */
  function abrBand(o, t0, t1, a, b, ab) {
    var P = o.P, W = o.W, m = o.m, idx = [], pts = [], k, i;
    if (t1 <= t0 + 0.001) return "";
    var i0 = Math.floor(t0), i1 = Math.ceil(t1);
    function at(t) { var s = Math.min(m - 1e-6, Math.max(0, t)), j = Math.floor(s), u = s - j; return [P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u, W[j] + (W[j + 1] - W[j]) * u, j]; }
    var ts = [t0]; for (k = i0 + 1; k < i1; k++) ts.push(k); ts.push(t1);
    var A = [], B = [];
    for (i = 0; i < ts.length; i++) {
      var c = at(ts[i]), j = c[3], p0 = ts[i] <= j + 1e-6 && j > 0 ? j - 1 : j, dx1 = P[Math.min(m, j + 1)][0] - P[j][0], dy1 = P[Math.min(m, j + 1)][1] - P[j][1], dx0 = j > 0 && ts[i] <= j + 1e-6 ? P[j][0] - P[j - 1][0] : dx1, dy0 = j > 0 && ts[i] <= j + 1e-6 ? P[j][1] - P[j - 1][1] : dy1;
      var l1 = Math.hypot(dx1, dy1) || 1, l0 = Math.hypot(dx0, dy0) || 1, nx = -(dy1 / l1 + dy0 / l0), ny = dx1 / l1 + dx0 / l0, nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      var w = c[2] + (ab || 0);
      A.push([c[0] + nx * a * w, c[1] + ny * a * w]); B.push([c[0] + nx * b * w, c[1] + ny * b * w]);
    }
    var d = "M" + A.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L") + "L" + B.reverse().map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join("L") + "Z";
    return d;
  }
  function abrUpdC(r, dt) {
    var rs_ = ABR.ex >= 0 && (ABZ.rc || 0) > 0, kp = rs_ ? 0.001 : ABR.ph ? ABR.kp : 0, zuC = ABZ.t0 == null ? -1 : ABR.q - ABZ.t0, XZ = r.el._abx && r.el._abx.zp, q = ABR.q, kq = rs_ ? 1 : ABR.kq, rel = rs_ ? 1 : ABR.rel, pre = rs_ ? 0 : ABR.pre, i, o, p;
    if (kp <= 0 || (ABR.ex >= 0 && !rs_)) { r.hide(); return; }
    if (rs_ && XZ) {
      /* 10.6.2.1 · cada fractura nace cuando encajan las dos piezas que la comparten */
      if (!r.fmap) {
        var FD = window.abGranFragData.fragmentos, vs = FD.map(function (fq) { return fq.pts; });
        r.fmap = r.edges.map(function (o) { var sc = vs.map(function (pt) { var c = 0; o.P.forEach(function (z) { for (var j = 0; j < pt.length; j++) if (Math.abs(pt[j][0] - z[0]) < 0.6 && Math.abs(pt[j][1] - z[1]) < 0.6) { c++; break; } }); return c; }), a = 0, b = -1, j; for (j = 1; j < sc.length; j++) if (sc[j] > sc[a]) a = j; for (j = 0; j < sc.length; j++) if (j !== a && (b < 0 || sc[j] > sc[b])) b = j; return [a, b]; });
      }
      if (!r.cd) {
        var Cc = window.abGranFragData.centro, dfa = r.edges.map(function (o) { var a = o.P[0], b = o.P[o.P.length - 1]; return Math.max(Math.hypot(a[0] - Cc[0], a[1] - Cc[1]), Math.hypot(b[0] - Cc[0], b[1] - Cc[1])); }), dmn = Math.min.apply(null, dfa), dmx = Math.max.apply(null, dfa), rc3 = abrRng(3330);
        r.cd = dfa.map(function (d) { return (1 - (d - dmn) / Math.max(1, dmx - dmn)) * 1.1 + rc3() * 0.2; });
      }
      var sum = 0;
      r.edges.forEach(function (o, ii) { var fm = r.fmap[ii], za = XZ.f[fm[0]], zb = XZ.f[fm[1]], te_ = Math.max(za ? za.ts : XZ.tsm, zb ? zb.ts : XZ.tsm); o.ru = Math.max(0, Math.min(1, (zuC - te_) / 0.9)); sum += o.ru; });
      kp = Math.max(0.001, sum / r.edges.length);
    }
    if (!r.shown) { r.shown = true; if (r.ckg) r.ckg.removeAttribute("display"); if (r.lkg) r.lkg.removeAttribute("display"); }
    var SS = rs_ && XZ ? ABZ.sch : null, sa = SS ? abrSm((zuC - SS.s0) / 0.5) : 0, clsum = 0, XX = r.el._abx; ABZ.sa = sa;
    var cz = abrSm((kq - 0.7) / 0.3) * rel, E = (0.3 + 0.7 * Math.pow(kp, 1.15)) * (1 + 0.5 * pre);   /* energía interior acumulada */
    for (i = 0; i < r.edges.length; i++) {
      o = r.edges[i];
      var u = rs_ && XZ ? o.ru : (kp - o.b) / o.d; u = u < 0 ? 0 : u > 1 ? 1 : u;
      if (rs_ && XZ && !o.soft) { o.soft = true; o.pl[2].setAttribute("fill", "#2a0a6e"); o.pl[2].setAttribute("fill-opacity", "0.45"); o.pl[1].setAttribute("fill-opacity", "0.55"); }
      var pg, cl = 0;
      if (o.f1 < 1) p = u < o.s1 ? o.f1 * (1 - Math.pow(1 - u / o.s1, 2.2)) : u < o.s2 ? o.f1 : o.f1 + (1 - o.f1) * abrSm((u - o.s2) / (1 - o.s2)); else p = u * (2 - u) * 0.5 + u * 0.5;
      pg = p;
      if (SS && zuC >= SS.s1) { o.cl = cl = abrSm((zuC - SS.s1 - r.cd[i]) / 1.3); p = pg * (1 - cl); }
      clsum += cl;
      if (p <= 0) { if (o.p > 0) { o.g.setAttribute("display", "none"); o.p = 0; } if (o.p < 0) o.p = 0; continue; }
      var te = p * o.m, chg, pk = Math.round(te * 40) / 40, en = o.amp * E * (o.kind === 2 ? 0.8 : 1);
      chg = pk !== o.pk;
      if (pk !== o.pk) {
        if (o.p <= 0) o.g.removeAttribute("display");
        o.pk = pk; o.p = p;
        if (o.kind !== 2) { o.pl[0].setAttribute("d", abrBand(o, 0, te, -1.2, 1.2, 2.4)); o.pl[1].setAttribute("d", abrBand(o, 0, te, 0.5, 1.9)); }
        o.pl[2].setAttribute("d", abrBand(o, 0, te, -0.5, 0.5, o.kind === 2 ? 0 : 0.35)); o.pl[3].setAttribute("d", abrBand(o, 0, te, -1.15, -0.45)); o.pl[4].setAttribute("d", abrBand(o, 0, te, -0.36, 0.36));
      }
      o.p = p;
      /* intensidad: cada grieta con la suya; luz interior que fluctúa de forma irregular */
      var fl = 0.78 + 0.22 * Math.sin(q * 7.3 + o.ph) * Math.sin(q * 3.1 + o.ph * 2);
      if (o.pl[0]) o.pl[0].setAttribute("fill-opacity", Math.min(0.66, (rs_ ? 0.5 : 0.34) * en * fl).toFixed(3));
      o.pl[4].setAttribute("fill-opacity", Math.min(1, en * (rs_ ? 1.35 : 1.15) * fl).toFixed(3));
      /* pulso de energía que recorre la grieta ya abierta, de forma irregular */
      var tc = ((q * (0.9 + 0.5 * o.amp) + o.ph) % (o.m + 3)) - 0.5, ta = Math.max(0, tc - 1.3), tb = Math.min(te, tc + 0.25);
      if (tb > ta + 0.05 && p > 0.12) { o.pl[5].setAttribute("d", abrBand(o, ta, tb, -0.42, 0.42)); o.pl[5].setAttribute("fill-opacity", Math.min(1, 0.85 * en * (0.6 + 0.4 * kp)).toFixed(3)); o.pul = 1; }
      else if (o.pul) { o.pul = 0; o.pl[5].setAttribute("fill-opacity", "0"); }
      if (sa > 0 && o.pl[6]) {
        /* 10.6.3 · iluminación interior magenta/lavanda y frente luminoso que sella la grieta de afuera hacia el núcleo */
        if (!o.mag) { o.mag = 1; if (o.pl[0]) o.pl[0].setAttribute("fill", "#C23CE8"); o.pl[6].setAttribute("fill", "#FF6FE6"); }
        if (chg || !o.sd6) { o.sd6 = 1; o.pl[6].setAttribute("d", abrBand(o, 0, te, -0.3, 0.3, 1.0)); }
        o.pl[6].setAttribute("fill-opacity", (0.8 * sa * Math.sqrt(Math.max(0, 1 - cl)) * (0.65 + 0.35 * Math.abs(Math.sin(q * 13 + o.ph)))).toFixed(3));
        if (o.pl[0]) o.pl[0].setAttribute("fill-opacity", Math.min(0.9, 0.5 * en * fl * (1 + 0.9 * sa)).toFixed(3));
        if (cl > 0 && cl < 1) {
          o.pl[5].setAttribute("d", abrBand(o, Math.max(0, te - 1.3), Math.min(o.m, te + 0.1), -0.5, 0.5)); o.pl[5].setAttribute("fill-opacity", "1"); o.pul = 1;
          o.sc_ = (o.sc_ || 0) + dt * 10; while (o.sc_ >= 1) { o.sc_ -= 1; var ix = Math.min(o.P.length - 1, Math.round(te / o.m * (o.P.length - 1))), pp3 = o.P[ix]; if (XX && XX.sk) abrSpark(XX, pp3[0], pp3[1], (XX.rnd() - 0.5) * 36, (XX.rnd() - 0.5) * 36, 4); }
        }
      }
      if (o.crit && o.pl[6] && !(sa > 0)) { var cc = p >= 0.99 ? cz * (0.4 + 0.6 * Math.abs(Math.sin(q * 19 + o.ph))) : 0; if (cc > 0.01) { if (!o.cdone) { o.pl[6].setAttribute("d", abrBand(o, 0, o.m, -0.28, 0.28, 1.2)); o.cdone = 1; } o.pl[6].setAttribute("fill-opacity", (0.75 * cc).toFixed(3)); } else if (o.cdone === 1 && cc <= 0.01) o.pl[6].setAttribute("fill-opacity", "0"); }
    }
    ABZ.cl = r.edges.length ? clsum / r.edges.length : 0;
    /* energía que escapa por las grietas: brillos en los puntos donde llegan al borde y chispas hacia afuera */
    var act = [];
    r.lk.forEach(function (l) {
      var ed = r.edges[l.ed], rd = ed && (ed.p >= 0.99 || (ABZ.sa > 0 && ed.p > 0.3)), v = rd ? (ed.p < 0.99 ? ed.p : 1) * Math.min(1, (0.45 + 0.5 * kp) * (0.55 + 0.45 * Math.abs(Math.sin(q * 17 + l.x * 0.7)))) : 0;
      if (rd) act.push(l);
      if (Math.abs(v - l.v) > 0.01) { l.v = v; l.e.setAttribute("opacity", v.toFixed(3)); }
    });
  }

  /* ---------- fase 10.3 · fugas de energía, explosión y fragmentación ----------
     Los 15 fragmentos reales (los de las grietas, con su id y su posición original) se dibujan como copias recortadas del propio cristal (<use> + clip del fragmento),
     así conservan geometría, textura, facetas, luz y transparencias. Hasta la explosión no se ven; en el instante de la explosión sustituyen al cristal (mismo dibujo,
     misma posición) y cada uno sigue su trayectoria hasta quedar suspendido alrededor del marco. Las chispas nacen sobre las grietas ya abiertas. */
  function abXplEl() {
    var fd = typeof window !== "undefined" ? window.abGranFragData : null;
    if (!fd) return { defs: "", body: "" };
    var C = fd.centro, F = fd.fragmentos, n = F.length, rn = abrRng(1031), i, j, f1 = function (v) { return Math.round(v * 10) / 10; };
    var amin = 1e9, amax = 0; F.forEach(function (q) { amin = Math.min(amin, q.area); amax = Math.max(amax, q.area); });
    /* destinos (10.3.1): repartidos por TODA la circunferencia (huecos de ±14° arriba por el infinito), ángulos irregulares, distancias variadas y dentro del lienzo.
       Los fragmentos grandes (más pesados) van a los puestos más cercanos al cristal y los pequeños a los más lejanos. */
    var LIM = 500, order = F.map(function (q, k) { return k; }).sort(function (a, b) { return F[b].area - F[a].area; }), T = [], slots = [], TH = [], RR = [], LK = [];
    for (i = 0; i < n; i++) slots.push(14 + (332 / (n - 1)) * i + (rn() - 0.5) * 9);
    slots.sort(function (a, b) { return Math.abs(a - 180) - Math.abs(b - 180); });
    order.forEach(function (fi, k) {
      var q = F[fi], s01 = (q.area - amin) / (amax - amin || 1), th0 = slots[k], best = null, tries = 0, minsep = 58;
      var rad = 0; q.pts.forEach(function (z) { rad = Math.max(rad, Math.hypot(z[0] - q.cx, z[1] - q.cy)); }); var LIMk = Math.min(LIM, 533 - rad - 9); LK[fi] = LIMk;
      while (tries < 400) {
        tries++; var thd = th0 + (tries > 1 ? (rn() - 0.5) * 6 : 0), th = thd * Math.PI / 180, sn = Math.sin(th), cs = Math.cos(th), bound = Math.min(LIMk / Math.max(0.01, Math.abs(sn)), LIMk / Math.max(0.01, Math.abs(cs))) - 3, rmin = Math.min(508 + 14 * rn(), bound);
        var r = rmin + (bound - rmin) * Math.pow(rn(), 1.1 + 0.9 * s01), x = 618 + r * sn, y = 604 - r * cs, ok = true;
        for (j = 0; j < T.length; j++) if (T[j] && Math.hypot(T[j][0] - x, T[j][1] - y) < minsep) { ok = false; break; }
        if (ok) { best = [x, y, r, thd]; break; }
      }
      if (!best) { var tt = th0 * Math.PI / 180; best = [618 + 520 * Math.sin(tt), 604 - 520 * Math.cos(tt), 520, th0]; }
      T[fi] = best;
    });
    /* el fragmento que quedaba justo debajo del infinito se desplaza lateralmente para que no parezca parte del símbolo */
    (function () {
      var f0 = 0, d0 = 1e9; T.forEach(function (t, fi) { var dd = Math.abs(t[3] - 180); if (dd < d0) { d0 = dd; f0 = fi; } });
      var cands = [180 + 21, 180 - 21], bestc = null, bs = -1;
      cands.forEach(function (thd) { var th = thd * Math.PI / 180, r = T[f0][2] + 14, x = 618 + r * Math.sin(th), y = 604 - r * Math.cos(th), md = 1e9; T.forEach(function (t, fi) { if (fi !== f0) md = Math.min(md, Math.hypot(t[0] - x, t[1] - y)); }); if (md > bs) { bs = md; bestc = [x, y, r, thd]; } });
      var rd = 0; F[f0].pts.forEach(function (z) { rd = Math.max(rd, Math.hypot(z[0] - F[f0].cx, z[1] - F[f0].cy)); });
      var lim = Math.min(LIM, 533 - rd - 9), thb = bestc[3] * Math.PI / 180, bnd = Math.min(lim / Math.max(0.01, Math.abs(Math.sin(thb))), lim / Math.max(0.01, Math.abs(Math.cos(thb)))) - 3;
      bestc[2] = Math.min(bestc[2], bnd); bestc[0] = 618 + bestc[2] * Math.sin(thb); bestc[1] = 604 - bestc[2] * Math.cos(thb); T[f0] = bestc;
    })();
    /* 10.5: separa ligeramente del infinito inferior los fragmentos que quedaban demasiado pegados (se desplazan por la circunferencia, sin cambiar su distancia) */
    T.forEach(function (t, fi) {
      var mm = function (x, y) { return Math.hypot((x - 618) / 240, (y - 1008) / 135); }, side = t[3] >= 180 ? 1 : -1, tr = 0, rd = 0; F[fi].pts.forEach(function (z) { rd = Math.max(rd, Math.hypot(z[0] - F[fi].cx, z[1] - F[fi].cy)); });
      var lim = Math.min(LIM, 533 - rd - 9);
      while (mm(t[0], t[1]) < 1 && tr < 60) { tr++; var thd = t[3] + side * 1.5, th = thd * Math.PI / 180, bnd = Math.min(lim / Math.max(0.01, Math.abs(Math.sin(th))), lim / Math.max(0.01, Math.abs(Math.cos(th)))) - 3, r2 = Math.min(t[2], bnd); t[3] = thd; t[2] = r2; t[0] = 618 + r2 * Math.sin(th); t[1] = 604 - r2 * Math.cos(th); }
    });
    /* 10.6.1 · el fragmento de la derecha nunca roza el nombre del usuario: ninguno puede quedar en la banda vertical del nombre pasado x = 1085 */
    T.forEach(function (t, fi) {
      var rd = 0; F[fi].pts.forEach(function (z) { rd = Math.max(rd, Math.hypot(z[0] - F[fi].cx, z[1] - F[fi].cy)); });
      var bad = function (x, y) { return x + rd > 1085 && y + rd > 600 && y - rd < 910; };
      if (!bad(t[0], t[1])) return;
      var best = null, st;
      [-1, 1].forEach(function (sg) { for (st = 1; st <= 60; st++) { var thd = t[3] + sg * 1.5 * st, th = thd * Math.PI / 180, x = 618 + t[2] * Math.sin(th), y = 604 - t[2] * Math.cos(th); if (!bad(x, y)) { if (!best || st < best[4]) best = [x, y, t[2], thd, st]; break; } } });
      if (best) { t[0] = best[0]; t[1] = best[1]; t[3] = best[3]; }
    });
    var defs = '<defs><radialGradient id="abrSw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7A2BFF" stop-opacity="0"/><stop offset=".62" stop-color="#8A3BFF" stop-opacity="0"/><stop offset=".8" stop-color="#B070FF" stop-opacity=".85"/><stop offset=".9" stop-color="#D8BBFF" stop-opacity=".5"/><stop offset="1" stop-color="#9A55FF" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="abrGl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E4CCFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".9"/><stop offset="1" stop-color="#E4CCFF" stop-opacity="0"/></linearGradient></defs>';
    var fr = '<g data-xf="1">';
    F.forEach(function (q, k) {
      var sx = q.cx, sy = q.cy, s01 = (q.area - amin) / (amax - amin || 1), t = T[k], dx0 = sx - 618, dy0 = 604 - sy, r0 = Math.hypot(dx0, dy0), th0 = Math.atan2(dx0, dy0) * 180 / Math.PI; if (th0 < 0) th0 += 360;
      var dth = t[3] - th0, Tf = 1.2 + 0.3 * s01 + 0.012 * Math.abs(dth) + 0.1 * rn(), dl = 0.02 * rn();
      var spin = (rn() < 0.5 ? -1 : 1) * (200 + 360 * (1 - s01) * (0.6 + 0.4 * rn()) - 90 * s01), om = (rn() < 0.5 ? -1 : 1) * (1.6 + 3.4 * (1 - s01) * rn()), wa = 3 + 4 * rn();
      var P = [f1(sx), f1(sy), f1(r0), f1(th0), f1(t[2]), f1(t[3]), Tf.toFixed(2), f1(spin), dl.toFixed(3), f1(3 + 3 * rn()), f1(3 + 3 * rn()), (5 + 4 * rn()).toFixed(1), (5.5 + 4.5 * rn()).toFixed(1), (rn() * 6.28).toFixed(2), om.toFixed(2), wa.toFixed(1), (3.4 + 2.4 * s01).toFixed(1), f1(40 + 45 * rn()), f1(t[0]), f1(t[1]), (rn() * 6.28).toFixed(2), f1(LK[k])].join(",");
      var eq = ""; q.pts.forEach(function (z, e) { eq += '<path data-frq="' + e + '" d="M0 0" opacity="0"/>'; });
      fr += '<g data-fr="' + k + '" data-frid="' + q.id + '" data-frp="' + P + '" display="none">'
        + '<path data-frs="1" d="' + q.d + '" fill="#0a0020" opacity="0" transform="translate(2.6 3.4)"/>'
        + '<path data-frh="1" d="' + q.d + '" fill="none" stroke="#A862FF" stroke-width="9" stroke-linejoin="round" opacity="0"/><path data-frh2="1" d="' + q.d + '" fill="none" stroke="#E4CCFF" stroke-width="2.2" stroke-linejoin="round" opacity="0"/>'
        + '<path data-frb="1" d="' + q.d + '" fill="#2A0F72" opacity="0"/><g data-frqs="1" stroke-linejoin="round" stroke-width=".5">' + eq + "</g>"
        + '<g clip-path="url(#abgFr' + k + ')"><use data-fru="1"/>'
        + '<path data-frv="1" d="' + q.d + '" fill="#A862FF" opacity="0"/><path data-frk="1" d="' + q.d + '" fill="#05001a" opacity="0"/><path data-frl="1" d="' + q.d + '" fill="#D9C2FF" opacity="0"/><g data-frw="1" opacity="0"><rect x="-140" y="-40" width="280" height="80" fill="#9A55FF" opacity=".4"/><rect x="-140" y="-13" width="280" height="26" fill="#D9B8FF" opacity=".8"/></g><g data-frg="1" opacity="0"><rect x="-80" y="-5" width="160" height="10" fill="url(#abrGl)"/></g>'
        + '<path data-fre="3" d="' + q.d + '" fill="none" stroke="#EADBFF" stroke-width="1.7" stroke-linejoin="round" opacity="0"/></g></g>';
    });
    fr += "</g>";
    var xe = '<g clip-path="url(#abrOut)"><g transform="translate(' + C[0] + " " + C[1] + ')" data-xe="1">'
      + '<g data-xe="r" opacity="0"><ellipse rx="120" ry="120" fill="url(#abrCh)" opacity=".5"/><g data-xe="r1"><ellipse rx="100" ry="46" fill="url(#abrCh)"/></g><g data-xe="r2"><ellipse rx="78" ry="38" fill="url(#abrCh)"/></g><ellipse rx="70" ry="70" fill="url(#abrCh)"/><ellipse data-xe="rc" rx="30" ry="30" fill="url(#abrCc)"/></g>'
      + '<g data-xe="w" opacity="0"><circle r="100" fill="url(#abrSw)"/></g><g data-xe="w2" opacity="0"><circle r="100" fill="url(#abrSw)"/></g>'
      + '<g data-xe="b" opacity="0"><ellipse rx="170" ry="200" fill="url(#abrCh)"/></g>'
      + '<g data-xe="p" opacity="0"><ellipse rx="150" ry="195" fill="url(#abrCh)"/><ellipse rx="74" ry="120" fill="url(#abrCc)"/></g>'
      + '<g data-xe="f" opacity="0"><ellipse rx="104" ry="120" fill="url(#abrCc)"/></g>'
      + "</g></g>";
    var sk = '<g data-xs="1" clip-path="url(#abrOut)">';
    for (i = 0; i < 130; i++) sk += '<g data-spk="' + i + '" opacity="0"><path data-spt="1" d="M0 -1L-1 0L0 1Z" fill="#B56BFF" opacity=".62"/><path data-spt="2" d="M0 -1L-1 0L0 1Z" fill="#F1E4FF" opacity=".8"/><ellipse data-sph="1" rx="10" ry="10" fill="url(#abrCh)" opacity=".55"/><circle data-spc="1" r="2.6" fill="#FFFFFF"/></g>';
    sk += "</g>";
    var xk = '<g data-xkc="1" clip-path="url(#abrOut)"><g transform="translate(' + C[0] + " " + C[1] + ')">'
      + '<g data-xk="g" opacity="0"><ellipse rx="95" ry="150" fill="url(#abrCh)"/><ellipse rx="40" ry="72" fill="url(#abrCc)"/></g>'
      + '<g data-xk="f" opacity="0"><ellipse rx="66" ry="106" fill="url(#abrCc)"/><ellipse rx="150" ry="20" fill="url(#abrCc)" opacity=".55"/></g>'
      + '<g data-xk="w" opacity="0"><circle r="100" fill="url(#abrSw)"/></g></g></g>';
    return { defs: defs, body: '<g data-xpl="1">' + fr + xe + sk + xk + "</g>" };
  }
  function abrMkX(sv, n) {
    var r = { kind: "xpl", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, seed: 5100 + 11 * n, fr: [], sk: [], on_: false };
    var u = sv.querySelector('[id^="abgBody"]'), uid = u ? "#" + u.id : "#abgBody", C = (window.abGranFragData || { centro: [627, 1008] }).centro;
    var pr = abrRng(4242); r.uid = uid; r.C = C; r.gran = sv.querySelector("[data-gran-cristal]");
    [].slice.call(sv.querySelectorAll("[data-fr]")).forEach(function (g) {
      var P = g.getAttribute("data-frp").split(",").map(Number), use = g.querySelector("[data-fru]"); use.setAttribute("href", uid);
      var e = {}; [].slice.call(g.querySelectorAll("[data-frs],[data-frh],[data-frh2],[data-fre],[data-frb],[data-frv],[data-frk],[data-frl],[data-frw]")).forEach(function (x) { var k = x.hasAttribute("data-frw") ? "w" : x.hasAttribute("data-frk") ? "k" : x.hasAttribute("data-frl") ? "l" : x.hasAttribute("data-frv") ? "v" : x.hasAttribute("data-frs") ? "s" : x.hasAttribute("data-frh") ? "h" : x.hasAttribute("data-frh2") ? "h2" : x.hasAttribute("data-frb") ? "b" : "e3"; e[k] = x; });
      var fid = +g.getAttribute("data-fr"), fq = (window.abGranFragData || { fragmentos: [] }).fragmentos[fid], pts = fq ? fq.pts : [], ar = 0, ne = pts.length, ed = [], qs = [].slice.call(g.querySelectorAll("[data-frq]")), j;
      for (j = 0; j < ne; j++) { var z0 = pts[j], z1 = pts[(j + 1) % ne]; ar += z0[0] * z1[1] - z1[0] * z0[1]; }
      for (j = 0; j < ne; j++) { var z0 = pts[j], z1 = pts[(j + 1) % ne], ex_ = z1[0] - z0[0], ey_ = z1[1] - z0[1], ln = Math.hypot(ex_, ey_) || 1, sg = ar > 0 ? 1 : -1; ed.push({ x0: z0[0], y0: z0[1], x1: z1[0], y1: z1[1], nx: sg * ey_ / ln, ny: -sg * ex_ / ln, sv: (pr() - 0.5) * 0.3, el: qs[j], on: false }); }
      /* 10.5: parámetros propios de flotación y de inclinación 3D de cada fragmento (generador independiente: no altera la explosión) */
      var mr = abrRng(7700 + 131 * fid), sz = Math.min(1, Math.max(0, (fq ? fq.area : 0) / 1)), rdm = 0; pts.forEach(function (z) { rdm = Math.max(rdm, Math.hypot(z[0] - (fq ? fq.cx : 0), z[1] - (fq ? fq.cy : 0))); });
      var s01 = Math.min(1, Math.max(0, (P[16] - 3.4) / 2.4)), mob = 1 - 0.55 * s01, bd = mr() * 6.283;
      var M = { rad: rdm, T1: 5 + 7 * mr(), T2: 5 + 7 * mr(), T3: 5 + 7 * mr(), T4: 6 + 6 * mr(), T5: 5 + 7 * mr(), T6: 5 + 7 * mr(), p1: mr() * 6.283, p2: mr() * 6.283, p3: mr() * 6.283, p4: mr() * 6.283, p5: mr() * 6.283, p6: mr() * 6.283,
        Ax: mob * (24 + 20 * mr()), Ay: mob * (22 + 18 * mr()), Ad: mob * (14 + 12 * mr()), dx: Math.cos(bd), dy: Math.sin(bd), Ar: mob * (26 + 24 * mr()), ph: mr() * 6.283, Ta: (0.5 + 0.5 * mob) * (0.55 + 0.35 * mr()), Tb: (0.5 + 0.5 * mob) * (0.4 + 0.35 * mr()), sens: 0.6 + 0.6 * mr() };
      r.fr.push({ g: g, cg: g.querySelector("g[clip-path]"), P: P, M: M, st: null, k: fid, fq: fq, e: e, ed: ed, gl: g.querySelector("[data-frg]"), cx: P[0], cy: P[1], lx: P[0], ly: P[1], acc: 0 });
    });
    var xe = {}; [].slice.call(sv.querySelectorAll("[data-xe]")).forEach(function (x) { var k = x.getAttribute("data-xe"); if (k !== "1") xe[k] = x; }); r.xe = xe; r.xk = {}; [].slice.call(sv.querySelectorAll("[data-xk]")).forEach(function (x) { r.xk[x.getAttribute("data-xk")] = x; });
    [].slice.call(sv.querySelectorAll("[data-spk]")).forEach(function (g) { r.sk.push({ g: g, t1: g.querySelector('[data-spt="1"]'), t2: g.querySelector('[data-spt="2"]'), h: g.querySelector("[data-sph]"), c: g.querySelector("[data-spc]"), on: false }); });
    r.reset = function () { r.rnd = abrRng(r.seed); r.sn = 0; r.bd = 0; r.hide(); };
    r.hide = function () {
      abrXReparent(r, false);
      if (r.on_) { r.on_ = false; r.fr.forEach(function (f) { f.g.setAttribute("display", "none"); }); if (r.gran) r.gran.removeAttribute("visibility"); }
      r.sk.forEach(function (s) { if (s.on) { s.on = false; s.g.setAttribute("opacity", "0"); } });
      for (var k in r.xe) if (r.xe[k].getAttribute("opacity") !== "0" && k !== "rc") r.xe[k].setAttribute("opacity", "0");
      for (k in r.xk) if (r.xk[k]._o !== "0") { r.xk[k].setAttribute("opacity", "0"); r.xk[k]._o = "0"; }
      r.sw = false;
    };
    r.reset(); (ABR.xs = ABR.xs || []).push(r); if (ABR.xs.length > 8) ABR.xs.shift();
    return r;
  }
  /* 10.6.2 · al empezar la retracción los fragmentos (con sus chispas y las grietas del cristal) pasan a una capa por encima del infinito y de los lazos */
  /* contorno desplazado hacia afuera (cierra las juntas entre piezas al encajar: la superposición es invisible porque ambas piezas muestran el mismo cristal) */
  function abrOffPoly(pts, dl) {
    var n = pts.length, ar = 0, i, o = [], a, b, c;
    for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    var sg = ar > 0 ? 1 : -1;
    for (i = 0; i < n; i++) {
      a = pts[(i + n - 1) % n]; b = pts[i]; c = pts[(i + 1) % n];
      var e1x = b[0] - a[0], e1y = b[1] - a[1], e2x = c[0] - b[0], e2y = c[1] - b[1], l1 = Math.hypot(e1x, e1y) || 1, l2 = Math.hypot(e2x, e2y) || 1, n1x = sg * e1y / l1, n1y = -sg * e1x / l1, n2x = sg * e2y / l2, n2y = -sg * e2x / l2, mx = n1x + n2x, my = n1y + n2y, ml = Math.hypot(mx, my);
      if (ml < 1e-6) { o.push([b[0] + n1x * dl, b[1] + n1y * dl]); continue; }
      mx /= ml; my /= ml; var k = dl / Math.max(0.45, mx * n1x + my * n1y); o.push([b[0] + mx * k, b[1] + my * k]);
    }
    return o;
  }
  function abrXFit(r, f) {
    if (!r.rp || !f.cg || !f.fq || f.cg0) return;
    var ns = "http://www.w3.org/2000/svg", cp = document.createElementNS(ns, "clipPath"), pa = document.createElementNS(ns, "path"), id = "abrFx" + r.id + "_" + f.k;
    cp.setAttribute("id", id); pa.setAttribute("d", "M" + abrOffPoly(f.fq.pts, 0.25).map(function (z) { return z[0].toFixed(2) + " " + z[1].toFixed(2); }).join("L") + "Z"); cp.appendChild(pa); r.rp.c.appendChild(cp);
    f.cg0 = f.cg.getAttribute("clip-path"); f.cg.setAttribute("clip-path", "url(#" + id + ")");
  }
  function abrXReparent(r, on) {
    var sv = r.el;
    if (on && !r.rp) {
      var lz = sv.querySelector("[data-zroot]"), anchor = lz && lz.parentNode, xf = r.fr[0].g.parentNode, xs = sv.querySelector("[data-xs]"), ck = sv._abk;
      if (!anchor || !anchor.parentNode || !xs || !ck) return;
      var c = document.createElementNS("http://www.w3.org/2000/svg", "g"); c.setAttribute("data-xc", "1");
      r.rp = { c: c, xf: xf, xs: xs, xk: sv.querySelector("[data-xkc]"), par: xf.parentNode, ck: ck.ckg, lk: ck.lkg, gran: r.gran };
      anchor.parentNode.insertBefore(c, anchor.nextSibling);
      /* halo exterior del cristal (la parte del dibujo que queda fuera de las piezas): vuelve a medida que el cristal se completa */
      var cpA = document.createElementNS("http://www.w3.org/2000/svg", "clipPath"), paA = document.createElementNS("http://www.w3.org/2000/svg", "path"), idA = "abrAuC" + r.id, au = document.createElementNS("http://www.w3.org/2000/svg", "use"), fdA = window.abGranFragData;
      cpA.setAttribute("id", idA); paA.setAttribute("clip-rule", "evenodd"); paA.setAttribute("d", "M-5000 -5000H5000V5000H-5000Z" + fdA.fragmentos.map(function (z) { return z.d; }).join("")); cpA.appendChild(paA); c.appendChild(cpA);
      au.setAttribute("href", r.uid); au.setAttribute("clip-path", "url(#" + idA + ")"); au.setAttribute("opacity", "0"); c.appendChild(au); r.rp.au = au;
      c.appendChild(xf); if (ck.ckg) c.appendChild(ck.ckg); if (ck.lkg) c.appendChild(ck.lkg); c.appendChild(xs); if (r.rp.xk) c.appendChild(r.rp.xk);
    } else if (!on && r.rp) {
      var o = r.rp; r.rp = null; r.fr.forEach(function (f) { if (f.cg0) { f.cg.setAttribute("clip-path", f.cg0); f.cg0 = null; } }); o.par.insertBefore(o.xf, o.par.firstChild); o.par.appendChild(o.xs); if (o.xk) o.par.appendChild(o.xk); o.xf.removeAttribute("display");
      if (o.gran) { if (o.ck) o.gran.appendChild(o.ck); if (o.lk) o.gran.appendChild(o.lk); }
      if (o.c.parentNode) o.c.parentNode.removeChild(o.c);
    }
  }
  function abrSpark(r, x, y, dx, dy, cls) {
    var s = null, k; for (k = 0; k < r.sk.length; k++) if (!r.sk[k].on) { s = r.sk[k]; break; } if (!s) return;
    var rd = r.rnd, sp, life, tl, hr, cr, tw;
    if (cls === 0) { sp = 95 + 95 * rd(); life = 0.22 + 0.28 * rd(); tl = 55 + 70 * rd(); hr = 6 + 3 * rd(); cr = 1.5 + 1 * rd(); tw = 2.0 + 1.2 * rd(); }
    else if (cls === 1) { sp = 35 + 40 * rd(); life = 0.5 + 0.5 * rd(); tl = 22 + 30 * rd(); hr = 6 + 3 * rd(); cr = 1.5 + 1 * rd(); tw = 1.8 + 1 * rd(); }
    else { sp = 7 + 15 * rd(); life = 0.9 + 0.8 * rd(); tl = 10 + 12 * rd(); hr = 7 + 4 * rd(); cr = 1.6 + 1.1 * rd(); tw = 1.8 + 0.8 * rd(); }
    if (cls === 4) { sp = 10 + 40 * rd(); life = 0.35 + 0.45 * rd(); tl = 10 + 16 * rd(); hr = 5 + 2 * rd(); cr = 1.2 + 0.7 * rd(); tw = 1.4 + 0.6 * rd(); }
    if (cls === 3) { sp = 90 + 220 * Math.pow(rd(), 1.5); life = 0.22 + 0.4 * rd(); tl = 60 + 90 * rd(); hr = 6 + 4 * rd(); cr = 1.5 + 1.3 * rd(); tw = 2.2 + 1.6 * rd(); }
    var L = Math.hypot(dx, dy) || 1; s.x0 = x; s.y0 = y; s.vx = dx / L * sp; s.vy = dy / L * sp; s.sp = sp; s.life = life; s.age = 0; s.tl = tl; s.tw = tw; s.tau = life * (cls === 2 ? 2.2 : 0.7); s.ph = rd() * 6.28; s.fq = 9 + 14 * rd(); s.cls = cls;
    s.h.setAttribute("rx", hr.toFixed(1)); s.h.setAttribute("ry", hr.toFixed(1)); s.c.setAttribute("r", cr.toFixed(2)); s.on = true;
  }
  function abrUpdX(r, dt) {
    var ex = ABR.ph ? ABR.ex : -1, q = ABR.q, i, k, xe = r.xe, zu = ABZ.t0 == null ? -1 : q - ABZ.t0;
    if (zu >= 0 && ex >= 0 && (!r.zp || r.zp.t0 !== ABZ.t0)) { abrXReparent(r, false); abrZPlan(r); }
    if (zu < 0 && r.zp) { r.zp = null; abrXReparent(r, false); }
    /* 10.6.2 · consumo del infinito (0→1 según se recuperan las piezas) y regreso de las grietas */
    if (r.zp && zu >= 0 && ex >= 0) { var cs_ = 0, nz = 0; r.zp.f.forEach(function (z) { if (z) { cs_ += abrSm((zu - (z.ts - 1.2)) / 1.2); nz++; } }); ABZ.cons = nz ? cs_ / nz : 0; if (ABZ.cons > 0.9995) ABZ.cons = 1; ABZ.rc = zu >= r.zp.tmn - 0.1 ? 1 : 0; } else { ABZ.cons = 0; ABZ.rc = 0; }
    function so(e, v, sc) { if (!e) return; var t = v <= 0.002 ? "0" : v.toFixed(3); if (e._o !== t) { e._o = t; e.setAttribute("opacity", t); } if (sc != null) { var tt = "scale(" + sc.toFixed(3) + ")"; if (e._s !== tt) { e._s = tt; e.setAttribute("transform", tt); } } }
    if (!ABR.ph) { if (r.on_ || r.sn !== 0 || r.sk.some(function (s) { return s.on; })) r.reset(); abrCull(r, true); return; }
    abrCull(r, false);
    /* ---- brillo de preparación sobre el núcleo (últimos 0,5 s y pausa) ---- */
    var pre = ABR.pre, pzu = ABR.pz ? Math.min(1, (q - ABX.p1) / (ABX.e - ABX.p1)) : 0; so(xe.p, Math.min(1, 0.86 * Math.pow(pre, 1.1) + 0.14 * pzu) * (0.94 + 0.06 * Math.sin(q * 41)), 0.7 + 0.3 * pre - 0.32 * abrSm(pzu));
    if (ex < 0) so(xe.f, 0.7 * Math.pow(pzu, 1.6), 0.28 + 0.14 * pzu);
    /* ---- chispas sobre las grietas ---- */
    var ck = r.el._abk, kp = ABR.kp;
    if (ex < 0 && !ABR.pz && ck && kp > 0.05) {
      var tot = 0, ws = []; ck.edges.forEach(function (o, ii) { var w = o.p > 0.12 ? (o.kind === 0 ? 3 : o.kind === 1 ? 1.5 : 0.6) * (0.5 + o.amp) : 0; ws.push(w); tot += w; });
      if (tot > 0) {
        r.sn += dt * (4 + 24 * Math.pow(kp, 1.4)) * (1 + 2.1 * pre);
        while (r.sn >= 1) {
          r.sn -= 1; var pick = r.rnd() * tot, ei = 0; for (; ei < ws.length - 1; ei++) { pick -= ws[ei]; if (pick <= 0) break; }
          var o = ck.edges[ei], t = r.rnd() * Math.min(o.m, o.p * o.m - 0.001), j = Math.max(0, Math.min(o.m - 1, Math.floor(t))), u = t - j, x = o.P[j][0] + (o.P[j + 1][0] - o.P[j][0]) * u, y = o.P[j][1] + (o.P[j + 1][1] - o.P[j][1]) * u;
          var tx = o.P[j + 1][0] - o.P[j][0], ty = o.P[j + 1][1] - o.P[j][1], tl = Math.hypot(tx, ty) || 1, sg = r.rnd() < 0.5 ? -1 : 1, rx = x - r.C[0], ry = y - r.C[1], rl = Math.hypot(rx, ry) || 1;
          var dx = rx / rl * 0.55 + (-ty / tl) * sg * 0.75 + (r.rnd() - 0.5) * 0.6, dy = ry / rl * 0.55 + (tx / tl) * sg * 0.75 + (r.rnd() - 0.5) * 0.6, c = r.rnd();
          abrSpark(r, x, y, dx, dy, c < 0.28 + 0.1 * pre ? 0 : c < 0.62 ? 1 : 2);
        }
      }
    }
    /* ---- explosión ---- */
    if (ex >= 0) {
      if (!r.on_) {
        r.on_ = true; r.fr.forEach(function (f) { f.g.removeAttribute("display"); }); if (r.gran) r.gran.setAttribute("visibility", "hidden");
        for (k = 0; k < 15; k++) { var fz = r.fr[k % r.fr.length], a = k < 15 ? Math.atan2(fz.cy - r.C[1], fz.cx - r.C[0]) + (r.rnd() - 0.5) * 0.7 : r.rnd() * 6.283, rr = 4 + 18 * r.rnd(); abrSpark(r, r.C[0] + Math.cos(a) * rr, r.C[1] + Math.sin(a) * rr, Math.cos(a), Math.sin(a), 3); }
      }
      var sm = abrSm, fl = sm(ex / 0.04) * (1 - sm(ex / 0.42));
      so(xe.f, fl, 0.7 + 1.1 * Math.min(1, ex / 0.45));
      so(xe.b, 0.8 * sm(ex / 0.07) * (1 - sm((ex - 0.08) / 0.85)), 0.42 + 1.7 * (1 - Math.pow(1 - Math.min(1, ex / 0.95), 2)));
      var wu = Math.min(1, ex / 0.9); so(xe.w, ex < 0.9 ? 0.85 * sm(ex / 0.025) * Math.pow(1 - wu, 1.3) : 0, 0.3 + 3.4 * (1 - Math.pow(1 - wu, 2.4)));
      var wu2 = Math.max(0, Math.min(1, (ex - 0.07) / 0.7)); so(xe.w2, ex > 0.07 && ex < 0.77 ? 0.5 * Math.pow(1 - wu2, 1.5) : 0, 0.25 + 2.6 * (1 - Math.pow(1 - wu2, 2)));
      var rm = sm((ex - 0.5) / 1.3) * (1 + 0.1 * Math.sin(q * 2.6)); so(xe.r, rm * (1 - ABZ.cons)); if (r.rp && r.rp.au) so(r.rp.au, ABZ.cons);
      if (r.rp && ABZ.sch && zu >= 0) {
        /* 10.6.3 · el núcleo absorbe la energía, destello blanco-lavanda localizado, onda expansiva y restitución del cristal original */
        var SK = ABZ.sch, sa2 = ABZ.sa || 0, cl2 = ABZ.cl || 0, wa = Math.max(0, Math.min(1, (zu - SK.s2 - 0.05) / 0.5)),
          gl = zu >= SK.s2 + 0.1 ? 1 - abrSm((zu - SK.s2 - 0.1) / 0.45) : 0.35 * sa2 + 0.65 * Math.pow(cl2, 1.4),
          fl2 = abrSm((zu - SK.s2) / 0.07) * (1 - abrSm((zu - SK.s2 - 0.07) / 0.4)), sw = zu >= SK.s2 + 0.06;
        so(r.xk.g, gl * (0.85 + 0.15 * Math.sin(ABR.q * 11))); r.xk.g.setAttribute("transform", "scale(" + (0.55 + 0.45 * Math.min(1, cl2 + 0.3 * sa2)).toFixed(3) + ")");
        so(r.xk.f, fl2); so(r.xk.w, wa > 0 && wa < 1 ? 0.85 * Math.pow(1 - wa, 1.4) : 0); r.xk.w.setAttribute("transform", "scale(" + (0.35 + 1.9 * wa).toFixed(3) + ")");
        if (sw !== r.sw) { r.sw = sw; if (sw) { r.rp.xf.setAttribute("display", "none"); r.rp.au.setAttribute("display", "none"); if (r.gran) r.gran.removeAttribute("visibility"); } else { r.rp.xf.removeAttribute("display"); r.rp.au.removeAttribute("display"); if (r.gran) r.gran.setAttribute("visibility", "hidden"); } }
      }
      if (xe.r1) { xe.r1.setAttribute("transform", "rotate(" + ((q * 38) % 360).toFixed(1) + ")"); xe.r2.setAttribute("transform", "rotate(" + (60 - (q * 52) % 360).toFixed(1) + ")"); xe.rc.setAttribute("rx", (26 + 6 * Math.sin(q * 3.3)).toFixed(1)); xe.rc.setAttribute("ry", (26 + 6 * Math.sin(q * 3.3)).toFixed(1)); }
      /* ---- fragmentos: trayectorias curvas por fuera del marco (polares respecto del centro del hueco), impulso inicial fuerte y frenado progresivo ---- */
      var LA = 0.72 + 0.3 * Math.sin(q * 0.55), LV = [Math.cos(LA), Math.sin(LA)], DEG = Math.PI / 180, hx = function (v) { var h = Math.max(0, Math.min(255, Math.round(v))).toString(16); return h.length < 2 ? "0" + h : h; };
      /* concentraciones de energía del infinito de plasma (siguen el movimiento de sus capas de flujo): posiciones actuales en el marco */
      var ge = abLGeo(), CN = [], gate = abrSm((ex - ABL.f0 - ABL.fd) / 1.5);
      if (gate > 0) [[22, 2, 0.3], [-31, 3, 0.62], [-27, 5, 0.85]].forEach(function (z) { var sa = (((q * z[0] - z[1] * 61 + z[2] * ge.len) % ge.len) + ge.len) % ge.len, ii = Math.floor(sa / ge.len * ABL.N) % ABL.N; CN.push([ABL.cx + ge.P[ii][0], ABL.cy + ge.P[ii][1]]); });
      r.fr.forEach(function (f) {
        var P = f.P, t = ex - P[8], u = Math.max(0, Math.min(1, t / P[6])), er = 1 - Math.pow(1 - u, 4.5), erc = (372 - P[2]) / (P[4] - P[2]), uc = erc <= 0 ? 0 : 1 - Math.pow(1 - Math.min(0.999, erc), 1 / 4.5), uA = Math.max(0, Math.min(1, (u - uc) / (1 - uc))), eth = 1 - Math.pow(1 - uA, 2.4), rad = P[2] + (P[4] - P[2]) * er, th = (P[3] + (P[5] - P[3]) * eth) * DEG; rad = Math.min(rad, Math.max(P[2], P[21] / Math.max(0.2, Math.abs(Math.sin(th)), Math.abs(Math.cos(th))) - 3));
        var px = 618 + rad * Math.sin(th), py = 604 - rad * Math.cos(th), rot = P[7] * eth, s = t - P[6], w = 0, sep = abrSm(t / 0.3), se = s, te = t, zf = r.zp ? r.zp.f[f.k] : null, cap = 0, fk = 0;
        /* 10.6.1 · al activarse los lazos la flotación se desacelera y, ya capturado, el fragmento queda casi suspendido (su reloj interno avanza cada vez más lento) */
        if (zu >= 0 && zf && s > 0) {
          cap = abrSm((zu - zf.tc) / 0.7); fk = Math.exp(-Math.pow((zu - zf.tc - 0.12) / 0.28, 2)) * (zu > zf.tc - 0.3 ? 1 : 0);
          if (f.se == null) f.se = s; f.se += Math.min(dt, 0.1) * Math.max(0.04, (1 - 0.62 * abrSm(zu / 1.6)) * (1 - 0.94 * cap)); se = f.se; te = P[6] + se;
        } else if (zu < 0) f.se = null;
        f.cap = cap;
        if (t < 0) { px = P[0]; py = P[1]; }
        if (s > 0) {
          w = abrSm(s / 1.5); var x = se / 1.5, tg = x < 1 ? 1.5 * (x * x * x - x * x * x * x / 2) : 0.75 + se - 1.5;
          px += w * P[9] * Math.sin(6.2832 * te / P[11] + P[13]); py += w * P[10] * Math.sin(6.2832 * te / P[12] + P[13] * 1.7); rot += P[14] * tg + w * P[15] * Math.sin(6.2832 * te / 7.3 + P[13]);
        }
        /* 10.5 · flotación independiente: desplazamientos horizontal, vertical, diagonal y radial (se acerca/aleja del marco) con ciclos propios de 5 a 12 s */
        var M = f.M, wf = abrSm(s / 3), th1 = 0, th2 = 0, nt = [0, 0], ma = Math.cos(rot * DEG), mb = Math.sin(rot * DEG), mc = -mb, md = ma;
        if (s > 0) {
          var o1 = Math.sin(6.2832 * te / M.T1 + M.p1), o2 = Math.sin(6.2832 * te / M.T2 + M.p2), o3 = Math.sin(6.2832 * te / M.T3 + M.p3), o4 = Math.sin(6.2832 * te / M.T4 + M.p4), bx = px, by = py;
          var rb = M.Ar * (0.375 + 0.625 * o4), shx = Math.sin(th), shy = -Math.cos(th);
          px += wf * (M.Ax * o1 + M.Ad * M.dx * o3 + rb * shx); py += wf * (M.Ay * o2 + M.Ad * M.dy * o3 + rb * shy);
          /* nunca invade la fotografía ni el aro: límite radial respecto del centro del hueco (sólo recorta lo añadido, la explosión no se toca) */
          var fl0 = Math.min(480 + M.rad, Math.hypot(bx - 618, by - 604)), rd0 = Math.hypot(px - 618, py - 604); if (rd0 < fl0) { var kk = fl0 / Math.max(rd0, 1e-3); px = 618 + (px - 618) * kk; py = 604 + (py - 604) * kk; }
          /* mantiene la separación con el infinito inferior */
          var mi = function (x, y) { return Math.hypot((x - 618) / 240, (y - 1008) / 135); }, lm0 = Math.min(1, mi(bx, by)), mi1 = mi(px, py); if (mi1 < lm0) { var k2 = lm0 / Math.max(mi1, 1e-3); px = 618 + (px - 618) * k2; py = 1008 + (py - 1008) * k2; }
          /* límite lateral derecho: nunca roza el borde del nombre del usuario (banda vertical del nombre en el perfil) */
          var nb = abrSm((py - 570) / 40) * (1 - abrSm((py - 910) / 40)), nxl = Math.max(1090 - M.rad, bx) + (1 - nb) * 500; if (px > nxl) px = nxl;
          var LK_ = P[21]; px = Math.max(618 - LK_, Math.min(618 + LK_, px)); py = Math.max(604 - LK_, Math.min(604 + LK_, py));
          /* 10.5 · rotación 3D lenta sobre ejes distintos: la cara se acorta según la inclinación (volumen y facetas intactos) */
          th1 = wf * M.Ta * Math.sin(6.2832 * te / M.T5 + M.p5); th2 = wf * M.Tb * Math.sin(6.2832 * te / M.T6 + M.p6);
          var ux = Math.cos(M.ph), uy = Math.sin(M.ph), vx = -uy, vy = ux, cu = Math.cos(th2), cv = Math.cos(th1), s11 = cu * ux * ux + cv * vx * vx, s12 = cu * ux * uy + cv * vx * vy, s22 = cu * uy * uy + cv * vy * vy;
          ma = s11 * Math.cos(rot * DEG) + s12 * Math.sin(rot * DEG); mc = -s11 * Math.sin(rot * DEG) + s12 * Math.cos(rot * DEG); mb = s12 * Math.cos(rot * DEG) + s22 * Math.sin(rot * DEG); md = -s12 * Math.sin(rot * DEG) + s22 * Math.cos(rot * DEG);
          nt = [Math.sin(th1) * vx + Math.sin(th2) * ux, Math.sin(th1) * vy + Math.sin(th2) * uy];
        }
        var asm = 0, snf = 0;
        zf = r.zp ? r.zp.f[f.k] : null;
        if (zf && zf.ret) zf.ret = null;
        if (zf && zu >= zf.rs && s > 0) {
          if (!zf.E0) { zf.E0 = [px, py]; zf.rot0 = ((rot % 360) + 540) % 360 - 180; zf.t1 = th1; zf.t2 = th2; f.hist = []; abrXReparent(r, true); }
          var tau = Math.max(0, Math.min(1, (zu - zf.rs) / zf.Td)), pp_ = abrSm(1 - Math.pow(1 - tau, 1.6)), G2 = zf.gp && zf.gp.q === q ? zf.gp : abrZPath(f, zf, zf.E0, q), Hm = [P[0], P[1]], S2 = G2.S, dSH = Math.hypot(Hm[0] - S2[0], Hm[1] - S2[1]), LB = dSH * 1.1 + 1, dd = pp_ * (G2.Lt + LB), ret = { m: 1, Ld: 0, u: 0, bz: null };
          zf.gp = G2;
          if (!zf.bz) { var ou2 = [S2[0] - 618, S2[1] - 604], ol2 = Math.hypot(ou2[0], ou2[1]) || 1; zf.bz = [S2, [S2[0] - ou2[0] / ol2 * 0.4 * dSH, S2[1] - ou2[1] / ol2 * 0.4 * dSH], [Hm[0] + (S2[0] - Hm[0]) * 0.3, Hm[1] + (S2[1] - Hm[1]) * 0.3], Hm]; }
          ret.bz = zf.bz;
          if (tau >= 1) { ret.m = 3; px = Hm[0]; py = Hm[1]; }
          else if (dd < G2.Lt) { ret.m = 1; ret.Ld = G2.Lt - dd; var im = 1; while (im < G2.Ls.length - 1 && G2.Ls[im] < ret.Ld) im++; var uf = (ret.Ld - G2.Ls[im - 1]) / Math.max(1e-3, G2.Ls[im] - G2.Ls[im - 1]); uf = Math.max(0, Math.min(1, uf)); px = G2.X[im - 1] + (G2.X[im] - G2.X[im - 1]) * uf; py = G2.Y[im - 1] + (G2.Y[im] - G2.Y[im - 1]) * uf; }
          else { ret.m = 2; ret.u = Math.min(1, (dd - G2.Lt) / LB); var bp = abrBez(zf.bz, ret.u); px = bp[0]; py = bp[1]; }
          zf.ret = ret; f.ret = ret;
          var ea = tau >= 1 ? 1 : abrSm(tau / 0.92); asm = abrSm((tau - 0.6) / 0.4); sep *= (1 - asm);
          rot = zf.rot0 * (1 - ea); th1 = zf.t1 * (1 - ea); th2 = zf.t2 * (1 - ea); nt = [0, 0];
          if (ea >= 1) { ma = 1; mb = 0; mc = 0; md = 1; rot = 0; th1 = 0; th2 = 0; }
          else {
            var ux = Math.cos(M.ph), uy = Math.sin(M.ph), vx = -uy, vy = ux, cu = Math.cos(th2), cv = Math.cos(th1), s11 = cu * ux * ux + cv * vx * vx, s12 = cu * ux * uy + cv * vx * vy, s22 = cu * uy * uy + cv * vy * vy, cr_ = Math.cos(rot * DEG), sr_ = Math.sin(rot * DEG);
            ma = s11 * cr_ + s12 * sr_; mc = -s11 * sr_ + s12 * cr_; mb = s12 * cr_ + s22 * sr_; md = -s12 * sr_ + s22 * cr_;
            nt = [Math.sin(th1) * vx + Math.sin(th2) * ux, Math.sin(th1) * vy + Math.sin(th2) * uy];
          }
          if (tau < 1) snf = 0.6 * abrSm((tau - 0.85) / 0.15);
          else {
            snf = Math.exp(-(zu - zf.ts) / 0.2);
            if (!zf.snd) {
              zf.snd = true; zf.home = [P[0], P[1]]; abrXFit(r, f);
              var fqp = f.fq && f.fq.pts || [], nq = 0; for (nq = 0; nq < 16 && fqp.length; nq++) { var zq = fqp[Math.floor(r.rnd() * fqp.length)]; abrSpark(r, zq[0], zq[1], zq[0] - P[0] + (r.rnd() - 0.5) * 20, zq[1] - P[1] + (r.rnd() - 0.5) * 20, nq < 7 ? 0 : 1); }
            }
          }
          if (tau < 1) f.hist.unshift([px, py, q]);
          while (f.hist.length && q - f.hist[f.hist.length - 1][2] > 0.45) f.hist.pop();
        }
        var tr = "matrix(" + ma.toFixed(4) + " " + mb.toFixed(4) + " " + mc.toFixed(4) + " " + md.toFixed(4) + " " + (px - (ma * P[0] + mc * P[1])).toFixed(2) + " " + (py - (mb * P[0] + md * P[1])).toFixed(2) + ")"; f.g.setAttribute("transform", tr);
        f.st = { x: px, y: py, rot: rot, m: [ma, mb, mc, md], tilt: [th1, th2] };
        /* grosor: desplazamiento fijo en el mundo, pasado al espacio local del fragmento; caras laterales sólo en los bordes que miran hacia él */
        var D = P[16] * sep, ph = P[17] * DEG, ow = [(0.6 * Math.cos(ph) + 1.8 * nt[0]) * D, (0.6 * Math.sin(ph) + 1.8 * nt[1]) * D], dtm = ma * md - mc * mb || 1, ol = [(md * ow[0] - mc * ow[1]) / dtm, (-mb * ow[0] + ma * ow[1]) / dtm], sl = nt[0] * LV[0] + nt[1] * LV[1];
        if (D > 0.05) {
          f.sideOn = true; f.e.b.setAttribute("transform", "translate(" + ol[0].toFixed(2) + " " + ol[1].toFixed(2) + ")"); so(f.e.b, 0.92);
          f.ed.forEach(function (ed) {
            var vis = ed.nx * ol[0] + ed.ny * ol[1] > 0.02 * D; if (!vis) { if (ed.on) { ed.on = false; ed.el.setAttribute("opacity", "0"); } return; }
            var nwx = (md * ed.nx - mb * ed.ny) / dtm, nwy = (-mc * ed.nx + ma * ed.ny) / dtm, nl = Math.hypot(nwx, nwy) || 1, sh = Math.max(0, Math.min(1, 0.5 + 0.5 * ((nwx * LV[0] + nwy * LV[1]) / nl) + ed.sv)), spc = Math.pow(sh, 3);
            var col = "#" + hx(38 + 150 * sh + 60 * spc) + hx(18 + 120 * sh + 60 * spc) + hx(120 + 135 * sh + 20 * spc);
            ed.el.setAttribute("d", "M" + ed.x0.toFixed(1) + " " + ed.y0.toFixed(1) + "L" + ed.x1.toFixed(1) + " " + ed.y1.toFixed(1) + "L" + (ed.x1 + ol[0]).toFixed(1) + " " + (ed.y1 + ol[1]).toFixed(1) + "L" + (ed.x0 + ol[0]).toFixed(1) + " " + (ed.y0 + ol[1]).toFixed(1) + "Z");
            ed.el.setAttribute("fill", col); ed.el.setAttribute("stroke", col); ed.el.setAttribute("opacity", "0.94"); ed.on = true;
          });
        } else if (f.sideOn) { f.sideOn = false; so(f.e.b, 0); f.ed.forEach(function (ed) { if (ed.on) { ed.on = false; ed.el.setAttribute("opacity", "0"); } }); }
        /* reflejo que recorre la cara según la orientación */
        var rr_ = rot * DEG, tl_ = Math.max(0, sl + 0.15), gi = 0.6 * Math.pow(Math.max(0, Math.cos(rr_ * 1.3 + P[20] + 2.2 * (f.st ? f.st.tilt[0] - f.st.tilt[1] : 0))), 4) * sep * (0.5 + 1.1 * tl_);
        if (f.gl) { f.gl.setAttribute("transform", "translate(" + P[0] + " " + P[1] + ") rotate(" + (-35 - rot).toFixed(1) + ") translate(0 " + (16 * Math.sin(rr_ * 0.9 + P[20]) + 30 * sl).toFixed(1) + ")"); so(f.gl, Math.min(1, gi)); }
        /* 10.6.1.2 · al contacto una luz violeta recorre brevemente las facetas del fragmento (sin formas añadidas alrededor) */
        if (f.e.w) { var cw = zf ? (zu - zf.tc) / 1.0 : -1; if (cw >= 0 && cw < 1) { f.e.w.setAttribute("transform", "translate(" + P[0] + " " + P[1] + ") rotate(" + (-35 - rot + 28 * zf.spd).toFixed(1) + ") translate(0 " + ((cw * 2 - 1) * f.M.rad * 1.35 * zf.spd).toFixed(1) + ")"); so(f.e.w, Math.sin(Math.PI * cw) * 0.9 * sep); } else so(f.e.w, 0); }
        /* reflejo violeta del plasma cercano: sólo reacciona cuando una concentración de energía pasa cerca de este fragmento */
        var en = 0; CN.forEach(function (c) { var dd = Math.hypot(f.st.x - c[0], f.st.y - c[1]); en = Math.max(en, Math.exp(-Math.pow(dd / 380, 2))); }); en = Math.pow(Math.max(0, en - 0.25) / 0.75, 1.2) * gate * f.M.sens;
        if (zu >= 0 && zf) { var zr = abrSm((zu - zf.d) / 0.6) * (1 - 0.55 * cap) * 0.55 * (0.6 + 0.4 * Math.sin(q * 6.1 + P[13])); en = Math.min(1.5, en + zr + 1.1 * fk + 0.3 * cap * (0.8 + 0.2 * Math.sin(q * 2.3 + P[13]))); }
        en *= (1 - asm); f.en = en;
        so(f.e.k, 0.34 * Math.max(0, -sl) * wf * sep); so(f.e.l, (0.26 * Math.max(0, sl) * wf + 0.2 * en + 0.3 * fk) * sep + 0.85 * snf);
        so(f.e.v, (0.1 * abrSm((ex - 2.4) / 1.6) + 0.3 * Math.max(0, 1 - Math.hypot(P[18] - 618, P[19] - 1008) / 460) * abrSm((ex - 2.8) / 1.8) * (0.8 + 0.2 * Math.sin(q * 0.9 + P[13])) + 0.24 * Math.exp(-Math.pow((ex - 5.45) / 0.5, 2))) * (0.75 + 0.25 * Math.sin(q * 1.1 + P[13])) * sep + 0.34 * en); so(f.e.s, 0.4 * sep); so(f.e.e3, 0.3 * sep + 0.5 * en + 0.2 * asm * (1 - ABZ.cons * ABZ.cons));
        var fh = abrSm((t - 0.3) / 0.9) * (0.8 + 0.2 * Math.sin(q * 2.2 + P[13])); so(f.e.h, (0.2 * fh + 0.5 * fk + 0.12 * cap) * (1 - asm) + 0.7 * snf); so(f.e.h2, (0.3 * fh + 0.45 * fk + 0.1 * cap) * (1 - asm) + 1.0 * snf);
        /* partículas secundarias que se desprenden mientras vuela rápido */
        var vv = Math.hypot(px - f.lx, py - f.ly) / Math.max(dt, 1e-3); f.vel = vv; f.lx = px; f.ly = py;
        if (ex < 2.2) { f.acc += dt * 16 * Math.min(1, vv / 350) * (1 - abrSm(ex / 2.2)); while (f.acc >= 1) { f.acc -= 1; var ag = r.rnd() * 6.283; abrSpark(r, px + (r.rnd() - 0.5) * 16, py + (r.rnd() - 0.5) * 16, Math.cos(ag) - (px - f.lx) * 0.01, Math.sin(ag), 4); } }
      });
    } else if (r.on_) r.hide();
    /* ---- avance de las chispas ---- */
    r.sk.forEach(function (s) {
      if (!s.on) return; s.age += dt; var u = s.age / s.life; if (u >= 1) { s.on = false; s.g.setAttribute("opacity", "0"); return; }
      var d = s.tau * (1 - Math.exp(-s.age / s.tau)), x = s.x0 + s.vx * d, y = s.y0 + s.vy * d, sc = s.cls === 2 ? 4 * Math.sin(s.age * 2.1 + s.ph) : 0, f = Math.max(0.15, Math.exp(-s.age / s.tau)), vx = s.vx * f, vy = s.vy * f, a = Math.atan2(vy, vx) * 57.2958, sp = Math.hypot(vx, vy);
      var tl = s.tl * (0.35 + 0.65 * Math.min(1, sp / s.sp)) * (1 - 0.5 * u), op = Math.min(1, s.age / 0.05) * Math.pow(1 - u, 1.15) * (0.82 + 0.18 * Math.sin(s.age * s.fq + s.ph));
      s.g.setAttribute("transform", "translate(" + (x - vy / (sp || 1) * sc).toFixed(1) + " " + (y + vx / (sp || 1) * sc).toFixed(1) + ") rotate(" + a.toFixed(0) + ")");
      s.t1.setAttribute("transform", "scale(" + tl.toFixed(1) + " " + (s.tw * (1 - 0.4 * u)).toFixed(2) + ")"); s.t2.setAttribute("transform", "scale(" + (tl * 0.55).toFixed(1) + " " + (s.tw * 0.45).toFixed(2) + ")");
      s.g.setAttribute("opacity", op.toFixed(3));
    });
  }

  /* ---------- fase 10.4.1 · infinito inferior de plasma (reconstruido) ----------
     Mismo planteamiento que el anillo interior: campos de ruido fractal (feTurbulence) que deforman capas de energía independientes (plasma profundo, corriente principal,
     concentraciones lavanda, filamentos), cada una con su propio ruido que evoluciona y su propio desplazamiento a lo largo del recorrido. No hay trazos uniformes:
     el contorno de cada capa lo deforma el ruido. El nacimiento revela las dos masas desde el núcleo con una máscara suave; el cruce se resuelve con un paso por delante
     (oclusión progresiva con máscara radial, sin cortes) y otro por detrás. */
  var ABL = { cx: 618, cy: 1008, a: 150, b: 1.0387, N: 96, t0: 2.2, f0: 2.9, fd: 2.3, pu: 5.2 };
  function abLGeo() {
    if (ABL.g) return ABL.g;
    var N = ABL.N, P = [], i, f = function (t) { var d = 1 + Math.sin(t) * Math.sin(t); return [ABL.a * Math.cos(t) / d, ABL.a * ABL.b * Math.sin(t) * Math.cos(t) / d]; };
    for (i = 0; i < N; i++) P.push(f(Math.PI / 2 + 2 * Math.PI * i / N));
    function cr(pts, closed) {
      var n = pts.length, d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1), k, p0, p1, p2, p3;
      for (k = 0; k < (closed ? n : n - 1); k++) {
        p0 = pts[closed ? (k - 1 + n) % n : Math.max(0, k - 1)]; p1 = pts[k]; p2 = pts[(k + 1) % n]; p3 = pts[closed ? (k + 2) % n : Math.min(n - 1, k + 2)];
        d += "C" + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + " " + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + " " + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + " " + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
      }
      return d + (closed ? "Z" : "");
    }
    var Nn = [], tg, len = 0;
    for (i = 0; i < N; i++) { var a = P[(i + N - 1) % N], b = P[(i + 1) % N], c = P[(i + 1) % N], l; tg = [b[0] - a[0], b[1] - a[1]]; l = Math.hypot(tg[0], tg[1]) || 1; Nn.push([-tg[1] / l, tg[0] / l]); len += Math.hypot(P[i][0] - c[0], P[i][1] - c[1]); }
    var L = [], R = [], O = []; for (i = 0; i <= 48; i++) { L.push(f(Math.PI / 2 + Math.PI * i / 48)); R.push(f(3 * Math.PI / 2 + Math.PI * i / 48)); }
    for (i = -14; i <= 14; i++) O.push(P[N / 2 + i]);
    ABL.g = { P: P, Nn: Nn, D0: cr(P, true), DL: cr(L, false), DR: cr(R, false), DO: cr(O, false), L: L, R: R, len: len };
    return ABL.g;
  }

  /* textura de plasma del infinito: mismo método que el anillo interior (ruido Perlin 3D fractal con deformación del dominio, isolíneas luminosas, concentraciones y paleta violeta),
     generada una sola vez en caché y compartida. Capa A: masa de plasma; capa B: filamentos y concentraciones claras (aditiva). */
  function abLTex() {
    if (ABL.tx !== undefined) return ABL.tx;
    ABL.tx = null; if (typeof document === "undefined" || typeof ImageData === "undefined") return null;
    ABL.tx = { a: "img/absinf/lazos-a.png", b: "img/absinf/lazos-b.png", W: 430, H: 240 }; return ABL.tx; /* textura precalculada; el generador procedural queda debajo como referencia */
    var W = 430, H = 240, i, j, t, S = 20261223, perm = new Uint8Array(512);
    function rnd() { S |= 0; S = S + 0x6D2B79F5 | 0; var q = Math.imul(S ^ S >>> 15, 1 | S); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }
    var pp = []; for (i = 0; i < 256; i++) pp.push(i); for (i = 255; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = pp[i]; pp[i] = pp[j]; pp[j] = t; } for (i = 0; i < 512; i++) perm[i] = pp[i & 255];
    function fade(a) { return a * a * a * (a * (a * 6 - 15) + 10); }
    function grad(h, x, y, z) { h &= 15; var u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
    function noise(x, y, z) { var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; X &= 255; Y &= 255; Z &= 255; var u = fade(x), v = fade(y), w = fade(z), A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z; function L(a, b, c) { return a + c * (b - a); } return L(L(L(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), L(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v), L(L(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), L(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w); }
    function fbm(x, y, z, o) { var s = 0, a = 0.5, n = 0, k; for (k = 0; k < o; k++) { s += a * noise(x, y, z); n += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s / n * 0.5 * 1.45 + 0.5; }
    function sm(a, b, x) { var u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
    var PAL = [[0, 16, 0, 37], [0.2, 44, 0, 104], [0.4, 80, 0, 186], [0.6, 126, 6, 255], [0.75, 170, 48, 255], [0.88, 204, 112, 255], [0.95, 232, 186, 255], [1, 250, 232, 255]];
    function ramp(v, o) { var k; v = Math.max(0, Math.min(1, v)); for (k = 1; k < PAL.length; k++) if (v <= PAL[k][0]) { var a = PAL[k - 1], b = PAL[k], u = (v - a[0]) / (b[0] - a[0]); o[0] = a[1] + (b[1] - a[1]) * u; o[1] = a[2] + (b[2] - a[2]) * u; o[2] = a[3] + (b[3] - a[3]) * u; return; } o[0] = 250; o[1] = 232; o[2] = 255; }
    var g = abLGeo(), pa = new Uint8ClampedArray(W * H * 4), pb = new Uint8ClampedArray(W * H * 4), col = [0, 0, 0], ix, iy, k;
    for (iy = 0; iy < H; iy++) for (ix = 0; ix < W; ix++) {
      var x = ix + 0.5 - W / 2, y = iy + 0.5 - H / 2, dm = 1e9; for (k = 0; k < g.P.length; k += 2) { var ddx = g.P[k][0] - x, ddy = g.P[k][1] - y, d2 = ddx * ddx + ddy * ddy; if (d2 < dm) dm = d2; } if (dm > 3600) continue;
      var c = x * 0.027, s = y * 0.027, o = (iy * W + ix) * 4;
      var w1 = fbm(c + 11.3, s + 4.7, 2.1, 3) - 0.5, w2 = fbm(c + 3.9, s + 17.2, 8.8, 3) - 0.5, w3 = fbm(c + 21.5, s + 9.1, 13.4, 3) - 0.5, xc = c + w1 * 1.9, ys = s + w2 * 1.9, zr = w3 * 1.4;
      var D = sm(0.22, 0.74, fbm(xc, ys, zr, 5)), fine = fbm(xc * 3.1, ys * 3.1, zr * 3.1, 3), r1 = fbm(xc * 1.25 + 40, ys * 1.25 + 40, zr * 1.25 + 40, 4) - 0.5, fil = Math.pow(Math.max(0, 1 - Math.abs(r1) * 10), 2), glow = Math.pow(Math.max(0, 1 - Math.abs(r1) * 3.4), 2.2);
      var r2 = fbm(xc * 2.3 + 70, ys * 2.3 + 70, zr * 2.3 + 70, 3) - 0.5, fil2 = Math.pow(Math.max(0, 1 - Math.abs(r2) * 13), 2.4) * 0.55, vis = sm(0.34, 0.62, fbm(c * 0.8 + 90, s * 0.8 + 90, 3, 2)), H0 = sm(0.5, 0.78, fbm(c * 0.65 + 130, s * 0.65 + 130, 5, 3));
      var vA = 0.17 + 0.25 * D + 0.1 * D * fine + glow * (0.14 + 0.3 * vis) * (0.3 + 0.7 * D) + H0 * 0.22 * D, vB = (fil * (0.4 + 0.6 * vis) + fil2 * vis) * (0.3 + 0.7 * D) * (0.35 + 0.9 * H0);
      var edge = 1 - sm(34, 60, Math.sqrt(dm));
      ramp(Math.min(0.66, vA), col); pa[o] = col[0]; pa[o + 1] = col[1]; pa[o + 2] = col[2]; pa[o + 3] = 255 * edge;
      var vv = Math.min(0.95, 0.55 + vB * 0.5 + H0 * 0.2); ramp(vv, col); pb[o] = col[0]; pb[o + 1] = col[1]; pb[o + 2] = col[2]; pb[o + 3] = 255 * Math.min(1, vB * 1.05 + H0 * D * 0.35) * edge;
    }
    function url(px) { try { var cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").putImageData(new ImageData(px, W, H), 0, 0); var u = cv.toDataURL("image/png"); try { var bin = atob(u.split(",")[1]), u8 = new Uint8Array(bin.length), q; for (q = 0; q < bin.length; q++) u8[q] = bin.charCodeAt(q); u = URL.createObjectURL(new Blob([u8], { type: "image/png" })); } catch (e2) { } return u; } catch (e) { return ""; } }
    ABL.tx = { a: url(pa), b: url(pb), W: W, H: H };
    return ABL.tx;
  }
  function abLInfEl() {
    var g = abLGeo(), i, Ln = Math.round(g.len);
    function sk(d, c, w, o, ex) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + o + '" ' + (ex || "") + "/>"; }
    function F(id, bf, oct, seed, sc, ex, bl) { return '<filter id="' + id + '" filterUnits="userSpaceOnUse" x="-240" y="-135" width="480" height="270" color-interpolation-filters="sRGB"><feTurbulence data-lft="' + id + '" type="fractalNoise" baseFrequency="' + bf + '" numOctaves="' + oct + '" seed="' + seed + '" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="' + sc + '" xChannelSelector="R" yChannelSelector="G"' + (ex ? ' result="d"/>' + ex : "/>") + '<feGaussianBlur stdDeviation="' + (bl || 0.8) + '"/></filter>'; }
    var defs = "<defs>" + F("abLf1", ".018 .026", 2, 3, 20, null, 1.1) + F("abLf2", ".034 .05", 3, 11, 13, '<feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="2" seed="37" result="m2" data-lft="abLf2m"/><feColorMatrix in="m2" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.5 0 0 0 0.2" result="ma2"/><feComposite in="d" in2="ma2" operator="in"/>', 0.9)
      + F("abLf5", ".026 .038", 3, 41, 12, '<feTurbulence type="fractalNoise" baseFrequency=".024 .034" numOctaves="3" seed="43" result="m5" data-lft="abLf5m"/><feColorMatrix in="m5" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  3.2 0 0 0 -1.3" result="ma5"/><feComposite in="d" in2="ma5" operator="in"/>', 1)
      /* concentraciones lavanda: el ruido recorta la capa en manchas irregulares */
      + F("abLf4", ".03 .045", 3, 19, 14, '<feTurbulence type="fractalNoise" baseFrequency=".028 .04" numOctaves="3" seed="23" result="m" data-lft="abLf4m"/><feColorMatrix in="m" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  2.6 0 0 0 -0.95" result="ma"/><feComposite in="d" in2="ma" operator="in"/>')
      + F("abLf3", ".07 .09", 2, 29, 9, null, 0.5)
      + '<mask id="abLmk" maskUnits="userSpaceOnUse" x="-250" y="-150" width="500" height="300"><g data-mk="1" fill="none" stroke="#fff" stroke-width="96" stroke-linecap="butt">'
      + ["R", "L"].map(function (k) { var d = k === "R" ? g.DR : g.DL, s = ""; [0, 1, 2].forEach(function (j) { s += '<path data-mk="' + k + j + '" d="' + d + '" pathLength="1000" opacity="' + [0.34, 0.5, 1][j] + '" stroke-dasharray="0 3000"/>'; }); return s; }).join("") + "</g></mask>"
      + '<mask id="abLmb" maskUnits="userSpaceOnUse" x="-250" y="-150" width="500" height="300"><g filter="url(#abLf1)"><path d="' + g.D0 + '" fill="none" stroke="#fff" stroke-width="38" stroke-linejoin="round"/></g></mask><radialGradient id="abLrg"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="abLmo" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200"><circle r="58" fill="url(#abLrg)"/></mask></defs>';
    var tx = abLTex(), TXL = "";
    if (tx && tx.a) {
      var ix0 = -tx.W / 2, iy0 = -tx.H / 2, im = function (h, a, ex) { return '<image data-tx="' + a + '" href="' + h + '" x="' + ix0 + '" y="' + iy0 + '" width="' + tx.W + '" height="' + tx.H + '" preserveAspectRatio="none" ' + (ex || "") + "/>"; };
      TXL = '<g mask="url(#abLmb)" style="isolation:isolate" data-txg="1">' + im(tx.a, "a", 'opacity=".88"') + '<g style="mix-blend-mode:screen">' + im(tx.b, "b1", 'opacity=".85"') + '<g transform="scale(-1 1)">' + im(tx.b, "b2", 'opacity=".7"') + "</g></g></g>";
    }
    var D = g.D0, mk = '<g data-lmk="1" mask="url(#abLmk)">'
      + sk(D, "#7000FF", 84, 0.08) + sk(D, "#7000FF", 58, 0.14) + sk(D, "#9900FF", 40, 0.2, 'data-lw="1"')
      + '<g filter="url(#abLf1)">' + sk(D, "#240058", 46, 0.92, 'data-bw="46"') + sk(D, "#4a00b0", 34, 0.9, 'data-ld="0" data-bw="34" stroke-dasharray="' + (Ln * 0.3) + " " + (Ln * 0.07) + " " + (Ln * 0.14) + " " + (Ln * 0.1) + '"') + "</g>"
      + '<g filter="url(#abLf2)">' + sk(D, "#7000FF", 32, 0.96, 'data-bw="32"') + sk(D, "#9900FF", 23, 0.95, 'data-ld="1" data-bw="23" stroke-dasharray="' + (Ln * 0.2) + " " + (Ln * 0.05) + " " + (Ln * 0.11) + " " + (Ln * 0.07) + '"') + "</g>"
      + TXL
      + '<g filter="url(#abLf5)">' + sk(D, "#14003a", 36, 0.92, 'data-ld="8" data-bw="36" stroke-dasharray="' + (Ln * 0.1) + " " + (Ln * 0.09) + " " + (Ln * 0.05) + " " + (Ln * 0.13) + " " + (Ln * 0.12) + " " + (Ln * 0.07) + '"') + sk(D, "#2b0070", 26, 0.85, 'data-ld="9" data-bw="26" stroke-dasharray="' + (Ln * 0.07) + " " + (Ln * 0.14) + " " + (Ln * 0.09) + " " + (Ln * 0.1) + '"') + "</g>"
      + '<g filter="url(#abLf4)">' + sk(D, "#C45AFF", 17, 0.95, 'data-ld="2" data-bw="17" stroke-dasharray="' + (Ln * 0.08) + " " + (Ln * 0.12) + " " + (Ln * 0.04) + " " + (Ln * 0.17) + " " + (Ln * 0.11) + " " + (Ln * 0.09) + '"') + sk(D, "#E8BFFF", 7, 0.95, 'data-ld="3" data-bw="7" stroke-dasharray="' + (Ln * 0.04) + " " + (Ln * 0.18) + " " + (Ln * 0.07) + " " + (Ln * 0.14) + '"') + "</g>"
      + '<g filter="url(#abLf3)">' + sk(D, "#E8BFFF", 2.4, 0.5, 'data-ld="4" stroke-dasharray="' + (Ln * 0.06) + " " + (Ln * 0.02) + " " + (Ln * 0.012) + " " + (Ln * 0.07) + " " + (Ln * 0.03) + " " + (Ln * 0.025) + '"') + sk(D, "#C45AFF", 3.6, 0.9, 'data-ld="5" stroke-dasharray="' + (Ln * 0.1) + " " + (Ln * 0.035) + " " + (Ln * 0.02) + " " + (Ln * 0.08) + '"')
      + sk("M0 0", "#E8BFFF", 2, 0.4, 'data-lf="0"') + sk("M0 0", "#C45AFF", 3, 0.8, 'data-lf="1"') + sk("M0 0", "#F1E4FF", 1.4, 0.35, 'data-lf="2"') + sk("M0 0", "#D9A6FF", 1.3, 0.75, 'data-lf="3"') + sk("M0 0", "#E8BFFF", 1.1, 0.7, 'data-lf="4"') + "</g>"
      + '<g filter="url(#abLf2)">' + sk(D, "#F1E4FF", 20, 0.62, 'data-ld="6" data-bw="20" stroke-dasharray="' + (Ln * 0.15) + " " + (Ln * 0.85) + '"') + sk(D, "#D9A6FF", 24, 0.5, 'data-ld="7" data-bw="24" stroke-dasharray="' + (Ln * 0.11) + " " + (Ln * 0.89) + '"') + "</g>"
      /* paso del cruce por delante: oclusión violeta oscura y cuerpo completo, con máscara radial para que no haya cortes */
      + '<g data-lov="1" mask="url(#abLmo)">' + sk(g.DO, "#12002e", 52, 0.62) + '<g filter="url(#abLf2)">' + sk(g.DO, "#6a00f0", 32, 1, 'data-bw="32"') + sk(g.DO, "#9900FF", 23, 1, 'data-bw="23"') + "</g>"
      + '<g filter="url(#abLf4)">' + sk(g.DO, "#C45AFF", 14, 0.95) + "</g>" + '<g filter="url(#abLf3)">' + sk(g.DO, "#E8BFFF", 3, 0.9) + "</g></g></g>";
    var tips = "";
    ["R", "L"].forEach(function (k) { var d = k === "R" ? g.DR : g.DL; tips += '<g data-tp="' + k + '" opacity="0" filter="url(#abLf3)">' + sk(d, "#C45AFF", 9, 0.9, 'pathLength="1000" data-tw="1"') + sk(d, "#F1E4FF", 3, 0.95, 'pathLength="1000" data-tw="2"') + "</g>"; });
    var bolts = "", parts = "";
    for (i = 0; i < 7; i++) bolts += '<g data-lb="' + i + '" opacity="0">' + sk("M0 0", "#9900FF", 6.5, 0.5, 'data-lb1="1"') + sk("M0 0", "#F1E4FF", 1.7, 0.95, 'data-lb1="2"') + "</g>";
    for (i = 0; i < 14; i++) parts += '<g data-pp="' + i + '" opacity="0"><path data-pt="1" d="M0 -1L-1 0L0 1Z" fill="#B56BFF" opacity=".6"/><ellipse data-ph="1" rx="5" ry="2.6" fill="url(#abrCh)"/></g>';
    var sw = "", spd = "M0 0"; for (i = 1; i <= 30; i++) { var an = i * 0.33, rr = 1.5 + i * 0.36; spd += "L" + (Math.cos(an) * rr).toFixed(1) + " " + (Math.sin(an) * rr * 0.8).toFixed(1); }
    for (i = 0; i < 7; i++) sw += '<g data-sw="' + i + '" opacity="0"><path d="' + spd + '" fill="none" stroke="#E8BFFF" stroke-width="1.7" stroke-linecap="round"/><path d="' + spd + '" fill="none" stroke="#9900FF" stroke-width="5" opacity=".4" stroke-linecap="round"/></g>';
    var metal = '<g data-lm="1" opacity="0"><filter id="abLfd" x="-300" y="-200" width="600" height="400" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="16"/></filter><path filter="url(#abLfd)" d="' + D + '" fill="#03000a" fill-opacity=".92" stroke="#03000a" stroke-opacity=".92" stroke-width="96" stroke-linejoin="round"/><path data-lam="1" d="' + D + '" fill="#2a0070" fill-opacity=".32" stroke="none"/>' + '<g filter="url(#abLf4)" style="mix-blend-mode:screen">' + sk(D, "#B070FF", 66, 0.55, 'data-ld="10" stroke-dasharray="' + (Ln * 0.16) + " " + (Ln * 0.14) + " " + (Ln * 0.09) + " " + (Ln * 0.2) + '"') + "</g></g>";
    var light = '<g data-lz="1" opacity="0"><ellipse rx="265" ry="125" fill="url(#abrCh)" opacity=".5"/></g>';
    return '<g clip-path="url(#abrOut)"><g data-lnf="1" display="none" transform="translate(' + ABL.cx + " " + ABL.cy + ')">' + defs + light
      + metal + '<g data-lp="1" opacity="0">' + mk + tips + bolts + parts + sw + "</g>"
      + '<ellipse data-lc="1" rx="40" ry="40" fill="url(#abrCc)" opacity="0"/><g data-lx="1" opacity="0"><circle r="100" fill="url(#abrSw)"/></g></g></g>';
  }
  function abrMkL(sv, n) {
    var r = { kind: "linf", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, seed: 7700 + n, on_: false, g: abLGeo() }, q = function (a) { return [].slice.call(sv.querySelectorAll(a)); };
    r.root = sv.querySelector("[data-lnf]"); r.lp = sv.querySelector("[data-lp]"); r.lz = sv.querySelector("[data-lz]"); r.lmk = sv.querySelector("[data-lmk]");
    r.ld = q("[data-ld]").sort(function (a, b) { return +a.getAttribute("data-ld") - +b.getAttribute("data-ld"); }); r.lf = q("[data-lf]"); r.lw = sv.querySelector("[data-lw]");
    r.bw = q("[data-bw]").map(function (e) { return { e: e, w: +e.getAttribute("data-bw") }; }); r.ft = q("[data-lft]");
    r.mk = {}; q("[data-mk]").forEach(function (e) { var k = e.getAttribute("data-mk"); if (k.length === 2) r.mk[k] = e; });
    r.tp = {}; ["R", "L"].forEach(function (k) { var g = sv.querySelector('[data-tp="' + k + '"]'); r.tp[k] = { g: g, a: g.querySelector('[data-tw="1"]'), b: g.querySelector('[data-tw="2"]') }; });
    r.bolts = q("[data-lb]").map(function (g) { return { g: g, a: g.querySelector('[data-lb1="1"]'), c: g.querySelector('[data-lb1="2"]'), on: false }; });
    r.pp = q("[data-pp]").map(function (g) { return { g: g, t: g.querySelector("[data-pt]"), h: g.querySelector("[data-ph]"), on: false }; });
    r.lm = sv.querySelector("[data-lm]"); r.lam = sv.querySelector("[data-lam]"); r.tx = { a: sv.querySelector('[data-tx="a"]'), b1: sv.querySelector('[data-tx="b1"]'), b2: sv.querySelector('[data-tx="b2"]') }; if (!r.tx.a) r.tx = null; r.sw = q("[data-sw]").map(function (g) { return { g: g, on: false }; }); r.lc = sv.querySelector("[data-lc]"); r.lx = sv.querySelector("[data-lx]"); r.xr = sv.querySelector('[data-xe="r"]');
    r.reset = function () { r.rnd = abrRng(r.seed); r.bt = 0; r.pt = 0; r.done = false; r.hide(); };
    r.hide = function () { if (r.on_) { r.on_ = false; r.root.setAttribute("display", "none"); if (r.xr) r.xr.removeAttribute("transform"); r.done = false; if (!r.lmk.getAttribute("mask")) r.lmk.setAttribute("mask", "url(#abLmk)"); } };
    r.reset(); return r;
  }
  function abrUpdL(r, dt) {
    var ex = ABR.ph ? ABR.ex : -1, q = ABR.q, g = r.g, N = ABL.N, i, k, sm = abrSm, cl = function (v) { return Math.max(0, Math.min(1, v)); }, Ln = g.len;
    var cons = ABZ.cons || 0;
    if (ex < ABL.t0 || cons >= 1) { r.hide(); return; }
    if (!r.on_) { r.on_ = true; r.root.removeAttribute("display"); }
    /* 10.6.2 · el infinito pierde energía y volumen a medida que el cristal recupera sus piezas */
    r.root.setAttribute("opacity", (1 - Math.pow(cons, 1.1)).toFixed(3)); r.root.setAttribute("transform", "translate(" + ABL.cx + " " + ABL.cy + ") scale(" + (1 - 0.3 * cons).toFixed(3) + ")");
    function so(e, v) { var t = v <= 0.003 ? "0" : v.toFixed(3); if (e._o !== t) { e._o = t; e.setAttribute("opacity", t); } }
    var cs = sm((ex - ABL.t0) / 0.7), pb = Math.exp(-Math.pow((ex - ABL.pu - 0.25) / 0.45, 2));
    /* el núcleo residual se contrae y concentra energía antes de soltar las dos masas de plasma */
    if (r.xr) r.xr.setAttribute("transform", "translate(" + (-9 * cs).toFixed(2) + " 0) scale(" + (1 - 0.42 * cs + 0.1 * pb).toFixed(3) + ")");
    var cc = sm((ex - ABL.t0) / 0.6) * (1 - sm((ex - ABL.f0 - 0.5) / 0.8)) * (0.7 + 0.3 * Math.sin(q * 26)) + 0.95 * pb;
    so(r.lc, cc); if (r.lc) { var rr = (46 - 16 * sm((ex - ABL.t0) / 0.7) + 28 * pb).toFixed(1); r.lc.setAttribute("rx", rr); r.lc.setAttribute("ry", rr); }
    /* formación: las dos masas se estiran y se curvan desde el núcleo; un borde suave y turbulento las va revelando */
    var uR = cl((ex - ABL.f0) / ABL.fd), uL = cl((ex - ABL.f0 - 0.14) / ABL.fd), pR = uR * uR * (3 - 2 * uR), pL = uL * uL * (3 - 2 * uL), pm = Math.max(pR, pL), done = ex > ABL.f0 + ABL.fd + 0.3;
    var wf = 0.5 + 0.5 * sm(pm / 0.8);
    so(r.lp, sm((ex - ABL.f0 + 0.1) / 0.3));
    if (!done) {
      [["R", pR], ["L", pL]].forEach(function (z) {
        var key = z[0], p = z[1], j;
        for (j = 0; j < 3; j++) r.mk[key + j].setAttribute("stroke-dasharray", (cl(p * 1.07 - [0, 0.035, 0.07][j]) * 1000).toFixed(1) + " 3000");
        var tp = r.tp[key], a0 = Math.max(0, (p - 0.02) * 1000), da = "0 " + a0.toFixed(0) + " " + (90 + 40 * Math.sin(q * 11 + (key === "R" ? 0 : 2))).toFixed(0) + " 3000", tv = p > 0.01 ? 0.95 * (1 - sm((p - 0.88) / 0.12)) : 0;
        tp.a.setAttribute("stroke-dasharray", da); tp.b.setAttribute("stroke-dasharray", da); so(tp.g, tv);
      });
      r.bw.forEach(function (b) { b.e.setAttribute("stroke-width", (b.w * wf).toFixed(1)); });
    } else if (!r.done) {
      r.done = true; r.lmk.removeAttribute("mask"); ["R", "L"].forEach(function (key) { so(r.tp[key].g, 0); });
      r.bw.forEach(function (b) { b.e.setAttribute("stroke-width", b.w); });
    }
    /* reacción energética al encontrarse las corrientes en el cruce */
    /* 10.6.1 · activación de los lazos: el infinito intensifica su energía y el plasma interior acelera progresivamente */
    var zu2 = ABZ.t0 == null ? -1 : q - ABZ.t0, zk = zu2 < 0 ? 0 : sm(zu2 / 1.1) * (1 - 0.3 * sm((zu2 - 3.4) / 1.5));
    r.zx = zu2 < 0 ? 0 : (r.zx || 0) + Math.min(dt, 0.1) * zk * 1.3;
    var cx0 = ex - ABL.pu;
    if (cx0 > -0.05 && !r.fired) { r.fired = true; r.burst = 5; }
    if (ex < ABL.pu - 0.2) r.fired = false;
    var rg = cl(cx0 / 0.75); so(r.lx, cx0 > 0 && cx0 < 0.75 ? 0.5 * Math.pow(1 - rg, 1.5) : 0); if (r.lx) r.lx.setAttribute("transform", "scale(" + (0.25 + 1.1 * (1 - Math.pow(1 - rg, 2))).toFixed(3) + ")");
    var br = 1 + 0.45 * pb, slow = 0.88 + 0.12 * Math.sin(6.2832 * q / 4.3);
    so(r.lw, 0.2 * br * slow * (1 + 0.6 * zk)); so(r.lz, Math.min(1, (0.55 * sm((ex - ABL.f0) / 1.8) * slow + 0.45 * pb) * 0.8 * (1 + 0.45 * zk)));
    /* movimiento interno: cada capa corre por el recorrido a su propia velocidad y sentido; el ruido de cada capa evoluciona por separado */
    var sp = [9, -16, 22, -31, 44, -27, 36, -24, 12, -19, 7], op = [0.9, 0.95, 0.95, 0.95, 0.55, 0.8, 0.62, 0.5, 0.92, 0.85, 0.55], si;
    for (si = 0; si < 11; si++) { var e = r.ld[si]; e.setAttribute("stroke-dashoffset", (-(q + r.zx) * sp[si] + si * 61).toFixed(1)); so(e, op[si] * (0.78 + 0.22 * Math.sin(q * (0.7 + 0.23 * si) + si * 1.9)) * (si > 5 && si < 8 ? br : 1)); }
    r.ft.forEach(function (f, fi) { var id = f.getAttribute("data-lft"), v = [[0.018, 0.026, 0.11, 0.07], [0.034, 0.05, 0.16, 0.09], [0.03, 0.045, 0.13, 0.08], [0.07, 0.09, 0.21, 0.13], [0.028, 0.04, 0.1, 0.06], [0.02, 0.03, 0.09, 0.06], [0.026, 0.038, 0.12, 0.08], [0.024, 0.034, 0.1, 0.07]][["abLf1", "abLf2", "abLf4", "abLf3", "abLf4m", "abLf2m", "abLf5", "abLf5m"].indexOf(id)]; if (v) f.setAttribute("baseFrequency", (v[0] * (1 + 0.07 * Math.sin(q * v[2] + fi)) ).toFixed(4) + " " + (v[1] * (1 + 0.07 * Math.cos(q * v[3] + fi * 2))).toFixed(4)); });
    /* filamentos que se entrelazan siguiendo el recorrido */
    var fa = [8, 10, 5, 13, 3.5], fw = [1.1, 0.8, 1.6, 0.6, 2.1], fs = [0.31, 0.19, 0.43, 0.14, 0.6];
    for (k = 0; k < 5; k++) {
      var pts = [], d;
      for (i = 0; i <= N; i += 2) { var ii = i % N, o = fa[k] * (Math.sin(ii * fs[k] * 3 + q * fw[k] + k * 2) * 0.6 + Math.sin(ii * 0.9 + q * 1.7 * fw[k] + k) * 0.4) * (0.7 + 0.3 * Math.sin(q * 0.8 + k * 1.7)); pts.push([g.P[ii][0] + g.Nn[ii][0] * o, g.P[ii][1] + g.Nn[ii][1] * o]); }
      d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1); for (i = 1; i < pts.length - 1; i++) d += "Q" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1) + " " + ((pts[i][0] + pts[i + 1][0]) / 2).toFixed(1) + " " + ((pts[i][1] + pts[i + 1][1]) / 2).toFixed(1);
      r.lf[k].setAttribute("d", d + "L" + pts[pts.length - 1][0].toFixed(1) + " " + pts[pts.length - 1][1].toFixed(1)); so(r.lf[k], (0.55 + 0.45 * Math.sin(q * (0.9 + 0.35 * k) + k * 2.3)) * (done ? 1 : sm(pm / 0.5)));
    }
    if (r.tx) { var tq = q; r.tx.a.setAttribute("transform", "translate(" + (9 * Math.sin(tq * 0.19)).toFixed(1) + " " + (5 * Math.cos(tq * 0.15)).toFixed(1) + ")"); r.tx.b1.setAttribute("transform", "translate(" + (-16 * Math.sin(tq * 0.23 + 1)).toFixed(1) + " " + (7 * Math.cos(tq * 0.2)).toFixed(1) + ")"); r.tx.b2.setAttribute("transform", "translate(" + (14 * Math.cos(tq * 0.17)).toFixed(1) + " " + (-8 * Math.sin(tq * 0.21 + 2)).toFixed(1) + ")"); }
    if (r.lam) so(r.lam, 0.8 + 0.2 * Math.sin(q * 0.8));
    /* integración con el metal (sólo mientras dura Eternidad Liberada): oscurece y refleja violeta las hojas inferiores detrás de los lóbulos */
    so(r.lm, sm((ex - ABL.f0) / 2.2) * (0.9 + 0.1 * slow));
    /* pequeños remolinos energéticos */
    if (pm > 0.6) { r.st = (r.st || 0) + dt * 0.95; if (r.st >= 1) { r.st -= 1; var sa = r.sw.filter(function (x) { return !x.on; })[0]; if (sa) { var ix3 = Math.floor(r.rnd() * N), n3 = g.Nn[ix3], o3 = (r.rnd() - 0.5) * 14; sa.x = g.P[ix3][0] + n3[0] * o3; sa.y = g.P[ix3][1] + n3[1] * o3; sa.age = 0; sa.life = 1.3 + 1 * r.rnd(); sa.sz = 0.55 + 0.5 * r.rnd(); sa.sg = r.rnd() < 0.5 ? -1 : 1; sa.on = true; } } }
    r.sw.forEach(function (sa) { if (!sa.on) return; sa.age += dt; var u = sa.age / sa.life; if (u >= 1) { sa.on = false; so(sa.g, 0); return; } sa.g.setAttribute("transform", "translate(" + sa.x.toFixed(1) + " " + sa.y.toFixed(1) + ") rotate(" + (sa.sg * sa.age * 150).toFixed(0) + ") scale(" + (sa.sz * (0.5 + 0.6 * Math.min(1, u * 2))).toFixed(2) + ")"); so(sa.g, Math.sin(Math.PI * u) * 0.62); });
    /* descargas con ramificaciones que aparecen y desaparecen */
    function spawnBolt(ix2) {
      var bo = r.bolts.filter(function (x) { return !x.on; })[0]; if (!bo) return;
      var nn = g.Nn[ix2], sg = r.rnd() < 0.5 ? -1 : 1, L = 16 + 24 * r.rnd(), x0 = g.P[ix2][0], y0 = g.P[ix2][1], pts2 = [[x0, y0]], z, dd, nb = 1 + Math.floor(r.rnd() * 2);
      for (z = 1; z <= 6; z++) pts2.push([x0 + sg * nn[0] * L * z / 6 + (r.rnd() - 0.5) * 10, y0 + sg * nn[1] * L * z / 6 + (r.rnd() - 0.5) * 10]);
      dd = "M" + pts2.map(function (p) { return p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("L");
      for (z = 0; z < nb; z++) { var s0 = pts2[2 + Math.floor(r.rnd() * 3)], an = (r.rnd() - 0.5) * 2.2, bl = 8 + 12 * r.rnd(), ux = sg * nn[0], uy = sg * nn[1]; dd += "M" + s0[0].toFixed(1) + " " + s0[1].toFixed(1) + "L" + (s0[0] + (ux * Math.cos(an) - uy * Math.sin(an)) * bl * 0.5 + (r.rnd() - 0.5) * 4).toFixed(1) + " " + (s0[1] + (uy * Math.cos(an) + ux * Math.sin(an)) * bl * 0.5).toFixed(1) + "L" + (s0[0] + (ux * Math.cos(an) - uy * Math.sin(an)) * bl).toFixed(1) + " " + (s0[1] + (uy * Math.cos(an) + ux * Math.sin(an)) * bl).toFixed(1); }
      bo.a.setAttribute("d", dd); bo.c.setAttribute("d", dd); bo.on = true; bo.age = 0; bo.life = 0.12 + 0.2 * r.rnd();
    }
    if (pm > 0.4) { r.bt += dt * 1.8 * (done ? 1 : 0.6) * (1 + 2.2 * zk); if (r.bt >= 1) { r.bt -= 1; spawnBolt(Math.floor(r.rnd() * N)); } }
    if (r.burst > 0) { r.burst--; spawnBolt(Math.floor(N / 2 + (r.rnd() - 0.5) * 8)); }
    r.bolts.forEach(function (bo) { if (!bo.on) return; bo.age += dt; var u = bo.age / bo.life; if (u >= 1) { bo.on = false; so(bo.g, 0); return; } so(bo.g, (u < 0.2 ? u / 0.2 : 1 - (u - 0.2) / 0.8) * (0.6 + 0.4 * Math.sin(bo.age * 90))); });
    /* partículas luminosas que se desprenden y se desvanecen */
    if (pm > 0.5) { r.pt += dt * 1.6 * (1 + 1.5 * zk); if (r.pt >= 1) { r.pt -= 1; var pa = r.pp.filter(function (x) { return !x.on; })[0]; if (pa) { var ix = Math.floor(r.rnd() * N), nn2 = g.Nn[ix], sg2 = r.rnd() < 0.5 ? -1 : 1, spd = 6 + 16 * r.rnd(); pa.x = g.P[ix][0] + nn2[0] * sg2 * 10; pa.y = g.P[ix][1] + nn2[1] * sg2 * 10; pa.vx = nn2[0] * sg2 * spd + (r.rnd() - 0.5) * 6; pa.vy = nn2[1] * sg2 * spd - 3 - 5 * r.rnd(); pa.age = 0; pa.life = 1.3 + 1.2 * r.rnd(); pa.sz = 0.7 + 0.9 * r.rnd(); pa.on = true; } } }
    r.pp.forEach(function (pa) { if (!pa.on) return; pa.age += dt; var u = pa.age / pa.life; if (u >= 1) { pa.on = false; so(pa.g, 0); return; } pa.x += pa.vx * dt; pa.y += pa.vy * dt; pa.vx *= 0.985; pa.vy *= 0.985; var an = Math.atan2(pa.vy, pa.vx) * 57.2958; pa.g.setAttribute("transform", "translate(" + pa.x.toFixed(1) + " " + pa.y.toFixed(1) + ") rotate(" + an.toFixed(0) + ") scale(" + pa.sz.toFixed(2) + ")"); pa.t.setAttribute("transform", "translate(-2 0) scale(" + (6 + 6 * (1 - u)).toFixed(1) + " 1.2)"); so(pa.g, Math.min(1, pa.age / 0.15) * Math.pow(1 - u, 1.3) * (0.75 + 0.25 * Math.sin(pa.age * 17))); });
  }

  /* ---------- fase 10.6.1.1 · lazos de energía orgánicos y captura envolvente ----------
     Activación manual (abRuptura.lazos()). Dos corrientes principales (una por lado) nacen dentro del plasma del infinito inferior, rodean el perímetro exterior del
     marco y se ramifican progresivamente hasta la posición REAL de cada fragmento. Cada lazo es una cinta de plasma de grosor decreciente (origen → punta) hecha de capas
     violeta profundo, magenta y lavanda, con filamentos internos entrelazados y un filtro de turbulencia (bordes orgánicos y transparencias irregulares). La captura va de
     más cercano a más lejano (5–6 s en total); la energía envuelve parcialmente el contorno del fragmento, ilumina sus facetas y suelta chispas. Una vez capturado el lazo
     baja de intensidad y pequeñas pulsaciones viajan del fragmento hacia el infinito. */
  var ABZC = { rg: 458, lane: 2.6, M: 64, H: 9, rt: 6.0 };
  function abrZPolar(x, y) { return [Math.hypot(x - 618, y - 604), (Math.atan2(x - 618, -(y - 604)) * 57.29578 + 360) % 360]; }
  function abrZBand(y) { return abrSm((y - 570) / 40) * (1 - abrSm((y - 910) / 40)); }
  function abrZPlan(r) {
    var rn = abrRng(9907), pl = [], g = abLGeo(), n = r.fr.length, f = [], six = {};
    r.fr.forEach(function (fr) {
      var st = fr.st ? [fr.st.x, fr.st.y] : [fr.P[18], fr.P[19]], pp = abrZPolar(st[0], st[1]), th = pp[1], sd = th < 180 ? 1 : -1, D = sd > 0 ? 180 - th : th - 180;
      pl.push({ k: fr.k, sd: sd, D: D, len: D * Math.PI / 180 * ABZC.rg + 90 + Math.abs(pp[0] - ABZC.rg) * 0.8, v: 380 + 90 * rn(), d: 0.15 + 0.6 * rn(), sbr: 0.3 + 0.35 * rn(), ph: rn() * 6.283, ph2: rn() * 6.283, spd: rn() < 0.5 ? -1 : 1 });
    });
    pl.slice().sort(function (a, b) { return a.len - b.len; }).forEach(function (z, i) {
      z.rank = i; z.tc = 1.9 + i * (3.1 / Math.max(1, n - 1)) + (rn() - 0.5) * 0.16; z.T = Math.max(0.9, Math.min(3.6, z.len / z.v)); z.out = Math.max(0.45, z.tc - z.T); z.T = z.tc - z.out;
    });
    /* 10.6.2 · retracción: por grupos de 2-3 (los más cercanos al infinito primero), con desfases naturales */
    var gs = [2, 3, 2, 3, 2, 3], gi = 0, gk = 0, tsm = 0;
    pl.slice().sort(function (a, b) { return a.rank - b.rank; }).forEach(function (z) { if (gk >= gs[gi]) { gi++; gk = 0; } z.grp = gi; z.rs = ABZC.rt + 0.62 * gi + gk * 0.07 + (rn() - 0.5) * 0.14; z.Td = 1.45 + 1.15 * Math.pow(z.rank / Math.max(1, n - 1), 0.9); z.ts = z.rs + z.Td; tsm = Math.max(tsm, z.ts); gk++; });
    [1, -1].forEach(function (sd) { var a0 = (180 - sd * 12) * Math.PI / 180, px = 618 + ABZC.rg * Math.sin(a0), py = 604 - ABZC.rg * Math.cos(a0), bi = 0, bd = 1e9; g.P.forEach(function (p, i) { var dd = Math.hypot(618 + p[0] - px, 1008 + p[1] - py); if (dd < bd) { bd = dd; bi = i; } }); six[sd] = bi; });
    [1, -1].forEach(function (sd) { pl.filter(function (z) { return z.sd === sd; }).sort(function (a, b) { return a.D - b.D; }).forEach(function (z, i) { z.off = ((i % 4) - 1.5) * ABZC.lane; }); });
    pl.forEach(function (z) { z.six = six[z.sd]; f[z.k] = z; });
    var tmn = 1e9; f.forEach(function (z) { if (z) tmn = Math.min(tmn, z.ts); });
    r.zp = { t0: ABZ.t0, f: f, tsm: tsm, tmn: tmn };
    ABZ.sch = { s0: tsm + 0.5, s1: tsm + 1.0, s2: tsm + 3.6, s3: tsm + 4.1, s4: tsm + 5.9, end: tsm + 7.4 };
  }
  /* 10.6.2 · geometría común del lazo (la usan el dibujo del lazo y el arrastre del fragmento) */
  function abrZPath(f, zf, E, q) {
    var P = abLGeo().P, M = ABZC.M, H = ABZC.H, sm = abrSm, i, k;
    var sd = zf.sd, pe = abrZPolar(E[0], E[1]), D = sd > 0 ? 180 - pe[1] : pe[1] - 180, ds, rt0 = ABZC.rg + zf.off, X_ = [], Y_ = [], c0, c1, c2, c3, u;
    D = Math.max(D, 18); ds = Math.min(12, 0.5 * D); var sb = zf.sbr;
    var S = [618 + P[zf.six][0], 1008 + P[zf.six][1]], ou = [S[0] - 618, S[1] - 604], ol = Math.hypot(ou[0], ou[1]) || 1; ou = [ou[0] / ol, ou[1] / ol];
    function pol(sig) {
      var an = (180 - sd * (ds + (D - ds) * sig)) * Math.PI / 180, sn = Math.sin(an), cs_ = Math.cos(an), bnd = Math.min(516 / Math.max(0.01, Math.abs(sn)), 516 / Math.max(0.01, Math.abs(cs_))) - 12, rtt = Math.min(rt0 + 3 * Math.sin(sig * 4.2 + zf.ph), bnd), rr_ = sig > sb ? rtt + (pe[0] - rtt) * sm((sig - sb) / (1 - sb)) : rtt;
      return [618 + rr_ * sn, 604 - rr_ * cs_, an];
    }
    var p3 = pol(0), hl = 0.38 * Math.hypot(S[0] - p3[0], S[1] - p3[1]) + 6, tg = [-sd * Math.cos(p3[2]), -sd * Math.sin(p3[2])], p1 = [S[0] + ou[0] * hl, S[1] + ou[1] * hl], p2 = [p3[0] - tg[0] * hl, p3[1] - tg[1] * hl];
    for (i = 0; i < H; i++) { u = i / H; c0 = (1 - u) * (1 - u) * (1 - u); c1 = 3 * u * (1 - u) * (1 - u); c2 = 3 * u * u * (1 - u); c3 = u * u * u; X_.push(c0 * S[0] + c1 * p1[0] + c2 * p2[0] + c3 * p3[0]); Y_.push(c0 * S[1] + c1 * p1[1] + c2 * p2[1] + c3 * p3[1]); }
    var NS = M - H; for (i = 0; i < NS; i++) { var pp = pol(i / (NS - 1)); X_.push(pp[0]); Y_.push(pp[1]); }
    X_[M - 1] = E[0]; Y_[M - 1] = E[1];
    /* sinuosidad: ondulación común de la corriente (todos los lazos de un lado respiran juntos) + ondulación propia que crece al ramificarse */
    var up = sm((620 - E[1]) / 300), lw = 1 - up, ampF = 1 - 0.5 * lw, ffq = 1 - 0.45 * lw, NX = [], NY = [], Ls = [0], phC = sd > 0 ? 0.7 : 2.9, ox = [], oy = [], fb;
    for (i = 0; i < M; i++) { var a_ = Math.max(0, i - 1), b_ = Math.min(M - 1, i + 1), tx = X_[b_] - X_[a_], ty = Y_[b_] - Y_[a_], tl = Math.hypot(tx, ty) || 1; NX.push(-ty / tl); NY.push(tx / tl); }
    var kr = zf.rs == null ? 0 : sm((q - ABZ.t0 - zf.rs + 0.5) / 0.5), xlr = 1084 - kr * Math.max(0, 1084 - (1090 - f.M.rad));
    for (i = 0; i < M; i++) {
      var fi = i / (M - 1), env = Math.pow(Math.sin(Math.PI * fi), 0.7), sa = i * 26, bw_ = sm((fi - sb * 0.8) / 0.3),
        of = ampF * (6 * env * (Math.sin(sa * 0.022 * ffq + q * 1.5 * sd * ffq + phC) + (0.4 - 0.25 * lw) * Math.sin(sa * 0.047 * ffq - q * 2.1 * ffq + 2 * phC)) + 8 * env * bw_ * Math.sin(sa * 0.03 * ffq + q * 2.1 * ffq * zf.spd + zf.ph));
      var ex_ = X_[i] + NX[i] * of, ey_ = Y_[i] + NY[i] * of; if (i < M - 1) { var rr2 = f.M.rad * kr, xl = xlr + (1 - Math.max(abrZBand(ey_), abrZBand(ey_ + rr2), abrZBand(ey_ - rr2))) * 500; if (ex_ > xl) ex_ = xl; } ox.push(ex_); oy.push(ey_);
    }
    X_ = ox; Y_ = oy; NX = []; NY = [];
    for (i = 0; i < M; i++) { var a2 = Math.max(0, i - 1), b2 = Math.min(M - 1, i + 1), tx2 = X_[b2] - X_[a2], ty2 = Y_[b2] - Y_[a2], tl2 = Math.hypot(tx2, ty2) || 1; NX.push(-ty2 / tl2); NY.push(tx2 / tl2); if (i) Ls.push(Ls[i - 1] + Math.hypot(X_[i] - X_[i - 1], Y_[i] - Y_[i - 1])); }
      return { X: X_, Y: Y_, NX: NX, NY: NY, Ls: Ls, Lt: Ls[M - 1], up: up, ffq: ffq, sd: sd, S: S, E: E, q: q };
  }

  function abrBez(b, u) { var v = 1 - u, a = v * v * v, c = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * b[0][0] + c * b[1][0] + d * b[2][0] + e * b[3][0], a * b[0][1] + c * b[1][1] + d * b[2][1] + e * b[3][1]]; }
  function abLzEl() {
    var fd = typeof window !== "undefined" ? window.abGranFragData : null; if (!fd) return "";
    var n = fd.fragmentos.length, i, k, s = '<g clip-path="url(#abrOut)"><g data-zroot="1" display="none"><defs><filter id="abZb" filterUnits="userSpaceOnUse" x="80" y="60" width="1080" height="1090"><feGaussianBlur stdDeviation="7"/></filter>'
      + '<filter id="abZd" filterUnits="userSpaceOnUse" x="80" y="60" width="1080" height="1090" color-interpolation-filters="sRGB"><feTurbulence data-ztu="1" type="fractalNoise" baseFrequency="0.02 0.03" numOctaves="3" seed="11" result="n"/><feDisplacementMap data-zdm="1" in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.2 0 0 0 -0.15" result="na"/><feComposite in="d" in2="na" operator="in" result="m"/><feGaussianBlur in="m" stdDeviation="0.55"/></filter></defs><g filter="url(#abZb)">';
    for (i = 0; i < n; i++) s += '<path data-zgl="' + i + '" fill="#6A1FD0" opacity="0"/>';
    s += '<ellipse data-zo="0" rx="58" ry="44" fill="url(#abrCh)" opacity="0"/><ellipse data-zo="1" rx="58" ry="44" fill="url(#abrCh)" opacity="0"/></g><g filter="url(#abZd)">';
    for (i = 0; i < n; i++) {
      for (k = 0; k < 4; k++) s += '<path data-zi="' + i + '" data-zbw="' + k + '" fill="#7A2BE8" opacity="0"/>';
      for (k = 0; k < 2; k++) s += '<path data-zi="' + i + '" data-zbm="' + k + '" fill="#D23FD0" opacity="0"/>';
      s += '<path data-zi="' + i + '" data-ztr="1" fill="#B56BFF" opacity="0"/>';
      s += '<path data-zi="' + i + '" data-zbl="1" fill="#D9C4FF" opacity="0"/><path data-zi="' + i + '" data-zfa="0" fill="none" stroke="#F0B8FF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" opacity="0"/><path data-zi="' + i + '" data-zfa="1" fill="none" stroke="#C9A6FF" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>';
    }
    for (i = 0; i < 10; i++) s += '<g data-zs="' + i + '"><path data-zsa="1" fill="#8A33FF" opacity="0"/><path data-zsb="1" fill="#F2E4FF" opacity="0"/></g>';
    s += "</g>";
    for (i = 0; i < n; i++) {
      s += '<g data-zl="' + i + '" display="none"><path data-zi="' + i + '" data-zpu="1" fill="#F6EEFF" opacity="0"/>'
        
        + '<g data-zi="' + i + '" data-zt="1" opacity="0"><ellipse rx="17" ry="17" fill="url(#abrCh)" opacity=".85"/><circle r="2.6" fill="#FFFFFF" opacity=".9"/></g></g>';
    }
    s += '<g data-zpt="1">';
    for (i = 0; i < 100; i++) s += '<circle data-zq="' + i + '" r="2" fill="#E4CCFF" opacity="0"/>';
    return s + "</g></g></g>";
  }
  function abrMkZ(sv, n) {
    var r = { kind: "lzo", el: sv, K: 0, T: 0, ctl: {}, vis: true, on: 2, id: n, seed: 8800 + n, on_: false, L: [], pq: [], g: abLGeo() }, q = function (a, e) { return [].slice.call((e || sv).querySelectorAll(a)); };
    r.root = sv.querySelector("[data-zroot]"); r.zo = q("[data-zo]"); r.tu = sv.querySelector("[data-ztu]"); r.dm = sv.querySelector("[data-zdm]");
    var gl = q("[data-zgl]");
    q("[data-zl]").forEach(function (g, i) {
      var w = function (a) { return q("[" + a + '][data-zi="' + i + '"]'); };
      r.L.push({ g: g, gl: gl[i], bw: w("data-zbw"), bm: w("data-zbm"), bl: w("data-zbl")[0], tr: w("data-ztr")[0], fa: w("data-zfa"), pu: w("data-zpu")[0], t: w("data-zt")[0], on: false, acc: 0, burst: false });
    });
    q("[data-zq]").forEach(function (c) { r.pq.push({ c: c, on: false }); });
    r.ST = q("[data-zs]").map(function (g) { return { g: g, a: g.querySelector("[data-zsa]"), b: g.querySelector("[data-zsb]"), on: false }; });
    r.reset = function () { r.rnd = abrRng(r.seed); r.hide(); };
    r.hide = function () { if (r.on_) { r.on_ = false; r.root.setAttribute("display", "none"); r.L.forEach(function (L) { L.on = false; L.burst = false; L.g.setAttribute("display", "none"); [L.gl, L.bl, L.tr].concat(L.bw, L.bm, L.fa).forEach(function (e) { e.setAttribute("opacity", "0"); e._o = "0"; }); }); r.ST.forEach(function (z) { z.on = false; z.a.setAttribute("opacity", "0"); z.b.setAttribute("opacity", "0"); z.a._o = z.b._o = "0"; }); r.pq.forEach(function (p) { p.on = false; p.c.setAttribute("opacity", "0"); }); r.zo.forEach(function (e) { e.setAttribute("opacity", "0"); e._o = "0"; }); } };
    r.reset();
    return r;
  }
  function abrUpdZ(r, dt) {
    var q = ABR.q, zu = ABZ.t0 == null ? -1 : q - ABZ.t0, X = r.el._abx, sm = abrSm, M = ABZC.M, H = ABZC.H, i, j, k;
    if (zu < 0 || !X || !X.zp || ABR.ex < 0) { r.hide(); return; }
    if (!r.on_) { r.on_ = true; r.root.removeAttribute("display"); }
    var P = r.g.P, rnd = r.rnd;
    /* turbulencia viva del material: la frecuencia y la deformación oscilan lentamente */
    r.tu.setAttribute("baseFrequency", (0.02 + 0.003 * Math.sin(q * 0.6)).toFixed(4) + " " + (0.03 + 0.004 * Math.cos(q * 0.5)).toFixed(4)); r.dm.setAttribute("scale", (9 + 2.5 * Math.sin(q * 1.1)).toFixed(1));
    function so(e, v) { var t = v <= 0.003 ? "0" : v.toFixed(3); if (e._o !== t) { e._o = t; e.setAttribute("opacity", t); } }
    function spawn(x, y, vx, vy, life, sz) { var p = null, k2; for (k2 = 0; k2 < r.pq.length; k2++) if (!r.pq[k2].on) { p = r.pq[k2]; break; } if (!p) return; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.age = 0; p.life = life; p.sz = sz; p.on = true; }
    function sp_(pts, mv) { var n_ = pts.length, d_ = (mv ? "M" : "L") + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1), k2; for (k2 = 1; k2 < n_ - 1; k2++) d_ += "Q" + pts[k2][0].toFixed(1) + " " + pts[k2][1].toFixed(1) + " " + ((pts[k2][0] + pts[k2 + 1][0]) / 2).toFixed(1) + " " + ((pts[k2][1] + pts[k2 + 1][1]) / 2).toFixed(1); return d_ + "L" + pts[n_ - 1][0].toFixed(1) + " " + pts[n_ - 1][1].toFixed(1); }
    [1, -1].forEach(function (sd2, ii) { var zz = null; X.zp.f.forEach(function (z) { if (z && z.sd === sd2) zz = z; }); var el = r.zo[ii]; if (!zz || !el) return; el.setAttribute("transform", "translate(" + (618 + P[zz.six][0]).toFixed(1) + " " + (1008 + P[zz.six][1]).toFixed(1) + ") rotate(" + (sd2 > 0 ? -25 : 25) + ")"); so(el, 0.7 * sm(zu / 0.9) * (1 - 0.35 * sm((zu - 4) / 2)) * (0.85 + 0.15 * Math.sin(q * 2.6 + ii)) * (1 - (ABZ.cons || 0))); });
    X.fr.forEach(function (f, j) {
      var L = r.L[j], zf = X.zp.f[f.k]; if (!L || !zf || !f.st) return;
      var rt_ = zf.ret, retm = rt_ ? rt_.m : 0;
      /* 10.6.2 · estela energética tras el fragmento que se desplaza (historial de posiciones) */
      var hs = f.hist || [];
      if (hs.length > 2) {
        var lp0 = [], rp0 = [], nh = hs.length, hv = Math.min(1, (f.vel || 0) / 260), i3;
        for (i3 = 0; i3 < nh; i3++) { var ia3 = Math.max(0, i3 - 1), ib3 = Math.min(nh - 1, i3 + 1), tx3 = hs[ib3][0] - hs[ia3][0], ty3 = hs[ib3][1] - hs[ia3][1], tl3 = Math.hypot(tx3, ty3) || 1, w3 = 10 * Math.pow(1 - i3 / (nh - 1), 1.2) * (0.65 + 0.35 * Math.sin(q * 14 + i3)); lp0.push([hs[i3][0] - ty3 / tl3 * w3, hs[i3][1] + tx3 / tl3 * w3]); rp0.push([hs[i3][0] + ty3 / tl3 * w3, hs[i3][1] - tx3 / tl3 * w3]); }
        rp0.reverse(); L.tr.setAttribute("d", sp_(lp0, true) + sp_(rp0, false) + "Z"); so(L.tr, 0.62 * hv);
        L.wa = (L.wa || 0) + dt * 20 * hv; while (L.wa >= 1) { L.wa -= 1; var ag3 = rnd() * 6.283; spawn(hs[0][0] + (rnd() - 0.5) * 14, hs[0][1] + (rnd() - 0.5) * 14, Math.cos(ag3) * 10, Math.sin(ag3) * 10, 0.4 + 0.5 * rnd(), 0.7 + 0.8 * rnd()); }
      } else so(L.tr, 0);
      if (retm === 3) { if (L.on) { L.on = false; L.g.setAttribute("display", "none"); [L.gl, L.bl].concat(L.bw, L.bm, L.fa).forEach(function (e) { so(e, 0); }); } return; }
      var x0 = (zu - zf.out) / zf.T; if (x0 <= 0) { if (L.on) { L.on = false; L.g.setAttribute("display", "none"); [L.gl, L.bl].concat(L.bw, L.bm, L.fa).forEach(function (e) { so(e, 0); }); } return; }
      var pr = x0 >= 1 ? 1 : 1 - Math.pow(1 - x0, 1.7); if (retm === 1) pr = rt_.Ld / Math.max(1, zf.gp && zf.gp.Lt || 1);
      if (!L.on) { L.on = true; L.g.removeAttribute("display"); L.acc = 0; }
      /* ---- trazado: origen común por lado (dentro del plasma) → corriente principal por el perímetro exterior → ramificación hacia el fragmento ---- */
      var st = f.st, sd = zf.sd, E = zf.E0 || [st.x, st.y], G_ = zf.gp && zf.gp.q === q ? zf.gp : abrZPath(f, zf, E, q); zf.gp = G_;
      var X_ = G_.X, Y_ = G_.Y, NX = G_.NX, NY = G_.NY, Ls = G_.Ls, up = G_.up, ffq = G_.ffq;
      var Lt = G_.Lt, att = pr >= 1 || retm > 0, Ld = pr * Lt, mm = 1; while (mm < M - 1 && Ls[mm] < Ld) mm++;
      var dx_ = [], dy_ = [], dn1 = [], dn2 = [], ds_ = [];
      for (i = 0; i < mm; i++) { dx_.push(X_[i]); dy_.push(Y_[i]); dn1.push(NX[i]); dn2.push(NY[i]); ds_.push(Ls[i]); }
      var fr_ = (Ld - Ls[mm - 1]) / Math.max(1e-3, Ls[mm] - Ls[mm - 1]); fr_ = Math.max(0, Math.min(1, fr_));
      dx_.push(X_[mm - 1] + (X_[mm] - X_[mm - 1]) * fr_); dy_.push(Y_[mm - 1] + (Y_[mm] - Y_[mm - 1]) * fr_); dn1.push(NX[mm - 1] + (NX[mm] - NX[mm - 1]) * fr_); dn2.push(NY[mm - 1] + (NY[mm] - NY[mm - 1]) * fr_); ds_.push(Ld);
      if (retm === 2) {
        dx_ = []; dy_ = []; dn1 = []; dn2 = []; ds_ = []; var bzp = [], nb2 = 10, jb;
        for (jb = 0; jb <= nb2; jb++) bzp.push(abrBez(rt_.bz, Math.max(0.001, rt_.u) * jb / nb2));
        for (jb = 0; jb <= nb2; jb++) { var ja = Math.max(0, jb - 1), jc = Math.min(nb2, jb + 1), tx4 = bzp[jc][0] - bzp[ja][0], ty4 = bzp[jc][1] - bzp[ja][1], tl4 = Math.hypot(tx4, ty4) || 1; dx_.push(bzp[jb][0]); dy_.push(bzp[jb][1]); dn1.push(-ty4 / tl4); dn2.push(tx4 / tl4); ds_.push(jb ? ds_[jb - 1] + Math.hypot(bzp[jb][0] - bzp[jb - 1][0], bzp[jb][1] - bzp[jb - 1][1]) : 0); }
        Lt = Math.max(1, ds_[nb2]); pr = 1;
      }
      for (i = 0; i < mm; i++) if (abrZBand(dy_[i]) > 0.99) r.zdbg = Math.max(r.zdbg || 0, dx_[i] + 9);
      /* intensidad: al terminar la captura el lazo baja para dar protagonismo al siguiente; las pulsaciones conservan su brillo */
      var nd = dx_.length, ca = zu - zf.tc, conn = att ? sm(ca / 0.5) : 0, dim = retm ? 0.5 + 0.5 * sm((zu - zf.rs) / 0.4) : 1 - 0.5 * sm((ca - 0.5) / 1.4), wr = retm === 2 ? Math.pow(Math.max(0, 1 - rt_.u), 0.8) : 1, hwB = [], hwG = [], breath = 1 + 0.1 * Math.sin(q * 3.1 + zf.ph) * conn;
      for (i = 0; i < nd; i++) {
        var s_ = ds_[i], frs = s_ / Lt, wv = 0.74 + 0.26 * Math.sin(s_ * 0.021 - q * 2.1 + zf.ph) + 0.12 * Math.sin(s_ * 0.055 + q * 1.4 + 2 * zf.ph), hr = sm(s_ / 90), tr = att ? 1 - 0.55 * sm((s_ - Lt * 0.8) / (Lt * 0.2)) : Math.pow(Math.max(0, Math.min(1, (Ld - s_) / 110)), 0.75);
        hwB.push((1 + 0.35 * up) * 10.5 * (1 - 0.68 * (1 - 0.5 * up) * frs) * wv * hr * tr * breath * wr + 1.6 * wr); hwG.push((1 + 0.3 * up) * 22 * (1 - 0.6 * (1 - 0.5 * up) * frs) * (0.8 + 0.3 * wv) * hr * (0.3 + 0.7 * tr) * wr);
      }
      function rib(a, b, hw, kk) { var lp = [], rp = [], k2; for (k2 = a; k2 <= b; k2++) { lp.push([dx_[k2] + dn1[k2] * hw[k2] * kk, dy_[k2] + dn2[k2] * hw[k2] * kk]); rp.push([dx_[k2] - dn1[k2] * hw[k2] * kk, dy_[k2] - dn2[k2] * hw[k2] * kk]); } if (lp.length < 2) return "M0 0"; rp.reverse(); return sp_(lp, true) + sp_(rp, false) + "Z"; }
      if (nd >= 2) {
        L.gl.setAttribute("d", rib(0, nd - 1, hwG, 1)); so(L.gl, (0.24 + 0.1 * up) * dim * (0.8 + 0.2 * Math.sin(q * 2 + zf.ph)));
        var wo = [0.32, 0.5, 0.68, 0.84], ch = [0, Math.floor((nd - 1) * 0.3), Math.floor((nd - 1) * 0.58), Math.floor((nd - 1) * 0.82), nd - 1];
        for (k = 0; k < 4; k++) { var a_i = ch[k], b_i = ch[k + 1]; if (b_i <= a_i) { so(L.bw[k], 0); continue; } L.bw[k].setAttribute("d", rib(a_i, b_i, hwB, 1)); so(L.bw[k], (wo[k] + up * (0.86 - wo[k]) * 0.55) * dim * (0.9 + 0.1 * Math.sin(q * 2.4 + zf.ph + k))); }
        var mh = Math.floor((nd - 1) * 0.45);
        if (mh > 0) { L.bm[0].setAttribute("d", rib(0, mh, hwB, 0.62)); so(L.bm[0], 0.36 * dim); } else so(L.bm[0], 0);
        if (nd - 1 > mh) { L.bm[1].setAttribute("d", rib(mh, nd - 1, hwB, 0.62)); so(L.bm[1], (0.68 + 0.2 * up) * dim * (0.85 + 0.15 * Math.sin(q * 2.9 + zf.ph))); } else so(L.bm[1], 0);
        L.bl.setAttribute("d", rib(0, nd - 1, hwB, 0.3)); so(L.bl, (0.7 + 0.15 * up) * dim);
        /* filamentos internos entrelazados (hélice dentro de la cinta) */
        for (k = 0; k < 2; k++) {
          var fp = [], ne = Math.max(2, nd - 2);
          for (i = 0; i < ne; i += 1) { var o2 = hwB[i] * 0.7 * Math.sin(ds_[i] * 0.034 * ffq + q * 2.4 * ffq * (k ? -1 : 1) + zf.ph2 + k * 3.14); fp.push([dx_[i] + dn1[i] * o2, dy_[i] + dn2[i] * o2]); }
          L.fa[k].setAttribute("d", fp.length > 1 ? sp_(fp, true) : "M0 0"); so(L.fa[k], (0.55 + 0.25 * Math.sin(q * 3 + k * 2 + zf.ph) + 0.2 * up) * dim);
        }
        /* pulsación luminosa que viaja del fragmento hacia el infinito */
        if (conn > 0.01) {
          var cyc = ((q * 0.5 + zf.ph) % 1 + 1) % 1, pc = (1 - cyc) * Lt, pa = Math.max(0, pc - 55), pb = Math.min(Lt, pc + 55), ia = 0, ib = nd - 1; while (ia < nd - 2 && ds_[ia + 1] < pa) ia++; while (ib > 1 && ds_[ib - 1] > pb) ib--;
          if (ib > ia) { var hp = []; for (i = 0; i < nd; i++) hp.push(hwB[i] * 1.2 * Math.max(0, 1 - Math.abs(ds_[i] - pc) / 55)); L.pu.setAttribute("d", rib(ia, ib, hp, 1)); so(L.pu, conn * 0.9 * Math.sin(Math.PI * cyc)); } else so(L.pu, 0);
        } else so(L.pu, 0);
      }
      /* punta luminosa */
      var tipx = dx_[nd - 1], tipy = dy_[nd - 1], tv = retm ? 0.4 * wr : pr < 1 ? 1 : 0.5 * (1 - 0.45 * sm((ca - 0.6) / 1.2));
      L.t.setAttribute("transform", "translate(" + tipx.toFixed(1) + " " + tipy.toFixed(1) + ") scale(" + (0.75 + 0.25 * Math.sin(q * 20 + zf.ph)).toFixed(2) + ")"); so(L.t, tv);
      /* captura: sólo se calcula el contorno para posicionar las chispas (no se dibuja ninguna forma alrededor del fragmento) */
      var fq = f.fq, rad = f.M.rad, outl = [];
      if (ca > 0 && ca < 1.2 && fq && fq.pts) { var mt = st.m, pp0 = f.P; fq.pts.forEach(function (z) { var ddx = z[0] - pp0[0], ddy = z[1] - pp0[1]; outl.push([st.x + (mt[0] * ddx + mt[2] * ddy) * 1.05, st.y + (mt[1] * ddx + mt[3] * ddy) * 1.05]); }); }
      /* chispas violetas: ráfaga al contacto y goteo sobre el contorno; partículas ligeras en la punta y a lo largo de la cinta */
      if (ca > 0 && !L.burst && outl.length) { L.burst = true; for (i = 0; i < 14; i++) { var zz = outl[Math.floor(rnd() * outl.length)], an3 = Math.atan2(zz[1] - E[1], zz[0] - E[0]) + (rnd() - 0.5) * 0.8, sp3 = 18 + 34 * rnd(); spawn(zz[0], zz[1], Math.cos(an3) * sp3, Math.sin(an3) * sp3, 0.5 + 0.7 * rnd(), 0.9 + 1.2 * rnd()); } }
      if (ca <= 0) L.burst = false;
      var rate = (pr < 1 && !retm ? 34 : 0) + (retm ? 16 * wr : 0) + (conn > 0 ? 3 * conn : 2 * Math.min(1, pr * 2)) + (outl.length && ca < 1.1 ? 26 * (1 - ca / 1.1) : 0); L.acc += dt * rate;
      while (L.acc >= 1) {
        L.acc -= 1; var rs = rnd(), px_, py_;
        if ((pr < 1 || retm) && rs < 0.65) { px_ = tipx; py_ = tipy; } else if (outl.length && ca < 1.1 && rs < 0.85) { var oz = outl[Math.floor(rnd() * outl.length)]; px_ = oz[0]; py_ = oz[1]; } else { var ia2 = Math.floor(rnd() * Math.max(1, nd - 1)); px_ = dx_[ia2]; py_ = dy_[ia2]; }
        var an2 = rnd() * 6.283, spd2 = 5 + 16 * rnd(); spawn(px_ + (rnd() - 0.5) * 4, py_ + (rnd() - 0.5) * 4, Math.cos(an2) * spd2, Math.sin(an2) * spd2 - 3, 0.6 + 0.9 * rnd(), 0.7 + 1.0 * rnd());
      }
    });
    /* 10.6.2 · corrientes de plasma del infinito hacia el cristal */
    var cons = ABZ.cons || 0, Pl = r.g.P;
    function stSpawn(tx, ty) {
      var z = null, k2; for (k2 = 0; k2 < r.ST.length; k2++) if (!r.ST[k2].on) { z = r.ST[k2]; break; } if (!z) return;
      var ii = Math.floor(rnd() * Pl.length), p0 = [618 + Pl[ii][0] * (1 - 0.3 * cons), 1008 + Pl[ii][1] * (1 - 0.3 * cons)], p3 = [tx + (rnd() - 0.5) * 24, ty + (rnd() - 0.5) * 24], dx = p3[0] - p0[0], dy = p3[1] - p0[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, sg = rnd() < 0.5 ? -1 : 1, c1 = 50 + 50 * rnd(), c2 = 25 * rnd();
      z.bz = [p0, [p0[0] + dx * 0.3 + nx * sg * c1, p0[1] + dy * 0.3 + ny * sg * c1], [p0[0] + dx * 0.75 - nx * sg * c2, p0[1] + dy * 0.75 - ny * sg * c2], p3]; z.age = 0; z.life = 0.8 + 0.35 * rnd(); z.w = 5 + 3 * rnd(); z.ph = rnd() * 6.28; z.on = true;
    }
    X.zp.f.forEach(function (z) { if (z && z.snd && !z.stm) { z.stm = true; stSpawn(z.home[0], z.home[1]); stSpawn(z.home[0], z.home[1]); } });
    if (zu > ABZC.rt && cons < 0.995) { r.sa = (r.sa || 0) + dt * 2.6; while (r.sa >= 1) { r.sa -= 1; var cand = X.zp.f.filter(function (z) { return z && z.ret && z.ret.m >= 2; }); if (cand.length) { var zc = cand[Math.floor(rnd() * cand.length)], fc = X.fr.filter(function (ff) { return ff.k === zc.k; })[0]; if (fc) stSpawn(fc.P[0], fc.P[1]); } } }
    r.ST.forEach(function (z) {
      if (!z.on) return; z.age += dt; var a = z.age / z.life; if (a >= 1) { z.on = false; so(z.a, 0); so(z.b, 0); return; }
      var uh = sm(Math.min(1, a * 1.25)), ut = sm(Math.max(0, (a - 0.25) / 0.75)), nn = 12, pts = [], j2, lp = [], rp = [], lq = [], rq = [];
      for (j2 = 0; j2 <= nn; j2++) pts.push(abrBez(z.bz, ut + (uh - ut) * j2 / nn));
      for (j2 = 0; j2 <= nn; j2++) { var ja = Math.max(0, j2 - 1), jc = Math.min(nn, j2 + 1), tx = pts[jc][0] - pts[ja][0], ty = pts[jc][1] - pts[ja][1], tl = Math.hypot(tx, ty) || 1, nxx = -ty / tl, nyy = tx / tl, uu = ut + (uh - ut) * j2 / nn, of = Math.sin(uu * 13 + z.ph + q * 7) * 3.5 * Math.sin(Math.PI * uu), hw = z.w * (1 - 0.3 * a) * Math.pow(Math.sin(Math.PI * (0.04 + 0.92 * j2 / nn)), 0.8) + 0.3, cx = pts[j2][0] + nxx * of, cy = pts[j2][1] + nyy * of; lp.push([cx + nxx * hw, cy + nyy * hw]); rp.push([cx - nxx * hw, cy - nyy * hw]); lq.push([cx + nxx * hw * 0.4, cy + nyy * hw * 0.4]); rq.push([cx - nxx * hw * 0.4, cy - nyy * hw * 0.4]); }
      rp.reverse(); rq.reverse(); z.a.setAttribute("d", sp_(lp, true) + sp_(rp, false) + "Z"); z.b.setAttribute("d", sp_(lq, true) + sp_(rq, false) + "Z");
      so(z.a, 0.7 * Math.sin(Math.PI * Math.min(1, a * 1.1))); so(z.b, 0.9 * Math.sin(Math.PI * Math.min(1, a * 1.1)));
    });
    r.pq.forEach(function (p) { if (!p.on) return; p.age += dt; var u = p.age / p.life; if (u >= 1) { p.on = false; so(p.c, 0); return; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.97; p.vy *= 0.97; p.c.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") scale(" + (p.sz * (1 - 0.4 * u)).toFixed(2) + ")"); so(p.c, Math.min(1, p.age / 0.08) * Math.pow(1 - u, 1.2) * 0.9); });
  }
