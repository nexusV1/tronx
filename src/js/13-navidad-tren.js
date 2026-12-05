  /* ---------- Marco Regalos de Navidad: nieve que se acumula sobre las cajas y el viento la sopla ---------- */
  FR_LIST.push({ id: "nv_esc", n: "Regalos de Navidad", r: "Legendario", p: 0, cl: 1, c: "#ffd25a", zt: 1, f: function () {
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
    function E(cx, cy, rx, ry, f) { return '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="' + f + '"/>'; }
    function mound(cx, cy, tw, dy, bx, by, brx, bry, t0, sw) {
      var st = function (c, body, dl, wv) { return '<g class="nv-s ' + c + '" style="--d:' + dl.toFixed(2) + "s;--w:" + wv.toFixed(2) + 's">' + body + "</g>"; };
      var s1 = E(cx, cy + 0.9, tw / 2 + 0.9, dy / 2 + 1.5, "#cfe3f6") + E(cx, cy + 0.1, tw / 2 + 0.4, dy / 2 + 1.1, "#edf6ff")
        + E(cx - tw * 0.28, cy + dy / 2 + 1.6, 1.3, 1.9, "#f6fbff") + E(cx + tw * 0.12, cy + dy / 2 + 2.2, 1.5, 2.4, "#f6fbff") + E(cx + tw * 0.36, cy + dy / 2 + 1.5, 1.2, 1.6, "#f6fbff");
      var s2 = E(cx, cy - 1.2, tw / 2, dy / 2 + 2.8, "url(#sn)") + E(cx - tw * 0.22, cy - 0.4, tw * 0.28, dy / 2 + 2, "url(#sn)") + E(cx + tw * 0.24, cy - 0.2, tw * 0.26, dy / 2 + 1.8, "url(#sn)");
      var s3 = E(cx - tw * 0.1, cy - 3.2, tw * 0.3, 2.4, "#fff") + E(cx + tw * 0.18, cy - 2.6, tw * 0.22, 2, "#fff") + E(bx, by - 1.2, brx, bry, "#fff") + E(bx - brx * 0.3, by - 2.4, brx * 0.55, bry * 0.7, "#fff");
      return st("nv-s1", s1, t0 * 2, sw + 0.7) + st("nv-s2", s2, t0 * 2 + 4.6, sw + 0.35) + st("nv-s3", s3, t0 * 2 + 9.6, sw);
    }
    var snowcaps = mound(54.5, 141.8, 15, 2.8, 54.5, 138.8, 4.6, 2.8, 2.0, 0.2) + mound(109.2, 138.9, 16.4, 3.1, 109.2, 135.6, 5, 3, 0.8, 0.8) + mound(75.6, 132.8, 25.2, 4.3, 75.6, 128.6, 6.4, 3.6, 0, 0.5) + mound(74.9, 124.2, 13, 2.4, 74.9, 121.4, 4.2, 2.6, 3.2, 0.3);
    var gust = '<g class="nv-gust">', k2;
    for (k2 = 0; k2 < 34; k2++) gust += '<circle cx="' + (52 + ps(k2 + 1) * 62).toFixed(1) + '" cy="' + (121 + ps(k2 + 4) * 17).toFixed(1) + '" r="' + (0.7 + ps(k2 + 8) * 1.1).toFixed(1) + '" fill="#fff" style="--dx:' + (50 + ps(k2 + 2) * 60).toFixed(0) + "px;--dy:" + (-(4 + ps(k2 + 6) * 30)).toFixed(0) + "px;--g:" + (0.15 + ps(k2 + 3) * 1.8).toFixed(2) + 's"/>';
    gust += "</g>";
    var sw = '<g class="nv-swg"><path class="nv-sw" d="M38 124 Q58 117 78 123 T124 119" style="--g:.1s"/><path class="nv-sw" d="M40 132 Q64 126 84 131 T126 128" style="--g:.45s"/><path class="nv-sw" d="M42 118 Q66 112 90 117 T128 112" style="--g:.8s"/><path class="nv-sw" d="M44 137 Q70 132 92 136 T126 134" style="--g:.3s"/></g>';
    var fall = '<g class="nv-fall">', gl = '<g class="nv-glg">';
    for (k2 = 0; k2 < 16; k2++) fall += '<circle cx="' + (50 + ps(k2 + 11) * 64).toFixed(1) + '" cy="' + (109 + ps(k2 + 13) * 8).toFixed(1) + '" r="' + (0.8 + ps(k2 + 15) * 0.9).toFixed(1) + '" fill="#fff" style="--g:' + (ps(k2 + 17) * 12).toFixed(2) + "s;--t:" + (3 + ps(k2 + 19) * 1.6).toFixed(2) + "s;--fx:" + ((ps(k2 + 21) - 0.5) * 10).toFixed(1) + 'px"/>';
    [].forEach(function (q, i) { gl += '<path class="nv-gl" d="M' + q[0] + " " + (q[1] - 2.6) + " L" + (q[0] + 0.6) + " " + (q[1] - 0.6) + " L" + (q[0] + 2.6) + " " + q[1] + " L" + (q[0] + 0.6) + " " + (q[1] + 0.6) + " L" + q[0] + " " + (q[1] + 2.6) + " L" + (q[0] - 0.6) + " " + (q[1] + 0.6) + " L" + (q[0] - 2.6) + " " + q[1] + " L" + (q[0] - 0.6) + " " + (q[1] - 0.6) + 'Z" fill="#fff" style="--g:' + (25 + i * 1.7).toFixed(1) + 's"/>'; });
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

  function nvSnowWait(minMin) { return Math.min(240, minMin + -Math.log(1 - Math.random()) * 55) * 60000; }
  function nvSnowNext(minMin) { setTimeout(nvSnowRun, nvSnowWait(minMin)); }
  function nvSnowRun() {
    var b = document.body;
    if (document.hidden || calmOn() || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) { setTimeout(nvSnowRun, 120000); return; }
    b.classList.add("nv-sn-grow");
    setTimeout(function () {
      b.classList.remove("nv-sn-grow"); b.classList.add("nv-sn-wind");
      setTimeout(function () { b.classList.remove("nv-sn-wind"); nvSnowNext(10); }, 3600);
    }, 36000);
  }
  nvSnowNext(1);
