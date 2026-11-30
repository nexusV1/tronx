  /* ---------- Tronx Games · Word Battle (beta) ----------
   * Duelo contra la IA: las dos partes reciben las mismas 10 letras y arman una palabra válida en español.
   * Gana la más larga; si empatan, gana quien la completó primero.
   * El diccionario (js/wb-dict.js) se carga solo la primera vez que se abre el juego. */
  var WB_DUR = 60000, WB_N = 10, WB_LS = "tronx.wb.level";
  var wbD = null, wbLoading = false, wbG = null, wbLevel = "normal", wbWins = { me: 0, ai: 0 }, wbTick = 0, wbTimers = [], wbOpenNow = false;
  try { var wbSaved = localStorage.getItem(WB_LS); if (wbSaved === "easy" || wbSaved === "normal" || wbSaved === "hard") wbLevel = wbSaved; } catch (e) { /* sin almacenamiento */ }

  /* ----- diccionario ----- */
  function wbIdx(c) { return c === 241 ? 26 : c - 97; }
  function wbLoad(cb) {
    if (wbD) { cb(true); return; }
    if (wbLoading) return;
    wbLoading = true;
    function build() {
      var D = window.__WB_DICT; if (!D) { wbLoading = false; cb(false); return; }
      var words = D.all.split(" "), n = words.length, masks = new Int32Array(n), tier = new Uint8Array(n);
      var easy = new Set(D.easy.split(" ")), mid = new Set(D.mid.split(" ")), i = 0;
      window.__WB_DICT = null;
      (function chunk() {
        var end = Math.min(n, i + 50000);
        for (; i < end; i++) {
          var w = words[i], m = 0;
          for (var c = 0; c < w.length; c++) m |= 1 << wbIdx(w.charCodeAt(c));
          masks[i] = m; tier[i] = easy.has(w) ? 1 : mid.has(w) ? 2 : 3;
        }
        if (i < n) { setTimeout(chunk, 0); return; }
        wbD = { words: words, masks: masks, tier: tier }; wbLoading = false; cb(true);
      })();
    }
    if (window.__WB_DICT) { setTimeout(build, 30); return; }
    var sc = document.createElement("script"); sc.src = "js/wb-dict.js";
    sc.onload = function () { setTimeout(build, 30); };
    sc.onerror = function () { wbLoading = false; cb(false); };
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
  /* la IA elige palabra y tiempo de respuesta según la dificultad */
  function wbPlan(sol, level) {
    var maxTier = level === "easy" ? 1 : level === "normal" ? 2 : 3, best = 0, len, pool = [], i;
    for (len = WB_N; len >= 3; len--) if (wbFrom(sol, maxTier, len).length) { best = len; break; }
    if (!best) { maxTier = 3; for (len = WB_N; len >= 3; len--) if (wbFrom(sol, 3, len).length) { best = len; break; } }
    var target = best;
    if (level === "easy") target = Math.max(3, best - (Math.random() < 0.5 ? 1 : 2));
    else if (level === "normal") target = Math.max(3, best - (Math.random() < 0.3 ? 1 : 0));
    for (len = target; len >= 3 && !pool.length; len--) pool = wbFrom(sol, maxTier, len);
    for (len = target + 1; len <= WB_N && !pool.length; len++) pool = wbFrom(sol, maxTier, len);
    if (level === "hard") {
      /* entre las más largas, prefiere las más comunes */
      var lo = 4; for (i = 0; i < pool.length; i++) if (wbD.tier[pool[i]] < lo) lo = wbD.tier[pool[i]];
      pool = pool.filter(function (x) { return wbD.tier[x] === lo; });
    }
    var w = wbD.words[pool[Math.floor(Math.random() * pool.length)]];
    var range = level === "easy" ? [22000, 44000] : level === "normal" ? [13000, 32000] : [8000, 24000];
    var at = wbRand(range[0], range[1]) + (w.length - 5) * 900;
    return { word: w, at: Math.round(Math.max(5000, Math.min(52000, at))), done: false };
  }
  /* la mejor palabra posible (entre las más largas, la más común) */
  function wbBestWord(sol) {
    var cb = 0, len, i;
    for (len = WB_N; len >= 3; len--) if (wbFrom(sol, 2, len).length) { cb = len; break; }
    var use = cb && cb >= sol.best - 1 ? cb : sol.best, arr = sol.by[use] || [], pick = arr[0];
    for (i = 0; i < arr.length; i++) if (wbD.tier[arr[i]] < wbD.tier[pick]) pick = arr[i];
    return pick == null ? "" : wbD.words[pick];
  }

  /* ----- pantalla ----- */
  function wbShow(name) {
    $("wbStart").hidden = name !== "start"; $("wbGame").hidden = name === "start"; $("wbRes").hidden = name !== "res";
    $("wb").classList.toggle("ended", name === "res");
  }
  function wbClearTimers() { wbTimers.forEach(clearTimeout); wbTimers = []; clearInterval(wbTick); wbTick = 0; }
  function wbLater(fn, ms) { var t = setTimeout(fn, ms); wbTimers.push(t); return t; }
  function wbBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* sin vibración */ } }
  function wbFmt(ms) { return (ms / 1000).toFixed(1).replace(".", ",") + " s"; }
  function wbLevelUI() {
    $("wbLevel").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === wbLevel ? "true" : "false"); });
  }
  function wbStartUI() {
    var ready = !!wbD, b = $("wbPlay");
    b.disabled = !ready; $("wbPlayTx").textContent = ready ? "Jugar" : wbLoading ? "Cargando diccionario…" : "Reintentar la carga";
    if (!ready && !wbLoading) b.disabled = false;
    var s = $("wbScore0"); s.hidden = !(wbWins.me || wbWins.ai);
    s.textContent = "Marcador de esta sesión · Tú " + wbWins.me + " – " + wbWins.ai + " IA";
    wbLevelUI();
  }
  function wbOpen() {
    if (!$("wb").hidden) return;
    var p = getProfile();
    $("wbMeName").textContent = (p.name || "Jugador").slice(0, 14);
    try { paintAvatar($("wbMeAv"), p); } catch (e) { $("wbMeAv").textContent = (p.name || "T").charAt(0).toUpperCase(); }
    wbWins = { me: 0, ai: 0 };
    wbShow("start"); wbStartUI(); $("wb").hidden = false; wbOpenNow = true; pushLayer("wordbattle");
    if (!wbD) wbLoad(function () { if (wbOpenNow) wbStartUI(); });
  }
  function wbStop() { wbClearTimers(); wbG = null; wbOpenNow = false; }
  registerLayer("wordbattle", function () { wbStop(); $("wb").hidden = true; });

  /* ----- partida ----- */
    function wbRound() {
    wbClearTimers();
    var letters, sol, tries = 0;
    do { letters = wbDealLetters(); sol = wbSolve(letters); } while (++tries < 14 && sol.best < 6);
    var cnt = $("wbCnt"); cnt.textContent = "";
    var stage = $("wbStage"); stage.querySelectorAll(".wb-tile,.wb-hole,.wb-well,.wb-hint").forEach(function (x) { x.remove(); });
    var well = el("div", "wb-well"), hint = el("div", "wb-hint"); hint.textContent = "Tocá las fichas para armar tu palabra";
    stage.appendChild(well); stage.appendChild(hint);
    var G = { letters: letters, sol: sol, best: wbBestWord(sol), tiles: [], word: [], ai: wbPlan(sol, wbLevel), locked: false, ended: false, pWord: "", pTime: null, t0: 0, live: false };
    letters.forEach(function (ch, i) {
      var h = el("div", "wb-hole"); stage.appendChild(h);
      var b = el("button", "wb-tile deal"); b.type = "button"; b.setAttribute("aria-label", "Letra " + ch.toUpperCase());
      var f = el("span", "face"); f.textContent = ch.toUpperCase(); b.appendChild(f);
      var t = { id: i, ch: ch, el: b, slot: i, hole: h };
      b.addEventListener("click", function () { wbToggle(t); });
      stage.appendChild(b); G.tiles.push(t);
    });
    wbG = G; wbShow("game"); wbUI(); wbLayout(true);
    /* reparto animado de las fichas */
    wbLater(function () {
      G.tiles.forEach(function (t, i) { t.el.style.transitionDelay = i * 45 + "ms"; t.el.classList.remove("deal"); });
      wbBuzz(10);
    }, 60);
    wbLater(function () {
      G.tiles.forEach(function (t) { t.el.style.transitionDelay = ""; });
      G.live = true; G.t0 = performance.now(); wbUI(); wbClock();
      wbTick = setInterval(wbStep, 100);
    }, 60 + WB_N * 45 + 380);
  }
  function wbWord() { return wbG.word.map(function (t) { return t.ch; }).join(""); }
  function wbClearBad() { var G = wbG; if (!G || (!G.msg && !G.badOn)) return; G.msg = ""; G.badOn = false; clearTimeout(G.msgT); G.tiles.forEach(function (t) { t.el.classList.remove("bad"); }); }
  function wbToggle(t) {
    var G = wbG; if (!G || !G.live || G.locked || G.ended) return;
    var i = G.word.indexOf(t);
    if (i >= 0) G.word.splice(i, 1); else if (G.word.length < WB_N) G.word.push(t); else return;
    wbClearBad(); wbBuzz(6); wbLayout(); wbUI();
  }
  function wbUndo() { var G = wbG; if (!G || !G.live || G.locked || G.ended || !G.word.length) return; G.word.pop(); wbClearBad(); wbBuzz(6); wbLayout(); wbUI(); }
  function wbClearAll() { var G = wbG; if (!G || !G.live || G.locked || G.ended || !G.word.length) return; G.word = []; wbClearBad(); wbBuzz(8); wbLayout(); wbUI(); }
  function wbMix() {
    var G = wbG; if (!G || !G.live || G.locked || G.ended) return;
    var free = G.tiles.filter(function (t) { return G.word.indexOf(t) < 0; }), slots = wbShuffle(free.map(function (t) { return t.slot; }));
    free.forEach(function (t, i) { t.slot = slots[i]; });
    wbBuzz(8); wbLayout();
  }
  /* mide la mesa y coloca cada ficha con una transformación (así se animan los movimientos) */
  function wbLayout(force) {
    var G = wbG; if (!G) return;
    var st = $("wbStage"), W = st.clientWidth, H = st.clientHeight; if (!W || !H) return;
    var gap = 10, T = Math.min(62, Math.floor((W - gap * 4) / 5)), g2 = 8;
    var rackH = 2 * T + gap, rackY = H - rackH, top = 30, avail = Math.max(60, rackY - 22 - top);
    var Tw = Math.max(34, Math.min(T, Math.floor((avail - 16 - g2) / 2))), per = Math.max(5, Math.floor((W + g2) / (Tw + g2)));
    var wellH = avail;
    st.style.setProperty("--t", T + "px");
    var well = st.querySelector(".wb-well"); well.style.cssText = "transform:translate(0," + top + "px);width:" + W + "px;height:" + wellH + "px";
    var hint = st.querySelector(".wb-hint"); hint.style.transform = "translate(0," + (top + wellH / 2 - 10) + "px)"; hint.style.width = W + "px";
    var n = G.word.length, rows = Math.max(1, Math.ceil(n / per)), pr = Math.ceil(Math.max(n, 1) / rows);
    var blockH = rows * Tw + (rows - 1) * g2, y0 = top + (wellH - blockH) / 2;
    G.tiles.forEach(function (t) {
      var x, y, s, k = G.word.indexOf(t);
      if (k >= 0) {
        var row = Math.floor(k / pr), inRow = Math.min(pr, n - row * pr), col = k - row * pr;
        x = (W - (inRow * Tw + (inRow - 1) * g2)) / 2 + col * (Tw + g2); y = y0 + row * (Tw + g2); s = Tw / T;
      } else {
        var r = Math.floor(t.slot / 5), c = t.slot % 5;
        x = (W - (5 * T + 4 * gap)) / 2 + c * (T + gap); y = rackY + r * (T + gap); s = 1;
      }
      t.el.style.width = t.el.style.height = T + "px";
      t.el.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) scale(" + s.toFixed(3) + ")";
      t.el.style.zIndex = k >= 0 ? 3 : 2;
      t.el.classList.toggle("sel", k >= 0);
      var r2 = Math.floor(t.id / 5), c2 = t.id % 5;
      t.hole.style.width = t.hole.style.height = T + "px";
      t.hole.style.transform = "translate(" + ((W - (5 * T + 4 * gap)) / 2 + c2 * (T + gap)).toFixed(1) + "px," + (rackY + r2 * (T + gap)).toFixed(1) + "px)";
    });
  }
  function wbUI() {
    var G = wbG; if (!G) return;
    var n = G.word.length, ok = $("wbOk");
    $("wbCnt").textContent = n ? n + (n === 1 ? " letra" : " letras") : "";
    $("wbStage").classList.toggle("empty", !n);
    ok.disabled = !G.live || G.locked || G.ended || n < 3;
    ok.textContent = G.locked ? "Palabra enviada" : "Confirmar palabra";
    ["wbUndo", "wbClear", "wbShuffle"].forEach(function (id) { $(id).disabled = !G.live || G.locked || G.ended; });
    var me = $("wbMe"), ai = $("wbAi"), turn = $("wbTurn"), tx, cls;
    me.classList.toggle("on", G.live && !G.locked && !G.ended); ai.classList.toggle("on", G.live && !G.ai.done && !G.ended);
    $("wbMeSt").textContent = G.locked ? "Palabra lista" : G.live ? "Armando" : "Preparando"; $("wbMeSt").className = "st" + (G.locked ? " done" : "");
    $("wbAiSt").textContent = G.ai.done ? "Palabra lista" : G.live ? "Pensando" : "Preparando"; $("wbAiSt").className = "st" + (G.ai.done ? " done" : "");
    if (G.ended) { tx = "Ronda terminada"; cls = "end"; }
    else if (!G.live) { tx = "Se reparten las letras…"; cls = "wait"; }
    else if (G.locked && !G.ai.done) { tx = "Palabra enviada · la IA sigue pensando"; cls = "wait"; }
    else if (G.ai.done && !G.locked) { tx = "La IA ya terminó · ¡apurate!"; cls = "hurry"; }
    else { tx = "Tu turno · armá tu palabra"; cls = "me"; }
    if (G.msg) { tx = G.msg; cls = "bad"; }
    turn.className = "wb-turn " + cls; turn.textContent = tx;
  }
  function wbClock() {
    var G = wbG; if (!G) return;
    var left = Math.max(0, WB_DUR - (G.live ? performance.now() - G.t0 : 0)), s = Math.ceil(left / 1000);
    $("wbTime").textContent = Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60);
    var C = 2 * Math.PI * 44, ring = $("wbRing");
    ring.style.strokeDasharray = C.toFixed(2); ring.style.strokeDashoffset = (C * (1 - left / WB_DUR)).toFixed(2);
    $("wbClock").className = "wb-clock" + (left <= 6000 ? " crit" : left <= 15000 ? " warn" : "");
  }
  function wbStep() {
    var G = wbG; if (!G || G.ended) return;
    var el0 = performance.now() - G.t0;
    wbClock();
    if (!G.ai.done && el0 >= G.ai.at) { G.ai.done = true; G.ai.time = G.ai.at; wbBuzz(12); wbUI(); wbCheck(); }
    if (el0 >= WB_DUR) wbTimeUp();
  }
  function wbTimeUp() {
    var G = wbG; if (!G || G.ended) return;
    if (!G.locked) {
      var w = wbWord(); G.locked = true; G.pTime = WB_DUR;
      G.pWord = w.length >= 3 && wbIsWord(w) ? w : "";
    }
    if (!G.ai.done) { G.ai.done = true; G.ai.time = G.ai.at; }
    wbFinish();
  }
  function wbConfirm() {
    var G = wbG; if (!G || !G.live || G.locked || G.ended) return;
    var w = wbWord();
    if (w.length < 3) return;
    if (!wbIsWord(w)) {
      G.badOn = true; G.msg = "«" + w.toUpperCase() + "» no está en el diccionario";
      G.word.forEach(function (t) { t.el.classList.remove("bad"); void t.el.offsetWidth; t.el.classList.add("bad"); });
      wbBuzz([30, 40, 30]); wbUI();
      clearTimeout(G.msgT); G.msgT = setTimeout(function () { if (wbG === G) { G.msg = ""; G.word.forEach(function (t) { t.el.classList.remove("bad"); }); wbUI(); } }, 1700);
      return;
    }
    G.locked = true; G.pWord = w; G.pTime = Math.round(performance.now() - G.t0); G.msg = "";
    G.word.forEach(function (t, i) { t.el.style.setProperty("--d", i * 70 + "ms"); t.el.classList.add("lock"); });
    wbBuzz([12, 30, 18]); wbUI(); wbCheck();
  }
  function wbCheck() { var G = wbG; if (G && G.locked && G.ai.done && !G.ended) wbFinish(); }
  function wbFinish() {
    var G = wbG; if (!G || G.ended) return;
    G.ended = true; clearInterval(wbTick); wbTick = 0; wbClock(); wbUI();
    wbLater(function () { wbResult(); }, 750);
  }

  /* ----- resultado ----- */
  function wbCol(box, title, word, time, win, who) {
    box.textContent = ""; box.className = "wb-col " + who + (win ? " win" : "");
    var h = el("b", "who"); h.textContent = title; box.appendChild(h);
    var row = el("div", "wrow");
    if (word) word.split("").forEach(function (ch, i) {
      var t = el("span", "mt"); t.textContent = ch.toUpperCase(); t.style.animationDelay = 200 + i * 70 + "ms"; row.appendChild(t);
    }); else { var no = el("i", "none"); no.textContent = "Sin palabra"; row.appendChild(no); }
    box.appendChild(row);
    var n = el("div", "num"), l = el("span"), tm = el("span");
    l.innerHTML = "<b>" + word.length + "</b> letras"; tm.innerHTML = "<b>" + (time == null ? "—" : wbFmt(time)) + "</b> de tiempo";
    n.appendChild(l); n.appendChild(tm); box.appendChild(n);
  }
  function wbResult() {
    var G = wbG; if (!G) return;
    var a = G.pWord.length, b = G.ai.word.length, outcome, why;
    if (a > b) { outcome = "win"; why = "Tu palabra tiene más letras (" + a + " contra " + b + ")."; }
    else if (a < b) { outcome = "lose"; why = a ? "La IA formó una palabra más larga (" + b + " contra " + a + ")." : "No llegaste a formar una palabra a tiempo."; }
    else if (G.pTime < G.ai.at) { outcome = "win"; why = "Mismas letras (" + a + "), pero terminaste primero."; }
    else if (G.pTime > G.ai.at) { outcome = "lose"; why = "Mismas letras (" + a + "), pero la IA terminó primero."; }
    else { outcome = "draw"; why = "Mismas letras y mismo tiempo."; }
    if (outcome === "win") wbWins.me++; else if (outcome === "lose") wbWins.ai++;
    var v = $("wbVerdict"); v.className = "wb-verdict " + outcome; v.textContent = outcome === "win" ? "¡Ganaste!" : outcome === "lose" ? "Perdiste" : "Empate";
    $("wbWhy").textContent = why;
    wbCol($("wbColMe"), $("wbMeName").textContent, G.pWord, G.pWord ? G.pTime : null, outcome === "win", "me");
    wbCol($("wbColAi"), $("wbAiName").textContent, G.ai.word, G.ai.time, outcome === "lose", "ai");
    $("wbBest").textContent = G.best ? "Mejor palabra posible: " + G.best.toUpperCase() + " (" + G.best.length + " letras)" : "";
    $("wbTally").textContent = "Marcador · Tú " + wbWins.me + " – " + wbWins.ai + " IA";
    wbShow("res"); wbBuzz(outcome === "win" ? [20, 40, 30, 40, 60] : 20);
  }

  /* ----- eventos ----- */
  $("mnWord").addEventListener("click", function () { closeMenuThen(wbOpen); });
  $("wbClose").addEventListener("click", function () { closeLayer("wordbattle"); });
  $("wbLeave").addEventListener("click", function () { closeLayer("wordbattle"); });
  $("wbLevel").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    wbLevel = b.dataset.l; try { localStorage.setItem(WB_LS, wbLevel); } catch (x) { /* sin almacenamiento */ } wbLevelUI();
  });
  $("wbPlay").addEventListener("click", function () {
    if (wbD) { wbRound(); return; }
    wbStartUI(); wbLoad(function () { if (wbOpenNow) { wbStartUI(); } }); wbStartUI();
  });
  $("wbAgain").addEventListener("click", wbRound);
  $("wbOk").addEventListener("click", wbConfirm);
  $("wbUndo").addEventListener("click", wbUndo);
  $("wbClear").addEventListener("click", wbClearAll);
  $("wbShuffle").addEventListener("click", wbMix);
  window.addEventListener("resize", function () { if (wbG) wbLayout(); });
  document.addEventListener("keydown", function (e) {
    var G = wbG; if ($("wb").hidden || !G || !G.live || G.locked || G.ended || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Enter") { e.preventDefault(); wbConfirm(); }
    else if (e.key === "Backspace") { e.preventDefault(); wbUndo(); }
    else if (e.key.length === 1) {
      var ch = e.key.toLowerCase(), t = G.tiles.filter(function (x) { return x.ch === ch && G.word.indexOf(x) < 0; })[0];
      if (t) wbToggle(t);
    }
  });
