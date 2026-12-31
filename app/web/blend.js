/* Unir projetores lado a lado (edge blending). Contas usadas pela tela de projeção, pelo painel e pelo programa. A altura da imagem vale 1. */
(function (root) {
  'use strict';
  function lim(v, min, max, d) { v = Number(v); return isFinite(v) ? Math.round(Math.max(min, Math.min(max, v)) * 1000) / 1000 : d; }
  /** Deixa a configuração completa e dentro dos limites. */
  function fix(value) {
    var v = value && typeof value === 'object' ? value : {}, seen = {}, list = (Array.isArray(v.list) ? v.list : []).filter(function (x) { return x && /^-?\d+$/.test(String(x.id)) && !seen[x.id] && (seen[x.id] = 1); }).slice(0, 4).map(function (x) { return { id: String(x.id), w: lim(x.w, 100, 20000, 1920), h: lim(x.h, 100, 20000, 1080), lum: lim(x.lum, 20, 100, 100) }; });
    var seams = []; for (var i = 0; i < Math.max(0, list.length - 1); i++) { var s = Array.isArray(v.seams) && v.seams[i] || {}; seams.push({ size: lim(s.size, 0, 60, 15), curve: lim(s.curve, 0.5, 4, 2), mid: lim(s.mid, 0.2, 0.8, 0.5) }); }
    return { on: !!v.on && list.length > 1, list: list, seams: seams, gamma: lim(v.gamma, 1, 3.2, 2.2), lift: lim(v.lift, 0, 20, 0), fit: v.fit === 'cover' ? 'cover' : 'contain' };
  }
  /** Lugar de cada projetor na imagem larga. */
  function layout(b) {
    var x = 0, parts = b.list.map(function (p, i) { var a = p.w / p.h, prev = i ? b.list[i - 1] : null, over = prev ? Math.min(a, prev.w / prev.h) * b.seams[i - 1].size / 100 : 0; x -= over; var out = { id: p.id, x: x, w: a, left: over, right: 0 }; x += a; return out; });
    parts.forEach(function (p, i) { if (parts[i + 1]) p.right = parts[i + 1].left; });
    return { total: x || 16 / 9, parts: parts };
  }
  /** Quanto de LUZ este lado manda no ponto t da emenda (0 = começo, apagado; 1 = fim, aceso). Os dois lados somam sempre o mesmo. */
  function light(t, seam) { return t < 0.5 ? seam.mid * Math.pow(2 * t, seam.curve) : 1 - (1 - seam.mid) * Math.pow(2 * (1 - t), seam.curve); }
  /** Máscara preta em degradê. O projetor responde à luz numa curva (gama), por isso a conta é desfeita aqui. */
  function mask(seam, gamma, toRight) {
    var stops = []; for (var i = 0; i <= 32; i++) { var t = i / 32; stops.push('rgba(0,0,0,' + (1 - Math.pow(Math.max(0, light(t, seam)), 1 / gamma)).toFixed(4) + ') ' + (t * 100).toFixed(2) + '%'); }
    return 'linear-gradient(' + (toRight ? '90deg' : '270deg') + ',' + stops.join(',') + ')';
  }
  var api = { fix: fix, layout: layout, light: light, mask: mask };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Blend = api;
})(this);
