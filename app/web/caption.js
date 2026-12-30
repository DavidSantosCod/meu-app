/* Saída para a live: só a letra, com fundo transparente e visual próprio. Usado na página /live, na prévia do operador e no programa (padrões e limites). */
(function (root) {
  'use strict';
  var STYLE = { font: 'Montserrat', size: 58, color: '#ffffff', bold: true, upper: true, align: 'center', line: 1.2, outline: 0, outlineColor: '#000000', shadow: 60, box: 'none', boxColor: '#000000', boxAlpha: 55, radius: 14, v: 'bottom', my: 7, mx: 5, width: 80, maxH: 34, anim: 'fade', time: 0.4, ref: true, refSize: 34, refColor: '#ffd24a' };
  var CHOICES = { align: ['left', 'center', 'right'], v: ['top', 'center', 'bottom'], box: ['none', 'line', 'block', 'full'], anim: ['cut', 'fade', 'slide'] };
  var LIMITS = { size: [16, 200], line: [0.9, 2], outline: [0, 16], shadow: [0, 100], boxAlpha: [0, 100], radius: [0, 60], my: [0, 45], mx: [0, 40], width: [20, 100], maxH: [10, 100], time: [0, 3], refSize: [12, 120] };
  function fixStyle(value, base) {
    var v = value && typeof value === 'object' ? value : {}, out = {};
    Object.keys(STYLE).forEach(function (k) {
      var d = base && base[k] !== undefined ? base[k] : STYLE[k], x = v[k];
      if (typeof x !== typeof d) x = d;
      if (CHOICES[k] && CHOICES[k].indexOf(x) < 0) x = d;
      if (LIMITS[k]) x = isFinite(x) ? Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], x)) : d;
      if (/color$/i.test(k) && !/^#[0-9a-f]{6}$/i.test(x)) x = d;
      if (k === 'font') x = String(x).replace(/["\\;{}<>]/g, '').slice(0, 80) || d;
      out[k] = x;
    });
    return out;
  }
  var BIBLE = { size: 44, upper: false, align: 'left', box: 'block', width: 84, bold: false };
  function fix(value) {
    var v = value && typeof value === 'object' ? value : {}, yes = function (x) { return x !== false; };
    return { on: yes(v.on), songs: yes(v.songs), hymns: yes(v.hymns), bibles: yes(v.bibles), song: fixStyle(v.song), bible: fixStyle(v.bible, BIBLE) };
  }
  /** O que a live mostra agora, ou null. Tela preta, sem letra e esconder tiram a letra da live também. */
  function pick(state) {
    var c = state.caption, deck = state.deck, slide = deck && deck.slides[state.index]; if (!c || !c.on || !slide || state.mode !== 'show' || !slide.text) return null;
    if (deck.type === 'song' ? !c.songs : deck.type === 'hymn' ? !c.hymns : deck.type === 'bible' ? !c.bibles : true) return null;
    return { key: deck.id + '#' + state.index, text: slide.text, ref: deck.type === 'bible' ? slide.footer || '' : '', style: deck.type === 'bible' ? c.bible : c.song };
  }
  function rgba(hex, alpha) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + alpha / 100 + ')'; }
  function Caption(host) {
    var stage = document.createElement('div'), cur = null, last = null; stage.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;overflow:hidden'; host.appendChild(stage);
    function scale() { stage.style.transform = 'scale(' + (host.clientWidth || 1920) / 1920 + ')'; }
    function make(item) {
      var s = item.style, box = document.createElement('div'), inner = document.createElement('div'), text = document.createElement('div'), side = s.align, full = s.box === 'full', bg = s.box === 'none' ? '' : rgba(s.boxColor, s.boxAlpha);
      box.style.cssText = 'position:absolute;display:flex;box-sizing:border-box;' + (full ? 'left:0;right:0;padding:0 ' + s.mx + '%;' : 'left:' + s.mx + '%;right:' + s.mx + '%;') + (s.v === 'top' ? 'top:' + s.my + '%;' : s.v === 'bottom' ? 'bottom:' + s.my + '%;' : 'top:50%;translate:0 -50%;') + 'justify-content:' + (side === 'left' ? 'flex-start' : side === 'right' ? 'flex-end' : 'center');
      if (full) { box.style.background = bg; box.style.paddingTop = box.style.paddingBottom = '22px'; }
      inner.style.cssText = 'box-sizing:border-box;max-width:' + s.width + '%;text-align:' + side + ';font-family:"' + s.font + '",system-ui,sans-serif;font-weight:' + (s.bold ? 700 : 500) + ';color:' + s.color + ';line-height:' + s.line + ';' + (s.upper ? 'text-transform:uppercase;' : '') + 'white-space:pre-line;overflow-wrap:break-word;';
      if (s.box === 'block') { inner.style.background = bg; inner.style.borderRadius = s.radius + 'px'; inner.style.padding = '20px 36px'; }
      if (s.outline) { inner.style.webkitTextStroke = s.outline * 2 + 'px ' + s.outlineColor; inner.style.paintOrder = 'stroke fill'; inner.style.strokeLinejoin = 'round'; }
      if (s.shadow) inner.style.textShadow = '0 3px ' + Math.round(4 + s.shadow / 8) + 'px rgba(0,0,0,' + s.shadow / 100 + '),0 0 3px rgba(0,0,0,' + s.shadow / 130 + ')';
      var words = document.createElement('span'); words.textContent = item.text;
      if (s.box === 'line') words.style.cssText = 'background:' + bg + ';border-radius:' + s.radius + 'px;padding:.1em .4em;box-decoration-break:clone;-webkit-box-decoration-break:clone';
      text.appendChild(words); inner.appendChild(text);
      if (item.ref && s.ref) { var ref = document.createElement('div'), tag = document.createElement('span'); tag.textContent = item.ref; ref.style.cssText = 'text-transform:none;font-weight:700;color:' + s.refColor + ';font-size:' + s.refSize + 'px;margin-top:.35em'; if (s.box === 'line') tag.style.cssText = words.style.cssText; ref.appendChild(tag); inner.appendChild(ref); }
      box.appendChild(inner); box.fit = function () {
        // Versículo comprido: a letra diminui até caber na altura máxima.
        var size = s.size, max = 1080 * s.maxH / 100, tries = 0; if (s.box === 'line') inner.style.lineHeight = Math.max(s.line, 1.35);
        for (text.style.fontSize = size + 'px'; inner.offsetHeight > max && size > 14 && tries++ < 60;) { size *= 0.95; text.style.fontSize = size + 'px'; }
      };
      return box;
    }
    function update(item) {
      var key = item ? JSON.stringify([item.key, item.text, item.ref]) : '', look = item ? JSON.stringify(item.style) : ''; scale();
      if (last && last.key === key && last.look === look) return;
      var restyle = last && key && last.key === key, s = item ? item.style : last && last.style || STYLE, ms = restyle || s.anim === 'cut' ? 0 : s.time * 1000, old = cur;
      last = { key: key, look: look, style: s }; cur = null;
      if (item) {
        cur = make(item); stage.appendChild(cur); cur.fit();
        if (ms) cur.animate([{ opacity: 0, transform: s.anim === 'slide' ? 'translateY(' + (s.v === 'top' ? -50 : 50) + 'px)' : 'none' }, { opacity: 1, transform: 'none' }], { duration: ms, easing: 'ease-out' });
      }
      if (old) { if (!ms) old.remove(); else { var a = old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: 'ease-in', fill: 'forwards' }); a.onfinish = function () { old.remove(); }; setTimeout(function () { old.remove(); }, ms + 200); } }
    }
    window.addEventListener('resize', scale); if (window.ResizeObserver) new ResizeObserver(scale).observe(host);
    if (document.fonts) document.fonts.addEventListener('loadingdone', function () { if (cur) cur.fit(); });
    return { update: update };
  }
  var api = { STYLE: STYLE, LIMITS: LIMITS, fix: fix, pick: pick, Caption: Caption };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.LiveCaption = api;
})(this);
