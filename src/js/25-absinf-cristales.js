  /* ---------- Absoluto Infinito · componente 3: cristales ornamentales del infinito ----------
     Una misma pieza cristalina vertical que atraviesa por detrás el cruce del infinito: arriba una espina de amatista oscura de lados
     cóncavos con dos facetas luminosas siguiendo sus bordes; abajo una punta de lanza más luminosa con núcleo lavanda. Van detrás
     del infinito y delante de la estructura. Solo vector, con degradados multidireccionales y transparencias; sin contornos gruesos.
     Coordenadas de la referencia (cx,cy = cruce del infinito); K es la compresión radial del marco. */
  function abCristales(cx, cy, K) {
    K = K || 1;
    var CV = { d: "#24004D", p: "#45008F", e: "#8500FF", a: "#AC42FF", l: "#D69AFF", w: "#F9E9FF" };
    var id = 0, defs = "";
    function f(v) { return Math.round(v * 10) / 10; }
    function P(p) { return f(p[0]) + " " + f(p[1]); }
    function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join(""); }
    function lin(x1, y1, x2, y2, st) { var g = "abc" + (id++); defs += '<linearGradient id="' + g + '" gradientUnits="userSpaceOnUse" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + stops(st) + "</linearGradient>"; return "url(#" + g + ")"; }
    function rad(cx2, cy2, rx, ry, st) { var g = "abc" + (id++); defs += '<radialGradient id="' + g + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(' + cx2 + " " + cy2 + ") scale(" + rx + " " + ry + ')">' + stops(st) + "</radialGradient>"; return "url(#" + g + ")"; }
    function pth(d, fill, op, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (op != null ? ' fill-opacity="' + op + '"' : "") + (extra || "") + "/>"; }
    function stk(d, col, w, op) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '" stroke-linecap="round" stroke-linejoin="round"/>'; }

    /* ---- cristal superior: punta de lanza de amatista oscura (paleta propia: sombras #16002E, #290052, #47008C, #7900DA, reflejos #C584FF) ---- */
    var apexY = 604 - (333 + 191 * K) - 36, sy = (cy - apexY) / 132;
    var U = { s: "#170038", d: "#290062", a: "#4200A0", e: "#6800E8", v: "#8A29FF", r: "#B878FF", w: "#F4E6FF" };
    /* contorno normalizado 100x100 (sección superior): M50 0 C35 36 20 92 0 100 / aristas M50 37 C36 58 20 98 0 100, adaptado a 124 x 70 */
    function nx(x) { return (x - 50) * 1.24; }
    function ny(y) { return -132 + y * 0.7; }
    function NP(a, b) { return P([nx(a), ny(b)]); }
    var AP = [0, -132], L = [nx(0), ny(100)], R = [nx(100), ny(100)], B = [0, -2], V = [0, ny(37)];
    var oL = "C" + NP(35, 36) + " " + NP(20, 92) + " " + NP(0, 100), oR = "C" + NP(65, 36) + " " + NP(80, 92) + " " + NP(100, 100);
    var aL = "C" + NP(36, 58) + " " + NP(20, 98) + " " + NP(0, 100), aR = "C" + NP(64, 58) + " " + NP(80, 98) + " " + NP(100, 100);
    var aLr = "C" + NP(20, 98) + " " + NP(36, 58) + " " + P(V), aRr = "C" + NP(80, 98) + " " + NP(64, 58) + " " + P(V);
    var body = "M" + P(AP) + oL + "C" + P([-44, -50]) + " " + P([-16, -22]) + " " + P(B) + "C" + P([16, -22]) + " " + P([44, -50]) + " " + P(R) + "C" + NP(80, 92) + " " + NP(65, 36) + " " + P(AP) + "Z";
    var up = pth(body, lin(0, -132, 0, -2, [[0, U.a], [0.35, "#4a02b0"], [0.7, U.d], [1, U.s]]));
    up += pth(body, lin(-60, -70, 60, -70, [[0, U.a, 0.7], [0.35, U.d, 0], [0.65, U.d, 0], [1, U.a, 0.5]]));
    up += pth(body, rad(0, -62, 30, 46, [[0, U.v, 0.7], [0.45, U.e, 0.4], [1, U.a, 0]]));
    /* luz violeta difusa a lo largo del eje y variaciones tonales internas */
    up += pth(body, rad(0, -62, 15, 62, [[0, U.v, 0.4], [0.6, U.e, 0.15], [1, U.e, 0]]));
    up += pth(body, rad(-20, -48, 20, 22, [[0, U.a, 0.4], [1, U.a, 0]]));
    up += pth(body, rad(18, -78, 16, 20, [[0, U.s, 0.55], [1, U.s, 0]]));
    up += pth(body, rad(14, -40, 18, 16, [[0, U.e, 0.18], [1, U.e, 0]]));
    up += pth(body, rad(-8, -30, 14, 18, [[0, U.e, 0.22], [1, U.e, 0]]));
    up += pth(body, rad(24, -56, 14, 12, [[0, U.a, 0.3], [1, U.a, 0]]));
    up += pth(body, rad(-26, -70, 12, 10, [[0, U.s, 0.45], [1, U.s, 0]]));
    up += pth(body, rad(6, -88, 10, 14, [[0, U.e, 0.2], [1, U.e, 0]]));
    up += pth(body, rad(-22, -36, 16, 20, [[0, "#3a14d8", 0.3], [1, "#3a14d8", 0]]));
    up += pth(body, rad(20, -46, 14, 18, [[0, "#8a12c8", 0.22], [1, "#8a12c8", 0]]));
    up += pth(body, rad(4, -96, 16, 10, [[0, "#4a2cff", 0.2], [1, "#4a2cff", 0]]));
    up += pth(body, rad(0, -40, 46, 40, [[0, U.s, 0], [1, U.s, 0.5]]));
    /* facetas laterales curvas: anchas junto a la punta, se afinan hasta los extremos; luminosas cerca del vértice central y oscuras hacia los lados */
    var fL = "M" + P(AP) + oL + aLr + "Z", fR = "M" + P(AP) + "C" + NP(65, 36) + " " + NP(80, 92) + " " + P(R) + aRr + "Z";
    up += pth(fL, rad(0, -108, 62, 50, [[0, "#9d44ff"], [0.22, U.v], [0.5, U.e], [0.78, U.a], [1, U.d]]), 1);
    up += pth(fR, rad(0, -108, 62, 50, [[0, "#8f30ff"], [0.2, U.e], [0.45, "#5200c4"], [0.75, U.a], [1, U.d]]), 0.97);
    up += pth(fL, lin(-20, -128, -26, -76, [[0, U.r, 0.3], [0.6, U.v, 0.1], [1, U.e, 0]]));
    up += pth(fR, lin(24, -128, 30, -76, [[0, U.v, 0.35], [1, U.e, 0]]));
    up += pth(fL, lin(-30, -100, -52, -62, [[0, "#16002E", 0], [1, "#16002E", 0.6]]));
    up += pth(fR, lin(30, -100, 52, -62, [[0, "#16002E", 0], [1, "#16002E", 0.6]]));
    up += pth(fL, rad(-30, -86, 20, 16, [[0, U.e, 0.35], [1, U.e, 0]]));
    /* reflejo blanco vertical, estrecho y alargado, integrado en las facetas */
    up += pth("M0 -131.5L5.2 -108L-5.2 -108Z", lin(0, -132, 0, -106, [[0, U.w, 0.95], [0.18, U.w, 0.7], [0.5, U.r, 0.4], [1, U.v, 0.05]]));
    up += '<ellipse cx="0" cy="-116" rx="3.2" ry="15" fill="' + rad(0, -116, 3.2, 15, [[0, U.w, 1], [0.3, U.w, 0.7], [0.65, U.r, 0.3], [1, U.v, 0]]) + '"/>';
    /* aristas interiores: realce suave que se desvanece hacia los extremos */
    up += stk("M" + P(V) + aL, lin(0, -106, -62, -62, [[0, U.w, 0.85], [0.4, U.r, 0.55], [0.75, U.v, 0.3], [1, U.e, 0]]), 1.7, 1) + stk("M" + P([0, -104]) + aL.replace(/^C/, "C"), lin(0, -104, -62, -60, [[0, U.e, 0.5], [1, U.e, 0]]), 2.6, 1);
    up += stk("M" + P(V) + aR, lin(0, -106, 62, -62, [[0, U.w, 0.7], [0.4, U.r, 0.45], [0.75, U.v, 0.25], [1, U.e, 0]]), 1.4, 1);
    /* destello central: haz vertical que se apaga hacia ambos lados, halo violeta eléctrico y núcleo elíptico blanco */
    up += '<ellipse cx="0" cy="-62" rx="3" ry="50" fill="' + rad(0, -62, 3, 50, [[0, U.r, 0.3], [0.55, U.v, 0.12], [1, U.e, 0]]) + '"/>';
    up += '<ellipse cx="0" cy="-60" rx="1.1" ry="34" fill="' + rad(0, -60, 1.1, 34, [[0, "#fff", 0.7], [0.4, U.r, 0.3], [1, U.r, 0]]) + '"/>';
    up += '<ellipse cx="0" cy="-60" rx="14" ry="18" fill="' + rad(0, -60, 14, 18, [[0, U.v, 1], [0.5, U.e, 0.55], [1, U.e, 0]]) + '"/>';
    up += '<ellipse cx="0" cy="-60" rx="2.4" ry="4.9" fill="' + rad(0, -60, 2.4, 4.9, [[0, "#fff"], [0.35, "#fff", 0.85], [0.7, U.r, 0.4], [1, U.e, 0]]) + '"/>';
    /* sombra de contacto con el infinito */
    up += pth("M-70 -64L70 -64L70 4L-70 4Z", lin(0, -52, 0, 2, [[0, "#0a0020", 0], [1, "#0a0020", 0.75]]));

    /* ---- cristal inferior: reconstruido. Silueta de laterales cóncavos que bajan en curva hasta una punta; las alas superiores se pierden bajo los lóbulos.
       Paleta propia: #100025 sombras, #28005B facetas exteriores, #5800B8 transiciones, #8900FF energía, #BA57FF luz, #E7ADFF reflejos, #FFF solo el núcleo ---- */
    var Q = { s: "#100025", d: "#28005B", t: "#5800B8", e: "#8900FF", l: "#BA57FF", r: "#E7ADFF" };
    var tipY = 604 - 333 + 27, sl = (tipY - cy) / 114;
    var TP = [0, 114], IT = [0, 101];
    /* contorno exterior (mitad izquierda + espejo): alas redondeadas bajo los lóbulos y laterales cóncavos hasta la punta */
    var outline = "M0 12C-14 28 -36 44 -54 54C-38 66 -10 96 0 114C10 96 38 66 54 54C36 44 14 28 0 12Z";
    var inner = "M0 12C-12 28 -30 44 -40 55C-26 62 -5 88 0 101C5 88 26 62 40 55C30 44 12 28 0 12Z";
    var lo = pth(outline, lin(0, 12, 0, 114, [[0, Q.s], [0.3, "#1f0046"], [0.7, "#1a0038"], [1, "#2a0062"]]));
    /* reflejos eléctricos sutiles sobre las facetas exteriores */
    lo += pth(outline, lin(-46, 60, 0, 112, [[0, Q.e, 0.0], [0.45, Q.e, 0.12], [1, Q.e, 0.18]]));
    lo += pth(outline, lin(46, 60, 0, 112, [[0, Q.e, 0.0], [0.45, Q.e, 0.1], [1, Q.e, 0.16]]));
    /* cuerpo luminoso: muy oscuro arriba, violeta eléctrico intenso al centro, concentración lavanda abajo */
    lo += pth(inner, lin(0, 12, 0, 101, [[0, Q.s], [0.28, Q.d], [0.5, Q.t], [0.72, Q.e], [0.92, "#a145f5"], [1, Q.t]]));
    lo += pth(inner, rad(0, 62, 30, 34, [[0, Q.e, 0.95], [0.55, Q.e, 0.45], [1, Q.e, 0]]));
    lo += pth(inner, rad(0, 82, 28, 28, [[0, Q.r, 0.6], [0.4, Q.l, 0.5], [1, Q.l, 0]]));
    lo += pth(inner, rad(-13, 76, 10, 12, [[0, Q.l, 0.35], [1, Q.l, 0]]));
    lo += pth(inner, rad(15, 72, 11, 10, [[0, Q.d, 0.45], [1, Q.d, 0]]));
    lo += pth(inner, rad(8, 88, 8, 8, [[0, Q.e, 0.4], [1, Q.e, 0]]));
    lo += pth(inner, rad(-6, 44, 10, 8, [[0, Q.e, 0.3], [1, Q.e, 0]]));
    lo += pth(inner, rad(-14, 50, 12, 14, [[0, Q.l, 0.3], [1, Q.l, 0]]));
    lo += pth(inner, lin(-40, 0, 40, 0, [[0, Q.d, 0.8], [0.3, Q.d, 0], [0.7, Q.d, 0], [1, Q.d, 0.8]]));
    lo += pth(inner, lin(0, 12, 0, 46, [[0, Q.s, 0.9], [1, Q.s, 0]]));
    lo += stk(inner, Q.e, 7, 0.14) + stk(inner, Q.l, 3.2, 0.12);
    /* aristas interiores luminosas que convergen en V (se desvanecen hacia los extremos) */
    lo += stk("M-40 55C-26 62 -5 88 0 101", lin(-40, 55, 0, 101, [[0, Q.l, 0], [0.4, Q.r, 0.8], [1, "#fff", 1]]), 2.6, 0.45);
    lo += stk("M40 55C26 62 5 88 0 101", lin(40, 55, 0, 101, [[0, Q.l, 0], [0.4, Q.r, 0.8], [1, "#fff", 1]]), 2.6, 0.45);
    lo += stk("M-40 55C-26 62 -5 88 0 101", lin(-40, 55, 0, 101, [[0, Q.l, 0], [0.35, Q.r, 0.9], [0.8, "#fff", 1], [1, "#fff", 1]]), 1.3, 1);
    lo += stk("M40 55C26 62 5 88 0 101", lin(40, 55, 0, 101, [[0, Q.l, 0], [0.35, Q.r, 0.9], [0.8, "#fff", 1], [1, "#fff", 1]]), 1.3, 1);
    /* vértice luminoso de la V */
    lo += pth(inner, rad(-17, 62, 7, 4, [[0, Q.r, 0.35], [1, Q.l, 0]]));
    lo += pth(inner, rad(19, 66, 6, 5, [[0, Q.l, 0.4], [1, Q.l, 0]]));
    lo += pth(inner, rad(-6, 92, 5, 7, [[0, Q.d, 0.4], [1, Q.d, 0]]));
    lo += pth(inner, rad(11, 52, 8, 3, [[0, Q.r, 0.3], [1, Q.r, 0]]));
    lo += pth(inner, rad(-22, 57, 5, 3, [[0, Q.d, 0.4], [1, Q.d, 0]]));
    lo += '<ellipse cx="0" cy="107" rx="0.7" ry="7" fill="' + rad(0, 107, 0.7, 7, [[0, Q.l, 0.9], [1, Q.l, 0]]) + '"/>';
    lo += '<ellipse cx="0" cy="99" rx="5.5" ry="8" fill="' + rad(0, 99, 5.5, 8, [[0, "#fff", 0.9], [0.3, Q.r, 0.6], [0.65, Q.l, 0.2], [1, Q.e, 0]]) + '"/>';
    /* destello: concentración de luz difuminada (núcleo pequeño, halo eléctrico, prolongaciones verticales y reflejos horizontales tenues) */
    lo += '<ellipse cx="0" cy="60" rx="14" ry="18" fill="' + rad(0, 60, 15, 19, [[0, Q.l, 0.95], [0.4, Q.e, 0.6], [1, Q.e, 0]]) + '"/>';
    lo += '<ellipse cx="0" cy="48" rx="1.8" ry="15" fill="' + rad(0, 48, 1.8, 15, [[0, "#fff", 0.8], [0.5, Q.r, 0.35], [1, Q.r, 0]]) + '"/>';
    lo += '<ellipse cx="0" cy="80" rx="1.8" ry="22" fill="' + rad(0, 80, 1.8, 22, [[0, "#fff", 0.85], [0.55, Q.r, 0.4], [1, Q.r, 0]]) + '"/>';
    lo += '<ellipse cx="0" cy="60" rx="9" ry="1.1" fill="' + rad(0, 60, 9, 1.1, [[0, Q.r, 0.5], [1, Q.r, 0]]) + '"/>';
    lo += '<ellipse cx="0" cy="60" rx="3.8" ry="5.8" fill="' + rad(0, 60, 3.8, 5.8, [[0, "#fff"], [0.55, "#fff", 0.95], [0.8, Q.r, 0.45], [1, Q.l, 0]]) + '"/>';
    /* reflejo eléctrico muy tenue en el borde inferior de las facetas exteriores y sombra de contacto bajo los lóbulos */
    lo += stk("M-46 58C-38 66 -10 96 0 114", Q.e, 0.9, 0.18) + stk("M46 58C38 66 10 96 0 114", Q.e, 0.9, 0.18);
    lo += pth("M-80 -10L80 -10L80 40L-80 40Z", lin(0, -8, 0, 40, [[0, "#0a0020", 0.8], [1, "#0a0020", 0]]));

    /* energía viva (fase 9.5): destellos centrales suplementarios, opacidad animada por abAnim (en reposo 0 = cristal aprobado) */
    function cg(nm, x) { return '<g data-cr="' + nm + '" opacity="0">' + x + "</g>"; }
    up += cg("sup", '<ellipse cx="0" cy="-60" rx="20" ry="28" fill="' + rad(0, -60, 20, 28, [[0, U.v, 0.85], [0.5, U.e, 0.46], [1, U.e, 0]]) + '"/>' +
      '<ellipse cx="0" cy="-60" rx="2.2" ry="38" fill="' + rad(0, -60, 2.2, 38, [[0, U.r, 0.85], [0.5, U.v, 0.31], [1, U.v, 0]]) + '"/>' +
      '<ellipse cx="0" cy="-60" rx="3.6" ry="6.5" fill="' + rad(0, -60, 3.6, 6.5, [[0, "#fff", 0.9], [0.5, U.r, 0.62], [1, U.v, 0]]) + '"/>');
    lo += cg("inf", '<ellipse cx="0" cy="66" rx="20" ry="30" fill="' + rad(0, 66, 20, 30, [[0, Q.l, 0.85], [0.5, Q.e, 0.46], [1, Q.e, 0]]) + '"/>' +
      '<ellipse cx="0" cy="80" rx="2.2" ry="38" fill="' + rad(0, 80, 2.2, 38, [[0, Q.r, 0.85], [0.5, Q.l, 0.31], [1, Q.l, 0]]) + '"/>' +
      '<ellipse cx="0" cy="62" rx="3.6" ry="6.5" fill="' + rad(0, 62, 3.6, 6.5, [[0, "#fff", 0.9], [0.5, Q.r, 0.62], [1, Q.l, 0]]) + '"/>');
    var out = '<g transform="translate(' + f(cx) + " " + f(cy) + ')"><g transform="scale(1 ' + sy.toFixed(3) + ')">' + up + '</g><g transform="scale(1 ' + sl.toFixed(3) + ')">' + lo + "</g></g>";
    return { defs: "<defs>" + defs + "</defs>", body: out };
  }
