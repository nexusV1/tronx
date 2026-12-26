  /* ---------- Marco mítico II "Absoluto Infinito" (evento INFINITUM; todavía no se puede conseguir: durante las pruebas es exclusivo del fundador, fx:1 como Origen) ----------
     Reliquia cósmica ancestral: cuchillas y placas de plata oscura con relieve, anillo de energía violeta, el infinito integrado
     en la corona y un cristal dimensional engarzado abajo. Todo es vector (sin imágenes). Versión estática: las animaciones
     (corrientes, órbitas, ruptura del cristal) se desarrollan una vez aprobada la apariencia.
     El interior queda libre para la foto de perfil (el avatar llega hasta el radio 50 del lienzo de 160). */
  var FASE_ESTRUCTURA = true;
  FR_LIST.push({ id: "absinf", wide: 1, n: "Absoluto Infinito", r: "Mítico III", p: 0, c: "#b45cff", rc: "#c58cff", bt: "inf", evt: "inf", fx: 1, f: function () {
    /* RECONSTRUCCIÓN POR FASES: mientras FASE_ESTRUCTURA sea true solo se muestra el cuerpo metálico (componente 25-absinf-estructura.js).
       El resto del diseño (infinito, cristal, distintivo II, energía, órbitas, destellos) sigue más abajo, oculto y sin borrar. */
    if (FASE_ESTRUCTURA) {
      var em = abEstructura(0.8), es = 0.15012;
      var icy = 604 - (333 + 84 * 0.8) - 11 * 0.8, ei = abInfinito(618, icy, abInfEnergia), ec = abCristales(618, icy, 0.8); var gc = abGranCristal(627, 0.8), en = abEnergia(0.8), eo = abOrbita(0.8), ed = abDestellos(0.8), ru = abRupEl(0.8), xp = abXplEl(), li = abLInfEl(), lz = abLzEl();
      return ["", em.defs + ei.defs + ec.defs + gc.defs + en.defs + eo.defs + ed.defs + ru.defs + xp.defs + '<g transform="translate(' + (80 - 618 * es).toFixed(3) + " " + (80 - 604 * es).toFixed(3) + ") scale(" + es + ')" fill="none">' + ru.aura + eo.back + em.base + en.body + ru.str + em.rest + em.sheen + ru.pre + gc.body + xp.body + li + lz + ei.back + ec.body + ei.body + ru.top + ed.body + eo.front + "</g>"];
    }
    /* El dibujo se compone en píxeles de la referencia (824 x 784, centro del hueco en 410,385) y se escala al lienzo de 160. */
    var S = 0.2024, CX = 410, CY = 385;
    function n1(v) { return Math.round(v * 10) / 10; }
    function pol(r, a) { var t = a * Math.PI / 180; return [CX + r * Math.sin(t), CY - r * Math.cos(t)]; }
    function PT(p) { return n1(p[0]) + " " + n1(p[1]); }
    function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join(""); }
    function lgo(id, x1, y1, x2, y2, st) { return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + "</linearGradient>"; }
    function lgu(id, x1, y1, x2, y2, st) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + "</linearGradient>"; }
    function rg(id, st) { return '<radialGradient id="' + id + '" cx=".5" cy=".5" r=".5">' + stops(st) + "</radialGradient>"; }
    function mir(inner) { return '<g transform="translate(820 0) scale(-1 1)">' + inner + "</g>"; }
    function both(inner) { return inner + mir(inner); }
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    /* geometría auxiliar: cuchillas afiladas a partir de una curva cúbica */
    function cub(c, t) { var u = 1 - t; return [u * u * u * c[0][0] + 3 * u * u * t * c[1][0] + 3 * u * t * t * c[2][0] + t * t * t * c[3][0], u * u * u * c[0][1] + 3 * u * u * t * c[1][1] + 3 * u * t * t * c[2][1] + t * t * t * c[3][1]]; }
    function nrm(c, t) { var a = cub(c, Math.max(0, t - 0.01)), b = cub(c, Math.min(1, t + 0.01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return [-dy / l, dx / l]; }
    function bladeD(c, w, sk, N, bt) {
      var L = [], R = [], i, t, p, n, wl;
      for (i = 0; i <= N; i++) { t = i / N; p = cub(c, t); n = nrm(c, t); wl = w * Math.pow(1 - t, 0.82) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, 0.18 + t * 0.95))) * (bt ? Math.pow(Math.sin(Math.min(1, t * 5) * Math.PI / 2), 0.8) : 1); L.push(PT([p[0] + n[0] * wl, p[1] + n[1] * wl])); R.push(PT([p[0] - n[0] * wl * sk, p[1] - n[1] * wl * sk])); }
      return "M" + L.join("L") + "L" + R.reverse().join("L") + "Z";
    }
    function streak(c, off, t0, t1, N) {
      var o = "", i, t, p, n;
      for (i = 0; i <= N; i++) { t = t0 + (t1 - t0) * i / N; p = cub(c, t); n = nrm(c, t); o += (i ? "L" : "M") + PT([p[0] + n[0] * off * (1 - t), p[1] + n[1] * off * (1 - t)]); }
      return o;
    }
    /* cinta polar facetada (placa lateral): lista [ángulo, radio exterior] y radio interior fijo */
    function ribbon(list, rin) {
      var o = "", i;
      var j, u, A0, A1;
      o += "M" + PT(pol(list[0][1], list[0][0]));
      for (i = 1; i < list.length; i++) { A0 = list[i - 1]; A1 = list[i]; for (j = 1; j <= 8; j++) { u = j / 8; o += "L" + PT(pol(A0[1] + (A1[1] - A0[1]) * u, A0[0] + (A1[0] - A0[0]) * u)); } }
      return o + "L" + PT(pol(rin, list[list.length - 1][0])) + "A" + rin + " " + rin + " 0 0 1 " + PT(pol(rin, list[0][0])) + "Z";
    }

    /* ---------------- definiciones: una sola luz (arriba) para todo el metal ---------------- */
    function ellP(rx, ry, rot, th) { var t = th * Math.PI / 180, q = rot * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t); return [CX + x * Math.cos(q) - y * Math.sin(q), CY + x * Math.sin(q) + y * Math.cos(q)]; }
    function U(p) { return [p[0] * S - 2.98, p[1] * S + 2.08]; }
    function rgu(id, r, st) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="410" cy="385" r="' + r + '">' + stops(st) + "</radialGradient>"; }
    var defs = "<defs>"
      + lgu("abM", 0, 0, 0, 800, [[0, "#f6f1ff"], [0.1, "#d8cff0"], [0.26, "#9487c4"], [0.45, "#43366f"], [0.68, "#1f1442"], [0.86, "#4a3d82"], [1, "#150b33"]])
      + rgu("abTo", 420, [[0.69, "#0a0420"], [0.707, "#1a1240"], [0.727, "#e4dcf8"], [0.745, "#8f82c0"], [0.77, "#3a2d6a"], [0.792, "#6a5d9a"], [0.808, "#1a1040"], [0.9, "#2a1f55"], [1, "#150b33"]])
      + lgu("abHu", 0, 20, 0, 240, [[0, "#ffffff"], [0.35, "#d0c6ec"], [0.7, "#8a7dba"], [1, "#4a3d82"]])
      + lgu("abHl", 0, 540, 0, 750, [[0, "#e4dcf8"], [0.5, "#9486c8"], [1, "#3e3170"]])
      + lgu("abCl", 0, 700, 0, 860, [[0, "#d8cff0"], [0.5, "#7a6cab"], [1, "#2a1f55"]])
      + lgo("abKs", 0, 0, 1, 0, [[0, "#b6aadb"], [0.5, "#5a4d92"], [1, "#1a1040"]])
      + lgu("abKf", 0, 690, 0, 765, [[0, "#000"], [1, "#fff"]])
      + lgu("abBv", 0, 0, 0, 800, [[0, "#ffffff", 0.85], [0.5, "#ffffff", 0.1], [1, "#c9a8ff", 0.4]])
      + rg("abXg", [[0, "#fff"], [0.55, "#fff"], [1, "#000"]])
      + lgo("abIn", 0, 0, 0, 1, [[0, "#2a1470"], [1, "#07021a"]])
      + rgu("abBd", 300, [[0.84, "#04010f"], [0.87, "#12052e"], [0.905, "#2f0c82"], [0.935, "#5a1ad0"], [0.96, "#3a10a0"], [0.985, "#120432"], [1, "#05010f"]])
      + rgu("abBz", 270, [[0.92, "#0b0524"], [0.94, "#7d70b0"], [0.955, "#f0eaff"], [0.972, "#5a4e90"], [0.99, "#150b33"]])
      + lgu("abLp", 0, 80, 0, 690, [[0, "#ffffff"], [0.5, "#b79cff"], [1, "#6a3df0"]])
      + lgu("abOv", 0, 20, 0, 800, [[0, "#ffffff", 0.24], [0.35, "#ffffff", 0], [0.8, "#7a30ee", 0.12], [1, "#a06bff", 0.28]])
      + lgu("abT", 0, 4, 0, 112, [[0, "#ffffff"], [0.25, "#e4dcf8"], [0.55, "#9486c8"], [0.85, "#4a3d82"], [1, "#2a1f55"]])
      + lgu("abCh", 250, 0, 570, 0, [[0, "#5a1ad0"], [0.3, "#b27bff"], [0.5, "#f0e2ff"], [0.7, "#b27bff"], [1, "#5a1ad0"]])
      + rg("abNd", [[0, "#ffffff", 0.9], [0.2, "#e2c4ff", 0.6], [0.55, "#8b20ff", 0.25], [1, "#6500d9", 0]])
      + rg("abCg", [[0, "#ffffff", 0.85], [0.22, "#e9b8ff", 0.55], [0.55, "#9a45ff", 0.26], [1, "#6500d9", 0]])
      + rg("abCo", [[0, "#ffffff", 1], [0.3, "#f1dcff", 0.85], [0.7, "#b57cff", 0.4], [1, "#8b20ff", 0]])
      + lgo("abF1", 0, 0, 1, 1, [[0, "#ffffff"], [0.45, "#e0bcff"], [1, "#b57cff"]])
      + lgo("abF2", 0, 0, 1, 1, [[0, "#d6a6ff"], [0.5, "#a45cff"], [1, "#7a30ee"]])
      + lgo("abF3", 0, 0, 1, 1, [[0, "#9a4fff"], [1, "#4f16c4"]])
      + lgo("abF4", 0, 0, 1, 1, [[0, "#7330e6"], [1, "#2c0a7a"]])
      + lgo("abIc", 0, 0, 1, 1, [[0, "#ffffff", 0.85], [0.5, "#d9a8ff", 0.45], [1, "#8b3dff", 0.2]])
      + lgo("abPl", 0, 0, 0, 1, [[0, "#2a1470"], [0.55, "#120637"], [1, "#07021a"]])
      + "</defs>";

    /* ---------------- fondo: halo y dos órbitas ---------------- */
    var back = "<defs>" + rg("abAu", [[0, "#000", 0], [0.58, "#000", 0], [0.72, "#6500d9", 0.28], [0.86, "#8b20ff", 0.1], [1, "#8b20ff", 0]])
      + lgo("abOr", 0, 0, 1, 0, [[0, "#b45cff", 0.2], [0.14, "#ffffff", 0.95], [0.3, "#a45cff", 0.45], [0.5, "#e9d0ff", 0.9], [0.68, "#8b20ff", 0.3], [0.84, "#ff8be0", 0.85], [1, "#b45cff", 0.2]])
      + lgo("abOs", 0, 0, 1, 0, [[0, "#ffffff", 0.9], [0.3, "#8b20ff", 0.25], [0.55, "#ffffff", 0.8], [0.8, "#b45cff", 0.3], [1, "#ffffff", 0.9]]) + "</defs>"
      + '<circle cx="80" cy="80" r="80" fill="url(#abAu)"/>'
      + '<g transform="translate(-2.98 2.08) scale(.2024)">'
      + '<ellipse cx="410" cy="385" rx="306" ry="376" transform="rotate(24 410 385)" stroke="url(#abOr)" stroke-width="3.6"/>'
      + '<ellipse cx="410" cy="385" rx="306" ry="372" transform="rotate(-24 410 385)" stroke="url(#abOs)" stroke-width="3"/></g>';
    [[24, 306, 376, 252, 2.6], [24, 306, 376, 70, 2.2], [-24, 306, 372, 288, 2.4], [-24, 306, 372, 108, 2.4]].forEach(function (o, ix) {
      var u = U(ellP(o[1], o[2], o[0], o[3]));
      back += '<circle cx="' + n1(u[0]) + '" cy="' + n1(u[1]) + '" r="' + (o[4] * 1.8).toFixed(1) + '" fill="#b45cff" fill-opacity=".28"/>' + frSpark(n1(u[0]), n1(u[1]), o[4] + 0.6, ix % 3 === 2 ? "#ff9be8" : "#fff", 0);
    });

    /* ---------------- cuerpo anular único: corona, laterales y clave inferior en una sola silueta ---------------- */
    function Rout(th) {
      var d = ((th + 540) % 360) - 180, db = Math.abs(Math.abs(d) - 180), ds = Math.abs(Math.abs(d) - 90), r = 322;
      r += 26 * Math.exp(-Math.pow(d / 24, 2));
      if (db < 30) r += 74 * Math.pow(1 - db / 30, 1.5);
      return r + 15 * Math.exp(-Math.pow(ds / 32, 2));
    }
    var body = "", th;
    for (th = 0; th < 360; th += 2) body += (th ? "L" : "M") + PT(pol(Rout(th), th));
    body += "Z M114 385a296 296 0 1 0 592 0a296 296 0 1 0-592 0Z";
    /* panel hundido del distintivo: sigue la forma de la clave */
    var pn = "", dd, rp;
    for (dd = -13; dd <= 13; dd += 1.5) { rp = 308 + 60 * Math.pow(1 - Math.abs(dd) / 13, 1.2); pn += (dd > -13 ? "L" : "M") + PT(pol(rp, 180 + dd)); }
    pn += "Z";
    var ks = "", kr = 336, kd;
    for (kd = -34; kd <= 34; kd += 2) if (Rout(180 + kd) > kr) ks += (ks ? "L" : "M") + PT(pol(Rout(180 + kd), 180 + kd));
    ks += "L" + PT(pol(kr, 180 + 18)) + "A" + kr + " " + kr + " 0 0 1 " + PT(pol(kr, 180 - 18)) + "Z";
    function inlay(a0, a1, rc, hw) {
      var o = "", u, k, n = 14, rr;
      for (k = 0; k <= n; k++) { u = k / n; rr = rc + hw * Math.pow(Math.sin(Math.PI * u), 0.8); o += (k ? "L" : "M") + PT(pol(rr, a0 + (a1 - a0) * u)); }
      for (k = n; k >= 0; k--) { u = k / n; rr = rc - hw * Math.pow(Math.sin(Math.PI * u), 0.8); o += "L" + PT(pol(rr, a0 + (a1 - a0) * u)); }
      return '<path d="' + o + 'Z" fill="url(#abIn)"/><path d="' + o + 'Z" stroke="#b27bff" stroke-opacity=".55" stroke-width="1.1" stroke-linejoin="round"/>';
    }
    var inl = inlay(26, 78, 312, 6.5) + inlay(-78, -26, 312, 6.5) + inlay(104, 150, 310, 6) + inlay(-150, -104, 310, 6);

    /* cámara de energía: oscura y profunda, la luz vive dentro del canal */
    var chamber = '<circle cx="410" cy="385" r="277" stroke="url(#abBd)" stroke-width="40"/>';
    var cur = "", pts, a, r, j, J, i;
    function current(a0, len, amp, ph, w, base) {
      J = Math.round(len / 3); pts = [];
      for (j = 0; j <= J; j++) { a = a0 + j * 3; r = base + amp * Math.sin(j * 0.5 + ph) + amp * 0.5 * Math.sin(j * 1.3 + ph * 2); pts.push(pol(r, a)); }
      var c, o, d, e, s;
      for (c = 0; c < J; c += 3) {
        e = Math.min(J, c + 3); s = Math.sin(Math.PI * (c + e) / 2 / J); o = 0.15 + 0.85 * s; d = "";
        for (j = c; j <= e; j++) d += (j > c ? "L" : "M") + PT(pts[j]);
        cur += '<path d="' + d + '" stroke="#7a2bff" stroke-opacity="' + (o * 0.4).toFixed(2) + '" stroke-width="' + (w * 5).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/><path d="' + d + '" stroke="#e6d2ff" stroke-opacity="' + (o * 0.9).toFixed(2) + '" stroke-width="' + (w * (0.5 + 0.7 * s)).toFixed(1) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    }
    current(-40, 80, 5, 0.3, 2, 280); current(24, 72, 4, 1.7, 1.8, 276); current(76, 100, 5, 2.9, 2.2, 281); current(158, 70, 4, 0.9, 1.8, 278); current(-146, 76, 5, 2.2, 2, 279); current(206, 50, 4, 4.4, 1.6, 277);
    [-136, -44, 44, 136].forEach(function (g) { var p = pol(280, g); cur += '<circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="30" fill="url(#abNd)"/><circle cx="' + n1(p[0]) + '" cy="' + n1(p[1]) + '" r="3.4" fill="#fff"/>'; });
    var bezel = '<circle cx="410" cy="385" r="258" stroke="url(#abBz)" stroke-width="16"/>';

    var ksS = '<g mask="url(#abKm)"><path d="' + ks + '" fill="url(#abKs)"/><path d="' + ks + '" stroke="#fff" stroke-opacity=".3" stroke-width="1.6" stroke-linejoin="round"/></g>';
    var ringS = '<path d="' + body + '" fill="#1a0a40" fill-opacity=".34" fill-rule="evenodd" transform="translate(4 9)"/>'
      + '<path d="' + body + '" fill="url(#abTo)" fill-rule="evenodd"/><path d="' + body + '" fill="url(#abOv)" fill-rule="evenodd"/>'
      + '<circle cx="410" cy="385" r="297.5" stroke="url(#abLp)" stroke-width="3"/>'
      + '<path d="' + body.split("M114")[0] + '" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" stroke-linejoin="round"/>';
    /* grabados: un engaste en cada lateral y una voluta junto a la clave */
    function scroll(x, y, sc, rot) { return '<g transform="translate(' + x + " " + y + ") rotate(" + rot + ") scale(" + sc + ')"><path d="M0 0C5-8 16-6 16 2C16 10 6 12 2 6C-1 1 5-3 8 0" stroke="#0d0622" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/><path d="M0 0C5-8 16-6 16 2C16 10 6 12 2 6C-1 1 5-3 8 0" stroke="#e8dcff" stroke-opacity=".55" stroke-width="1" stroke-linecap="round" transform="translate(.7 1.3)"/></g>'; }
    var loz = pol(318, -90), engr = both(
      '<path d="M' + PT([loz[0] + 14, loz[1] - 2]) + 'l-15 -26 -15 26 15 26z" transform="translate(0 2)" fill="url(#abPl)"/><path d="M' + PT([loz[0] + 14, loz[1] - 2]) + 'l-15 -26 -15 26 15 26z" transform="translate(0 2)" stroke="#e4dcf8" stroke-opacity=".6" stroke-width="1.3"/>'
      + '<path d="M' + PT([loz[0] - 1, loz[1] - 4]) + 'l8 14-8 14-8-14z" fill="#ff6bd6"/><path d="M' + PT([loz[0] - 1, loz[1] - 4]) + 'l8 14-8 14" stroke="#fff" stroke-opacity=".7" stroke-width="1.1"/>');

    /* ---------------- arcos: nacen del infinito (arriba) y de la clave (abajo) y vuelven a posarse sobre el anillo ---------------- */
    var HU = [[292, 58], [292, 10], [190, 20], [118, 250]], HL = [[356, 712], [270, 748], [150, 694], [122, 548]], CL = [[372, 700], [336, 758], [340, 806], [376, 834]];
    function hornD(c, w0, wm, N) {
      var Lp = [], Rp = [], i, t, p, n, w, u;
      for (i = 0; i <= N; i++) { t = i / N; p = cub(c, t); n = nrm(c, t); if (t < 0.3) { u = t / 0.3; u = u * u * (3 - 2 * u); w = w0 + (wm - w0) * u; } else w = wm * Math.pow(1 - (t - 0.3) / 0.7, 0.9); Lp.push(PT([p[0] + n[0] * w, p[1] + n[1] * w])); Rp.push(PT([p[0] - n[0] * w, p[1] - n[1] * w])); }
      return "M" + Lp.join("L") + "L" + Rp.reverse().join("L") + "Z";
    }
    /* pieza tallada: sombra de contacto, bisel superior claro, sombra interior y reflejo especular */
    var clips = "";
    function carve(id, c, w0, wm, g, hi) {
      var d = hornD(c, w0, wm, 40);
      clips += '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>';
      return '<path d="' + d + '" fill="#1a0a40" fill-opacity=".34" transform="translate(5 10)"/><path d="' + d + '" fill="url(#' + g + ')"/>'
        + '<g clip-path="url(#' + id + ')"><path d="' + d + '" stroke="#1a0a40" stroke-opacity=".4" stroke-width="9" stroke-linejoin="round" transform="translate(2 4)"/><path d="' + d + '" stroke="#fff" stroke-opacity=".55" stroke-width="3.4" stroke-linejoin="round" transform="translate(-1.4 -2.4)"/></g>'
        + '<path d="' + d + '" stroke="url(#abBv)" stroke-width="1.8" stroke-linejoin="round"/>'
        + (hi ? '<path d="' + streak(c, wm * 0.38, 0.12, 0.78, 24) + '" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>' : "");
    }
    var hornsU = both(carve("abCpU", HU, 12.5, 19, "abHu", 1)), hornsL = both(carve("abCpL", HL, 17, 19, "abHl", 1));
    var clawsS = both(carve("abCpC", CL, 13, 14, "abCl", 0));

    /* ---------------- infinito forjado: cuerpo sólido, simétrico, nace de los arcos ---------------- */
    function lem(t0, t1, N) { var o = "", z, tt, qq; for (z = 0; z <= N; z++) { tt = t0 + (t1 - t0) * z / N; qq = 1 + Math.sin(tt) * Math.sin(tt); o += (z ? "L" : "M") + n1(410 + 120 * Math.cos(tt) / qq) + " " + n1(58 + 120 * Math.sin(tt) * Math.cos(tt) / qq); } return o; }
    var L = lem(0, 2 * Math.PI, 144) + "Z";
    function lemP(t) { var q = 1 + Math.sin(t) * Math.sin(t); return [410 + 120 * Math.cos(t) / q, 58 + 120 * Math.sin(t) * Math.cos(t) / q]; }
    function lemN(t) { var a = lemP(t - 0.01), b = lemP(t + 0.01), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l; return ny > 0 ? [-nx, -ny] : [nx, ny]; }
    /* reflejo especular que sigue el borde superior del tubo, más fino donde la curva gira */
    function hl(t0, t1, N) {
      var o = "", z, t, t2, p, n, p2, n2, k;
      for (z = 0; z < N; z++) {
        t = t0 + (t1 - t0) * z / N; t2 = t0 + (t1 - t0) * (z + 1) / N; p = lemP(t); n = lemN(t); p2 = lemP(t2); n2 = lemN(t2); k = -(n[1] + n2[1]) / 2;
        if (k < 0.3) continue;
        o += '<path d="M' + PT([p[0] + n[0] * 7, p[1] + n[1] * 7]) + "L" + PT([p2[0] + n2[0] * 7, p2[1] + n2[1] * 7]) + '" stroke="#fff" stroke-opacity="' + (0.9 * k).toFixed(2) + '" stroke-width="' + (3.4 * k).toFixed(1) + '" stroke-linecap="round"/>';
      }
      return o;
    }
    function tube(d, t0, t1, N) {
      return '<path d="' + d + '" stroke="#1c0f4a" stroke-width="27" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="' + d + '" stroke="url(#abT)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="' + d + '" stroke="#1c0a52" stroke-opacity=".7" stroke-width="8.4" stroke-linecap="round" stroke-linejoin="round"/>'
        + '<path d="' + d + '" stroke="url(#abCh)" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/>' + hl(t0, t1, N);
    }
    var OV = lem(4.712 - 0.55, 4.712 + 0.55, 24);
    /* trayectoria continua; en el cruce se vuelve a pintar solo la rama superior, con sombra de contacto enmascarada */
    var inf = '<path d="' + L + '" stroke="#1a0a40" stroke-opacity=".38" stroke-width="29" stroke-linejoin="round" transform="translate(0 7)"/>' + tube(L, 0, 2 * Math.PI, 110)
      + '<g clip-path="url(#abXc)"><g mask="url(#abXm)"><path d="' + OV + '" stroke="#12063a" stroke-opacity=".6" stroke-width="30" stroke-linecap="round" transform="translate(0 5)"/></g>'
      + tube(OV, 4.712 - 0.55, 4.712 + 0.55, 24) + "</g>";

    /* ---------------- panel del grado III, tallado en la clave ---------------- */
    var II = function (x) { return '<path d="M' + (x - 6.5) + ' 699H' + (x + 6.5) + 'V703.5H' + (x + 3.4) + 'V728.5H' + (x + 6.5) + 'V733H' + (x - 6.5) + 'V728.5H' + (x - 3.4) + 'V703.5H' + (x - 6.5) + 'Z"/>'; };
    var plate = '<path d="' + pn + '" fill="url(#abPl)"/><path d="' + pn + '" stroke="#cdb4ff" stroke-opacity=".85" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<g fill="#8b20ff" fill-opacity=".55" stroke="#8b20ff" stroke-opacity=".5" stroke-width="3.6" transform="translate(410 715) scale(1) translate(-410 -715)">' + II(382) + II(410) + II(438) + '</g><g fill="#fbf6ff" transform="translate(410 715) scale(1) translate(-410 -715)">' + II(382) + II(410) + II(438) + "</g>";

    /* ---------------- cristal dimensional: sale de la clave y lo sujetan dos garras que nacen de ella ---------------- */
    var T = [410, 560], Lw = [366, 652], B = [410, 776], Rw = [454, 652], Mc = [410, 640];
    function tri(a, b, c, f, op) { return '<path d="M' + PT(a) + "L" + PT(b) + "L" + PT(c) + 'Z" fill="url(#' + f + ')"' + (op ? ' fill-opacity="' + op + '"' : "") + "/>"; }
    var crystal = '<ellipse cx="410" cy="668" rx="112" ry="134" fill="url(#abCg)"/>'
      + tri(T, Lw, Mc, "abF1", 0.96) + tri(T, Rw, Mc, "abF2", 0.92) + tri(Lw, B, Mc, "abF3", 0.9) + tri(Rw, B, Mc, "abF4", 0.92)
      + '<path d="M410 560L388 606L410 622Z" fill="#fff" fill-opacity=".45"/><path d="M388 606L366 652L410 640L410 622Z" fill="#fff" fill-opacity=".18"/><path d="M432 606L454 652L410 640L410 622Z" fill="#6a1fe0" fill-opacity=".24"/>'
      + '<path d="M388 700L410 776L410 640Z" fill="#1a0a5a" fill-opacity=".3"/><path d="M432 700L410 776L410 640Z" fill="#0e0530" fill-opacity=".28"/>'
      + '<path d="M410 590L384 652L410 748L436 652Z" fill="url(#abIc)" fill-opacity=".5"/><path d="M410 590L384 652L410 640Z" fill="#fff" fill-opacity=".38"/><path d="M410 640L436 652L410 748Z" fill="#ff6bd6" fill-opacity=".22"/>'
      + '<path d="M' + PT(T) + "L" + PT(Lw) + "L" + PT(B) + "L" + PT(Rw) + 'Z" stroke="#fff" stroke-opacity=".6" stroke-width="1.8" stroke-linejoin="round"/>'
      + '<path d="M410 560L410 776M366 652L454 652M366 652L410 640L454 652" stroke="#fff" stroke-opacity=".28" stroke-width="1"/>'
      + '<path d="M366 652L410 560" stroke="#fff" stroke-opacity=".85" stroke-width="2"/><path d="M454 652L410 776" stroke="#ff9be8" stroke-opacity=".5" stroke-width="1.6"/><path d="M376 644L398 588" stroke="#fff" stroke-opacity=".85" stroke-width="3" stroke-linecap="round"/>'
      + '<ellipse cx="410" cy="664" rx="34" ry="58" fill="url(#abCo)"/><path d="M410 614Q425 662 410 714Q395 662 410 614Z" fill="#fff" fill-opacity=".92"/><circle cx="410" cy="664" r="6" fill="#fff"/>';
    /* órbita diagonal parcial (fuera de la foto) */
    var orb = "", oa = [], os, od;
    for (j = 0; j <= 30; j++) oa.push(ellP(302, 346, 46, 196 + j * 4));
    for (j = 0; j < 30; j += 2) { os = Math.sin(Math.PI * (j + 1) / 30); od = "M" + PT(oa[j]) + "L" + PT(oa[j + 1]) + "L" + PT(oa[j + 2]); orb += '<path d="' + od + '" stroke="#b45cff" stroke-opacity="' + (os * 0.3).toFixed(2) + '" stroke-width="8" stroke-linecap="round"/><path d="' + od + '" stroke="#fff" stroke-opacity="' + (0.2 + os * 0.7).toFixed(2) + '" stroke-width="' + (1.2 + os * 2.2).toFixed(1) + '" stroke-linecap="round"/>'; }

    var spk = frSpark(80, 3, 3.2, "#fff", 0) + frSpark(24, 142, 2.2, "#ff9be8", 0) + frSpark(136, 144, 2.2, "#fff", 0);
    var defs2 = "<defs>" + clips + '<clipPath id="abXc"><circle cx="410" cy="58" r="46"/></clipPath>' + '<mask id="abXm" maskUnits="userSpaceOnUse" x="340" y="0" width="140" height="120"><circle cx="410" cy="58" r="44" fill="url(#abXg)"/></mask>'
      + '<mask id="abKm" maskUnits="userSpaceOnUse" x="200" y="640" width="420" height="200"><rect x="200" y="640" width="420" height="200" fill="url(#abKf)"/></mask></defs>';
    var front = defs + defs2 + '<g transform="translate(-2.98 2.08) scale(.2024)" fill="none">'
      + '<g transform="translate(410 756) scale(.78) translate(-410 -560)">' + crystal + "</g>"
      + clawsS + hornsL + hornsU + chamber + cur + bezel + ringS + inl + ksS + engr + plate + orb + inf + "</g>" + spk;
    return [back, front];
  } });
