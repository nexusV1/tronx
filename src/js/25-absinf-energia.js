  /* ---------- Absoluto Infinito · componente 5: energía cósmica del anillo interior (plasma procedural) ----------
     Textura generada por código, una sola vez y en caché (por K): ruido Perlin 3D de varias octavas evaluado sobre coordenadas
     polares (el ángulo se muestrea sobre una circunferencia, de modo que no hay costura), con deformación del dominio (domain warping).
     Del mismo campo salen las masas de plasma (densidad fractal), las crestas luminosas (filamentos que aparecen, se dividen, se
     fusionan y desaparecen porque son isolíneas del ruido) y ocho concentraciones irregulares con núcleo lavanda/blanco.
     Solo se conserva el canal (hueco r=333 hasta el listón) y su máscara de recorte. Sin imágenes externas. Centro 618,604. */
  /* parámetros de control (para las futuras animaciones; por ahora quedan en sus valores estáticos):
     angularSpeed  desplazamiento angular del plasma (°/s)        time         tiempo de evolución del ruido (s)
     evolution     velocidad con que cambia la forma del ruido     turbulence   intensidad de la deformación del dominio
     discharge     frecuencia/visibilidad de las descargas         density      densidad energética
     brightness    luminosidad general                             overload     estado de sobrecarga (0..1: más blanco, magenta y brillo) */
  var ABE_DEFAULTS = { seed: 20241219, angularSpeed: 0, time: 0, evolution: 0.35, turbulence: 1, discharge: 1, density: 1, brightness: 1, overload: 0 };
  function abEnergiaPixels(K, N, PR) {
    K = K || 1; N = N || 512;
    var Pm = {}, kk0; for (kk0 in ABE_DEFAULTS) Pm[kk0] = (PR && PR[kk0] != null) ? PR[kk0] : ABE_DEFAULTS[kk0];
    var CX = 618, CY = 604, R0 = 333, RT = R0 + (440 - R0) * K;
    /* --- ruido Perlin 3D con permutación sembrada --- */
    var S = Pm.seed, perm = new Uint8Array(512), i, j, t;
    function rnd() { S |= 0; S = S + 0x6D2B79F5 | 0; var q = Math.imul(S ^ S >>> 15, 1 | S); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }
    var pp = []; for (i = 0; i < 256; i++) pp.push(i);
    for (i = 255; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = pp[i]; pp[i] = pp[j]; pp[j] = t; }
    for (i = 0; i < 512; i++) perm[i] = pp[i & 255];
    function fade(a) { return a * a * a * (a * (a * 6 - 15) + 10); }
    function grad(h, x, y, z) { h &= 15; var u = h < 8 ? x : y, v = h < 4 ? y : (h === 12 || h === 14 ? x : z); return ((h & 1) ? -u : u) + ((h & 2) ? -v : v); }
    function noise(x, y, z) {
      var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; X &= 255; Y &= 255; Z &= 255;
      var u = fade(x), v = fade(y), w = fade(z), A = perm[X] + Y, AA = perm[A] + Z, AB = perm[A + 1] + Z, B = perm[X + 1] + Y, BA = perm[B] + Z, BB = perm[B + 1] + Z;
      function L(a, b, c) { return a + c * (b - a); }
      return L(L(L(grad(perm[AA], x, y, z), grad(perm[BA], x - 1, y, z), u), L(grad(perm[AB], x, y - 1, z), grad(perm[BB], x - 1, y - 1, z), u), v),
               L(L(grad(perm[AA + 1], x, y, z - 1), grad(perm[BA + 1], x - 1, y, z - 1), u), L(grad(perm[AB + 1], x, y - 1, z - 1), grad(perm[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    }
    function fbm(x, y, z, o) { var s = 0, a = 0.5, n = 0, k; for (k = 0; k < o; k++) { s += a * noise(x, y, z); n += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s / n * 0.5 * 1.45 + 0.5; }
    function sm(a, b, x) { var u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
    /* --- paleta (#100025 #290060 #4A00AE #7800FF #A42BFF #C86AFF #E6B5FF #FFF0FF) con el violeta eléctrico algo más intenso --- */
    var PAL = [[0, 16, 0, 37], [0.2, 44, 0, 104], [0.4, 80, 0, 186], [0.6, 126, 6, 255], [0.75, 170, 48, 255], [0.88, 204, 112, 255], [0.95, 232, 186, 255], [1, 250, 232, 255]];
    function ramp(v, out) { var k; v = Math.max(0, Math.min(1, v)); for (k = 1; k < PAL.length; k++) if (v <= PAL[k][0]) { var a = PAL[k - 1], b = PAL[k], u = (v - a[0]) / (b[0] - a[0]); out[0] = a[1] + (b[1] - a[1]) * u; out[1] = a[2] + (b[2] - a[2]) * u; out[2] = a[3] + (b[3] - a[3]) * u; return; } out[0] = 250; out[1] = 232; out[2] = 255; }
    /* --- concentraciones: [ángulo (°), radio, semiancho angular (°), semiancho radial, fuerza] --- */
    var HC = [[300, 372, 19, 25, 1.0], [58, 382, 15, 23, 0.85], [122, 376, 13, 21, 0.9], [238, 380, 23, 26, 1.0], [8, 392, 12, 18, 0.55], [176, 396, 14, 17, 0.6], [268, 366, 11, 16, 0.65], [330, 400, 12, 16, 0.55]];
    var A = 3.1, B = 36, NN = N * N, cR = new Float32Array(NN), cG = new Float32Array(NN), cB = new Float32Array(NN), al = new Float32Array(NN), dis = new Float32Array(NN), ix, iy, col = [0, 0, 0];
    var LY = !!(PR && PR.layers), LYR = null; if (LY) { LYR = []; for (var ly = 0; ly < 3; ly++) LYR.push([new Float32Array(N * N), new Float32Array(N * N), new Float32Array(N * N)]); }
    var tz = Pm.time * Pm.evolution, rot = Pm.angularSpeed * Pm.time * Math.PI / 180, TU = Pm.turbulence, ov = Pm.overload;
    for (iy = 0; iy < N; iy++) for (ix = 0; ix < N; ix++) {
      var X = CX - RT + (ix + 0.5) * 2 * RT / N, Y = CY - RT + (iy + 0.5) * 2 * RT / N, dx = X - CX, dy = Y - CY, rf = Math.sqrt(dx * dx + dy * dy), rho = R0 + (rf - R0) / K, o = iy * N + ix;
      if (rho < R0 - 4 || rho > 444) continue;
      var th = Math.atan2(dx, -dy) - rot, c = Math.cos(th) * A, s = Math.sin(th) * A, z = rho / B + tz;
      /* deformación del dominio */
      var w1 = fbm(c + 11.3, s + 4.7, z + 2.1, 3) - 0.5, w2 = fbm(c + 3.9, s + 17.2, z + 8.8, 3) - 0.5, w3 = fbm(c + 21.5, s + 9.1, z + 13.4, 3) - 0.5;
      var xc = c + w1 * 1.9 * TU, ys = s + w2 * 1.9 * TU, zr = z + w3 * 1.4 * TU;
      var dens = fbm(xc, ys, zr, 5) * Pm.density, D = sm(0.22, 0.74, dens);
      var fine = fbm(xc * 3.1, ys * 3.1, zr * 3.1, 3);
      /* corriente continua: un cauce de energía que recorre los 360° con trazo sinuoso y brillo siempre presente */
      var rs = 374 + 30 * (fbm(c * 0.85 + 200, s * 0.85 + 200, 5 + tz * 0.5, 3) - 0.5) * 2, stream = Math.exp(-Math.pow((rho - rs) / 19, 2)) * (0.5 + 0.5 * fbm(c * 1.6 + 230, s * 1.6 + 230, 9 + tz, 3));
      var r1 = fbm(xc * 1.25 + 40, ys * 1.25 + 40, zr * 1.25 + 40, 4) - 0.5, fil = Math.pow(Math.max(0, 1 - Math.abs(r1) * 10), 2.0) * (1 + 0.5 * stream);
      var glow = Math.pow(Math.max(0, 1 - Math.abs(r1) * 3.4), 2.2);
      var r2 = fbm(xc * 2.3 + 70, ys * 2.3 + 70, zr * 2.3 + 70, 3) - 0.5, fil2 = Math.pow(Math.max(0, 1 - Math.abs(r2) * 13), 2.4) * 0.55;
      var vis = Math.min(1, sm(0.34, 0.62, fbm(c * 0.8 + 90, s * 0.8 + 90, z * 0.8 + 90, 2)) * Pm.discharge + 0.18 * stream);
      /* plasma profundo: masa de volumen a gran escala por detrás de las turbulencias */
      var deep = sm(0.3, 0.72, fbm(c * 0.7 + 300, s * 0.7 + 300, zr * 0.5 + 300, 3));
      /* concentraciones irregulares */
      var H = 0, k, da, g, irr = 0.6 + 0.85 * fbm(xc * 2 + 130, ys * 2 + 130, zr * 2 + 130, 3);
      var deg = ((th * 180 / Math.PI) + 360) % 360;
      for (k = 0; k < HC.length; k++) { da = Math.abs(((deg - HC[k][0]) % 360 + 540) % 360 - 180) / HC[k][2]; g = Math.exp(-da * da - Math.pow((rho - HC[k][1]) / HC[k][3], 2)); H += HC[k][4] * g; }
      H = Math.min(1.25, H * irr);
      var act = Math.min(1.25, 0.3 + 0.8 * H + 0.4 * D + 0.12 * stream + 0.3 * ov);
      var pD = 0.17 + 0.24 * D + 0.1 * D * fine + 0.1 * deep, pM = 0.07 * stream + glow * (0.16 + 0.34 * vis) * (0.3 + 0.7 * D) * act + H * 0.14 * D, pF = (fil * (0.4 + 0.6 * vis) + fil2 * vis) * 1.0 * (0.3 + 0.7 * D) * act;
      var v = pD + pM + pF;
      var core = Math.pow(Math.min(1, H), 2.6) * Math.min(1, fil * 1.2 + fil2 * 0.6);
      v += core * 0.3; pF += core * 0.3;
      var e = sm(R0 + 16, R0 + 50, rho) * (1 - sm(R0 + 86, R0 + 106, rho));
      v *= 0.3 + 0.7 * e; if (rho < R0 + 34) v = Math.min(v, 0.52);
      v = Math.max(0, v) * Pm.brightness; if (v > 0.66) v = 0.66 + (v - 0.66) * 0.62 / (1 + ov) + 0.1 * ov;
      ramp(v, col); var col0 = LY ? [col[0], col[1], col[2]] : null;
      /* variaciones de amatista y púrpura luminoso, y matiz magenta en la actividad alta */
      var am = fbm(c * 1.9 + 330, s * 1.9 + 330, z * 1.9 + 330, 2) - 0.5, mid = sm(0.3, 0.6, v) * (1 - sm(0.85, 1, v));
      col[0] += am * 70 * mid; col[2] += am * 30 * mid; col[1] += Math.abs(am) * 16 * mid;
      var mg = (sm(0.55, 0.9, v) * sm(0.5, 0.75, fbm(c * 1.3 + 150, s * 1.3 + 150, z * 1.3 + 150, 2)) * 0.22) + 0.25 * ov * sm(0.5, 0.9, v);
      cR[o] = col[0] + (208 - col[0]) * mg; cG[o] = col[1] + (64 - col[1]) * mg; cB[o] = col[2] + (232 - col[2]) * mg;
      if (LY) {
        /* separación en tres capas aditivas (plasma profundo / corrientes / filamentos) que suman exactamente el color total */
        var sT = (pD + pM + pF) || 1, sD = pD / sT, sM = pM / sT, sF = pF / sT, cA = [0, 0, 0], cB2 = [0, 0, 0], ch, tn = [am * 70 * mid, Math.abs(am) * 16 * mid, am * 30 * mid], tg = [208, 64, 232];
        ramp(v * sD, cA); ramp(v * (sD + sM), cB2);
        for (ch = 0; ch < 3; ch++) {
          var l0 = cA[ch] + sD * tn[ch], l1 = cB2[ch] - cA[ch] + sM * tn[ch], l2 = col0[ch] - cB2[ch] + sF * tn[ch];
          LYR[0][ch][o] = l0 * (1 - mg) + tg[ch] * mg * sD; LYR[1][ch][o] = l1 * (1 - mg) + tg[ch] * mg * sM; LYR[2][ch][o] = l2 * (1 - mg) + tg[ch] * mg * sF;
        }
      }
      al[o] = sm(R0 - 4, R0, rho) * (1 - sm(436, 444, rho));
      dis[o] = Math.max(0, v - 0.7) * 4 * al[o];
    }
    /* --- suavizado de bordes (binomial 1-2-1 separable) y resplandor difuso alrededor de las descargas intensas --- */
    function blur121(a) { var tmp = new Float32Array(NN), x, y, p; for (y = 0; y < N; y++) for (x = 0; x < N; x++) { p = y * N + x; tmp[p] = (a[y * N + Math.max(0, x - 1)] + 2 * a[p] + a[y * N + Math.min(N - 1, x + 1)]) * 0.25; } for (y = 0; y < N; y++) for (x = 0; x < N; x++) { p = y * N + x; a[p] = (tmp[Math.max(0, y - 1) * N + x] + 2 * tmp[p] + tmp[Math.min(N - 1, y + 1) * N + x]) * 0.25; } }
    blur121(cR); blur121(cG); blur121(cB);
    var gl = new Float32Array(dis), br, pass; for (pass = 0; pass < 6; pass++) blur121(gl);
    var px = new Uint8ClampedArray(NN * 4), q, gk;
    for (q = 0; q < NN; q++) {
      if (al[q] <= 0) continue;
      gk = Math.min(1, gl[q] * 6) * 0.45;
      /* el halo se suma en violeta eléctrico y se amortigua en las zonas ya claras para no saturar los blancos */
      var lum = (cR[q] + cG[q]) / 510, add = gk * (1 - 0.7 * lum);
      px[q * 4] = cR[q] + 120 * add; px[q * 4 + 1] = cG[q] + 10 * add; px[q * 4 + 2] = cB[q] + 60 * add; px[q * 4 + 3] = 255 * al[q];
    }
    var out = { px: px, N: N, RT: RT };
    if (LY) {
      out.layers = [];
      for (var ly2 = 0; ly2 < 3; ly2++) {
        var L3 = LYR[ly2], pxl = new Uint8ClampedArray(NN * 4); blur121(L3[0]); blur121(L3[1]); blur121(L3[2]);
        for (q = 0; q < NN; q++) {
          if (al[q] <= 0) continue;
          var ad = 0; if (ly2 === 2) { gk = Math.min(1, gl[q] * 6) * 0.45; ad = gk * (1 - 0.7 * ((cR[q] + cG[q]) / 510)); }
          pxl[q * 4] = Math.max(0, L3[0][q]) + 120 * ad; pxl[q * 4 + 1] = Math.max(0, L3[1][q]) + 10 * ad; pxl[q * 4 + 2] = Math.max(0, L3[2][q]) + 60 * ad; pxl[q * 4 + 3] = 255 * al[q];
        }
        out.layers.push(pxl);
      }
    }
    return out;
  }
  function abEnergia(K) {
    K = K || 1;
    abEnergia._c = abEnergia._c || {};
    if (abEnergia._c[K]) return abEnergia._c[K];
    var CX = 618, CY = 604, R0 = 333, RC = R0 + (440 - R0) * K, N = 512;
    function f(v) { return Math.round(v * 10) / 10; }
    function circ(r) { return "M" + CX + " " + f(604 - r) + "a" + f(r) + " " + f(r) + " 0 1 1 0 " + f(2 * r) + "a" + f(r) + " " + f(r) + " 0 1 1 0 " + f(-2 * r) + "Z"; }
    var defs = '<clipPath id="abeCp"><path d="' + circ(RC) + circ(R0) + '" clip-rule="evenodd"/></clipPath>';
    /* textura única en caché: se genera la primera vez que se dibuja el marco y se comparte (blob) entre todas las instancias */
    abEnergia._u = abEnergia._u || {};
    /* texturas ya calculadas (idénticas píxel a píxel a las procedurales): evitan ~1,5 s de cálculo en el primer dibujo del marco */
    var url = abEnergia._u[K] || (K === 0.8 ? "img/absinf/energia.png" : "");
    if (!url && typeof document !== "undefined") {
      try {
        var tx = abEnergiaPixels(K, N), cv = document.createElement("canvas"); cv.width = cv.height = N;
        cv.getContext("2d").putImageData(new ImageData(tx.px, N, N), 0, 0);
        url = cv.toDataURL("image/png");
        try { var bin = atob(url.split(",")[1]), u8 = new Uint8Array(bin.length), q; for (q = 0; q < bin.length; q++) u8[q] = bin.charCodeAt(q); url = URL.createObjectURL(new Blob([u8], { type: "image/png" })); } catch (e2) { }
      } catch (e) { url = ""; }
      abEnergia._u[K] = url;
    }
    if (!url) url = abEnergia._url || "";
    var vg = '<radialGradient id="abeVg" gradientUnits="userSpaceOnUse" cx="' + CX + '" cy="' + CY + '" r="' + f(RC) + '"><stop offset="' + f((R0) / RC * 1000) / 1000 + '" stop-color="#04000c" stop-opacity=".3"/><stop offset="' + f((R0 + 14 * K) / RC * 1000) / 1000 + '" stop-color="#04000c" stop-opacity="0"/><stop offset="' + f((R0 + 84 * K) / RC * 1000) / 1000 + '" stop-color="#04000c" stop-opacity="0"/><stop offset="1" stop-color="#04000c" stop-opacity=".55"/></radialGradient>';
    defs += vg;
    var RT = RC;
    /* animación (fase 9.1): texturas por capas generadas en segundo plano; mientras tanto se ve la textura estática aprobada */
    var an = (typeof abaGen === "function" && typeof document !== "undefined" && typeof CSS !== "undefined" && CSS.supports && CSS.supports("mix-blend-mode", "plus-lighter"));
    if (an) abaGen(K);
    var body = '<g data-energia-anillo="1"' + (an ? ' data-aba-root="1" data-aba-k="' + K + '"' : '') + ' clip-path="url(#abeCp)" style="isolation:isolate"><image data-energia="plasma-procedural" href="' + url + '" x="' + f(CX - RT) + '" y="' + f(CY - RT) + '" width="' + f(2 * RT) + '" height="' + f(2 * RT) + '" preserveAspectRatio="none"/>' +
      (an ? abaMarkup(K, RC) : '') +
      '<path d="' + circ(RC) + circ(R0) + '" fill="url(#abeVg)" fill-rule="evenodd"/></g>';
    return (abEnergia._c[K] = { defs: defs, body: body });
  }
