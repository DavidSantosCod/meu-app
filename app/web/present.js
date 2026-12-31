/* Passador de slides: o slide em tela cheia no celular ou tablet. Toque à direita avança, à esquerda volta; projeta versículo e volta ao slide. */
(function () {
  'use strict';
  var esc = DS.esc, version = '', S = null, box = null, gate = false, awake = null, lock = null, lastTap = 0, drawn = '';
  var css = document.createElement('style');
  css.textContent = '#pr{position:fixed;inset:0;z-index:8;background:#000;color:#fff;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;overflow:hidden}#pr video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:1}' +
    '#pr .st{position:relative;flex:1;min-height:0;background:#000}#pr .in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}#pr .in>img{width:100%;height:100%;min-height:0;object-fit:contain;pointer-events:none}#pr .tx{padding:4vmin 13vmin;text-align:center;white-space:pre-wrap;font-weight:600;line-height:1.3;max-height:100%;overflow:hidden}#pr .tx small{display:block;color:#ecd08a;font-size:.62em;margin-bottom:.5em}#pr .big{font-size:22vmin;font-weight:800;line-height:1}#pr .nt{color:#a9a9b0;font-size:15px;margin-top:10px;text-align:center;padding:0 40px}' +
    '#pr .z{position:absolute;top:0;bottom:0;display:flex;align-items:center;font-size:40px;color:#fff;text-shadow:0 0 8px #000;transition:background .25s}#pr .z b{opacity:.4}#pr .zl{left:0;width:40%;padding-left:max(10px,env(safe-area-inset-left))}#pr .zr{right:0;width:60%;justify-content:flex-end;padding-right:max(10px,env(safe-area-inset-right))}#pr .z.hit{transition:none}#pr .zl.hit{background:linear-gradient(90deg,rgba(255,255,255,.28),transparent)}#pr .zr.hit{background:linear-gradient(270deg,rgba(255,255,255,.28),transparent)}' +
    '#pr .nx{display:none}@media(orientation:portrait){#pr .in.two{justify-content:flex-start;padding-top:calc(24px + env(safe-area-inset-top))}#pr .in.two>img{height:auto;max-height:54%}#pr .nx{display:block;width:56%;margin-top:22px;color:#a9a9b0;font-size:12px;letter-spacing:.1em}#pr .nx img{display:block;width:100%;margin-top:6px;opacity:.75;border-radius:6px}}' +
    '#pr .bar{position:relative;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));background:#161618}#pr .bar button{padding:12px 14px;color:#fff;background:#2f2f33;min-height:46px}#pr .bar button.go{background:#2f6fb5}#pr .bar button.bk{background:#f5a623;color:#1b1300}#pr .bar .n{color:#c9c9cf;font-weight:700;padding:0 4px;white-space:nowrap}#pr .bar .sp{flex:1}#pr .bar input{flex:1;min-width:120px;background:#0f0f10;color:#fff;border:1px solid #444;user-select:text;-webkit-user-select:text}' +
    '#pr .gate{position:absolute;inset:0;z-index:3;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:24px}#pr .gate b{font-size:24px}' +
    '.vk{position:absolute;inset:0;z-index:4;background:#111113;color:#fff;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none}.vk.solo{position:fixed;z-index:8}.vk .hd{display:flex;align-items:center;gap:8px;padding:8px max(10px,env(safe-area-inset-right)) 8px max(10px,env(safe-area-inset-left));background:#1b1b1e}.vk .hd b{flex:1;min-width:0;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vk button{color:#fff;background:#2f2f33;border-radius:12px;min-height:46px;padding:8px 12px}.vk .hd button.on{background:#2f6fb5}' +
    '.vk .bd{flex:1;overflow-y:auto;padding:10px max(10px,env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))}.vk h6{margin:4px 2px 8px;font-size:12px;letter-spacing:.1em;color:#a9a9b0;text-transform:uppercase}.vk .gr{display:grid;gap:7px;margin-bottom:14px}.vk .bk{grid-template-columns:repeat(auto-fill,minmax(82px,1fr))}.vk .bk button{padding:8px 4px;line-height:1.15;overflow:hidden}.vk .bk big{display:block;font-size:19px;font-weight:800}.vk .bk small{display:block;font-size:10.5px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.vk .nu{grid-template-columns:repeat(auto-fill,minmax(58px,1fr))}.vk .nu button{font-size:20px;font-weight:700;min-height:54px;padding:4px}.vk .ci{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:14px}.vk .ci button{background:#2f6fb5}' +
    '.vk input{flex:1;min-width:0;height:46px;background:#0f0f10;color:#fff;border:1px solid #55555c;border-radius:12px;padding:8px 12px;font-size:17px;user-select:text;-webkit-user-select:text}.vk .rs{padding-bottom:45vh!important}.vk .rs>button{display:block;width:100%;text-align:left;margin-bottom:7px;padding:10px 12px;font-weight:500;line-height:1.35}.vk .rs>button b{display:block;color:#ecd08a;font-size:14px;margin-bottom:2px}.vk .rs mark{background:none;color:#ffd24a;font-weight:800}.vk .rs p{color:#a9a9b0;font-size:14px;margin:6px 2px 10px}' +
    '@media(min-width:1100px){.vk .bk{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}.vk .bk button{min-height:66px}.vk .bk big{font-size:24px}.vk .bk small{font-size:13px}.vk .nu{grid-template-columns:repeat(auto-fill,minmax(84px,1fr))}.vk .nu button{font-size:26px;min-height:68px}}';
  document.head.appendChild(css);
  /* ---------- versículo por botões: livro, capítulo, versículo ---------- */
  var GROUPS = [[0, 4, 'Pentateuco', '#7a5a2e'], [5, 16, 'Históricos', '#8a4a3a'], [17, 21, 'Poéticos', '#3f7a52'], [22, 26, 'Profetas maiores', '#96602a'], [27, 38, 'Profetas menores', '#7d6a2f'], [39, 42, 'Evangelhos', '#2f6f8f'], [43, 43, 'Atos', '#a0463c'], [44, 56, 'Cartas de Paulo', '#5b5296'], [57, 64, 'Cartas gerais', '#7a4a86'], [65, 65, 'Apocalipse', '#8c3344']];
  var CHAPS = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
  var books = null, side = null;
  function loadBooks() { return books ? Promise.resolve(books) : DS.get('/api/db').then(function (d) { return (books = d.books || []); }); }
  /** opts: cited (citações prontas), pick(b, c, v), type() e close(). */
  var lastQuery = '';
  /** Destaca no texto as palavras procuradas, sem ligar para acento. */
  function mark(text, words) {
    return String(text).split(/([A-Za-zÀ-ÿ0-9']+)/).map(function (part, i) { if (i % 2 === 0) return esc(part); var p = DS.plain(part), hit = words.some(function (w, k) { return k === words.length - 1 ? p.indexOf(w) === 0 : p === w; }); return hit ? '<mark>' + esc(part) + '</mark>' : esc(part); }).join('');
  }
  function picker(host, solo, opts) {
    var el = document.createElement('div'), at = { b: -1, c: -1, n: 0 }, busy = 0; el.className = 'vk' + (solo ? ' solo' : ''); host.appendChild(el);
    function head(title, extra) { return '<div class="hd"><button data-k="' + (at.b < 0 ? 'x' : 'back') + '">' + (at.b < 0 ? '✕' : '←') + '</button><b>' + title + '</b>' + (extra || '') + '</div>'; }
    function nums(n, key) { var h = '<div class="gr nu">'; for (var i = 0; i < n; i++) h += '<button data-k="' + key + '" data-n="' + i + '">' + (i + 1) + '</button>'; return h + '</div>'; }
    /** Procura enquanto digita: trecho do versículo, referência ou nome do livro. Quem procura é o computador. */
    var found = [], wait = 0, asked = 0;
    function search() {
      el.innerHTML = '<div class="hd"><button data-k="unsearch">←</button><input id="vk-q" value="' + esc(lastQuery) + '" placeholder="Trecho ou referência: nada me faltará, jo 3 16" autocomplete="off" autocorrect="off" enterkeyhint="search"><button data-k="wipe">✕</button></div><div class="bd rs"></div>';
      var q = el.querySelector('input'); q.addEventListener('input', function () { lastQuery = q.value; clearTimeout(wait); wait = setTimeout(ask, 180); });
      q.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter' && found.length) choose(0); }); q.focus(); q.select(); ask();
    }
    function ask() {
      var turn = ++asked, text = lastQuery.trim(), box = el.querySelector('.rs'); if (!box) return;
      if (text.length < 2) { found = []; box.innerHTML = '<p>Digite umas duas ou três palavras do versículo, do jeito que lembrar. Não precisa de acento.</p>'; return; }
      DS.get('/api/bible/live?v=' + encodeURIComponent(opts.version || '') + '&q=' + encodeURIComponent(text)).then(function (r) {
        if (turn !== asked || !(box = el.querySelector('.rs'))) return;
        var words = DS.plain(text).split(/[^a-z0-9']+/).filter(Boolean);
        found = r.books.slice(0, 4).map(function (b) { return { book: b }; }).concat(r.refs, r.hits);
        box.scrollTop = 0;
        box.innerHTML = found.length ? (r.total > r.hits.length ? '<p>' + r.total + ' versículos. Mostrando os ' + r.hits.length + ' primeiros; escreva mais uma palavra para afinar.</p>' : '') + found.map(function (x, i) { return '<button data-k="hit" data-n="' + i + '">' + (x.book != null ? '<b>📖 ' + esc(books[x.book].n) + '</b>Escolher o capítulo' : '<b>' + esc(x.ref) + '</b>' + (r.refs.indexOf(x) >= 0 ? esc(x.text) : mark(x.text, words))) + '</button>'; }).join('') : '<p>Nada encontrado com essas palavras. A frase pode estar diferente nesta versão da Bíblia: tente menos palavras.</p>';
      });
    }
    function choose(i) { var x = found[i]; if (!x) return; if (x.book != null) { at.b = x.book; at.c = -1; if (CHAPS[x.book] === 1) chapter(0); else show(); return; } if (x.v < 0) { at.b = x.b; chapter(x.c); return; } shut(); opts.pick(x.b, x.c, x.v, x.e); }
    function show() {
      var h;
      if (at.b < 0) {
        if (side == null) side = opts.cited.length && opts.cited[0].b < 39 ? 0 : 1;
        h = head('Livro', '<button data-k="side" data-n="0" class="' + (side ? '' : 'on') + '">Antigo</button><button data-k="side" data-n="1" class="' + (side ? 'on' : '') + '">Novo</button>' + '<button data-k="type" title="Procurar por trecho ou referência">🔎</button>') + '<div class="bd">';
        if (opts.cited.length) h += '<h6>Citados nesta apresentação</h6><div class="ci">' + opts.cited.map(function (x) { return '<button data-k="cited" data-r="' + x.b + ',' + x.c + ',' + x.v + '">✝ ' + esc(x.label) + '</button>'; }).join('') + '</div>';
        GROUPS.forEach(function (g) { if ((g[0] >= 39) !== !!side) return; h += '<h6>' + g[2] + '</h6><div class="gr bk">'; for (var b = g[0]; b <= g[1] && books[b]; b++) h += '<button data-k="book" data-n="' + b + '" style="background:' + g[3] + '"><big>' + esc(books[b].a) + '</big><small>' + esc(books[b].n) + '</small></button>'; h += '</div>'; });
        h += '</div>';
      } else if (at.c < 0) h = head(esc(books[at.b].n) + ' · capítulo') + '<div class="bd">' + nums(CHAPS[at.b], 'chap') + '</div>';
      else h = head(esc(books[at.b].n) + ' ' + (at.c + 1) + ' · versículo') + '<div class="bd">' + (at.n ? nums(at.n, 'verse') : '<h6>Carregando…</h6>') + '</div>';
      el.innerHTML = h;
    }
    /** Quantos versículos tem o capítulo, na versão em uso. */
    function chapter(c) {
      var turn = ++busy; at.c = c; at.n = 0; show();
      DS.get('/api/deck?spec=' + encodeURIComponent(JSON.stringify({ type: 'bible', v: opts.version || '', b: at.b, c: c }))).then(function (d) { if (turn !== busy) return; if (d.error) { DS.onError(d.error); at.c = -1; } else at.n = d.slides.length; show(); });
    }
    function shut() { el.remove(); if (opts.close) opts.close(); }
    el.addEventListener('click', function (e) {
      e.stopPropagation(); var t = e.target.closest('[data-k]'); if (!t) return; var k = t.dataset.k, n = +t.dataset.n, q;
      if (k === 'x') shut();
      else if (k === 'back') { busy++; if (at.c >= 0 && CHAPS[at.b] > 1) at.c = -1; else at.b = at.c = -1; show(); }
      else if (k === 'side') { side = n; show(); }
      else if (k === 'type') search();
      else if (k === 'unsearch') { asked++; at.b = at.c = -1; show(); }
      else if (k === 'wipe') { lastQuery = ''; search(); }
      else if (k === 'hit') choose(n);
      else if (k === 'book') { at.b = n; at.c = -1; if (CHAPS[n] === 1) chapter(0); else show(); }
      else if (k === 'chap') chapter(n);
      else if (k === 'verse') { q = [at.b, at.c, n]; shut(); opts.pick(q[0], q[1], q[2]); }
      else if (k === 'cited') { q = t.dataset.r.split(','); shut(); opts.pick(+q[0], +q[1], +q[2]); }
    });
    loadBooks().then(function () { if (opts.search) search(); else show(); }); return shut;
  }
  /** Todas as citações da apresentação aberta, sem repetir, na ordem dos slides. */
  function cited() {
    var out = [], seen = {}, add = function (list) { (list || []).forEach(function (x) { if (!seen[x.label] && out.length < 24) { seen[x.label] = 1; out.push(x); } }); };
    if (ppt()) { add(S.ppt.refs && S.ppt.refs[S.ppt.slide]); Object.keys(S.ppt.refs || {}).sort(function (a, b) { return a - b; }).forEach(function (k) { add(S.ppt.refs[k]); }); }
    else if (S.deck && S.deck.type === 'pdf') S.deck.slides.forEach(function (x) { add(x.refs); });
    return out;
  }
  function ppt() { return S.ppt.active && S.ppt.kind !== 'stream'; }
  /** O slide da apresentação está mesmo na tela (sem versículo ou outra coisa por cima)? */
  function onSlide() { return ppt() && S.mode === 'hide'; }
  function src(n, small) { return '/ppt/' + (!small && S.ppt.big && S.ppt.big[n] ? 'g' + n + '.jpg?' : n + '.png?') + encodeURIComponent(S.ppt.file); }
  function img(n, small) { return '<img src="' + src(n, small) + '" alt="">'; }
  /** Deixa o próximo e o anterior já carregados, para a troca ser na hora. */
  var ready = {};
  function preload() { if (!box || !onSlide()) return; [1, -1].forEach(function (d) { var n = S.ppt.slide + d, u; if (n < 1 || n > S.ppt.thumbs) return; u = src(n); if (!ready[u]) { if (Object.keys(ready).length > 12) ready = {}; ready[u] = new Image(); ready[u].src = u; } }); }
  function back() { if (ppt() && !onSlide()) return { cmd: 'ppt.back', text: '↩ Voltar ao slide' + (S.ppt.slide ? ' ' + S.ppt.slide : '') }; if (S.pdf && !(S.deck && S.deck.type === 'pdf')) return { cmd: 'pdf.back', text: '↩ Voltar à página ' + (S.pdf.index + 1) }; return null; }
  function stage() {
    var p = S.ppt, deck = S.deck, cur = DS.current(S), m = cur && cur.media, i;
    if (onSlide()) {
      if (p.thumbs && p.slide && p.slide <= p.thumbs) return '<div class="in' + (p.slide < p.thumbs ? ' two' : '') + '">' + img(p.slide) + (p.slide < p.thumbs ? '<div class="nx">A SEGUIR' + img(p.slide + 1, true) + '</div>' : '') + '</div>';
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
    var b = back();
    return '<button data-pr="close">✕ Sair</button>' + (document.fullscreenEnabled && !document.fullscreenElement ? '<button data-pr="full">⛶</button>' : '') + '<span class="n">' + count() + '</span><span class="sp"></span>' + refs().slice(0, 4).map(function (x) { return '<button class="go" data-prv="' + x.b + ',' + x.c + ',' + x.v + '">✝ ' + esc(x.label) + '</button>'; }).join('') + '<button data-pr="type">✝ ' + (refs().length ? 'Outro' : 'Versículo') + '</button>' + (b ? '<button class="bk" data-cmd2="' + b.cmd + '">' + b.text + '</button>' : '');
  }
  /** Texto comprido diminui até caber. */
  function fit() { var t = box && box.querySelector('.tx'), h = box && box.querySelector('.st').clientHeight, n; if (!t) return; for (n = Math.min(54, innerWidth / 14 + 14); n >= 13; n -= 2) { t.style.fontSize = n + 'px'; if (t.scrollHeight <= h - 6 && t.offsetHeight <= h) break; } }
  function draw() {
    if (!box || !S) return;
    var s = stage(), b = bar(), st = box.querySelector('.in');
    if (s !== drawn || !st) { drawn = s; if (st) st.remove(); box.querySelector('.st').insertAdjacentHTML('afterbegin', s); }
    var el = box.querySelector('.bar'); if (el.dataset.h !== b) { el.dataset.h = b; el.innerHTML = b; }
    fit(); preload();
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
    if (box) return; drawn = ''; gate = !!ask;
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
      else if (d.pr === 'type') picker(box, false, { cited: cited(), version: version, pick: function (b, c, v, e) { if (e > v) DS.cmd('bible.ref', { q: books[b].n + ' ' + (c + 1) + ':' + (v + 1) + '-' + (e + 1), v: version, direct: true }); else DS.cmd('ppt.verse', { b: b, c: c, v: v }); } });
    });
    if (!gate) full(); draw();
  }
  function close() { if (!box) return; awake.pause(); awake.removeAttribute('src'); awake.load(); box.remove(); box = awake = null; if (lock) { lock.release().catch(function () {}); lock = null; } if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); }
  document.addEventListener('fullscreenchange', draw); window.addEventListener('resize', draw);
  document.addEventListener('visibilitychange', function () { if (box && !gate && document.visibilityState === 'visible') { var q = awake.play(); if (q && q.catch) q.catch(function () {}); if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { lock = l; }, function () {}); } });
  // Passador bluetooth ou teclado também servem.
  document.addEventListener('keydown', function (e) { if (!box || gate || document.querySelector('.vk')) return; if (/^(ArrowRight|PageDown| )$/.test(e.key)) { e.preventDefault(); step(1, box.querySelector('.zr')); } else if (/^(ArrowLeft|PageUp)$/.test(e.key)) { e.preventDefault(); step(-1, box.querySelector('.zl')); } });
  window.Present = { version: function (v) { version = v; }, pick: function (pick, search) { picker(document.body, true, { cited: [], version: version, pick: pick, search: search }); }, open: open, close: close, update: function (state) { S = state; draw(); }, img: img };
})();
