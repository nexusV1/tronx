  /* ---------- Absoluto Infinito · componente 1: estructura metálica principal ----------
     Cuerpo circular independiente (base de obsidiana, borde violeta oscuro, canal reservado para la energía y listones de plata
     tallados). Se dibuja en las coordenadas de la imagen de referencia (hueco centrado en 618,604, radio 333) y el marco lo
     escala al lienzo de 160. Es solo vector; no depende de los demás componentes (infinito, cristal, energía, órbitas). */
  function abEstructura(K) {
    K = K || 1;
    var CXR = 618, CYR = 604, R0 = 333;
    function n1(v) { return Math.round(v * 10) / 10; }
    function Pp(th, r) { var t = th * Math.PI / 180, rr = R0 + (r - R0) * K; return [CXR + rr * Math.sin(t), CYR - rr * Math.cos(t)]; }
    function pt(p) { return n1(p[0]) + " " + n1(p[1]); }
    function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join(""); }
    function lgv(id, st) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="90" x2="0" y2="1030">' + stops(st) + "</linearGradient>"; }
    function rgr(id, r, st) { return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + CXR + '" cy="' + CYR + '" r="' + r + '">' + stops(st) + "</radialGradient>"; }
    /* paleta orientativa: #F8F5FF #D9D3EC #9890B5 #51496D #29213F #100C20 */
    var defs = "<defs>"
      /* niveles del bisel de plata, de la arista oscura al núcleo iluminado (iluminación cenital) */
      + lgv("abmG0", [[0, "#3d3560"], [0.5, "#29213F"], [1, "#100C20"]])
      + lgv("abmG1", [[0, "#6d6489"], [0.5, "#51496D"], [1, "#1d1733"]])
      + lgv("abmG2", [[0, "#8a82a8"], [0.5, "#645b84"], [1, "#2b2344"]])
      + lgv("abmG3", [[0, "#a49cc0"], [0.5, "#7a7298"], [1, "#3d3560"]])
      + lgv("abmP0", [[0, "#3d3560"], [0.5, "#21193a"], [1, "#0c0818"]])
      + lgv("abmP1", [[0, "#5a5180"], [0.5, "#3d3560"], [1, "#150f28"]])
      + lgv("abmP2", [[0, "#746b94"], [0.5, "#51496D"], [1, "#221a3b"]])
      + lgv("abmP3", [[0, "#8a82a8"], [0.5, "#645b84"], [1, "#2b2344"]])
                              + lgv("abmH0", [[0, "#2a2044"], [0.5, "#15102a"], [1, "#2a2044"]])
      + lgv("abmH1", [[0, "#6f6790"], [0.3, "#4a4268"], [0.55, "#34294f"], [0.8, "#3c3258"], [1, "#4a3f6a"]])
      + lgv("abmH2", [[0, "#aaa3c4"], [0.3, "#8a83a8"], [0.55, "#6a5f8e"], [0.8, "#554b78"], [1, "#443b66"]])
      + lgv("abmH3", [[0, "#d8d3e8"], [0.3, "#b4aecb"], [0.55, "#8c84a8"], [0.8, "#6f6794"], [1, "#574d80"]])
      + lgv("abmS2", [[0, "#F8F5FF", 0.85], [0.3, "#D9D3EC", 0.3], [0.55, "#9890B5", 0.4], [0.8, "#D9D3EC", 0.3], [1, "#F8F5FF", 0.8]])
      + lgv("abmSt", [[0, "#F8F5FF", 0.85], [0.45, "#D9D3EC", 0.25], [1, "#100C20", 0.34]])
      /* base de obsidiana: borde violeta oscuro, canal profundo y metal oscuro hacia el exterior */
      + rgr("abmBs", 560, [[0.59, "#1a0c44"], [0.62, "#0d0820"], [0.72, "#0a0618"], [0.8, "#140f26"], [0.88, "#29213F"], [1, "#100C20"]])
      + rgr("abmRm", 360, [[0.9, "#4b26a8"], [0.94, "#2c1370"], [0.975, "#150838"], [1, "#0a0520"]])
      + lgv("abmLp", [[0, "#7a7298", 0.9], [0.5, "#3d3560", 0.8], [1, "#1c1632", 0.9]])
      + "</defs>";

    /* ---- interpolación suave (Hermite) de las secciones de cada listón: [ángulo desde la vertical, radio interior, radio exterior] ---- */
    function hv(Kn, col, th) {
      var i = 0, n = Kn.length, u, d, m0, m1, a, b;
      while (i < n - 2 && th > Kn[i + 1][0]) i++;
      d = Kn[i + 1][0] - Kn[i][0]; u = (th - Kn[i][0]) / d;
      a = Kn[i][col]; b = Kn[i + 1][col];
      m0 = i > 0 ? (b - Kn[i - 1][col]) / (Kn[i + 1][0] - Kn[i - 1][0]) : (b - a) / d;
      m1 = i + 2 < n ? (Kn[i + 2][col] - a) / (Kn[i + 2][0] - Kn[i][0]) : (b - a) / d;
      return (2 * u * u * u - 3 * u * u + 1) * a + (u * u * u - 2 * u * u + u) * d * m0 + (-2 * u * u * u + 3 * u * u) * b + (u * u * u - u * u) * d * m1;
    }
    function edge(Kn, fa, fi, t0, t1, N) {
      var A = [], B = [], z, ph, ri, ro, w, a, b, f0 = Kn[0][0], f1 = Kn[Kn.length - 1][0];
      for (z = 0; z <= N; z++) {
        ph = f0 + (f1 - f0) * (t0 + (t1 - t0) * z / N); ri = hv(Kn, 1, ph); ro = hv(Kn, 2, ph); w = ro - ri;
        a = ro - fa * w; b = ri + fi * w; if (a < b) { a = b = (a + b) / 2; }
        A.push(Pp(-ph, a)); B.push(Pp(-ph, b));
      }
      return { a: A, b: B };
    }
    /* Catmull-Rom → curvas Bézier cúbicas */
    function cr(P) {
      var o = "", i, p0, p1, p2, p3;
      for (i = 0; i < P.length - 1; i++) {
        p0 = P[i - 1] || P[i]; p1 = P[i]; p2 = P[i + 1]; p3 = P[i + 2] || p2;
        o += "C" + pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + " " + pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + " " + pt(p2);
      }
      return o;
    }
    function shape(e) { var B = e.b.slice().reverse(); return "M" + pt(e.a[0]) + cr(e.a) + "L" + pt(B[0]) + cr(B) + "Z"; }

    /* hojas metálicas independientes (mitad izquierda, [ángulo desde la vertical, radio interior, radio exterior]; el ancho se cierra en punta en los extremos) */
    var M = [[5.5, 417, 418], [7, 415, 424], [10, 412, 430], [13, 414, 437], [18, 421, 444], [24, 428, 457], [30, 435, 472], [40, 442, 486], [50, 448, 494], [60, 453, 497], [70, 456, 498], [80, 461, 497], [88, 464, 494], [96, 465, 488], [104, 461, 482], [112, 454, 478], [120, 447, 477], [128, 440, 471], [136, 427, 454], [144, 396, 420], [152, 366, 399], [160, 358, 414], [168, 376, 450], [173, 432, 490], [178, 522, 525]];
    var U = [[4.5, 487, 488], [5.5, 485, 492], [7.5, 482, 497], [10, 478, 505], [14, 475, 511], [20, 472, 514], [26, 482, 521], [32, 498, 523], [37, 513, 521], [41, 520, 520]];
    var P = [[16, 398, 401], [20, 398, 410], [26, 402, 424], [36, 410, 436], [46, 414, 444], [56, 420, 448], [66, 430, 451], [76, 444, 452], [86, 456, 457], [92, 462, 463]];
    var W = [[114, 490, 491], [120, 484, 498], [128, 486, 506], [136, 486, 505], [144, 477, 496], [152, 466, 486], [160, 456, 476], [166, 454, 470], [171, 460, 464]];

    /* listón tallado: sombra de contacto, arista oscura, biseles escalonados y lóbulos de luz que viajan por la curva */
    var lobeDefs = "", lobeN = 0;
    function lobe(Kn, l, col, wide) {
      var f0 = Kn[0][0], f1 = Kn[Kn.length - 1][0], pa, pb, id = "abmL" + (lobeN++), ma = (hv(Kn, 1, l[0]) + hv(Kn, 2, l[0])) / 2, mb = (hv(Kn, 1, l[1]) + hv(Kn, 2, l[1])) / 2, u0 = l[2], u1 = l[3];
      pa = Pp(-l[0], ma); pb = Pp(-l[1], mb);
      if (wide) { u0 = Math.max(0, u0 - 0.12); u1 = Math.min(1, u1 + 0.12); }
      lobeDefs += '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + pt(pa).split(" ")[0] + '" y1="' + pt(pa).split(" ")[1] + '" x2="' + pt(pb).split(" ")[0] + '" y2="' + pt(pb).split(" ")[1] + '">'
        + stops([[0, col, 0], [0.22, col, l[4] * (wide ? 0.45 : 0.6)], [0.5, col, l[4] * (wide ? 0.8 : 1)], [0.78, col, l[4] * (wide ? 0.45 : 0.6)], [1, col, 0]]) + "</linearGradient>";
      var t0 = (l[0] - f0) / (f1 - f0), t1 = (l[1] - f0) / (f1 - f0);
      return '<path d="' + shape(edge(Kn, u0, 1 - u1, t0, t1, 24)) + '" fill="url(#' + id + ')"/>';
    }
    /* lóbulo: [desde φ, hasta φ, borde exterior u0 (0=exterior,1=interior), borde interior u1, intensidad] */
    function strip(Kn, fa, fi, t0, t1, fill, op) { return '<path d="' + shape(edge(Kn, fa, fi, t0, t1, 44)) + '" fill="' + fill + '"' + (op ? ' fill-opacity="' + op + '"' : "") + "/>"; }
    function ribbon(Kn, pal, lobes, stk) {
      var N = 44, sh = shape(edge(Kn, 0, 0, 0, 1, N)), o = "";
      o += '<path d="' + sh + '" fill="#05030d" fill-opacity=".2" transform="translate(15 26)" filter="url(#abmSh2)"/><path d="' + sh + '" fill="#05030d" fill-opacity=".36" transform="translate(7 13)" filter="url(#abmSh1)"/><path d="' + sh + '" fill="#05030d" fill-opacity=".42" transform="translate(2.5 5)" filter="url(#abmSh0)"/>';
      /* cara lateral oscura: el grosor del metal asoma por abajo y hacia el interior */
      o += '<path d="' + sh + '" fill="#120b24" transform="translate(2.5 6)"/><path d="' + sh + '" fill="#2a1f47" transform="translate(1.2 3)"/>';
      /* cara principal ligeramente convexa: base gris plata, banda de luz desplazada, borde interior en sombra */
      o += '<path d="' + sh + '" fill="url(#abm' + pal[2] + ')"/>';
      o += strip(Kn, 0.72, 0, 0, 1, "url(#abm" + pal[1] + ")", 0.85);
      o += strip(Kn, 0.2, 0.42, 0.01, 0.99, "url(#abm" + pal[3] + ")", 0.55);
      /* rugosidad procedural muy sutil: grano claro y oscuro (feTurbulence) recortado a la forma de la pieza */
      o += '<path d="' + sh + '" fill="#fff" fill-opacity=".11" filter="url(#abmNz)"/><path d="' + sh + '" fill="#0d0820" fill-opacity=".13" filter="url(#abmNd)"/>';
      lobes.forEach(function (l) { o += l[5] ? lobe(Kn, l, l[5], 1) : lobe(Kn, l, "#b9b1d6", 1) + lobe(Kn, l, "#e3def4", 0); });
      /* bisel exterior fino y luminoso, y arista interior en sombra profunda */
      o += strip(Kn, 0, 0.9, 0, 1, "url(#" + (stk || "abmSt") + ")", 0.95);
      o += strip(Kn, 0.95, 0, 0, 1, "#0d0820", 0.26);
      return o + '<path d="' + sh + '" stroke="url(#' + (stk || "abmSt") + ')" stroke-width="0.9" stroke-linejoin="round" stroke-opacity=".8"/>';
    }
    function side(inner) { return inner + '<g transform="translate(' + 2 * CXR + ' 0) scale(-1 1)">' + inner + "</g>"; }

    /* ---- base de obsidiana: contorno con ensanches arriba y abajo, hueco perfectamente redondo ---- */
    var rb = [[0, 522], [14, 524], [25, 528], [35, 524], [45, 516], [60, 510], [90, 508], [110, 508], [130, 508], [150, 510], [165, 516], [180, 524]], bp = [], th, qq, ii;
    for (th = 0; th <= 360; th += 6) { qq = th > 180 ? 360 - th : th; ii = 0; while (ii < rb.length - 2 && qq > rb[ii + 1][0]) ii++; bp.push(Pp(th, hv2(qq, ii))); }
    function hv2(x, i) { var d = rb[i + 1][0] - rb[i][0], u = (x - rb[i][0]) / d, a = rb[i][1], b = rb[i + 1][1], m0 = i > 0 ? (b - rb[i - 1][1]) / (rb[i + 1][0] - rb[i - 1][0]) : 0, m1 = i + 2 < rb.length ? (rb[i + 2][1] - a) / (rb[i + 2][0] - rb[i][0]) : 0; return (2 * u * u * u - 3 * u * u + 1) * a + (u * u * u - 2 * u * u + u) * d * m0 + (-2 * u * u * u + 3 * u * u) * b + (u * u * u - u * u) * d * m1; }
    var bd = "M" + pt(bp[0]) + cr(bp.concat([bp[0]])) + "Z M" + n1(CXR - R0) + " " + CYR + "a" + R0 + " " + R0 + " 0 1 0 " + 2 * R0 + " 0a" + R0 + " " + R0 + " 0 1 0 " + -2 * R0 + " 0Z";
    var base = '<path d="' + bd + '" fill="#05030d" fill-opacity=".4" fill-rule="evenodd" transform="translate(6 12)"/>'
      + '<path d="' + bd + '" fill="url(#abmBs)" fill-rule="evenodd"/>'
      + '<path d="' + bd.split("Z")[0] + 'Z" stroke="#51496D" stroke-opacity=".55" stroke-width="2" stroke-linejoin="round"/>';
    var Rm = R0 + (346 - R0) * K, Rl = R0 + (452 - R0) * K;
    /* borde interior violeta oscuro y canal circular reservado a la energía */
    var rim = '<circle cx="' + CXR + '" cy="' + CYR + '" r="' + n1(R0 + 4.5 * K) + '" stroke="url(#abmRm)" stroke-width="' + n1(9 * K) + '"/>'
      + '<circle cx="' + CXR + '" cy="' + CYR + '" r="' + n1(Rm + 9 * K) + '" stroke="#000" stroke-opacity=".5" stroke-width="' + n1(18 * K) + '"/>'
      + '<g clip-path="url(#abmCp)"><circle cx="' + CXR + '" cy="' + CYR + '" r="' + n1(Rl) + '" stroke="#000" stroke-opacity=".4" stroke-width="' + n1(12 * K) + '"/>'
      + '<circle cx="' + CXR + '" cy="' + CYR + '" r="' + n1(Rl + 6 * K) + '" stroke="url(#abmLp)" stroke-width="' + n1(3.4 * K) + '"/></g>';

    var LM = [[22, 72, 0.15, 0.8, 0.9], [104, 138, 0.1, 0.75, 0.7], [150, 176, 0.1, 0.8, 0.8], [78, 112, 0, 1, 0.75, "#1f1638"], [138, 170, 0.45, 1, 0.55, "#1f1638"], [40, 70, 0.62, 1, 0.45, "#1f1638"],
      [28, 50, 0.2, 0.5, 0.55, "#FFFFFF"], [58, 66, 0.35, 0.55, 0.42, "#FFFFFF"], [86, 104, 0.12, 0.4, 0.5, "#FFFFFF"], [113, 132, 0.3, 0.52, 0.34, "#EEEAFB"], [144, 160, 0.18, 0.42, 0.5, "#FFFFFF"], [10, 44, 0.06, 0.26, 0.78, "#FFFFFF"], [62, 96, 0.08, 0.3, 0.6, "#FFFFFF"], [96, 128, 0.5, 0.72, 0.42, "#FFFFFF"], [120, 150, 0.06, 0.24, 0.55, "#FFFFFF"], [152, 166, 0.5, 0.9, 0.5, "#C79BFF"], [164, 178, 0.28, 0.8, 0.5, "#984FFF"],
      [46, 82, 0.76, 1, 0.34, "#984FFF"], [108, 136, 0.76, 1, 0.34, "#984FFF"], [94, 108, 0.82, 1, 0.28, "#984FFF"], [146, 170, 0.78, 1, 0.38, "#E7A8FF"]], LU = [[12, 36, 0.12, 0.8, 0.95], [22, 41, 0.6, 1, 0.5, "#1f1638"], [16, 26, 0.2, 0.5, 0.5, "#FFFFFF"], [31, 38, 0.3, 0.55, 0.4, "#EEEAFB"], [14, 30, 0.8, 1, 0.3, "#984FFF"], [5, 24, 0.06, 0.3, 0.7, "#FFFFFF"], [26, 40, 0.5, 0.8, 0.36, "#FFFFFF"]], LW = [[124, 160, 0.1, 0.7, 0.4], [118, 132, 0.12, 0.4, 0.45, "#FFFFFF"], [141, 152, 0.3, 0.5, 0.36, "#EEEAFB"], [128, 166, 0.72, 1, 0.45, "#C79BFF"], [150, 171, 0.5, 1, 0.5, "#F0A8FF"], [112, 142, 0.06, 0.26, 0.6, "#FFFFFF"], [156, 176, 0.15, 0.5, 0.5, "#984FFF"], [142, 158, 0.6, 1, 0.45, "#E7A8FF"]], LP = [[28, 70, 0.2, 0.8, 0.4], [36, 52, 0.25, 0.5, 0.45, "#FFFFFF"], [34, 64, 0.62, 1, 0.55, "#984FFF"], [70, 90, 0.6, 1, 0.45, "#984FFF"], [20, 60, 0.06, 0.28, 0.6, "#FFFFFF"], [96, 120, 0.1, 0.3, 0.4, "#FFFFFF"]];
    var SP = [[34, 50, 0.22, 0.42, 1], [14, 22, 0.2, 0.4, 0.9]];
    defs = defs.replace("</defs>", '<clipPath id="abmCp"><path d="' + bd.split("Z")[0] + 'Z"/></clipPath></defs>');
    var body = base + rim + side(ribbon(P, ["P0", "P1", "P2", "P3"], LP) + ribbon(W, ["H0", "H1", "H2", "H3"], LW, "abmS2") + ribbon(U, ["G0", "G1", "G2", "G3"], LU) + ribbon(M, ["H0", "H1", "H2", "H3"], LM, "abmS2"));
    var FR_ = 'filterUnits="userSpaceOnUse" x="-100" y="0" width="1500" height="1300"';
    defs = defs.replace("</defs>", lobeDefs
      + '<filter id="abmSh0" ' + FR_ + '><feGaussianBlur stdDeviation="2.2"/></filter><filter id="abmSh1" ' + FR_ + '><feGaussianBlur stdDeviation="5"/></filter><filter id="abmSh2" ' + FR_ + '><feGaussianBlur stdDeviation="11"/></filter>'
      + '<filter id="abmNz" ' + FR_ + '><feTurbulence type="fractalNoise" baseFrequency="0.16 0.22" numOctaves="2" seed="11" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3.2 0 0 0 -1.55" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>'
      + '<filter id="abmNd" ' + FR_ + '><feTurbulence type="fractalNoise" baseFrequency="0.2 0.13" numOctaves="2" seed="29" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0.05 0 0 0 0 0.03 0 0 0 0 0.13 0 3.2 0 0 -1.5" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>'
      + "</defs>");
    /* ---- fase 9.6 · reflejos metálicos: manchas de luz suaves (degradado radial alargado) que recorren la línea media de cada hoja y quedan recortadas
       a la propia pieza (la forma de la banda es el recorte). Opacidad y gradientTransform animados por abAnim; reposo = metal aprobado (opacidad 0). ---- */
    var TR = [["Ma", M, 8, 100], ["Mb", M, 96, 176], ["U", U, 5, 40], ["P", P, 17, 91], ["W", W, 115, 170]],
      TM = { L: [[11, 3.5, 0.4], [13, 4, 9.1], [12, 3, 9.4], [14, 4, 7.4], [12, 3.5, 1.4]], R: [[13.5, 4, 7], [12, 3.5, 5.3], [13, 3, 11.4], [11, 4, 7.4], [14, 4.5, 3.3]] },
      sheenDefs = "", sheenL = "", sheenR = "";
    function sheenSide(sd) {
      var o = "";
      TR.forEach(function (t, ti) {
        var Kn = t[1], f0 = Kn[0][0], f1 = Kn[Kn.length - 1][0], t0 = (t[2] - f0) / (f1 - f0), t1 = (t[3] - f0) / (f1 - f0), k = sd + t[0], i, ph, rr, A, B, C, smp = [], per = TM[sd][ti][0], dur = TM[sd][ti][1], off = TM[sd][ti][2];
        for (i = 0; i <= 20; i++) {
          ph = t[2] + (t[3] - t[2]) * i / 20; rr = (hv(Kn, 1, ph) + hv(Kn, 2, ph)) / 2; A = Pp(-ph, rr); B = Pp(-(ph + 0.5), rr); C = Pp(-(ph - 0.5), rr);
          smp.push(n1(A[0]) + "," + n1(A[1]) + "," + Math.round(Math.atan2(B[1] - C[1], B[0] - C[0]) * 1800 / Math.PI) / 10 + "," + (Math.round((0.45 + 0.55 * (0.5 + 0.5 * Math.cos(ph * Math.PI / 180))) * 100) / 100));
        }
        sheenDefs += '<radialGradient id="abmSf' + k + '" data-mtg="' + k + 'f" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(0 0) scale(.001)">' + stops([[0, "#F6F1FF", 0.95], [0.22, "#E8DFFF", 0.7], [0.45, "#D2C2FF", 0.3], [0.72, "#CDBBFF", 0.06], [1, "#CDBBFF", 0]]) + "</radialGradient>"
          + '<radialGradient id="abmSc' + k + '" data-mtg="' + k + 'c" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(0 0) scale(.001)">' + stops([[0, "#FFFFFF", 1], [0.2, "#FFFFFF", 0.75], [0.45, "#F2ECFF", 0.3], [0.72, "#EFE9FF", 0.06], [1, "#EFE9FF", 0]]) + "</radialGradient>";
        o += '<path data-mt="' + k + 'f" data-mtt="' + per + "," + dur + "," + off + '" data-mtp="' + smp.join(";") + '" opacity="0" fill="url(#abmSf' + k + ')" d="' + shape(edge(Kn, 0.3, 0.2, t0, t1, 24)) + '"/>'
          + '<path data-mt="' + k + 'c" opacity="0" fill="url(#abmSc' + k + ')" d="' + shape(edge(Kn, 0, 0.72, t0, t1, 24)) + '"/>';
        o += '<path data-mt="' + k + 'f" data-mtw="0.4" opacity="0" fill="url(#abmSf' + k + ')" d="' + shape(edge(Kn, 0.3, 0.2, t0, t1, 24)) + '"/>'
          + '<path data-mt="' + k + 'c" data-mtw="0.4" opacity="0" fill="url(#abmSc' + k + ')" d="' + shape(edge(Kn, 0, 0.72, t0, t1, 24)) + '"/>';
      });
      return o;
    }
    sheenL = sheenSide("L"); sheenR = sheenSide("R");
    defs = defs.replace("</defs>", sheenDefs + "</defs>");
    var sheen = '<g data-mt-en fill="none">' + sheenL + '<g transform="translate(' + 2 * CXR + ' 0) scale(-1 1)">' + sheenR + "</g></g>";
    return { defs: defs, body: body, base: base, rest: body.slice(base.length), sheen: sheen, cx: CXR, cy: CYR, r0: R0 };
  }
