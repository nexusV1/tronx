  /* ---------- Evento Navidad Helada: Tren Expreso Polar ----------
     Del 18 de diciembre al 4 de enero. El tren necesita 8 de carbón para salir y cada estación tarda en llegar
     (la primera 1 hora, las demás cada vez más). Mientras viaja se le puede echar carbón extra: cada uno suma 25 % de
     velocidad (hasta 8). El viaje sigue aunque la app esté cerrada, porque se calcula con la hora. Al llegar se
     reclama el premio de la estación; la última (Árbol de Navidad) da siempre el mejor marco. */
  var NV_TEST = false; /* poné true para ver el evento antes del 18 de diciembre */
  var NV_START = new Date(2026, 11, 18, 0, 0, 0, 0).getTime(), NV_END = new Date(2027, 0, 4, 23, 59, 59, 999).getTime();
  var NV_COST = 8, NV_XMAX = 8, NV_XSTEP = 0.25, NV_COALMAX = 300;
  /* horas de viaje a cada estación a velocidad normal */
  var NV_ST = [{ n: "Bosque Nevado", h: 1 }, { n: "Lago Congelado", h: 6 }, { n: "Pueblo Escarcha", h: 12 }, { n: "Puente de Hielo", h: 24 }, { n: "Montaña Plateada", h: 36 }, { n: "Aurora Boreal", h: 48 }, { n: "Taller Polar", h: 72 }, { n: "Árbol de Navidad", h: 96 }];
  var NV_STN = ["Polo Norte"].concat(NV_ST.map(function (q) { return q.n; }));
  var NV_ITEMS = [{ k: "pin", id: "nv_copo", w: 40 }, { k: "pin", id: "nv_reno", w: 28 }, { k: "pin", id: "nv_farol", w: 17 }, { k: "pin", id: "nv_estrella", w: 7 }, { k: "frame", id: "nv_esc", w: 20 }];
  var NV_RW = { d: [1, 1, 2], w: [3, 3, 5] };
  var NV_LG = [{ k: "c", n: 2 }, { k: "x", n: 20 }, { k: "s", n: 80 }, { k: "c", n: 3 }, { k: "x", n: 40 }, { k: "s", n: 150 }, { k: "c", n: 5 }];
  var NV_SHOP = [{ c: 60, coal: 2, l: "2 carbón" }, { c: 130, coal: 5, l: "5 carbón" }, { c: 80, st: 150, l: "⭐ 150" }, { c: 80, xp: 80, l: "80 XP" }];
  var nvTab = "tren";
  MX_PINS.push({ id: "nv_copo", n: "Copo", r: "Común", w: 0, ev: "nav" }, { id: "nv_reno", n: "Reno", r: "Raro", w: 0, ev: "nav" }, { id: "nv_farol", n: "Farol", r: "Épico", w: 0, ev: "nav" }, { id: "nv_estrella", n: "Estrella Polar", r: "Legendario", w: 0, ev: "nav" });

  function nvPhase() { var t = Date.now(); return NV_TEST ? "on" : t < NV_START ? "pre" : t > NV_END ? "end" : "on"; }
  function nvS(m) {
    var o = m.nv;
    if (!o || typeof o !== "object" || Array.isArray(o)) o = m.nv = { coal: NV_COST, copos: 0, st: 0, run: null };
    o.coal = Math.min(NV_COALMAX, Math.max(0, Math.floor(+o.coal || 0))); o.copos = Math.max(0, Math.floor(+o.copos || 0)); o.st = Math.min(8, Math.max(0, Math.floor(+o.st || 0)));
    var r = o.run;
    if (r && typeof r === "object" && o.st < 8 && r.i === o.st + 1) { r.p = Math.min(1, Math.max(0, +r.p || 0)); r.ts = +r.ts || Date.now(); r.x = Math.min(NV_XMAX, Math.max(0, Math.floor(+r.x || 0))); } else o.run = null;
    if (!o.lg || typeof o.lg !== "object" || Array.isArray(o.lg)) o.lg = { d: "", i: 0, n: 0 };
    o.lg.i = Math.max(0, Math.min(6, Math.floor(+o.lg.i || 0))); o.lg.n = Math.max(0, Math.floor(+o.lg.n || 0));
    return o;
  }
  function nvSpeed(r) { return 1 + NV_XSTEP * r.x; }
  function nvNow() { return NV_TEST ? Date.now() : Math.min(Date.now(), NV_END); }
  function nvProg(r) { return Math.min(1, r.p + Math.max(0, nvNow() - r.ts) / (NV_ST[r.i - 1].h * 3600000) * nvSpeed(r)); }
  function nvRemMs(r) { return (1 - nvProg(r)) * NV_ST[r.i - 1].h * 3600000 / nvSpeed(r); }
  function nvDur(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(t / 86400), h = Math.floor(t % 86400 / 3600), mi = Math.floor(t % 3600 / 60), s = t % 60;
    return d ? d + " d " + h + " h " + two(mi) + " min" : h ? h + " h " + two(mi) + " min " + two(s) + " s" : mi + " min " + two(s) + " s";
  }
  function nvHours(h) { return h < 24 ? h + (h === 1 ? " hora" : " horas") : (h / 24) + (h === 24 ? " día" : " días"); }
  function nvCoalIco(px) { return '<svg class="nv-ico" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15l3-7 6-2 6 4 1 7-5 3H8z" fill="#2a2f3d" stroke="#7b86a3" stroke-width="1.3"/><path d="M9 10l3 3-4 3M14 9l2 5" stroke="#ff9a4a" stroke-width="1.2" fill="none"/></svg>'; }
  function nvFlakeIco(px) { return '<svg class="nv-ico" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" aria-hidden="true"><g stroke="#cfefff" stroke-width="2" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.6 3.8L12 6l2.4-2.2M9.6 20.2L12 18l2.4 2.2"/></g></svg>'; }

  /* ----- pines del evento (medallones de 48 × 48 como los demás pines) ----- */
  function nvStarPts(cx, cy, R, r) { var o = ""; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; o += (i ? " " : "") + (cx + Math.cos(a) * q).toFixed(2) + "," + (cy + Math.sin(a) * q).toFixed(2); } return o; }
  function nvPinSvg(id, px) {
    var u = "nv" + (++pinN), P = {
      nv_copo: [["#f4fbff", "#a8dcff", "#4d86c4"], ["#1d4688", "#081a3d"], '<g stroke="#fff" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M24 11v26M12.7 17.5l22.6 13M12.7 30.5l22.6-13"/><path d="M20.5 13.5L24 16.5l3.5-3M20.5 34.5L24 31.5l3.5 3M14.5 21l4.6 1.3-1.2 4.7M33.5 27l-4.6-1.3 1.2-4.7M14.5 27l4.6-1.3-1.2-4.7M33.5 21l-4.6 1.3 1.2 4.7"/></g><circle cx="24" cy="24" r="2.4" fill="#bfe6ff"/>'],
      nv_reno: [["#e6f2ff", "#7fc2ff", "#3a78c0"], ["#1d4a8a", "#0a2048"], '<g stroke="#e6c79a" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M17 17l-4-8M17 17l-6-2M31 17l4-8M31 17l6-2M15.5 12.5l-3.2-.3M32.5 12.5l3.2-.3"/></g><ellipse cx="24" cy="26.5" rx="9.5" ry="10.5" fill="#b9854f"/><ellipse cx="24" cy="32" rx="5.2" ry="4.2" fill="#e8cfa8"/><circle cx="24" cy="32.4" r="2.7" fill="#ff5468"/><circle cx="19.6" cy="24" r="1.6" fill="#1a1020"/><circle cx="28.4" cy="24" r="1.6" fill="#1a1020"/>'],
      nv_farol: [["#f0e0ff", "#b48cff", "#6a40c0"], ["#33227a", "#0e0830"], '<path d="M19 12h10l-1.6-3h-6.8z" fill="#9aa7c8"/><path d="M21 9c0-3 6-3 6 0" stroke="#9aa7c8" stroke-width="1.6" fill="none"/><rect x="17" y="12" width="14" height="22" rx="3.5" fill="#1d2a5a" stroke="#c9e6ff" stroke-width="1.6"/><ellipse cx="24" cy="23" rx="4.6" ry="6.6" fill="#ffd56a"/><ellipse cx="24" cy="23" rx="2.2" ry="3.6" fill="#fff4c0"/><rect x="19" y="34" width="10" height="3.6" rx="1" fill="#9aa7c8"/>'],
      nv_estrella: [["#fff6c8", "#ffd25a", "#b87a1e"], ["#24408a", "#070f30"], '<polygon points="' + nvStarPts(24, 25, 15, 6.4) + '" fill="#fff6d0" stroke="#ffd25a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="24" cy="25" r="3" fill="#ffd25a"/><path d="M11 12l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1zM37 33l.8 1.8 1.8.8-1.8.8-.8 1.8-.8-1.8-1.8-.8 1.8-.8z" fill="#bfe6ff"/>']
    }[id];
    if (!P) return "";
    return '<svg class="pin" width="' + px + '" height="' + px + '" viewBox="-2 -2 52 52" aria-hidden="true"><defs><linearGradient id="' + u + 'r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + P[0][0] + '"/><stop offset=".5" stop-color="' + P[0][1] + '"/><stop offset="1" stop-color="' + P[0][2] + '"/></linearGradient><radialGradient id="' + u + 'b" cx=".5" cy=".3" r=".85"><stop offset="0" stop-color="' + P[1][0] + '"/><stop offset="1" stop-color="' + P[1][1] + '"/></radialGradient></defs><circle cx="24" cy="24" r="23" fill="url(#' + u + 'r)"/><circle cx="24" cy="24" r="19.6" fill="url(#' + u + 'b)"/><circle cx="24" cy="24" r="19.6" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>' + P[2] + '</svg>';
  }

  /* ----- marcos del evento ----- */
  FR_LIST.push({ id: "nv_esc", n: "Regalos de Navidad", r: "Evento", p: 0, c: "#7fc8ff", evt: "nav", zt: 1, f: function () {
    var k, a, p, q, s, defs = '<defs>'
      + '<linearGradient id="ef" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#bfe3ff"/><stop offset=".7" stop-color="#5fa8f0"/><stop offset="1" stop-color="#cfe4ff"/></linearGradient>'
      + '<linearGradient id="ic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2fbff"/><stop offset="1" stop-color="#7fc2f5" stop-opacity=".85"/></linearGradient>'
      + '<linearGradient id="sn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d4e9fb"/></linearGradient>'
      + '<linearGradient id="gr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6c7c"/><stop offset=".55" stop-color="#e0243d"/><stop offset="1" stop-color="#a5122b"/></linearGradient>'
      + '<linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58e6a2"/><stop offset=".55" stop-color="#1f9d5a"/><stop offset="1" stop-color="#0f6a3a"/></linearGradient></defs>';
    /* anillo de hielo */
    var arc = function (r, a0, a1) { var A = frPt(r, a0), B = frPt(r, a1); return "M" + A[0].toFixed(1) + " " + A[1].toFixed(1) + " A" + r + " " + r + " 0 " + (Math.abs(a1 - a0) > 180 ? 1 : 0) + " 1 " + B[0].toFixed(1) + " " + B[1].toFixed(1); };
    var ring = '<circle cx="80" cy="80" r="54" stroke="#7fc8ff" stroke-opacity=".45" stroke-width="12" filter="url(#bl)"/>'
      + '<circle cx="80" cy="80" r="54" stroke="url(#ef)" stroke-width="6.4"/>'
      + '<circle cx="80" cy="80" r="50.9" stroke="#2f6bb8" stroke-opacity=".55" stroke-width="1"/><circle cx="80" cy="80" r="57.2" stroke="#e9f6ff" stroke-opacity=".8" stroke-width=".8"/>'
      + '<path d="' + arc(55.2, 196, 262) + '" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".95"/><path d="' + arc(55.2, 300, 318) + '" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".8"/>';
    /* carámbanos */
    var ics = "", ia = [-154, -137, -120, -105, -90, -75, -60, -44], il = [6, 10, 5, 13, 7, 11, 6, 9];
    for (k = 0; k < ia.length; k++) {
      p = frPt(51.4, ia[k]); q = frPt(51.4 - il[k], ia[k] + (k % 2 ? 0.5 : -0.5));
      var t1 = frPt(51.6, ia[k] - 1.7), t2 = frPt(51.6, ia[k] + 1.7);
      ics += '<path d="M' + t1[0].toFixed(1) + " " + t1[1].toFixed(1) + " L" + q[0].toFixed(1) + " " + q[1].toFixed(1) + " L" + t2[0].toFixed(1) + " " + t2[1].toFixed(1) + 'Z" fill="url(#ic)" stroke="#e9f6ff" stroke-width=".4" stroke-linejoin="round"/><path d="M' + p[0].toFixed(1) + " " + p[1].toFixed(1) + " L" + ((p[0] + q[0]) / 2).toFixed(1) + " " + ((p[1] + q[1]) / 2).toFixed(1) + '" stroke="#fff" stroke-width=".6" stroke-linecap="round" stroke-opacity=".9"/>';
    }
    /* nieve acumulada arriba */
    var top = [], bot = [];
    for (k = 0; k <= 40; k++) { a = -162 + k * 3.1; top.push(frPt(56.6 + (2.9 + 1.2 * Math.sin(k * 0.8) + 0.9 * Math.sin(k * 0.33 + 1)) * Math.pow(Math.sin(k / 40 * Math.PI), 0.55), a)); }
    for (k = 40; k >= 0; k--) { a = -162 + k * 3.1; bot.push(frPt(53.6 - 1.8 * Math.pow(Math.sin(k / 40 * Math.PI), 0.7) + 0.5 * Math.sin(k * 0.9), a)); }
    var snow = '<path d="M' + top.map(function (z) { return z[0].toFixed(1) + " " + z[1].toFixed(1); }).join(" L") + " L" + bot.map(function (z) { return z[0].toFixed(1) + " " + z[1].toFixed(1); }).join(" L") + 'Z" fill="url(#sn)" stroke="#c9e3fa" stroke-width=".6" stroke-linejoin="round"/>';
    /* luces frías */
    var lt = "", la = [18, 32, 46, 60, 120, 134, 148, 162], lc = ["#dff3ff", "#7fc8ff", "#ffffff", "#a9d8ff"];
    lt += '<path d="' + arc(56, 14, 62) + '" stroke="#16315f" stroke-width=".8" fill="none"/><path d="' + arc(56, 118, 166) + '" stroke="#16315f" stroke-width=".8" fill="none"/>';
    for (k = 0; k < la.length; k++) { p = frPt(56, la[k]); lt += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.6" fill="' + lc[k % 4] + '" fill-opacity=".35"><animate attributeName="fill-opacity" values=".12;.55;.12" dur="1.9s" begin="-' + (k * 0.37).toFixed(2) + 's" repeatCount="indefinite"/></circle><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="1.7" fill="' + lc[k % 4] + '" stroke="#16315f" stroke-width=".4"><animate attributeName="opacity" values=".55;1;.55" dur="1.9s" begin="-' + (k * 0.37).toFixed(2) + 's" repeatCount="indefinite"/></circle>'; }
    /* copos cayendo (cristales y puntos) */
    var flakes = "", fa = [-168, -150, -128, -108, -88, -68, -46, -26, -6, 14, 166, 184], fs = ["c", "d", "d", "c", "d", "d", "c", "d", "d", "c", "d", "d"];
    for (k = 0; k < fa.length; k++) {
      p = frPt(63 + (k % 3) * 5, fa[k]); var dur = (3.6 + (k % 4) * 0.7).toFixed(1), bg = "-" + ((k * 0.83) % 4).toFixed(2) + "s", R = 2.6 + (k % 3) * 0.5, body;
      if (fs[k] === "c") body = '<g transform="translate(' + p[0].toFixed(1) + " " + p[1].toFixed(1) + ')" stroke="#fff" stroke-width=".9" stroke-linecap="round"><path d="M' + (-R) + " 0 L" + R + " 0 M" + (-R / 2) + " " + (-R * 0.87).toFixed(2) + " L" + (R / 2) + " " + (R * 0.87).toFixed(2) + " M" + (-R / 2) + " " + (R * 0.87).toFixed(2) + " L" + (R / 2) + " " + (-R * 0.87).toFixed(2) + '"/></g>';
      else body = '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (1.1 + (k % 3) * 0.45).toFixed(1) + '" fill="#fff"/>';
      flakes += '<g>' + body + '<animateTransform attributeName="transform" type="translate" values="0 -4;' + (k % 2 ? "-3" : "3") + ' 16" dur="' + dur + 's" begin="' + bg + '" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.2;.7;1" dur="' + dur + 's" begin="' + bg + '" repeatCount="indefinite"/></g>';
    }
    /* regalos con volumen */
    function bow(x, y, w, c1, c2) {
      var r = w * 0.5, g = '<g>';
      g += '<path d="M' + x + " " + y + " L" + (x - r * 0.7) + " " + (y + r * 1.5) + " L" + (x - r * 0.1) + " " + (y + r * 1.1) + 'Z" fill="' + c2 + '"/><path d="M' + x + " " + y + " L" + (x + r * 0.7) + " " + (y + r * 1.5) + " L" + (x + r * 0.1) + " " + (y + r * 1.1) + 'Z" fill="' + c2 + '"/>';
      g += '<path d="M' + x + " " + y + " C" + (x - r * 1.9) + " " + (y - r * 1.5) + " " + (x - r * 1.9) + " " + (y + r * 0.2) + " " + x + " " + y + 'Z" fill="' + c1 + '" stroke="' + c2 + '" stroke-width=".5"/><path d="M' + x + " " + y + " C" + (x + r * 1.9) + " " + (y - r * 1.5) + " " + (x + r * 1.9) + " " + (y + r * 0.2) + " " + x + " " + y + 'Z" fill="' + c1 + '" stroke="' + c2 + '" stroke-width=".5"/>';
      return g + '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.42) + '" fill="' + c1 + '" stroke="' + c2 + '" stroke-width=".5"/><path d="M' + (x - r * 1.1) + " " + (y - r * 0.9) + " Q" + (x - r * 0.8) + " " + (y - r * 1.2) + " " + (x - r * 0.4) + " " + (y - r * 0.7) + '" stroke="#fff" stroke-opacity=".6" stroke-width=".6" fill="none"/></g>';
    }
    function gift(x, y, w, h, d, g1, dk, rb, rbd, bw, ns) {
      var dy = d * 0.7, s2 = "", cx2 = x + w / 2, rw = Math.max(2.6, w * 0.2);
      if (!ns) s2 += '<ellipse cx="' + (x + w / 2 + d / 2) + '" cy="' + (y + h + 0.4) + '" rx="' + (w / 2 + d) + '" ry="1.6" fill="#0a1226" fill-opacity=".35"/>';
      s2 += '<path d="M' + (x + w) + " " + y + " L" + (x + w + d) + " " + (y - dy) + " L" + (x + w + d) + " " + (y + h - dy) + " L" + (x + w) + " " + (y + h) + 'Z" fill="' + dk + '"/>';
      s2 += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#' + g1 + ')"/><rect x="' + x + '" y="' + y + '" width="' + (w * 0.2) + '" height="' + h + '" fill="#fff" fill-opacity=".18"/>';
      s2 += '<path d="M' + x + " " + y + " L" + (x + d) + " " + (y - dy) + " L" + (x + w + d) + " " + (y - dy) + " L" + (x + w) + " " + y + 'Z" fill="url(#' + g1 + ')"/><path d="M' + x + " " + y + " L" + (x + d) + " " + (y - dy) + " L" + (x + w + d) + " " + (y - dy) + " L" + (x + w) + " " + y + 'Z" fill="#fff" fill-opacity=".28"/>';
      s2 += '<rect x="' + (cx2 - rw / 2) + '" y="' + y + '" width="' + rw + '" height="' + h + '" fill="' + rb + '"/>';
      s2 += '<path d="M' + (cx2 - rw / 2) + " " + y + " L" + (cx2 - rw / 2 + d) + " " + (y - dy) + " L" + (cx2 + rw / 2 + d) + " " + (y - dy) + " L" + (cx2 + rw / 2) + " " + y + 'Z" fill="' + rb + '"/>';
      s2 += '<path d="M' + (x + w) + " " + (y + h * 0.42) + " L" + (x + w + d) + " " + (y + h * 0.42 - dy) + " L" + (x + w + d) + " " + (y + h * 0.58 - dy) + " L" + (x + w) + " " + (y + h * 0.58) + 'Z" fill="' + rbd + '"/>';
      s2 += '<rect x="' + x + '" y="' + (y + h * 0.42) + '" width="' + w + '" height="' + (h * 0.16) + '" fill="' + rb + '" fill-opacity=".0"/>';
      return s2 + bow(cx2 + d / 2, y - dy - 0.6, bw, rb, rbd);
    }
    function ps(k) { var z = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return z - Math.floor(z); }
    var lpn = 0;
    function lp(tag, grow, x0, wind) {
      var j = lpn++, w = ((x0 - 44) / 72) * 1.25 + ps(j) * 0.35, tx = 40 + ps(j + 7) * 50, ty = -(8 + ps(j + 3) * 28), rr = (ps(j + 5) - 0.5) * 220;
      return tag.replace("<", '<').replace(/^<(\w+)/, '<$1 class="nv-lp" style="--d:' + grow.toFixed(2) + "s;--w:" + w.toFixed(2) + "s;--tx:" + tx.toFixed(0) + "px;--ty:" + ty.toFixed(0) + "px;--r:" + rr.toFixed(0) + 'deg"');
    }
    function cap(x, y, w, h, d, bw, t0) {
      var dy = d * 0.7, cx2 = x + w / 2 + d / 2, r = bw * 0.5, s3 = "", k, n = Math.max(5, Math.round(w / 2.6)), ex, ey, rx, ry;
      s3 += lp('<path d="M' + (x - 0.8) + " " + (y + 0.7) + " L" + (x + d - 0.4) + " " + (y - dy - 0.8) + " L" + (x + w + d + 0.8) + " " + (y - dy - 0.8) + " L" + (x + w + 0.8) + " " + (y + 0.7) + 'Z" fill="url(#sn)" stroke="#d3e8fb" stroke-width=".5" stroke-linejoin="round"/>', t0, x);
      for (k = 0; k < n; k++) {
        ex = x + d * 0.4 + (w + d * 0.5) * (k + 0.5 + (ps(k + x) - 0.5) * 0.5) / n; ey = y - dy * (0.25 + 0.7 * ps(k * 3 + x)) + 0.4;
        rx = w * 0.12 + 0.9 + ps(k + 9 + x) * 1.2; ry = 1.5 + ps(k + 2 + x) * 1.6;
        s3 += lp('<ellipse cx="' + ex.toFixed(1) + '" cy="' + ey.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="url(#sn)"/>', t0 + 0.7 + k * 0.95 + ps(k) * 0.6, ex);
      }
      for (k = 0; k < 3; k++) s3 += lp('<ellipse cx="' + (x + w * (0.2 + k * 0.32)).toFixed(1) + '" cy="' + (y + 1 + (k % 2) * 0.6).toFixed(1) + '" rx="' + (w * 0.13 + 0.8) + '" ry="' + (1.5 + k % 2 * 0.5) + '" fill="#fff"/>', t0 + 1.2 + k * 1.3, x + w * (0.2 + k * 0.32));
      s3 += lp('<ellipse cx="' + cx2.toFixed(1) + '" cy="' + (y - dy - 1.5).toFixed(1) + '" rx="' + (r * 1.5).toFixed(1) + '" ry="' + (r * 0.95).toFixed(1) + '" fill="url(#sn)" stroke="#d3e8fb" stroke-width=".4"/>', t0 + 6 + ps(x) * 1.5, cx2);
      return s3;
    }
    var snowcaps = cap(47, 143.2, 11, 9, 4, 7.4, 2.2) + cap(101, 140.4, 12, 11.6, 4.4, 8.2, 0.8) + cap(63, 135, 19, 16.6, 6.2, 11.4, 0) + cap(68.4, 125.4, 9.6, 8, 3.4, 6.6, 3.4);
    var gust = '<g class="nv-gust">', k2;
    for (k2 = 0; k2 < 22; k2++) gust += '<circle cx="' + (52 + ps(k2 + 1) * 62).toFixed(1) + '" cy="' + (121 + ps(k2 + 4) * 17).toFixed(1) + '" r="' + (0.7 + ps(k2 + 8) * 1.1).toFixed(1) + '" fill="#fff" style="--dx:' + (50 + ps(k2 + 2) * 60).toFixed(0) + "px;--dy:" + (-(4 + ps(k2 + 6) * 30)).toFixed(0) + "px;--g:" + (0.15 + ps(k2 + 3) * 1.8).toFixed(2) + 's"/>';
    gust += "</g>";
    var sw = '<g class="nv-swg"><path class="nv-sw" d="M38 124 Q58 117 78 123 T124 119" style="--g:.1s"/><path class="nv-sw" d="M40 132 Q64 126 84 131 T126 128" style="--g:.45s"/><path class="nv-sw" d="M42 118 Q66 112 90 117 T128 112" style="--g:.8s"/><path class="nv-sw" d="M44 137 Q70 132 92 136 T126 134" style="--g:.3s"/></g>';
    var fall = '<g class="nv-fall">', gl = '<g class="nv-glg">';
    for (k2 = 0; k2 < 16; k2++) fall += '<circle cx="' + (50 + ps(k2 + 11) * 64).toFixed(1) + '" cy="' + (109 + ps(k2 + 13) * 8).toFixed(1) + '" r="' + (0.8 + ps(k2 + 15) * 0.9).toFixed(1) + '" fill="#fff" style="--g:' + (ps(k2 + 17) * 6).toFixed(2) + "s;--t:" + (2.8 + ps(k2 + 19) * 1.4).toFixed(2) + "s;--fx:" + ((ps(k2 + 21) - 0.5) * 10).toFixed(1) + 'px"/>';
    [[56, 140], [70, 124], [85, 128], [106, 135], [64, 131]].forEach(function (q, i) { gl += '<path class="nv-gl" d="M' + q[0] + " " + (q[1] - 2.6) + " L" + (q[0] + 0.6) + " " + (q[1] - 0.6) + " L" + (q[0] + 2.6) + " " + q[1] + " L" + (q[0] + 0.6) + " " + (q[1] + 0.6) + " L" + q[0] + " " + (q[1] + 2.6) + " L" + (q[0] - 0.6) + " " + (q[1] + 0.6) + " L" + (q[0] - 2.6) + " " + q[1] + " L" + (q[0] - 0.6) + " " + (q[1] - 0.6) + 'Z" fill="#fff" style="--g:' + (11.5 + i * 1.3).toFixed(1) + 's"/>'; });
    fall += "</g>"; gl += "</g>";
    var holly = '<g><path d="M96 150.4 C99 146.6 103 147 104.6 149.6 C101.4 151.6 98 152 96 150.4Z" fill="#1f9d5a" stroke="#0c5a31" stroke-width=".5"/><path d="M96 150.4 C94 146.6 90 147 88.6 149.6 C91.8 151.6 95 152 96 150.4Z" fill="#2fbf71" stroke="#0c5a31" stroke-width=".5"/><circle cx="96" cy="150.2" r="1.5" fill="#e0243d"/><circle cx="94.2" cy="151.6" r="1.2" fill="#e0243d"/><circle cx="97.8" cy="151.6" r="1.2" fill="#c01530"/><circle cx="95.6" cy="149.6" r=".5" fill="#fff" fill-opacity=".8"/></g>';
    var gifts = '<ellipse cx="80" cy="153.8" rx="34" ry="2.8" fill="#7fc8ff" fill-opacity=".35" filter="url(#bl2)"/><path d="M44 152.4 Q80 146.2 116 152.4 Q116 155.6 80 156 Q44 155.6 44 152.4Z" fill="url(#sn)" stroke="#c9e3fa" stroke-width=".5"/>'
      + gift(47, 143.2, 11, 9, 4, "gg", "#0c6a3a", "#e0243d", "#9b1228", 7.4)
      + gift(101, 140.4, 12, 11.6, 4.4, "gg", "#0c6a3a", "#e0243d", "#9b1228", 8.2)
      + gift(63, 135, 19, 16.6, 6.2, "gr", "#8a0f24", "#1f9d5a", "#0c5a31", 11.4)
      + gift(68.4, 125.4, 9.6, 8, 3.4, "gg", "#0c6a3a", "#e0243d", "#9b1228", 6.6, 1)
      + holly + fall + snowcaps + gl + sw + gust;
    return ["", defs + ring + snow + ics + lt + '<g>' + flakes + '</g>' + frSpark(30, 40, 4, "#fff", 0.4) + frSpark(132, 46, 5, "#cfeaff", 1.3) + gifts];
  } });
  FR_LIST.push({ id: "nv_arb", n: "Árbol de Navidad", r: "Evento", p: 0, c: "#ffd56a", evt: "nav", f: function () {
    var d = '<defs><linearGradient id="ag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7fe0c8"/><stop offset=".5" stop-color="#9ad8ff"/><stop offset="1" stop-color="#c39bff"/></linearGradient></defs>', cols = ["#ff6b7a", "#ffd56a", "#9ad8ff", "#c39bff"], lights = "", k, p;
    for (k = 0; k < 18; k++) { p = frPt(54, -90 + 10 + k * 20); lights += '<g class="tw" style="animation-delay:' + ((k % 4) * 0.55).toFixed(2) + 's"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5" fill="' + cols[k % 4] + '" fill-opacity=".3"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.5" fill="' + cols[k % 4] + '"/></g>'; }
    var s = '<circle cx="80" cy="80" r="54" stroke="#9ad8ff" stroke-opacity=".35" stroke-width="11" filter="url(#bl)"/><g class="hue" style="animation-duration:12s"><circle cx="80" cy="80" r="54" stroke="url(#ag)" stroke-width="3" stroke-opacity=".9"/></g>'
      + '<circle cx="80" cy="80" r="54" pathLength="100" stroke="#1f8a6e" stroke-width="7" stroke-dasharray="1.6 1.2"/><circle cx="80" cy="80" r="56.4" pathLength="100" stroke="#35b48f" stroke-width="2" stroke-dasharray="1.2 1.8"/>'
      + lights + '<polygon points="' + nvStarPts(80, 24, 12, 5.2) + '" fill="#ffd56a" stroke="#fff3b0" stroke-width="1.2" stroke-linejoin="round"/>' + frSpark(80, 24, 15, "#fff7c8", 0.3) + frSpark(30, 38, 4, "#fff", 1.4) + frSpark(132, 118, 5, "#fff", 0.9);
    return ["", d + s];
  } });

  /* ----- estado de misiones, regalos y premios ----- */
  function nvDaily(c) { var E = ["e1", "e2", "e3", "e8"], H = ["e4", "e5", "e6", "e7", "e9", "e10"], i = c.dn % 4; return [E[i], E[(i + 2) % 4], H[c.dn % 6]]; }
  function nvWeekly(c) { var w = Math.round(c.w0 / 604800000), F = ["f1", "f2", "f3", "f4", "f5"], H = ["h1", "h2", "h3", "h4", "h5", "h6"]; return [F[w % 5], F[(w + 2) % 5], H[w % 6]]; }
  function nvKey(kind, c, id) { return (kind === "d" ? "nd:" + c.dk : "nw:" + c.wk) + ":" + id; }
  function nvLgDue(o) { return o.lg.d !== dayKey(Date.now()); }
  function nvLgText(r) { return r.k === "c" ? r.n + " de carbón" : r.k === "x" ? r.n + " XP" : "⭐ " + r.n; }
  function nvReady(m) {
    if (nvPhase() !== "on") return 0;
    m = m || getMax(); var o = nvS(m), c = mxCtx(), n = 0;
    if (nvLgDue(o)) n++;
    if (o.run && nvProg(o.run) >= 1) n++;
    nvDaily(c).forEach(function (id) { if (MX_EVD[id].g(c) >= MX_EVD[id].t && !m.cl[nvKey("d", c, id)]) n++; });
    nvWeekly(c).forEach(function (id) { if (MX_EVW[id].g(c) >= MX_EVW[id].t && !m.cl[nvKey("w", c, id)]) n++; });
    return n;
  }
  function nvClaimMis(key, n) {
    var m = getMax(), o = nvS(m); if (m.cl[key] || nvPhase() !== "on") return;
    m.cl[key] = Date.now(); o.coal = Math.min(NV_COALMAX, o.coal + n); maxSave(); toast("+" + n + " de carbón"); mxRender();
  }
  function nvLgClaim() {
    var m = getMax(), o = nvS(m); if (nvPhase() !== "on" || !nvLgDue(o)) return;
    var idx = o.lg.i, r = NV_LG[idx]; o.lg.d = dayKey(Date.now()); o.lg.i = (idx + 1) % 7; o.lg.n++;
    if (r.k === "c") o.coal = Math.min(NV_COALMAX, o.coal + r.n); else if (r.k === "x") grantXp(r.n, 0); else grantXp(0, r.n);
    maxSave(); toast("Regalo del día " + (idx + 1) + ": " + nvLgText(r)); mxRender();
  }
  /* Marco Regalos de Navidad: muy de vez en cuando (en un momento al azar) la nieve se junta arriba de las cajas y después un viento se la lleva */
  function nvSnowWait(minMin) { return Math.min(240, minMin + -Math.log(1 - Math.random()) * 55) * 60000; }
  function nvSnowNext(minMin) { setTimeout(nvSnowRun, nvSnowWait(minMin)); }
  function nvSnowRun() {
    var b = document.body;
    if (document.hidden || calmOn() || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { setTimeout(nvSnowRun, 120000); return; }
    b.classList.add("nv-sn-grow");
    setTimeout(function () {
      b.classList.remove("nv-sn-grow"); b.classList.add("nv-sn-wind");
      setTimeout(function () { b.classList.remove("nv-sn-wind"); nvSnowNext(10); }, 3600);
    }, 19000);
  }
  nvSnowNext(1);
  /* aviso del tren fuera de la app (Android): le pasa al sistema el viaje en curso */
  var nvNatKey = "";
  function nvNative(force) {
    try {
      var nat = window.TronxNative; if (!nat || typeof nat.setTrain !== "function") return;
      var o = nvS(getMax()), r = o.run, key = "", js = "";
      if (r && nvPhase() === "on" && nvProg(r) < 1) { key = r.i + "|" + r.ts + "|" + r.x; var now = Date.now(); js = JSON.stringify({ n0: now, p0: nvProg(r), end: now + nvRemMs(r), name: NV_STN[r.i] }); }
      if (!force && key === nvNatKey) return;
      nvNatKey = key; nat.setTrain(js);
    } catch (e) { /* sin puente */ }
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) nvNative(true); });
  setTimeout(function () { nvNative(true); }, 2500);
  function nvStart() {
    var m = getMax(), o = nvS(m); if (nvPhase() !== "on" || o.run || o.st >= 8 || o.coal < NV_COST) return;
    o.coal -= NV_COST; o.run = { i: o.st + 1, p: 0, ts: Date.now(), x: 0 }; maxSave(); toast("El tren salió hacia " + NV_STN[o.st + 1]); nvNative(); mxRender();
  }
  function nvFeed(n) {
    var m = getMax(), o = nvS(m), r = o.run; if (!r || nvPhase() !== "on" || nvProg(r) >= 1) return;
    var k = Math.min(n, NV_XMAX - r.x, o.coal); if (k <= 0) return;
    r.p = nvProg(r); r.ts = Date.now(); r.x += k; o.coal -= k; maxSave(); nvNative(); mxRender();
  }
  function nvRoll(m, o, i) {
    if (i === 8) { m.inv.nv_arb = Date.now(); return { k: "frame", id: "nv_arb", top: 1 }; }
    var left = NV_ITEMS.filter(function (q) { return q.k === "frame" ? !m.inv[q.id] : !m.pins[q.id]; });
    if (left.length && rand01() < 0.55) {
      var t = 0, q; left.forEach(function (x) { t += x.w; }); var r = rand01() * t; for (var z = 0; z < left.length; z++) { r -= left[z].w; if (r < 0) { q = left[z]; break; } } q = q || left[0];
      if (q.k === "frame") m.inv[q.id] = Date.now(); else m.pins[q.id] = Date.now();
      return { k: q.k, id: q.id };
    }
    var n = 40 + Math.floor(rand01() * 9) * 10; o.copos += n; return { k: "copos", n: n };
  }
  function nvClaim() {
    var m = getMax(), o = nvS(m), r = o.run; if (!r || nvProg(r) < 1) return;
    var i = r.i, pr = nvRoll(m, o, i); o.st = i; o.run = null; maxSave(); nvNative(); mxRender(); nvModal(i, pr);
  }
  function nvModal(i, pr) {
    var root = $("max"); if (!root) return;
    var ov = mk("div", "nv-ov"), cd = mk("div", "nv-mc" + (pr.top ? " gold" : "")), pz = mk("div", "nv-mp"), nm, rar;
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    cd.appendChild(mk("small", null, "ESTACIÓN " + i + " DE 8")); cd.appendChild(mk("h3", null, "¡Llegaste " + (i === 8 ? "al " : "a ") + NV_STN[i] + "!"));
    cd.appendChild(mk("p", null, i === 8 ? "Completaste el recorrido del Tren Expreso Polar." : "El tren se detuvo y encontraste un regalo."));
    if (pr.k === "copos") { pz.innerHTML = nvFlakeIco(96); nm = "+" + pr.n + " copos"; rar = "Para la tienda del evento"; }
    else if (pr.k === "pin") { pz.innerHTML = pinSvg(pr.id, 104); nm = "Pin " + mxPinById(pr.id).n; rar = mxPinById(pr.id).r; }
    else { var pw = mk("div", "mx-fpw"), pa = mk("span", "mx-fpa"); paintAvatar(pa, getProfile()); pw.appendChild(pa); pz.appendChild(pw); requestAnimationFrame(function () { if (pw.isConnected) frApply(pw, pa, pr.id, 110); }); nm = "Marco " + frById(pr.id).n; rar = pr.top ? "El mejor marco de Navidad" : "Marco del evento"; }
    cd.appendChild(pz); cd.appendChild(mk("div", "nv-mn", nm)); cd.appendChild(mk("div", "nv-mr", rar));
    var ok = mk("button", "nv-mb", i === 8 ? "¡Genial!" : "Seguir viaje"); ok.type = "button"; ok.addEventListener("click", function () { ov.remove(); }); cd.appendChild(ok); ov.appendChild(cd); root.appendChild(ov); ok.focus();
  }

  /* ----- pantalla del evento ----- */
  function nvCdBox(target, title) {
    var w = mk("div", "mx-cdw"), tt = mk("div", "mx-cdt", title), g = mk("div", "mx-cd"), cells = [];
    ["días", "horas", "minutos", "segundos"].forEach(function (lb) { var c = mk("div"), n = mk("b", null, "00"); c.appendChild(n); c.appendChild(mk("span", null, lb)); g.appendChild(c); cells.push(n); });
    w.appendChild(tt); w.appendChild(g); w.setAttribute("role", "timer");
    mxCdAdd(w, function () { var t = Math.max(0, Math.floor((target - Date.now()) / 1000)); cells[0].textContent = Math.floor(t / 86400); cells[1].textContent = two(Math.floor(t % 86400 / 3600)); cells[2].textContent = two(Math.floor(t % 3600 / 60)); cells[3].textContent = two(t % 60); });
    return w;
  }
  function nvListCard(box) {
    var ph = nvPhase(); if (ph === "end") return;
    var ec = mk("button", "nv-evb"); ec.type = "button";
    if (ph === "pre") {
      ec.disabled = true; ec.classList.add("pre"); ec.appendChild(mk("span", "mx-evch", "PRÓXIMAMENTE")); ec.appendChild(mk("h3", null, "Algo helado se acerca")); ec.appendChild(mk("p", null, "Un nuevo evento llega el 18 de diciembre."));
      var l0 = mk("div", "mx-cdl"); mxCdAdd(l0, function () { var ms = Math.max(0, NV_START - Date.now()), t = Math.floor(ms / 1000); l0.textContent = "Empieza en " + Math.floor(t / 86400) + " d " + two(Math.floor(t % 86400 / 3600)) + " h " + two(Math.floor(t % 3600 / 60)) + " min " + two(t % 60) + " s"; }); ec.appendChild(l0);
    } else {
      ec.appendChild(mk("span", "mx-evch", "EVENTO · ACTIVO")); ec.appendChild(mk("h3", null, "Navidad Helada")); ec.appendChild(mk("p", null, "Subite al Tren Expreso Polar, llegá hasta el Árbol de Navidad y conseguí el mejor marco."));
      var l1 = mk("div", "mx-cdl"); mxCdAdd(l1, function () { var ms = Math.max(0, NV_END - Date.now()), t = Math.floor(ms / 1000); l1.textContent = "Termina en " + Math.floor(t / 86400) + " d " + two(Math.floor(t % 86400 / 3600)) + " h " + two(Math.floor(t % 3600 / 60)) + " min " + two(t % 60) + " s"; }); ec.appendChild(l1);
      var rd = nvReady(); if (rd) ec.appendChild(mk("span", "nv-evr", rd + (rd === 1 ? " novedad" : " novedades")));
      ec.addEventListener("click", function () { mxEvSel = "nav"; nvTab = "tren"; mxRender(); $("mxSc").scrollTop = 0; });
    }
    box.appendChild(ec);
  }
  function nvRender(box, m, prof) {
    var o = nvS(m), ph = nvPhase(); nvNative();
    var bk = mk("button", "mx-evback", "‹ Eventos"); bk.type = "button"; bk.addEventListener("click", function () { mxEvSel = ""; mxRender(); }); box.appendChild(bk);
    var hd = mk("div", "nv-hd"); hd.appendChild(mk("span", "mx-evch", ph === "on" ? "EVENTO · ACTIVO" : "EVENTO · FINALIZADO")); hd.appendChild(mk("h2", null, "Navidad Helada"));
    hd.appendChild(mk("p", null, "Juntá carbón, hacé andar el Tren Expreso Polar y llegá hasta el Árbol de Navidad."));
    var res = mk("div", "nv-res"), r1 = mk("span", "nv-chip"), r2 = mk("span", "nv-chip"); r1.innerHTML = nvCoalIco(20); r1.appendChild(mk("b", null, fmtMx(o.coal))); r1.appendChild(mk("small", null, "Carbón")); r2.innerHTML = nvFlakeIco(18); r2.appendChild(mk("b", null, fmtMx(o.copos))); r2.appendChild(mk("small", null, "Copos")); res.appendChild(r1); res.appendChild(r2); hd.appendChild(res);
    hd.appendChild(nvCdBox(NV_END, ph === "on" ? "El evento termina el 4 de enero" : "Evento finalizado")); box.appendChild(hd);
    var rd = nvReady(m), tabs = mk("div", "mx-evt nv-tabs");
    [["tren", "Tren"], ["mis", "Misiones"], ["col", "Colección"], ["shop", "Tienda"]].forEach(function (tb) { var b = mk("button", nvTab === tb[0] ? "on" : "", tb[1]); b.type = "button"; if (tb[0] === "mis" && rd && ph === "on") b.appendChild(mk("i", "nv-tb", String(rd))); b.addEventListener("click", function () { nvTab = tb[0]; mxRender(); }); tabs.appendChild(b); });
    box.appendChild(tabs);
    if (nvTab === "mis") nvMis(box, m, o); else if (nvTab === "col") nvCol(box, m, prof); else if (nvTab === "shop") nvShop(box, m, o); else nvTren(box, m, o, ph);
  }
  function nvTren(box, m, o, ph) {
    var r = o.run, run = !!r, done = run && nvProg(r) >= 1, fin = o.st >= 8, on = ph === "on";
    var sc = mk("div", "nv-scene"), cv = el("canvas"); cv.className = "nv-cv"; cv.setAttribute("aria-label", "El Tren Expreso Polar avanzando por un paisaje nevado"); sc.appendChild(cv); box.appendChild(sc); nvScene(cv);
    var pn = mk("div", "mx-card nv-trip"), top = mk("div", "nv-tt"), tl = mk("div"), nm, lb;
    if (fin) { lb = "Recorrido completo"; nm = "¡Llegaste al Árbol!"; } else if (run) { lb = done ? "Llegaste a la estación " + r.i + " de 8" : "En camino · estación " + r.i + " de 8"; nm = NV_STN[r.i]; } else { lb = "Próxima estación · " + (o.st + 1) + " de 8"; nm = NV_STN[o.st + 1]; }
    tl.appendChild(mk("small", null, lb)); tl.appendChild(mk("h3", null, nm)); top.appendChild(tl);
    if (!fin && !run) top.appendChild(mk("span", "nv-dur", "Viaje de " + nvHours(NV_ST[o.st].h))); pn.appendChild(top);
    var go;
    if (fin) { pn.appendChild(mk("p", "mx-note", "Conseguiste el mejor marco de Navidad. Podés equiparlo en la pestaña Colección.")); }
    else if (!run) {
      go = mk("button", "mx-btn nv-go"); go.type = "button"; go.innerHTML = nvCoalIco(20) + "<span></span>"; go.lastChild.textContent = !on ? "El evento terminó" : o.coal >= NV_COST ? "Hacer andar el tren · " + NV_COST + " de carbón" : "Te faltan " + (NV_COST - o.coal) + " de carbón"; go.disabled = !on || o.coal < NV_COST; go.addEventListener("click", nvStart); pn.appendChild(go);
      pn.appendChild(mk("p", "mx-note", "El tren necesita " + NV_COST + " de carbón para salir y el viaje sigue aunque cierres la app. Las estaciones quedan cada vez más lejos."));
    } else if (done) {
      go = mk("button", "mx-btn nv-go"); go.type = "button"; go.textContent = "Abrir el regalo de la estación"; go.addEventListener("click", nvClaim); pn.appendChild(go);
    } else {
      var eta = mk("div", "nv-eta"), pb = mk("div", "nv-pb"), pi = el("i"), sp = mk("div", "nv-sp");
      pb.appendChild(pi); pn.appendChild(eta); pn.appendChild(pb); pn.appendChild(sp);
      var fd = mk("div", "nv-fd"), b1 = mk("button", "nv-fb", "+1 carbón"), b2 = mk("button", "nv-fb", "Llenar la caldera");
      b1.type = b2.type = "button"; b1.disabled = b2.disabled = !on || o.coal < 1 || r.x >= NV_XMAX; b1.addEventListener("click", function () { nvFeed(1); }); b2.addEventListener("click", function () { nvFeed(NV_XMAX); }); fd.appendChild(b1); fd.appendChild(b2); pn.appendChild(fd);
      pn.appendChild(mk("p", "mx-note", "Cada carbón extra suma 25 % de velocidad, hasta " + NV_XMAX + " por viaje. " + (o.coal < 1 ? "Ahora no tenés carbón." : "Tenés " + o.coal + " de carbón.")));
      mxCdAdd(pn, function () {
        var q = nvS(getMax()).run; if (!q || q.i !== r.i) return;
        var p = nvProg(q); if (p >= 1) { if (pn.isConnected) { mxRender(); } return; }
        eta.textContent = "Llega en " + nvDur(nvRemMs(q)); pi.style.width = (p * 100).toFixed(2) + "%";
        sp.textContent = "Velocidad ×" + nvSpeed(q).toFixed(2).replace(".", ",").replace(/,?0+$/, "") + " · carbón extra " + q.x + " de " + NV_XMAX;
      });
    }
    box.appendChild(pn);
    box.appendChild(mk("div", "mx-sec", "Estaciones"));
    var ls = mk("div", "mx-card nv-sl");
    NV_ST.forEach(function (q, k) { var st = k < o.st ? "ok" : (run && r.i === k + 1) ? "now" : "", row = mk("div", "nv-s " + st); row.appendChild(mk("span", "n", k < o.st ? "✓" : String(k + 1))); row.appendChild(mk("b", null, k <= o.st || (run && r.i === k + 1) || k === 7 ? q.n : "???")); row.appendChild(mk("small", null, nvHours(q.h))); ls.appendChild(row); });
    box.appendChild(ls);
    box.appendChild(mk("p", "mx-note", "En cada estación puede tocarte un montón de copos, uno de los 4 pines o el marco Regalos de Navidad. El Árbol de Navidad siempre da el mejor marco."));
  }
  function nvMisCard(d, prog, claimed, n, kind, onClaim) {
    var done = prog >= d.t, pct = claimed ? 100 : Math.min(100, Math.floor(prog / d.t * 100)), card = mk("div", "mx-card mx-evm nv-m" + (claimed ? " ok" : done ? " rdy" : ""));
    var top = mk("div", "mx-evm-t"); top.appendChild(mk("span", "mx-evm-e", d.e)); top.appendChild(mk("b", null, d.n)); top.appendChild(mk("em", "mx-evm-k" + (kind === "Difícil" ? " h" : ""), kind === "Diaria" ? "Diaria" : "Semanal · " + kind)); card.appendChild(top);
    var pr = mk("div", "mx-evm-p"), pb = mk("div", "mx-evm-pb"), pi = el("i"); pi.style.width = pct + "%"; pb.appendChild(pi); pr.appendChild(pb); pr.appendChild(mk("span", "mx-evm-pc", pct + " %")); card.appendChild(pr);
    card.appendChild(mk("div", "mx-evm-s", claimed ? "Misión completada" : done ? "Lista para reclamar" : "Faltan " + fmtMx(d.t - prog) + " " + d.u));
    var r = mk("div", "mx-evm-r"), ic = mk("span", "mx-evm-si"); ic.innerHTML = nvCoalIco(26); r.appendChild(ic); r.appendChild(mk("b", null, "+" + n)); r.appendChild(mk("span", "sp"));
    if (claimed) r.appendChild(mk("span", "mx-evm-ok", "✓ Reclamada")); else { var bt = mk("button", "mx-evm-bt", "Reclamar"); bt.type = "button"; bt.disabled = !done || nvPhase() !== "on"; bt.addEventListener("click", onClaim); r.appendChild(bt); }
    card.appendChild(r); return card;
  }
  function nvMis(box, m, o) {
    var c = mxCtx(), due = nvLgDue(o), card = mk("div", "mx-card mx-lg"), hd = mk("div", "mx-lg-h");
    hd.appendChild(mk("b", null, "Regalo diario")); hd.appendChild(mk("em", null, due ? "Hoy: día " + (o.lg.i + 1) + " de 7" : "Reclamado hoy")); card.appendChild(hd);
    var gr = mk("div", "mx-lg-g"), dn = due ? o.lg.i : (o.lg.i === 0 && o.lg.n > 0 ? 7 : o.lg.i);
    NV_LG.forEach(function (q, i) {
      var t = mk("div", "mx-lg-t" + (i < dn ? " ok" : "") + (due && i === o.lg.i ? " today" : "") + (i === 6 ? " big" : "")), ic = mk("span", "mx-lg-i");
      if (q.k === "c") ic.innerHTML = nvCoalIco(28); else if (q.k === "x") { ic.textContent = "XP"; ic.classList.add("xp"); } else ic.textContent = "⭐";
      t.appendChild(mk("small", null, "Día " + (i + 1))); t.appendChild(ic); t.appendChild(mk("span", "q", "+" + q.n)); if (i < dn) t.appendChild(mk("i", "ck", "✓")); gr.appendChild(t);
    });
    card.appendChild(gr);
    if (due && nvPhase() === "on") { var bt = mk("button", "mx-btn nv-go", "Reclamar: " + nvLgText(NV_LG[o.lg.i])); bt.type = "button"; bt.addEventListener("click", nvLgClaim); card.appendChild(bt); }
    else if (!due) card.appendChild(mk("p", "mx-note", "Volvé mañana para reclamar el día " + (o.lg.i + 1) + ": " + nvLgText(NV_LG[o.lg.i]) + "."));
    box.appendChild(card);
    box.appendChild(mk("div", "mx-sec", "Misiones diarias"));
    box.appendChild(mk("p", "mx-note", "Tres misiones que se renuevan todos los días a las 00:00. Las dos primeras dan 1 de carbón y la tercera, 2."));
    nvDaily(c).forEach(function (id, i) { var d = MX_EVD[id], key = nvKey("d", c, id), n = NV_RW.d[i]; box.appendChild(nvMisCard(d, d.g(c), !!m.cl[key], n, "Diaria", function () { nvClaimMis(key, n); })); });
    box.appendChild(mk("div", "mx-sec", "Misiones semanales"));
    box.appendChild(mk("p", "mx-note", "Tres misiones que se renuevan cada lunes: dos fáciles (3 de carbón) y una difícil (5 de carbón)."));
    nvWeekly(c).forEach(function (id, i) { var d = MX_EVW[id], key = nvKey("w", c, id), n = NV_RW.w[i]; box.appendChild(nvMisCard(d, d.g(c), !!m.cl[key], n, i === 2 ? "Difícil" : "Fácil", function () { nvClaimMis(key, n); })); });
  }
  function nvCol(box, m, prof) {
    box.appendChild(mk("div", "mx-sec", "Marcos del evento"));
    var fg = mk("div", "nv-fg");
    ["nv_esc", "nv_arb"].forEach(function (id) {
      var f = frById(id), has = !!m.inv[id], on = frEq() === id, card = mk("div", "mx-card nv-fc" + (id === "nv_arb" ? " gold" : "") + (has ? "" : " nol"));
      var stg = mk("div", "mx-fst"), pw = mk("div", "mx-fpw"), pa = mk("span", "mx-fpa"); paintAvatar(pa, prof); pw.appendChild(pa); stg.appendChild(pw); card.appendChild(stg);
      requestAnimationFrame(function () { if (pw.isConnected) frApply(pw, pa, id, 76); });
      card.appendChild(mk("b", null, has ? f.n : "???")); card.appendChild(mk("small", null, id === "nv_arb" ? "Estación 8 · el mejor" : "Estaciones 1 a 7"));
      var bt = mk("button", "nv-eq"); bt.type = "button"; bt.textContent = !has ? "Sin conseguir" : on ? "Equipado ✓" : "Equipar"; bt.disabled = !has || on;
      if (has && !on) bt.addEventListener("click", function () { m.eq.frame = id; maxSave(); toast("Marco equipado"); mxRender(); });
      card.appendChild(bt); fg.appendChild(card);
    });
    box.appendChild(fg);
    box.appendChild(mk("div", "mx-sec", "Pines del evento"));
    var pg = mk("div", "mx-pins nv-pins"), list = MX_PINS.filter(function (q) { return q.ev === "nav"; }), owned = list.filter(function (q) { return !!m.pins[q.id]; }).length;
    list.forEach(function (q) {
      var has = !!m.pins[q.id], on = m.eq.pin === q.id, b = mk("button", "mx-pn" + (has ? "" : " nol") + (on ? " on" : "")); b.type = "button";
      var ic = mk("span", "mx-pni"); ic.innerHTML = pinSvg(q.id, 62); b.appendChild(ic); b.appendChild(mk("b", null, has ? q.n : "???")); b.appendChild(mk("small", null, has ? (on ? "Equipado" : q.r) : q.r));
      if (has) b.addEventListener("click", function () { m.eq.pin = on ? "" : q.id; maxSave(); toast(on ? "Pin quitado" : "Pin equipado: " + q.n); try { renderProfile(); renderMenu(); } catch (e) { } mxRender(); }); else b.disabled = true;
      pg.appendChild(b);
    });
    box.appendChild(pg);
    box.appendChild(mk("p", "mx-note", "Equipalos para mostrarlos junto a tu nombre. Tenés " + owned + " de " + list.length + " pines y " + ((m.inv.nv_esc ? 1 : 0) + (m.inv.nv_arb ? 1 : 0)) + " de 2 marcos."));
  }
  function nvShop(box, m, o) {
    var bal = mk("div", "mx-card nv-bal"), ic = mk("div", "ic"); ic.innerHTML = nvFlakeIco(40); bal.appendChild(ic);
    var tx = mk("div", "tx"); tx.appendChild(mk("small", null, "Tus copos")); tx.appendChild(mk("b", null, fmtMx(o.copos))); bal.appendChild(tx); box.appendChild(bal);
    box.appendChild(mk("div", "mx-sec", "Intercambios"));
    var g = mk("div", "mx-xch");
    NV_SHOP.forEach(function (p) {
      var c = mk("button", "mx-xc"); c.type = "button"; var tl = mk("b"); if (p.coal) tl.innerHTML = nvCoalIco(18) + " "; tl.appendChild(document.createTextNode(p.l)); c.appendChild(tl);
      var pr = mk("span", "pr"); pr.innerHTML = nvFlakeIco(15) + " " + fmtMx(p.c); c.appendChild(pr);
      c.disabled = o.copos < p.c || nvPhase() !== "on" || !!m.bk || (p.coal && o.coal >= NV_COALMAX);
      c.addEventListener("click", function () {
        var mm = getMax(), q = nvS(mm); if (mm.bk || q.copos < p.c) return; q.copos -= p.c;
        if (p.coal) q.coal = Math.min(NV_COALMAX, q.coal + p.coal); else grantXp(p.xp || 0, p.st || 0);
        maxSave(); $("mxBal").textContent = "⭐ " + fmtMx(getMax().stars); toast("Intercambio hecho: " + p.l); mxRender();
      });
      g.appendChild(c);
    });
    box.appendChild(g);
    box.appendChild(mk("p", "mx-note", "Los copos se ganan en las estaciones del tren. El carbón del intercambio sirve para salir o para ir más rápido."));
    if (m.bk) box.appendChild(mk("p", "mx-note", "Estás en modo prueba: restablecé tu nivel real para usar la tienda."));
  }

  /* ----- escena del tren (canvas) ----- */
  var nvScene = (function () {
    var cx, W = 0, H = 320, dpr = 1, tok = 0, cam = 0, trav = 0, oldIdx = -1, seen = -1, lastSeen = -1e9, rampT = -1e9, puffT = 0, stT = 0, smoke = [], snow = [], stars = [], i;
    for (i = 0; i < 70; i++) snow.push({ x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.8, v: 0.15 + Math.random() * 0.35 });
    for (i = 0; i < 60; i++) stars.push({ x: Math.random(), y: Math.random() * 0.5, r: Math.random() * 1.2 + 0.3, p: Math.random() * 6 });
    function rnd(a) { var x = Math.sin(a * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
    function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.lineTo(x + w - r, y); cx.quadraticCurveTo(x + w, y, x + w, y + r); cx.lineTo(x + w, y + h - r); cx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); cx.lineTo(x + r, y + h); cx.quadraticCurveTo(x, y + h, x, y + h - r); cx.lineTo(x, y + r); cx.quadraticCurveTo(x, y, x + r, y); cx.closePath(); }
    function sky(t) {
      var g = cx.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, "#050b20"); g.addColorStop(0.55, "#0f2550"); g.addColorStop(1, "#2b5a8e"); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      stars.forEach(function (s) { cx.globalAlpha = 0.4 + 0.4 * Math.sin(t / 700 + s.p); cx.fillStyle = "#fff"; cx.fillRect(((s.x * W - cam * 0.01) % W + W) % W, s.y * H, s.r, s.r); }); cx.globalAlpha = 1;
      cx.save(); cx.globalCompositeOperation = "lighter";
      for (var k = 0; k < 3; k++) {
        cx.beginPath(); var off = cam * 0.03 + k * 90;
        for (var x = 0; x <= W; x += 8) { var y = H * (0.16 + k * 0.05) + Math.sin((x + off) / 90 + t / 2600 + k) * 14 + Math.sin((x + off) / 37 + t / 1700) * 5; if (x) cx.lineTo(x, y); else cx.moveTo(x, y); }
        cx.lineTo(W, H * 0.5); cx.lineTo(0, H * 0.5); cx.closePath();
        var a = cx.createLinearGradient(0, H * 0.1, 0, H * 0.5); a.addColorStop(0, ["rgba(110,255,200,.20)", "rgba(120,200,255,.16)", "rgba(190,140,255,.12)"][k]); a.addColorStop(0.5, "rgba(0,0,0,0)"); cx.fillStyle = a; cx.fill();
      }
      cx.restore();
      cx.fillStyle = "#eaf6ff"; cx.shadowColor = "#bfe6ff"; cx.shadowBlur = 25; cx.beginPath(); cx.arc(W * 0.82 - ((cam * 0.015) % 60), H * 0.14, 13, 0, 7); cx.fill(); cx.shadowBlur = 0;
    }
    function ridgeY(w, base, amp, f) { return base - amp * (0.55 + 0.3 * Math.sin(w * 0.004 * f) + 0.18 * Math.sin(w * 0.011 * f + 1) + 0.1 * Math.sin(w * 0.029 * f + 2)); }
    function ridge(par, base, amp, col, snowA, f) {
      var x, y; cx.beginPath(); cx.moveTo(0, H);
      for (x = 0; x <= W + 4; x += 4) cx.lineTo(x, ridgeY(x + cam * par, base, amp, f));
      cx.lineTo(W, H); cx.closePath(); cx.fillStyle = col; cx.fill();
      cx.beginPath(); for (x = 0; x <= W + 4; x += 4) { y = ridgeY(x + cam * par, base, amp, f); if (x) cx.lineTo(x, y); else cx.moveTo(x, y); }
      cx.strokeStyle = "rgba(230,245,255," + snowA + ")"; cx.lineWidth = 2; cx.stroke();
    }
    function pines(par, gap, base, hMin, hMax, col, snowCol, seed) {
      var off = cam * par, i0 = Math.floor(off / gap) - 2, i1 = i0 + Math.ceil(W / gap) + 4;
      for (var n = i0; n < i1; n++) {
        if (rnd(n * 3.1 + seed) < 0.18) continue;
        var x = n * gap - off + rnd(n + seed) * gap * 0.7, h = hMin + rnd(n * 7 + seed) * (hMax - hMin), w = h * 0.42, k, ty, bw;
        cx.fillStyle = col; for (k = 0; k < 3; k++) { ty = base - h + k * h * 0.26; bw = w * (0.45 + k * 0.28); cx.beginPath(); cx.moveTo(x, ty); cx.lineTo(x + bw, ty + h * 0.42); cx.lineTo(x - bw, ty + h * 0.42); cx.closePath(); cx.fill(); }
        cx.fillStyle = snowCol; for (k = 0; k < 3; k++) { ty = base - h + k * h * 0.26; bw = w * (0.45 + k * 0.28); cx.beginPath(); cx.moveTo(x, ty); cx.lineTo(x + bw * 0.45, ty + h * 0.19); cx.lineTo(x - bw * 0.45, ty + h * 0.19); cx.closePath(); cx.fill(); }
        cx.fillRect(x - 1.5, base - h * 0.08, 3, h * 0.08);
      }
    }
    function ground(gy) {
      var g = cx.createLinearGradient(0, gy - 10, 0, H); g.addColorStop(0, "#e3f1ff"); g.addColorStop(1, "#88abd6"); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, gy - 6);
      for (var x = 0; x <= W; x += 10) cx.lineTo(x, gy - 6 - 3 * Math.sin((x + cam * 0.9) / 60));
      cx.lineTo(W, H); cx.lineTo(0, H); cx.fill();
      cx.fillStyle = "#5d7598"; cx.fillRect(0, gy + 1, W, 9); cx.fillStyle = "#3d2f2b"; var sp = 22, o = ((cam % sp) + sp) % sp; for (x = -o; x < W; x += sp) cx.fillRect(x, gy + 2, 12, 6);
      cx.fillStyle = "#d6e4f2"; cx.fillRect(0, gy - 1, W, 3);
    }
    function drift(gy) {
      var gap = 260, off = cam * 1.35, i0 = Math.floor(off / gap) - 1;
      for (var n = i0; n < i0 + Math.ceil(W / gap) + 3; n++) { var x = n * gap - off + rnd(n * 5) * 120, w = 70 + rnd(n * 9) * 90; cx.fillStyle = "#f2f9ff"; cx.beginPath(); cx.ellipse(x, H + 6, w, 24 + rnd(n) * 10, 0, Math.PI, 0); cx.fill(); }
    }
    function station(sx, gy, s, idx, t) {
      if (sx < -760 * s || sx > W + 760 * s) return;
      cx.save(); cx.translate(sx, gy); cx.scale(s, s);
      cx.fillStyle = "#7f97ba"; cx.fillRect(-330, -16, 640, 16); cx.fillStyle = "#eef7ff"; cx.fillRect(-334, -20, 648, 6);
      cx.save(); cx.translate(idx === 8 ? 270 : 330, 0);
      if (idx === 8) {
        var tx = -170, base = -20, k;
        cx.save(); cx.shadowColor = "#ffd56a"; cx.shadowBlur = 40; cx.fillStyle = "rgba(255,213,106,.12)"; cx.beginPath(); cx.arc(tx, base - 110, 110, 0, 7); cx.fill(); cx.restore();
        cx.fillStyle = "#6b4a34"; cx.fillRect(tx - 10, base - 22, 20, 22);
        [[base - 20, 95], [base - 70, 78], [base - 118, 60], [base - 160, 42]].forEach(function (q, j) {
          var y = q[0], w = q[1]; cx.fillStyle = j % 2 ? "#1f7a68" : "#23886f"; cx.beginPath(); cx.moveTo(tx, y - 72); cx.lineTo(tx + w, y); cx.lineTo(tx - w, y); cx.closePath(); cx.fill();
          cx.fillStyle = "#eef7ff"; cx.beginPath(); cx.moveTo(tx - w, y); cx.quadraticCurveTo(tx, y - 14, tx + w, y); cx.quadraticCurveTo(tx, y - 6, tx - w, y); cx.fill();
        });
        var cols = ["#ff6b7a", "#ffd56a", "#9ad8ff", "#c39bff"];
        for (k = 0; k < 34; k++) { var yy = base - 30 - rnd(k * 3) * 190, wmax = 95 * (1 - (base - 20 - yy) / 235), xx = tx + (rnd(k * 7) * 2 - 1) * wmax * 0.85; cx.globalAlpha = 0.55 + 0.45 * Math.sin(t / 300 + k); cx.fillStyle = cols[k % 4]; cx.beginPath(); cx.arc(xx, yy, 3, 0, 7); cx.fill(); }
        cx.globalAlpha = 1; cx.shadowBlur = 20; cx.shadowColor = "#ffd56a"; cx.fillStyle = "#ffd56a"; cx.beginPath(); for (k = 0; k < 10; k++) { var a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 7 : 16; cx.lineTo(tx + Math.cos(a) * r, base - 238 + Math.sin(a) * r); } cx.fill(); cx.shadowBlur = 0;
        [[-250, "#ff6b7a"], [-232, "#9ad8ff"], [-110, "#ffd56a"], [-92, "#c39bff"]].forEach(function (q, j) { cx.fillStyle = q[1]; cx.fillRect(q[0], -38 - (j % 2) * 6, 18, 18 + (j % 2) * 6); cx.fillStyle = "#fff"; cx.fillRect(q[0] + 7, -38 - (j % 2) * 6, 4, 18 + (j % 2) * 6); });
      } else {
        cx.fillStyle = "#4e3428"; cx.fillRect(-280, -118, 170, 98); cx.fillStyle = "#3e2920"; for (var y2 = -112; y2 < -20; y2 += 10) cx.fillRect(-280, y2, 170, 1.5);
        cx.fillStyle = "#8a2a37"; cx.beginPath(); cx.moveTo(-296, -116); cx.lineTo(-195, -168); cx.lineTo(-94, -116); cx.closePath(); cx.fill();
        cx.fillStyle = "#f3f9ff"; cx.beginPath(); cx.moveTo(-300, -114); cx.lineTo(-195, -172); cx.lineTo(-90, -114); cx.lineTo(-98, -110); cx.lineTo(-195, -160); cx.lineTo(-292, -110); cx.closePath(); cx.fill();
        cx.fillStyle = "#ffcf7a"; cx.shadowColor = "#ffb84a"; cx.shadowBlur = 18; cx.fillRect(-264, -92, 30, 30); cx.fillRect(-156, -92, 30, 30); cx.shadowBlur = 0;
        cx.fillStyle = "#2b1c16"; cx.fillRect(-212, -82, 34, 62); cx.fillStyle = "#ffcf7a"; cx.fillRect(-200, -70, 10, 8);
        cx.strokeStyle = "#4e3428"; cx.lineWidth = 2; cx.strokeRect(-264, -92, 30, 30); cx.strokeRect(-156, -92, 30, 30);
        cx.fillStyle = "#2a3346"; cx.fillRect(-200, -182, 4, 12); cx.fillStyle = "#132a52"; rr(-262, -206, 134, 24, 6); cx.fill(); cx.strokeStyle = "#bfe6ff"; cx.lineWidth = 1.5; cx.stroke();
        cx.fillStyle = "#eaf6ff"; cx.font = '700 12px "IBM Plex Sans",system-ui,sans-serif'; cx.textAlign = "center"; cx.fillText(NV_STN[idx], -195, -190);
      }
      cx.restore();
      cx.fillStyle = "#2a3346"; cx.fillRect(28, -110, 4, 92); cx.fillRect(18, -112, 24, 4); cx.fillStyle = "#ffe3a0"; cx.shadowColor = "#ffcf7a"; cx.shadowBlur = 24; cx.beginPath(); cx.arc(30, -118, 7, 0, 7); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = "#e8f4ff"; rr(10, -80, 40, 22, 5); cx.fill(); cx.fillStyle = "#0b1a3a"; cx.font = '800 12px "Bricolage Grotesque",system-ui,sans-serif'; cx.textAlign = "center"; cx.fillText(idx === 0 ? "SALIDA" : String(idx), 30, -64);
      cx.restore();
    }
    function wheel(x, y, r, a, small) {
      cx.save(); cx.translate(x, y); cx.fillStyle = "#141927"; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.fillStyle = "#c72b44"; cx.beginPath(); cx.arc(0, 0, r - 3.5, 0, 7); cx.fill();
      cx.rotate(a); cx.strokeStyle = "#141927"; cx.lineWidth = small ? 2 : 2.6; var n = small ? 6 : 10; for (var k = 0; k < n; k++) { var t = k * Math.PI * 2 / n; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(t) * (r - 4), Math.sin(t) * (r - 4)); cx.stroke(); }
      cx.fillStyle = "#dfe9f5"; cx.beginPath(); cx.arc(0, 0, r * 0.24, 0, 7); cx.fill(); if (!small) { cx.fillStyle = "#141927"; cx.beginPath(); cx.arc(r * 0.55, 0, r * 0.18, 0, 7); cx.fill(); } cx.restore();
    }
    function lin(y0, y1, st) { var g = cx.createLinearGradient(0, y0, 0, y1); st.forEach(function (q) { g.addColorStop(q[0], q[1]); }); return g; }
    function lights(x0, x1, y, sag, n, t, ph) {
      var cols = ["#ff5a6e", "#ffd56a", "#7fd0ff", "#7dffb0"], k, xa, xb, xm, ym, al;
      cx.strokeStyle = "rgba(10,18,38,.85)"; cx.lineWidth = 1.2; cx.beginPath();
      for (k = 0; k < n; k++) { xa = x0 + (x1 - x0) * k / n; xb = x0 + (x1 - x0) * (k + 1) / n; cx.moveTo(xa, y); cx.quadraticCurveTo((xa + xb) / 2, y + sag * 2, xb, y); } cx.stroke();
      for (k = 0; k < n; k++) {
        xm = x0 + (x1 - x0) * (k + 0.5) / n; ym = y + sag; al = 0.55 + 0.45 * Math.sin(t / 260 + k * 1.7 + ph);
        cx.globalAlpha = al; cx.fillStyle = cols[(k + (ph | 0)) % 4]; cx.shadowColor = cols[(k + (ph | 0)) % 4]; cx.shadowBlur = 9; cx.beginPath(); cx.arc(xm, ym + 2, 2.8, 0, 7); cx.fill();
      }
      cx.globalAlpha = 1; cx.shadowBlur = 0;
    }
    function wagon(x0, dist, s, t, ph) {
      var L = 160, k;
      cx.fillStyle = "#141927"; rr(x0 + 8, -36, L - 16, 12, 3); cx.fill();
      cx.fillStyle = lin(-114, -32, [[0, "#3a78c6"], [0.5, "#245293"], [1, "#142f5f"]]); rr(x0, -114, L, 80, 9); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.16)"; rr(x0 + 6, -110, L - 12, 5, 3); cx.fill();
      cx.fillStyle = "#e0354f"; cx.fillRect(x0, -50, L, 5); cx.fillStyle = "#ffd56a"; cx.fillRect(x0, -45, L, 2);
      cx.fillStyle = "#142a4d"; rr(x0 - 5, -126, L + 10, 15, 8); cx.fill(); cx.fillStyle = "#f3f9ff"; rr(x0 - 3, -133, L + 6, 9, 5); cx.fill();
      cx.beginPath(); cx.arc(x0 + 38, -133, 7, Math.PI, 0); cx.arc(x0 + 82, -134, 9, Math.PI, 0); cx.arc(x0 + 124, -133, 6, Math.PI, 0); cx.fill();
      for (k = 0; k < 5; k++) {
        var wx = x0 + 11 + k * 29.5;
        cx.fillStyle = "#0f2347"; rr(wx - 2, -102, 24, 31, 6); cx.fill();
        cx.fillStyle = "#ffcf7a"; cx.shadowColor = "#ffb84a"; cx.shadowBlur = 14; rr(wx, -100, 20, 27, 5); cx.fill(); cx.shadowBlur = 0;
        cx.fillStyle = "rgba(196,48,70,.85)"; cx.beginPath(); cx.moveTo(wx, -100); cx.lineTo(wx + 20, -100); cx.lineTo(wx + 20, -92); cx.quadraticCurveTo(wx + 10, -86, wx, -92); cx.fill();
        cx.fillStyle = "#0f2347"; cx.fillRect(wx + 9, -100, 2, 27);
      }
      lights(x0 + 4, x0 + L - 4, -108, 5, 8, t, ph);
      cx.fillStyle = "#ffd56a"; cx.font = '800 9.5px "IBM Plex Sans",system-ui,sans-serif'; cx.textAlign = "center"; cx.fillText("EXPRESO POLAR", x0 + L / 2, -56);
      [x0 + 26, x0 + 46, x0 + L - 46, x0 + L - 26].forEach(function (w) { wheel(w, -12, 12, dist / (12 * s), true); });
    }
    function loco(t, dist, s, coal) {
      var k, g, ppx, ppy, aD = dist / (22 * s), R = 12;
      cx.fillStyle = "#141927"; rr(-100, -46, 98, 14, 3); cx.fill();
      cx.fillStyle = lin(-90, -42, [[0, "#3a78c6"], [0.55, "#245293"], [1, "#142f5f"]]); rr(-98, -90, 94, 48, 7); cx.fill();
      cx.fillStyle = "#0f2347"; rr(-101, -96, 100, 9, 4); cx.fill(); cx.fillStyle = "#e0354f"; cx.fillRect(-98, -54, 94, 4); cx.fillStyle = "#ffd56a"; cx.fillRect(-98, -50, 94, 2);
      cx.fillStyle = "rgba(255,255,255,.4)"; for (k = 0; k < 9; k++) { cx.beginPath(); cx.arc(-92 + k * 10.5, -62, 1.1, 0, 7); cx.fill(); }
      var lumps = Math.min(26, 4 + Math.floor(coal / 2));
      for (k = 0; k < lumps; k++) { var lx = -92 + rnd(k * 3) * 80, ly = -94 - rnd(k * 5) * Math.min(18, 4 + lumps * 0.6) * (1 - Math.abs(lx + 52) / 48); cx.fillStyle = k % 3 ? "#23262f" : "#343845"; cx.beginPath(); cx.arc(lx, ly, 4 + rnd(k) * 3, 0, 7); cx.fill(); cx.fillStyle = "rgba(255,255,255,.18)"; cx.beginPath(); cx.arc(lx - 1.5, ly - 1.5, 1.3, 0, 7); cx.fill(); }
      [-78, -50, -24].forEach(function (w) { wheel(w, -12, 12, dist / (12 * s), true); });
      cx.fillStyle = "#141927"; cx.fillRect(-6, -40, 10, 5);
      cx.fillStyle = "#141927"; rr(0, -47, 206, 15, 4); cx.fill(); cx.fillStyle = "#e0354f"; cx.fillRect(0, -49, 206, 3);
      cx.fillStyle = lin(-124, -46, [[0, "#3a78c6"], [0.5, "#245293"], [1, "#142f5f"]]); rr(0, -124, 58, 78, 4); cx.fill();
      cx.fillStyle = "#0f2347"; rr(10, -112, 36, 32, 7); cx.fill(); cx.fillStyle = "#ffcf7a"; cx.shadowColor = "#ffb84a"; cx.shadowBlur = 18; rr(13, -109, 30, 26, 5); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = "#0f2347"; cx.fillRect(27, -109, 2, 26); cx.fillStyle = "rgba(196,48,70,.85)"; cx.beginPath(); cx.moveTo(13, -109); cx.lineTo(43, -109); cx.lineTo(43, -101); cx.quadraticCurveTo(28, -94, 13, -101); cx.fill();
      cx.fillStyle = "#ffd56a"; cx.beginPath(); cx.arc(29, -64, 9, 0, 7); cx.fill(); cx.strokeStyle = "#a9791f"; cx.lineWidth = 1.5; cx.stroke(); cx.fillStyle = "#173a6e"; cx.font = '800 11px "Bricolage Grotesque",system-ui,sans-serif'; cx.textAlign = "center"; cx.fillText("25", 29, -60.2);
      cx.fillStyle = "#142a4d"; rr(-9, -135, 76, 13, 6); cx.fill(); cx.fillStyle = "#f3f9ff"; rr(-7, -142, 72, 9, 5); cx.fill(); cx.beginPath(); cx.arc(12, -142, 7, Math.PI, 0); cx.arc(40, -143, 9, Math.PI, 0); cx.fill();
      cx.fillStyle = "#1d2538"; rr(56, -57, 122, 6, 3); cx.fill();
      g = lin(-104, -50, [[0, "#7db4f2"], [0.2, "#3f7fcf"], [0.62, "#245293"], [1, "#10285a"]]); cx.fillStyle = g; rr(56, -104, 128, 54, 24); cx.fill();
      cx.fillStyle = "rgba(255,255,255,.22)"; rr(66, -99, 100, 6, 3); cx.fill();
      [80, 108, 136].forEach(function (x) { cx.fillStyle = lin(-104, -50, [[0, "#ffe9a0"], [0.5, "#e7b441"], [1, "#9c6e17"]]); cx.fillRect(x, -103, 6, 52); });
      cx.fillStyle = "#e7b441"; rr(90, -112, 22, 10, 3); cx.fill(); cx.fillStyle = "#3f7fcf"; cx.beginPath(); cx.arc(101, -112, 11, Math.PI, 0); cx.fill(); cx.fillStyle = "rgba(255,255,255,.35)"; cx.beginPath(); cx.arc(97, -117, 4, Math.PI, 0); cx.fill(); cx.fillStyle = "#ffd56a"; rr(97, -128, 8, 8, 2); cx.fill(); cx.fillRect(100, -122, 2, 6);
      cx.fillStyle = "#3f7fcf"; cx.beginPath(); cx.arc(126, -104, 8, Math.PI, 0); cx.fill(); cx.fillStyle = "#e7b441"; rr(121, -113, 10, 4, 2); cx.fill();
      cx.fillStyle = "#171c2a"; cx.beginPath(); cx.moveTo(150, -102); cx.lineTo(152, -126); cx.lineTo(143, -146); cx.lineTo(177, -146); cx.lineTo(168, -126); cx.lineTo(170, -102); cx.closePath(); cx.fill();
      cx.fillStyle = "#2c3550"; cx.beginPath(); cx.moveTo(156, -126); cx.lineTo(150, -145); cx.lineTo(158, -145); cx.lineTo(160, -126); cx.fill();
      cx.fillStyle = "#e7b441"; rr(141, -149, 38, 5, 2.5); cx.fill(); cx.fillStyle = "#f3f9ff"; rr(144, -155, 32, 7, 4); cx.fill();
      cx.fillStyle = lin(-104, -50, [[0, "#2a3248"], [1, "#0e1220"]]); rr(172, -102, 26, 52, 8); cx.fill(); cx.fillStyle = "#e7b441"; cx.fillRect(172, -102, 3, 52); cx.fillRect(193, -96, 3, 40);
      cx.fillStyle = "#cfe3f5"; cx.beginPath(); cx.arc(184, -76, 11, 0, 7); cx.fill(); cx.fillStyle = "#2f7a4f"; cx.beginPath(); cx.arc(184, -76, 12, 0, 7); cx.arc(184, -76, 7, 0, 7, true); cx.fill("evenodd");
      cx.fillStyle = "#e0354f"; [[-5, -4], [5, -6], [0, 6], [-8, 3]].forEach(function (q) { cx.beginPath(); cx.arc(184 + q[0], -76 + q[1], 1.9, 0, 7); cx.fill(); });
      cx.fillStyle = "#e0354f"; cx.beginPath(); cx.moveTo(184, -87); cx.lineTo(178, -92); cx.lineTo(178, -83); cx.closePath(); cx.fill(); cx.beginPath(); cx.moveTo(184, -87); cx.lineTo(190, -92); cx.lineTo(190, -83); cx.closePath(); cx.fill();
      cx.fillStyle = "#171c2a"; rr(186, -112, 20, 18, 5); cx.fill(); cx.fillStyle = "#e7b441"; cx.fillRect(186, -112, 20, 3);
      cx.fillStyle = "#fff8d6"; cx.shadowColor = "#fff0b0"; cx.shadowBlur = 26; cx.beginPath(); cx.ellipse(206, -102, 4, 7, 0, 0, 7); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = "#2a3346"; rr(148, -62, 42, 20, 6); cx.fill(); cx.fillStyle = "#6f86a8"; cx.fillRect(186, -62, 4, 20); cx.fillRect(150, -62, 3, 20);
      var gradC = lin(-52, -2, [[0, "#d9e6f4"], [1, "#8fa6c4"]]); cx.fillStyle = gradC; cx.beginPath(); cx.moveTo(194, -48); cx.lineTo(232, -4); cx.lineTo(190, -4); cx.closePath(); cx.fill();
      cx.strokeStyle = "#e0354f"; cx.lineWidth = 3; for (k = 0; k < 3; k++) { cx.beginPath(); cx.moveTo(197 + k * 9, -42 + k * 12); cx.lineTo(194 + k * 4, -5); cx.stroke(); }
      cx.strokeStyle = "#7f97ba"; cx.lineWidth = 1.4; cx.beginPath(); cx.moveTo(190, -40); cx.lineTo(228, -6); cx.stroke();
      var xs = [66, 110, 154]; xs.forEach(function (x) { wheel(x, -22, 22, aD, false); });
      wheel(26, -13, 13, dist / (13 * s), true); wheel(188, -11, 11, dist / (11 * s), true);
      cx.strokeStyle = "#e3edf8"; cx.lineCap = "round"; cx.lineWidth = 5;
      ppx = 110 + Math.cos(aD) * R; ppy = -22 + Math.sin(aD) * R;
      cx.beginPath(); cx.moveTo(66 + Math.cos(aD) * R, ppy); cx.lineTo(154 + Math.cos(aD) * R, ppy); cx.stroke();
      var xc = ppx + Math.sqrt(Math.max(0, 70 * 70 - (ppy + 54) * (ppy + 54)));
      cx.lineWidth = 4; cx.beginPath(); cx.moveTo(ppx, ppy); cx.lineTo(xc, -54); cx.stroke();
      cx.lineWidth = 2.5; cx.strokeStyle = "#b9cde3"; cx.beginPath(); cx.moveTo(xc, -54); cx.lineTo(160, -54); cx.stroke();
      cx.fillStyle = "#e3edf8"; rr(xc - 5, -58, 10, 8, 2); cx.fill();
      cx.fillStyle = "#ffd56a"; cx.beginPath(); cx.arc(ppx, ppy, 3, 0, 7); cx.fill();
      lights(62, 178, -92, 6, 5, t, 2);
    }
    function train(fx, gy, s, dist, t, moving, coal) {
      var bob = moving ? Math.sin(t / 45) * 0.7 : 0;
      cx.save(); cx.translate(fx - 206 * s, gy + bob); cx.scale(s, s);
      wagon(-440, dist, s, t, 0); wagon(-272, dist, s, t, 1); cx.fillStyle = "#141927"; cx.fillRect(-282, -40, 12, 5); cx.fillRect(-112, -40, 14, 5);
      loco(t, dist, s, coal);
      cx.restore();
      var lx2 = fx + 0 * s, ly2 = gy - 102 * s + bob; cx.save(); cx.globalCompositeOperation = "lighter";
      var lg = cx.createLinearGradient(lx2, 0, lx2 + 260 * s, 0); lg.addColorStop(0, "rgba(255,240,190,.30)"); lg.addColorStop(1, "rgba(255,240,190,0)"); cx.fillStyle = lg;
      cx.beginPath(); cx.moveTo(lx2, ly2 - 3); cx.lineTo(lx2 + 300 * s, ly2 - 50 * s); cx.lineTo(lx2 + 300 * s, ly2 + 60 * s); cx.lineTo(lx2, ly2 + 3); cx.closePath(); cx.fill(); cx.restore();
    }
    return function (cv) {
      var my = ++tok, last = 0;
      cx = cv.getContext("2d");
      function size() { dpr = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth || 360; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      size();
      function frame(now) {
        if (my !== tok || !cv.isConnected) return;
        requestAnimationFrame(frame);
        var calm = calmOn(); if (now - last < (calm ? 500 : 33) || document.hidden) return;
        var dt = Math.min(100, last ? now - last : 33); last = now; cx = cv.getContext("2d"); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (cv.clientWidth && cv.clientWidth !== W) size();
        var m = getMax(), o = nvS(m), r = o.run, run = !!r && nvProg(r) < 1;
        var s = Math.max(0.72, Math.min(1.05, W / 430)), fx = W * 0.5, gy = H * 0.82, TB = 2.6;
        var key = r ? r.i : 0;
        if (now - lastSeen > 3000) { seen = key; oldIdx = -1; rampT = -1e9; }
        else if (key !== seen) { if (key && !seen) { oldIdx = o.st; trav = 0; rampT = now; } seen = key; }
        lastSeen = now;
        var scroll = 0, dist = 0, v = r ? nvSpeed(r) : 1, spd = (20 + 45 * v) * s, rem = 0;
        if (run && !calm) {
          rem = nvRemMs(r) / 1000; scroll = spd * Math.min(1, rem / TB); dist = rem < TB ? spd * rem * rem / (2 * TB) : spd * (rem - TB / 2);
          var up = Math.min(1, (now - rampT) / 2200); scroll *= up * up * (3 - 2 * up);
        }
        cam += scroll * dt / 1000; trav += scroll * dt / 1000;
        sky(now); ridge(0.06, H * 0.62, 95, "#18305c", 0.35, 1); ridge(0.14, H * 0.70, 70, "#1f3f73", 0.45, 1.6);
        pines(0.32, 38, H * 0.74, 26, 52, "#132c55", "rgba(230,245,255,.55)", 11); pines(0.6, 64, H * 0.80, 50, 96, "#0d2145", "rgba(240,250,255,.8)", 37); ground(gy);
        if (!r) station(fx, gy, s, o.st, now);
        else if (r && !run) station(fx, gy, s, r.i, now);
        else { if (oldIdx >= 0) { station(fx - trav, gy, s, oldIdx, now); if (fx - trav < -800 * s) oldIdx = -1; } if (rem < 30) station(fx + dist, gy, s, r.i, now); }
        puffT -= dt; var moving = scroll > 4, chx = fx - 48 * s, chy = gy - 155 * s, q, p, u, al, g2, k2;
        if (puffT <= 0) {
          puffT = moving ? Math.max(75, 230 - scroll * 1.1) : 650; var big = moving ? 1 : 0.7;
          smoke.push({ k: 0, sx: (Math.random() - 0.5) * 4 * s, y: chy, r0: 7 * s, r1: (36 + Math.random() * 20) * s * big, a0: moving ? 0.95 : 0.8, vy: -(0.55 + Math.random() * 0.35) * (moving ? 0.8 : 1), vx: (Math.random() - 0.5) * 0.25, age: 0, life: moving ? 2300 + Math.random() * 800 : 3600 + Math.random() * 900 });
          if (moving && Math.random() < 0.35 && smoke.length < 90) smoke.push({ k: 2, sx: (Math.random() - 0.5) * 8 * s, y: chy + 4 * s, r0: 1.6, r1: 0.6, a0: 1, vy: -(1 + Math.random() * 1.2), vx: -(0.6 + Math.random() * 1.2), age: 0, life: 650 + Math.random() * 450 });
        }
        if (moving) { stT -= dt; if (stT <= 0) { stT = Math.max(110, 330 - scroll * 1.2); smoke.push({ k: 1, sx: 20 * s, y: gy - 38 * s, r0: 3 * s, r1: 13 * s, a0: 0.5, vy: 0.1, vx: -0.15, age: 0, life: 700, ox: 1 }); } }
        for (q = smoke.length - 1; q >= 0; q--) {
          p = smoke[q]; p.age += dt; u = p.age / p.life; if (u >= 1) { smoke.splice(q, 1); continue; }
          p.y += p.vy * dt / 16; if (p.k !== 2) p.vy *= 0.997; else p.vy += 0.03 * dt / 16;
          p.sx += (p.vx - 0.22 - Math.sin(p.age / 380 + q) * 0.12) * dt / 16 - scroll * 0.6 * dt / 1000;
          var rr2 = p.r0 + (p.r1 - p.r0) * (1 - (1 - u) * (1 - u)); al = p.a0 * Math.pow(1 - u, 1.1);
          if (p.k === 2) { cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = "rgba(255," + (150 + Math.floor(80 * u)) + ",70," + (al * 0.9).toFixed(3) + ")"; cx.beginPath(); cx.arc(chx + p.sx, p.y, Math.max(0.4, rr2), 0, 7); cx.fill(); cx.restore(); continue; }
          var gx = (p.k === 1 ? fx - 206 * s + 150 * s : chx) + (p.k === 1 ? p.sx - 20 * s : p.sx), tone = p.k === 1 ? 235 : Math.floor(185 + 55 * Math.min(1, u * 2.2));
          g2 = cx.createRadialGradient(gx, p.y, 0, gx, p.y, rr2);
          g2.addColorStop(0, "rgba(" + tone + "," + (tone + 10) + "," + Math.min(255, tone + 24) + "," + al.toFixed(3) + ")"); g2.addColorStop(0.55, "rgba(" + (tone + 8) + "," + (tone + 16) + ",255," + (al * 0.55).toFixed(3) + ")"); g2.addColorStop(1, "rgba(240,248,255,0)");
          cx.fillStyle = g2; cx.beginPath(); cx.arc(gx, p.y, rr2, 0, 7); cx.fill();
        }
        train(fx, gy, s, cam, now, moving, o.coal);
        drift(gy);
        cx.fillStyle = "rgba(255,255,255,.85)";
        snow.forEach(function (f) { f.y += f.v * dt / 16 / H * 3; f.x -= (scroll * 0.9 / W + 0.0004) * dt / 16 * f.r * (scroll ? 1 : 1); if (f.y > 1) f.y = 0; if (f.x < 0) f.x += 1; cx.beginPath(); cx.arc(f.x * W, f.y * H, f.r, 0, 7); cx.fill(); });
      }
      requestAnimationFrame(frame);
    };
  })();
