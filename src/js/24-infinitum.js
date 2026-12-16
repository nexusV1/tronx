/* INFINITUM — Más allá de la eternidad (preparación: solo pines y anuncio; sin obtención ni activación) */
  var MX_INF_PINS = [
    { id: "inf1", n: "Fragmento Eterno" },
    { id: "inf2", n: "Bucle Temporal" },
    { id: "inf3", n: "Singularidad" },
    { id: "inf4", n: "Paradoja" },
    { id: "inf5", n: "Horizonte Absoluto" },
    { id: "inf6", n: "Génesis Eterna" },
    { id: "inf7", n: "Omega Infinito" },
    { id: "inf8", n: "El Inconmensurable" }
  ];
  /* Pines INFINITUM: vectoriales, sin imágenes. Colores del tema por variables CSS (--ia mid, --ib claro, --ic blanco, --id fondo)
     y cada capa móvil lleva una clase (inf-orbit, inf-spin, inf-pulse, inf-twinkle) para animarla después desde CSS. */
  var infN = 0;
  function infP(cx, cy, r, a) { a = a * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function infF(n) { return (+n).toFixed(1); }
  function infArc(cx, cy, r, a0, a1) { var p = infP(cx, cy, r, a0), q = infP(cx, cy, r, a1); return "M" + infF(p[0]) + " " + infF(p[1]) + "A" + r + " " + r + " 0 " + (Math.abs(a1 - a0) > 180 ? 1 : 0) + " " + (a1 > a0 ? 1 : 0) + " " + infF(q[0]) + " " + infF(q[1]); }
  function infHead(cx, cy, r, a, dir, len, wd) { var p = infP(cx, cy, r, a), t = [-Math.sin(a * Math.PI / 180) * dir, Math.cos(a * Math.PI / 180) * dir], n = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)]; return "M" + infF(p[0] + t[0] * len) + " " + infF(p[1] + t[1] * len) + "L" + infF(p[0] + n[0] * wd) + " " + infF(p[1] + n[1] * wd) + "L" + infF(p[0] - n[0] * wd) + " " + infF(p[1] - n[1] * wd) + "Z"; }
  function infPoly(R, n, a0) { var o = ""; for (var i = 0; i < n; i++) { var q = infP(50, 50, R, a0 + i * 360 / n); o += (i ? "L" : "M") + infF(q[0]) + " " + infF(q[1]); } return o + "Z"; }
  function infStar(R, r, n, a0) { var o = ""; for (var i = 0; i < n * 2; i++) { var q = infP(50, 50, i % 2 ? r : R, a0 + i * 180 / n); o += (i ? "L" : "M") + infF(q[0]) + " " + infF(q[1]); } return o + "Z"; }
  function infRnd(seed) { var x = seed * 9301 + 49297; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function infSp(x, y, s, o) { var k = s * .22; return '<path d="M' + x + " " + (y - s) + "Q" + (x + k) + " " + (y - k) + " " + (x + s) + " " + y + "Q" + (x + k) + " " + (y + k) + " " + x + " " + (y + s) + "Q" + (x - k) + " " + (y + k) + " " + (x - s) + " " + y + "Q" + (x - k) + " " + (y - k) + " " + x + " " + (y - s) + 'Z" fill="#fff" fill-opacity="' + (o || 1) + '"/>'; }
  var INF_LEM = "M50 50C42 36 22 36 22 50C22 64 42 64 50 50C58 36 78 36 78 50C78 64 58 64 50 50Z";
  var INF_SHAPE = [
    "M50 3A47 47 0 1 0 50.01 3Z", infPoly(48, 6, -90), "M50 3A47 47 0 1 0 50.01 3Z",
    "M50 2Q43.2 9.8 8.6 18.9V54.6C8.6 76 30 90 50 98C70 90 91.4 76 91.4 54.6V18.9Q56.8 9.8 50 2Z", infPoly(48, 8, -67.5), infStar(48, 41.5, 12, -90),
    "M24 4H76Q96 4 96 24V76Q96 96 76 96H24Q4 96 4 76V24Q4 4 24 4Z", infStar(49, 40, 16, -90)
  ];
  // Bucle Temporal: marco hexagonal y reloj con flechas (medido sobre la referencia)
  function infBucle(u, px, lite) {
    var CX = 50.8, CY = 50.3, o;
    function pt(a) { return a.map(function (q) { return infF(q[0]) + "," + infF(q[1]); }).join(" "); }
    function HX(i) {
      var sx = 1 - 2 * i / 89.2, sy = 1 - 2 * i / 99.8;
      return [[50, .2], [94.6, 25.6], [94.6, 74.8], [50, 100], [5.4, 74.8], [5.4, 25.6]].map(function (v) { return [50 + (v[0] - 50) * sx, 50 + (v[1] - 50) * sy]; });
    }
    function ar(r, a0, a1) { var p0 = infP(CX, CY, r, a0), p1 = infP(CX, CY, r, a1); return "M" + infF(p0[0]) + " " + infF(p0[1]) + "A" + r + " " + r + " 0 " + ((a1 - a0 + 360) % 360 > 180 ? 1 : 0) + " 1 " + infF(p1[0]) + " " + infF(p1[1]); }
    function bd(r, a0, a1, w0, w1) {
      var n = lite ? 10 : 22, ou = [], inn = [];
      for (var i = 0; i <= n; i++) { var t = i / n, a = a0 + (a1 - a0) * t, w = w0 + (w1 - w0) * t * t, po = infP(CX, CY, r + w * .55, a), pi = infP(CX, CY, r - w * .45, a); ou.push(infF(po[0]) + "," + infF(po[1])); inn.unshift(infF(pi[0]) + "," + infF(pi[1])); }
      return ou.concat(inn).join(" ");
    }
    function sp(x, y, s, op) { return '<path d="M' + x + " " + infF(y - s) + "Q" + x + " " + y + " " + infF(x + s * .8) + " " + y + "Q" + x + " " + y + " " + x + " " + infF(y + s) + "Q" + x + " " + y + " " + infF(x - s * .8) + " " + y + "Q" + x + " " + y + " " + x + " " + infF(y - s) + 'Z" fill="#fff" fill-opacity="' + op + '"/>'; }
    var O = HX(0), N = HX(4.2), side = [
      ["#f6f0fe", "#a468f8", "#8a48e8", .7, .22], ["#dab9f9", "#5a2cb8", "#3a1790", .3, .25], ["#e6bffb", "#8a48e4", "#6a2ec8", .42, .5],
      ["#f0b0fb", "#ae44e6", "#8f2cd8", .45, .5], ["#fceefb", "#8c52e8", "#7a42d8", .5, .3], ["#ffffff", "#efe2fd", "#c9a4f4", .3, .4]], defs = "", bands = "";
    side.forEach(function (c, j) {
      var a = O[j], b = O[(j + 1) % 6], a2 = N[j], b2 = N[(j + 1) % 6], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = (a2[0] + b2[0]) / 2, ny = (a2[1] + b2[1]) / 2;
      defs += '<linearGradient id="' + u + "s" + j + '" gradientUnits="userSpaceOnUse" x1="' + infF(mx) + '" y1="' + infF(my) + '" x2="' + infF(nx) + '" y2="' + infF(ny) + '"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".22" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></linearGradient>';
      bands += '<polygon points="' + pt([a, b, b2, a2]) + '" fill="url(#' + u + "s" + j + ')" stroke="url(#' + u + "s" + j + ')" stroke-width=".2"/>';
      defs += '<linearGradient id="' + u + "g" + j + '" gradientUnits="userSpaceOnUse" x1="' + infF(a[0]) + '" y1="' + infF(a[1]) + '" x2="' + infF(b[0]) + '" y2="' + infF(b[1]) + '"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="' + infF(Math.max(0, c[3] - .22)) + '" stop-color="#fff" stop-opacity="0"/><stop offset="' + c[3] + '" stop-color="#fff" stop-opacity="' + c[4] + '"/><stop offset="' + infF(Math.min(1, c[3] + .22)) + '" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>';
      bands += '<polygon points="' + pt([a, b, b2, a2]) + '" fill="url(#' + u + "g" + j + ')"/>';
      if (j === 2 || j === 3) bands += '<path d="M' + infF(a2[0]) + " " + infF(a2[1]) + "L" + infF(b2[0]) + " " + infF(b2[1]) + '" stroke="#f6eaff" stroke-width=".6" stroke-opacity=".8"/>';
    });
    defs += '<radialGradient id="' + u + 'fl" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#12045a"/><stop offset=".55" stop-color="#0a0238"/><stop offset="1" stop-color="#05011a"/></radialGradient>'
      + '<radialGradient id="' + u + 'nb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7a22f0" stop-opacity=".55"/><stop offset="1" stop-color="#4a10b8" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'wh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#e6c8ff" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'a1" gradientUnits="userSpaceOnUse" x1="38" y1="0" x2="84" y2="0"><stop offset="0" stop-color="#d060f0" stop-opacity="0"/><stop offset=".1" stop-color="#d968e7" stop-opacity=".9"/><stop offset=".28" stop-color="#fdfdfd"/><stop offset=".5" stop-color="#e7abfa"/><stop offset=".7" stop-color="#d999f8"/><stop offset=".82" stop-color="#bd73f6"/><stop offset="1" stop-color="#a46af0"/></linearGradient>'
      + '<linearGradient id="' + u + 'a2" gradientUnits="userSpaceOnUse" x1="53" y1="0" x2="20" y2="0"><stop offset="0" stop-color="#922af7"/><stop offset=".4" stop-color="#9e34f5"/><stop offset=".6" stop-color="#b451f5"/><stop offset=".78" stop-color="#d89dfc"/><stop offset=".92" stop-color="#f0daff"/><stop offset="1" stop-color="#fff"/></linearGradient>'
      + '<linearGradient id="' + u + 'h1" gradientUnits="userSpaceOnUse" x1="70" y1="46" x2="84" y2="35"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f1dcff"/><stop offset="1" stop-color="#b98df5"/></linearGradient>'
      + '<linearGradient id="' + u + 'h2" gradientUnits="userSpaceOnUse" x1="30" y1="58" x2="18" y2="68"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fbeeff"/><stop offset="1" stop-color="#c08af4"/></linearGradient>'
      + '<linearGradient id="' + u + 'hd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf4ff"/><stop offset="1" stop-color="#d68cf6"/></linearGradient>'
      + '<radialGradient id="' + u + 'hb" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#dccdf8"/><stop offset="1" stop-color="#a58ad8"/></radialGradient>'
      + '<radialGradient id="' + u + 'cf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0a0236"/><stop offset=".3" stop-color="#05012a"/><stop offset=".72" stop-color="#07002c"/><stop offset="1" stop-color="#240a5c"/></radialGradient><radialGradient id="' + u + 'cg" gradientUnits="userSpaceOnUse" cx="50.7" cy="78" r="30"><stop offset="0" stop-color="#8a2cf5" stop-opacity=".75"/><stop offset=".55" stop-color="#5a14d0" stop-opacity=".35"/><stop offset="1" stop-color="#3a0a9a" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'mh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf8ff"/><stop offset=".6" stop-color="#efe6fc"/><stop offset="1" stop-color="#c9b4ec"/></linearGradient>'
      + '<linearGradient id="' + u + 'hh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8ff"/><stop offset=".6" stop-color="#ebe0fb"/><stop offset="1" stop-color="#bba4e6"/></linearGradient>'
      + '<clipPath id="' + u + 'c"><polygon points="' + pt(HX(6.4)) + '"/></clipPath>';
    o = '<svg class="pin pin-inf inf-p2" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true"><defs>' + defs + '</defs><g transform="translate(50 50) scale(.975) translate(-50 -50)">';
    [[7, .05], [4.5, .08], [2.6, .12], [1.3, .2]].forEach(function (g) { o += '<polygon points="' + pt(O) + '" fill="none" stroke="#b070ff" stroke-width="' + g[0] + '" stroke-opacity="' + g[1] + '" stroke-linejoin="round"/>'; });
    o += bands;
    o += '<polygon points="' + pt(O) + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".4" stroke-linejoin="round"/><polygon points="' + pt(N) + '" fill="#02000a"/><polygon points="' + pt(HX(6)) + '" fill="none" stroke="#dccbfa" stroke-width=".5" stroke-opacity=".92"/><polygon points="' + pt(HX(6.4)) + '" fill="url(#' + u + 'fl)"/>';
    var a = '<circle cx="24" cy="50" r="22" fill="url(#' + u + 'nb)" fill-opacity=".35"/><circle cx="72" cy="74" r="22" fill="url(#' + u + 'nb)" fill-opacity=".3"/><circle cx="68" cy="26" r="16" fill="url(#' + u + 'nb)" fill-opacity=".5"/>';
    function wisp(r, a0, a1, w, col, op, wob, ph) { // cinta afilada y ondulada (rastro)
      var n = lite ? 12 : 36, ou = [], inn = [];
      for (var i = 0; i <= n; i++) {
        var t = i / n, an = a0 + (a1 - a0) * t, rr = r + wob * Math.sin(t * 5 + ph), hw = w / 2 * Math.pow(Math.sin(Math.PI * Math.pow(t, .6)), .85), po = infP(CX, CY, rr + hw, an), pi = infP(CX, CY, rr - hw, an);
        ou.push(infF(po[0]) + "," + infF(po[1])); inn.unshift(infF(pi[0]) + "," + infF(pi[1]));
      }
      return '<polygon points="' + ou.concat(inn).join(" ") + '" fill="' + col + '" fill-opacity="' + op + '"/>';
    }
    a += wisp(30.2, 262, 160, 1.3, "#ec66f6", .9, .8, 1) + wisp(32.4, 254, 176, 1.0, "#9112c7", .85, .7, 2) + wisp(33.8, 244, 192, 1.3, "#8119b2", .8, .8, 4) + wisp(29.2, 248, 186, .8, "#f08cff", .8, .6, 3) + wisp(31.4, 238, 176, .5, "#fff", .6, .5, 5) + wisp(30.8, 230, 166, 1.1, "#7705ca", .8, .9, 6) + wisp(34.8, 262, 214, .6, "#c040ff", .7, .5, 7);
    a += wisp(27.2, 172, 0, 2.2, "#a20ee4", .9, .4, 0) + wisp(29.6, 92, -8, 1.3, "#c030f0", .85, .8, 1) + wisp(28.2, 84, 22, .9, "#ff9cff", .8, .6, 2) + wisp(32.2, 82, 8, 1.1, "#8a18d8", .75, .7, 3) + wisp(30.6, 76, 14, .5, "#fff", .6, .5, 4) + wisp(33.6, 66, 6, .8, "#7a0fbc", .7, .6, 5);
    if (!lite) { a += '<circle cx="21" cy="40" r=".5" fill="#fff" fill-opacity=".85"/><circle cx="19.6" cy="52" r=".4" fill="#f4c8ff" fill-opacity=".8"/><circle cx="24" cy="30" r=".45" fill="#fff" fill-opacity=".7"/><circle cx="78" cy="62" r=".45" fill="#fff" fill-opacity=".8"/><circle cx="80.5" cy="54" r=".4" fill="#f4c8ff" fill-opacity=".7"/>'; }
    a += '<ellipse cx="50.4" cy="77.4" rx="6.5" ry="2.4" fill="url(#' + u + 'wh)" fill-opacity=".85"/>';
    var HX0 = 50.7, HY0 = 50.5;
    a += '<circle cx="' + HX0 + '" cy="' + HY0 + '" r="26.6" fill="none" stroke="#2a0a80" stroke-width="2.6" stroke-opacity=".85"/><path d="' + ar(25.4, 60, 160) + '" fill="none" stroke="#c849fd" stroke-width="1.2" stroke-opacity=".6" stroke-linecap="round"/><path d="' + ar(30, 150, 215) + '" fill="none" stroke="#7a22d0" stroke-width="1.2" stroke-opacity=".6" stroke-linecap="round"/><circle cx="' + HX0 + '" cy="' + HY0 + '" r="25" fill="url(#' + u + 'cf)"/><circle cx="' + HX0 + '" cy="' + HY0 + '" r="25" fill="url(#' + u + 'cg)"/><circle cx="' + HX0 + '" cy="' + HY0 + '" r="25.2" fill="none" stroke="#0c0034" stroke-width=".8"/>';
    if (!lite) a += '<circle cx="' + HX0 + '" cy="' + HY0 + '" r="22.4" fill="none" stroke="#2a0f8a" stroke-width=".5" stroke-opacity=".6"/><circle cx="' + HX0 + '" cy="' + HY0 + '" r="17" fill="none" stroke="#1a0a52" stroke-width=".5" stroke-opacity=".6"/><circle cx="' + HX0 + '" cy="' + HY0 + '" r="12" fill="none" stroke="#150742" stroke-width=".5" stroke-opacity=".6"/>';
    var RM = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
    for (var h = 0; h < 12; h++) {
      var an = h * 30 - 90, pp = infP(HX0, HY0, 19.9, an);
      if (lite) a += '<circle cx="' + infF(pp[0]) + '" cy="' + infF(pp[1]) + '" r="' + (h % 3 ? .8 : 1.2) + '" fill="#d9b4f9"/>';
      else a += '<text x="0" y="0" font-family="Times New Roman,Georgia,serif" font-size="4.5" fill="#cf9ff2" text-anchor="middle" dominant-baseline="central" transform="translate(' + infF(pp[0]) + " " + infF(pp[1]) + ") rotate(" + (h * 30) + ') scale(.78 1.12)">' + RM[h] + "</text>";
    }
    a += '<circle cx="37.9" cy="29.4" r=".28" fill="#e8c8ff" fill-opacity=".7"/><circle cx="63.3" cy="29.6" r=".25" fill="#e8c8ff" fill-opacity=".7"/><circle cx="26.8" cy="50.5" r=".3" fill="#e8c8ff" fill-opacity=".7"/><circle cx="74.6" cy="50.5" r=".25" fill="#e8c8ff" fill-opacity=".7"/>' + sp(50.7, 25.9, .8, .6) + sp(50.7, 61.8, .8, .5) + sp(50.7, 73.7, 1, .6);
    a += '<path d="M49.9 51 V35.4 Q49.9 33.9 51 32.6 Q52.1 33.9 52.1 35.4 V51Z" fill="#000" fill-opacity=".4" transform="translate(.7 .8)"/><path d="M49.9 51 V35.4 Q49.9 33.9 51 32.6 Q52.1 33.9 52.1 35.4 V51Z" fill="url(#' + u + 'mh)" stroke="#fff" stroke-opacity=".5" stroke-width=".2"/>';
    a += '<g transform="translate(' + HX0 + " " + HY0 + ') rotate(28)"><path d="M2 -.85 L12.4 -1.25 L15 -.5 Q15.3 0 15 .5 L12.4 1.35 L2 .85Z" fill="#000" fill-opacity=".4" transform="translate(.5 .8)"/><path d="M2 -.85 L12.4 -1.25 L15 -.5 Q15.3 0 15 .5 L12.4 1.35 L2 .85Z" fill="url(#' + u + 'hh)" stroke="#fff" stroke-opacity=".5" stroke-width=".2"/></g>';
    a += '<circle cx="' + HX0 + '" cy="' + HY0 + '" r="2.5" fill="url(#' + u + 'hb)" stroke="#cdb9f2" stroke-width=".35"/><circle cx="' + infF(HX0 - .6) + '" cy="' + infF(HY0 - .7) + '" r=".9" fill="#fff" fill-opacity=".7"/>';
    function bn(a0, a1, ro0, ro1, ri0, ri1, cap) { // banda de radio variable (medida)
      var n = lite ? 12 : 30, ou = [], inn = [], cp = [];
      for (var i = 0; i <= n; i++) { var t = i / n, an = a0 + (a1 - a0) * t, po = infP(CX, CY, ro0 + (ro1 - ro0) * t, an), pi = infP(CX, CY, ri0 + (ri1 - ri0) * t, an); ou.push(infF(po[0]) + "," + infF(po[1])); inn.unshift(infF(pi[0]) + "," + infF(pi[1])); }
      if (cap) {
        var rd = (ro0 + ri0) / 2, c = infP(CX, CY, rd, a0), w = (ro0 - ri0) / 2, ra = a0 * Math.PI / 180, ux = Math.cos(ra), uy = Math.sin(ra), bx = Math.sin(ra), by = -Math.cos(ra);
        for (var k2 = 1; k2 < 12; k2++) { var ph = Math.PI - Math.PI * k2 / 12; cp.push(infF(c[0] + w * (Math.cos(ph) * ux + Math.sin(ph) * bx)) + "," + infF(c[1] + w * (Math.cos(ph) * uy + Math.sin(ph) * by))); }
      }
      return ou.concat(inn).concat(cp).join(" ");
    }
    function ln(r0, r1, a0, a1) { var n = lite ? 12 : 30, q = []; for (var i = 0; i <= n; i++) { var t = i / n, p = infP(CX, CY, r0 + (r1 - r0) * t, a0 + (a1 - a0) * t); q.push((i ? "L" : "M") + infF(p[0]) + " " + infF(p[1])); } return q.join(""); }
    var H1 = "84.6,33.8 80.9,37.5 75.8,38.7 69.6,40.6 83.9,49.7", H2 = "17.6,53.6 17.6,69.4 21.4,65.1 25.6,63.3 32.1,61.2";
    var B1 = bn(242, 338, 31.9, 32.9, 27.4, 27.6), B2 = bn(88, 154, 31.6, 32.9, 27.4, 28.4, 1);
    a += '<polygon points="' + B1 + '" fill="url(#' + u + 'a1)"/><polygon points="' + B2 + '" fill="url(#' + u + 'a2)"/>';
    a += '<path d="' + ln(32, 32.8, 262, 336) + '" fill="none" stroke="#e2d0f2" stroke-opacity=".7" stroke-width=".5" stroke-linecap="round"/><path d="' + ln(27.4, 27.6, 262, 336) + '" fill="none" stroke="#f6d8fc" stroke-opacity=".85" stroke-width=".55" stroke-linecap="round"/><path d="' + ln(27.4, 28.3, 92, 152) + '" fill="none" stroke="#efc0fb" stroke-opacity=".85" stroke-width=".55" stroke-linecap="round"/><path d="' + ln(32.3, 32.9, 126, 152) + '" fill="none" stroke="#f0d0fc" stroke-opacity=".8" stroke-width=".55" stroke-linecap="round"/>';
    if (!lite) for (var sk = -1; sk <= 1; sk += 1) { a += '<path d="' + ln(29.7 + sk * 1.3, 30.2 + sk * 1.3, 266, 330) + '" fill="none" stroke="' + (sk ? '#fff' : '#c89cf4') + '" stroke-opacity="' + (sk ? .3 : .22) + '" stroke-width="' + (sk ? .35 : .6) + '" stroke-linecap="round"/><path d="' + ln(29.6 + sk * 1.3, 30.4 + sk * 1.3, 100, 148) + '" fill="none" stroke="' + (sk ? '#fff' : '#c89cf4') + '" stroke-opacity="' + (sk ? .3 : .22) + '" stroke-width="' + (sk ? .35 : .6) + '" stroke-linecap="round"/>'; }
    a += '<polygon points="' + H1 + '" fill="url(#' + u + 'h1)" stroke="#fff" stroke-opacity=".85" stroke-width=".45" stroke-linejoin="round"/><polygon points="' + H2 + '" fill="url(#' + u + 'h2)" stroke="#fff" stroke-opacity=".85" stroke-width=".45" stroke-linejoin="round"/>';
    if (!lite) a += '<path d="M78.4 38.2L83.5 49" stroke="#fff" stroke-opacity=".55" stroke-width=".5" fill="none"/><path d="M76.5 40L83.4 49.2" stroke="#fff" stroke-opacity=".35" stroke-width=".4" fill="none"/><path d="M23.5 64.2L17.9 54.2" stroke="#fff" stroke-opacity=".55" stroke-width=".5" fill="none"/><path d="M25 62.4L18.2 54.5" stroke="#fff" stroke-opacity=".35" stroke-width=".4" fill="none"/>';
    a += '<ellipse cx="50.5" cy="20.5" rx="4.2" ry="2.6" fill="url(#' + u + 'wh)"/>';
    a += sp(50.7, 13.2, 1.8, .9) + sp(15.2, 30.8, 1.3, .8) + sp(85, 30.8, 1.3, .8) + sp(84.2, 68.6, 1.4, .8) + sp(50.7, 87.1, 1.8, .9) + sp(17, 72, 1, .6);
    o += '<g clip-path="url(#' + u + 'c)">' + a + "</g>";
    return o + "</g></svg>";
  }
  function infSing(u, px, lite) {
    var o, a = "", T = -22, i;
    function ell(cx, cy, rx, ry, t0, t1, n) {
      var r = T * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), d = "";
      for (var i = 0; i <= n; i++) {
        var t = (t0 + (t1 - t0) * i / n) * Math.PI / 180, x = rx * Math.cos(t), y = ry * Math.sin(t);
        d += (i ? "L" : "M") + infF(cx + x * c - y * s) + " " + infF(cy + x * s + y * c);
      }
      return d;
    }
    function st(d, col, w, op, cap) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '" stroke-linecap="' + (cap || "round") + '" stroke-linejoin="round"/>'; }
    var n = lite ? 16 : 30;
    var defs = '<linearGradient id="' + u + 'rm" gradientUnits="userSpaceOnUse" x1="12" y1="8" x2="88" y2="92"><stop offset="0" stop-color="#f4e8ff"/><stop offset=".22" stop-color="#cfb0f4"/><stop offset=".55" stop-color="#9468e2"/><stop offset="1" stop-color="#b44fe0"/></linearGradient>'
      + '<linearGradient id="' + u + 'rb" gradientUnits="userSpaceOnUse" x1="50" y1="0" x2="50" y2="100"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#e060f0" stop-opacity=".45"/></linearGradient>'
      + '<radialGradient id="' + u + 'fd" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#07011e"/><stop offset=".6" stop-color="#04000f"/><stop offset="1" stop-color="#02000a"/></radialGradient>'
      + '<radialGradient id="' + u + 'ng" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9a34ff" stop-opacity=".95"/><stop offset="1" stop-color="#5a14c8" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#d890ff" stop-opacity=".55"/><stop offset="1" stop-color="#9a3cf0" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'hs" gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="88" y2="0"><stop offset="0" stop-color="#ff9a6a"/><stop offset=".25" stop-color="#ffd8c0"/><stop offset=".55" stop-color="#fff"/><stop offset=".85" stop-color="#ffd2e8"/><stop offset="1" stop-color="#ffb0e0"/></linearGradient>'
      + '<linearGradient id="' + u + 'hg" gradientUnits="userSpaceOnUse" x1="12" y1="0" x2="88" y2="0"><stop offset="0" stop-color="#ff5a90"/><stop offset=".3" stop-color="#e8409c"/><stop offset=".7" stop-color="#c040f0"/><stop offset="1" stop-color="#d868f4"/></linearGradient>'
      + '<radialGradient id="' + u + 'nv" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5a14d0"/><stop offset=".6" stop-color="#3a0aa8" stop-opacity=".7"/><stop offset="1" stop-color="#1a0670" stop-opacity="0"/></radialGradient><radialGradient id="' + u + 'gy" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#8a7aa4"/><stop offset="1" stop-color="#5a4a78" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'hd" cx=".5" cy=".5" r=".5"><stop offset=".8" stop-color="#000"/><stop offset="1" stop-color="#2a0a60"/></radialGradient>'
      + '<linearGradient id="' + u + 'fr" gradientUnits="userSpaceOnUse" x1="9" y1="0" x2="90" y2="0"><stop offset="0" stop-color="#ff9a78"/><stop offset=".2" stop-color="#ffc0b0"/><stop offset=".5" stop-color="#ffd8d0"/><stop offset=".85" stop-color="#ffb0d0"/><stop offset="1" stop-color="#ff98c8"/></linearGradient><linearGradient id="' + u + 'bk" gradientUnits="userSpaceOnUse" x1="90" y1="0" x2="20" y2="0"><stop offset="0" stop-color="#ffa8d0"/><stop offset=".3" stop-color="#e090ff"/><stop offset="1" stop-color="#b060f8"/></linearGradient>'
      + '<radialGradient id="' + u + 'hf" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#ffd0e8" stop-opacity=".5"/><stop offset="1" stop-color="#ff80c0" stop-opacity="0"/></radialGradient>'
      + '<clipPath id="' + u + 'c"><circle cx="50" cy="50" r="40.6"/></clipPath>';
    o = '<svg class="pin pin-inf inf-p3" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true"><defs>' + defs + '</defs>';
    o += '<circle cx="50" cy="50" r="46.4" fill="none" stroke="#9a3cf0" stroke-opacity=".35" stroke-width="7.4"/>';
    o += '<circle cx="50" cy="50" r="46.4" fill="none" stroke="url(#' + u + 'rm)" stroke-width="4.8"/>';
    o += '<circle cx="50" cy="50" r="46.4" fill="none" stroke="url(#' + u + 'rb)" stroke-width="6.4"/>';
    o += '<circle cx="50" cy="50" r="49.5" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".5"/><circle cx="50" cy="50" r="43.3" fill="none" stroke="#e8d6ff" stroke-opacity=".45" stroke-width=".4"/>';
    o += '<circle cx="50" cy="50" r="43" fill="#03000c"/><circle cx="50" cy="50" r="41.4" fill="none" stroke="#efe2ff" stroke-opacity=".8" stroke-width=".6"/>';
    o += '<circle cx="50" cy="50" r="40.6" fill="url(#' + u + 'fd)"/>';
    var rn = infRnd(33), pal = ["#6a10d8", "#7a14e4", "#9022eb", "#a040f2", "#b868f8", "#c890fb", "#5a0cc0", "#4a08a8"];
    function bl(cx, cy, rx, ry, rot, g, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + g + ')" fill-opacity="' + op + '" transform="rotate(' + rot + " " + cx + " " + cy + ')"/>'; }
    function fd(cx, cy, rx, ry, t0, t1, w, col, op) {
      var d = (t1 - t0) / 6;
      return st(ell(cx, cy, rx, ry, t0, t1, n), col, w * .3, op * .45) + st(ell(cx, cy, rx, ry, t0 + d, t1 - d, n), col, w * .6, op * .7) + st(ell(cx, cy, rx, ry, t0 + 2 * d, t1 - 2 * d, n), col, w, op);
    }
    a += bl(21, 21, 11, 8, -35, "gy", .5) + bl(77, 80, 26, 14, -38, "nv", 1) + bl(88, 66, 11, 18, -20, "nv", .8) + bl(24, 76, 18, 10, 10, "nv", .75) + bl(14, 50, 8, 14, 20, "nv", .6) + bl(50, 30, 32, 12, -18, "ng", .55) + bl(50, 64, 30, 9, -22, "ng", .3);
    var nb = lite ? 10 : 30, k2;
    for (i = 0; i < nb; i++) {
      var rr = 23 + rn() * 15, ry = rr * (.62 + rn() * .3), t0 = rn() * 360, t1 = t0 + 60 + rn() * 110, w = .5 + rn() * 1.4, ox = 49 + rn() * 3, oy = 50 + (rn() - .5) * 4;
      k2 = pal[Math.floor(rn() * pal.length)];
      a += fd(ox, oy, rr, ry, t0, t1, w * 3, k2, .2) + fd(ox, oy, rr, ry, t0, t1, w, k2, .9);
    }
    var HX = 50.4, HY = 50.9;
    a += '<circle cx="' + HX + '" cy="' + HY + '" r="27.4" fill="none" stroke="#3a0590" stroke-opacity=".5" stroke-width="3"/><circle cx="' + HX + '" cy="' + HY + '" r="25.5" fill="none" stroke="#6a0adc" stroke-opacity=".7" stroke-width="3"/><circle cx="' + HX + '" cy="' + HY + '" r="23.9" fill="none" stroke="#a220fc" stroke-opacity=".85" stroke-width="2.6"/><circle cx="' + HX + '" cy="' + HY + '" r="22.4" fill="none" stroke="#e090fc" stroke-opacity=".9" stroke-width="2"/>';
    function arcC(cx, cy, rx, ry, t0, t1, m) {
      var d = "", t;
      for (var k3 = 0; k3 <= m; k3++) { t = (t0 + (t1 - t0) * k3 / m) * Math.PI / 180; d += (k3 ? "L" : "M") + infF(cx + rx * Math.cos(t)) + " " + infF(cy + ry * Math.sin(t)); }
      return d;
    }
    function fa(cx, cy, rx, ry, t0, t1, w, col, op) {
      var dd = (t1 - t0) / 5, o4 = "";
      for (var q4 = 0; q4 < (lite ? 2 : 5); q4++) o4 += st(arcC(cx, cy, rx, ry, t0 + dd * q4 * .5, t1 - dd * q4 * .5, n), col, w, op * (q4 ? .4 : .55));
      return o4;
    }
    var hc = [[21.8, "#ffffff"], [23, "#f4dcff"], [25, "#dca0ff"], [27.5, "#b468f8"], [30.5, "#8a38f2"], [33.5, "#5a1ed0"]];
    function hcol(r2) { var q5 = 0; while (q5 < hc.length - 2 && r2 > hc[q5 + 1][0]) q5++; return hc[q5 + (r2 - hc[q5][0] > (hc[q5 + 1][0] - hc[q5][0]) / 2 ? 1 : 0)][1]; }
    var hr = infRnd(71), NH = lite ? 9 : 34;
    for (i = 0; i < NH; i++) {
      var q6 = Math.pow(i / NH, 1.25), r3 = 21.9 + q6 * 11.5 + hr() * .5, a0 = hr() * 360, sp = 100 + hr() * 190, wq = (.9 - q6 * .55) * (.4 + hr() * .9);
      a += fa(HX + (hr() - .5) * .8, HY + (hr() - .5) * .8, r3 * 1.04, r3 * .97, a0, a0 + sp, wq, hcol(r3), .95 - q6 * .55);
    }
    a += fa(HX, HY, 23.4, 22.6, 130, 400, 2.6, "#f0d4ff", .5) + fa(HX, HY, 22.6, 22, 150, 330, 1.4, "#fff", .85) + fa(HX, HY, 24.4, 23.6, 200, 330, 1.8, "#e6bcff", .55);
    for (i = 0; i < (lite ? 2 : 6); i++) { var r4 = 24 + i * 1.7; a += fa(HX, HY, r4 * 1.04, r4 * .97, 20 + i * 18, 170 + i * 14, 2.6 - i * .2, i % 2 ? "#8a30f0" : "#6a20e0", .3); a += fa(HX, HY, r4 * 1.02, r4, 190 + i * 22, 310 + i * 10, 2.2, "#9a40f8", .22); }
    var RC = Math.cos(T * Math.PI / 180), RS = Math.sin(T * Math.PI / 180), NL = lite ? 6 : 10;
    function eE(rx, rb, rf, t0, t1, m) {
      var d = "", x, y, t, sn;
      for (var k3 = 0; k3 <= m; k3++) { t = (t0 + (t1 - t0) * k3 / m) * Math.PI / 180; sn = Math.sin(t); x = rx * Math.cos(t); y = (sn > 0 ? rf : rb) * sn; d += (k3 ? "L" : "M") + infF(49.5 + x * RC - y * RS) + " " + infF(49.5 + x * RS + y * RC); }
      return d;
    }
    function lay(k3) { return { rx: 40.6 - k3 * 1.7, rb: 16.6 - k3 * .55, rf: 11.6 - k3 * .26 }; }
    var NC = ["#fff", "#ffa878", "#ff86b0", "#ffa8ec", "#f080ff", "#e270ff", "#d462fc", "#c456f8", "#b44af4", "#a440ee", "#9438e8", "#8430e0", "#742ad8"], WV = [1, .7, 1.25, .6, 1.05, .75, 1.15, .6, .95, .7, .9, .6];
    function pc(ly, ta, tb, col, wd, op) {
      var dd = tb - ta, S = lite ? 3 : 6, o3 = "";
      for (var q3 = 0; q3 < S; q3++) o3 += st(eE(ly.rx, ly.rb, ly.rf, ta, ta + dd * (1 - q3 / S * .9), n), col, wd, op * (q3 ? .34 : .5));
      return o3;
    }
    a += '<circle cx="' + HX + '" cy="' + HY + '" r="20.6" fill="url(#' + u + 'hd)"/><circle cx="' + HX + '" cy="' + HY + '" r="21.2" fill="none" stroke="#fdeaff" stroke-width="1.5"/><circle cx="' + HX + '" cy="' + HY + '" r="20.6" fill="none" stroke="#f0a8ff" stroke-opacity=".6" stroke-width=".6"/>';
    function crP(P, m) {
      var o6 = [], i6, j6, t, q, g = function (k4) { return P[Math.max(0, Math.min(P.length - 1, k4))]; };
      for (i6 = 0; i6 < P.length - 1; i6++) for (j6 = 0; j6 < m; j6++) {
        t = j6 / m; q = [];
        for (var c3 = 0; c3 < 2; c3++) q.push(.5 * ((2 * g(i6)[c3]) + (-g(i6 - 1)[c3] + g(i6 + 1)[c3]) * t + (2 * g(i6 - 1)[c3] - 5 * g(i6)[c3] + 4 * g(i6 + 1)[c3] - g(i6 + 2)[c3]) * t * t + (-g(i6 - 1)[c3] + 3 * g(i6)[c3] - 3 * g(i6 + 1)[c3] + g(i6 + 2)[c3]) * t * t * t));
        o6.push(q);
      }
      o6.push(P[P.length - 1]); return o6;
    }
    function pl(C, f0, f1, col, w, op) {
      var m2 = C.length, i7 = Math.floor(m2 * f0), j7 = Math.ceil(m2 * f1), d2 = "";
      for (var k5 = i7; k5 < j7 && k5 < m2; k5++) d2 += (k5 === i7 ? "M" : "L") + infF(C[k5][0]) + " " + infF(C[k5][1]);
      return st(d2, col, w, op);
    }
    function hp(P, col, w, op) {
      var C = crP(P, lite ? 3 : 6);
      return pl(C, 0, 1, col, w * .4, op * .5) + pl(C, .08, .86, col, w * .7, op * .75) + pl(C, .2, .7, col, w, op);
    }
    var HCR = ["#fff", "#ffe4d8", "#ffc8d8", "#ffe6f4", "#fff", "#f6c4ff", "#ecaaff", "#de92ff", "#ce7cfc", "#bc66f8", "#aa54f2"], HCL = ["#fff2e0", "#ffd8c0", "#ffc0c8", "#ffd0e8", "#ffe6f6", "#f8c8ff", "#eaa8ff", "#dc90ff", "#cc78fc", "#b862f8", "#a850f2"], NHP = lite ? 5 : 11, hj = infRnd(19);
    function pol(R, th) { return [HX + R * Math.cos(th * Math.PI / 180), HY + R * Math.sin(th * Math.PI / 180)]; }
    for (i = NHP - 1; i >= 0; i--) {
      var jj = i * .5, wj = Math.max(.32, .95 - i * .055), R2 = 23.4 + i * .65, jr = (hj() - .5) * .5;
      var PR = [[62 + jj * .5, 55.6 - jj * .3], [70 + jj * .7, 49 - jj * .8 + jr], [77.5 + jj * .4, 42 - jj * 1.1], [83.4 - jj * .2, 34.6 - jj * .9], [87 - jj * .7, 31 + jj * .1], [84.4 - jj * 1.1, 27.6 + jj * .7], [77.6 - jj, 28 + jj * .8], pol(R2 + 1.5, -44), pol(R2, -58), pol(R2, -76)];
      var PL = [[38 - jj * .7, 64.6 - jj * .15], [27 - jj * .9, 68.2 - jj * .8], [17 - jj * .6, 67.2 - jj * 1.3], [11.4 + jj * .4, 62 - jj * .9 + jr], [13.4 + jj * .9, 54 - jj * .7], [18 + jj, 47.4 - jj * .5], [23.6 + jj * .8, 41.6 - jj * .4], [30 + jj * .6, 35.6 - jj * .2], [37 + jj * .4, 31.2]];
      if (i < 4) a += hp(PR, "#c050f8", wj * 3, .2) + hp(PL, "#ff7aa0", wj * 3, .18);
      a += hp(PR, HCR[i], wj, .98) + hp(PL, HCL[i], wj, .98);
    }
    var L0 = lay(0), LI = { rx: L0.rx - .4, rb: L0.rb, rf: L0.rf - .9 }, LO = { rx: L0.rx, rb: L0.rb, rf: L0.rf + .9 };
    a += st(eE(L0.rx, L0.rb, L0.rf, -4, 184, n), "#a830f0", 5, .28);
    var cs = [[-2.3, "#7a1428", .8, .8], [-1.7, "#ff4a30", 1, .9], [-1.1, "#ff9a60", 1.1, .95], [-.5, "#ffe0b0", 1.2, 1], [.1, "#fff", 1.3, 1], [.7, "#ffe8ee", 1.1, .95], [1.3, "#ffb0d4", 1.1, .9], [2, "#f080e8", 1, .85], [2.7, "#b048f0", 1, .7]];
    for (i = 0; i < cs.length; i++) { var lc = { rx: L0.rx - (cs[i][0] > 1 ? 1 : 0), rb: L0.rb, rf: L0.rf + cs[i][0] * 1.3 }; a += pc(lc, 90, 5, cs[i][1], cs[i][2] * 1.25, cs[i][3]) + pc(lc, 90, 175, cs[i][1], cs[i][2] * 1.25, cs[i][3]); }
    if (!lite) a += st(eE(L0.rx - 3, L0.rb, L0.rf + 4.4, 24, 150, n), "#ffc0dc", .35, .8) + infSp(53, 59.2, 1.5, .9);
    a += '<circle cx="72.5" cy="49" r="8" fill="url(#' + u + 'hf)"/>';
    
    a += '<circle cx="73.5" cy="76" r="7" fill="url(#' + u + 'sg)"/>' + infSp(73.5, 76, 4.2, 1) + infSp(37, 19, 2.4, 1) + infSp(17, 38.5, 1.6, .9) + infSp(83, 61, 1.8, .9) + infSp(31, 82, 1.6, .85) + infSp(60.5, 84, 1.4, .8);
    a += '<circle cx="50" cy="13" r=".7" fill="#fff"/><circle cx="66" cy="19" r=".6" fill="#f0d0ff" fill-opacity=".8"/><circle cx="26" cy="70" r=".6" fill="#fff" fill-opacity=".7"/><circle cx="72" cy="30" r=".6" fill="#fff" fill-opacity=".8"/>';
    o += '<g clip-path="url(#' + u + 'c)">' + a + '</g>';
    return o + "</svg>";
  }
  function infHoriz(u, px, lite) {
    var o, a = "", i, ang, L, r2 = infRnd(55), r3 = infRnd(8);
    var OC = [[29, 1.5], [71, 1.5], [100, 30.5], [100, 69.5], [71, 98.5], [29, 98.5], [0, 69.5], [0, 30.5]];
    function sc(f) { return OC.map(function (q) { return [50 + (q[0] - 50) * f, 50 + (q[1] - 50) * f * .995]; }); }
    function pp(A) { return A.map(function (q) { return infF(q[0]) + "," + infF(q[1]); }).join(" "); }
    var IN = sc(.906), HL = sc(.866), FD = sc(.86);
    // lado i: [borde exterior, cuerpo, borde interior, brillo]
    var sides = [["#f6eeff", "#d8c0fa", "#b894f0", .6], ["#f0e4ff", "#c4a4f6", "#a07ee8", .45], ["#d6c4fa", "#a88aee", "#8664dc", .35], ["#f2c8ff", "#c070f8", "#9a40ec", .55], ["#e0a8ff", "#b060f4", "#9038e4", .75], ["#f6d0ff", "#c878fa", "#a448ee", .6], ["#cdb8f8", "#a888ee", "#8a66de", .3], ["#ecdcff", "#c6a8f6", "#a080e8", .5]];
    function cloud(x0, y0, w, h, rot) {
      var g = "", n2 = Math.max(5, Math.round(w / 3)), k, cx2, cy2, rr2, ar = [], cd = "";
      for (k = 0; k < n2; k++) { cx2 = x0 + w * (k + .5) / n2; rr2 = h * (.8 + r3() * .35) * (.5 + .5 * Math.sin(Math.PI * (k + .5) / n2)); cy2 = y0 + h * .45 + (r3() - .5) * h * .25; g += '<circle cx="' + infF(cx2) + '" cy="' + infF(cy2) + '" r="' + infF(rr2) + '" fill="url(#' + u + 'cb)"/>'; ar.push([cx2, cy2, rr2]); }
      for (k = 0; k < ar.length; k++) cd += (k ? "L" : "M") + infF(ar[k][0]) + " " + infF(ar[k][1] - ar[k][2] * .9);
      g += '<path d="' + cd + '" fill="none" stroke="#c8a4ff" stroke-opacity=".5" stroke-width=".55" stroke-linejoin="round"/>';
      for (k = 1; k < ar.length; k += 3) g += '<circle cx="' + infF(ar[k][0]) + '" cy="' + infF(ar[k][1] - ar[k][2] * .8) + '" r="' + infF(ar[k][2] * .35) + '" fill="url(#' + u + 'cr)"/>';
      return '<g opacity=".85" transform="rotate(' + (rot || 0) + " " + x0 + " " + y0 + ')">' + g + "</g>";
    }
    var defs = '<linearGradient id="' + u + 'sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04011a"/><stop offset=".5" stop-color="#0e0442"/><stop offset="1" stop-color="#05011a"/></linearGradient>'
      + '<linearGradient id="' + u + 'pl" gradientUnits="userSpaceOnUse" x1="0" y1="50" x2="0" y2="100"><stop offset="0" stop-color="#7a3af0"/><stop offset=".06" stop-color="#4018b4"/><stop offset=".16" stop-color="#1e0a62"/><stop offset=".36" stop-color="#0a0232"/><stop offset=".7" stop-color="#07011e"/><stop offset="1" stop-color="#0e0438"/></linearGradient>'
      + '<radialGradient id="' + u + 'sn" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#fff0ff" stop-opacity=".95"/><stop offset=".5" stop-color="#e080ff" stop-opacity=".6"/><stop offset=".8" stop-color="#8a30f0" stop-opacity=".25"/><stop offset="1" stop-color="#6a20d8" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'cb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a50ec"/><stop offset=".25" stop-color="#4a20b0"/><stop offset=".7" stop-color="#26087a" stop-opacity=".85"/><stop offset="1" stop-color="#14064a" stop-opacity="0"/></linearGradient>'
      + '<radialGradient id="' + u + 'cl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#4a20b4"/><stop offset=".6" stop-color="#2e0f86" stop-opacity=".9"/><stop offset="1" stop-color="#220a70" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'sg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".15" stop-color="#fffefd"/><stop offset=".25" stop-color="#fed4e4"/><stop offset=".33" stop-color="#f396df"/><stop offset=".4" stop-color="#dd61df"/><stop offset=".5" stop-color="#ac35d8"/><stop offset=".62" stop-color="#600ea9" stop-opacity=".85"/><stop offset=".75" stop-color="#330577" stop-opacity=".6"/><stop offset="1" stop-color="#0f0037" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'wg" gradientUnits="userSpaceOnUse" cx="50" cy="50" r="42"><stop offset="0" stop-color="#fff0fc" stop-opacity=".95"/><stop offset=".35" stop-color="#f0a0ff" stop-opacity=".6"/><stop offset="1" stop-color="#a040f0" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'g2" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".1" stop-color="#fffefe"/><stop offset=".2" stop-color="#fec7e0"/><stop offset=".3" stop-color="#ed92d5"/><stop offset=".4" stop-color="#c647c5" stop-opacity=".95"/><stop offset=".5" stop-color="#931eb3" stop-opacity=".85"/><stop offset=".65" stop-color="#5f0c92" stop-opacity=".6"/><stop offset=".8" stop-color="#3f047b" stop-opacity=".35"/><stop offset="1" stop-color="#1b004a" stop-opacity="0"/></radialGradient><clipPath id="' + u + 'sc"><path d="M0 0 L100 0 L100 62 L95 61.4 A102 102 0 0 0 5 61.4 L0 62Z"/></clipPath>'
      + '<linearGradient id="' + u + 'bc" gradientUnits="userSpaceOnUse" x1="0" y1="12" x2="0" y2="48"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset=".8" stop-color="#f6d0fa"/><stop offset="1" stop-color="#e090f0"/></linearGradient><linearGradient id="' + u + 'bl2" gradientUnits="userSpaceOnUse" x1="26" y1="22" x2="38.8" y2="42.3"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f6e2ff"/><stop offset="1" stop-color="#d090f4"/></linearGradient><linearGradient id="' + u + 'br" gradientUnits="userSpaceOnUse" x1="73" y1="22" x2="61" y2="41.8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f6e2ff"/><stop offset="1" stop-color="#d090f4"/></linearGradient>'
      + '<radialGradient id="' + u + 'cr" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c8a0ff" stop-opacity=".7"/><stop offset="1" stop-color="#8a50e8" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#f0d8ff"/><stop offset="1" stop-color="#b070f0"/></linearGradient>'
      + '<radialGradient id="' + u + 'bg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="#e8a0ff" stop-opacity=".5"/><stop offset="1" stop-color="#a040f0" stop-opacity="0"/></radialGradient>'
      + '<clipPath id="' + u + 'c"><polygon points="' + pp(FD) + '"/></clipPath>';
    for (i = 0; i < 8; i++) {
      var j0 = (i + 1) % 8, mx = (OC[i][0] + OC[j0][0]) / 2, my = (OC[i][1] + OC[j0][1]) / 2, ix = (IN[i][0] + IN[j0][0]) / 2, iy = (IN[i][1] + IN[j0][1]) / 2;
      defs += '<linearGradient id="' + u + 'f' + i + '" gradientUnits="userSpaceOnUse" x1="' + infF(mx) + '" y1="' + infF(my) + '" x2="' + infF(ix) + '" y2="' + infF(iy) + '"><stop offset="0" stop-color="' + sides[i][0] + '"/><stop offset=".16" stop-color="' + sides[i][1] + '"/><stop offset=".8" stop-color="' + sides[i][2] + '"/><stop offset="1" stop-color="' + sides[i][2] + '"/></linearGradient>'
        + '<linearGradient id="' + u + 'g' + i + '" gradientUnits="userSpaceOnUse" x1="' + OC[i][0] + '" y1="' + OC[i][1] + '" x2="' + OC[j0][0] + '" y2="' + OC[j0][1] + '"><stop offset=".15" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity="' + sides[i][3] + '"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></linearGradient>';
    }
    o = '<svg class="pin pin-inf inf-p5" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true"><defs>' + defs + '</defs>';
    o += '<polygon points="' + pp(OC) + '" fill="none" stroke="#8a30f0" stroke-opacity=".1" stroke-width="7" stroke-linejoin="round"/><polygon points="' + pp(OC) + '" fill="none" stroke="#a040f0" stroke-opacity=".18" stroke-width="4" stroke-linejoin="round"/><polygon points="' + pp(OC) + '" fill="none" stroke="#c070f8" stroke-opacity=".3" stroke-width="2" stroke-linejoin="round"/>';
    for (i = 0; i < 8; i++) { var j = (i + 1) % 8, qd = pp([OC[i], OC[j], IN[j], IN[i]]); o += '<polygon points="' + qd + '" fill="url(#' + u + 'f' + i + ')" stroke="url(#' + u + 'f' + i + ')" stroke-width=".25" stroke-linejoin="round"/><polygon points="' + qd + '" fill="url(#' + u + 'g' + i + ')"/>'; }
    o += '<polygon points="' + pp(OC) + '" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".55" stroke-linejoin="round"/><polygon points="' + pp(IN) + '" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".5" stroke-linejoin="round"/>';
    o += '<polygon points="' + pp(sc(.896)) + '" fill="none" stroke="#5a2aa8" stroke-opacity=".7" stroke-width=".35"/>';
    o += '<polygon points="' + pp(sc(.9)) + '" fill="#02000a" fill-opacity="0"/>';
    o += '<polygon points="' + pp(sc(.884)) + '" fill="#02000a"/><polygon points="' + pp(HL) + '" fill="none" stroke="#f0e2ff" stroke-opacity=".85" stroke-width=".55"/>';
    o += '<circle cx="50" cy="98.4" r="7" fill="url(#' + u + 'bg)"/>';
    o += '<polygon points="' + pp(FD) + '" fill="url(#' + u + 'sk)"/>';
    function pl2(P) { return P.map(function (q) { return infF(q[0]) + "," + infF(q[1]); }).join(" "); }
    var CBL = [[50.4, 11.9], [51.5, 13.9], [51.1, 25], [50.75, 35], [50.6, 48.5], [50.2, 48.5], [50.05, 35], [49.7, 25], [49.3, 13.9]], CCO = [[50.4, 12.6], [50.95, 14.2], [50.8, 25], [50.6, 35], [50.5, 47], [50.3, 47], [50.2, 35], [50, 25], [49.8, 14.2]];
    var LB = [[26.33, 21.99], [38.93, 42.22], [38.67, 42.38], [25.07, 22.81]], LC = [[26.1, 22.5], [38.85, 42.2], [38.7, 42.3], [25.5, 23.2]], RB = [[73.34, 22.69], [61.13, 41.88], [60.87, 41.72], [72.06, 21.91]], RC = [[73, 23], [61.1, 41.85], [60.9, 41.75], [72.4, 22.4]];
    var BL = "";
    [[CBL, CCO, "bc"], [LB, LC, "bl2"], [RB, RC, "br"]].forEach(function (bb) {
      BL += '<polygon points="' + pl2(bb[0]) + '" fill="#e2bcf8"/><polygon points="' + pl2(bb[1]) + '" fill="url(#' + u + bb[2] + ')"/>';
    });
    BL += '<line x1="36.6" y1="19.2" x2="47.2" y2="46.1" stroke="#8a30e0" stroke-opacity=".6" stroke-width=".3"/><line x1="63" y1="19.7" x2="53.8" y2="46" stroke="#8a30e0" stroke-opacity=".5" stroke-width=".3"/>';
    // nubes del cielo
    a += cloud(8, 41, 28, 5.5, 8) + cloud(70, 42, 24, 5, -6);
    // brillo del sol
    a += '<ellipse cx="50" cy="50.2" rx="54" ry="27" fill="url(#' + u + 'sg)" fill-opacity=".4"/><ellipse cx="50" cy="50.2" rx="40" ry="19" fill="url(#' + u + 'sg)"/>';
    var NR = lite ? 12 : 46, WB = [203, 216, 229, 243, 255, 266, 276, 286, 297, 311, 324, 337];
    for (i = 0; i < WB.length; i++) { ang = WB[i] * Math.PI / 180; L = 14 + r2() * 8; var hw = .02 + r2() * .014; a += '<polygon points="50,50 ' + infF(50 + Math.cos(ang - hw) * L) + "," + infF(50 + Math.sin(ang - hw) * L * .98) + " " + infF(50 + Math.cos(ang + hw) * L) + "," + infF(50 + Math.sin(ang + hw) * L * .98) + '" fill="url(#' + u + 'wg)" fill-opacity=".55"/>'; }
    for (i = 0; i < NR; i++) {
      ang = (194 + (i + r2() * .7) * (152 / NR)) * Math.PI / 180; L = 12 + r2() * 24 + (i % 5 === 0 ? 8 : 0);
      var cA = Math.cos(ang), sA = Math.sin(ang), q8 = .55 + r2() * .35, c8 = i % 3 ? "#f6cdff" : "#fff", w8 = i % 5 === 0 ? .34 : .18;
      for (var sg2 = 0; sg2 < 3; sg2++) {
        var f0 = [0, .3, .62][sg2], f1 = [.3, .62, 1][sg2];
        a += '<line x1="' + infF(50 + cA * L * f0) + '" y1="' + infF(50.4 + sA * L * f0) + '" x2="' + infF(50 + cA * L * f1) + '" y2="' + infF(50.4 + sA * L * f1) + '" stroke="' + c8 + '" stroke-width="' + infF(w8 * (1 - sg2 * .22)) + '" stroke-opacity="' + infF(q8 * [.85, .55, .25][sg2]) + '"/>';
      }
    }
    var LR = [[36.6, 19.2, "#9a3cf0", .7], [63, 19.7, "#9a3cf0", .6]];
    for (i = 0; i < LR.length; i++) a += '<line x1="50" y1="50" x2="' + LR[i][0] + '" y2="' + LR[i][1] + '" stroke="' + LR[i][2] + '" stroke-opacity="' + LR[i][3] + '" stroke-width=".3"/>';
    a += BL;
    // planeta
    var LM = "M5 61 A102 102 0 0 1 95 61";
    a += '<path d="' + LM + ' L95 100 L5 100Z" fill="url(#' + u + 'pl)"/>';
    a += '<path d="M5 59 A102 102 0 0 1 95 59" fill="none" stroke="#a060f8" stroke-opacity=".14" stroke-width="9"/><path d="M5 60 A102 102 0 0 1 95 60" fill="none" stroke="#a060f8" stroke-opacity=".3" stroke-width="4.4"/>';
    a += '<path d="' + LM + '" fill="none" stroke="#c898ff" stroke-opacity=".55" stroke-width="3"/><path d="M5 61 A102 102 0 0 1 95 61" fill="none" stroke="#e8d0ff" stroke-width="1.7"/><path d="M5 61 A102 102 0 0 1 95 61" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".8"/>';
    if (!lite) {
      for (i = 0; i < 16; i++) { var yy = 62 + r3() * 18, xa = 8 + r3() * 60, xl = 14 + r3() * 30, Rr = 100 + r3() * 40; a += '<path d="M' + infF(xa) + " " + infF(yy) + " A" + infF(Rr) + " " + infF(Rr) + " 0 0 1 " + infF(Math.min(94, xa + xl)) + " " + infF(yy - 1.2 + r3() * 2.4) + '" fill="none" stroke="' + (i % 3 ? "#6a30e0" : "#a070f8") + '" stroke-opacity="' + (.16 + r3() * .2) + '" stroke-width="' + (.25 + r3() * .35) + '"/>'; }
      for (i = 0; i < 12; i++) { ang = (30 + i * 10.5) * Math.PI / 180; a += '<line x1="' + infF(50 + Math.cos(ang) * 6) + '" y1="' + infF(54 + Math.sin(ang) * 1.4) + '" x2="' + infF(50 + Math.cos(ang) * (14 + r3() * 10)) + '" y2="' + infF(54 + Math.sin(ang) * (7 + r3() * 4)) + '" stroke="#d8b0ff" stroke-opacity=".12" stroke-width=".25"/>'; }
    }
    a += '<ellipse cx="50" cy="51" rx="36" ry="3.4" fill="url(#' + u + 'sn)"/><ellipse cx="50" cy="50.4" rx="22" ry="6" fill="url(#' + u + 'sg)"/><g clip-path="url(#' + u + 'sc)"><circle cx="50" cy="50.4" r="34" fill="url(#' + u + 'g2)"/><ellipse cx="50" cy="50.4" rx="58" ry="12" fill="url(#' + u + 'g2)" fill-opacity=".75"/></g><ellipse cx="50" cy="51.2" rx="46" ry="2.2" fill="url(#' + u + 'sn)" fill-opacity=".8"/><ellipse cx="50" cy="50.4" rx="24" ry="9" fill="url(#' + u + 'sg)" fill-opacity=".9"/><ellipse cx="50" cy="50.6" rx="15" ry="5.5" fill="url(#' + u + 'g2)"/>';
    a += BL;
    for (i = 0; i < (lite ? 6 : 16); i++) { ang = (198 + i * (144 / (lite ? 6 : 16)) + r2() * 6) * Math.PI / 180; L = 12 + r2() * 12; a += '<line x1="' + infF(50 + Math.cos(ang) * 9) + '" y1="' + infF(50 + Math.sin(ang) * 6) + '" x2="' + infF(50 + Math.cos(ang) * L) + '" y2="' + infF(50 + Math.sin(ang) * L) + '" stroke="#ffd8f4" stroke-width=".25" stroke-opacity=".7"/>'; }
    a += '<line x1="50" y1="52" x2="50" y2="96" stroke="#e8c8ff" stroke-opacity=".5" stroke-width=".35"/><line x1="50" y1="52" x2="50" y2="62" stroke="#fff" stroke-opacity=".7" stroke-width=".7"/>';
    // nubes bajas
    a += cloud(6, 63, 38, 5.5, 14) + cloud(28, 83, 66, 7, 0) + cloud(64, 75, 30, 5.5, -15);
    a += '<circle cx="16" cy="30" r=".6" fill="#fff" fill-opacity=".7"/><circle cx="80" cy="34" r=".7" fill="#e8b8ff" fill-opacity=".8"/><circle cx="64" cy="14" r=".5" fill="#fff" fill-opacity=".6"/><circle cx="38" cy="14" r=".5" fill="#fff" fill-opacity=".6"/>';
    o += '<g clip-path="url(#' + u + 'c)">' + a + '</g>';
    return o + "</svg>";
  }
  function infGen(u, px, lite) {
    var CX = 50, CY = 51.9, R = 44, RV = .8, YS = .963, n = 12, i, k, o, a = "", V0 = [], N = n * 2;
    for (i = 0; i < N; i++) { var q0 = (-90 + i * 180 / n) * Math.PI / 180, r0 = i % 2 ? R * RV : R; V0.push([CX + Math.cos(q0) * r0, CY + Math.sin(q0) * r0 * YS]); }
    function off(d) {
      var O = [], j, p0, p1, p2, e1, e2, l1, l2, n1, n2, dd, c;
      for (j = 0; j < N; j++) {
        p0 = V0[(j + N - 1) % N]; p1 = V0[j]; p2 = V0[(j + 1) % N];
        e1 = [p1[0] - p0[0], p1[1] - p0[1]]; e2 = [p2[0] - p1[0], p2[1] - p1[1]]; l1 = Math.hypot(e1[0], e1[1]); l2 = Math.hypot(e2[0], e2[1]);
        n1 = [e1[1] / l1, -e1[0] / l1]; n2 = [e2[1] / l2, -e2[0] / l2];
        if (n1[0] * (CX - p1[0]) + n1[1] * (CY - p1[1]) < 0) { n1 = [-n1[0], -n1[1]]; n2 = [-n2[0], -n2[1]]; }
        dd = 1 + n1[0] * n2[0] + n1[1] * n2[1]; c = d / dd;
        O.push([p1[0] + (n1[0] + n2[0]) * c, p1[1] + (n1[1] + n2[1]) * c]);
      }
      return O;
    }
    function D(O) { return O.map(function (q, j) { return (j ? "L" : "M") + infF(q[0]) + " " + infF(q[1]); }).join("") + "Z"; }
    function mix(c1, c2, t) { var r = ""; for (var j = 0; j < 3; j++) { var x = parseInt(c1.substr(1 + j * 2, 2), 16), y = parseInt(c2.substr(1 + j * 2, 2), 16); r += ("0" + Math.round(x + (y - x) * t).toString(16)).slice(-2); } return "#" + r; }
    function m3(c1, c2, c3, t) { return t < .5 ? mix(c1, c2, t * 2) : mix(c2, c3, t * 2 - 1); }
    var O0 = off(0), O1 = off(1.45), O2 = off(3), O3 = off(4), O4 = off(4.35), O5 = off(4.7);
    function pl(q) { return q.map(function (z) { return infF(z[0]) + "," + infF(z[1]); }).join(" "); }
    o = '<svg class="pin pin-inf inf-p6" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true"><defs>'
      + '<clipPath id="' + u + 'c"><path d="' + D(O5) + '"/></clipPath>'
      + '<radialGradient id="' + u + 'fl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1c0650"/><stop offset=".55" stop-color="#090122"/><stop offset="1" stop-color="#03000b"/></radialGradient>'
      + '<radialGradient id="' + u + 'co" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#fff"/><stop offset=".32" stop-color="#ffd6f4"/><stop offset=".5" stop-color="#e070ee" stop-opacity=".8"/><stop offset=".75" stop-color="#8a2ee0" stop-opacity=".4"/><stop offset="1" stop-color="#5a14c0" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'hz" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9a3cf0" stop-opacity=".6"/><stop offset=".6" stop-color="#4a14b4" stop-opacity=".22"/><stop offset="1" stop-color="#2a0880" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'bl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fbf6ff"/><stop offset="1" stop-color="#e2d2fa"/></linearGradient>'
      + '<linearGradient id="' + u + 'br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c4aaf2"/><stop offset="1" stop-color="#8f6fd8"/></linearGradient></defs>';
    // resplandor exterior suave
    o += '<path d="' + D(O0) + '" fill="none" stroke="#b886ff" stroke-opacity=".04" stroke-width="3" stroke-linejoin="round"/><path d="' + D(O0) + '" fill="none" stroke="#d8b8ff" stroke-opacity=".1" stroke-width="1.6" stroke-linejoin="round"/>';
    // marco: banda de 2 caras por lado (cara exterior y cara interior), luz arriba-izquierda
    for (i = 0; i < N; i++) {
      var j2 = (i + 1) % N, mx = (V0[i][0] + V0[j2][0]) / 2 - CX, my = (V0[i][1] + V0[j2][1]) / 2 - CY, na = Math.atan2(my, mx), lt = (Math.cos(na + 2.356) + 1) / 2, lq = Math.pow(lt, 1.15);
      o += '<polygon points="' + pl([O0[i], O0[j2], O1[j2], O1[i]]) + '" fill="' + m3("#8a3cc4", "#c27af0", "#fdeefe", lq) + '"/>';
      o += '<polygon points="' + pl([O1[i], O1[j2], O2[j2], O2[i]]) + '" fill="' + m3("#a050dc", "#d89af8", "#fff6ff", Math.pow(lt, .9)) + '"/>';
    }
    o += '<path d="' + D(O1) + '" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width=".3" stroke-linejoin="miter"/>';
    o += '<path d="' + D(O0) + '" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width=".4" stroke-linejoin="miter"/><path d="' + D(O2) + '" fill="none" stroke="#6a48c0" stroke-opacity=".7" stroke-width=".3" stroke-linejoin="miter"/>';
    o += '<path d="' + D(O3) + '" fill="#04000d"/><path d="' + D(O4) + '" fill="none" stroke="#bda4f4" stroke-opacity=".9" stroke-width=".36" stroke-linejoin="miter"/>';
    // perla superior (medida sobre la referencia): cuerpo redondeado con puntita arriba y cuello abajo
    var BD = "M50 3.9Q50.5 4.4 51.3 4.9C52.6 5.5 53 6.5 52.7 7.4C52.4 8.3 50.7 8.7 50 9.3C49.3 8.7 47.6 8.3 47.3 7.4C47 6.5 47.4 5.5 48.7 4.9Q49.5 4.4 50 3.9Z";
    o += '<g transform="translate(50 9.3) scale(.8) translate(-50 -9.3)"><defs><clipPath id="' + u + 'bc"><path d="' + BD + '"/></clipPath></defs>'
      + '<path d="' + BD + '" fill="none" stroke="#06010f" stroke-opacity=".7" stroke-width="1.1" stroke-linejoin="round"/>'
      + '<path d="' + BD + '" fill="#fbf4ff"/><g clip-path="url(#' + u + 'bc)">'
      + '<polygon points="50.7,5 53.2,6.2 53.2,9.4 50,9.4 50.5,7.4" fill="#e4b8f6"/><polygon points="50.7,5 51.9,5.6 50.7,7.8 50.3,7.2" fill="#f6e4ff"/>'
      + '<polygon points="47,7.4 48.8,6.6 50,9.4 47,9.4" fill="#f2dcfc"/><ellipse cx="49.2" cy="5.7" rx="1.5" ry="1" fill="#fff"/></g>'
      + '<path d="' + BD + '" fill="none" stroke="#fff" stroke-width=".4" stroke-linejoin="round"/></g>';
    // campo
    a += '<rect width="100" height="100" fill="url(#' + u + 'fl)"/><circle cx="50" cy="51" r="40" fill="url(#' + u + 'hz)"/>';
    // brazos espirales
    // galaxia medida sobre la referencia (coordenadas polares): 13 brazos, radio en px de referencia / 3.8 = unidades
    var NA = 13, GX = 50, GY = 52.05, rg = infRnd(61), RU = 3.8, DEF = "", gg;
    function gradR(id, st) { var t = '<radialGradient id="' + u + id + '" gradientUnits="userSpaceOnUse" cx="' + GX + '" cy="' + GY + '" r="34">'; for (var j = 0; j < st.length; j++) t += '<stop offset="' + infF(st[j][0] / 34 * 10) / 10 + '" stop-color="' + st[j][1] + '"' + (st[j][2] != null ? ' stop-opacity="' + st[j][2] + '"' : "") + "/>"; return t + "</radialGradient>"; }
    DEF += gradR("gD", [[0, "#fffefc"], [3, "#fdf8f6"], [5.3, "#fdcee8"], [7.9, "#e368f1"], [10.5, "#a622df"], [13.2, "#7008c0"], [15.8, "#45038e"], [18.4, "#21005c"], [21, "#11003f"], [26, "#070025"], [30, "#05001d"], [34, "#050114"]]);
    DEF += gradR("gM", [[0, "#fffefc"], [3, "#fdf8f6"], [5.3, "#fddeed"], [7.9, "#f993f1"], [10.5, "#d759f3"], [13.2, "#ae2ce9"], [15.8, "#8b15df"], [18.4, "#5904be"], [21, "#340191"], [23.7, "#2c0187"], [26.3, "#18005e"], [29, "#13004e"], [31.6, "#0e0133", .7], [34, "#0a0224", 0]]);
    DEF += gradR("gB", [[0, "#fffefc"], [3, "#fefaf8"], [5.3, "#feebf4"], [7.9, "#fcd0fa"], [10.5, "#f7a3fb"], [13.2, "#ea83fa"], [15.8, "#c853f6"], [18.4, "#9825ed"], [21, "#7b13e3"], [23.7, "#8a1fe4"], [26.3, "#7b15da"], [29, "#4d03b3"], [31.6, "#22065f", .6], [34, "#10032e", 0]]);
    DEF += gradR("gT", [[0, "#fff"], [7.9, "#fdf3fd"], [10.5, "#fde7fd"], [13.2, "#fbe3fe"], [15.8, "#f5cafd"], [18.4, "#e59efb"], [21, "#e296fc"], [23.7, "#f2c1fc"], [26.3, "#ebb6fb"], [29, "#9426ed", .85], [32, "#9426ed", 0]]);
    DEF += gradR("gO", [[0, "#fff", 1], [5.3, "#fddeed", .95], [7.9, "#f993f1", .6], [10.5, "#d759f3", .4], [13.2, "#ae2ce9", .2], [16.5, "#8b15df", 0]]);
    o = o.replace("</defs>", DEF + "</defs>");
    function thR(k, r) { return TH[k] + 2.06 * (r - 60) - .006 * (r * r - 3600) + SL[k] * (r - 60); }
    var TH = [], SL = [];
    for (k = 0; k < NA; k++) { TH.push(7 + k * 360 / NA + (rg() - .5) * 5); SL.push((rg() - .5) * .22); }
    function rp(k, r, off) { var t = (thR(k, r) + off) * Math.PI / 180, rr = r / RU; return [GX + Math.cos(t) * rr, GY + Math.sin(t) * rr, t]; }
    function band(k, o1, o2, fill, op, r0, r1, wob) {
      var A = [], B = [], r, st = lite ? 8 : 4, p1, p2;
      for (r = r0; r <= r1; r += st) { p1 = rp(k, r, o1 + (wob ? Math.sin(r * .21 + k) * wob : 0)); p2 = rp(k, r, o1 + (o2 - o1) * Math.max(.5, 1 - Math.max(0, r - 50) / 150) + (wob ? Math.sin(r * .17 + k * 2) * wob : 0)); A.push(infF(p1[0]) + "," + infF(p1[1])); B.unshift(infF(p2[0]) + "," + infF(p2[1])); }
      return '<polygon points="' + A.concat(B).join(" ") + '" fill="url(#' + u + fill + ')" fill-opacity="' + op + '"/>';
    }
    function line(k, off, r0, r1, col, w, op) { var d = "", r, p1; for (r = r0; r <= r1; r += lite ? 8 : 4) { p1 = rp(k, r, off); d += (d ? "L" : "M") + infF(p1[0]) + " " + infF(p1[1]); } return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + op + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
    a += '<circle cx="' + GX + '" cy="' + GY + '" r="48" fill="url(#' + u + 'gD)"/>';
    for (k = 0; k < NA; k++) {
      a += band(k, -2, 17, "gM", .95, 16, 134, 1.2) + band(k, -1, 9, "gB", .9, 14, 128, 1);
    }
    a += '<circle cx="' + GX + '" cy="' + GY + '" r="34" fill="url(#' + u + 'gO)"/>';
    for (k = 0; k < NA; k++) a += band(k, 0, 5, "gT", .85, 18, 118, .6) + line(k, 1, 18, 126, "url(#" + u + "gT)", ".6", ".9") + line(k, 1, 18, 126, "#fff", ".16", ".5");
    if (!lite) for (k = 0; k < NA; k++) {
      for (i = 0; i < 10; i++) {
        var rr0 = 26 + rg() * 66, off0 = -1 + rg() * 22, dr = 6 + rg() * 12, c0 = rp(k, rr0, off0), c1 = rp(k, rr0 + dr, off0 + rg() * 2 - .5);
        a += '<line x1="' + infF(c0[0]) + '" y1="' + infF(c0[1]) + '" x2="' + infF(c1[0]) + '" y2="' + infF(c1[1]) + '" stroke="' + (rr0 > 100 ? "#c898f0" : i % 2 ? "#f6d0ff" : "#fff") + '" stroke-opacity="' + infF(.35 + rg() * .5) + '" stroke-width="' + infF(.16 + rg() * .2) + '" stroke-linecap="round"/>';
      }
      for (i = 0; i < 9; i++) { var c2 = rp(k, 24 + rg() * 100, -2 + rg() * 24); a += '<circle cx="' + infF(c2[0]) + '" cy="' + infF(c2[1]) + '" r="' + infF(.16 + rg() * .2) + '" fill="#f6d8ff" fill-opacity="' + infF(.5 + rg() * .45) + '"/>'; }
    }
    a += '<circle cx="' + GX + '" cy="' + GY + '" r="13" fill="url(#' + u + 'co)"/>';
    var SP = [[388, 140, 1.4], [160, 240, 1], [150, 365, 1], [165, 490, 1.2], [388, 610, 1.4], [620, 450, 1], [515, 570, 1], [510, 158, 1], [585, 240, 1.6]];
    for (i = 0; i < SP.length; i++) a += infSp(+infF(50 + (SP[i][0] - 385) / 7.5), +infF(52 + (SP[i][1] - 370) / 7.5), SP[i][2], .9);
    o += '<g clip-path="url(#' + u + 'c)">' + a + '</g>';
    return o + "</svg>";
  }
  function infOmega(u, px, lite) {
    var o, a = "", i, t, d = "", x, y, den, CX = 50, CY = 52.1, A = 26.8;
    function rr2(x, y, w, h, rt, rb) { return "M" + (x + rt) + " " + y + "H" + (x + w - rt) + "A" + rt + " " + rt + " 0 0 1 " + (x + w) + " " + (y + rt) + "V" + (y + h - rb) + "A" + rb + " " + rb + " 0 0 1 " + (x + w - rb) + " " + (y + h) + "H" + (x + rb) + "A" + rb + " " + rb + " 0 0 1 " + x + " " + (y + h - rb) + "V" + (y + rt) + "A" + rt + " " + rt + " 0 0 1 " + (x + rt) + " " + y + "Z"; }
    function rr(x0, y0, w, h, r) { return "M" + (x0 + r) + " " + y0 + "H" + (x0 + w - r) + "Q" + (x0 + w) + " " + y0 + " " + (x0 + w) + " " + (y0 + r) + "V" + (y0 + h - r) + "Q" + (x0 + w) + " " + (y0 + h) + " " + (x0 + w - r) + " " + (y0 + h) + "H" + (x0 + r) + "Q" + x0 + " " + (y0 + h) + " " + x0 + " " + (y0 + h - r) + "V" + (y0 + r) + "Q" + x0 + " " + y0 + " " + (x0 + r) + " " + y0 + "Z"; }
    function stk(p, c, w, op) { return '<path d="' + p + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-opacity="' + (op == null ? 1 : op) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
    function gem(cx, cy, s) { return '<polygon points="' + cx + "," + (cy - s) + " " + (cx + s) + "," + cy + " " + cx + "," + (cy + s) + " " + (cx - s) + "," + cy + '" fill="#08011a" stroke="#08011a" stroke-width="1.2" stroke-linejoin="round"/><polygon points="' + cx + "," + (cy - s) + " " + (cx + s) + "," + cy + " " + cx + "," + (cy + s) + " " + (cx - s) + "," + cy + '" fill="#a98ae8"/><polygon points="' + cx + "," + (cy - s) + " " + cx + "," + (cy + s) + " " + (cx - s) + "," + cy + '" fill="#e6d8ff"/><polygon points="' + cx + "," + cy + " " + (cx + s) + "," + cy + " " + cx + "," + (cy + s) + '" fill="#7b55d0"/>'; }
    for (i = 0; i <= (lite ? 40 : 72); i++) { t = i / (lite ? 40 : 72) * 2 * Math.PI; den = 1 + Math.sin(t) * Math.sin(t); x = CX + A * Math.cos(t) / den; y = CY + A * Math.sin(t) * Math.cos(t) / den; d += (i ? "L" : "M") + infF(x) + " " + infF(y); }
    o = '<svg class="pin pin-inf inf-p7" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true"><defs>'
      + '<clipPath id="' + u + 'c"><path d="' + rr2(12.4, 15.8, 75.2, 73, 8, 10) + '"/></clipPath>'
      + '<radialGradient id="' + u + 'bg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#1a0652"/><stop offset=".6" stop-color="#0a0226"/><stop offset="1" stop-color="#050114"/></radialGradient>'
      + '<radialGradient id="' + u + 'bu" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#fff" stop-opacity=".9"/><stop offset=".55" stop-color="#d8a0ff" stop-opacity=".5"/><stop offset="1" stop-color="#8a3ae8" stop-opacity="0"/></radialGradient>'
       + '<radialGradient id="' + u + 'vh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5a1ec8" stop-opacity=".5"/><stop offset=".6" stop-color="#3a10a0" stop-opacity=".25"/><stop offset="1" stop-color="#2a0880" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'ps" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a1cc4"/><stop offset=".5" stop-color="#2a0e80"/><stop offset="1" stop-color="#0c0330"/></linearGradient>'
      + '<radialGradient id="' + u + 'pt" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#6a30e0"/><stop offset=".5" stop-color="#2c0e84"/><stop offset="1" stop-color="#14064a"/></radialGradient></defs>';
    // banda del marco: piezas pequenas (lados + esquinas) con el perfil de color medido (afuera -> adentro), interpolado a lo largo del perimetro
    function rimPieces() {
      var X0 = 6.5, X1 = 93.5, Y0 = 11.1, Y1 = 94.2, TH = 3.9, RT = 13, RB = 15.5, g = "", d = "", gi = 0, PI2 = Math.PI / 2;
      function hx(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
      function lerp(A, B, t) { return A.map(function (c, j) { var p = hx(c), q = hx(B[j]), r = ""; for (var m = 0; m < 3; m++) r += ("0" + Math.round(p[m] + (q[m] - p[m]) * t).toString(16)).slice(-2); return "#" + r; }); }
      var Ltop = X1 - X0 - 2 * RT, aT = PI2 * (RT - TH / 2), Lr = Y1 - Y0 - RT - RB, aB = PI2 * (RB - TH / 2), Lb = X1 - X0 - 2 * RB, TOT = Ltop + aT + Lr + aB + Lb + aB + Lr + aT;
      var sR = Ltop + aT, sBR = sR + Lr, sBot = sBR + aB, sBL = sBot + Lb, sL = sBL + aB, sTL = sL + Lr;
      var P = {
        tl: ["#f7f3f9", "#fbfafb", "#ead8f8", "#eadaf9", "#fcf6fd", "#7a5aa8"], t: ["#f3effa", "#fbfafb", "#d5b7f4", "#d4b6f3", "#efddfb", "#8a6bb8"], tr: ["#d9d2f3", "#fbf9fb", "#aa7ee8", "#ab7fe7", "#cda3f5", "#8a6bb8"],
        TR: ["#7a50b8", "#9a70d4", "#ad80dd", "#fbf9fc", "#f2dffc", "#f6e6fd"], ru: ["#4a2a86", "#c8a3ee", "#5c39a9", "#6b42b1", "#6a43b3", "#bea9db"], rl: ["#4a2a86", "#ba7df3", "#722bdd", "#7e2ce6", "#8740e7", "#976fd5"],
        BR: ["#400878", "#6a14a8", "#c65bed", "#d785f9", "#d061fa", "#d065fa"], b: ["#401862", "#962acf", "#ebb5fc", "#c262f5", "#b54ff0", "#e7d3fc"],
        BL: ["#6a2a98", "#b144d3", "#f8c9fd", "#ecacfb", "#eaa6fa", "#e6a5fb"], ll: ["#6030a1", "#f8e3fe", "#8145d2", "#8345d3", "#965de3", "#6a4aa0"], lu: ["#624693", "#f9edfd", "#8c65c3", "#9067c6", "#a481d7", "#6a4aa0"],
        TL: ["#6a4a9a", "#e8dcf6", "#f7f2fb", "#f9f5fc", "#e1c9f2", "#e4cef3"]
      };
      var C = [[8.5, P.tl], [30.5, P.t], [52.5, P.tr], [Ltop + aT / 2, P.TR], [sR + 10.9, P.ru], [sR + 43.9, P.rl], [sBR + aB / 2, P.BR], [sBot + 10, P.b], [sBot + 28, P.b], [sBot + 46, P.b], [sBL + aB / 2, P.BL], [sL + 10.7, P.ll], [sL + 43.7, P.lu], [sTL + aT / 2, P.TL]];
      function prof(sv) {
        var j, n = C.length, A, B, sa, sb;
        for (j = 0; j < n; j++) { A = C[j]; B = C[(j + 1) % n]; sa = A[0]; sb = B[0] + (j === n - 1 ? TOT : 0); var sv2 = sv < C[0][0] && j === n - 1 ? sv + TOT : sv; if (sv2 >= sa && sv2 <= sb) return lerp(A[1], B[1], (sv2 - sa) / (sb - sa)); }
        return P.t;
      }
      function ps(cols, rev) { var n = cols.length, t = ""; for (var j = 0; j < n; j++) t += '<stop offset="' + infF(j / (n - 1) * 100) / 100 + '" stop-color="' + cols[j] + '"/>'; return t; }
      function lin(x1, y1, x2, y2, cols) { var id = "q" + (gi++); d += '<linearGradient id="' + u + id + '" gradientUnits="userSpaceOnUse" x1="' + infF(x1) + '" y1="' + infF(y1) + '" x2="' + infF(x2) + '" y2="' + infF(y2) + '">' + ps(cols) + "</linearGradient>"; return 'fill="url(#' + u + id + ')"'; }
      function rad(cx, cy, ro, cols) { var id = "q" + (gi++), n = cols.length, t = "", j; for (j = n - 1; j >= 0; j--) t += '<stop offset="' + infF((ro - j / (n - 1) * TH) / ro * 100) / 100 + '" stop-color="' + cols[j] + '"/>'; d += '<radialGradient id="' + u + id + '" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + ro + '">' + t + "</radialGradient>"; return 'fill="url(#' + u + id + ')"'; }
      function chunks(n, s0, len, fn) { for (var j = 0; j < n; j++) fn(j, s0 + (j + .5) * len / n, len / n); }
      var OV = .35;
      chunks(18, 0, Ltop, function (j, sv, w) { var x = X0 + RT + sv * 1 - w / 2; g += '<rect x="' + infF(x - OV) + '" y="' + Y0 + '" width="' + infF(w + 2 * OV) + '" height="' + TH + '" ' + lin(0, Y0, 0, Y0 + TH, prof(sv)) + "/>"; });
      function arc(cx, cy, ro, a0, s0, len) {
        chunks(6, s0, len, function (j, sv) {
          var ca = a0 + j * PI2 / 6, cb = ca + PI2 / 6 + .02, ri = ro - TH;
          g += '<path d="M' + infF(cx + Math.cos(ca) * ro) + " " + infF(cy + Math.sin(ca) * ro) + "A" + ro + " " + ro + " 0 0 1 " + infF(cx + Math.cos(cb) * ro) + " " + infF(cy + Math.sin(cb) * ro) + "L" + infF(cx + Math.cos(cb) * ri) + " " + infF(cy + Math.sin(cb) * ri) + "A" + ri + " " + ri + " 0 0 0 " + infF(cx + Math.cos(ca) * ri) + " " + infF(cy + Math.sin(ca) * ri) + 'Z" ' + rad(cx, cy, ro, prof(sv)) + "/>";
        });
      }
      arc(X1 - RT, Y0 + RT, RT, -PI2, Ltop, aT);
      chunks(16, sR, Lr, function (j, sv, w) { var y = Y0 + RT + (sv - sR) - w / 2; g += '<rect x="' + (X1 - TH) + '" y="' + infF(y - OV) + '" width="' + TH + '" height="' + infF(w + 2 * OV) + '" ' + lin(X1, 0, X1 - TH, 0, prof(sv)) + "/>"; });
      arc(X1 - RB, Y1 - RB, RB, 0, sBR, aB);
      chunks(16, sBot, Lb, function (j, sv, w) { var x = X1 - RB - (sv - sBot) - w / 2; g += '<rect x="' + infF(x - OV) + '" y="' + (Y1 - TH) + '" width="' + infF(w + 2 * OV) + '" height="' + TH + '" ' + lin(0, Y1, 0, Y1 - TH, prof(sv)) + "/>"; });
      arc(X0 + RB, Y1 - RB, RB, PI2, sBL, aB);
      chunks(16, sL, Lr, function (j, sv, w) { var y = Y1 - RB - (sv - sL) - w / 2; g += '<rect x="' + X0 + '" y="' + infF(y - OV) + '" width="' + TH + '" height="' + infF(w + 2 * OV) + '" ' + lin(X0, 0, X0 + TH, 0, prof(sv)) + "/>"; });
      arc(X0 + RT, Y0 + RT, RT, Math.PI, sTL, aT);
      o = o.replace("</defs>", d + "</defs>");
      return g;
    }
    // marco (medido): banda plana lila con filo blanco exterior, borde interior violeta, hueco negro y filete interior
    var FR = rr2(8.4, 13, 83.2, 79.2, 11, 13.6), FO = rr2(6.5, 11.1, 87, 83.1, 13, 15.5), FI = rr2(10.3, 14.9, 79.4, 75.4, 9.2, 11.7);
    o = o.replace("</defs>", '<linearGradient id="' + u + 'fo" gradientUnits="userSpaceOnUse" x1="0" y1="11" x2="0" y2="95"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#f0e6ff" stop-opacity=".7"/><stop offset="1" stop-color="#e8c8ff" stop-opacity=".28"/></linearGradient><linearGradient id="' + u + 'fv" gradientUnits="userSpaceOnUse" x1="0" y1="56" x2="0" y2="95"><stop offset="0" stop-color="#b030f0" stop-opacity="0"/><stop offset=".6" stop-color="#b03cf2" stop-opacity=".4"/><stop offset="1" stop-color="#a02ce8" stop-opacity=".7"/></linearGradient><linearGradient id="' + u + 'fi" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="92"><stop offset="0" stop-color="#5a2cb4"/><stop offset=".6" stop-color="#7a48d0"/><stop offset=".86" stop-color="#e8dcff"/><stop offset="1" stop-color="#fff"/></linearGradient><linearGradient id="' + u + 'fa" gradientUnits="userSpaceOnUse" x1="14" y1="12" x2="86" y2="95"><stop offset="0" stop-color="#f8f2ff"/><stop offset=".18" stop-color="#dccbfa"/><stop offset=".5" stop-color="#a888ee"/><stop offset="1" stop-color="#8456d6"/></linearGradient>'
      + '<linearGradient id="' + u + 'fb" gradientUnits="userSpaceOnUse" x1="14" y1="12" x2="86" y2="95"><stop offset="0" stop-color="#f0e8ff"/><stop offset=".35" stop-color="#b79cf2"/><stop offset=".7" stop-color="#6a2cc8"/><stop offset="1" stop-color="#5a20b8"/></linearGradient>'
      + '<radialGradient id="' + u + 'fg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".4" stop-color="#e0b8ff" stop-opacity=".4"/><stop offset="1" stop-color="#8a40f0" stop-opacity="0"/></radialGradient></defs>');
    var RP = rimPieces();
    o += stk(FR, "#b050f8", 7.4, .3) + stk(FR, "#c878ff", 4.8, .22) + stk(FO, "url(#" + u + "fa)", 2.2, .35);
    o += RP + stk(FO, "url(#" + u + "fo)", .5) + stk(FI, "url(#" + u + "fi)", .6, .95);
    o += '<path d="' + rr2(11, 15.6, 78, 75, 8.6, 11) + '" fill="#04010d"/>' + stk(rr2(12.4, 15.8, 75.2, 73, 8, 10), "url(#" + u + "fb)", .55);
    // campo: casi negro, con resplandor violeta concentrado en el centro, orbitas, rayos y estrellas
    var rg = infRnd(77), th, ra, an, c0, c1;
    o = o.replace("</defs>", '<radialGradient id="' + u + 'vg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9030ff" stop-opacity=".62"/><stop offset=".5" stop-color="#5a14e0" stop-opacity=".3"/><stop offset="1" stop-color="#3a0cb0" stop-opacity="0"/></radialGradient></defs>');
    a += '<rect width="100" height="100" fill="#02000a"/>';
    a += '<ellipse cx="50" cy="50" rx="44" ry="40" fill="url(#' + u + 'vh)"/><circle cx="50" cy="76" r="30" fill="url(#' + u + 'vg)"/><circle cx="50" cy="52" r="26" fill="url(#' + u + 'vg)" fill-opacity=".8"/><circle cx="50" cy="52.2" r="14" fill="url(#' + u + 'vg)"/>';
    a += '';
    if (!lite) {
      a += '<path d="M15.6 30A38 38 0 0 0 14.2 60" fill="none" stroke="#8a48f0" stroke-opacity=".45" stroke-width=".3"/><path d="M84.4 32A38 38 0 0 1 85.8 58" fill="none" stroke="#8a48f0" stroke-opacity=".45" stroke-width=".3"/>';
      for (i = 0; i < 9; i++) {
        ra = 31 + rg() * 9; an = rg() * 360; th = 18 + rg() * 50; c0 = [50 + Math.cos(an * Math.PI / 180) * ra, 49.4 + Math.sin(an * Math.PI / 180) * ra]; c1 = [50 + Math.cos((an + th) * Math.PI / 180) * ra, 49.4 + Math.sin((an + th) * Math.PI / 180) * ra];
        a += '<path d="M' + infF(c0[0]) + " " + infF(c0[1]) + "A" + infF(ra) + " " + infF(ra) + " 0 0 1 " + infF(c1[0]) + " " + infF(c1[1]) + '" fill="none" stroke="#a060f8" stroke-opacity="' + infF(.4 + rg() * .45) + '" stroke-width="' + infF(.2 + rg() * .25) + '" stroke-linecap="round"/><circle cx="' + infF(c1[0]) + '" cy="' + infF(c1[1]) + '" r=".35" fill="#e8d0ff" fill-opacity=".8"/>';
      }
      for (i = 0; i < 52; i++) a += '<circle cx="' + infF(14 + rg() * 72) + '" cy="' + infF(17 + rg() * 72) + '" r="' + infF(.1 + rg() * .2) + '" fill="' + (i % 4 ? "#d8b8ff" : "#fff") + '" fill-opacity="' + infF(.25 + rg() * .65) + '"/>';
      a += '<line x1="14" y1="52.2" x2="86" y2="52.2" stroke="#d8b8ff" stroke-opacity=".3" stroke-width=".22"/>';
      for (i = 0; i < 6; i++) { an = (-70 + i * 28 + rg() * 10) * Math.PI / 180; a += '<line x1="50" y1="52.2" x2="' + infF(50 + Math.cos(an) * 38) + '" y2="' + infF(52.2 + Math.sin(an) * 38) + '" stroke="#c8a0ff" stroke-opacity=".07" stroke-width=".25"/>'; }
    }
    a += '<line x1="50" y1="17" x2="50" y2="52" stroke="#c8a0ff" stroke-opacity=".28" stroke-width=".3"/><line x1="50" y1="56" x2="50" y2="78" stroke="#c890ff" stroke-opacity=".35" stroke-width="2.4"/><line x1="50" y1="52" x2="50" y2="78" stroke="#f0e0ff" stroke-opacity=".75" stroke-width=".5"/>';
    // anillo (medido): centro (50.1,53.4), r 29.8; blanco arriba, magenta hacia los costados; circulos finos interior y exterior
    o = o.replace("</defs>", '<linearGradient id="' + u + 'ib" gradientUnits="userSpaceOnUse" x1="0" y1="39" x2="0" y2="65"><stop offset="0" stop-color="#f9d8fe"/><stop offset=".5" stop-color="#e8a0fa"/><stop offset="1" stop-color="#c05cf2"/></linearGradient><linearGradient id="' + u + 'wx" gradientUnits="userSpaceOnUse" x1="33" y1="0" x2="67" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".25" stop-color="#fff" stop-opacity=".3"/><stop offset=".4" stop-color="#fff" stop-opacity=".75"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset=".6" stop-color="#fff" stop-opacity=".75"/><stop offset=".75" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="' + u + 'r1" gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="52"><stop offset="0" stop-color="#fdfbfe"/><stop offset=".3" stop-color="#f6ecfb"/><stop offset=".55" stop-color="#cc78fa"/><stop offset="1" stop-color="#b54af9"/></linearGradient><linearGradient id="' + u + 'r2" gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="52"><stop offset="0" stop-color="#d890f4" stop-opacity=".8"/><stop offset=".35" stop-color="#9a50e8" stop-opacity=".35"/><stop offset="1" stop-color="#7a30d8" stop-opacity=".2"/></linearGradient></defs>');
    o = o.replace("</defs>", '<linearGradient id="' + u + 'rg" gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="83"><stop offset="0" stop-color="#fff"/><stop offset=".18" stop-color="#f4e0ff"/><stop offset=".45" stop-color="#b862ff"/><stop offset=".75" stop-color="#8a30ff"/><stop offset="1" stop-color="#6a1cd8"/></linearGradient><linearGradient id="' + u + 'rh" gradientUnits="userSpaceOnUse" x1="0" y1="23" x2="0" y2="83"><stop offset="0" stop-color="#d890ff" stop-opacity=".75"/><stop offset=".5" stop-color="#8a30ff" stop-opacity=".4"/><stop offset="1" stop-color="#6a1cf0" stop-opacity=".4"/></linearGradient><radialGradient id="' + u + 'fl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".3" stop-color="#c88aff" stop-opacity=".6"/><stop offset="1" stop-color="#8a30ff" stop-opacity="0"/></radialGradient></defs>');
    a += '<circle cx="50.1" cy="53.4" r="37.8" fill="none" stroke="#8a40ff" stroke-opacity=".4" stroke-width=".4"/><circle cx="50.1" cy="53.4" r="24.6" fill="none" stroke="#8a40ff" stroke-opacity=".4" stroke-width=".35"/>';
    if (!lite) a += '<circle cx="50.1" cy="53.4" r="29.8" fill="none" stroke="url(#' + u + 'rh)" stroke-width="7" stroke-opacity=".35"/>';
    a += '<circle cx="50.1" cy="53.4" r="29.8" fill="none" stroke="url(#' + u + 'rh)" stroke-width="4.2"/><circle cx="50.1" cy="53.4" r="29.8" fill="none" stroke="url(#' + u + 'rg)" stroke-width="1.5"/>';
    a += '<ellipse cx="20.3" cy="53.4" rx="6.5" ry="2" fill="url(#' + u + 'fl)"/><ellipse cx="79.9" cy="53.4" rx="6.5" ry="2" fill="url(#' + u + 'fl)"/>' + infSp(20.3, 53.4, 2.4, .95) + infSp(79.9, 53.4, 2.4, .95);
    a += '<ellipse cx="50" cy="23.6" rx="9" ry="2.4" fill="url(#' + u + 'fl)" fill-opacity=".8"/>';
    // plataforma: portal de energia
    o = o.replace("</defs>", '<linearGradient id="' + u + 'pe" gradientUnits="userSpaceOnUse" x1="19" y1="0" x2="81" y2="0"><stop offset="0" stop-color="#7a2cff"/><stop offset=".3" stop-color="#b878ff"/><stop offset=".5" stop-color="#fff"/><stop offset=".7" stop-color="#b878ff"/><stop offset="1" stop-color="#7a2cff"/></linearGradient><radialGradient id="' + u + 'pp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b070ff" stop-opacity=".85"/><stop offset=".35" stop-color="#6a20f0" stop-opacity=".55"/><stop offset=".75" stop-color="#2a0a90" stop-opacity=".4"/><stop offset="1" stop-color="#14064a" stop-opacity=".25"/></radialGradient><linearGradient id="' + u + 'pq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a20e0" stop-opacity=".6"/><stop offset="1" stop-color="#1a0870" stop-opacity="0"/></linearGradient></defs>');
    a += '<path d="M19.4 77.6V80.4A30.6 4.8 0 0 0 80.6 80.4V77.6Z" fill="url(#' + u + 'pq)"/><ellipse cx="50" cy="77.6" rx="30.6" ry="4.8" fill="url(#' + u + 'pp)"/>';
    if (!lite) a += '<ellipse cx="50" cy="77.6" rx="30.6" ry="4.8" fill="none" stroke="#8a38ff" stroke-opacity=".22" stroke-width="2.6"/>';
    [[25, 3.9, .7], [19.5, 3.05, .65], [14, 2.2, .7], [9, 1.4, .8]].forEach(function (q) { if (!lite) a += '<ellipse cx="50" cy="77.6" rx="' + q[0] + '" ry="' + q[1] + '" fill="none" stroke="#9a50ff" stroke-opacity=".25" stroke-width="1.2"/>'; a += '<ellipse cx="50" cy="77.6" rx="' + q[0] + '" ry="' + q[1] + '" fill="none" stroke="#c9a0ff" stroke-opacity="' + q[2] + '" stroke-width=".35"/>'; });
    a += '<ellipse cx="50" cy="77.6" rx="30.6" ry="4.8" fill="none" stroke="url(#' + u + 'pe)" stroke-width=".8"/><path d="M19.4 77.6V80.4M80.6 77.6V80.4" stroke="#a060ff" stroke-width=".4" stroke-opacity=".6"/>';
    a += '<ellipse cx="50" cy="77" rx="18" ry="4.6" fill="url(#' + u + 'bu)" fill-opacity=".85"/><ellipse cx="50" cy="77.6" rx="30" ry="1" fill="url(#' + u + 'fl)" fill-opacity=".8"/>';
    // infinito (medido): lemniscata con cinta de ancho variable (4.2 arriba/abajo, 6.1 en los extremos), bordes blancos, cuerpo rosa magenta
    var PT = [], NI = lite ? 56 : 120, YS = 1.12, e0, e1;
    for (i = 0; i < NI; i++) { t = i / NI * 2 * Math.PI; den = 1 + Math.sin(t) * Math.sin(t); PT.push([CX + A * Math.cos(t) / den, 52.1 + A * YS * Math.sin(t) * Math.cos(t) / den]); }
    function wd(q) { var z = Math.min(1, Math.abs(q[0] - 50) / 11); return 4.2 + 2.6 * (1 - z * z * (3 - 2 * z)); }
    var LF = [], RT2 = [], WW = [], OUT = [];
    for (i = 0; i < NI; i++) {
      var p0 = PT[(i + NI - 1) % NI], p1 = PT[(i + 1) % NI], tx = p1[0] - p0[0], ty = p1[1] - p0[1], tl = Math.hypot(tx, ty) || 1, nx = -ty / tl, ny = tx / tl, ww = wd(PT[i]), lc = PT[i][0] < 50 ? 33 : 67, os = (nx * (PT[i][0] - lc) + ny * (PT[i][1] - 52.1)) >= 0 ? 1 : -1;
      LF.push([PT[i][0] + nx * ww / 2, PT[i][1] + ny * ww / 2]); RT2.push([PT[i][0] - nx * ww / 2, PT[i][1] - ny * ww / 2]); WW.push(ww); OUT.push([nx * os, ny * os, os]);
    }
    // cada lobulo es una cinta abierta (de centro a centro); asi no hay autointersecciones
    var LOB = [[], []];
    for (i = 0; i < NI; i++) { t = i / NI * 2 * Math.PI; LOB[(t >= Math.PI / 2 && t <= 1.5 * Math.PI) ? 0 : 1].push(i); }
    // el lobulo derecho cruza t=0: reordenar para que sea continuo
    var rr0 = LOB[1].filter(function (j) { return j / NI * 2 * Math.PI >= 1.5 * Math.PI; }).concat(LOB[1].filter(function (j) { return j / NI * 2 * Math.PI < 1.5 * Math.PI; }));
    LOB[1] = rr0;
    function rib2(L, f, col, op) {
      var Lp = [], Rp = [];
      L.forEach(function (j) { var q = PT[j], nxj = LF[j][0] - q[0], nyj = LF[j][1] - q[1]; Lp.push(infF(q[0] + nxj * f * 2) + "," + infF(q[1] + nyj * f * 2)); Rp.unshift(infF(q[0] - nxj * f * 2) + "," + infF(q[1] - nyj * f * 2)); });
      return '<polygon points="' + Lp.concat(Rp).join(" ") + '" fill="' + col + '" fill-opacity="' + op + '"/>';
    }
    function edge(L, side, col, w, op) { var dd = "", E = side ? LF : RT2; L.forEach(function (j, m) { dd += (m ? "L" : "M") + infF(E[j][0]) + " " + infF(E[j][1]); }); return stk(dd, col, w, op); }
    function far(L, fn) { return L.filter(function (j) { return Math.abs(PT[j][0] - 50) > 6.5; }); }
    function runs(L) { var out = [], cur = []; L.forEach(function (j, m) { if (m && j !== L[m - 1] + 1 && !(L[m - 1] === NI - 1 && j === 0)) { out.push(cur); cur = []; } cur.push(j); }); if (cur.length) out.push(cur); return out; }
    var lb, IP = "";
    for (i = 0; i < NI; i++) IP += (i ? "L" : "M") + infF(PT[i][0]) + " " + infF(PT[i][1]);
    IP += "Z";
    o = o.replace("</defs>", '<radialGradient id="' + u + 'xg" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="#e8b0ff" stop-opacity=".55"/><stop offset=".6" stop-color="#9a40ff" stop-opacity=".2"/><stop offset="1" stop-color="#7a24ff" stop-opacity="0"/></radialGradient></defs>');
    a += '<circle cx="50" cy="52.1" r="30" fill="url(#' + u + 'vg)" fill-opacity=".7"/>';
    (lite ? [[8, "#7a24ff", .14], [5.6, "#9438ff", .3]] : [[13, "#6a18ff", .05], [10.5, "#7a24ff", .08], [8.4, "#8a30ff", .12], [6.6, "#9a40ff", .2], [5.2, "#ae52ff", .32]]).forEach(function (q) { a += '<path d="' + IP + '" fill="none" stroke="' + q[1] + '" stroke-opacity="' + q[2] + '" stroke-width="' + q[0] + '" stroke-linejoin="round"/>'; });
    [[5.4, "#9a3cff", .75], [4.4, "#b458ff", .9], [3.3, "#d684ff", .95], [2.3, "#f4c4ff", 1], [1.4, "#fff2ff", 1], [.7, "#fff", 1]].forEach(function (q) { a += '<path d="' + IP + '" fill="none" stroke="' + q[1] + '" stroke-opacity="' + q[2] + '" stroke-width="' + q[0] + '" stroke-linejoin="round"/>'; });
    for (lb = 0; lb < 2; lb++) runs(LOB[lb].filter(function (j) { return Math.abs(PT[j][0] - 50) < 17; })).forEach(function (R1) { var dn = ""; R1.forEach(function (j, m) { dn += (m ? "L" : "M") + infF(PT[j][0]) + " " + infF(PT[j][1]); }); a += '<path d="' + dn + '" fill="none" stroke="url(#' + u + 'wx)" stroke-width="3.4" stroke-linecap="butt" stroke-linejoin="round"/>'; });
    a += '<circle cx="50" cy="52.1" r="9" fill="url(#' + u + 'xg)"/>';
    // corona sobre el anillo, destellos
    a += '<path d="M50 16.6Q48.6 20.4 40.6 19.2Q47 22.2 50 24.4Q53 22.2 59.4 19.2Q51.4 20.4 50 16.6Z" fill="#d8a8ff" fill-opacity=".45"/>';
    a += '<ellipse cx="50" cy="84" rx="15" ry="1" fill="url(#' + u + 'bu)"/><path d="M50 79.8Q50.4 83.4 54.4 84Q50.4 84.6 50 88.2Q49.6 84.6 45.6 84Q49.6 83.4 50 79.8Z" fill="#fff"/>' + infSp(50, 76.6, 2.2, .9);
    var SP = [[580, 170, 1.4], [170, 200, 1.1], [600, 255, 1], [145, 485, 1.2], [245, 595, 1], [590, 540, 1.2], [505, 470, .9], [235, 235, .8]];
    for (i = 0; i < SP.length; i++) a += infSp(+infF(50 + (SP[i][0] / 2 - 185.5) / 3.6), +infF(50 + (SP[i][1] / 2 - 173) / 3.6), SP[i][2], .85);
    o += '<g clip-path="url(#' + u + 'c)">' + a + '</g>';
    // adornos: perla superior, gemas laterales, remate inferior
    var BD7 = "M50.3 3.1Q50.7 3.6 51.6 4.2C53.2 5.2 53.3 7.2 52.4 8.3C51.6 9.2 50.9 9.4 50.3 9.9C49.7 9.4 49 9.2 48.2 8.3C47.3 7.2 47.4 5.2 49 4.2Q49.9 3.6 50.3 3.1Z";
    o += '<ellipse cx="50.3" cy="10.8" rx="2.2" ry="1" fill="#06010f" fill-opacity=".8"/><path d="' + BD7 + '" fill="none" stroke="#06010f" stroke-opacity=".7" stroke-width="1" stroke-linejoin="round"/><path d="' + BD7 + '" fill="#e9a9f2"/>'
      + '<path d="M50.3 3.1Q50.7 3.6 51.6 4.2C53.2 5.2 53 6.6 52.6 7.2C51.4 5.6 49.6 5.4 48.2 6.6C47.8 5.4 48.4 4.8 49 4.2Q49.9 3.6 50.3 3.1Z" fill="#fff"/><path d="M48.4 6.4C49.6 5.4 51.6 5.6 52.7 7.2" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width=".5"/>'
      + '<path d="' + BD7 + '" fill="none" stroke="#f6e6ff" stroke-width=".4" stroke-linejoin="round"/>';
    o += '';
    function gm(cx, cy, sg) { var s0 = 2.5, T = [cx, cy - s0], Rr = [cx + s0 * sg, cy], B = [cx, cy + s0], L2 = [cx - s0 * sg, cy]; return '<circle cx="' + (cx + 1 * sg) + '" cy="' + cy + '" r="3.1" fill="#05010f"/><path d="M' + (cx + 2.6 * sg) + " " + (cy - 1.6) + "Q" + (cx + 4.2 * sg) + " " + cy + " " + (cx + 2.6 * sg) + " " + (cy + 1.6) + '" fill="none" stroke="#e8dcff" stroke-opacity=".7" stroke-width=".35"/>'
      + '<polygon points="' + [T, Rr, B, L2].map(function (q) { return infF(q[0]) + "," + infF(q[1]); }).join(" ") + '" fill="#8e44dc"/>'
      + '<polygon points="' + infF(T[0]) + "," + infF(T[1]) + " " + infF(L2[0]) + "," + infF(L2[1]) + " " + infF(cx) + "," + infF(cy + .2) + " " + infF(cx + .2 * sg) + "," + infF(cy - .2) + '" fill="#f6f0fc"/>'
      + '<polygon points="' + infF(T[0]) + "," + infF(T[1]) + " " + infF(Rr[0]) + "," + infF(Rr[1]) + " " + infF(cx + .3 * sg) + "," + infF(cy - .2) + '" fill="#d6bcf6"/>'
      + '<polygon points="' + infF(L2[0]) + "," + infF(L2[1]) + " " + infF(cx) + "," + infF(cy + .2) + " " + infF(B[0]) + "," + infF(B[1]) + '" fill="#a35ae6"/>'
      + '<line x1="' + cx + '" y1="' + infF(cy + .2) + '" x2="' + cx + '" y2="' + infF(B[1]) + '" stroke="#d8a8ff" stroke-width=".35"/>'; }
    o += gm(4.8, 52.3, 1) + gm(95.2, 52.3, -1);
    o += '<path d="M46.2 93.6Q49.4 93.9 50 97.8Q50.6 93.9 53.8 93.6Z" fill="#a43ceb"/><ellipse cx="50" cy="93" rx="7" ry="1.3" fill="url(#' + u + 'bu)"/><path d="M50 90.6Q50.5 92.6 52.2 93Q50.5 93.4 50 96Q49.5 93.4 47.8 93Q49.5 92.6 50 90.6Z" fill="#fff"/>';
    return o + "</svg>";
  }

  // El Inconmensurable: marco de estrella de 16 puntas con banda biselada (medido sobre la referencia)
  function infInc(u, px, lite, K) {
    var CX = 50, CY = 50, N = 32, i, V0 = [], o, RT = 48.7, RV = 39.8;
    // vertices medidos (angulo, radio) sobre la referencia
    var MV = [[270, 45.4], [281, 39.1], [294, 48.3], [305.5, 40], [316.5, 49.2], [327.5, 40.5], [338, 48.7], [349, 40.5], [359.5, 48.4], [11.5, 39.8], [23.5, 48.1], [34.5, 39.7], [46, 47.2], [56, 38.8], [67, 45.1], [78.5, 37.8], [88.5, 46], [99.5, 37.9], [110.5, 45.4], [121.5, 38.1], [132, 47], [144.5, 39], [155.5, 48.2], [168.5, 39.4], [180, 48.6], [190.5, 40.5], [201.5, 49.5], [212.5, 40.9], [223.5, 49.2], [235, 39.9], [247, 48.1], [259.5, 39.2]];
    for (i = 0; i < N; i++) { var q0 = MV[i][0] * Math.PI / 180; V0.push([CX + Math.cos(q0) * MV[i][1], CY + Math.sin(q0) * MV[i][1]]); }
    function off(d) {
      var O = [], j, p0, p1, p2, e1, e2, l1, l2, n1, n2, dd, c;
      for (j = 0; j < N; j++) {
        p0 = V0[(j + N - 1) % N]; p1 = V0[j]; p2 = V0[(j + 1) % N];
        e1 = [p1[0] - p0[0], p1[1] - p0[1]]; e2 = [p2[0] - p1[0], p2[1] - p1[1]]; l1 = Math.hypot(e1[0], e1[1]); l2 = Math.hypot(e2[0], e2[1]);
        n1 = [e1[1] / l1, -e1[0] / l1]; n2 = [e2[1] / l2, -e2[0] / l2];
        if (n1[0] * (CX - p1[0]) + n1[1] * (CY - p1[1]) < 0) { n1 = [-n1[0], -n1[1]]; n2 = [-n2[0], -n2[1]]; }
        dd = 1 + n1[0] * n2[0] + n1[1] * n2[1]; c = d / dd;
        O.push([p1[0] + (n1[0] + n2[0]) * c, p1[1] + (n1[1] + n2[1]) * c]);
      }
      return O;
    }
    function D(O) { return O.map(function (q, j) { return (j ? "L" : "M") + infF(q[0]) + " " + infF(q[1]); }).join("") + "Z"; }
    function mix(c1, c2, t) { var r = ""; for (var j = 0; j < 3; j++) { var x = parseInt(c1.substr(1 + j * 2, 2), 16), y = parseInt(c2.substr(1 + j * 2, 2), 16); r += ("0" + Math.round(x + (y - x) * t).toString(16)).slice(-2); } return "#" + r; }
    function m3(c1, c2, c3, t) { return t < .5 ? mix(c1, c2, t * 2) : mix(c2, c3, t * 2 - 1); }
    function pl(q) { return q.map(function (z) { return infF(z[0]) + "," + infF(z[1]); }).join(" "); }

    // fondo (medido por radio sobre la referencia): estrella navy oscura, esfera violeta con borde luminoso, estrellas y destellos
    var BX = '<defs><radialGradient id="' + u + 'n1" gradientUnits="userSpaceOnUse" cx="50" cy="49.5" r="50"><stop offset="0" stop-color="#14004c"/><stop offset=".7" stop-color="#07001f"/><stop offset="1" stop-color="#04001a"/></radialGradient>'
      + '<radialGradient id="' + u + 'n2" gradientUnits="userSpaceOnUse" cx="50" cy="49.5" r="33.6"><stop offset="0" stop-color="#3c06a0"/><stop offset=".12" stop-color="#200078"/><stop offset=".35" stop-color="#14005a"/><stop offset=".7" stop-color="#0c003e"/><stop offset=".92" stop-color="#080034"/><stop offset="1" stop-color="#060128"/></radialGradient>'
      + '<radialGradient id="' + u + 'n3" gradientUnits="userSpaceOnUse" cx="50" cy="49.5" r="33.6"><stop offset=".78" stop-color="#8a2cf0" stop-opacity="0"/><stop offset=".95" stop-color="#8a2cf0" stop-opacity=".3"/><stop offset="1" stop-color="#c060ff" stop-opacity=".8"/></radialGradient>'
      + '<radialGradient id="' + u + 'nv" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#7a1cf4"/><stop offset=".5" stop-color="#5410c8" stop-opacity=".5"/><stop offset="1" stop-color="#3a08a0" stop-opacity="0"/></radialGradient><radialGradient id="' + u + 'nm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e030d8"/><stop offset=".5" stop-color="#a020d0" stop-opacity=".5"/><stop offset="1" stop-color="#6a14c0" stop-opacity="0"/></radialGradient><radialGradient id="' + u + 'n5" gradientUnits="userSpaceOnUse" cx="50" cy="49.5" r="37"><stop offset=".86" stop-color="#8a2cf0" stop-opacity="0"/><stop offset=".91" stop-color="#8a2cf0" stop-opacity=".32"/><stop offset="1" stop-color="#8a2cf0" stop-opacity="0"/></radialGradient><linearGradient id="' + u + 'n4" gradientUnits="userSpaceOnUse" x1="16" y1="0" x2="84" y2="0"><stop offset="0" stop-color="#d070ff"/><stop offset=".2" stop-color="#7a24e0"/><stop offset=".4" stop-color="#5a18b8"/><stop offset=".6" stop-color="#8a2ef0"/><stop offset=".8" stop-color="#5a18b8"/><stop offset="1" stop-color="#c060ff"/></linearGradient></defs>';
    var BG = '<rect width="100" height="100" fill="url(#' + u + 'n1)"/><circle cx="50" cy="49.5" r="33.6" fill="url(#' + u + 'n2)" fill-opacity=".3"/><circle cx="50" cy="49.5" r="33.6" fill="url(#' + u + 'n3)"/>', br = infRnd(88), bi;
    if (!lite) {
      [[30, 63, 12, 7, .38, "nv"], [70, 61, 12, 7, .38, "nv"], [50, 22, 14, 5, .26, "nv"], [23, 42, 6, 10, .24, "nv"], [77, 42, 6, 10, .24, "nv"], [50, 72, 16, 6, .26, "nv"], [34, 67, 7, 4.5, .55, "nm"], [67, 65, 7, 4.5, .5, "nm"], [60, 27, 6, 4, .4, "nm"], [28, 36, 5, 4, .35, "nm"], [44, 74, 6, 3.5, .35, "nm"], [73, 50, 4, 7, .3, "nm"]].forEach(function (q) { BG += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="url(#' + u + q[5] + ')" fill-opacity="' + q[4] + '"/>'; });
      for (bi = 0; bi < 80; bi++) { var sa = br() * 6.283, sr = Math.sqrt(br()) * 36, sx = 50 + Math.cos(sa) * sr, sy = 49.5 + Math.sin(sa) * sr; BG += '<circle cx="' + infF(sx) + '" cy="' + infF(sy) + '" r="' + infF(.12 + br() * .2) + '" fill="' + (bi % 3 ? "#d0a8ff" : "#fff") + '" fill-opacity="' + infF(.35 + br() * .55) + '"/>'; }
      [[38, 39], [62, 39], [40, 61], [60, 61], [30, 31], [72, 30], [58, 71], [26, 66], [47, 28], [53, 73], [33, 52], [68, 47]].forEach(function (q) { BG += SPK(q[0], q[1], .9, .85, 2.2); });
    }
    BG += '<circle cx="50" cy="49.5" r="37" fill="url(#' + u + 'n5)"/><circle cx="50" cy="49.5" r="33.6" fill="none" stroke="#6a1ee0" stroke-opacity=".1" stroke-width="1.2"/><circle cx="50" cy="49.5" r="33.6" fill="none" stroke="url(#' + u + 'n4)" stroke-width=".6"/><circle cx="50" cy="49.5" r="33.6" fill="none" stroke="#e0b8ff" stroke-opacity=".5" stroke-width=".3"/>';
    [[50.3, 14.2, 4.6], [50.3, 84.6, 4.6], [12.5, 49.4, 3.6], [87.5, 49.7, 3.6], [35.8, 16.4, 1.8], [64.7, 16.1, 1.8], [21.9, 24.4, 1.6], [77.5, 24.4, 1.6], [15.3, 36, 1.4], [84.7, 36, 1.4], [16.4, 64.4, 1.5], [84.2, 64.2, 1.5], [25.5, 75.8, 1.5], [76.4, 75.8, 1.5], [37.5, 82.2, 1.4], [63.6, 81.9, 1.4]].forEach(function (q) { BG += SPK(q[0], q[1], q[2] * .8, .95, 1.5); });

    // primer plano: orbitas diagonales, infinito luminoso y destellos (medidos sobre la referencia)
    function SPK(x, y, z, op, hk) {
      hk = hk || 1.7;
      return '<circle cx="' + x + '" cy="' + y + '" r="' + infF(z * hk) + '" fill="url(#' + u + 'sh)" fill-opacity="' + infF(op * .85) + '"/>'
        + '<path d="M' + infF(x - z * 3) + " " + y + "H" + infF(x + z * 3) + "M" + x + " " + infF(y - z * 1.5) + "V" + infF(y + z * 1.5) + '" stroke="#f0dcff" stroke-opacity="' + infF(op * .7) + '" stroke-width=".14"/>'
        + infSp(x, y, z, op);
    }
    var FG = '<defs><radialGradient id="' + u + 'sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".25" stop-color="#c890ff" stop-opacity=".6"/><stop offset="1" stop-color="#7a28f0" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'ig" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#c040f0" stop-opacity=".34"/><stop offset=".6" stop-color="#6a1ce0" stop-opacity=".1"/><stop offset="1" stop-color="#5a14d0" stop-opacity="0"/></radialGradient>'
      + '<linearGradient id="' + u + 'oa" gradientUnits="userSpaceOnUse" x1="' + infF(50.2 - 32 * Math.cos(.89)) + '" y1="' + infF(50.2 - 32 * Math.sin(.89)) + '" x2="' + infF(50.2 + 32 * Math.cos(.89)) + '" y2="' + infF(50.2 + 32 * Math.sin(.89)) + '"><stop offset="0" stop-color="#fff"/><stop offset=".1" stop-color="#f6e8ff"/><stop offset=".24" stop-color="#c030e0"/><stop offset=".4" stop-color="#6a20d8"/><stop offset=".56" stop-color="#5a14c0"/><stop offset=".72" stop-color="#f4e4ff"/><stop offset=".84" stop-color="#fff"/><stop offset=".94" stop-color="#d030d8"/><stop offset="1" stop-color="#8a3cf0"/></linearGradient>'
      + '<linearGradient id="' + u + 'ob" gradientUnits="userSpaceOnUse" x1="' + infF(50.2 + 32 * Math.cos(.89)) + '" y1="' + infF(50.2 - 32 * Math.sin(.89)) + '" x2="' + infF(50.2 - 32 * Math.cos(.89)) + '" y2="' + infF(50.2 + 32 * Math.sin(.89)) + '"><stop offset="0" stop-color="#9a40f0"/><stop offset=".12" stop-color="#e040e0"/><stop offset=".24" stop-color="#fff"/><stop offset=".36" stop-color="#f0dcff"/><stop offset=".5" stop-color="#5a18c8"/><stop offset=".64" stop-color="#6a20d8"/><stop offset=".78" stop-color="#d030d8"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#f0e0ff"/></linearGradient>'
      + '<linearGradient id="' + u + 'wy" gradientUnits="userSpaceOnUse" x1="36" y1="0" x2="64" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".5"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset=".7" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>', fi;
    [["oa", 52], ["ob", 128]].forEach(function (q, qi) {
      var tr = ' transform="rotate(' + q[1] + ' 50.2 50.2)"', ee = '<ellipse cx="50.2" cy="50.2" rx="31" ry="14.5"' + tr + ' fill="none" stroke=';
      if (!lite) FG += ee + '"url(#' + u + q[0] + ')" stroke-opacity=".16" stroke-width="3.4"/>';
      FG += ee + '"url(#' + u + q[0] + ')" stroke-width="1.25"/>';
      if (!lite) (qi ? [30, 105, 170, 245, 318] : [12, 80, 150, 225, 292]).forEach(function (dg, k) {
        var rt = q[1] * Math.PI / 180, tt = dg * Math.PI / 180, ex = 31 * Math.cos(tt), ey = 14.5 * Math.sin(tt), px3 = 50.2 + ex * Math.cos(rt) - ey * Math.sin(rt), py3 = 50.2 + ex * Math.sin(rt) + ey * Math.cos(rt);
        FG += SPK(+infF(px3), +infF(py3), k % 2 ? .55 : .8, .9, 2.2);
      });
    });
    // infinito: una trayectoria Bezier cubica continua (dos lobulos simetricos que se cruzan en X), reutilizada por todas las capas
    var IX = 50.14, IY = 49.31, IAx = 26.3 / 180, IAy = 9.6 / 70, ib0 = [[200, 100], [160, 60], [125, 30], [85, 30], [40, 30], [20, 65], [20, 100], [20, 135], [40, 170], [85, 170], [125, 170], [160, 140], [200, 100], [240, 60], [275, 30], [315, 30], [360, 30], [380, 65], [380, 100], [380, 135], [360, 170], [315, 170], [275, 170], [240, 140], [200, 100]], IPD = "";
    ib0.forEach(function (q, k) { var m = k ? (k % 3 === 1 ? "C" : " ") : "M"; IPD += m + infF(IX + (q[0] - 200) * IAx) + " " + infF(IY + (q[1] - 100) * IAy) + (k && k % 3 !== 0 ? "," : " "); });
    IPD = IPD.replace(/[, ]+$/, "") + "Z";
    var IU = '<use href="#' + u + 'ip" fill="none" stroke-linecap="round" stroke-linejoin="round"';
    FG += '<defs><path id="' + u + 'ip" d="' + IPD + '"/>'
      + '<linearGradient id="' + u + 'ib" gradientUnits="userSpaceOnUse" x1="0" y1="36" x2="0" y2="63"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#F8E8FF"/><stop offset=".75" stop-color="#E4C4FF"/><stop offset="1" stop-color="#C488FF"/></linearGradient>'
      + '<linearGradient id="' + u + 'id" gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="0" y2="60"><stop offset="0" stop-color="#8B20FF" stop-opacity="0"/><stop offset=".55" stop-color="#8B20FF" stop-opacity=".45"/><stop offset="1" stop-color="#6500D9" stop-opacity=".8"/></linearGradient>'
      + '<linearGradient id="' + u + 'ir" gradientUnits="userSpaceOnUse" x1="23" y1="0" x2="77" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".12" stop-color="#fff" stop-opacity=".9"/><stop offset=".3" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="1"/><stop offset=".7" stop-color="#fff" stop-opacity=".25"/><stop offset=".88" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="' + u + 'im" gradientUnits="userSpaceOnUse" x1="23" y1="0" x2="77" y2="0"><stop offset="0" stop-color="#ff60f0" stop-opacity=".0"/><stop offset=".2" stop-color="#ff60f0" stop-opacity=".55"/><stop offset=".4" stop-color="#ff60f0" stop-opacity=".1"/><stop offset=".8" stop-color="#ff60f0" stop-opacity=".55"/><stop offset="1" stop-color="#ff60f0" stop-opacity="0"/></linearGradient>'
      + '<radialGradient id="' + u + 'iw" gradientUnits="userSpaceOnUse" cx="' + IX + '" cy="' + IY + '" r="11"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".45" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#DDB5FF" stop-opacity="0"/></radialGradient>'
      + '<radialGradient id="' + u + 'ih" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#B45CFF" stop-opacity=".7"/><stop offset=".45" stop-color="#8B20FF" stop-opacity=".3"/><stop offset="1" stop-color="#6500D9" stop-opacity="0"/></radialGradient></defs>';
    // capa 1: halo exterior difuso
    FG += '<ellipse cx="' + IX + '" cy="' + IY + '" rx="38" ry="16" fill="url(#' + u + 'ih)"/><ellipse cx="' + IX + '" cy="' + IY + '" rx="13" ry="9" fill="url(#' + u + 'ih)"/>';
    // capa 2: cuerpo cristalino (degradado continuo) + profundidad violeta interior
    FG += IU + ' stroke="url(#' + u + 'ib)" stroke-opacity=".97" stroke-width="5"/>' + IU + ' transform="translate(.25 .45)" stroke="#C078FF" stroke-opacity=".32" stroke-width="2.4"/>';
    // capa 3: reflejo superficial suave (misma trayectoria, desplazada, con degradado de opacidad)
    FG += IU + ' transform="translate(-.4 -.65)" stroke="url(#' + u + 'ir)" stroke-opacity=".6" stroke-width="1.5"/>';
    // capa 4: concentracion energetica central
    FG += '<circle cx="' + IX + '" cy="' + IY + '" r="11" fill="url(#' + u + 'iw)"/>';
    FG += SPK(35.4, 49.6, 1.3, 1, 2.4) + SPK(65, 49.6, 1.3, 1, 2.4);
    if (!lite) FG += SPK(39, 31, .8, .8, 2.2) + SPK(61.6, 31.6, .8, .8, 2.2) + SPK(40, 68, .8, .7, 2.2) + SPK(60, 68.4, .8, .7, 2.2);
    var O0 = off(0), O1 = off(1.5), O2 = off(2.7), O3 = off(3.8), O4 = off(4.5);
    o = '<svg class="pin pin-inf inf-p8" width="' + px + '" height="' + px + '" viewBox="-.75 -1.6 101.5 101.5" aria-hidden="true" style="--ia:#7a3ae8;--ib:#c9a8ff;--ic:#ffffff;--id:#14072e">' + K.defs + '<clipPath id="' + u + 'c"><path d="' + D(O4) + '"/></clipPath></svg>';
    o = o.replace("</svg>", "");
    // resplandor exterior tenue
    o += '<path d="' + D(O0) + '" fill="none" stroke="#5a20c0" stroke-opacity=".09" stroke-width="3.4" stroke-linejoin="round"/><path d="' + D(O0) + '" fill="none" stroke="#8a50e8" stroke-opacity=".16" stroke-width="1.6" stroke-linejoin="round"/>';
    // banda: dos caras por lado, luz arriba-izquierda
    for (i = 0; i < N; i++) {
      var j2 = (i + 1) % N, mx = (V0[i][0] + V0[j2][0]) / 2 - CX, my = (V0[i][1] + V0[j2][1]) / 2 - CY, na = Math.atan2(my, mx), lt = Math.min(1, Math.max(0, (Math.cos(na + 2.356) + 1) / 2 * (.78 + .44 * infRnd(300 + i)())));
      o += '<polygon points="' + pl([O0[i], O0[j2], O1[j2], O1[i]]) + '" fill="' + mix(m3("#5a22b8", "#a888e8", "#f2eeff", Math.pow(lt, .95)), "#7a2ef0", Math.max(0, Math.sin(na)) * .4) + '"/>';
      o += '<polygon points="' + pl([O1[i], O1[j2], O2[j2], O2[i]]) + '" fill="' + mix(m3("#2a0a70", "#6a30c8", "#b898f4", Math.pow(lt, .9)), "#6a22e8", Math.max(0, Math.sin(na)) * .4) + '"/>';
    }
    o += '<path d="' + D(O1) + '" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".3" stroke-linejoin="miter"/><path d="' + D(O0) + '" fill="none" stroke="#6a4a90" stroke-opacity=".8" stroke-width=".45" stroke-linejoin="miter"/><path d="' + D(O2) + '" fill="none" stroke="#5a38a0" stroke-opacity=".8" stroke-width=".3" stroke-linejoin="miter"/>';
    o += '<path d="' + D(O2) + '" fill="#03000c"/><path d="' + D(O3) + '" fill="none" stroke="#6a38c4" stroke-opacity=".95" stroke-width=".4" stroke-linejoin="miter"/><path d="' + D(O4) + '" fill="#06001a"/>';
    o += BX + '<g clip-path="url(#' + u + 'c)">' + BG + FG + '</g><path d="' + D(O4) + '" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width=".3"/>';
    [[2, 1.3], [6, 1], [10, 1.2], [17, .9], [22, 1.3], [26, 1], [30, 1.1]].forEach(function (q) { var tv = V0[q[0]]; o += '<circle cx="' + infF(tv[0]) + '" cy="' + infF(tv[1]) + '" r="' + infF(q[1] * 2.4) + '" fill="url(#' + u + 'sh)" fill-opacity=".8"/>' + infSp(+infF(tv[0]), +infF(tv[1]), q[1] * 1.0, 1); });
    // perla superior (medida contra la referencia): rombo blanco arriba, dos petalos violeta abajo, cuello blanco fino
    var BD8 = "M50.2 -.7L52.2 1.3Q52.9 2.2 52.3 3.1Q51.7 4 50.5 4.9L49.9 4.9Q48.7 4 48.1 3.1Q47.5 2.2 48.2 1.3Z";
    o += '<path d="' + BD8 + '" fill="#7a3ae0" fill-opacity=".18" stroke="#7a3ae0" stroke-opacity=".12" stroke-width="1.5" stroke-linejoin="round"/><path d="' + BD8 + '" fill="#12042c" stroke="#12042c" stroke-width=".8" stroke-linejoin="round"/>'
      + '<defs><clipPath id="' + u + 'bc"><path d="' + BD8 + '"/></clipPath><linearGradient id="' + u + 'bp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b878ee"/><stop offset="1" stop-color="#e2b4f8"/></linearGradient></defs>'
      + '<g clip-path="url(#' + u + 'bc)"><rect x="47" y="-1" width="6" height="6" fill="url(#' + u + 'bp)"/><path d="M50.2 -.7L52.8 1.7L52.7 2.3Q51.7 2.2 51.1 2.9Q50.7 3.4 50.55 4.9H49.85Q49.7 3.4 49.3 2.9Q48.7 2.2 47.7 2.3L47.6 1.7Z" fill="#fdf8ff"/></g>';
    return o + "</svg>";
  }
  function infPinSvg(id, px) {
    var I = parseInt(String(id).slice(3), 10) - 1, u = "if" + (++infN), lite = px < 44, rn = infRnd(I + 3), K = infSv(u, I, lite, rn), P = INF_SHAPE[I];
    if (I === 1) return infBucle(u, px, lite);
    if (I === 2) return infSing(u, px, lite);
    if (I === 4) return infHoriz(u, px, lite);
    if (I === 5) return infGen(u, px, lite);
    if (I === 6) return infOmega(u, px, lite);
    if (I === 7) return infInc(u, px, lite, K);
    function T(sc, ex) { return '<path d="' + P + '" transform="translate(50 50) scale(' + sc + ') translate(-50 -50)" ' + ex + '/>'; }
    var o = '<svg class="pin pin-inf inf-p' + (I + 1) + '" width="' + px + '" height="' + px + '" viewBox="0 0 100 100" aria-hidden="true" style="--ia:' + (I === 3 ? "#4a02c8" : I === 0 ? "#3a04b8" : "#7a3ae8") + ';--ib:' + (I === 3 ? "#c18cf5" : "#c9a8ff") + ';--ic:#ffffff;--id:#14072e">' + K.defs
      + '<clipPath id="' + u + 'c"><path d="' + P + '" transform="translate(50 50) scale(.86) translate(-50 -50)"/></clipPath>';
    function S(i, ex) { return '<path d="' + P + '" transform="translate(50 50) scale(' + (1 - 2 * i / 83).toFixed(4) + " " + (1 - 2 * i / 96).toFixed(4) + ') translate(-50 -50)" ' + ex + '/>'; }
    if (I === 3) { // marco escudo (medido sobre la referencia): bisel de 2 caras, hueco negro, filete interior
      o = o.replace(/<clipPath id="[^"]*c">.*?<\/clipPath>/, '<clipPath id="' + u + 'c">' + S(6.4, "") + '</clipPath><clipPath id="' + u + 'cs"><path d="' + P + '"/></clipPath><clipPath id="' + u + 'cl"><rect x="0" y="0" width="50" height="100"/></clipPath>'
        + '<linearGradient id="' + u + 'sl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d6fb"/><stop offset=".22" stop-color="#c9a6f2"/><stop offset=".55" stop-color="#a073d9"/><stop offset=".85" stop-color="#8f40e0"/><stop offset="1" stop-color="#d04cf4"/></linearGradient>'
        + '<linearGradient id="' + u + 'sr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a6f0"/><stop offset=".3" stop-color="#9f66e0"/><stop offset=".65" stop-color="#7843c4"/><stop offset="1" stop-color="#6402b9"/></linearGradient>');
      var fr = S(-1.8, 'fill="#8a50f0" fill-opacity=".2"') + '<path d="' + P + '" fill="#05010c" fill-opacity=".55" transform="translate(0 1.8)"/>'
        + '<path d="' + P + '" fill="url(#' + u + 'sr)"/><path d="' + P + '" fill="url(#' + u + 'sl)" clip-path="url(#' + u + 'cl)"/>'
        + '<path d="' + P + '" fill="none" stroke="#fff" stroke-width="1.5" clip-path="url(#' + u + 'cs)"/><path d="' + P + '" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3.2" clip-path="url(#' + u + 'cs)" transform="translate(0 0)" stroke-dasharray="0 1000"/>'
        + S(3.7, 'fill="none" stroke="#4a1a9a" stroke-width=".9" stroke-opacity=".85"') + S(4.4, 'fill="#04010b"') + S(5.9, 'fill="none" stroke="#a45af0" stroke-width=".6" stroke-opacity=".95"') + S(6.4, 'fill="url(#' + u + 'b)"');
      o += fr + '<g clip-path="url(#' + u + 'c)">' + K.art + '<rect width="100" height="100" fill="url(#' + u + 'vg)"/></g>' + S(6.4, 'fill="none" stroke="#fff" stroke-opacity=".25" stroke-width=".4"') + '<path d="M50 2L50 8.4" stroke="#fff" stroke-opacity=".7" stroke-width=".5"/>';
      return o + '</svg>';
    }
    if (I === 0) { // marco circular (medido sobre la referencia)
      var S0 = function (i, ex) { var k = (1 - 2 * i / 94).toFixed(4); return '<path d="' + P + '" transform="translate(50 50) scale(' + k + ') translate(-50 -50)" ' + ex + '/>'; };
      o = o.replace(/<clipPath id="[^"]*c">.*?<\/clipPath>/, '<clipPath id="' + u + 'c">' + S0(7.8, "") + '</clipPath><clipPath id="' + u + 'cs"><path d="' + P + '"/></clipPath>'
        + '<linearGradient id="' + u + 'cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4d0fb"/><stop offset=".3" stop-color="#b48cf0"/><stop offset=".62" stop-color="#8a64d0"/><stop offset=".82" stop-color="#7650c0"/><stop offset="1" stop-color="#b070e0"/></linearGradient>'
        + '<radialGradient id="' + u + 'cm" cx=".5" cy="1.02" r=".62"><stop offset="0" stop-color="#e070e8" stop-opacity=".95"/><stop offset="1" stop-color="#b050e0" stop-opacity="0"/></radialGradient>');
      var CT = [[0, "#482890"], [45, "#bb5af1"], [90, "#ba60c7"], [135, "#6e3db1"], [180, "#936ecc"], [200, "#efdcfc"], [225, "#faeeff"], [250, "#e0c6fa"], [270, "#aa7cea"], [315, "#ead0ff"], [360, "#482890"]];
      function ctCol(ang) { var i = 0; while (i < CT.length - 2 && ang >= CT[i + 1][0]) i++; var c0 = CT[i], c1 = CT[i + 1], t = (ang - c0[0]) / (c1[0] - c0[0]), h = function (x, k) { return parseInt(x.substr(1 + k * 2, 2), 16); }, r = ""; for (var k = 0; k < 3; k++) { var v = Math.round(h(c0[1], k) + (h(c1[1], k) - h(c0[1], k)) * t); r += (v < 16 ? "0" : "") + v.toString(16); } return "#" + r; }
      var seg = ""; for (var sg = 0, SN = px < 44 ? 18 : px < 120 ? 48 : 120; sg < SN; sg++) { var a0 = sg * 360 / SN, a1 = a0 + 360 / SN + 3; seg += '<path d="' + infArc(50, 50, 43.5, a0, a1) + '" fill="none" stroke="' + ctCol((a0 + a1) / 2 % 360) + '" stroke-width="4.6"/>'; }
      o += S0(-1.2, 'fill="#8a50f0" fill-opacity=".16"') + '<path d="' + P + '" fill="#9a78d8"/>' + seg
        + '<circle cx="50" cy="50" r="45" fill="none" stroke="#fff" stroke-width="1.8" stroke-opacity=".3"/><circle cx="50" cy="50" r="41.8" fill="none" stroke="#14052e" stroke-width="1.4" stroke-opacity=".28"/>'
        + '<circle cx="50" cy="50" r="46.7" fill="none" stroke="#f4eaff" stroke-width=".7" stroke-opacity=".75"/><circle cx="50" cy="50" r="41.1" fill="none" stroke="#f4eaff" stroke-width=".6" stroke-opacity=".6"/>'
        + '<path d="' + infArc(50, 50, 44.6, 200, 250) + '" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-linecap="round"/>'
        + S0(5.9, 'fill="#020106"') + S0(7.4, 'fill="none" stroke="#e8dcff" stroke-width=".5" stroke-opacity=".9"') + S0(7.8, 'fill="url(#' + u + 'b)"');
      o += '<g clip-path="url(#' + u + 'c)">' + K.art + '<rect width="100" height="100" fill="url(#' + u + 'vg)"/></g>' + S0(7.8, 'fill="none" stroke="#fff" stroke-opacity=".18" stroke-width=".4"');
      return o + '</svg>';
    }
    o += T(1, 'fill="#05010c" fill-opacity=".5" transform="translate(50 52) scale(1) translate(-50 -50)"');
    o += T(1, 'fill="url(#' + u + 'r)" stroke="#07020f" stroke-width="1.3" stroke-linejoin="round"');
    o += T(.975, 'fill="none" stroke="url(#' + u + 'e)" stroke-width="1.6" stroke-linejoin="round"');
    o += T(.935, 'fill="none" stroke="#12062a" stroke-width="1.4" stroke-linejoin="round"');
    o += T(.9, 'fill="none" stroke="url(#' + u + 'r)" stroke-width=".9" stroke-linejoin="round" stroke-opacity=".9"');
    o += T(.875, 'fill="#05010c" stroke="#05010c" stroke-width="1.6" stroke-linejoin="round"');
    o += T(.86, 'fill="url(#' + u + 'b)"');
    o += '<g clip-path="url(#' + u + 'c)">' + K.art + '<rect width="100" height="100" fill="url(#' + u + 'vg)"/><ellipse cx="34" cy="17" rx="30" ry="10" fill="#fff" fill-opacity=".1" transform="rotate(-24 34 17)"/></g>';
    o += T(.86, 'fill="none" stroke="#fff" stroke-opacity=".38" stroke-width=".7" stroke-linejoin="round"');
    o += K.top;
    return o + '</svg>';
  }
  function infSv(u, I, lite, rn) {
    var V = function (a, b) { return "var(--" + a + "," + b + ")"; };
    function st(off, c, op) { return '<stop offset="' + off + '" style="stop-color:' + c + '"' + (op != null ? ' stop-opacity="' + op + '"' : "") + "/>"; }
    var ia = V("ia", "#7a3ae8"), ib = V("ib", "#c9a8ff"), ic = V("ic", "#fff"), id = V("id", "#14072e");
    var rimStops = [[0, "#ffffff"], [.14, "#e6dcff"], [.3, "#9a7ce0"], [.46, "#f2ebff"], [.62, "#6d4cc0"], [.8, "#cdbdf4"], [1, "#4a3090"]];
    if (I >= 5) rimStops = [[0, "#ffffff"], [.12, "#f1e9ff"], [.28, "#a98ae8"], [.44, "#ffffff"], [.6, "#7a58d0"], [.78, "#e0d2ff"], [1, "#5a38a8"]];
    var d = '<defs><linearGradient id="' + u + 'r" x1="0" y1="0" x2="1" y2="1">' + rimStops.map(function (q) { return st(q[0], q[1]); }).join("") + '</linearGradient>'
      + '<linearGradient id="' + u + 'e" x1="0" y1="0" x2="1" y2="1">' + st(0, "#fff", 1) + st(.45, "#fff", 0) + st(.55, "#fff", 0) + st(1, "#2a1470", .9) + '</linearGradient>'
      + '<radialGradient id="' + u + 'b" cx=".5" cy=".5" r=".72">' + st(0, id) + st(.7, "#0a0319") + st(1, "#04010a") + '</radialGradient>'
      + '<radialGradient id="' + u + 'vg" cx=".5" cy=".5" r=".72">' + st(.6, "#000", 0) + st(1, "#000", .62) + '</radialGradient>'
      + '<radialGradient id="' + u + 'g" cx=".5" cy=".5" r=".5">' + st(0, ic, 1) + st(.28, ib, .75) + st(.65, ia, .3) + st(1, ia, 0) + '</radialGradient>'
      + '<radialGradient id="' + u + 'n" cx=".5" cy=".5" r=".5">' + st(0, ia, .62) + st(1, ia, 0) + '</radialGradient>'
      + '<radialGradient id="' + u + 'w" cx=".5" cy=".5" r=".5">' + st(0, "#ffb89a", .9) + st(.5, "#e0609a", .35) + st(1, ia, 0) + '</radialGradient>'
      + '<linearGradient id="' + u + 'v" x1="0" y1="0" x2="0" y2="1">' + st(0, ic) + st(.5, ib) + st(1, ia) + '</linearGradient>'
      + '<linearGradient id="' + u + 'h" x1="0" y1="0" x2="1" y2="0">' + st(0, ia) + st(.5, ic) + st(1, ia) + '</linearGradient>'
      + '<radialGradient id="' + u + 'k" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e48cff" stop-opacity=".95"/><stop offset=".3" stop-color="#b44cff" stop-opacity=".5"/><stop offset="1" stop-color="#6a1ed8" stop-opacity="0"/></radialGradient>' + '<linearGradient id="' + u + 'm" x1="0" y1="0" x2="1" y2="1">' + st(0, "#fff") + st(.35, "#c9b3f5") + st(.7, "#7a58d0") + st(1, "#e6dcff") + '</linearGradient></defs>';
    function stars(n, x0, y0, x1, y1, keep) {
      if (lite) n = Math.ceil(n / 3); var o = "";
      for (var i = 0; i < n; i++) { var x = x0 + rn() * (x1 - x0), y = y0 + rn() * (y1 - y0), r = .35 + rn() * .9; if (keep && keep(x, y)) { o += '<circle cx="' + infF(x) + '" cy="' + infF(y) + '" r="' + infF(r) + '" fill="#fff" fill-opacity="' + infF(.4 + rn() * .6) + '"/>'; } }
      return o;
    }
    function neb(x, y, rx, ry, rot, op) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="url(#' + u + 'n)" fill-opacity="' + (op || 1) + '"' + (rot ? ' transform="rotate(' + rot + " " + x + " " + y + ')"' : "") + "/>"; }
    function gem(x, y, s) { return '<g><path d="M' + x + " " + (y - s) + "L" + (x + s * .7) + " " + y + "L" + x + " " + (y + s) + "L" + (x - s * .7) + " " + y + 'Z" fill="url(#' + u + 'm)" stroke="#07020f" stroke-width=".9" stroke-linejoin="round"/><path d="M' + x + " " + (y - s) + "L" + (x + s * .7) + " " + y + "L" + x + " " + y + 'Z" fill="#fff" fill-opacity=".55"/></g>'; }
    function glow(x, y, r, id2) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="url(#' + u + (id2 || "g") + ')"/>'; }
    function rays(x, y, len, wd, ang, col) { var o = ""; [[1, wd * 4.5, .4, col], [1, wd, .95, "#e8ccff"], [.4, wd * 2, .7, "#fff"]].forEach(function (q) { var L = len * q[0]; o += '<path d="M' + x + " " + infF(y - L) + "L" + infF(x + q[1]) + " " + y + "L" + x + " " + infF(y + L) + "L" + infF(x - q[1]) + " " + y + 'Z" fill="' + q[3] + '" fill-opacity="' + q[2] + '"' + (ang ? ' transform="rotate(' + ang + " " + x + " " + y + ')"' : "") + "/>"; }); return o; }
    function star(x, y, o) { var sz = o.sz, c = o.col || "#c070ff", r = '<circle cx="' + x + '" cy="' + y + '" r="' + infF(sz * (o.halo || 2.6) * 1.35) + '" fill="url(#' + u + 'k)"/>';
        if (o.flare) r += '<path d="M' + infF(x - o.flare) + " " + y + "Q" + x + " " + infF(y - sz * .5) + " " + infF(x + o.flare) + " " + y + "Q" + x + " " + infF(y + sz * .5) + " " + infF(x - o.flare) + " " + y + 'Z" fill="' + c + '" fill-opacity=".35"/>';
        if (o.d) r += rays(x, y, o.d, .07, 45, c) + rays(x, y, o.d, .07, -45, c);
        if (o.v) r += rays(x, y, o.v, .1, 0, c);
        if (o.h) r += rays(x, y, o.h, .1, 90, c);
        return r + infSp(x, y, sz * 1.25, 1) + '<circle cx="' + x + '" cy="' + y + '" r="' + infF(sz * .5) + '" fill="#fff"/>'; }
    function dia(x, y, sz) { return '<circle cx="' + x + '" cy="' + y + '" r="' + infF(sz * 2.6) + '" fill="url(#' + u + 'k)" fill-opacity=".8"/>' + infSp(x, y, sz * 1.5, .9); }
    function dot(x, y, sz) { return '<circle cx="' + x + '" cy="' + y + '" r="' + infF(sz * 3) + '" fill="url(#' + u + 'k)" fill-opacity=".9"/><circle cx="' + x + '" cy="' + y + '" r="' + infF(sz * .55) + '" fill="#fff"/>'; }
    var a = "", top = "";
    if (I === 0) { // Fragmento Eterno
      var U = function (zx, zy) { return infF(50 + (zx - 502) * .1) + "," + infF(50 + (zy - 507) * .1); }, UP = function (pts) { return pts.map(function (q) { return U(q[0], q[1]); }).join(" "); };
      var TOP = [508, 145], LS = [312, 420], RS = [703, 415], LG = [380, 433], RG = [622, 425], CM = [498, 492], BT = [508, 880];
      a += '<defs><linearGradient id="' + u + 'f1" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#fdf9fe"/><stop offset="0.35" stop-color="#f9dcfd"/><stop offset="0.65" stop-color="#f3c4fd"/><stop offset="1" stop-color="#fefafe"/></linearGradient>'
        + '<linearGradient id="' + u + 'f2" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#871ce8"/><stop offset="0.3" stop-color="#330292"/><stop offset="0.6" stop-color="#6d0fe0"/><stop offset="1" stop-color="#bb57fa"/></linearGradient>'
        + '<linearGradient id="' + u + 'f3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a822f7"/><stop offset="0.5" stop-color="#b228f7"/><stop offset="0.8" stop-color="#e451fc"/><stop offset="1" stop-color="#fbe5fd"/></linearGradient>'
        + '<linearGradient id="' + u + 'f4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a12e5"/><stop offset="0.3" stop-color="#6307cb"/><stop offset="0.6" stop-color="#9a19ef"/><stop offset="0.85" stop-color="#f583fd"/><stop offset="1" stop-color="#fbf5fc"/></linearGradient>'
        + '<linearGradient id="' + u + 'f5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25027b"/><stop offset="0.25" stop-color="#730ae6"/><stop offset="0.5" stop-color="#cf44fb"/><stop offset="0.8" stop-color="#fef0fe"/><stop offset="1" stop-color="#ffffff"/></linearGradient>'
        + '<linearGradient id="' + u + 'f6" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23017b"/><stop offset="0.2" stop-color="#4703c0"/><stop offset="0.45" stop-color="#a51dfb"/><stop offset="0.65" stop-color="#da53fd"/><stop offset="0.85" stop-color="#fef3fe"/><stop offset="1" stop-color="#fefdfe"/></linearGradient>'
        + '<linearGradient id="' + u + 'rg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3b4fc"/><stop offset="0.5" stop-color="#fff4ff"/><stop offset="1" stop-color="#eda0fd"/></linearGradient></defs>';
      a += '<rect width="100" height="100" fill="#02000d"/>' + neb(22, 82, 18, 11, -20, .45) + neb(78, 70, 24, 20, 25, .8) + neb(66, 88, 22, 8, 0, .5) + neb(78, 32, 12, 9, -30, .3) + neb(22, 52, 10, 20, 12, .32) + neb(80, 50, 9, 18, -10, .4) + neb(30, 30, 14, 8, 30, .22) + neb(70, 22, 12, 7, -25, .22) + neb(36, 70, 12, 9, 20, .32);
      var sp0 = ""; for (var q0 = 0, nq = lite ? 6 : 26; q0 < nq; q0++) { var qx = 14 + rn() * 72, qy = 14 + rn() * 72; if (Math.hypot(qx - 50, qy - 50) < 24) continue; sp0 += '<circle cx="' + infF(qx) + '" cy="' + infF(qy) + '" r="' + infF(.2 + rn() * .35) + '" fill="' + (rn() > .5 ? "#f0d0ff" : "#b030ff") + '" fill-opacity="' + infF(.4 + rn() * .5) + '"/>'; }
      a += sp0 + '<g fill-opacity=".5">' + glow(50, 54, 34, "n") + '</g><g fill-opacity=".55">' + glow(50, 58, 22, "n") + '</g><circle cx="50" cy="66" r="18" fill="url(#' + u + 'k)" fill-opacity=".45"/><circle cx="50" cy="46" r="15" fill="url(#' + u + 'k)" fill-opacity=".22"/>';
      var ell = 'cx="50.1" cy="54.5" rx="33.3" ry="7" transform="rotate(-12.7 50.1 54.5)"';
      function ringL(d, tr) { return '<path d="' + d + '"' + (tr || "") + ' fill="none" stroke="#a020ff" stroke-width="5.6" stroke-opacity=".2"/><path d="' + d + '"' + (tr || "") + ' fill="none" stroke="#c455ff" stroke-width="3.8" stroke-opacity=".6"/><path d="' + d + '"' + (tr || "") + ' fill="none" stroke="url(#' + u + 'rg)" stroke-width="2.9"/><path d="' + d + '"' + (tr || "") + ' fill="none" stroke="#fff" stroke-width="1.1" stroke-opacity=".85"/>'; }
      a += ringL("M-33.3 0A33.3 7 0 1 0 33.3 0A33.3 7 0 1 0 -33.3 0Z", ' transform="translate(50.1 54.5) rotate(-12.7)"');
      // cristal grande: caras medidas sobre la referencia (coordenadas en unidades del pin)
      var cT = [50.8, 13.8], cLS = [30.9, 41.1], cRS = [70.1, 41.1], cLG = [38.7, 43], cRG = [62, 41.9], cCM = [49.7, 48.5], cBT = [50.6, 87.3], cP = [51.6, 27.4];
      function PU(q) { return q.map(function (z) { return infF(z[0]) + "," + infF(z[1]); }).join(" "); }
      function LU(x1, y1, x2, y2, w, c, o) { return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '" stroke="' + c + '" stroke-width="' + w + '" stroke-opacity="' + o + '" fill="none" stroke-linecap="round"/>'; }
      function QU(x1, y1, cx1, cy1, x2, y2, w, c, o) { return '<path d="M' + x1 + " " + y1 + "Q" + cx1 + " " + cy1 + " " + x2 + " " + y2 + '" stroke="' + c + '" stroke-width="' + w + '" stroke-opacity="' + o + '" fill="none" stroke-linecap="round"/>'; }
      var OUT = PU([cT, cRS, cBT, cLS]);
      [[8, .04], [5, .07], [3, .12], [1.6, .22]].forEach(function (h) { a += '<polygon points="' + OUT + '" fill="none" stroke="#cf7bff" stroke-width="' + h[0] + '" stroke-opacity="' + h[1] + '" stroke-linejoin="round"/>'; });
      function VG(id, stops) { return '<linearGradient id="' + u + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="14" x2="0" y2="87">' + stops.map(function (z) { return '<stop offset="' + z[0] + '" stop-color="' + z[1] + '"/>'; }).join("") + '</linearGradient>'; }
      a += '<defs>' + VG("c1", [[0, "#f6e6fe"], [.3, "#f0cdfb"], [.5, "#fbeafd"]])
        + '<linearGradient id="' + u + 'c2" gradientUnits="userSpaceOnUse" x1="52" y1="14" x2="70" y2="42"><stop offset="0" stop-color="#5e0fd0"/><stop offset=".55" stop-color="#7a1ce8"/><stop offset="1" stop-color="#d070fa"/></linearGradient>'
        + VG("c3", [[.3, "#8a22ec"], [.5, "#5a0cc4"], [.55, "#6a10d0"]])
        + VG("p1", [[.5, "#b02cf6"], [.6, "#8a1ee4"], [.72, "#4a0a9e"], [1, "#2a0268"]])
        + VG("p2", [[.5, "#5a08c4"], [.65, "#6a0ed0"], [.78, "#971aee"], [.9, "#e14cf9"], [1, "#f4dcfc"]])
        + VG("p3", [[.5, "#220179"], [.6, "#3f00b5"], [.74, "#9a26e8"], [.84, "#e255fb"], [.93, "#fde8fe"], [1, "#fff"]])
        + VG("p4", [[.5, "#2a038a"], [.6, "#5a0ad0"], [.72, "#7a05e8"], [.84, "#d65cfc"], [.94, "#faabfb"], [1, "#fff"]])
        + '<radialGradient id="' + u + 'bw" gradientUnits="userSpaceOnUse" cx="50.6" cy="82" r="34" fx="50.6" fy="88"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".22" stop-color="#fbc4ff" stop-opacity=".72"/><stop offset=".5" stop-color="#e45cfb" stop-opacity=".5"/><stop offset=".8" stop-color="#a028f0" stop-opacity=".2"/><stop offset="1" stop-color="#8a1ee8" stop-opacity="0"/></radialGradient>'
        + '<clipPath id="' + u + 'cc"><polygon points="' + OUT + '"/></clipPath></defs>';
      a += '<polygon points="' + PU([cT, cLS, cLG, cCM, cP]) + '" fill="url(#' + u + 'c1)"/><polygon points="' + PU([cT, cP, cRG, cRS]) + '" fill="url(#' + u + 'c2)"/><polygon points="' + PU([cP, cRG, cCM]) + '" fill="url(#' + u + 'c3)"/>';
      a += '<polygon points="' + PU([cLS, cLG, cBT]) + '" fill="url(#' + u + 'p1)"/><polygon points="' + PU([cLG, cCM, cBT]) + '" fill="url(#' + u + 'p2)"/><polygon points="' + PU([cCM, cRG, cBT]) + '" fill="url(#' + u + 'p3)"/><polygon points="' + PU([cRG, cRS, cBT]) + '" fill="url(#' + u + 'p4)"/>';
      a += '<g clip-path="url(#' + u + 'cc)"><circle cx="50.6" cy="80" r="35" fill="url(#' + u + 'bw)"/>';
      [[5.5, .1], [3.2, .13], [1.6, .2]].forEach(function (h) { a += '<polygon points="' + OUT + '" fill="none" stroke="#e48cff" stroke-width="' + h[0] + '" stroke-opacity="' + h[1] + '" stroke-linejoin="round"/>'; });
      if (!lite) {
        a += QU(36, 38, 41, 31, 47, 19, 1.4, "#fff", .22) + QU(40, 41, 46, 34, 49, 28, .9, "#fff", .3) + QU(44, 33, 48, 30, 50, 22, 2.2, "#fff", .14) + QU(57, 24, 61, 31, 66, 37, .8, "#e9c8ff", .35) + QU(55, 18, 62, 28, 68, 38, .6, "#d8a0ff", .3);
        a += QU(33.5, 46, 36, 56, 40, 68, .7, "#f080ff", .55) + QU(36, 44, 41, 54, 44, 70, .5, "#ffb0ff", .4) + QU(60, 44, 58, 56, 55.5, 74, .7, "#e070ff", .5) + QU(66, 44, 62, 56, 58, 70, .5, "#ff9cff", .4) + QU(41, 44, 43, 52, 45, 60, .45, "#fff", .35);
      }
      a += '</g>';
      [[cT, cP], [cP, cCM], [cP, cRG], [cLS, cLG], [cLG, cCM], [cCM, cRG], [cRG, cRS], [cLG, cBT], [cCM, cBT], [cRG, cBT]].forEach(function (e) { a += LU(infF(e[0][0]), infF(e[0][1]), infF(e[1][0]), infF(e[1][1]), ".34", "#fff", ".85"); });
      a += '<polygon points="' + OUT + '" fill="none" stroke="#fff" stroke-width=".85" stroke-linejoin="round"/><polygon points="' + PU([cLS, cRS, cRG, cCM, cLG]) + '" fill="none" stroke="#fff" stroke-width=".3" stroke-opacity=".75" stroke-linejoin="round"/>';
            a += ringL("M-33.3 0A33.3 7 0 0 0 33.3 0", ' transform="translate(50.1 54.5) rotate(-12.7)"');
      
      function shard(P, lite2) { // cristal chico: 4 puntas + centro, 4 caras
        var T = P[0], R = P[1], B = P[2], L = P[3], M = P[4];
        function pl(q) { return q.map(function (z) { return infF(z[0]) + "," + infF(z[1]); }).join(" "); }
        var g = '<circle cx="' + infF(M[0]) + '" cy="' + infF(M[1]) + '" r="' + infF(Math.hypot(T[0] - B[0], T[1] - B[1]) * .62) + '" fill="url(#' + u + 'n)" fill-opacity=".55"/>';
        g += '<polygon points="' + pl([T, L, M]) + '" fill="#f2d4ff"/><polygon points="' + pl([T, R, M]) + '" fill="#bf62f3"/><polygon points="' + pl([B, L, M]) + '" fill="#d99cf9"/><polygon points="' + pl([B, R, M]) + '" fill="#7d27db"/>';
        if (!lite2) g += '<polyline points="' + pl([L, M, R]) + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".25"/><polyline points="' + pl([T, M, B]) + '" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".2"/>';
        g += '<polygon points="' + pl([T, R, B, L]) + '" fill="none" stroke="#f6e8ff" stroke-opacity=".85" stroke-width=".3" stroke-linejoin="round"/>';
        return g;
      }
      a += shard([[35.8, 18.8], [33.2, 26.2], [26.2, 28.6], [27.6, 22.3], [30.6, 23.2]], lite) + shard([[20.3, 35.0], [23.6, 37.7], [22.9, 40.9], [19.9, 37.4], [21.6, 37.8]], lite) + shard([[67.0, 20.7], [71.4, 24.2], [69.3, 27.2], [66.6, 23.5], [68.6, 23.9]], lite) + shard([[81.8, 57.8], [81.6, 66.5], [74.0, 70.6], [74.6, 62.3], [77.6, 63.6]], lite) + shard([[33.2, 76.0], [38.6, 79.8], [40.2, 83.4], [34.6, 81.0], [36.6, 79.6]], lite) + shard([[65.4, 78.7], [63.9, 80.9], [60.1, 84.0], [61.8, 79.6], [62.8, 81.0]], lite);
      a += dia(31.7, 50.7, .8) + dia(76.3, 31.3, .8) + dia(82, 40.7, .6) + dia(39, 72.8, .9) + dia(69, 72, .6) + dia(26, 52, .5) + dia(40.5, 17.7, .5) + dia(61.7, 18.5, .5);
    } else if (I === 1) { // Bucle Temporal
      a += neb(50, 50, 46, 46, 0, .85) + stars(20, 8, 8, 92, 92, function (x, y) { return Math.hypot(x - 50, y - 50) > 36; });
      for (var k = 0; k < 4; k++) a += '<path d="' + infArc(50, 50, 14 + k * 5, 20 + k * 70, 250 + k * 70) + '" fill="none" stroke="' + (k % 2 ? ia : ib) + '" stroke-width="' + (3.6 - k * .6) + '" stroke-opacity="' + (.22 + k * .06) + '" stroke-linecap="round"/>' + '<path d="' + infArc(50, 50, 14 + k * 5, 20 + k * 70, 250 + k * 70) + '" fill="none" stroke="#fff" stroke-width=".6" stroke-opacity=".55" stroke-linecap="round"/>';
      a += '<g class="inf-spin"><circle cx="50" cy="50" r="23.5" fill="#08021a" stroke="url(#' + u + 'm)" stroke-width="1.8"/><circle cx="50" cy="50" r="20.5" fill="none" stroke="' + ia + '" stroke-width=".6" stroke-opacity=".8"/></g>';
      for (var t = 0; t < 12; t++) { var p0 = infP(50, 50, 17.6, t * 30 - 90), p1 = infP(50, 50, t % 3 ? 19.4 : 20.8, t * 30 - 90); a += '<path d="M' + infF(p0[0]) + " " + infF(p0[1]) + "L" + infF(p1[0]) + " " + infF(p1[1]) + '" stroke="#fff" stroke-width="' + (t % 3 ? .8 : 1.6) + '" stroke-linecap="round" stroke-opacity=".9"/>'; }
      a += '<path d="M50 50V32M50 50L61 56.5" stroke="#000" stroke-opacity=".5" stroke-width="4.2" stroke-linecap="round" transform="translate(.8 1)"/><path d="M50 50V29.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M50 50L62.5 57.2" stroke="#e6dcff" stroke-width="3.4" stroke-linecap="round"/><circle cx="50" cy="50" r="2.8" fill="#fff" stroke="#14072e" stroke-width=".8"/>';
      var ar = [[205, 340, 1], [25, 160, 1]];
      ar.forEach(function (q) { var d0 = infArc(50, 50, 31, q[0], q[1]); a += '<path d="' + d0 + '" fill="none" stroke="' + ia + '" stroke-width="9" stroke-opacity=".28" stroke-linecap="round"/><path d="' + d0 + '" fill="none" stroke="#14072e" stroke-width="6.2" stroke-linecap="round"/><path d="' + d0 + '" fill="none" stroke="url(#' + u + 'm)" stroke-width="4.2" stroke-linecap="round"/><path d="' + d0 + '" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".8" stroke-linecap="round" transform="translate(0 -.9)"/><path d="' + infHead(50, 50, 31, q[1], 1, 8, 6.6) + '" fill="url(#' + u + 'm)" stroke="#14072e" stroke-width="1" stroke-linejoin="round"/>'; });
      a += glow(50, 50, 20, "n") + infSp(86, 22, 2.4, .8) + infSp(14, 78, 2.4, .8);
    } else if (I === 2) { // Singularidad
      a += neb(50, 50, 46, 44, 0, .9) + neb(22, 24, 26, 14, 35, .6) + neb(80, 76, 26, 14, 35, .6) + stars(30, 8, 8, 92, 92, function (x, y) { return Math.hypot(x - 50, y - 50) > 20; });
      for (var j = 0; j < 7; j++) { var rr = 18 + j * 5; a += '<path d="' + infArc(50, 50, rr, 190 + j * 25, 330 + j * 25) + '" fill="none" stroke="' + (j % 2 ? ia : ib) + '" stroke-width=".9" stroke-opacity=".45" stroke-linecap="round"/>'; }
      a += glow(50, 50, 30, "n");
      a += '<g transform="rotate(-22 50 50)"><ellipse cx="50" cy="50" rx="40" ry="11.5" fill="none" stroke="url(#' + u + 'w)" stroke-width="6" stroke-opacity=".75"/><path d="M10 50A40 11.5 0 0 1 90 50" fill="none" stroke="' + ia + '" stroke-width="2.6" stroke-opacity=".8"/><path d="M10 50A40 11.5 0 0 1 90 50" fill="none" stroke="#fff" stroke-width=".8" stroke-opacity=".7"/></g>';
      a += '<circle cx="50" cy="50" r="19" fill="none" stroke="' + ib + '" stroke-width="2" stroke-opacity=".4"/><circle cx="50" cy="50" r="16.4" fill="#000" stroke="#fff" stroke-opacity=".85" stroke-width="1"/>';
      a += '<g transform="rotate(-22 50 50)"><path d="M10 50A40 11.5 0 0 0 90 50" fill="none" stroke="#ffd8c0" stroke-width="3.6" stroke-opacity=".95" stroke-linecap="round" stroke-dasharray="70 60" stroke-dashoffset="-20"/><path d="M10 50A40 11.5 0 0 0 90 50" fill="none" stroke="#ff8fb0" stroke-width="7" stroke-opacity=".3" stroke-dasharray="70 60" stroke-dashoffset="-20"/><path d="M10 50A40 11.5 0 0 0 90 50" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>';
      a += '<path d="M34 41Q50 28 66 41" fill="none" stroke="#fff" stroke-width="1.2" stroke-opacity=".8" stroke-linecap="round"/>' + infSp(78, 30, 2.6, .9) + infSp(22, 72, 2.4, .8);
    } else if (I === 3) { // Paradoja
      a += '<defs><linearGradient id="' + u + 'pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#010008"/><stop offset=".3" stop-color="#050020"/><stop offset=".55" stop-color="#090034"/><stop offset=".8" stop-color="#050024"/><stop offset="1" stop-color="#020010"/></linearGradient></defs><rect width="100" height="100" fill="url(#' + u + 'pf)"/>';
      a += neb(16, 54, 18, 26, -10, .16) + neb(86, 54, 18, 26, 10, .16) + neb(32, 46, 11, 22, 18, .6) + neb(68, 46, 11, 22, -18, .6) + neb(50, 88, 24, 6, 0, .22);
      var wsp = ""; for (var w4 = 0, wn = lite ? 4 : 11; w4 < wn; w4++) { var wx = 12 + rn() * 76, wy = 14 + rn() * 72; if (wx > 30 && wx < 70 && wy > 24 && wy < 74) continue; var dx = (rn() - .5) * 22, dy = (rn() - .5) * 18; wsp += '<path d="M' + infF(wx) + " " + infF(wy) + "q" + infF(dx * .5) + " " + infF(dy * .5 - 2) + " " + infF(dx) + " " + infF(dy) + '" stroke="' + (rn() > .4 ? "#3a00d8" : "#6a10ff") + '" stroke-width="' + infF(.2 + rn() * .45) + '" stroke-opacity="' + infF(.12 + rn() * .22) + '"/>'; }
      a += '<g fill="none" stroke-linecap="round">' + wsp + '</g>';
      for (var d4 = 0, n4 = lite ? 10 : 44; d4 < n4; d4++) { var x4 = 12 + rn() * 76, y4 = 14 + rn() * 74; if (x4 > 26 && x4 < 74 && y4 > 20 && y4 < 76) continue; a += '<circle cx="' + infF(x4) + '" cy="' + infF(y4) + '" r="' + infF(.2 + rn() * .35) + '" fill="' + (rn() > .5 ? "#f0d0ff" : "#b030ff") + '" fill-opacity="' + infF(.5 + rn() * .5) + '"/>'; }
      a += star(27, 36, { sz: 1.5, v: 14, h: 8, d: 3, halo: 3.2 }) + star(75, 37, { sz: 1.4, h: 12, v: 8, halo: 3, flare: 6 }) + star(50.5, 84.5, { sz: 1.5, v: 9, h: 12, halo: 3.2 }) + dia(35.8, 28, .8) + dot(68, 29, .8) + dia(18.5, 25.3, .7) + dot(82, 25.3, .7) + dot(40.6, 80.5, .7) + dia(59, 81, .7) + dia(50.4, 16.2, .9) + dot(22.5, 52.7, .7) + dia(78, 49, .7);
      function Z(pts) { return pts.map(function (q) { return infF(16.83 + .07058 * q[0]) + "," + infF(19.29 + .07058 * q[1]); }).join(" "); }
      function ZL(x0, y0, x1, y1, col, w, op) { return '<path d="M' + infF(16.83 + .07058 * x0) + " " + infF(19.29 + .07058 * y0) + "L" + infF(16.83 + .07058 * x1) + " " + infF(19.29 + .07058 * y1) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-opacity="' + (op || 1) + '" stroke-linecap="round" fill="none"/>'; }
      function PG(pts, fill, ex) { return '<polygon points="' + Z(pts) + '" fill="' + fill + '" stroke-linejoin="round" ' + (ex || "") + "/>"; }
      a += '<defs><linearGradient id="' + u + 'tB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b060f5"/><stop offset=".5" stop-color="#d9a4fb"/><stop offset="1" stop-color="#c888f8"/></linearGradient>'
        + '<linearGradient id="' + u + 'tD" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a06b8"/><stop offset=".4" stop-color="#3a03a2"/><stop offset="1" stop-color="#240270"/></linearGradient>'
        + '<linearGradient id="' + u + 'tC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e0180"/><stop offset=".55" stop-color="#5605ad"/><stop offset="1" stop-color="#7a14d0"/></linearGradient>'
        + '<linearGradient id="' + u + 'tE" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9b0fb"/><stop offset=".2" stop-color="#ffffff"/><stop offset=".5" stop-color="#eccffd"/><stop offset=".85" stop-color="#c47ffa"/><stop offset="1" stop-color="#b060f0"/></linearGradient>'
        + '<linearGradient id="' + u + 'tG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4e09a2"/><stop offset=".15" stop-color="#38037e"/><stop offset=".55" stop-color="#42028c"/><stop offset=".8" stop-color="#8a18d8"/><stop offset="1" stop-color="#df3ff8"/></linearGradient>'
        + '<radialGradient id="' + u + 'tS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="' + u + 'tM" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff80ff" stop-opacity=".85"/><stop offset="1" stop-color="#c040ff" stop-opacity="0"/></radialGradient><radialGradient id="' + u + 'tH" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b050ff" stop-opacity=".55"/><stop offset="1" stop-color="#6a1ed8" stop-opacity="0"/></radialGradient></defs>';
      a += '<ellipse cx="50" cy="48" rx="36" ry="30" fill="url(#' + u + 'tH)"/>';
      a += PG([[52, 682], [895, 682], [805, 787], [130, 787]], "url(#" + u + "tG)");
      a += PG([[52, 682], [180, 682], [130, 787]], "#2a0470", 'fill-opacity=".6"') + PG([[800, 682], [895, 682], [805, 787], [740, 787]], "#c040e8", 'fill-opacity=".45"');
      a += PG([[553, 30], [912, 665], [895, 682], [810, 682], [748, 582], [553, 245], [487, 132]], "url(#" + u + "tD)");
      a += PG([[553, 30], [700, 300], [640, 330], [553, 245]], "#b030f0", 'fill-opacity=".4"');
      a += PG([[487, 132], [553, 245], [355, 582], [236, 582]], "url(#" + u + "tC)");
      a += PG([[553, 245], [748, 582], [355, 582]], "#240a62", 'fill-opacity=".0"');
      a += PG([[640, 582], [748, 582], [810, 682], [680, 682]], "#4c06b1");
      a += PG([[236, 582], [640, 582], [680, 682], [180, 682]], "url(#" + u + "tE)");
      a += PG([[435, 30], [487, 132], [180, 682], [52, 682]], "url(#" + u + "tB)");
      a += PG([[435, 30], [553, 30], [487, 132]], "#f0c8fc");
      a += '<ellipse cx="' + infF(16.83 + .07058 * 300) + '" cy="' + infF(19.29 + .07058 * 370) + '" rx="9" ry="3.4" fill="url(#' + u + 'tS)" transform="rotate(-52 ' + infF(16.83 + .07058 * 300) + " " + infF(19.29 + .07058 * 370) + ')"/>' + ZL(150, 560, 330, 330, "#fff", ".3", .3) + ZL(120, 640, 250, 470, "#fff", ".25", .25);
      a += ZL(435, 30, 52, 682, "#d0a0ff", "2.4", .3) + ZL(553, 30, 912, 665, "#d0a0ff", "2.4", .3) + ZL(435, 30, 52, 682, "#fff", ".7", .95) + ZL(487, 132, 180, 682, "#fff", ".6", .9) + ZL(435, 30, 553, 30, "#fff", ".6", .95) + ZL(553, 30, 912, 665, "#f0c8ff", ".6", .95) + ZL(52, 682, 895, 682, "#fff", ".7", 1) + ZL(130, 787, 805, 787, "#f4a8ff", ".6", .95) + ZL(236, 582, 640, 582, "#fff", ".5", .9);
      a += ZL(553, 245, 355, 582, "#d050ff", "2.2", .25) + ZL(553, 245, 748, 582, "#d050ff", "2", .2) + ZL(553, 245, 355, 582, "#e070ff", ".55", .95) + ZL(553, 245, 748, 582, "#e070ff", ".5", .9) + ZL(487, 132, 553, 245, "#c090ff", ".4", .7) + ZL(748, 582, 640, 582, "#c090ff", ".3", .6);
      a += '<polygon points="' + Z([[553, 245], [748, 582], [630, 582], [490, 350]]) + '" fill="#1a0560" fill-opacity=".9"/><polygon points="' + Z([[490, 350], [355, 582], [630, 582]]) + '" fill="#0d0042"/>' + ZL(490, 350, 630, 582, "#c060ff", ".35", .8) + ZL(490, 350, 355, 582, "#d070ff", ".4", .9);
      a += '<ellipse cx="' + infF(16.83 + .07058 * 190) + '" cy="' + infF(19.29 + .07058 * 770) + '" rx="9" ry="2.6" fill="url(#' + u + 'tM)"/><ellipse cx="' + infF(16.83 + .07058 * 800) + '" cy="' + infF(19.29 + .07058 * 745) + '" rx="11" ry="3.4" fill="url(#' + u + 'tM)"/><ellipse cx="' + infF(16.83 + .07058 * 470) + '" cy="' + infF(19.29 + .07058 * 785) + '" rx="22" ry="1.6" fill="url(#' + u + 'tM)" fill-opacity=".8"/>' + dot(50.9, 55.2, .5);
    } else if (I === 4) { // Horizonte Absoluto
      a += neb(50, 62, 50, 30, 0, .85) + stars(26, 10, 10, 90, 55, function () { return true; });
      a += '<g class="inf-pulse"><path d="M50 14V52" stroke="#fff" stroke-width="1.4" stroke-opacity=".9" stroke-linecap="round"/><path d="M33 22L44 53M67 22L56 53" stroke="' + ib + '" stroke-width="1.2" stroke-opacity=".75" stroke-linecap="round"/><path d="M20 36L40 55M80 36L60 55" stroke="' + ib + '" stroke-width=".8" stroke-opacity=".45" stroke-linecap="round"/></g>';
      a += '<ellipse cx="50" cy="57" rx="44" ry="10" fill="url(#' + u + 'g)" fill-opacity=".85"/>' + glow(50, 57, 21) + '<ellipse cx="50" cy="58" rx="30" ry="2.4" fill="#fff" fill-opacity=".85"/>';
      a += '<path d="M2 64Q50 49 98 64V100H2Z" fill="#07021a"/><path d="M2 64Q50 49 98 64" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M2 64Q50 49 98 64" fill="none" stroke="' + ib + '" stroke-width="5" stroke-opacity=".4" stroke-linecap="round"/>';
      a += '<path d="M2 70Q50 56 98 70" fill="none" stroke="' + ia + '" stroke-width="1" stroke-opacity=".7"/>';
      a += '<path d="M4 66Q16 58 28 63Q36 58 46 62Q40 66 26 68Q14 70 4 66Z" fill="#2a1060" fill-opacity=".9"/><path d="M96 66Q84 58 72 63Q64 58 54 62Q60 66 74 68Q86 70 96 66Z" fill="#2a1060" fill-opacity=".9"/>';
      a += '<ellipse cx="22" cy="82" rx="26" ry="6" fill="#2c1068" fill-opacity=".7"/><ellipse cx="76" cy="86" rx="28" ry="6.5" fill="#34147c" fill-opacity=".7"/><ellipse cx="50" cy="94" rx="40" ry="6" fill="#220c52"/><path d="M10 78Q30 72 50 78T90 76" fill="none" stroke="' + ia + '" stroke-width=".8" stroke-opacity=".6"/>' + infSp(50, 57, 7, .95) + infSp(82, 28, 2.2, .7);
    } else if (I === 5) { // Génesis Eterna
      a += neb(50, 50, 48, 48, 0, .95);
      var arms = 6, pts, i2, r0;
      for (var ar2 = 0; ar2 < arms; ar2++) {
        pts = []; var ph = ar2 * 360 / arms;
        for (i2 = 0; i2 <= 26; i2++) { var tt = i2 / 26, q = infP(50, 50, 3 + tt * 38, ph + tt * 150 + tt * tt * 40); pts.push(infF(q[0]) + " " + infF(q[1])); }
        var dd = "M" + pts.join("L");
        a += '<path d="' + dd + '" fill="none" stroke="' + ia + '" stroke-width="5.2" stroke-opacity=".38" stroke-linecap="round"/><path d="' + dd + '" fill="none" stroke="' + ib + '" stroke-width="2.4" stroke-opacity=".7" stroke-linecap="round"/><path d="' + dd + '" fill="none" stroke="#fff" stroke-width=".8" stroke-opacity=".85" stroke-linecap="round"/>';
        if (!lite) for (i2 = 0; i2 < 9; i2++) { var t3 = (i2 + 1) / 10, q3 = infP(50, 50, 6 + t3 * 36 + (rn() - .5) * 7, ph + t3 * 150 + t3 * t3 * 40 + (rn() - .5) * 26); a += '<circle cx="' + infF(q3[0]) + '" cy="' + infF(q3[1]) + '" r="' + infF(.4 + rn() * .8) + '" fill="#fff" fill-opacity="' + infF(.5 + rn() * .5) + '"/>'; }
      }
      a += '<g class="inf-pulse">' + glow(50, 50, 20) + '<circle cx="50" cy="50" r="5.5" fill="#fff"/></g>' + infSp(50, 50, 13, .95) + stars(14, 10, 10, 90, 90, function (x, y) { return Math.hypot(x - 50, y - 50) > 34; }) + infSp(80, 22, 2.4, .8) + infSp(20, 80, 2.4, .8);
      top = gem(50, 2.4, 3.6);
    } else if (I === 6) { // Omega Infinito
      a += neb(50, 50, 48, 48, 0, .9) + stars(22, 8, 8, 92, 92, function (x, y) { return Math.hypot(x - 50, y - 48) > 30; });
      a += glow(50, 48, 30, "n") + '<circle cx="50" cy="47" r="33" fill="none" stroke="' + ia + '" stroke-width="3" stroke-opacity=".35"/><circle cx="50" cy="47" r="33" fill="none" stroke="url(#' + u + 'm)" stroke-width="1.2"/><circle cx="50" cy="47" r="28.5" fill="none" stroke="' + ib + '" stroke-width=".6" stroke-opacity=".7" stroke-dasharray="2 3"/>';
      a += '<path d="M50 6V88" stroke="' + ib + '" stroke-width=".8" stroke-opacity=".6"/>';
      a += '<g transform="translate(0 -3) translate(50 50) scale(1.08) translate(-50 -50)"><path d="' + INF_LEM + '" fill="none" stroke="' + ia + '" stroke-width="8.5" stroke-opacity=".4" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="#12062a" stroke-width="6" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="url(#' + u + 'm)" stroke-width="4.2" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="#fff" stroke-width="1" stroke-opacity=".85" stroke-linejoin="round" transform="translate(0 -.8)"/></g>';
      [[50, 76, 24, 5.6], [50, 80, 30, 7.4], [50, 84.5, 36, 9]].forEach(function (q, ix) { a += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="none" stroke="' + (ix === 0 ? "#fff" : ib) + '" stroke-width="' + (ix === 0 ? 1.4 : .9) + '" stroke-opacity="' + (ix === 0 ? .95 : .6) + '"/>'; });
      a += glow(50, 78, 11) + '<circle cx="50" cy="78" r="2.4" fill="#fff"/>' + infSp(50, 78, 6, .95) + infSp(50, 12, 4, .9) + infSp(22, 26, 2.2, .8) + infSp(80, 66, 2.2, .8);
      top = gem(50, 2.6, 3.6) + gem(3.4, 50, 3.2) + gem(96.6, 50, 3.2);
    } else { // El Inconmensurable
      [-32, 32].forEach(function (rt, ix) { a += '<g class="inf-orbit"><ellipse cx="50" cy="50" rx="35" ry="15" fill="none" stroke="' + ia + '" stroke-width="4.4" stroke-opacity=".32" transform="rotate(' + rt + ' 50 50)"/><ellipse cx="50" cy="50" rx="35" ry="15" fill="none" stroke="url(#' + u + 'm)" stroke-width="1.6" transform="rotate(' + rt + ' 50 50)"/></g>'; });
      a += '<ellipse cx="50" cy="50" rx="35" ry="15" fill="none" stroke="' + ib + '" stroke-width="1" stroke-opacity=".8"/>';
      a += '<g transform="translate(50 50) scale(1.04) translate(-50 -50)"><path d="' + INF_LEM + '" fill="none" stroke="' + ia + '" stroke-width="9.6" stroke-opacity=".45" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="#0a0318" stroke-width="7.2" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="url(#' + u + 'm)" stroke-width="5.2" stroke-linejoin="round"/><path d="' + INF_LEM + '" fill="none" stroke="#fff" stroke-width="1.2" stroke-opacity=".9" stroke-linejoin="round" transform="translate(0 -1)"/></g>';
      a += glow(50, 50, 8, "g");
      top = gem(50, 1.6, 4) + gem(50, 98.4, 3.2) + gem(1.6, 50, 3.2) + gem(98.4, 50, 3.2);
    }
    return { defs: d, art: a, top: top };
  }
  /* Símbolo del infinito de la tarjeta: misma trayectoria Bézier que el pin El Inconmensurable (viewBox 200x80) */
  function infSymbol() {
    var d = "", k, t, q, A = 92;
    for (k = 0; k < 144; k++) { t = k * Math.PI / 72; q = 1 + Math.sin(t) * Math.sin(t); d += (k ? "L" : "M") + infF(A * Math.cos(t) / q) + " " + infF(A * Math.sin(t) * Math.cos(t) / q); }
    d += "Z";
    var seg = "", u; for (k = 25; k <= 47; k++) { t = k * Math.PI / 72; q = 1 + Math.sin(t) * Math.sin(t); seg += (k > 25 ? "L" : "M") + infF(A * Math.cos(t) / q) + " " + infF(A * Math.sin(t) * Math.cos(t) / q); }
    var Q = function (w, st, ex) { return '<path d="' + seg + '" fill="none" stroke="' + st + '" stroke-width="' + w + '" stroke-linecap="butt" stroke-linejoin="round"' + (ex || "") + '/>'; };
    var lay = function (F, o) { return F(12.4, "#3d0c9e") + F(10, "url(#infb)") + F(10, "url(#infx)") + '<g transform="translate(0 -2.4)">' + F(1.9, "url(#infr)") + "</g>"; };
    /* longitud de arco acumulada: el cometa de la hebra de arriba se repite sobre el cruce */
    var cum = [0], px = [], py = [], tot;
    for (k = 0; k < 144; k++) { t = k * Math.PI / 72; q = 1 + Math.sin(t) * Math.sin(t); px[k] = A * Math.cos(t) / q; py[k] = A * Math.sin(t) * Math.cos(t) / q; if (k) cum[k] = cum[k - 1] + Math.sqrt(Math.pow(px[k] - px[k - 1], 2) + Math.pow(py[k] - py[k - 1], 2)); }
    tot = cum[143] + Math.sqrt(Math.pow(px[0] - px[143], 2) + Math.pow(py[0] - py[143], 2));
    var K1 = 14, K2 = 58, s1 = cum[K1] / tot * 100, s2 = cum[K2] / tot * 100, dO = "";
    for (k = K1; k <= K2; k++) dO += (k > K1 ? "L" : "M") + infF(px[k]) + " " + infF(py[k]);
    var comet = function (dl, over) {
      var o = "", L = 9;
      [[L, 12.5, "#a35bff", .5], [L, 5.6, "#fff", 1]].forEach(function (c) { o += '<path class="inf-en" pathLength="' + (over ? infF(s2 - s1) : 100) + '" d="' + (over ? dO : d) + '" fill="none" stroke="' + c[2] + '" stroke-opacity="' + c[3] + '" stroke-width="' + c[1] + '" stroke-linecap="round" stroke-dasharray="' + c[0] + ' ' + (100 - c[0]) + '" style="animation-delay:' + infF(dl - (100 - L - (over ? s1 : 0)) * .045) + 's"/>'; });
      return o;
    };
    var sp = [[-70, -30, 5, 0], [74, 30, 4.5, 2.2], [58, -34, 3.2, 3.4], [-52, 34, 3.4, 4.3]].map(function (z) { return '<g class="inf-tw" style="animation-delay:' + z[3] + 's">' + infSp(z[0], z[1], z[2], 1) + '</g>'; }).join("");
    var P = function (w, st, extra) { return '<path d="' + d + '" fill="none" stroke="' + st + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"' + (extra || "") + '/>'; };
    return '<svg class="inf-sym" viewBox="-104 -44 208 88" aria-hidden="true"><defs>'
      + '<linearGradient id="infb" gradientUnits="userSpaceOnUse" x1="0" y1="-34" x2="0" y2="34"><stop offset="0" stop-color="#fbf5ff"/><stop offset=".3" stop-color="#e3c6ff"/><stop offset=".62" stop-color="#a95cff"/><stop offset="1" stop-color="#6a1ee8"/></linearGradient>'
      + '<linearGradient id="infx" gradientUnits="userSpaceOnUse" x1="-92" y1="0" x2="92" y2="0"><stop offset="0" stop-color="#ff5ce1" stop-opacity=".5"/><stop offset=".3" stop-color="#7a3cff" stop-opacity="0"/><stop offset=".5" stop-color="#4f7bff" stop-opacity=".25"/><stop offset=".7" stop-color="#7a3cff" stop-opacity="0"/><stop offset="1" stop-color="#ff5ce1" stop-opacity=".5"/></linearGradient>'
      + '<linearGradient id="infr" gradientUnits="userSpaceOnUse" x1="-92" y1="0" x2="92" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".25" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".5"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>'
      + '<radialGradient id="infw" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#e9d0ff" stop-opacity=".7"/><stop offset="1" stop-color="#b45cff" stop-opacity="0"/></radialGradient></defs>'
      + P(18, "#8b20ff", ' stroke-opacity=".3"') + lay(P)
      + comet(0) + comet(-2.25) + lay(Q, 1) + comet(0, 1) + comet(-2.25, 1)
      + sp + '</svg>';
  }
  function infEventCard() {
    var c = document.createElement("div"); c.className = "inf-card";
    var pts = ""; for (var i = 0; i < 18; i++) { pts += '<i style="left:' + ((i * 37 + 11) % 96 + 2) + '%;top:' + ((i * 53 + 7) % 92 + 4) + '%;animation-delay:' + ((i * .7) % 6).toFixed(1) + 's;--s:' + (i % 3 ? 2 : 3) + 'px"></i>'; }
    var st = ""; for (var j = 0; j < 54; j++) { st += '<i style="left:' + ((j * 61 + 17) % 100) + '%;top:' + ((j * 37 + 9) % 100) + '%;width:' + (j % 7 === 0 ? 2.2 : (j % 3 === 0 ? 1.6 : 1.1)) + 'px;height:' + (j % 7 === 0 ? 2.2 : (j % 3 === 0 ? 1.6 : 1.1)) + 'px;opacity:' + (j % 4 === 0 ? .85 : .4) + (j % 5 === 0 ? ";background:#d9b8ff" : "") + '"></i>'; }
    c.innerHTML = '<div class="inf-bg"></div><div class="inf-stars">' + st + '</div><div class="inf-pts">' + pts + '</div>'
      + '<div class="inf-row">' + infSymbol()
      + '<div class="inf-col"><div class="inf-t"><span>INFINITUM</span></div>'
      + '<div class="inf-s">Más allá de la eternidad.</div>'
      + '<div class="inf-dv"><span></span><svg viewBox="-8 -8 16 16" aria-hidden="true">' + infSp(0, 0, 7, 1) + '</svg><span></span></div>'
      + '<div class="inf-w"><i></i>PRÓXIMAMENTE</div></div></div>';
    return c;
  }
