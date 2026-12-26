  /* ---------- Absoluto Infinito · componente 6: energía cósmica interior de los lóbulos del infinito ----------
     Dos campos independientes (lóbulo derecho e izquierdo), generados con el mismo sistema procedural del plasma del anillo
     (ruido Perlin 3D fractal + deformación del dominio) a escala reducida. Cada campo es una textura única en caché, recortada al
     interior del lóbulo y situada debajo del metal, que cubre los bordes y el cruce central. Las corrientes se pellizcan hacia el cruce.
     Coordenadas locales del símbolo (origen en el cruce). Sin imágenes externas. */
  var ABI_DEFAULTS = { seedR: 7311, seedL: 90517, time: 0, evolution: 0.3, flow: 0, pulse: 0, transfer: 0, density: 1, brightness: 0.65, overload: 0 };
  function abInfNoise(seed) {
    var S = seed, perm = new Uint8Array(512), i, j, t, pp = [];
    function rnd() { S |= 0; S = S + 0x6D2B79F5 | 0; var q = Math.imul(S ^ S >>> 15, 1 | S); q = q + Math.imul(q ^ q >>> 7, 61 | q) ^ q; return ((q ^ q >>> 14) >>> 0) / 4294967296; }
    for (i = 0; i < 256; i++) pp.push(i);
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
    return function (x, y, z, o) { var s = 0, a = 0.5, n = 0, k; for (k = 0; k < o; k++) { s += a * noise(x, y, z); n += a; x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s / n * 0.5 * 1.45 + 0.5; };
  }
  /* geometría de cada campo: lado (+1 derecho, -1 izquierdo), caja local */
  var ABI_BOX = { x0: -4, y0: -58, w: 156, h: 116 };
  function abInfEnergiaPixels(side, ppu, PR) {
    var Pm = {}, k0; for (k0 in ABI_DEFAULTS) Pm[k0] = (PR && PR[k0] != null) ? PR[k0] : ABI_DEFAULTS[k0];
    ppu = ppu || 2.6;
    var BX = (PR && PR.box) || ABI_BOX, LY = !!(PR && PR.layers), NE = !!(PR && PR.noEdge), RM = (PR && PR.rmax) ? [BX.x0 + BX.w / 2, PR.rmax] : null;
    var W = Math.round(BX.w * ppu), H = Math.round(BX.h * ppu), fbm = abInfNoise(side > 0 ? Pm.seedR : Pm.seedL), tz = Pm.time * Pm.evolution + (side > 0 ? 0 : 41.7);
    function sm(a, b, x) { var u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }
    var PAL = [[0, 7, 0, 18], [0.15, 24, 0, 53], [0.35, 51, 0, 118], [0.55, 101, 0, 213], [0.7, 146, 0, 255], [0.85, 191, 66, 255], [1, 228, 161, 255]];
    function ramp(v, o) { var k; v = Math.max(0, Math.min(1, v)); for (k = 1; k < PAL.length; k++) if (v <= PAL[k][0]) { var a = PAL[k - 1], b = PAL[k], u = (v - a[0]) / (b[0] - a[0]); o[0] = a[1] + (b[1] - a[1]) * u; o[1] = a[2] + (b[2] - a[2]) * u; o[2] = a[3] + (b[3] - a[3]) * u; return; } o[0] = 228; o[1] = 161; o[2] = 255; }
    var N = W * H, R = new Float32Array(N), G = new Float32Array(N), Bc = new Float32Array(N), col = [0, 0, 0], ix, iy, LYR = null;
    if (LY) { LYR = []; for (ix = 0; ix < 3; ix++) LYR.push([new Float32Array(N), new Float32Array(N), new Float32Array(N)]); }
    /* la concentración principal se desplaza un poco de un lóbulo a otro para que no sean idénticos */
    var cx0 = side > 0 ? 82 : 88, cy0 = side > 0 ? 12 : 15;
    for (iy = 0; iy < H; iy++) for (ix = 0; ix < W; ix++) {
      var xp = BX.x0 + (side > 0 ? ix + 0.5 : W - 1 - ix + 0.5) / ppu, y = BX.y0 + (iy + 0.5) / ppu, o = iy * W + ix;
      if (RM && (xp - RM[0]) * (xp - RM[0]) + y * y > RM[1] * RM[1]) continue;
      var uu = (xp - 80) / 66, vv = (y - 6) / 40, ee = uu * uu + vv * vv, edge = NE ? 1 : 1 - 0.8 * sm(0.5, 1.15, ee);
      var yy = y * (1.6 - Math.max(0, Math.min(1, xp / 146))), nx = xp * 0.05, ny = yy * 0.085;
      var w1 = fbm(nx + 5.1, ny + 2.3, tz + 1.7, 3) - 0.5, w2 = fbm(nx + 9.4, ny + 7.7, tz + 4.2, 3) - 0.5;
      var xc = nx + w1 * 1.7, yc = ny + w2 * 1.7;
      var dens = fbm(xc, yc, tz, 4) * Pm.density, D = sm(0.26, 0.74, dens);
      var mass = Math.exp(-Math.pow((xp - cx0) / 44, 2) - Math.pow((y - cy0) / 17, 2)) * (0.55 + 0.9 * fbm(xc * 1.6 + 20, yc * 1.6 + 20, tz + 3, 3)) + 0.28 * Math.exp(-ee * 1.4);
      var low = 0.5 + 0.85 * sm(-22, 26, y);
      var r1 = fbm(xc * 1.7 + 40, yc * 1.7 + 40, tz + 6, 4) - 0.5, fil = Math.pow(Math.max(0, 1 - Math.abs(r1) * 8.5), 1.7), glow = Math.pow(Math.max(0, 1 - Math.abs(r1) * 3.2), 2.0);
      var r2 = fbm(xc * 3.1 + 70, yc * 3.1 + 70, tz + 9, 3) - 0.5, fil2 = Math.pow(Math.max(0, 1 - Math.abs(r2) * 11), 2.0) * 0.6;
      var vis = sm(0.34, 0.62, fbm(nx * 0.9 + 90, ny * 0.9 + 90, tz + 12, 2));
      var core = Math.exp(-Math.pow((xp - (cx0 - 2)) / 17, 2) - Math.pow((y - (cy0 + 1)) / 5.5, 2)) * (0.6 + 0.8 * fbm(xc * 2 + 130, yc * 2 + 130, tz + 15, 3));
      /* nebulosa violeta difuminada, a gran escala, por detrás de las turbulencias */
      var neb = sm(0.3, 0.74, fbm(nx * 0.4 + 60, ny * 0.4 + 60, tz * 0.6 + 30, 3)) * (0.45 + 0.7 * Math.exp(-ee * 0.9));
      var dust = Math.pow(Math.max(0, fbm(xp * 0.9 + 300, y * 0.9 + 300, tz + 20, 2) - 0.74) * 3.2, 1.6) * 0.5 * edge;
      var pB = 0.11 + 0.17 * neb * low + 0.24 * D * low + 0.2 * mass * D + dust, pM = glow * 0.34 * D * mass * (0.4 + vis),
          pF = (fil * vis + fil2 * vis * 0.6) * 0.8 * (0.15 + 0.95 * mass) * (0.3 + 0.7 * D) * low + 0.42 * core * (0.5 + fil + glow * 0.5);
      var v0 = pB + pM + pF, v = v0;
      if (v > 0.5) v = 0.5 + (v - 0.5) * 0.85;
      v *= edge * sm(2, 24, xp) * Pm.brightness / 0.65 * 0.98 * (1 + 0.5 * Pm.overload);
      ramp(v, col); var colT0, colB0, colBM0;
      if (LY) { colT0 = [col[0], col[1], col[2]]; colB0 = [0, 0, 0]; colBM0 = [0, 0, 0]; var sB = pB / v0, sM = pM / v0; ramp(v * sB, colB0); ramp(v * (sB + sM), colBM0); }
      /* matices magenta y amatista en las concentraciones de energía */
      var am = fbm(xp * 0.11 + 150, y * 0.14 + 150, tz + 25, 2), mg = sm(0.3, 0.7, v) * sm(0.45, 0.7, am) * (0.2 + 0.5 * core + 0.3 * mass), ame = sm(0.25, 0.6, v) * sm(0.5, 0.75, 1 - am) * 0.35;
      col[0] += (214 - col[0]) * mg * 0.5 + (153 - col[0]) * ame * 0.3; col[1] += (52 - col[1]) * mg * 0.5 + (102 - col[1]) * ame * 0.3; col[2] += (226 - col[2]) * mg * 0.4 + (214 - col[2]) * ame * 0.3;
      R[o] = col[0]; G[o] = col[1]; Bc[o] = col[2];
      if (LY) {
        var ch;
        for (ch = 0; ch < 3; ch++) {
          var tn = col[ch] - colT0[ch], l0 = colB0[ch], l1 = colBM0[ch], l2 = colT0[ch];
          if (tn < 0) { var fc = l2 > 0 ? Math.max(0, (l2 + tn) / l2) : 0; l0 *= fc; l1 *= fc; } else { l0 += tn * sB; l1 += tn * (sB + sM); }
          LYR[0][ch][o] = l0; LYR[1][ch][o] = l1; LYR[2][ch][o] = col[ch];
        }
      }
    }
    function blur(a) { var t = new Float32Array(N), x, y, p; for (y = 0; y < H; y++) for (x = 0; x < W; x++) { p = y * W + x; t[p] = (a[y * W + Math.max(0, x - 1)] + 2 * a[p] + a[y * W + Math.min(W - 1, x + 1)]) * 0.25; } for (y = 0; y < H; y++) for (x = 0; x < W; x++) { p = y * W + x; a[p] = (t[Math.max(0, y - 1) * W + x] + 2 * t[p] + t[Math.min(H - 1, y + 1) * W + x]) * 0.25; } }
    blur(R); blur(G); blur(Bc); blur(R); blur(G); blur(Bc);
    var px = new Uint8ClampedArray(N * 4), q;
    for (q = 0; q < N; q++) { px[q * 4] = R[q]; px[q * 4 + 1] = G[q]; px[q * 4 + 2] = Bc[q]; px[q * 4 + 3] = 255; }
    var out = { px: px, W: W, H: H };
    if (LY) {
      /* capa 0 opaca (color); capas 1 y 2 "por encima" con alfa mínimo que reproduce el nivel siguiente: no dependen de modos de mezcla
         y, aunque se desfasen respecto a la base, solo mezclan colores de la paleta (sin virar de tono) */
      out.layers = [];
      var l3, ch2, Lc, pl, Pm3, Am;
      Lc = LYR[0]; pl = new Uint8ClampedArray(N * 4); for (ch2 = 0; ch2 < 3; ch2++) { blur(Lc[ch2]); blur(Lc[ch2]); }
      for (q = 0; q < N; q++) { pl[q * 4] = Lc[0][q]; pl[q * 4 + 1] = Lc[1][q]; pl[q * 4 + 2] = Lc[2][q]; pl[q * 4 + 3] = 255; }
      out.layers.push(pl);
      for (l3 = 1; l3 < 3; l3++) {
        var Lp = LYR[l3 - 1], Ln = LYR[l3]; Pm3 = [new Float32Array(N), new Float32Array(N), new Float32Array(N)]; Am = new Float32Array(N);
        for (q = 0; q < N; q++) {
          var al2 = 0, c3;
          for (c3 = 0; c3 < 3; c3++) { var dd = Ln[c3][q] - Lp[c3][q], rr = 255 - Lp[c3][q]; if (dd > 0 && rr > 0.5) { var aa = dd / rr; if (aa > al2) al2 = aa; } }
          if (al2 < 0.004) continue; if (al2 > 1) al2 = 1;
          Am[q] = al2; for (c3 = 0; c3 < 3; c3++) Pm3[c3][q] = al2 * Math.max(0, Math.min(255, Lp[c3][q] + (Ln[c3][q] - Lp[c3][q]) / al2));
        }
        blur(Pm3[0]); blur(Pm3[1]); blur(Pm3[2]); blur(Am); blur(Pm3[0]); blur(Pm3[1]); blur(Pm3[2]); blur(Am);
        pl = new Uint8ClampedArray(N * 4);
        for (q = 0; q < N; q++) { var A2 = Am[q]; if (A2 < 0.002) continue; pl[q * 4] = Pm3[0][q] / A2; pl[q * 4 + 1] = Pm3[1][q] / A2; pl[q * 4 + 2] = Pm3[2][q] / A2; pl[q * 4 + 3] = A2 * 255; }
        out.layers.push(pl);
      }
    }
    return out;
  }
  /* mk(lobeR, lobeL) -> {defs, body}: se inserta dentro de abInfinito, bajo el metal */
  function abInfEnergia(lobeR, lobeL) {
    abInfEnergia._u = abInfEnergia._u || {};
    function tex(side) {
      var key = side > 0 ? "R" : "L", url = abInfEnergia._u[key] || (side > 0 ? "img/absinf/inf-der.png" : "img/absinf/inf-izq.png");
      if (!url && typeof document !== "undefined") {
        try {
          var tx = abInfEnergiaPixels(side, 2.6), cv = document.createElement("canvas"); cv.width = tx.W; cv.height = tx.H;
          cv.getContext("2d").putImageData(new ImageData(tx.px, tx.W, tx.H), 0, 0);
          url = cv.toDataURL("image/png");
          try { var bin = atob(url.split(",")[1]), u8 = new Uint8Array(bin.length), q; for (q = 0; q < bin.length; q++) u8[q] = bin.charCodeAt(q); url = URL.createObjectURL(new Blob([u8], { type: "image/png" })); } catch (e2) { }
        } catch (e) { url = ""; }
        abEnergiaInfSet(key, url);
      }
      return url || (abInfEnergia._url && abInfEnergia._url[key]) || "";
    }
    function abEnergiaInfSet(key, url) { abInfEnergia._u[key] = url; }
    var B = ABI_BOX;
    var defs = '<clipPath id="abiEcR"><path d="' + lobeR + '"/></clipPath><clipPath id="abiEcL"><path d="' + lobeL + '"/></clipPath>';
    var an = (typeof abiGen === "function" && typeof document !== "undefined");
    function abiVg(id, cx) { var st = "", r, e, al; for (r = 0.6; r <= 1.101; r += 0.05) { e = r * r; var u = Math.max(0, Math.min(1, (e - 0.5) / 0.65)); al = 0.8 * u * u * (3 - 2 * u) * 0.94; st += '<stop offset="' + (r / 1.1).toFixed(3) + '" stop-color="#07001a" stop-opacity="' + al.toFixed(3) + '"/>'; } return '<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" gradientTransform="translate(' + cx + ' 6) scale(66 40)" cx="0" cy="0" r="1.1"><stop offset="0" stop-color="#07001a" stop-opacity="0"/>' + st + '</radialGradient>'; }
    if (an) { abiGen(); defs += abiVg("abiEdR", 80) + abiVg("abiEdL", -80) + '<radialGradient id="abiTr"><stop offset="0" stop-color="#fbf4ff" stop-opacity=".95"/><stop offset=".35" stop-color="#c58cff" stop-opacity=".55"/><stop offset="1" stop-color="#984fff" stop-opacity="0"/></radialGradient>'; }
    function lobe(side, nm, clip) {
      return '<g data-energia-infinito="' + nm + '" clip-path="url(#' + clip + ')"><image data-abi-static="1" href="' + tex(side) + '" x="' + (side > 0 ? B.x0 : -B.x0 - B.w) + '" y="' + B.y0 + '" width="' + B.w + '" height="' + B.h + '" preserveAspectRatio="none"/>' + (an ? abiMarkup(side) : '') + '</g>';
    }
    var body = (an ? '<g data-abi-root="1">' : '') + lobe(1, "der", "abiEcR") + lobe(-1, "izq", "abiEcL") + (an ? '</g>' : '');
    return { defs: defs, body: body };
  }
