  /* ---------- Tronx Games · Word Battle (beta) ----------
   * Duelo contra la IA: las dos partes reciben las mismas 10 letras y arman una palabra válida en español.
   * Gana la más larga; si empatan, gana quien la completó primero.
   * El diccionario (js/wb-dict.js) se carga solo la primera vez que se abre el juego. */
  var WB_N = 10, WB_LS = "tronx.wb.level";
  /* tiempo de la partida: 60 s para una palabra y 15 s más por cada palabra extra */
  function wbDur(n) { return 60000 + (n - 1) * 15000; }
  var wbD = null, wbLoading = false, wbFailed = false, wbG = null, wbLevel = "normal", wbWins = { me: 0, ai: 0 }, wbTick = 0, wbTimers = [], wbRaf = 0, wbOpenNow = false;
  /* partida de WB_ROUNDS rondas (wbM) y rachas. Las estadísticas (wbSt) se guardan en el dispositivo */
  var WB_ROUNDS = 3, WB_STK = "tronx.wb.stats", WB_FAST = 12000, WB_FAST1 = 18000;
  var wbM = null, wbSp = 0, wbRecW = false, wbRecS = false, wbSt = { bw: 0, bs: 0, cw: 0, tw: 0, tm: 0 };
  try {
    var wbRaw = JSON.parse(localStorage.getItem(WB_STK) || "null");
    if (wbRaw && typeof wbRaw === "object") Object.keys(wbSt).forEach(function (k) { if (isFinite(wbRaw[k]) && wbRaw[k] >= 0) wbSt[k] = Math.floor(wbRaw[k]); });
  } catch (e) { /* sin almacenamiento */ }
  try { var wbSaved = localStorage.getItem(WB_LS); if (wbSaved === "easy" || wbSaved === "normal" || wbSaved === "hard") wbLevel = wbSaved; } catch (e) { /* sin almacenamiento */ }

  /* ----- sonidos (sintetizados, sin archivos). Respetan el ajuste de sonido de la app y tienen su propio botón ----- */
  var wbAC = null, wbMute = false;
  try { wbMute = localStorage.getItem("tronx.wb.mute") === "1"; } catch (e) { /* sin almacenamiento */ }
  function wbSndOn() { return !wbMute && (!window.TronxSound || window.TronxSound.isEnabled()); }
  function wbAudio() {
    if (!wbAC) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; try { wbAC = new AC(); } catch (e) { return null; } }
    if (wbAC.state === "suspended") wbAC.resume();
    return wbAC;
  }
  /* una nota: frecuencia, duración (s), tipo de onda, volumen, retraso (s) y glissando opcional */
  function wbNote(f, d, type, vol, at, to) {
    if (!wbSndOn()) return; var ac = wbAudio(); if (!ac) return;
    var t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.06, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.03);
  }
  var WB_SND = {
    pick: function () { wbNote(620, 0.07, "sine", 0.07, 0, 760); },
    drop: function () { wbNote(460, 0.06, "sine", 0.06, 0, 360); },
    deal: function (i) { wbNote(520 + i * 38, 0.05, "triangle", 0.035, i * 0.045); },
    bad: function () { wbNote(190, 0.11, "square", 0.045, 0); wbNote(160, 0.14, "square", 0.045, 0.13); },
    lock: function () { [523, 659, 784].forEach(function (f, i) { wbNote(f, 0.14, "triangle", 0.06, i * 0.07); }); },
    ai: function () { wbNote(880, 0.09, "sine", 0.045, 0); wbNote(1175, 0.12, "sine", 0.04, 0.08); },
    tick: function (hi) { wbNote(hi ? 1320 : 990, 0.04, "square", 0.03, 0); },
    win: function () { [523, 659, 784, 1047].forEach(function (f, i) { wbNote(f, 0.22, "triangle", 0.07, i * 0.1); }); wbNote(1047, 0.5, "sine", 0.05, 0.42); },
    lose: function () { wbNote(392, 0.25, "triangle", 0.06, 0, 330); wbNote(294, 0.4, "triangle", 0.06, 0.24, 240); },
    rtick: function (v) { wbNote(1500 + (v || 0) * 40, 0.025, "square", 0.028, 0); wbNote(240, 0.03, "triangle", 0.05, 0); },
    rcount: function (last) { wbNote(last ? 880 : 660, 0.1, "sine", 0.06, 0, last ? 1180 : 720); },
    round: function () { [392, 523, 659].forEach(function (f, i) { wbNote(f, 0.22, "triangle", 0.055, i * 0.09); }); wbNote(784, 0.5, "sine", 0.045, 0.3); },
    streak: function (n) { var b = 600 + Math.min(n, 20) * 18; [0, 4, 7].forEach(function (st, i) { wbNote(b * Math.pow(2, st / 12), 0.16, "triangle", 0.055, i * 0.06); }); },
    record: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { wbNote(f, 0.3, "triangle", 0.06, i * 0.07); }); wbNote(1568, 0.7, "sine", 0.045, 0.4); },
    rstart: function () { wbNote(300, 0.5, "sawtooth", 0.035, 0, 900); },
    rstop: function () { wbNote(110, 0.4, "sine", 0.16, 0, 60); [523, 659, 784, 1047].forEach(function (f, i) { wbNote(f, 0.5, "triangle", 0.06, 0.04 + i * 0.06); }); wbNote(1568, 0.7, "sine", 0.04, 0.3); },
    draw: function () { wbNote(440, 0.18, "triangle", 0.055, 0); wbNote(440, 0.18, "triangle", 0.055, 0.2); }
  };
  function wbSndUI() { var b = $("wbSnd"); b.setAttribute("aria-pressed", wbSndOn() ? "true" : "false"); b.classList.toggle("off", !wbSndOn()); }

  /* ----- diccionario ----- */
  function wbIdx(c) { return c === 241 ? 26 : c - 97; }
  function wbLoad(cb) {
    if (wbD) { cb(true); return; }
    if (wbLoading) return;
    wbLoading = true; wbFailed = false;
    function build() {
      var D = window.__WB_DICT; if (!D) { wbLoading = false; wbFailed = true; cb(false); return; }
      var words = D.all.split(" "), n = words.length, masks = new Int32Array(n), tier = new Uint8Array(n);
      var easy = D.easy.split(" "), mid = D.mid.split(" "), i = 0, ei = 0, mi = 0;  /* las tres listas están ordenadas: "fáciles" y "medias" se recorren en paralelo, sin crear conjuntos */
      window.__WB_DICT = null;
      (function chunk() {
        var end = Math.min(n, i + 50000);
        for (; i < end; i++) {
          var w = words[i], m = 0;
          for (var c = 0; c < w.length; c++) m |= 1 << wbIdx(w.charCodeAt(c));
          masks[i] = m; if (w === easy[ei]) { tier[i] = 1; ei++; } else if (w === mid[mi]) { tier[i] = 2; mi++; } else tier[i] = 3;
        }
        if (i < n) { setTimeout(chunk, 0); return; }
        wbD = { words: words, masks: masks, tier: tier }; wbLoading = false; cb(true);
      })();
    }
    if (window.__WB_DICT) { setTimeout(build, 30); return; }
    var sc = document.createElement("script"); sc.src = "js/wb-dict.js";
    sc.onload = function () { setTimeout(build, 30); };
    sc.onerror = function () { wbLoading = false; wbFailed = true; cb(false); };
    document.head.appendChild(sc);
  }
  /* búsqueda binaria en la lista ordenada */
  function wbIsWord(w) {
    var a = wbD.words, lo = 0, hi = a.length - 1;
    while (lo <= hi) { var mid = (lo + hi) >> 1, v = a[mid]; if (v === w) return true; if (v < w) lo = mid + 1; else hi = mid - 1; }
    return false;
  }

  /* ----- reparto de letras y búsqueda de palabras posibles ----- */
  var WB_V = [["a", 12.5], ["e", 13.7], ["o", 8.7], ["i", 6.2], ["u", 3.9]];
  var WB_C = [["s", 8], ["n", 6.7], ["r", 6.9], ["l", 5], ["d", 5.9], ["t", 4.6], ["c", 4.7], ["m", 3.2], ["p", 2.5], ["b", 1.4], ["h", 1.2], ["g", 1], ["v", 0.9], ["y", 0.8], ["f", 0.7], ["j", 0.4], ["z", 0.4], ["q", 0.3], ["ñ", 0.25]];
  function wbPick(tab) {
    var t = 0, i; for (i = 0; i < tab.length; i++) t += tab[i][1];
    var r = Math.random() * t; for (i = 0; i < tab.length; i++) { r -= tab[i][1]; if (r <= 0) return tab[i][0]; }
    return tab[0][0];
  }
  function wbShuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function wbCount(a, ch) { var n = 0; for (var i = 0; i < a.length; i++) if (a[i] === ch) n++; return n; }
  function wbDealLetters() {
    var L = [], nv = 4 + (Math.random() < 0.5 ? 1 : 0), g = 0;
    while (L.length < nv) { var v = wbPick(WB_V); if (wbCount(L, v) < 2) L.push(v); }
    while (L.length < WB_N && g++ < 200) {
      var c = wbPick(WB_C);
      if (wbCount(L, c) >= (c === "s" || c === "n" || c === "r" || c === "l" ? 2 : 1)) continue;
      if (c === "q" && L.indexOf("u") < 0) continue;
      L.push(c);
    }
    while (L.length < WB_N) L.push("s");
    return wbShuffle(L);
  }
  /* todas las palabras que se pueden armar con esas letras, agrupadas por cantidad de letras */
  function wbSolve(letters) {
    var cnt = new Int8Array(27), tm = 0, by = [], i, k;
    for (i = 0; i <= WB_N; i++) by.push([]);
    for (i = 0; i < letters.length; i++) { k = wbIdx(letters[i].charCodeAt(0)); cnt[k]++; tm |= 1 << k; }
    var inv = ~tm, tmp = new Int8Array(27), words = wbD.words, masks = wbD.masks, best = 0;
    for (i = 0; i < words.length; i++) {
      if (masks[i] & inv) continue;
      var w = words[i], ok = true; tmp.set(cnt);
      for (k = 0; k < w.length; k++) { if (--tmp[wbIdx(w.charCodeAt(k))] < 0) { ok = false; break; } }
      if (ok) { by[w.length].push(i); if (w.length > best) best = w.length; }
    }
    return { by: by, best: best };
  }
  function wbRand(a, b) { return a + Math.random() * (b - a); }
  function wbFrom(sol, maxTier, len) {
    var out = [], arr = sol.by[len] || [];
    for (var i = 0; i < arr.length; i++) if (wbD.tier[arr[i]] <= maxTier) out.push(arr[i]);
    return out;
  }
  /* la IA elige palabra y tiempo de respuesta según la dificultad. Usa palabras de uso común y un largo
     parecido al que podría lograr una persona: Fácil 4-5 letras, Normal 6-7, Difícil 8-9 */
  function wbLongest(sol, maxTier) { for (var len = WB_N; len >= 3; len--) if (wbFrom(sol, maxTier, len).length) return len; return 0; }
  function wbFree(sol, maxTier, len, used) {
    var out = [], arr = sol.by[len] || [], i;
    for (i = 0; i < arr.length; i++) if (wbD.tier[arr[i]] <= maxTier && !used[arr[i]]) out.push(arr[i]);
    return out;
  }
  function wbCountWords(sol) { var n = 0; for (var len = 3; len <= WB_N; len++) n += (sol.by[len] || []).length; return n; }
  /* la IA arma `need` palabras distintas, con el largo propio de cada nivel, y un momento de finalización para cada una */
  function wbPlan(sol, level, need) {
    var maxTier = level === "easy" ? 1 : 2, top = wbLongest(sol, maxTier), used = {}, words = [], i, d, c, t, len;
    if (!top) { maxTier = 3; top = wbLongest(sol, 3); }
    var span = level === "easy" ? [4, 5] : level === "normal" ? [6, 7] : [8, 9], tiers = [maxTier, 3];
    for (i = 0; i < need; i++) {
      var target = Math.max(3, Math.min(top, span[0] + Math.floor(Math.random() * (span[1] - span[0] + 1)))), pick = -1;
      for (t = 0; t < 2 && pick < 0; t++) {
        for (d = 0; d <= WB_N && pick < 0; d++) {
          for (c = 0; c < 2 && pick < 0; c++) {
            len = c ? target + d : target - d; if (len < 3 || len > WB_N) continue;
            var pool = wbFree(sol, tiers[t], len, used);
            if (pool.length) pick = pool[Math.floor(Math.random() * pool.length)];
          }
        }
      }
      if (pick < 0) break;
      used[pick] = 1; words.push(wbD.words[pick]);
    }
    /* la primera palabra tarda lo que tardaba antes; cada una de las siguientes, un tramo más corto */
    var first = level === "easy" ? [24000, 46000] : level === "normal" ? [14000, 34000] : [9000, 24000];
    var per = level === "easy" ? [13000, 22000] : level === "normal" ? [9000, 15000] : [6000, 10000];
    var at = [], tm = wbRand(first[0], first[1]) + (words[0].length - 5) * 900;
    at.push(tm);
    for (i = 1; i < words.length; i++) { tm += wbRand(per[0], per[1]) + (words[i].length - 5) * 600; at.push(tm); }
    var limit = need === 1 ? 52000 : wbDur(need) * 0.86, k = tm > limit ? limit / tm : 1;
    at = at.map(function (x) { return Math.round(Math.max(5000, x * k)); });
    return { words: words, at: at, n: 0, done: false, time: at[at.length - 1] };
  }
  /* la mejor palabra posible (entre las más largas, la más común) */
  function wbBestWord(sol, forceAll) {
    var cb = 0, len, i;
    for (len = WB_N; len >= 3; len--) if (wbFrom(sol, 2, len).length) { cb = len; break; }
    var use = !forceAll && cb && cb >= sol.best - 1 ? cb : sol.best, arr = sol.by[use] || [], pick = arr[0];
    for (i = 0; i < arr.length; i++) if (wbD.tier[arr[i]] < wbD.tier[pick]) pick = arr[i];
    return pick == null ? "" : wbD.words[pick];
  }

  /* otras palabras largas que también se podían armar (de uso común), para aprender */
  function wbOthers(sol, skip, max) {
    var out = [], seen = {}, len, i, arr; skip.forEach(function (w) { seen[w] = 1; });
    for (len = sol.best; len >= 4 && out.length < max; len--) {
      arr = sol.by[len] || [];
      for (i = 0; i < arr.length && out.length < max; i++) {
        var w = wbD.words[arr[i]]; if (wbD.tier[arr[i]] <= 2 && !seen[w]) { seen[w] = 1; out.push(w); }
      }
    }
    return out;
  }
  /* ----- pantalla ----- */
  function wbShow(name) {
    $("wbStart").hidden = name !== "start"; $("wbRoul").hidden = name !== "roul"; $("wbGame").hidden = name === "start" || name === "roul" || name === "trans" || name === "fin"; $("wbRes").hidden = name !== "res";
    $("wbTrans").hidden = name !== "trans"; $("wbFin").hidden = name !== "fin";
    $("wb").classList.toggle("ended", name === "res" || name === "fin");
  }
  function wbClearTimers() { wbTimers.forEach(clearTimeout); wbTimers = []; clearInterval(wbTick); wbTick = 0; if (wbRaf) { cancelAnimationFrame(wbRaf); wbRaf = 0; } }
  function wbLater(fn, ms) { var t = setTimeout(fn, ms); wbTimers.push(t); return t; }
  function wbBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sin vibración */ } }
  function wbFmt(ms) { return (ms / 1000).toFixed(1).replace(".", ",") + " s"; }
  function wbLevelUI() {
    $("wbLevel").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === wbLevel ? "true" : "false"); });
  }
  function wbStartUI() {
    var ready = !!wbD, b = $("wbPlay");
    b.disabled = !ready && !wbFailed; $("wbPlayTx").textContent = ready ? "Jugar" : wbFailed ? "No se pudo cargar · Reintentar" : "Cargando diccionario…";
    var s = $("wbScore0"); s.hidden = !(wbWins.me || wbWins.ai);
    s.textContent = "Partidas de esta sesión · Tú " + wbWins.me + " – " + wbWins.ai + " IA";
    wbLevelUI();
    var st = $("wbStats"); st.hidden = !wbSt.tw;
    if (wbSt.tw) { $("wbSt1").textContent = wbSt.bw; $("wbSt2").textContent = wbSt.bs; $("wbSt3").textContent = wbSt.tw; $("wbSt4").textContent = wbFmtWpm(); }
  }
  function wbOpen() {
    if (!$("wb").hidden) return;
    var p = getProfile();
    $("wbMeName").textContent = (p.name || "Jugador").slice(0, 14);
    try { paintAvatar($("wbMeAv"), p); } catch (e) { $("wbMeAv").textContent = (p.name || "T").charAt(0).toUpperCase(); }
    wbWins = { me: 0, ai: 0 }; wbM = null;
    wbSkin("clasico"); wbSndUI();
    wbShow("start"); wbStartUI(); $("wb").hidden = false; wbOpenNow = true; pushLayer("wordbattle");
    if (!wbD) wbLoad(function () { if (wbOpenNow) wbStartUI(); });
  }
  function wbStop() { wbClearTimers(); wbMatch.tok = null; wbG = null; wbM = null; wbOpenNow = false; }
  registerLayer("wordbattle", function () { wbStop(); $("wb").hidden = true; });

  /* ----- partida ----- */
  /* ----- skins: cada una es solo un conjunto de variables de estilo (ver .wb en 12-word-battle.css) ----- */
  var WB_SKINS = { clasico: {} };
  function wbSkin(id) {
    var box = $("wb"), sk = WB_SKINS[id] || WB_SKINS.clasico;
    box.dataset.skin = WB_SKINS[id] ? id : "clasico";
    Object.keys(sk).forEach(function (k) { box.style.setProperty(k, sk[k]); });
  }
  /* vuelo en 3D de una ficha: se levanta, gira en perspectiva y aterriza con un pequeño rebote */
  function wbFly(t, up, slotEl) {
    var lf = t.el.querySelector(".lift"), sh = t.el.querySelector(".sh"); if (!lf || !lf.animate) return;
    var ry = (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 12), rise = up ? 34 : 22;
    t.el.style.zIndex = 6; clearTimeout(t.zT); t.zT = setTimeout(function () { t.el.style.zIndex = ""; wbLayoutZ(t); }, 520);
    lf.animate([
      { transform: "translateY(0) translateZ(0) rotateX(0) rotateY(0) scale(1)" },
      { transform: "translateY(-" + rise + "px) translateZ(90px) rotateX(" + (up ? -26 : -16) + "deg) rotateY(" + ry.toFixed(0) + "deg) scale(1.14)", offset: 0.36 },
      { transform: "translateY(-6px) translateZ(26px) rotateX(9deg) rotateY(" + (-ry / 3).toFixed(0) + "deg) scale(1.04)", offset: 0.76 },
      { transform: "translateY(0) translateZ(0) rotateX(-3deg) rotateY(0) scale(0.99)", offset: 0.9 },
      { transform: "translateY(0) translateZ(0) rotateX(0) rotateY(0) scale(1)" }
    ], { duration: 520, easing: "cubic-bezier(0.25, 0.8, 0.3, 1)" });
    if (sh && sh.animate) sh.animate([{ opacity: 0.6, transform: "scale(1)" }, { opacity: 0.22, transform: "translateY(16px) scale(0.78)", offset: 0.36 }, { opacity: 0.6, transform: "scale(1)" }], { duration: 520 });
    if (slotEl && slotEl.animate) slotEl.animate([{ boxShadow: "inset 0 3px 8px rgba(0,0,0,.65), 0 0 0 0 rgba(167,139,250,.95)" }, { boxShadow: "inset 0 3px 8px rgba(0,0,0,.65), 0 0 0 12px rgba(167,139,250,0)" }], { duration: 480, delay: 300 });
  }
  /* saltito de una ficha (al mezclar) y ola al confirmar */
  function wbHop(t, delay, big) {
    var lf = t.el.querySelector(".lift"); if (!lf || !lf.animate) return;
    lf.animate([{ transform: "translateY(0) translateZ(0) rotateX(0)" }, { transform: "translateY(-" + (big ? 16 : 12) + "px) translateZ(" + (big ? 60 : 44) + "px) rotateX(-" + (big ? 22 : 16) + "deg)", offset: 0.45 }, { transform: "translateY(0) translateZ(0) rotateX(0)" }], { duration: big ? 520 : 380, delay: delay, easing: "ease-out" });
  }
  function wbLayoutZ(t) { var G = wbG; if (G && G.tiles.indexOf(t) >= 0) t.el.style.zIndex = G.word.indexOf(t) >= 0 ? 3 : 2; }
  function wbRound(need) {
    wbClearTimers();
    var letters, sol, tries = 0, minWords = Math.max(12, need * 3);
    do { letters = wbDealLetters(); sol = wbSolve(letters); } while (++tries < 30 && (sol.best < 6 || wbCountWords(sol) < minWords));
    var stage = $("wbStage"); stage.querySelectorAll(".wb-tile,.wb-hole,.wb-board,.wb-tray,.wb-slot").forEach(function (x) { x.remove(); });
    var board = el("div", "wb-board"), tray = el("div", "wb-tray"), slots = [], k;
    stage.appendChild(board); stage.appendChild(tray);
    for (k = 0; k < WB_N; k++) { var sl = el("div", "wb-slot"); stage.appendChild(sl); slots.push(sl); }
    var G = { letters: letters, sol: sol, best: wbBestWord(sol), tiles: [], word: [], slots: slots, ai: wbPlan(sol, wbLevel, need), need: need, dur: wbDur(need), words: [], busy: false, locked: false, ended: false, pWord: "", pTime: null, t0: 0, live: false, first: true };
    letters.forEach(function (ch, i) {
      var h = el("div", "wb-hole"); stage.appendChild(h);
      var b = el("button", "wb-tile"); b.type = "button"; b.setAttribute("aria-label", "Letra " + ch.toUpperCase());
      var sh = el("i", "sh"), lf = el("span", "lift"), f = el("span", "face"); f.textContent = ch.toUpperCase(); lf.appendChild(f); b.appendChild(sh); b.appendChild(lf);
      var t = { id: i, ch: ch, el: b, slot: i, hole: h, zone: "r" };
      b.addEventListener("click", function () { wbToggle(t); });
      stage.appendChild(b); G.tiles.push(t);
    });
    $("wbFound").textContent = ""; $("wbFound").hidden = need < 2; G.lastAt = null;
    wbG = G; wbShow("game"); wbUI(); wbLayout(); wbClock(); wbStreakUI();
    G.first = false;
    /* reparto: las fichas caen sobre la bandeja, una tras otra */
    G.tiles.forEach(function (t, i) {
      var lf = t.el.querySelector(".lift");
      if (lf.animate) lf.animate([
        { transform: "translateY(-150px) translateZ(130px) rotateX(70deg) scale(0.7)", opacity: 0 },
        { transform: "translateY(10px) translateZ(0) rotateX(-10deg) scale(1.02)", opacity: 1, offset: 0.68 },
        { transform: "translateY(0) translateZ(0) rotateX(0) scale(1)", opacity: 1 }
      ], { duration: 600, delay: 60 + i * 45, fill: "backwards", easing: "cubic-bezier(0.2, 0.8, 0.3, 1)" });
    });
    wbLater(function () { wbBuzz(10); G.tiles.forEach(function (t, i) { WB_SND.deal(i); }); }, 60);
    wbLater(function () {
      G.live = true; G.t0 = performance.now(); wbUI(); wbClock();
      wbTick = setInterval(wbStep, 100);
    }, 60 + WB_N * 45 + 560);
  }
  function wbWord() { return wbG.word.map(function (t) { return t.ch; }).join(""); }
  function wbClearBad() { var G = wbG; if (!G || (!G.msg && !G.badOn)) return; G.msg = ""; G.badOn = false; clearTimeout(G.msgT); G.tiles.forEach(function (t) { t.el.classList.remove("bad"); }); }
  function wbToggle(t) {
    var G = wbG; if (!G || !G.live || G.locked || G.busy || G.ended) return;
    var i = G.word.indexOf(t);
    if (i >= 0) { G.word.splice(i, 1); WB_SND.drop(); } else if (G.word.length < WB_N) { G.word.push(t); WB_SND.pick(); } else return;
    wbClearBad(); wbBuzz(6); wbLayout(); wbUI();
  }
  function wbUndo() { var G = wbG; if (!G || !G.live || G.locked || G.busy || G.ended || !G.word.length) return; G.word.pop(); WB_SND.drop(); wbClearBad(); wbBuzz(6); wbLayout(); wbUI(); }
  function wbClearAll() { var G = wbG; if (!G || !G.live || G.locked || G.busy || G.ended || !G.word.length) return; G.word = []; WB_SND.drop(); wbClearBad(); wbBuzz(8); wbLayout(); wbUI(); }
  function wbMix() {
    var G = wbG; if (!G || !G.live || G.locked || G.busy || G.ended) return;
    var free = G.tiles.filter(function (t) { return G.word.indexOf(t) < 0; }), slots = wbShuffle(free.map(function (t) { return t.slot; }));
    free.forEach(function (t, i) { t.slot = slots[i]; wbHop(t, i * 25); });
    wbBuzz(8); wbLayout();
  }
  /* mide la mesa y coloca el tablero, la bandeja y cada ficha (las fichas se mueven con transform, así se animan) */
  function wbLayout() {
    var G = wbG; if (!G) return;
    var st = $("wbStage"), W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
    var pad = 12, lab = 26, gap = 10;
    var T = Math.max(34, Math.min(62, Math.floor((W - gap * 4 - pad * 2) / 5), Math.floor((H - lab - gap * 2 - 84) / 4)));
    gap = T < 48 ? 8 : 10;
    var rowW = 5 * T + 4 * gap, gx = (W - rowW) / 2, rackH = 2 * T + gap, boardH = pad * 2 + 2 * T + gap, mid = 38;
    /* tablero y bandeja forman un bloque centrado; la etiqueta queda pegada al tablero */
    var blockH = boardH + mid + rackH, top0 = Math.max(lab, (H - blockH) / 2 + lab / 2), boardY = top0, rackY = boardY + boardH + mid;
    var lb = $("wbLab"), cn = $("wbCnt"); lb.style.top = cn.style.top = Math.max(0, boardY - 24) + "px";
    st.style.setProperty("--t", T + "px");
    function put(node, x, y, w, h) { node.style.width = w + "px"; node.style.height = h + "px"; node.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)"; }
    put(st.querySelector(".wb-board"), gx - pad, boardY, rowW + pad * 2, boardH);
    put(st.querySelector(".wb-tray"), gx - 8, rackY - 8, rowW + 16, rackH + 16);
    var k;
    for (k = 0; k < WB_N; k++) put(G.slots[k], gx + (k % 5) * (T + gap), boardY + pad + Math.floor(k / 5) * (T + gap), T, T);
    G.tiles.forEach(function (t) {
      var x, y, i = G.word.indexOf(t), zone = i >= 0 ? "b" : "r";
      if (i >= 0) { x = gx + (i % 5) * (T + gap); y = boardY + pad + Math.floor(i / 5) * (T + gap); }
      else { x = gx + (t.slot % 5) * (T + gap); y = rackY + Math.floor(t.slot / 5) * (T + gap); }
      t.el.style.width = t.el.style.height = T + "px";
      t.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      t.el.style.zIndex = i >= 0 ? 3 : 2;
      t.el.classList.toggle("sel", i >= 0);
      if (!G.first && zone !== t.zone) wbFly(t, zone === "b", i >= 0 ? G.slots[i] : null);
      t.zone = zone;
      put(t.hole, gx + (t.id % 5) * (T + gap), rackY + Math.floor(t.id / 5) * (T + gap), T, T);
    });
  }
  function wbUI() {
    var G = wbG; if (!G) return;
    var n = G.word.length, ok = $("wbOk"), multi = G.need > 1, k = G.words.length;
    $("wbCnt").textContent = n ? n + (n === 1 ? " letra" : " letras") : "";
    $("wbStage").classList.toggle("empty", !n);
    var base = multi ? "Palabra " + Math.min(k + 1, G.need) + " de " + G.need : "Tu palabra";
    $("wbLab").textContent = n || !G.live ? base : base + " · tocá las fichas";
    G.slots.forEach(function (sl, i) { sl.classList.toggle("next", i === n && !G.locked && !G.busy && !G.ended && G.live && n < WB_N); sl.classList.toggle("full", i < n); });
    ok.disabled = !G.live || G.locked || G.busy || G.ended || n < 3;
    ok.textContent = G.locked ? (multi ? "Palabras enviadas" : "Palabra enviada") : multi && k === G.need - 1 ? "Confirmar última palabra" : "Confirmar palabra";
    ["wbUndo", "wbClear", "wbShuffle"].forEach(function (id) { $(id).disabled = !G.live || G.locked || G.busy || G.ended; });
    var me = $("wbMe"), ai = $("wbAi"), turn = $("wbTurn"), tx, cls;
    me.classList.toggle("on", G.live && !G.locked && !G.ended); ai.classList.toggle("on", G.live && !G.ai.done && !G.ended);
    $("wbMeSt").textContent = multi ? k + "/" + G.need : G.locked ? "Palabra lista" : G.live ? "Armando" : "Preparando"; $("wbMeSt").className = "st" + (G.locked ? " done" : "");
    $("wbAiSt").textContent = multi ? G.ai.n + "/" + G.need : G.ai.done ? "Palabra lista" : G.live ? "Pensando" : "Preparando"; $("wbAiSt").className = "st" + (G.ai.done ? " done" : "");
    if (G.ended) { tx = "Ronda terminada"; cls = "end"; }
    else if (!G.live) { tx = "Se reparten las letras…"; cls = "wait"; }
    else if (G.busy) { tx = "¡Bien! " + k + " de " + G.need + " palabras"; cls = "wait"; }
    else if (G.locked && !G.ai.done) { tx = multi ? "Completaste todas · la IA sigue" : "Palabra enviada · la IA sigue pensando"; cls = "wait"; }
    else if (G.ai.done && !G.locked) { tx = "La IA ya terminó · ¡apurate!"; cls = "hurry"; }
    else { tx = multi ? "Formá " + G.need + " palabras distintas" : "Tu turno · armá tu palabra"; cls = "me"; }
    if (G.flash) { tx = G.flash; cls = "hot"; }
    if (G.msg) { tx = G.msg; cls = "bad"; }
    turn.className = "wb-turn " + cls; turn.textContent = tx;
  }
  function wbClock() {
    var G = wbG; if (!G) return;
    var left = Math.max(0, G.dur - (G.live ? performance.now() - G.t0 : 0)), s = Math.ceil(left / 1000);
    $("wbTime").textContent = Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
    var C = 2 * Math.PI * 44, ring = $("wbRing");
    ring.style.strokeDasharray = C.toFixed(2); ring.style.strokeDashoffset = (C * (1 - left / G.dur)).toFixed(2);
    $("wbClock").className = "wb-clock" + (left <= 6000 ? " crit" : left <= 15000 ? " warn" : "");
  }
  function wbStep() {
    var G = wbG; if (!G || G.ended) return;
    var el0 = performance.now() - G.t0;
    wbClock();
    var sec = Math.ceil((G.dur - el0) / 1000);
    if (sec <= 5 && sec > 0 && sec !== G.lastTick && !G.locked) { G.lastTick = sec; WB_SND.tick(sec <= 2); }
    wbPace(el0);
    var moved = false;
    while (!G.ai.done && G.ai.n < G.ai.words.length && el0 >= G.ai.at[G.ai.n]) {
      G.ai.n++; moved = true;
      if (G.ai.n >= G.ai.words.length) { G.ai.done = true; G.ai.time = G.ai.at[G.ai.n - 1]; }
    }
    if (moved) { wbBuzz(12); WB_SND.ai(); wbUI(); wbCheck(); }
    if (el0 >= G.dur) wbTimeUp();
  }
  function wbTimeUp() {
    var G = wbG; if (!G || G.ended) return;
    if (!G.locked) {
      var w = wbWord();
      if (w.length >= 3 && wbIsWord(w) && G.words.indexOf(w) < 0 && G.words.length < G.need) { G.words.push(w); G.pTime = G.dur; wbStreakOk(G.dur); }
      G.locked = true;
    }
    if (!G.ai.done) { G.ai.n = G.ai.words.length; G.ai.done = true; G.ai.time = G.ai.at[G.ai.at.length - 1]; }
    wbFinish();
  }
  function wbFoundUI() {
    var G = wbG, box = $("wbFound"); if (!G || G.need < 2) return;
    box.textContent = ""; G.words.forEach(function (w) { var c = el("span", "chp"); c.textContent = w.toUpperCase(); box.appendChild(c); });
  }
  function wbConfirm() {
    var G = wbG; if (!G || !G.live || G.locked || G.busy || G.ended) return;
    var w = wbWord();
    if (w.length < 3) return;
    var why = !wbIsWord(w) ? "«" + w.toUpperCase() + "» no está en el diccionario" : G.words.indexOf(w) >= 0 ? "Ya usaste «" + w.toUpperCase() + "»" : "";
    if (why) {
      G.badOn = true; G.msg = why; wbStreakBad();
      G.word.forEach(function (t) { t.el.classList.remove("bad"); void t.el.offsetWidth; t.el.classList.add("bad"); });
      wbBuzz([30, 40, 30]); WB_SND.bad(); wbUI();
      clearTimeout(G.msgT); G.msgT = setTimeout(function () { if (wbG === G) { G.msg = ""; G.word.forEach(function (t) { t.el.classList.remove("bad"); }); wbUI(); } }, 1700);
      return;
    }
    G.msg = ""; G.words.push(w); G.pTime = Math.round(performance.now() - G.t0); wbStreakOk(G.pTime);
    G.word.forEach(function (t, i) { t.el.style.setProperty("--d", i * 70 + "ms"); t.el.classList.add("lock"); wbHop(t, i * 70, true); });
    wbBuzz([12, 30, 18]); WB_SND.lock(); wbFoundUI();
    if (G.words.length >= G.need) { G.locked = true; wbUI(); wbCheck(); return; }
    /* quedan palabras: se despeja el tablero y las fichas vuelven a la bandeja */
    G.busy = true; wbUI();
    wbLater(function () {
      if (wbG !== G || G.ended) return;
      G.tiles.forEach(function (t) { t.el.classList.remove("lock"); });
      G.word = []; G.busy = false; wbLayout(); wbUI();
    }, 620);
  }
  function wbCheck() { var G = wbG; if (G && G.locked && G.ai.done && !G.ended) wbFinish(); }
  function wbFinish() {
    var G = wbG; if (!G || G.ended) return;
    G.ended = true; clearInterval(wbTick); wbTick = 0; wbClock(); wbUI();
    wbLater(function () { wbResult(); }, 750);
  }

  /* ----- resultado ----- */
  function wbLetters(a) { return a.join("").length; }
  function wbCol(box, title, words, time, win, who) {
    box.textContent = ""; box.className = "wb-col " + who + (win ? " win" : "");
    var h = el("b", "who"); h.textContent = title; box.appendChild(h);
    var row = el("div", "wrow" + (words.length > 1 ? " many" : ""));
    if (words.length === 1) words[0].split("").forEach(function (ch, i) {
      var t = el("span", "mt"); t.textContent = ch.toUpperCase(); t.style.animationDelay = 200 + i * 70 + "ms"; row.appendChild(t);
    });
    else if (words.length) words.forEach(function (w, i) { var c = el("span", "chp"); c.textContent = w.toUpperCase(); c.style.animationDelay = 120 + i * 50 + "ms"; row.appendChild(c); });
    else { var no = el("i", "none"); no.textContent = "Sin palabra"; row.appendChild(no); }
    box.appendChild(row);
    var n = el("div", "num"), l = el("span"), tm = el("span");
    if (wbG.need > 1) { var c0 = el("span"); c0.innerHTML = "<b>" + words.length + "/" + wbG.need + "</b> palabras"; n.appendChild(c0); }
    l.innerHTML = "<b>" + wbLetters(words) + "</b> letras"; tm.innerHTML = "<b>" + (time == null ? "—" : wbFmt(time)) + "</b> de tiempo";
    n.appendChild(l); n.appendChild(tm); box.appendChild(n);
  }
  function wbResult() {
    var G = wbG; if (!G) return;
    var pc = G.words.length, ac = G.ai.words.length, pl = wbLetters(G.words), al = wbLetters(G.ai.words), N = G.need, outcome, why;
    var pDone = pc >= N, pTime = pDone ? G.pTime : null;
    if (pc !== ac) {
      outcome = pc > ac ? "win" : "lose";
      why = N === 1 ? "No llegaste a formar una palabra a tiempo." : "Formaste " + pc + " de " + N + " palabras; la IA completó las " + N + ".";
    } else if (pl !== al) {
      outcome = pl > al ? "win" : "lose";
      why = N === 1 ? (pl > al ? "Tu palabra tiene más letras (" + pl + " contra " + al + ")." : "La IA formó una palabra más larga (" + al + " contra " + pl + ").")
        : (pl > al ? "Completaste las " + N + " palabras con más letras en total (" + pl + " contra " + al + ")." : "La IA sumó más letras en total (" + al + " contra " + pl + ").");
    } else if (G.pTime < G.ai.time) { outcome = "win"; why = (N === 1 ? "Mismas letras (" + pl + ")" : "Mismo total de letras (" + pl + ")") + ", pero terminaste primero."; }
    else if (G.pTime > G.ai.time) { outcome = "lose"; why = (N === 1 ? "Mismas letras (" + pl + ")" : "Mismo total de letras (" + pl + ")") + ", pero la IA terminó primero."; }
    else { outcome = "draw"; why = "Mismas letras y mismo tiempo."; }
    var M = wbM || (wbM = wbNewState()), tMe = pDone ? G.pTime : G.dur, tAi = G.ai.time;
    M.rounds.push({ need: N, me: G.words.slice(), ai: G.ai.words.slice(), tMe: tMe, tAi: tAi, out: outcome, pDone: pDone });
    if (outcome === "win") M.won.me++; else if (outcome === "lose") M.won.ai++;
    M.t.me += tMe; M.t.ai += tAi; wbSt.tm += tMe; wbSave();
    $("wbRLab").textContent = "Ronda " + M.r + " de " + WB_ROUNDS;
    var v = $("wbVerdict"); v.className = "wb-verdict " + outcome; v.textContent = outcome === "win" ? "Ganaste la ronda" : outcome === "lose" ? "Perdiste la ronda" : "Ronda empatada";
    $("wbAgain").textContent = M.r < WB_ROUNDS ? "Siguiente ronda" : "Ver resultado general";
    $("wbWhy").textContent = why;
    wbCol($("wbColMe"), $("wbMeName").textContent, G.words, pTime, outcome === "win", "me");
    wbCol($("wbColAi"), $("wbAiName").textContent, G.ai.words, G.ai.time, outcome === "lose", "ai");
    var longest = Math.max.apply(null, G.words.concat(G.ai.words).map(function (w) { return w.length; }).concat([0]));
    var bw = G.best; if (longest > bw.length) bw = wbBestWord(G.sol, true);
    $("wbBest").textContent = bw ? "Mejor palabra posible: " + bw.toUpperCase() + " (" + bw.length + " letras)" : "";
    var oth = wbOthers(G.sol, [bw].concat(G.words, G.ai.words), 4), ob = $("wbOthers"); ob.textContent = ""; ob.hidden = !oth.length;
    if (oth.length) { var ol = el("span", "lab"); ol.textContent = "También se podía"; ob.appendChild(ol); oth.forEach(function (w) { var c = el("span", "chp"); c.textContent = w.toUpperCase(); ob.appendChild(c); }); }
    $("wbTally").textContent = "Rondas ganadas · Tú " + M.won.me + " – " + M.won.ai + " IA";
    wbShow("res"); wbBuzz(outcome === "win" ? [20, 40, 30, 40, 60] : 20); WB_SND[outcome]();
  }

  /* ----- rachas y estadísticas ----- */
  function wbSave() { try { localStorage.setItem(WB_STK, JSON.stringify(wbSt)); } catch (e) { /* sin almacenamiento */ } }
  function wbWpm() { return wbSt.tm >= 5000 ? wbSt.tw / (wbSt.tm / 60000) : 0; }
  function wbFmtWpm() { var w = wbWpm(); return w ? w.toFixed(1).replace(".", ",") : "—"; }
  function wbNewState() { return { r: 1, rounds: [], won: { me: 0, ai: 0 }, t: { me: 0, ai: 0 }, recW: false, recS: false }; }
  function wbMile(n) { return n === 3 || n === 5 || (n >= 10 && n % 5 === 0); }
  /* chispas que salen del contador al llegar a un hito */
  function wbBurst(chip, big) {
    if (!chip || !chip.animate || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return;
    var n = big ? 14 : 9, i;
    for (i = 0; i < n; i++) {
      var p = el("i", "wb-spk"), a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = (big ? 46 : 34) + Math.random() * 16;
      chip.appendChild(p);
      p.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: "translate(calc(-50% + " + (Math.cos(a) * d).toFixed(0) + "px), calc(-50% + " + (Math.sin(a) * d).toFixed(0) + "px)) scale(0.2)", opacity: 0 }], { duration: big ? 800 : 600, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }).onfinish = function (n0) { n0.remove(); }.bind(null, p);
    }
    chip.animate([{ transform: "scale(1)" }, { transform: "scale(" + (big ? 1.34 : 1.2) + ")", offset: 0.35 }, { transform: "scale(1)" }], { duration: 520, easing: "ease-out" });
  }
  function wbFlash(txt) {
    var G = wbG; if (!G) return;
    G.flash = txt; clearTimeout(G.flT); wbUI();
    G.flT = setTimeout(function () { if (wbG === G) { G.flash = ""; wbUI(); } }, 1500);
  }
  function wbStreakUI() {
    var w = $("wbStW"), s = $("wbStS"), M = wbM;
    w.querySelector("b").textContent = wbSt.cw; s.querySelector("b").textContent = wbSp;
    w.classList.toggle("hot", wbSt.cw >= 3); s.classList.toggle("hot", wbSp >= 3);
    w.classList.toggle("rec", wbRecW); s.classList.toggle("rec", wbRecS);
    w.classList.toggle("on", wbSt.cw > 0); s.classList.toggle("on", wbSp > 0);
    $("wbStR").textContent = M ? "Ronda " + M.r + "/" + WB_ROUNDS + " · " + M.won.me + "–" + M.won.ai : "";
  }
  /* palabra inválida o repetida: se corta la racha de palabras */
  function wbStreakBad() {
    if (!wbSt.cw) return;
    var w = $("wbStW"); if (w.animate) w.animate([{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(-3px)" }, { transform: "translateX(0)" }], { duration: 320 });
    wbSt.cw = 0; wbRecW = false; wbSave(); wbStreakUI();
  }
  /* palabra válida: suma a la racha y, si llegó a tiempo desde la anterior, a la de ritmo */
  function wbStreakOk(now) {
    var G = wbG, M = wbM; if (!G) return;
    var ref = G.lastAt == null ? 0 : G.lastAt, lim = G.lastAt == null ? WB_FAST1 : WB_FAST, msg = "", big = false;
    wbSt.cw++; wbSt.tw++;
    if (wbSt.cw > wbSt.bw) {
      var first = !wbRecW && wbSt.cw >= 3;
      wbSt.bw = wbSt.cw; if (wbSt.cw >= 3) { wbRecW = true; if (M) M.recW = true; }
      if (first) { msg = "¡Nuevo récord de racha!"; big = true; }
    }
    if (now - ref <= lim) {
      wbSp++;
      if (wbSp > wbSt.bs) {
        var firstS = !wbRecS && wbSp >= 3;
        wbSt.bs = wbSp; if (wbSp >= 3) { wbRecS = true; if (M) M.recS = true; }
        if (firstS && !msg) { msg = "¡Nuevo récord de ritmo!"; big = true; }
      }
    } else { wbSp = 0; wbRecS = false; }
    G.lastAt = now; wbSave(); wbStreakUI();
    var mileW = wbMile(wbSt.cw), mileS = wbSp >= 3 && wbMile(wbSp);
    if (mileW) wbBurst($("wbStW"), big);
    if (mileS) wbBurst($("wbStS"), big);
    if (!msg && mileW) msg = "¡Racha de " + wbSt.cw + " palabras!";
    if (!msg && mileS) msg = "¡Buen ritmo! " + wbSp + " seguidas";
    if (msg) { wbFlash(msg); if (big) { WB_SND.record(); wbBuzz([20, 40, 20, 40, 40]); } else { WB_SND.streak(Math.max(wbSt.cw, wbSp)); wbBuzz([14, 30, 14]); } }
  }
  /* la barra del ritmo se vacía: si llega a cero sin una palabra nueva, se pierde la racha de ritmo */
  function wbPace(el0) {
    var G = wbG, bar = $("wbStS"); if (!G) return;
    if (G.locked || G.busy) { bar.style.setProperty("--p", "0"); return; }  /* ya terminaste: no se pierde el ritmo esperando a la IA */
    if (wbSp > 0) {
      var ref = G.lastAt == null ? 0 : G.lastAt, lim = G.lastAt == null ? WB_FAST1 : WB_FAST, left = lim - (el0 - ref);
      if (left <= 0) { wbSp = 0; wbRecS = false; bar.style.setProperty("--p", "0"); wbStreakUI(); }
      else bar.style.setProperty("--p", (left / lim).toFixed(3));
    } else bar.style.setProperty("--p", "0");
  }

  /* ----- partida de 3 rondas ----- */
  function wbNewMatch() { wbM = wbNewState(); wbSp = 0; wbRecS = false; wbStartRound(); }
  /* pantalla de transición con el número de ronda; después gira la ruleta */
  function wbStartRound() {
    wbClearTimers(); wbMatch.tok = null; wbAudio();
    var M = wbM, pips = $("wbPips"), i;
    $("wbTN").textContent = M.r; $("wbTOf").textContent = M.r === WB_ROUNDS ? "ronda final" : "de " + WB_ROUNDS;
    pips.textContent = "";
    for (i = 0; i < WB_ROUNDS; i++) { var r = M.rounds[i], pp = el("i", "pip" + (r ? " " + r.out : i === M.r - 1 ? " cur" : "")); pips.appendChild(pp); }
    $("wbTSc").textContent = M.r === 1 ? "Empieza la partida" : "Rondas ganadas · Tú " + M.won.me + " – " + M.won.ai + " IA";
    var tn = $("wbTN"); tn.classList.remove("in"); void tn.offsetWidth; tn.classList.add("in");
    wbShow("trans"); WB_SND.round();
    wbLater(wbMatch, 1900);
  }
  function wbNext() {
    var M = wbM; if (!M) { wbNewMatch(); return; }
    if (M.r < WB_ROUNDS) { M.r++; wbStartRound(); } else wbFinal();
  }
  function wbFinal() {
    var M = wbM; if (!M) return;
    var a = M.won.me, b = M.won.ai, outcome, why;
    if (a !== b) { outcome = a > b ? "win" : "lose"; why = (a > b ? "Ganaste " : "La IA ganó ") + Math.max(a, b) + " de " + WB_ROUNDS + " rondas."; }
    else if (M.t.me !== M.t.ai) { outcome = M.t.me < M.t.ai ? "win" : "lose"; why = "Empate en rondas (" + a + " a " + b + "); decide el menor tiempo total."; }
    else { outcome = "draw"; why = "Mismas rondas y mismo tiempo total."; }
    if (outcome === "win") wbWins.me++; else if (outcome === "lose") wbWins.ai++;
    var v = $("wbFVerdict"); v.className = "wb-verdict " + outcome; v.textContent = outcome === "win" ? "¡Ganaste la partida!" : outcome === "lose" ? "Perdiste la partida" : "Empate";
    $("wbFWhy").textContent = why;
    var box = $("wbFRounds"); box.textContent = "";
    M.rounds.forEach(function (r, i) {
      var row = el("div", "wbr " + r.out), h = el("div", "wbrh"), l1 = el("span"), l2 = el("em");
      l1.textContent = "Ronda " + (i + 1) + " · " + r.need + (r.need === 1 ? " palabra" : " palabras");
      l2.textContent = r.out === "win" ? "Ganada" : r.out === "lose" ? "Perdida" : "Empate"; h.appendChild(l1); h.appendChild(l2); row.appendChild(h);
      var d = el("div", "wbrd"), m = el("span"), c = el("span");
      m.innerHTML = "Tú <b>" + r.me.length + "/" + r.need + "</b> · " + (r.pDone ? wbFmt(r.tMe) : "tiempo agotado");
      c.innerHTML = "IA <b>" + r.ai.length + "/" + r.need + "</b> · " + wbFmt(r.tAi);
      d.appendChild(m); d.appendChild(c); row.appendChild(d); box.appendChild(row);
    });
    $("wbFTot").innerHTML = "<span>Tiempo total</span><b>Tú " + wbFmt(M.t.me) + "</b><b>IA " + wbFmt(M.t.ai) + "</b>";
    var rec = $("wbFRec"); rec.textContent = "";
    [["Mejor racha", wbSt.bw, M.recW], ["Mejor ritmo", wbSt.bs, M.recS], ["Palabras", wbSt.tw, false], ["Por minuto", wbFmtWpm(), false]].forEach(function (x) {
      var c = el("div", "wbrc" + (x[2] ? " new" : "")), n = el("b"), t = el("span"); n.textContent = x[1]; t.textContent = x[2] ? "Nuevo récord" : x[0]; c.appendChild(n); c.appendChild(t); rec.appendChild(c);
    });
    $("wbFTally").textContent = "Partidas · Tú " + wbWins.me + " – " + wbWins.ai + " IA";
    wbShow("fin"); wbBuzz(outcome === "win" ? [20, 40, 30, 40, 60] : 20); WB_SND[outcome]();
    if (outcome === "win" || M.recW || M.recS) wbConfetti();
  }

  /* ----- ruleta de palabras: sortea cuántas palabras debe formar cada participante en la partida ----- */
  var WB_NS = "http://www.w3.org/2000/svg", WB_SPIN = 6400;
  /* entero al azar entre a y b (inclusive); usa el generador criptográfico del navegador y descarta los valores sesgados */
  function wbRandInt(a, b) {
    var span = b - a + 1, c = window.crypto || window.msCrypto;
    if (c && c.getRandomValues) {
      var buf = new Uint32Array(1), lim = Math.floor(4294967296 / span) * span;
      do { c.getRandomValues(buf); } while (buf[0] >= lim);
      return a + (buf[0] % span);
    }
    return a + Math.floor(Math.random() * span);
  }
  function wbSvg(tag, attrs) { var n = document.createElementNS(WB_NS, tag); Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); }); return n; }
  function wbPol(r, deg) { var a = (deg - 90) * Math.PI / 180; return [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)]; }
  /* los números quedan siempre derechos (así un 6 nunca se confunde con un 9) aunque la rueda gire */
  function wbUpright(node, i, ang) { node.setAttribute("transform", "rotate(" + i * 36 + ") translate(0,-62) rotate(" + (-(i * 36 + ang)).toFixed(1) + ")"); }
  function wbBuildWheel() {
    var disc = $("wbDisc"), rim = $("wbRim"), i, p1, p2, g;
    disc.textContent = ""; rim.textContent = "";
    var cols = ["#2a1b74", "#1a1250"];
    for (i = 0; i < 10; i++) {
      p1 = wbPol(88, i * 36 - 18); p2 = wbPol(88, i * 36 + 18);
      disc.appendChild(wbSvg("path", { d: "M0 0L" + p1[0] + " " + p1[1] + "A88 88 0 0 1 " + p2[0] + " " + p2[1] + "Z", fill: cols[i % 2], stroke: "rgba(196,181,253,.35)", "stroke-width": "0.8", "data-i": i }));
      g = wbSvg("text", { x: 0, y: 0, "text-anchor": "middle", "dominant-baseline": "central", "data-n": i, class: "wb-wn" }); wbUpright(g, i, 0); g.textContent = String(i + 1); disc.appendChild(g);
    }
    disc.appendChild(wbSvg("circle", { r: 88, fill: "none", stroke: "rgba(233,222,254,.55)", "stroke-width": "1.4" }));
    rim.appendChild(wbSvg("circle", { r: 97, fill: "none", stroke: "url(#wbRimG)", "stroke-width": "6" }));
    for (i = 0; i < 20; i++) { p1 = wbPol(93.500, i * 18); rim.appendChild(wbSvg("circle", { cx: p1[0], cy: p1[1], r: 1.5, class: "wb-led", style: "animation-delay:" + (i % 2 ? 0 : -0.45) + "s" })); }
  }
  function wbMatch() {
    wbClearTimers(); wbAudio();
    var N = wbRandInt(1, 10), box = $("wbRoul"), hub = $("wbHub"), cap = $("wbRCap"), pt = $("wbPtr"), disc = $("wbDisc");
    var tok = {}; wbMatch.tok = tok;
    box.classList.remove("spin", "stop"); disc.style.transform = "rotate(0deg)";
    wbBuildWheel(); wbShow("roul");
    function show(txt) { hub.textContent = txt; hub.classList.remove("pop"); void hub.offsetWidth; hub.classList.add("pop"); }
    var c = 5; cap.textContent = "La ruleta empieza en…"; hub.className = "wb-hub cd"; show(String(c)); WB_SND.rcount(false);
    function count() {
      c--;
      if (c > 0) { show(String(c)); WB_SND.rcount(c === 1); wbLater(count, 1000); }
      else spin();
    }
    wbLater(count, 1000);
    function spin() {
      /* el número ya está decidido; la ruleta solo gira hasta mostrarlo. 5 a 7 vueltas y un pequeño desvío dentro del sector */
      var idx = N - 1, rounds = 5 + Math.floor(Math.random() * 3), off = (Math.random() - 0.5) * 20;
      var R = 360 * rounds + (360 - idx * 36) % 360 + off, t0 = performance.now(), last = -1, reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
      var nums = disc.querySelectorAll(".wb-wn");
      cap.textContent = "Girando…"; hub.className = "wb-hub spin"; hub.textContent = ""; box.classList.add("spin"); WB_SND.rstart();
      function frame(now) {
        if (wbMatch.tok !== tok) return;
        var p = Math.min(1, (now - t0) / WB_SPIN), e = 1 - Math.pow(1 - p, 4), ang = R * e;
        disc.style.transform = "rotate(" + ang.toFixed(2) + "deg)";
        for (var q = 0; q < nums.length; q++) wbUpright(nums[q], q, ang);
        var seg = Math.floor((((-ang + 18) % 360) + 360) % 360 / 36);
        if (seg !== last) { if (last >= 0) { WB_SND.rtick(seg); if (pt.animate && p < 0.97) pt.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-22deg)", offset: 0.35 }, { transform: "rotate(0deg)" }], { duration: Math.min(260, 90 + p * 260) }); } last = seg; }
        if (p < 1) wbRaf = requestAnimationFrame(frame); else { wbRaf = 0; done(); }
      }
      wbRaf = requestAnimationFrame(frame);
    }
    function done() {
      box.classList.remove("spin"); box.classList.add("stop"); hub.className = "wb-hub res"; show(String(N));
      cap.innerHTML = ""; var s1 = el("b"); s1.textContent = N === 1 ? "Debes formar 1 palabra" : "Debes formar " + N + " palabras"; cap.appendChild(s1);
      var sub = el("small"); sub.textContent = N === 1 ? "La misma cantidad para la IA. ¡Prepará tus letras!" : "Todos forman " + N + " palabras distintas. ¡Prepará tus letras!"; cap.appendChild(sub);
      WB_SND.rstop(); wbBuzz([30, 40, 60]);
      var seg = $("wbDisc").querySelector('path[data-i="' + (N - 1) + '"]'); if (seg) seg.setAttribute("fill", "#7c3aed");
      wbLater(function () { wbRound(N); }, 2600);
    }
  }

  /* festejo: chispas violetas y fichas blancas que caen */
  function wbConfetti() {
    var box = $("wbFin").hidden ? $("wbRes") : $("wbFin"), cols = ["#ffffff", "#c4b5fd", "#a78bfa", "#7c3aed", "#e9defe"];
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (var i = 0; i < 34; i++) {
      var p = el("i", "wb-conf"), w = 6 + Math.random() * 7;
      p.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;width:" + w.toFixed(1) + "px;height:" + (w * (Math.random() < 0.5 ? 1 : 1.7)).toFixed(1) + "px;background:" + cols[i % cols.length] + ";animation-delay:" + (Math.random() * 0.5).toFixed(2) + "s;animation-duration:" + (1.6 + Math.random() * 1.4).toFixed(2) + "s;--dx:" + ((Math.random() - 0.5) * 120).toFixed(0) + "px;--r:" + ((Math.random() - 0.5) * 720).toFixed(0) + "deg";
      box.appendChild(p); setTimeout(function (n) { n.remove(); }.bind(null, p), 3400);
    }
  }
  /* ----- eventos ----- */
  $("mnWord").addEventListener("click", function () { closeMenuThen(wbOpen); });
  $("wbSnd").addEventListener("click", function () { wbMute = wbSndOn(); try { localStorage.setItem("tronx.wb.mute", wbMute ? "1" : "0"); } catch (e) { /* sin almacenamiento */ } wbSndUI(); if (wbSndOn()) WB_SND.pick(); });
  $("wbClose").addEventListener("click", function () { closeLayer("wordbattle"); });
  $("wbLeave").addEventListener("click", function () { closeLayer("wordbattle"); });
  $("wbLevel").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    wbLevel = b.dataset.l; try { localStorage.setItem(WB_LS, wbLevel); } catch (x) { /* sin almacenamiento */ } wbLevelUI();
  });
  $("wbPlay").addEventListener("click", function () {
    wbAudio();
    if (wbD) { wbNewMatch(); return; }
    wbLoad(function () { if (wbOpenNow) wbStartUI(); }); wbStartUI();
  });
  $("wbAgain").addEventListener("click", wbNext);
  $("wbFAgain").addEventListener("click", wbNewMatch);
  $("wbFLeave").addEventListener("click", function () { closeLayer("wordbattle"); });
  $("wbOk").addEventListener("click", wbConfirm);
  $("wbUndo").addEventListener("click", wbUndo);
  $("wbClear").addEventListener("click", wbClearAll);
  $("wbShuffle").addEventListener("click", wbMix);
  window.addEventListener("resize", function () { if (wbG) wbLayout(); });
  document.addEventListener("keydown", function (e) {
    var G = wbG; if ($("wb").hidden || !G || !G.live || G.locked || G.busy || G.ended || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { e.preventDefault(); wbConfirm(); }
    else if (e.key === "Backspace") { e.preventDefault(); wbUndo(); }
    else if (e.key.length === 1) {
      var ch = e.key.toLowerCase(), t = G.tiles.filter(function (x) { return x.ch === ch && G.word.indexOf(x) < 0; })[0];
      if (t) wbToggle(t);
    }
  });
