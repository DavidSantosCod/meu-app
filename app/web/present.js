/* Passador de slides: o slide em tela cheia no celular ou tablet. Toque à direita avança, à esquerda volta; projeta versículo e volta ao slide. */
(function () {
  'use strict';
  var esc = DS.esc, S = null, box = null, typing = false, gate = false, awake = null, lock = null, lastTap = 0, drawn = '';
  var css = document.createElement('style');
  css.textContent = '#pr{position:fixed;inset:0;z-index:8;background:#000;color:#fff;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;overflow:hidden}#pr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1}' +
    '#pr .st{position:relative;flex:1;min-height:0;background:#000}#pr .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}#pr .in img{max-width:100%;max-height:100%;min-height:0;object-fit:contain;pointer-events:none}#pr .tx{padding:4vmin 13vmin;text-align:center;white-space:pre-wrap;font-weight:600;line-height:1.3;max-height:100%;overflow:hidden}#pr .tx small{display:block;color:#ecd08a;font-size:.62em;margin-bottom:.5em}#pr .big{font-size:22vmin;font-weight:800;line-height:1}#pr .nt{color:#a9a9b0;font-size:15px;margin-top:10px;text-align:center;padding:0 40px}' +
    '#pr .z{position:absolute;top:0;bottom:0;display:flex;align-items:center;font-size:40px;color:#fff;text-shadow:0 0 8px #000;transition:background .25s}#pr .z b{opacity:.4}#pr .zl{left:0;width:40%;padding-left:max(10px,env(safe-area-inset-left))}#pr .zr{right:0;width:60%;justify-content:flex-end;padding-right:max(10px,env(safe-area-inset-right))}#pr .z.hit{transition:none}#pr .zl.hit{background:linear-gradient(90deg,rgba(255,255,255,.28),transparent)}#pr .zr.hit{background:linear-gradient(270deg,rgba(255,255,255,.28),transparent)}' +
    '#pr .nx{display:none}@media(orientation:portrait){#pr .in.two{justify-content:flex-start;padding-top:calc(24px + env(safe-area-inset-top))}#pr .in.two img{max-height:54%}#pr .nx{display:block;width:56%;margin-top:22px;color:#a9a9b0;font-size:12px;letter-spacing:.1em}#pr .nx img{display:block;width:100%;max-height:none!important;margin-top:6px;opacity:.75;border-radius:6px}}' +
    '#pr .bar{position:relative;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:#161618}#pr .bar button{padding:12px 14px;color:#fff;background:#2f2f33;min-height:46px}#pr .bar button.go{background:#2f6fb5}#pr .bar button.bk{background:#f5a623;color:#1b1300}#pr .bar .n{color:#c9c9cf;font-weight:700;padding:0 4px;white-space:nowrap}#pr .bar .sp{flex:1}#pr .bar input{flex:1;min-width:120px;background:#0f0f10;color:#fff;border:1px solid #444;user-select:text;-webkit-user-select:text}' +
    '#pr .gate{position:absolute;inset:0;z-index:3;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:24px}#pr .gate b{font-size:24px}';
  document.head.appendChild(css);
  function ppt() { return S.ppt.active && S.ppt.kind !== 'stream'; }
  /** O slide da apresentação está mesmo na tela (sem versículo ou outra coisa por cima)? */
  function onSlide() { return ppt() && S.mode === 'hide'; }
  function img(n) { return '<img src="/ppt/' + n + '.png?' + encodeURIComponent(S.ppt.file) + '" alt="">'; }
  function back() { if (ppt() && !onSlide()) return { cmd: 'ppt.back', text: '↩ Voltar ao slide' + (S.ppt.slide ? ' ' + S.ppt.slide : '') }; if (S.pdf && !(S.deck && S.deck.type === 'pdf')) return { cmd: 'pdf.back', text: '↩ Voltar à página ' + (S.pdf.index + 1) }; return null; }
  function stage() {
    var p = S.ppt, deck = S.deck, cur = DS.current(S), m = cur && cur.media, i;
    if (onSlide()) {
      if (p.thumbs && p.slide && p.slide <= p.thumbs) return '<div class="in' + (p.slide < p.thumbs ? ' two' : '') + '">' + img(p.slide) + (p.slide < p.thumbs ? '<div class="nx">A SEGUIR' + img(p.slide + 1) + '</div>' : '') + '</div>';
      return '<div class="in"><div class="big">' + (p.slide || '▶') + '</div><div class="nt">' + (p.slide ? 'Slide ' + p.slide + (p.total ? ' de ' + p.total : '') : esc(p.file) + '<br>Toque dos lados para passar os slides') + '</div></div>';
    }
    if (!deck) return '<div class="in"><div class="nt">Nada no ar agora.</div></div>';
    if (m && (deck.type === 'pdf' || m.kind === 'image')) { i = deck.slides[S.index + 1]; i = i && i.media; return '<div class="in' + (i ? ' two' : '') + '"><img src="/media/' + esc(m.id) + '" alt="">' + (i ? '<div class="nx">A SEGUIR<img src="/media/' + esc(i.id) + '" alt=""></div>' : '') + '</div>'; }
    if (!cur) return '<div class="in"><div class="nt">' + esc(deck.title) + '<br>Só o fundo no ar. Toque à direita para a letra.</div></div>';
    return '<div class="in"><div class="tx">' + (deck.type === 'bible' ? '<small>' + esc(deck.title + ':' + cur.label) + '</small>' : '') + esc(m ? m.name : cur.text) + '</div>' + (S.mode === 'black' || S.mode === 'clear' ? '<div class="nt">' + (S.mode === 'black' ? 'Tela preta na projeção' : 'Letra escondida na projeção') + '</div>' : '') + '</div>';
  }
  function count() { return onSlide() ? S.ppt.slide ? S.ppt.slide + (S.ppt.total ? ' / ' + S.ppt.total : '') : '' : S.deck && S.deck.slides.length > 1 && S.index >= 0 ? (S.index + 1) + ' / ' + S.deck.slides.length : ''; }
  function refs() { var cur = DS.current(S); return onSlide() ? S.ppt.refs && S.ppt.refs[S.ppt.slide] || [] : S.deck && S.deck.type === 'pdf' && cur && cur.refs || []; }
  function bar() {
    if (typing) return '<button data-pr="untype">✕</button><input id="pr-ref" placeholder="Ex.: jo 3 16" autocomplete="off" enterkeyhint="go"><button class="go" data-pr="ref">✝ Projetar</button>';
    var b = back();
    return '<button data-pr="close">✕ Sair</button>' + (document.fullscreenEnabled && !document.fullscreenElement ? '<button data-pr="full">⛶</button>' : '') + '<span class="n">' + count() + '</span><span class="sp"></span>' + refs().slice(0, 4).map(function (x) { return '<button class="go" data-prv="' + x.b + ',' + x.c + ',' + x.v + '">✝ ' + esc(x.label) + '</button>'; }).join('') + '<button data-pr="type">✝ ' + (refs().length ? 'Outro' : 'Versículo') + '</button>' + (b ? '<button class="bk" data-cmd2="' + b.cmd + '">' + b.text + '</button>' : '');
  }
  /** Texto comprido diminui até caber. */
  function fit() { var t = box && box.querySelector('.tx'), h = box && box.querySelector('.st').clientHeight, n; if (!t) return; for (n = Math.min(54, innerWidth / 14 + 14); n >= 13; n -= 2) { t.style.fontSize = n + 'px'; if (t.scrollHeight <= h - 6 && t.offsetHeight <= h) break; } }
  function draw() {
    if (!box || !S) return;
    var s = stage(), b = bar(), st = box.querySelector('.in');
    if (s !== drawn || !st) { drawn = s; if (st) st.remove(); box.querySelector('.st').insertAdjacentHTML('afterbegin', s); }
    var el = box.querySelector('.bar'); if (el.dataset.h !== b) { el.dataset.h = b; el.innerHTML = b; if (typing) box.querySelector('#pr-ref').focus(); }
    fit();
  }
  /** Tela cheia, deitado se der, e sem apagar a tela. O bloqueio oficial só existe em https; na rede local, um vídeo preto por trás segura a tela acesa. */
  function full() {
    var root = document.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
    if (ask && !document.fullscreenElement) { try { var r = ask.call(root, { navigationUI: 'hide' }); if (r && r.catch) r.catch(function () {}); } catch (e) { /* iPhone não tem */ } }
    if (awake) { var q = awake.play(); if (q && q.catch) q.catch(function () {}); }
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {});
  }
  function step(delta, zone) {
    var now = Date.now(); if (now - lastTap < 180) return; lastTap = now;
    if (navigator.vibrate) navigator.vibrate(12);
    if (zone) { zone.classList.add('hit'); setTimeout(function () { zone.classList.remove('hit'); }, 60); }
    if (awake && awake.paused) { var q = awake.play(); if (q && q.catch) q.catch(function () {}); }
    DS.cmd(delta > 0 ? 'next' : 'prev');
  }
  function open(ask) {
    if (box) return; typing = false; drawn = ''; gate = !!ask;
    box = document.createElement('div'); box.id = 'pr';
    box.innerHTML = '<video src="/acordado.mp4" muted loop playsinline></video><div class="st"><div class="z zl"><b>‹</b></div><div class="z zr"><b>›</b></div></div><div class="bar"></div>' + (gate ? '<div class="gate"><b>Passador de slides</b><span>Toque para começar</span><span style="color:#a9a9b0;font-size:14px">Direita avança · esquerda volta</span></div>' : '');
    document.body.appendChild(box); awake = box.querySelector('video'); awake.muted = true;
    var from = null, zones = box.querySelector('.st');
    zones.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; });
    zones.addEventListener('pointercancel', function () { from = null; });
    zones.addEventListener('pointerup', function (e) {
      if (!from) return; var dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
      if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx)) return;
      var right = Math.abs(dx) > 45 ? dx < 0 : e.clientX >= innerWidth * 0.4; step(right ? 1 : -1, box.querySelector(right ? '.zr' : '.zl'));
    });
    box.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('.gate')) { gate = false; box.querySelector('.gate').remove(); full(); draw(); return; }
      var t = e.target.closest('[data-pr],[data-prv],[data-cmd2]'); if (!t) return; var d = t.dataset, q;
      if (d.prv) { q = d.prv.split(','); DS.cmd('ppt.verse', { b: +q[0], c: +q[1], v: +q[2] }); }
      else if (d.cmd2) DS.cmd(d.cmd2);
      else if (d.pr === 'close') close();
      else if (d.pr === 'full') full();
      else if (d.pr === 'type') { typing = true; draw(); }
      else if (d.pr === 'untype') { typing = false; draw(); }
      else if (d.pr === 'ref') send();
    });
    if (!gate) full(); draw();
  }
  function send() { var q = box.querySelector('#pr-ref').value.trim(); if (q) DS.cmd('bible.ref', { q: q, direct: true }).then(function (r) { if (r.ok) { typing = false; draw(); } }); }
  function close() { if (!box) return; awake.pause(); awake.removeAttribute('src'); awake.load(); box.remove(); box = awake = null; if (lock) { lock.release().catch(function () {}); lock = null; } if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); }
  document.addEventListener('fullscreenchange', draw); window.addEventListener('resize', draw);
  document.addEventListener('visibilitychange', function () { if (box && !gate && document.visibilityState === 'visible') { var q = awake.play(); if (q && q.catch) q.catch(function () {}); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); } });
  // Passador bluetooth ou teclado também servem.
  document.addEventListener('keydown', function (e) { if (!box || gate) return; if (typing) { if (e.key === 'Enter') send(); return; } if (/^(ArrowRight|PageDown| )$/.test(e.key)) { e.preventDefault(); step(1, box.querySelector('.zr')); } else if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); step(-1, box.querySelector('.zl')); } });
  window.Present = { open: open, close: close, update: function (state) { S = state; draw(); }, img: img };
})();
