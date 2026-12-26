  /* ---------- Absoluto Infinito · componente 2: símbolo del infinito ----------
     Pieza de plata forjada, independiente de la estructura (se superpone a ella). Trayectoria única de curvas Bézier cúbicas simétricas
     con cruce tridimensional: el tramo "\" pasa por encima y proyecta una sombra de contacto sobre el otro. Coordenadas de la
     referencia (centro del símbolo en cx,cy; ancho exterior ~320, alto ~138). Solo vector; el interior de los lóbulos queda
     violeta oscuro a la espera de la fase de energía. */
  function abInfinito(cx, cy, mk) {
    var A = 146.5, H = 53.5, W = 27, X = 98;
    var segs = [
      [[0, 0], [34, -27], [66, -H], [X, -H]], [[X, -H], [X + 26, -H], [A, -27], [A, 0]], [[A, 0], [A, 27], [X + 26, H], [X, H]], [[X, H], [66, H], [34, 27], [0, 0]],
      [[0, 0], [-34, -27], [-66, -H], [-X, -H]], [[-X, -H], [-X - 26, -H], [-A, -27], [-A, 0]], [[-A, 0], [-A, 27], [-X - 26, H], [-X, H]], [[-X, H], [-66, H], [-34, 27], [0, 0]]
    ];
    function f(v) { return Math.round(v * 100) / 100; }
    function P(p) { return f(p[0]) + " " + f(p[1]); }
    function seg(s, m) { return (m ? "M" + P(s[0]) : "") + "C" + P(s[1]) + " " + P(s[2]) + " " + P(s[3]); }
    function sub(s, a, b) { /* tramo [a,b] de una cúbica (de Casteljau) */
      function lp(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
      function split(c, t) { var a1 = lp(c[0], c[1], t), b1 = lp(c[1], c[2], t), c1 = lp(c[2], c[3], t), a2 = lp(a1, b1, t), b2 = lp(b1, c1, t), m = lp(a2, b2, t); return [[c[0], a1, a2, m], [m, b2, c1, c[3]]]; }
      var r = split(s, b)[0]; return a > 0 ? split(r, a / b)[1] : r;
    }
    var full = "M" + P(segs[0][0]) + segs.map(function (s) { return seg(s); }).join("") + "Z";
    var lobeR = "M0 0" + segs.slice(0, 4).map(function (s) { return seg(s); }).join("") + "Z", lobeL = "M0 0" + segs.slice(4).map(function (s) { return seg(s); }).join("") + "Z";
    var over = seg(sub(segs[7], 0.4, 1), 1) + seg(sub(segs[0], 0, 0.6)), ovh = seg(sub(segs[7], 0.15, 1), 1) + seg(sub(segs[0], 0, 0.85)), ovt = seg(sub(segs[7], 0.5, 1), 1) + seg(sub(segs[0], 0, 0.5)), ovs = seg(sub(segs[7], 0.68, 1), 1) + seg(sub(segs[0], 0, 0.32));
    var en = mk ? mk(lobeR, lobeL) : null;
    function stops(a) { return a.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : "") + "/>"; }).join(""); }
    function lg(id, st) { return '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="-30" y1="-72" x2="30" y2="80">' + stops(st) + "</linearGradient>"; }
    var defs = "<defs>"
      + '<radialGradient id="abiCp" cx=".5" cy=".5" r=".5">' + stops([[0, "#0b0618", 0.95], [0.6, "#0b0618", 0.8], [1, "#0b0618", 0]]) + "</radialGradient>"
      + '<linearGradient id="abiSw" gradientUnits="userSpaceOnUse" x1="-165" y1="-50" x2="165" y2="50">' + stops([[0, "#fff", 0], [0.12, "#fff", 0.5], [0.22, "#fff", 0], [0.4, "#2a1d52", 0.3], [0.5, "#2a1d52", 0], [0.62, "#fff", 0.45], [0.7, "#fff", 0], [0.86, "#2a1d52", 0.35], [1, "#2a1d52", 0.1]]) + "</linearGradient>"
      + lg("abiFc", [[0, "#f3f0fa"], [0.22, "#d2cbe5"], [0.4, "#ebe6f7"], [0.55, "#b2aacb"], [0.75, "#85799f"], [1, "#54487d"]])
      + lg("abiRm", [[0, "#ffffff"], [0.35, "#d8d2ea"], [0.65, "#8a81aa"], [1, "#3b3160"]])
      + '<linearGradient id="abiDk" gradientUnits="userSpaceOnUse" x1="0" y1="-70" x2="0" y2="70">' + stops([[0, "#1b1236", 0], [0.55, "#1b1236", 0.08], [1, "#1b1236", 0.5]]) + "</linearGradient>"
      + '<radialGradient id="abiRu" cx=".5" cy=".5" r=".5">' + stops([[0, "#F3E6FF", 0.95], [0.25, "#C58BFF", 0.7], [0.6, "#8A2BFF", 0.32], [1, "#6500D9", 0]]) + "</radialGradient>"
      + '<radialGradient id="abiIn" cx=".5" cy=".5" r=".6">' + stops([[0, "#3a1a92"], [0.55, "#230d5e"], [1, "#0b0422"]]) + "</radialGradient>"
      + '<mask id="abiMf" maskUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><path d="' + full + '" stroke="#fff" stroke-width="' + W + '" fill="none"/></mask>'
      + '<mask id="abiMo" maskUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><path d="' + over + '" stroke="#fff" stroke-width="' + W + '" fill="none"/></mask>'
      /* material: variaciones tonales de plata, reflejos violetas del plasma de cada lóbulo, rugosidad procedural y suavizado de reflejos */
      + '<linearGradient id="abiVr" gradientUnits="userSpaceOnUse" x1="-165" y1="-40" x2="165" y2="40">' + stops([[0, "#fff", 0.05], [0.1, "#d9d4ee", 0.3], [0.2, "#fff", 0.12], [0.33, "#8d85ad", 0.42], [0.46, "#f4f1fb", 0.2], [0.58, "#a69fc2", 0.4], [0.7, "#fff", 0.16], [0.82, "#7f759f", 0.45], [0.92, "#e4dff2", 0.22], [1, "#a69fc2", 0.2]]) + "</linearGradient>"
      + '<radialGradient id="abiVR" gradientUnits="userSpaceOnUse" gradientTransform="translate(78 0) scale(56 42)" cx="0" cy="0" r="1">' + stops([[0, "#984FFF", 0], [0.8, "#984FFF", 0], [1, "#984FFF", 0.5], [1.2, "#b27bff", 0.28], [1.45, "#984FFF", 0]]) + "</radialGradient>"
      + '<radialGradient id="abiVL" gradientUnits="userSpaceOnUse" gradientTransform="translate(-78 0) scale(56 42)" cx="0" cy="0" r="1">' + stops([[0, "#984FFF", 0], [0.8, "#984FFF", 0], [1, "#984FFF", 0.5], [1.2, "#b27bff", 0.28], [1.45, "#984FFF", 0]]) + "</radialGradient>"
      + '<linearGradient id="abiS2" gradientUnits="userSpaceOnUse" x1="-150" y1="46" x2="150" y2="-58">' + stops([[0, "#fff", 0], [0.08, "#fff", 0.5], [0.13, "#fff", 0.06], [0.24, "#fff", 0], [0.3, "#fff", 0.62], [0.34, "#fff", 0.14], [0.45, "#6b6190", 0.3], [0.55, "#fff", 0], [0.62, "#fff", 0.3], [0.69, "#fff", 0.04], [0.78, "#fff", 0.58], [0.82, "#fff", 0.08], [0.92, "#fff", 0.3], [1, "#fff", 0]]) + "</linearGradient>"
      + '<clipPath id="abiClR"><path d="' + lobeR + '"/></clipPath><clipPath id="abiClL"><path d="' + lobeL + '"/></clipPath>'
      + '<radialGradient id="abiMg" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="84"><stop offset=".35" stop-color="#000"/><stop offset=".8" stop-color="#fff"/></radialGradient><mask id="abiMc" maskUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><rect x="-200" y="-100" width="400" height="200" fill="url(#abiMg)"/></mask>'
      + '<filter id="abiB3" filterUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><feGaussianBlur stdDeviation="3"/></filter>'
      + '<filter id="abiBl" filterUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><feGaussianBlur stdDeviation="1.1"/></filter>'
      + '<filter id="abiB2" filterUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><feGaussianBlur stdDeviation="2.4"/></filter>'
      + '<filter id="abiNz" filterUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><feTurbulence type="fractalNoise" baseFrequency="0.35 0.9" numOctaves="2" seed="5" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 3 0 0 0 -1.35" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>'
      + '<filter id="abiNd" filterUnits="userSpaceOnUse" x="-200" y="-100" width="400" height="200"><feTurbulence type="fractalNoise" baseFrequency="0.5 0.7" numOctaves="2" seed="17" result="t"/><feColorMatrix in="t" type="matrix" values="0 0 0 0 0.1 0 0 0 0 0.07 0 0 0 0 0.25 0 3 0 0 -1.3" result="a"/><feComposite in="a" in2="SourceAlpha" operator="in"/></filter>'
      + (en ? en.defs : "") + "</defs>";
    function ln(d, col, w, op, tr, extra) { return '<path d="' + d + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round"' + (op != null ? ' stroke-opacity="' + op + '"' : "") + (tr ? ' transform="translate(' + tr + ')"' : "") + (extra || "") + ' fill="none"/>'; }
    function dash(d, a, l, w, col, op, tr) { return ln(d, col, w, op, tr, ' pathLength="100" stroke-dasharray="' + l + " " + (100 - l) + '" stroke-dashoffset="' + -a + '" stroke-linecap="round"'); }
    /* una pasada completa de metal (cara lateral oscura, bisel, cara pulida, sombreado según la curvatura y reflejos) */
    function metal(d, mask, spec, dt, dh, vi) {
      /* cara lateral oscura (grosor), bisel luminoso de borde a borde, cara frontal plana con reflejos en el degradado y sombra en las zonas bajas */
      return ln(dt || d, "#0f0822", W + 2.8, null, "1.9 5.6") + ln(dt || d, "#241a45", W + 2.6, null, "0.9 2.8") + ln(d, "url(#abiRm)", W + 2) + ln(d, "#a89fc8", W - 0.6, 0.8) + ln(d, "url(#abiFc)", W - 3.4) + ln(d, "url(#abiSw)", W - 3.4) + ln(d, "url(#abiDk)", W - 3.4)
        + ln(d, "url(#abiVr)", W - 3.4)
        /* volumen: el borde se oscurece un poco hacia los costados */
        + ln(d, "#1b1236", W - 3.4, 0.26)
        /* reflejos blancos suaves de distintos anchos, que cruzan la pieza en diagonal como en el metal cepillado */
        + ln(d, "url(#abiS2)", W - 3.4)
        /* rugosidad procedural sutil */
        + ln(d, "#fff", W - 3.4, 0.08, null, ' filter="url(#abiNz)"') + ln(d, "#0d0820", W - 3.4, 0.07, null, ' filter="url(#abiNd)"')
        /* reflejos violetas del plasma de cada lóbulo, sobre la mitad interior del aro */
        + (vi ? '<g mask="url(#abiMf)"><g mask="url(#abiMc)"><g filter="url(#abiB3)"><g clip-path="url(#abiClR)"><path d="' + lobeR + '" stroke="#984FFF" stroke-width="' + (W * 0.52) + '" stroke-opacity=".48" fill="none"/></g><g clip-path="url(#abiClL)"><path d="' + lobeL + '" stroke="#984FFF" stroke-width="' + (W * 0.52) + '" stroke-opacity=".48" fill="none"/></g></g></g></g>' : "");
    }
    /* fase 9.6 · reflejo metálico del infinito: tramos de trazo (guiones) de distinta longitud y ancho superpuestos = mancha suave que recorre la curva;
       A va bajo el tramo que pasa por encima, B sobre él (recortado a su máscara), así el cruce conserva la profundidad. */
    function sheen(w) {
      var L = [[28, 0.1, W - 3.4, "#CDBDFF"], [23, 0.1, W - 3.4, "#D9CCFF"], [18.5, 0.1, W - 3.4, "#E2D8FF"], [14.5, 0.1, W - 3.4, "#EBE4FF"], [11, 0.11, W - 4.4, "#F2EDFF"], [8, 0.12, W - 6.4, "#F8F5FF"], [5.4, 0.14, W - 9, "#FFFFFF"], [3, 0.22, W - 13, "#FFFFFF"]], o = "";
      L.forEach(function (l, i) { o += '<path data-mi="' + w + i + '" data-mil="' + l[0] * 1.12 + "," + l[1] + '" d="' + full + '" pathLength="100" stroke="' + l[3] + '" stroke-width="' + l[2] + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + l[0] * 1.12 + " " + (100 - l[0] * 1.12) + '" stroke-dashoffset="0" opacity="0" fill="none"/>'; });
      return o;
    }
    /* fase 10.1.1: descarga luminosa que recorre el metal del infinito (opacidad 0 en reposo) */
    function disch(w) {
      var L = [[26, 0.1, W - 3.4, "#8F3BFF"], [20, 0.12, W - 3.4, "#A55CFF"], [15, 0.14, W - 4.4, "#BD84FF"], [10.5, 0.16, W - 6.4, "#D6B4FF"], [6.5, 0.2, W - 9, "#EBDAFF"], [3.4, 0.3, W - 13, "#FFFFFF"]], o = "";
      L.forEach(function (l) { o += '<path data-rd="' + w + '" data-rdl="' + l[0] + "," + l[1] + '" d="' + full + '" pathLength="100" stroke="' + l[3] + '" stroke-width="' + l[2] + '" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="' + l[0] + ' 100" stroke-dashoffset="0" opacity="0" fill="none"/>'; });
      return o;
    }
    var spec = "", specO = "";
    var body = '<g transform="translate(' + f(cx) + " " + f(cy) + ')">'
      + '<path d="' + lobeR + '" fill="url(#abiIn)"/><path d="' + lobeL + '" fill="url(#abiIn)"/>' + (en ? en.body : "")
      /* fase 10.1: concentración de la energía hacia el cruce central (opacidad 0 en reposo) */
      + '<g data-ru="core" opacity="0"><g clip-path="url(#abiClR)"><ellipse cx="0" cy="0" rx="96" ry="40" fill="url(#abiRu)"/></g><g clip-path="url(#abiClL)"><ellipse cx="0" cy="0" rx="96" ry="40" fill="url(#abiRu)"/></g></g>'
      + ln(full, "#05020f", W + 12, 0.36, "3 9") + ln(full, "#05020f", W + 5, 0.5, "1.5 5")
      + metal(full, "abiMf", spec, null, null, 1)
      + '<g mask="url(#abiMf)">' + sheen("A") + "</g>"
      + '<g mask="url(#abiMf)">' + disch("A") + "</g>"
      + '<g mask="url(#abiMf)">' + ln(ovs, "#0a0618", W + 2, 0.45, "2.4 4.6") + "</g>"
      + metal(over, "abiMo", specO, ovt, ovh, 1)
      + '<g mask="url(#abiMo)">' + sheen("B") + "</g>"
      + '<g mask="url(#abiMo)">' + disch("B") + "</g>"
      /* fase 10.1: resplandor violeta reflejado en las superficies metálicas interiores (opacidad 0 en reposo) */
      + '<g data-ru="glow" opacity="0" mask="url(#abiMf)"><g mask="url(#abiMc)"><g filter="url(#abiB3)"><g clip-path="url(#abiClR)"><path d="' + lobeR + '" stroke="#B57CFF" stroke-width="' + (W * 0.62) + '" stroke-opacity=".95" fill="none"/></g><g clip-path="url(#abiClL)"><path d="' + lobeL + '" stroke="#B57CFF" stroke-width="' + (W * 0.62) + '" stroke-opacity=".95" fill="none"/></g></g></g></g>'
      + "</g>";
    return { defs: defs, body: body, back: '<g transform="translate(' + f(cx) + " " + f(cy) + ')">' + '<ellipse cx="0" cy="-58" rx="78" ry="26" fill="url(#abiCp)"/>' + "</g>" };
  }
