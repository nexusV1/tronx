/* Marco "Absoluto Infinito" - Fase 7: destellos y partículas cósmicas exteriores.
   Cada destello/partícula es un grupo independiente (data-destello="n") con su propia posición, tamaño e intensidad, de modo que
   luego se pueda animar aparición, parpadeo, tamaño, desplazamiento flotante y sobrecarga sin tocar el resto.
   Coordenadas en píxeles de la referencia (hueco en 618,604). Todos quedan fuera del contorno metálico y de la foto. */
var ABP_DEFAULTS = {
  /* x, y, radio del núcleo, intensidad (0-1), largo de rayos (en radios de núcleo), rotación (grados) */
  main: [
    { x: 376, y: 115, s: 4.2, i: 0.92, ray: 9, rot: 0 },
    { x: 850, y: 120, s: 3.8, i: 0.85, ray: 8.5, rot: 0 },
    { x: 1034, y: 263, s: 3.0, i: 0.7, ray: 8, rot: 0 },
    { x: 168, y: 330, s: 2.5, i: 0.55, ray: 7.5, rot: 0 },
    { x: 303, y: 1008, s: 4.4, i: 1, ray: 9.5, rot: 0 },
    { x: 929, y: 972, s: 4.0, i: 0.9, ray: 9, rot: 0 }
  ],
  /* micropartículas: intensidad muy baja */
  micro: [
    { a: 18, r: 548, s: 1.3, i: 0.42 }, { a: 348, r: 566, s: 1.0, i: 0.32 }, { a: 37, r: 526, s: 0.9, i: 0.3 },
    { a: 100, r: 522, s: 1.2, i: 0.38 }, { a: 125, r: 518, s: 0.9, i: 0.28 }, { a: 140, r: 578, s: 1.1, i: 0.34 },
    { a: 160, r: 506, s: 0.8, i: 0.26 }, { a: 197, r: 530, s: 1.2, i: 0.4 }, { a: 307, r: 536, s: 1.0, i: 0.3 },
    { a: 328, r: 554, s: 1.3, i: 0.36 }
  ],
  intensity: 1,   /* brillo global (sobrecarga) */
  center: [618, 604], hole: 333
};
function abDestellos(K, P) {
  P = P || ABP_DEFAULTS;
  var CX = P.center[0], CY = P.center[1], HR = P.hole;
  function mp(x, y) { var dx = x - CX, dy = y - CY, r = Math.sqrt(dx * dx + dy * dy); if (r <= HR) return [x, y]; var s = (HR + (r - HR) * K) / r; return [CX + dx * s, CY + dy * s]; }
  function f1(v) { return (Math.round(v * 100) / 100).toString(); }
  var defs = '<radialGradient id="abp_g1"><stop offset="0" stop-color="#8B18FF" stop-opacity=".5"/><stop offset=".45" stop-color="#8B18FF" stop-opacity=".2"/><stop offset="1" stop-color="#5900D5" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="abp_g2"><stop offset="0" stop-color="#DCA1FF" stop-opacity=".85"/><stop offset=".5" stop-color="#BB55FF" stop-opacity=".32"/><stop offset="1" stop-color="#BB55FF" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="abp_g3"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".35" stop-color="#F8E9FF" stop-opacity=".9"/><stop offset="1" stop-color="#DCA1FF" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="abp_ry" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BB55FF" stop-opacity="0"/><stop offset=".3" stop-color="#DCA1FF" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#DCA1FF" stop-opacity=".45"/><stop offset="1" stop-color="#BB55FF" stop-opacity="0"/></linearGradient>' +
    '<linearGradient id="abp_rx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#BB55FF" stop-opacity="0"/><stop offset=".3" stop-color="#DCA1FF" stop-opacity=".45"/><stop offset=".5" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#DCA1FF" stop-opacity=".45"/><stop offset="1" stop-color="#BB55FF" stop-opacity="0"/></linearGradient>';
  var body = "";
  function circ(r, g) { return '<circle r="' + f1(r) + '" fill="url(#' + g + ')"/>'; }
  function spark(n, x, y, s, i, ray, rot) {
    i = Math.min(1, i * P.intensity);
    var q = mp(x, y), L = s * ray * 0.6, w = s * 0.55, o = '<g data-destello="' + n + '" transform="translate(' + f1(q[0]) + " " + f1(q[1]) + ")" + (rot ? " rotate(" + rot + ")" : "") + '" opacity="' + f1(i) + '">';
    o += '<g data-capa="resplandor">' + circ(s * 14, "abp_g1") + "</g>";
    o += '<g data-capa="halo">' + circ(s * 6.5, "abp_g2") + "</g>";
    if (ray) {
      o += '<g data-capa="rayos"><path d="M0 ' + f1(-L) + " L" + f1(w) + " 0 L0 " + f1(L) + " L" + f1(-w) + ' 0Z" fill="url(#abp_ry)"/>' +
        '<path d="M' + f1(-L) + " 0 L0 " + f1(-w) + " L" + f1(L) + " 0 L0 " + f1(w) + 'Z" fill="url(#abp_rx)"/></g>';
    }
    o += '<g data-capa="nucleo">' + circ(s * 2.3, "abp_g3") + "</g></g>";
    return o;
  }
  P.main.forEach(function (d, k) { body += spark("p" + k, d.x, d.y, d.s, d.i, d.ray, d.rot); });
  P.micro.forEach(function (d, k) {
    var t = d.a * Math.PI / 180;
    body += spark("m" + k, CX + d.r * Math.sin(t), CY - d.r * Math.cos(t), d.s, d.i, 0, 0);
  });
  return { defs: defs, body: '<g data-destellos="1">' + body + "</g>" };
}
