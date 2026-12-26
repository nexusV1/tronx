  /* ---------- Fase 10.2 · grietas y partición real del cristal inferior ----------
     Se divide la silueta del cristal en 15 fragmentos irregulares (diagrama de Voronoi sobre el rombo, con bordes quebrados). Las aristas interiores son
     a la vez las grietas visibles y las futuras líneas de rotura; cada fragmento queda con id, polígono, centroide y área originales (window.abGranFragData)
     para que más adelante pueda separarse y reconstruirse con precisión. Las grietas nacen del núcleo y avanzan hacia afuera (dasharray); en reposo el
     grupo está oculto (display none) y el cristal es exactamente el aprobado. */
  function abGranGrietas(cx, K, clipId) {
    K = K || 1;
    function Yf(y) { return y <= 937 ? y : 937 + (y - 937) * K; }
    function mul(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var q = Math.imul(seed ^ seed >>> 15, 1 | seed); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }; }
    function hs(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function r2(v) { return Math.round(v * 100) / 100; }
    function r1(v) { return Math.round(v * 10) / 10; }
    var poly0 = [[cx, 885], [cx + 63, Yf(1026)], [cx, Yf(1205)], [cx - 63, Yf(1026)]], C = [cx, Yf(1026)], rnd = mul(20261222), i, j, seeds = [];
    function inside(p) { var dx = Math.abs(p[0] - C[0]) / 63, dy = p[1] < C[1] ? (C[1] - p[1]) / (C[1] - 885) : (p[1] - C[1]) / (poly0[2][1] - C[1]); return dx + dy; }
    seeds.push([cx + 3, C[1] - 9]);
    var tries = 0;
    while (seeds.length < 15 && tries++ < 400) {
      var a = rnd() * Math.PI * 2, rf = 0.3 + 0.62 * Math.pow(rnd(), 0.8), p = [C[0] + rf * 63 * Math.cos(a), C[1] + rf * (Math.sin(a) < 0 ? C[1] - 885 : poly0[2][1] - C[1]) * Math.sin(a)], ok = inside(p) < 0.9;
      for (j = 0; ok && j < seeds.length; j++) { var dx = p[0] - seeds[j][0], dy = p[1] - seeds[j][1]; if (dx * dx + dy * dy < 15 * 15) ok = false; }
      if (ok) seeds.push(p);
    }
    function clip(poly, n, c) {   /* conserva n·p <= c */
      var out = [], k, a, b, da, db;
      for (k = 0; k < poly.length; k++) {
        a = poly[k]; b = poly[(k + 1) % poly.length]; da = n[0] * a[0] + n[1] * a[1] - c; db = n[0] * b[0] + n[1] * b[1] - c;
        if (da <= 0) out.push(a);
        if ((da < 0 && db > 0) || (da > 0 && db < 0)) { var t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      return out;
    }
    var cells = seeds.map(function (s, ii) {
      var poly = poly0.slice();
      seeds.forEach(function (t, jj) { if (jj === ii || !poly.length) return; poly = clip(poly, [t[0] - s[0], t[1] - s[1]], (t[0] * t[0] + t[1] * t[1] - s[0] * s[0] - s[1] * s[1]) / 2); });
      return poly;
    });
    function key(p) { return r2(p[0]) + "," + r2(p[1]); }
    var em = {}, ek = [];
    cells.forEach(function (poly, ci) { poly.forEach(function (a, k) { var b = poly[(k + 1) % poly.length], ka = key(a), kb = key(b), kk = ka < kb ? ka + "|" + kb : kb + "|" + ka; if (!em[kk]) { em[kk] = { a: ka < kb ? a : b, b: ka < kb ? b : a, n: 0 }; ek.push(kk); } em[kk].n++; }); });
    /* polilínea quebrada (la misma para las dos caras de la arista) */
    function jag(e, kk) {
      if (e.pl) return e.pl;
      var rr = mul(hs(kk)), a = e.a, b = e.b, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / 10.5)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, pts = [a], k, amp = Math.min(4.2, L * 0.17);
      for (k = 1; k < n; k++) {
        var t = k / n + (rr() - 0.5) * 0.7 / n, o = (rr() < 0.5 ? -1 : 1) * (0.35 + 0.65 * rr()) * amp;   /* quiebres alternos y angulosos */
        pts.push([a[0] + (b[0] - a[0]) * t + nx * o, a[1] + (b[1] - a[1]) * t + ny * o]);
      }
      pts.push(b); e.pl = pts; return pts;
    }
    /* fragmentos */
    var frags = [], defsC = "";
    cells.forEach(function (poly, ci) {
      if (poly.length < 3) return;
      var pts = [];
      poly.forEach(function (a, k) {
        var b = poly[(k + 1) % poly.length], ka = key(a), kb = key(b), kk = ka < kb ? ka + "|" + kb : kb + "|" + ka, e = em[kk], seg;
        if (e.n < 2) { pts.push(a); return; }
        seg = jag(e, kk).slice(); if (ka > kb) seg.reverse();
        seg.pop(); seg.forEach(function (q) { pts.push(q); });
      });
      var ar = 0, gx = 0, gy = 0, k;
      for (k = 0; k < pts.length; k++) { var p1 = pts[k], p2 = pts[(k + 1) % pts.length], cr = p1[0] * p2[1] - p2[0] * p1[1]; ar += cr; gx += (p1[0] + p2[0]) * cr; gy += (p1[1] + p2[1]) * cr; }
      ar /= 2; gx /= 6 * ar; gy /= 6 * ar;
      var d = "M" + pts.map(function (q) { return r1(q[0]) + " " + r1(q[1]); }).join("L") + "Z";
      frags.push({ id: "f" + frags.length, seed: seeds[ci].map(r1), d: d, cx: r1(gx), cy: r1(gy), area: Math.round(Math.abs(ar)), pts: pts.map(function (q) { return [r1(q[0]), r1(q[1])]; }) });
      defsC += '<clipPath id="abgFr' + (frags.length - 1) + '"><path d="' + d + '"/></clipPath>';
    });
    var total = frags.reduce(function (s, q) { return s + q.area; }, 0);
    /* grietas: aristas interiores, de adentro hacia afuera */
    function dist(p) { return Math.hypot(p[0] - C[0], p[1] - C[1]); }
    var edges = [], maxD = 1, maxL = 1;
    ek.forEach(function (kk) {
      var e = em[kk]; if (e.n < 2) return;
      var pl = jag(e, kk).slice(), L = 0, k; if (dist(pl[pl.length - 1]) < dist(pl[0])) pl.reverse();
      for (k = 1; k < pl.length; k++) L += Math.hypot(pl[k][0] - pl[k - 1][0], pl[k][1] - pl[k - 1][1]);
      edges.push({ pl: pl, L: L, d0: dist(pl[0]) }); maxD = Math.max(maxD, dist(pl[0])); maxL = Math.max(maxL, L);
    });
    function onB(p) { var k; for (k = 0; k < 4; k++) { var a = poly0[k], b = poly0[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dd = Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; if (dd < 0.15) return true; } return false; }
    var rb = mul(777), crit = edges.slice().sort(function (p, q) { return (p.d0 - q.d0) || (q.L - p.L); }).slice(0, 5);
    var ck = "", n = 0, leaks = [];
    /* cada grieta: puntos con ancho (afinado hacia la punta, con variaciones), intensidad propia y avance con pausas (algunas se detienen y siguen después) */
    function crackData(pl, w0, amp) {
      var m = pl.length - 1, o = [], k;
      for (k = 0; k <= m; k++) { var t = k / Math.max(1, m), w = w0 * Math.pow(1 - t, 0.85) * (0.7 + 0.6 * rb()); o.push(r1(pl[k][0]) + "," + r1(pl[k][1]) + "," + r2(k === m ? 0 : Math.max(0.22, w))); }
      return o.join(";");
    }
    edges.forEach(function (e) {
      var dur = 0.22 + 0.32 * e.L / maxL, bn = 0.52 * e.d0 / maxD + (rb() - 0.5) * 0.1; e.dur = dur; e.b = Math.max(0, Math.min(bn, 1 - dur)); e.crit = crit.indexOf(e) >= 0; e.i = n++;
      e.amp = 0.45 + 0.55 * rb(); e.w0 = (1.5 + 1.5 * rb()) * (e.crit ? 1.2 : 1);
      var stop = rb() < 0.62; e.f1 = stop ? 0.3 + 0.4 * rb() : 1; e.s1 = stop ? 0.22 + 0.2 * rb() : 1; e.s2 = stop ? e.s1 + 0.14 + 0.2 * rb() : 1;
      e.kind = 0;
    });
    function edgeSvg(e) {
      var o = '<g data-ck="' + e.i + '" data-ckb="' + [r2(e.b), r2(e.dur), e.crit ? 1 : 0, e.kind, r2(e.amp), r2(e.f1), r2(e.s1), r2(Math.min(0.97, e.s2))].join(",") + '" data-ckd="' + e.dat + '" display="none">', k;
      var FL = ["#8F3BFF", "#1c0050", "#08001e", "#EADBFF", "#E2C6FF", "#FAF4FF", "#E4CCFF"], FO = [0, 0.7, 0.85, 0.7, 0, 0, 0];
      for (k = 0; k < 7; k++) o += '<path data-ckp="' + k + '" d="M0 0" fill="' + FL[k] + '" fill-opacity="' + FO[k] + '" stroke="none"/>';
      return o + "</g>";
    }
    edges.forEach(function (e) { e.dat = crackData(e.pl, e.w0, e.amp); ck += edgeSvg(e); [e.pl[0], e.pl[e.pl.length - 1]].forEach(function (p, w) { if (onB(p) && leaks.length < 10) leaks.push({ x: r1(p[0]), y: r1(p[1]), e: e.i, w: w }); }); });
    /* ramificaciones secundarias muy finas (angulosas, con sub-ramas) y microfracturas alrededor de las principales: no son líneas de rotura */
    var hairs = [], base = edges.length, kk2;
    function branch(e0, kind, nseg, len0, w0, maxTurn) {
      var vi = 1 + Math.floor(rb() * Math.max(1, e0.pl.length - 2)), v0 = e0.pl[Math.min(vi, e0.pl.length - 1)], ang = rb() * Math.PI * 2, pl = [v0], q0 = v0, k2, len = len0 * (0.7 + 0.6 * rb());
      for (k2 = 0; k2 < nseg; k2++) { ang += (rb() - 0.5) * maxTurn; var q1 = [q0[0] + Math.cos(ang) * len, q0[1] + Math.sin(ang) * len]; pl.push(q1); q0 = q1; len *= 0.78 + 0.2 * rb(); }
      if (inside(pl[pl.length - 1]) > 0.94) return null;
      var Lh = 0; for (k2 = 1; k2 < pl.length; k2++) Lh += Math.hypot(pl[k2][0] - pl[k2 - 1][0], pl[k2][1] - pl[k2 - 1][1]);
      var h = { pl: pl, L: Lh, crit: false, kind: kind, amp: 0.3 + 0.5 * rb(), w0: w0 * (0.7 + 0.6 * rb()), f1: 1, s1: 1, s2: 1, i: base + hairs.length, dur: kind === 1 ? 0.2 : 0.07, b: Math.min(kind === 1 ? 0.8 : 0.9, e0.b + e0.dur * vi / e0.pl.length + 0.02 + (kind === 2 ? 0.05 * rb() : 0.03)) };
      h.dat = crackData(pl, h.w0, h.amp); hairs.push(h); return h;
    }
    for (kk2 = 0; kk2 < 30; kk2++) branch(edges[Math.floor(rb() * edges.length)], 1, 3 + Math.floor(rb() * 3), 5 + 5 * rb(), 0.8, 1.7);
    for (kk2 = 0; kk2 < 44; kk2++) branch(edges[Math.floor(rb() * edges.length)], 2, 1 + Math.floor(rb() * 2), 2.5 + 3 * rb(), 0.5, 1.3);
    hairs.forEach(function (h) { ck += edgeSvg(h); });
    var gk = "abgk" + Math.floor(rnd() * 1e6), defs = defsC
      + '<radialGradient id="' + gk + 'a" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".95"/><stop offset=".3" stop-color="#E4CCFF" stop-opacity=".7"/><stop offset=".7" stop-color="#9A4DFF" stop-opacity=".25"/><stop offset="1" stop-color="#8300FF" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + gk + 'b" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFFFFF" stop-opacity="1"/><stop offset=".5" stop-color="#E9D5FF" stop-opacity=".7"/><stop offset="1" stop-color="#B070FF" stop-opacity="0"/></radialGradient>';
    var lk = '<g data-gc-lk="1" display="none">', k3;
    leaks.forEach(function (l, ii) { lk += '<ellipse data-lk="' + ii + '" data-lke="' + l.e + "," + l.w + '" cx="' + l.x + '" cy="' + l.y + '" rx="15" ry="15" fill="url(#' + gk + 'a)" opacity="0"/>'; });
    for (k3 = 0; k3 < 12; k3++) lk += '<ellipse data-sp="' + k3 + '" cx="0" cy="0" rx="4.2" ry="1.5" fill="url(#' + gk + 'b)" opacity="0"/>';
    lk += "</g>";
    var ckg = '<g data-gc-ck="1" display="none" clip-path="url(#' + clipId + ')" fill="none" stroke-linecap="round" stroke-linejoin="round">' + ck + "</g>";
    if (typeof window !== "undefined") window.abGranFragData = { count: frags.length, total: total, centro: [r1(C[0]), r1(C[1])], fragmentos: frags };
    return { defs: defs, ck: ckg, lk: lk, frags: frags, leaks: leaks, C: C };
  }
