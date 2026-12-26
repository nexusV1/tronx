  /* ---------- Absoluto Infinito · componente 4: cristal dimensional inferior ----------
     Amatista cósmica de rombo vertical alargado (≈13 % x 32 % del diámetro exterior), simétrica respecto al eje del infinito.
     Nueve facetas triangulares independientes que comparten vértices (cada una es un <g data-facet> reutilizable para la futura
     fragmentación/órbita): 2 exteriores superiores, 2 interiores superiores, 1 central, 2 interiores inferiores y 2 exteriores inferiores.
     Coordenadas de la referencia; cx = eje vertical; K = compresión radial del marco (solo afecta a la parte por debajo del aro). */
  function abGranCristal(cx, K) {
    K = K || 1;
    var Q = { s: "#310078", d: "#5800C9", e: "#8300FF", a: "#A74AFF", l: "#CA92FF", w: "#F1DFFF" };
    var id = 0, defs = "";
    function f(v) { return Math.round(v * 10) / 10; }
    function Y(y) { return y <= 937 ? y : 937 + (y - 937) * K; }
    function V(x, y) { return [cx + x, Y(y)]; }
    function P(p) { return f(p[0]) + " " + f(p[1]); }
    function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join(""); }
    function lin(a, b, st) { var g = "abg" + (id++); defs += '<linearGradient id="' + g + '" gradientUnits="userSpaceOnUse" x1="' + f(a[0]) + '" y1="' + f(a[1]) + '" x2="' + f(b[0]) + '" y2="' + f(b[1]) + '">' + stops(st) + "</linearGradient>"; return "url(#" + g + ")"; }
    function rad(c, rx, ry, st) { var g = "abg" + (id++); defs += '<radialGradient id="' + g + '" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(' + f(c[0]) + " " + f(c[1]) + ") scale(" + rx + " " + ry + ')">' + stops(st) + "</radialGradient>"; return "url(#" + g + ")"; }
    function tri(a, b, c) { return "M" + P(a) + "L" + P(b) + "L" + P(c) + "Z"; }
    function line(a, b, col, w, op) { return '<path d="M' + P(a) + "L" + P(b) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '" stroke-linecap="round"/>'; }
    function ell(c, rx, ry, st) { return '<ellipse cx="' + f(c[0]) + '" cy="' + f(c[1]) + '" rx="' + rx + '" ry="' + ry + '" fill="' + rad(c, rx, ry, st) + '"/>'; }

    /* vértices compartidos (sección horizontal máxima al 44 % de la altura) */
    var T = V(0, 885), Lc = V(-63, 1026), Rc = V(63, 1026), Li = V(-45, 1026), Ri = V(45, 1026), M = V(0, 1026), A = V(0, 956), Bt = V(0, 1205);
    var sil = "M" + P(T) + "L" + P(Rc) + "L" + P(Bt) + "L" + P(Lc) + "Z";
    var bl = "abg" + (id++);
    defs += '<filter id="' + bl + '" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.6"/></filter>';

    /* sombra de contacto sobre la estructura metálica */
    var sh = '<path d="' + sil + '" fill="#06001a" fill-opacity=".22" transform="translate(0 3)"/>';
    sh += ell(V(0, 1040), 108, 150, [[0, "#06001a", 0.3], [0.6, "#0b0030", 0.15], [1, "#0b0030", 0]]);
    sh += '<path d="' + sil + '" fill="none" stroke="#8300FF" stroke-width="9" stroke-opacity=".3" stroke-linejoin="round"/>';
    sh += ell(V(0, 1196), 12, 20, [[0, "#8300FF", 0.5], [1, "#8300FF", 0]]) + ell(V(0, 888), 8, 14, [[0, "#8300FF", 0.4], [1, "#8300FF", 0]]);
    /* subcapa que evita rendijas entre facetas */
    sh += '<path d="' + sil + '" fill="#4a00b0"/>';

    /* utilidades de capas (todo se recorta a la propia faceta) */
    function poly(pts, fill, extra) { return '<path d="M' + pts.map(P).join("L") + 'Z" fill="' + fill + '"' + (extra || "") + "/>"; }
    function curve(d, fill, extra) { return '<path d="' + d + '" fill="' + fill + '"' + (extra || "") + "/>"; }
    function bl_(x) { return '<g filter="url(#' + bl + ')">' + x + "</g>"; }
    function edge(a, b, st, w) { return '<path d="M' + P(a) + "L" + P(b) + '" fill="none" stroke="' + lin(a, b, st) + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
    var fc = "";
    function facet(name, a, b, c, layers) {
      var cid = "abg" + (id++), d = tri(a, b, c);
      defs += '<clipPath id="' + cid + '"><path d="' + d + '"/></clipPath>';
      fc += '<g data-facet="' + name + '" clip-path="url(#' + cid + ')">' + layers + "</g>";
    }
    var W = "#FFFFFF";
    function base(a, b, c, fill) { return '<path d="' + tri(a, b, c) + '" fill="' + fill + '"/>'; }
    var v = V;

    /* ---- superiores exteriores (finas) ---- */
    facet("ext-sup-izq", T, Lc, Li,
      base(T, Lc, Li, lin(T, Lc, [[0, "#F1DFFF"], [0.45, "#C58CFF"], [1, "#6A2CC8"]])) +
      ell(v(-46, 1000), 8, 30, [[0, W, 0.35], [1, W, 0]]) + ell(v(-8, 905), 5, 22, [[0, W, 0.6], [1, W, 0]]));
    facet("ext-sup-der", T, Rc, Ri,
      base(T, Rc, Ri, lin(T, Rc, [[0, "#EBD6FF"], [0.4, "#B866FF"], [1, "#7A10F0"]])) +
      ell(v(50, 990), 6, 36, [[0, "#CA92FF", 0.55], [1, "#CA92FF", 0]]) + ell(v(8, 905), 4, 20, [[0, W, 0.45], [1, W, 0]]));

    /* ---- superior interior izquierda: foco de luz blanca y lavanda junto al eje ---- */
    facet("int-sup-izq", T, Li, A,
      base(T, Li, A, lin(v(-1, 950), v(-45, 1000), [[0, "#F6EBFF"], [0.35, "#D9B2FF"], [0.75, "#A468F0"], [1, "#6A22C8"]])) +
      base(T, Li, A, lin(T, v(-30, 1026), [[0, W, 0.75], [0.45, W, 0.12], [1, "#4a14a0", 0.35]])) +
      bl_(ell(v(-6, 945), 14, 58, [[0, W, 0.9], [0.5, "#F1DFFF", 0.4], [1, "#F1DFFF", 0]]) +
          poly([v(-4, 900), v(-1, 905), v(-30, 1010), v(-36, 1012)], lin(v(-2, 900), v(-33, 1012), [[0, W, 0.85], [0.6, W, 0.45], [1, W, 0]])) +
          ell(v(-22, 985), 12, 14, [[0, "#ff9ae8", 0.4], [1, "#ff9ae8", 0]]) + ell(v(-14, 930), 7, 12, [[0, "#ffb8f0", 0.3], [1, "#ffb8f0", 0]])) +
      ell(v(-43, 1022), 14, 22, [[0, "#4a14a0", 0.55], [1, "#4a14a0", 0]]) +
      ell(v(-24, 955), 4, 25, [[0, W, 0.45], [1, W, 0]]) + ell(v(-5, 975), 5, 38, [[0, W, 0.8], [1, W, 0]]) + ell(v(-18, 940), 5, 14, [[0, "#E2B4FF", 0.55], [1, "#E2B4FF", 0]]) + ell(v(-30, 998), 5, 5, [[0, "#ffa8ee", 0.45], [1, "#ffa8ee", 0]]));

    /* ---- superior interior derecha: violeta eléctrico, oscuro junto al vértice central ---- */
    facet("int-sup-der", T, Ri, A,
      base(T, Ri, A, lin(T, v(45, 1026), [[0, "#D2A6FF"], [0.25, "#9A3CFF"], [0.6, "#8300FF"], [1, "#4a00b8"]])) +
      poly([v(2, 935), v(45, 1026), v(16, 1026)], lin(v(2, 935), v(45, 1026), [[0, "#1c0060", 0.7], [0.6, "#2a0082", 0.6], [1, "#3a0098", 0.15]])) +
      bl_(ell(v(26, 995), 16, 34, [[0, "#a02cff", 0.9], [1, "#a02cff", 0]]) +
          ell(v(5, 950), 12, 16, [[0, "#26007a", 0.75], [1, "#26007a", 0]]) +
          poly([v(3, 905), v(10, 912), v(46, 1022), v(30, 1022)], lin(v(6, 905), v(40, 1022), [[0, "#2a0082", 0], [0.4, "#3a0098", 0.6], [1, "#2a0082", 0.1]])) +
          ell(v(10, 925), 4, 16, [[0, "#E2C4FF", 0.5], [1, "#E2C4FF", 0]])));

    /* ---- central: triángulo lavanda -> violeta, sin contornos ---- */
    facet("central", A, Li, Ri,
      base(A, Li, Ri, lin(Li, Ri, [[0, "#EBD6FF"], [0.42, "#BC82FF"], [0.58, "#9A44FF"], [1, "#6A1CE8"]])) +
      base(A, Li, Ri, lin(A, M, [[0, "#3a0098", 0.35], [0.5, "#3a0098", 0], [1, W, 0.3]])) +
      bl_(ell(v(-22, 1010), 14, 10, [[0, W, 0.4], [1, W, 0]]) + ell(v(24, 1005), 12, 8, [[0, "#c04cff", 0.4], [1, "#c04cff", 0]])));

    /* ---- inferior izquierda: violetas profundos que se encienden hacia la punta ---- */
    facet("int-inf-izq", Li, M, Bt,
      base(Li, M, Bt, lin(v(-20, 1026), Bt, [[0, "#3A009E"], [0.35, "#5410D8"], [0.75, "#7E3CF4"], [1, "#C9A0FF"]])) +
      bl_(ell(v(-24, 1060), 12, 26, [[0, "#7a22ff", 0.55], [1, "#7a22ff", 0]]) + ell(v(-10, 1100), 10, 24, [[0, "#2a0078", 0.5], [1, "#2a0078", 0]]) +
          poly([v(-26, 1030), v(-18, 1030), v(-4, 1150), v(-9, 1170)], lin(v(-22, 1030), v(-6, 1160), [[0, W, 0], [0.5, "#CFA6FF", 0.3], [1, W, 0.12]])) +
          poly([v(-12, 1040), v(-8, 1040), v(-2, 1120), v(-6, 1120)], lin(v(-10, 1040), v(-4, 1120), [[0, W, 0], [0.5, "#E5D0FF", 0.3], [1, W, 0]])) +
          ell(v(-4, 1165), 8, 30, [[0, "#E8D2FF", 0.55], [1, "#E8D2FF", 0]])));

    /* ---- inferior derecha: gran refracción diagonal magenta / lavanda / blanca ---- */
    var rf = 'M' + P(v(40, 1030)) + 'C' + P(v(52, 1060)) + " " + P(v(36, 1110)) + " " + P(v(14, 1158)) + 'C' + P(v(9, 1176)) + " " + P(v(5, 1190)) + " " + P(v(2, 1198)) +
             'L' + P(v(0, 1198)) + 'C' + P(v(-3, 1150)) + " " + P(v(3, 1100)) + " " + P(v(9, 1066)) + 'C' + P(v(22, 1046)) + " " + P(v(30, 1036)) + " " + P(v(40, 1030)) + "Z";
    var rf2 = 'M' + P(v(22, 1040)) + 'C' + P(v(30, 1072)) + " " + P(v(22, 1118)) + " " + P(v(10, 1176)) + 'L' + P(v(5, 1176)) + 'C' + P(v(12, 1130)) + " " + P(v(14, 1084)) + " " + P(v(14, 1050)) + "Z";
    facet("int-inf-der", M, Ri, Bt,
      base(M, Ri, Bt, lin(v(20, 1026), Bt, [[0, "#7A10F0"], [0.4, "#9A2CF4"], [0.8, "#B040F0"], [1, "#D6A0FF"]])) +
      bl_(ell(v(34, 1050), 14, 22, [[0, "#a824f0", 0.45], [1, "#a824f0", 0]]) + ell(v(6, 1070), 8, 24, [[0, "#4a00b8", 0.5], [1, "#4a00b8", 0]]) +
          curve(rf, lin(v(40, 1030), v(2, 1198), [[0, "#8F1FFF", 0.4], [0.25, "#D84CF0", 0.8], [0.5, "#EDA0FF", 0.85], [0.75, "#F6DCFF", 0.95], [1, W, 1]])) +
          curve(rf2, lin(v(22, 1040), v(7, 1176), [[0, "#ffd0f6", 0], [0.5, "#ffd0f6", 0.55], [1, W, 0.6]])) +
          poly([v(52, 1040), v(58, 1040), v(30, 1130), v(22, 1150), v(34, 1100)], lin(v(55, 1040), v(24, 1150), [[0, "#F1DFFF", 0], [0.5, "#F1DFFF", 0.4], [1, W, 0.7]])) +
          ell(v(24, 1135), 10, 30, [[0, W, 0.75], [0.5, "#F1DFFF", 0.3], [1, "#F1DFFF", 0]]) +
          ell(v(12, 1150), 13, 34, [[0, W, 0.85], [0.45, "#F1DFFF", 0.4], [1, "#F1DFFF", 0]]) +
          ell(v(38, 1035), 8, 6, [[0, W, 0.7], [1, W, 0]])));

    /* ---- inferiores exteriores: violeta profundo con aristas luminosas parciales ---- */
    facet("ext-inf-izq", Lc, Li, Bt,
      base(Lc, Li, Bt, lin(Lc, Bt, [[0, "#4A00AA"], [0.5, "#2c0070"], [1, "#4a14b8"]])) +
      ell(v(-52, 1040), 8, 24, [[0, "#9a5cf0", 0.5], [1, "#9a5cf0", 0]]) + ell(v(-14, 1170), 6, 30, [[0, "#b480ff", 0.4], [1, "#b480ff", 0]]));
    facet("ext-inf-der", Rc, Ri, Bt,
      base(Rc, Ri, Bt, lin(Rc, Bt, [[0, "#5A00C9"], [0.5, "#310078"], [1, "#5A1CC8"]])) +
      ell(v(52, 1040), 8, 24, [[0, "#c070f0", 0.5], [1, "#c070f0", 0]]) + ell(v(14, 1170), 6, 30, [[0, "#ffaaf0", 0.4], [1, "#ffaaf0", 0]]));

    /* ---- punta inferior: faceta triangular blanca que se funde en lavanda, magenta y violeta ---- */
    facet("punta", V(-30, 1120), V(30, 1120), Bt,
      poly([V(-30, 1120), V(30, 1120), Bt], lin(V(0, 1120), Bt, [[0, "#ff6fe8", 0], [0.35, "#E7A8FF", 0.45], [0.75, W, 0.9], [1, W, 1]])) +
      bl_(ell(v(0, 1180), 7, 22, [[0, W, 0.9], [1, W, 0]])));

    /* ---- pequeñas refracciones internas (facetillas nítidas de baja opacidad) ---- */
    fc += '<g data-fx="refracciones">' +
      poly([v(-20, 968), v(-9, 962), v(-14, 996)], "#fff", ' fill-opacity=".16"') + poly([v(14, 965), v(30, 1000), v(20, 1004)], "#C9A0FF", ' fill-opacity=".18"') +
      poly([v(-30, 1050), v(-22, 1046), v(-14, 1100), v(-20, 1104)], "#C9A0FF", ' fill-opacity=".13"') + poly([v(-8, 1110), v(-3, 1110), v(-6, 1160)], "#fff", ' fill-opacity=".14"') +
      poly([v(30, 1070), v(38, 1050), v(36, 1085)], "#fff", ' fill-opacity=".14"') + poly([v(40, 1045), v(52, 1040), v(46, 1060)], "#5a0fc0", ' fill-opacity=".25"') + "</g>";
    /* ---- aristas luminosas parciales (intensidad variable) y reflejos especulares ---- */
    var fx = "";
    fx += '<path d="' + sil + '" fill="none" stroke="#8F1FFF" stroke-width="3" stroke-opacity=".55" stroke-linejoin="round"/>';
    fx += edge(T, Li, [[0, W, 0.95], [0.5, "#F1DFFF", 0.7], [1, "#CA92FF", 0.25]], 1.2);
    fx += edge(Li, Bt, [[0, "#CA92FF", 0], [0.45, "#CA92FF", 0.35], [1, W, 0.8]], 0.9) + edge(Ri, Bt, [[0, "#E7A8FF", 0], [0.4, "#F1DFFF", 0.45], [1, W, 0.9]], 0.9);
    fx += edge(M, Bt, [[0, W, 0], [0.5, "#CA92FF", 0.2], [1, W, 0.6]], 0.7);
    fx += edge(T, Lc, [[0, W, 0.95], [0.5, "#F1DFFF", 0.5], [1, "#CA92FF", 0.15]], 1.3);
    fx += edge(T, Rc, [[0, "#F1DFFF", 0.8], [0.45, "#CA92FF", 0.55], [1, "#A74AFF", 0.2]], 1.1);
    fx += edge(Lc, Bt, [[0, "#CA92FF", 0.2], [0.55, "#E4CCFF", 0.35], [1, W, 0.9]], 1.2);
    fx += edge(Rc, Bt, [[0, "#CA92FF", 0.2], [0.5, "#F1DFFF", 0.45], [1, W, 0.95]], 1.2);
    fx += edge(Lc, Rc, [[0, W, 0.9], [0.28, "#CA92FF", 0.2], [0.5, W, 0.55], [0.72, "#CA92FF", 0.2], [1, W, 0.9]], 1.1);
    fx += ell(Lc, 10, 8, [[0, W, 0.95], [0.4, "#F1DFFF", 0.5], [1, "#8F1FFF", 0]]) + ell(Rc, 10, 8, [[0, W, 0.9], [0.4, "#F1DFFF", 0.5], [1, "#8F1FFF", 0]]);
    fx += edge(V(-40, 1030), V(-5, 1195), [[0, W, 0], [0.7, "#E4CCFF", 0.25], [1, W, 0.55]], 0.8);

    /* ---- núcleo: destello de cuatro puntas en el cruce de las cuatro caras ---- */
    var C = V(0, 1026), core = "";
    core += ell(C, 20, 20, [[0, "#B070FF", 0.5], [0.4, "#8300FF", 0.3], [1, "#8300FF", 0]]);
    core += ell(C, 1.3, 34, [[0, W, 0.95], [0.3, "#F1DFFF", 0.55], [1, "#F1DFFF", 0]]);
    core += ell(C, 44, 1.5, [[0, W, 0.95], [0.3, "#F1DFFF", 0.55], [1, "#F1DFFF", 0]]);
    core += ell(C, 7, 7, [[0, W, 0.9], [0.25, W, 0.7], [0.6, "#E2C4FF", 0.25], [1, "#CA92FF", 0]]);
    core += ell(C, 3, 3, [[0, W, 1], [1, W, 0.5]]);

    /* energía viva (fase 9.5): capas de luz interna, recortadas a la silueta; su opacidad la anima abAnim. En reposo (opacidad 0) el cristal es el aprobado */
    var cl = "abg" + (id++), en = "";
    defs += '<clipPath id="' + cl + '"><path d="' + sil + '"/></clipPath>';
    function ec(nm, x) { return '<g data-gc="' + nm + '" opacity="0">' + x + "</g>"; }
    en += ec("halo", ell(C, 42, 62, [[0, "#E26BFF", 0.95], [0.45, "#A12CFF", 0.62], [1, "#8300FF", 0]]) + ell(C, 20, 27, [[0, "#F1DFFF", 0.8], [1, "#CA92FF", 0]]) + ell(C, 30, 46, [[0, "#C25BFF", 0.55], [1, "#8300FF", 0]]));
    en += ec("sup", ell(V(0, 960), 31, 86, [[0, "#CFA0FF", 0.95], [0.5, "#B05CFF", 0.6], [1, "#8F1FFF", 0]]) + edge(V(0, 1026), T, [[0, "#F1DFFF", 0.95], [1, "#CA92FF", 0.22]], 1.6));
    en += ec("inf", ell(V(0, 1108), 33, 100, [[0, "#F08CFF", 0.95], [0.5, "#B04CFF", 0.64], [1, "#8F1FFF", 0]]) + edge(V(0, 1026), Bt, [[0, "#F1DFFF", 0.95], [1, "#F6A8FF", 0.22]], 1.6));
    en += ec("tipsup", ell(V(0, 908), 12, 30, [[0, "#F1DFFF", 0.95], [0.5, "#CA92FF", 0.58], [1, "#CA92FF", 0]]));
    en += ec("tipinf", ell(V(0, 1178), 14, 34, [[0, "#FFD0FF", 0.95], [0.5, "#F06CFF", 0.58], [1, "#B04CFF", 0]]));
    en += ec("flare", ell(C, 11, 11, [[0, "#FFFFFF", 0.85], [0.4, "#E7C8FF", 0.78], [1, "#CA92FF", 0]]) + ell(C, 1.5, 44, [[0, "#FFFFFF", 0.85], [1, "#F1DFFF", 0]]) + ell(C, 52, 1.7, [[0, "#FFFFFF", 0.85], [1, "#F1DFFF", 0]]));
    en = '<g data-gc-en="1" clip-path="url(#' + cl + ')">' + en + "</g>";
    /* fase 10.2: grietas y partición real en fragmentos (ocultas en reposo) */
    var gz = abGranGrietas(cx, K, cl); defs += gz.defs;
    return { defs: defs, body: '<g data-gran-cristal="1"><g id="abgBody">' + sh + fc + fx + core + en + "</g>" + gz.ck + gz.lk + "</g>" };
  }
