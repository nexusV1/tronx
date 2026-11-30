  /* ---------- formato en vivo: tiñe el texto mientras se escribe (solo color, no cambia el ancho de las letras) ---------- */
  var hlEl = el("div", "bodyhl"), hlIn = el("div", "bodyhl-in"), hlOn = false, hlRaf = 0;
  hlEl.setAttribute("aria-hidden", "true"); hlEl.appendChild(hlIn);
  bodyEl.parentNode.insertBefore(hlEl, bodyEl);
  function hlEsc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function hlInline(t) {
    t = hlEsc(t);
    t = t.replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '<i class="hm">$1</i><i class="hb">$2</i><i class="hm">$1</i>');
    t = t.replace(/(~~)(?=\S)(.+?)(?<=\S)\1/g, '<i class="hm">$1</i><i class="hs">$2</i><i class="hm">$1</i>');
    t = t.replace(/(==)(?=\S)(.+?)(?<=\S)\1/g, '<i class="hm">$1</i><i class="hh">$2</i><i class="hm">$1</i>');
    t = t.replace(/(`)([^`\n]+)\1/g, '<i class="hm">$1</i><i class="hc">$2</i><i class="hm">$1</i>');
    t = t.replace(/(\[\[)([^\]\n]+)(\]\])/g, '<i class="hm">$1</i><i class="hl">$2</i><i class="hm">$3</i>');
    return t;
  }
  function hlRender() {
    hlRaf = 0;
    var n = cur(), v = bodyEl.value;
    hlOn = !!(n && n.type === "text" && !bodyEl.hidden && !readMode && v.length < 30000);
    hlEl.hidden = !hlOn; bodyEl.classList.toggle("hlon", hlOn);
    if (!hlOn) return;
    var dim = document.body.classList.contains("focus-dim"), curLn = dim ? v.slice(0, bodyEl.selectionStart).split("\n").length - 1 : -1, li = -1, inCode = false;
    function lineHtml(ln) {
      if (/^\s*```/.test(ln)) { inCode = !inCode; return '<i class="hm">' + hlEsc(ln) + "</i>"; }
      if (inCode) return '<i class="hc">' + hlEsc(ln) + "</i>";
      var m;
      if ((m = /^(#{1,6} )(.*)$/.exec(ln))) return '<i class="hm">' + m[1] + '</i><i class="hd">' + hlInline(m[2]) + "</i>";
      if ((m = /^(\s*)([-*+•] \[[ xX]\] )(.*)$/.exec(ln))) return m[1] + '<i class="hk' + (/[xX]/.test(m[2]) ? " on" : "") + '">' + m[2] + "</i>" + hlInline(m[3]);
      if ((m = /^(\s*)([-*+•] |\d+[.)] )(.*)$/.exec(ln))) return m[1] + '<i class="hk">' + m[2] + "</i>" + hlInline(m[3]);
      if ((m = /^(>\s?)(.*)$/.exec(ln))) return '<i class="hm">' + m[1] + '</i><i class="hq">' + hlInline(m[2]) + "</i>";
      if (/^\|.*\|\s*$/.test(ln)) return '<i class="hm">' + hlEsc(ln) + "</i>";
      return hlInline(ln);
    }
    var out = v.split("\n").map(function (ln) { li++; var r = lineHtml(ln); return dim ? '<span class="ln' + (li === curLn ? " cur" : "") + '">' + r + "</span>" : r; }).join("\n");
    hlIn.innerHTML = out + "\n";
    hlPos();
  }
  function hlPos() {
    if (!hlOn) return;
    hlEl.style.top = bodyEl.offsetTop + "px"; hlEl.style.left = bodyEl.offsetLeft + "px";
    hlEl.style.width = bodyEl.clientWidth + "px"; hlEl.style.height = bodyEl.clientHeight + "px";
    hlIn.style.transform = "translateY(" + (-bodyEl.scrollTop) + "px)";
  }
  function hlSchedule() { if (!hlRaf) hlRaf = requestAnimationFrame(hlRender); }
  bodyEl.addEventListener("input", hlSchedule);
  bodyEl.addEventListener("scroll", hlPos, { passive: true });
  window.addEventListener("resize", hlSchedule);
  if (window.ResizeObserver) new ResizeObserver(hlSchedule).observe(bodyEl);

  /* ---------- índice de títulos: saltar a una sección de una nota larga ---------- */
  function outlineItems() {
    var out = [], inCode = false, pos = 0;
    bodyEl.value.split("\n").forEach(function (ln) {
      var m;
      if (/^\s*```/.test(ln)) inCode = !inCode;
      else if (!inCode && (m = /^(#{1,6}) +(.+?)\s*#*\s*$/.exec(ln))) out.push({ lv: m[1].length, t: m[2].replace(/[*_~`=]/g, ""), at: pos });
      pos += ln.length + 1;
    });
    return out;
  }
  function jumpTo(pos) {
    bodyEl.focus({ preventScroll: true }); bodyEl.setSelectionRange(pos, pos);
    var cs = getComputedStyle(bodyEl), mi = el("div");
    mi.style.cssText = "position:absolute;visibility:hidden;top:0;left:-9999px;white-space:pre-wrap;overflow-wrap:break-word;box-sizing:border-box;width:" + bodyEl.clientWidth + "px;font:" + cs.font + ";line-height:" + cs.lineHeight + ";padding:" + cs.padding;
    mi.textContent = bodyEl.value.slice(0, pos); var mk = el("span"); mk.textContent = "\u200b"; mi.appendChild(mk); document.body.appendChild(mi);
    var y = mk.offsetTop; mi.remove();
    var sp = bodyEl.parentNode; while (sp && sp !== document.body && sp.scrollHeight <= sp.clientHeight + 2) sp = sp.parentNode;
    if (bodyEl.scrollHeight > bodyEl.clientHeight + 4) bodyEl.scrollTop = Math.max(0, y - 40);
    else if (sp && sp !== document.body) sp.scrollTop = Math.max(0, bodyEl.getBoundingClientRect().top - sp.getBoundingClientRect().top + sp.scrollTop + y - 80);
    hlSchedule();
  }
  function openOutline() {
    var box = $("outList"), it = outlineItems(); box.textContent = "";
    if (!it.length) { var p = el("p", "hint"); p.textContent = "Todavía no hay títulos. Empezá una línea con # para crear uno."; box.appendChild(p); }
    var base = it.length ? Math.min.apply(null, it.map(function (x) { return x.lv; })) : 1;
    it.forEach(function (x) {
      var b = el("button", "olrow lv" + Math.min(3, x.lv - base + 1)); b.type = "button"; b.textContent = x.t;
      b.addEventListener("click", function () { closeLayer("outline"); setTimeout(function () { jumpTo(x.at); }, 260); });
      box.appendChild(b);
    });
    $("outline").hidden = false; pushLayer("outline");
  }
  registerLayer("outline", function () { $("outline").hidden = true; });
  $("outlineClose").addEventListener("click", function () { closeLayer("outline"); });
  $("outline").addEventListener("click", function (e) { if (e.target === $("outline")) closeLayer("outline"); });
