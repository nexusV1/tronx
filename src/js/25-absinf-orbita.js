/* Marco "Absoluto Infinito" - Fase 6: órbita dimensional exterior.
   Una única órbita energética inclinada con dos tramos visibles (superior derecho e inferior izquierdo). Cada tramo se divide en una
   parte trasera (se dibuja antes de la estructura y queda tapada por el metal) y una delantera (se dibuja después de todo).
   Es un componente independiente: todo se controla desde ABO_DEFAULTS (coordenadas en píxeles de la referencia, hueco en 618,604).
   Los parámetros de animación (intensity, glow, peak, flow, overload) están preparados; por ahora la imagen es estática. */
var ABO_DEFAULTS = {
  /* puntos de control [x, y, ancho, intensidad]; "split" es el índice donde el tramo pasa de atrás a adelante */
  ur: { split: 2, ru: 0.5, pts: [[1010, 306, 1, 0], [1050, 327, 6, 0.3], [1122, 351, 13, 0.5], [1160, 386, 30, 0.86], [1174, 420, 41, 1], [1166, 452, 42, 1], [1141, 487, 40, 1], [1105, 514, 34, 0.96], [1060, 546, 25, 0.84], [1018, 569, 13, 0.58], [988, 581, 4, 0.34], [962, 593, 0, 0]] },
  ll: { split: 5, ru: 1, pts: [[252, 650, 1, 0], [234, 688, 4, 0.3], [214, 722, 7, 0.42], [190, 750, 11, 0.5], [155, 780, 20, 0.7], [145, 815, 27, 0.9], [150, 845, 30, 1], [175, 875, 32, 1], [225, 900, 31, 1], [285, 915, 27, 0.8], [340, 927, 22, 0.62], [400, 935, 14, 0.42], [455, 939, 9, 0.28], [505, 940, 0, 0]] },
  intensity: 1,   /* brillo general */
  glow: 1,        /* halo exterior */
  peak: 0,        /* desplazamiento (en unidades de punto) de la concentración de energía a lo largo del recorrido */
  flow: 0,        /* velocidad de circulación (reservada para la animación) */
  overload: 0,    /* sobrecarga (reservada: sincronía con el cristal dimensional) */
  center: [618, 604], hole: 333,
  /* elipse completa de la órbita (ajustada a los dos tramos visibles; los extremos del eje mayor son los tramos visibles, la parte central queda oculta).
     La animación avanza el ángulo paramétrico a velocidad uniforme: es una órbita circular inclinada vista en perspectiva */
  ell: { c: [642.9, 632.9], a: 572.1, b: 186.3, phi: 151.08 * Math.PI / 180 }
};
function abOrbita(K, P) {
  P = P || ABO_DEFAULTS;
  var CX = P.center[0], CY = P.center[1], HR = P.hole;
  function mp(x, y) { var dx = x - CX, dy = y - CY, r = Math.sqrt(dx * dx + dy * dy); if (r <= HR) return [x, y]; var s = (HR + (r - HR) * K) / r; return [CX + dx * s, CY + dy * s]; }
  function f1(v) { return (Math.round(v * 10) / 10).toString(); }
  function cr(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
  function smp(pts, u) {
    var i = Math.max(0, Math.min(pts.length - 2, Math.floor(u))), t = u - i, g = function (k) { return pts[Math.max(0, Math.min(pts.length - 1, k))]; }, o = [];
    for (var c = 0; c < 4; c++) o.push(cr(g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c], t));
    o[2] = Math.max(0, o[2]); o[3] = Math.max(0, Math.min(1, o[3])); return o;
  }
  var PAL = [[0, [89, 0, 213]], [0.35, [139, 24, 255]], [0.62, [187, 85, 255]], [0.85, [220, 161, 255]], [1, [248, 233, 255]]];
  function col(i) { for (var k = 1; k < PAL.length; k++) if (i <= PAL[k][0]) { var a = PAL[k - 1], b = PAL[k], t = (i - a[0]) / (b[0] - a[0]), r = []; for (var c = 0; c < 3; c++) r.push(Math.round(a[1][c] + (b[1][c] - a[1][c]) * t)); return "rgb(" + r.join(",") + ")"; } return "rgb(248,233,255)"; }
  var defs = "", out = { back: "", front: "" }, N = 0;
  defs += '<filter id="abo_f1" filterUnits="userSpaceOnUse" x="-200" y="100" width="1700" height="1000"><feGaussianBlur stdDeviation="9"/></filter>' +
    '<filter id="abo_f2" filterUnits="userSpaceOnUse" x="-200" y="100" width="1700" height="1000"><feGaussianBlur stdDeviation="3.2"/></filter>' +
    '<filter id="abo_f4" filterUnits="userSpaceOnUse" x="-200" y="100" width="1700" height="1000"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<filter id="abo_f5" filterUnits="userSpaceOnUse" x="-200" y="100" width="1700" height="1000"><feGaussianBlur stdDeviation="0.5"/></filter>' +
    '<filter id="abo_e4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="abo_e1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3.4"/></filter><filter id="abo_e2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="abo_e3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>' +
    '<filter id="abo_f3" filterUnits="userSpaceOnUse" x="-200" y="100" width="1700" height="1000"><feGaussianBlur stdDeviation="1.1"/></filter>';
  function piece(seg, name, ua, ub, side) {
    var RU = seg.ru || 0.5;
    var pts = seg.pts, n = Math.max(8, Math.round((ub - ua) * 16)), L = [], R = [], C = [], I = [], U = [];
    for (var k = 0; k <= n; k++) {
      var u = ua + (ub - ua) * k / n, s = smp(pts, u), s2 = smp(pts, Math.min(pts.length - 1.0001, u + 0.02)), s1 = smp(pts, Math.max(0, u - 0.02));
      var dx = s2[0] - s1[0], dy = s2[1] - s1[1], l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l;
      C.push([s[0], s[1]]); U.push(u); I.push(s[3] * (1 + 0.1 * Math.sin(u * 3.3 + 1) + 0.06 * Math.sin(u * 7.1))); L.push([s[0] + nx * s[2] / 2, s[1] + ny * s[2] / 2, s[2]]); R.push([s[0] - nx * s[2] / 2, s[1] - ny * s[2] / 2, s[2]]);
    }
    function poly(wf) {
      var a = [], b = [], k, q;
      for (k = 0; k < L.length; k++) { q = mp(C[k][0] + (L[k][0] - C[k][0]) * wf, C[k][1] + (L[k][1] - C[k][1]) * wf); a.push(f1(q[0]) + " " + f1(q[1])); }
      for (k = R.length - 1; k >= 0; k--) { q = mp(C[k][0] + (R[k][0] - C[k][0]) * wf, C[k][1] + (R[k][1] - C[k][1]) * wf); b.push(f1(q[0]) + " " + f1(q[1])); }
      return "M" + a.join("L") + "L" + b.join("L") + "Z";
    }
    function slices(wf, fn, flt) {
      var o = "", k, q, a, b;
      for (k = 0; k < C.length - 1; k++) {
        var i = Math.max(0, Math.min(1, (I[k] + I[k + 1]) / 2 * P.intensity)), c = fn(i), rp = side === "front" ? Math.min(1, (U[k] - U[0]) / RU) : 1, wq = typeof wf === "function" ? wf(i) : wf;
        c[1] *= rp * rp * (3 - 2 * rp); var ef = Math.max(0, Math.min(1, Math.min(U[k], pts.length - 1 - U[k]) / 1.1)); c[1] *= ef * ef * (3 - 2 * ef);
        if (c[1] < 0.01) continue;
        a = []; b = [];
        [k, k + 1].forEach(function (j) { var q1 = mp(C[j][0] + (L[j][0] - C[j][0]) * wq, C[j][1] + (L[j][1] - C[j][1]) * wq), q2 = mp(C[j][0] + (R[j][0] - C[j][0]) * wq, C[j][1] + (R[j][1] - C[j][1]) * wq); a.push(f1(q1[0]) + " " + f1(q1[1])); b.unshift(f1(q2[0]) + " " + f1(q2[1])); });
        o += '<path d="M' + a.join("L") + "L" + b.join("L") + 'Z" fill="' + c[0] + '" fill-opacity="' + c[1].toFixed(3) + '"/>';
      }
      return '<g filter="url(#' + flt + ')">' + o + "</g>";
    }
    var g0 = mp(C[0][0], C[0][1]), g1 = mp(C[C.length - 1][0], C[C.length - 1][1]), vx = g1[0] - g0[0], vy = g1[1] - g0[1], vl = vx * vx + vy * vy || 1, pr = [], last = 0, q;
    for (k = 0; k < C.length; k++) { q = mp(C[k][0], C[k][1]); var t = ((q[0] - g0[0]) * vx + (q[1] - g0[1]) * vy) / vl; last = Math.max(last, Math.min(1, Math.max(0, t))); pr.push(last); }
    function grad(id, fn) {
      var st = "";
      for (var k = 0; k < C.length; k += 2) { var c = fn(Math.min(1, I[k] * P.intensity)); st += '<stop offset="' + pr[k].toFixed(4) + '" stop-color="' + c[0] + '" stop-opacity="' + c[1].toFixed(3) + '"/>'; }
      return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + f1(g0[0]) + '" y1="' + f1(g0[1]) + '" x2="' + f1(g1[0]) + '" y2="' + f1(g1[1]) + '">' + st + "</linearGradient>";
    }
    var id = "abo_" + name;
    /* energía animada (fase 9.3): cuadriláteros estáticos con la geometría de la propia órbita (misma trayectoria, mismo ancho); por fotograma solo cambia
       su opacidad. data-t = ángulo paramétrico en la elipse completa, data-w = peso (fundido de extremos y de solape atrás/delante) */
    function energy(nm) {
      var E = P.ell, ca = Math.cos(E.phi), sa = Math.sin(E.phi), WFs = [1.3, 1.9, 1.0, 0.55], cs = ["#B06CFF", "#8B18FF", "#D8B0FF", "#FFFFFF"], en = ["", "", "", ""], k, j, Lq, prev = null;
      for (k = 0; k + 2 < C.length; k += 2) {
        var cx = C[k + 1][0] - E.c[0], cy = C[k + 1][1] - E.c[1], th = Math.atan2((-cx * sa + cy * ca) / E.b, (cx * ca + cy * sa) / E.a);
        if (prev !== null) { while (th - prev > Math.PI) th -= 2 * Math.PI; while (th - prev < -Math.PI) th += 2 * Math.PI; } prev = th;
        var thm = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), rp = side === "front" ? Math.min(1, (U[k + 1] - U[0]) / RU) : 1, ef = Math.max(0, Math.min(1, Math.min(U[k + 1], pts.length - 1 - U[k + 1]) / 1.1)), w = rp * rp * (3 - 2 * rp) * ef * ef * (3 - 2 * ef);
        if (w < 0.01) continue;
        for (Lq = 0; Lq < 4; Lq++) {
          var a = [], b = [];
          [k, k + 1, k + 2].forEach(function (jj) { var q1 = mp(C[jj][0] + (L[jj][0] - C[jj][0]) * WFs[Lq], C[jj][1] + (L[jj][1] - C[jj][1]) * WFs[Lq]), q2 = mp(C[jj][0] + (R[jj][0] - C[jj][0]) * WFs[Lq], C[jj][1] + (R[jj][1] - C[jj][1]) * WFs[Lq]); a.push(f1(q1[0]) + " " + f1(q1[1])); b.unshift(f1(q2[0]) + " " + f1(q2[1])); });
          en[Lq] += '<path d="M' + a.join("L") + "L" + b.join("L") + 'Z" fill="' + cs[Lq] + '" fill-opacity="0" data-t="' + thm.toFixed(4) + '" data-w="' + w.toFixed(2) + '"/>';
        }
      }
      return '<g data-orb-en="' + nm + '"><g filter="url(#abo_e4)">' + en[0] + '</g><g filter="url(#abo_e1)">' + en[1] + '</g><g filter="url(#abo_e2)">' + en[2] + '</g><g filter="url(#abo_e3)">' + en[3] + "</g></g>";
    }
    var gl = function (i) { return ["rgb(139,24,255)", 0.26 * Math.pow(i, 1.2) * P.glow]; };
    var s = '<g data-orbita="' + name + '"><g data-orb-st="1">' +
      slices(2.4, gl, "abo_f1") +
      '<g opacity=".7">' + slices(1.35, gl, "abo_f2") + "</g>" +
      slices(1.1, function (i) { return [i > 0.5 ? "#9A2CFF" : "#8B18FF", 0.28 + 0.5 * i]; }, "abo_f3") +
      slices(0.86, function (i) { return [col(0.5 + i * 0.3), 0.3 + 0.4 * i]; }, "abo_f4") +
      slices(function (i) { return 0.62 - 0.1 * i; }, function (i) { return ["#F3D9FF", 0.6 * Math.pow(i, 1.2)]; }, "abo_f4") +
      slices(function (i) { return 0.36 - 0.08 * i * i; }, function (i) { return ["#FFFFFF", Math.pow(i, 0.95)]; }, "abo_f5") + "</g>" + energy(name) + "</g>";
    out[side] += s;
  }
  [["ur", P.ur], ["ll", P.ll]].forEach(function (e) {
    var seg = e[1], last = seg.pts.length - 1;
    piece(seg, e[0] + "t", 0, seg.split + (seg.ru || 0.5), "back");
    piece(seg, e[0] + "d", seg.split, last, "front");
  });
  return { defs: defs, back: out.back, front: out.front };
}
