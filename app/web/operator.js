/* Tela do operador. Clique na lista = escolher (aparece no meio); clique no slide = projetar. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, esc = DS.esc;
  var S = null, db = null, host = { pin: '', displays: [], addresses: [], port: 0, update: { build: 0, ready: 0 } }, local = false, audioKey = '';
  var tab = 'songs', sel = null, mark = -1, query = { songs: '', hymns: '', bible: '' }, bibleBook = -1, bibleNav = '', alertTpl = '', alertVals = {}, dlg = null, dragId = null;
  var liveStage = Stage($('pvlive'), { still: false, onTube: function (x) { tubeNote(x); } }), nextStage = Stage($('pvnext'), { still: true, thumb: true });
  var TABS = [['songs', 'Músicas'], ['hymns', 'Harpa'], ['bible', 'Bíblia'], ['media', 'Mídia'], ['ppt', 'PPT e PDF'], ['raffle', 'Sorteio'], ['notes', 'Avisos']];
  var ICON = { song: '♪', hymn: 'H', bible: '✝', media: '▣', pdf: '📄', ppt: 'P', gslides: '🔗', text: 'T' };

  function toast(text, bad) { var t = $('toast'); t.textContent = text; t.className = bad ? 'err' : ''; t.style.display = 'block'; clearTimeout(toast.timer); toast.timer = setTimeout(function () { t.style.display = 'none'; }, bad ? 5000 : 2200); }
  /** Confirmação de que salvou: faixa verde no alto, por cima de tudo. */
  function saved(text) { toast('✔ ' + text); $('toast').className = 'ok'; clearTimeout(toast.timer); toast.timer = setTimeout(function () { $('toast').style.display = 'none'; }, 3200); }
  DS.onError = function (text) { toast(text, true); };
  function opt(value, label, current) { return '<option value="' + esc(value) + '"' + (String(value) === String(current) ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function typing() { var a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function specKey(spec) { return spec ? spec.type + ':' + (spec.type === 'bible' ? spec.v + ':' + spec.b + ':' + spec.c : spec.type === 'text' ? spec.text : spec.id) : ''; }
  function readText(file) { return file.arrayBuffer().then(function (buffer) { try { return new TextDecoder('utf-8', { fatal: true }).decode(buffer); } catch (e) { return new TextDecoder('windows-1252').decode(buffer); } }); }
  function pickFile(accept, done, many) { var input = $('file'); input.value = ''; input.accept = accept; input.multiple = !!many; input.onchange = function () { var files = Array.prototype.slice.call(input.files), chain = Promise.resolve(); files.forEach(function (f, i) { chain = chain.then(function () { return readText(f); }).then(function (text) { return done(text, f.name, i === files.length - 1, files.length); }); }); }; input.click(); }

  /* ---------- dados ---------- */
  function loadDb() { return DS.get('/api/db').then(function (d) { db = d; }); }
  function loadHost() { return DS.get('/api/host').then(function (h) { if (!h.error) host = h; }); }
  /** Quem projetou a partir da lista grande do culto volta para ela, no mesmo ponto, ao sair da projeção. */
  var fromBoard = true, boardTop = 0, lastRot = '';
  /** Um versículo, hino ou música por cima da apresentação? */
  function overShow() { return S.ppt.active && S.ppt.kind !== 'stream' && S.mode !== 'hide' && !!S.deck && /^(bible|song|hymn|text|media)$/.test(S.deck.type); }
  /** Esc: com um versículo por cima da apresentação, volta para ela; com a própria apresentação na tela, encerra. Nos dois casos sai sempre algo certo na projeção. */
  function escape() {
    if (overShow()) { setMode('hide'); return; }
    if (S.ppt.active && S.ppt.kind !== 'stream') DS.cmd('ppt.exit');
    goHome();
  }
  function goHome() {
    DS.cmd('home');
    if (!fromBoard) return;
    if (tab === 'ppt') { tab = 'songs'; renderPanel(); }
    select(null); renderPanelMarks(); renderTabs(); $('grid').scrollTop = boardTop;
  }
  function select(spec, markIndex) {
    mark = markIndex == null ? -1 : markIndex;
    if (spec) bibleNav = '';
    if (!spec) { sel = null; renderMid(); return Promise.resolve(); }
    return DS.get('/api/deck?spec=' + encodeURIComponent(JSON.stringify(spec))).then(function (deck) {
      if (deck.error) { sel = null; toast(deck.error, true); } else sel = deck;
      renderMid(); renderPanelMarks();
      if (mark >= 0) { var cell = $('grid').querySelector('.cell.mark'); if (cell) cell.scrollIntoView({ block: 'center' }); }
    });
  }
  function project(spec, index) { return DS.cmd('deck.open', { spec: spec, index: index || 0 }); }

  /* ---------- cabeçalho ---------- */
  /** Com o palco ligado, o que os músicos e o pregador veem aparece ao lado de "A seguir". */
  function stageView() {
    var box = $('pvstage'), on = !!db.settings.stage.on, frame = box.querySelector('iframe'), host = box.querySelector('.pvbox');
    if (on === !box.hidden && on === !!frame) return;
    box.hidden = !on; if (!on) { if (frame) frame.remove(); return; }
    frame = document.createElement('iframe'); frame.src = '/palco'; frame.title = 'Tela do palco'; frame.tabIndex = -1; host.appendChild(frame);
    var fit = function () { frame.style.transform = 'scale(' + host.clientWidth / 960 + ')'; }; fit(); if (!stageView.eye) { stageView.eye = new ResizeObserver(function () { var f = host.querySelector('iframe'); if (f) f.style.transform = 'scale(' + host.clientWidth / 960 + ')'; }); stageView.eye.observe(host); }
  }
  function renderHead() {
    if (!db) return;
    var s = db.settings; stageView();
    document.documentElement.classList.toggle('light', s.uiTheme === 'light');
    $('head').innerHTML = '<div class="logo">DS<span>-Projetor</span></div>' +
      '<button data-a="toggle" data-k="output" class="' + (s.output.on ? 'live' : '') + '"><span class="dot"></span>Projeção ' + (s.output.on ? 'ligada' : 'desligada') + '</button>' +
      '<button data-a="toggle" data-k="stage" class="' + (s.stage.on ? 'live' : '') + '"><span class="dot"></span>Palco ' + (s.stage.on ? 'ligado' : 'desligado') + '</button>' +
      '<button data-a="sim" class="' + (s.sim ? 'on' : '') + '" title="Abre a projeção numa janela, para testar sem um segundo monitor">🖥 Simulação</button>' +
      '<button data-a="wordbg" class="' + (s.wordBg && s.wordBg.on ? 'live' : '') + '" title="Troca o fundo sozinho quando a letra tem uma palavra com o nome de um vídeo ou imagem da Mídia"><span class="dot"></span>Fundo por palavra</button><button class="g" data-a="wordbg-dlg" title="Opções do fundo por palavra">⚙</button><button data-a="live-out" class="' + (S && S.caption && S.caption.on ? 'live' : '') + '" title="Letra com fundo transparente para a transmissão ao vivo: link e visual"><span class="dot"></span>Live</button>' +
      (host.update && host.update.ready > host.update.build ? '<button class="p" data-a="update-restart" title="A versão nova já foi baixada">⬇ Atualização pronta · reiniciar</button>' : '') + '<div class="sp"></div><button data-a="ui-theme" title="Trocar entre tema escuro e claro">' + (s.uiTheme === 'light' ? '🌙 Escuro' : '☀ Claro') + '</button><button data-a="dlg" data-d="phone">📱 Celular e telas</button><button data-a="dlg" data-d="theme">🎨 Temas</button><button data-a="dlg" data-d="config">⚙ Configurações</button>';
  }

  /** Barra de adicionar rápido: música, imagem, vídeo, áudio e link do YouTube, sem precisar trocar de aba. */
  function renderQuick() {
    if ($('quick').firstChild) return;
    $('quick').innerHTML = '<b>ADICIONAR</b><button data-a="song-new" title="Escrever ou colar uma letra">♪ Música</button><button data-a="song-web" title="Buscar a letra na internet">🌐 Letra da internet</button><button data-a="quick-media" data-k="image" title="Ctrl+I">🖼 Imagem</button><button data-a="quick-media" data-k="video" title="Ctrl+O">🎬 Vídeo</button><button data-a="quick-media" data-k="audio">♫ Áudio</button><button data-a="web-media" title="Vídeos e imagens grátis (Pexels, Pixabay…) e o Canva">🌐 Baixar</button><input type="text" id="qyt" placeholder="Cole um link (YouTube, Netflix, Globoplay…) e aperte Enter"><div id="cuts"></div><label title="O que for adicionado por esta barra já entra na lista do culto escolhido"><input type="checkbox" id="qculto" checked> já colocar em: <b id="qcn"></b></label>';
  }
  /* ---------- novidades de cada atualização ---------- */
  function newsDlg(all) {
    fetch('/novidades.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (list) {
      var news = list.filter(function (x) { return x.b <= db.build && (all || x.b > db.seenBuild); }); if (!news.length) { DS.cmd('news.seen'); return; }
      if (dlg && !all) return;
      if (dlg) closeDlg();
      openDlg('<h3><span>✨ ' + (all ? 'Novidades do DS-Projetor' : 'O programa foi atualizado') + '</span><button class="g" data-a="close">✕</button></h3><div class="body news">' + news.map(function (x) { var d = x.d.split('-'); return '<section><h4>Versão ' + x.b + '<small>' + d[2] + '/' + d[1] + '/' + d[0] + '</small></h4><ul>' + x.t.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>'; }).join('') + '</div><div class="foot newsfoot"><i>by David Santos</i><button class="p" data-a="close" autofocus>Entendi</button></div>', true);
      DS.cmd('news.seen');
    }).catch(function () { /* sem o arquivo: abre normalmente */ });
  }
  /* ---------- saída para a live: só a letra, com visual próprio ---------- */
  var LIVE_LOOKS = [
    ['Só a letra', { box: 'none', align: 'center', outline: 0, shadow: 70, v: 'bottom', my: 7, mx: 5, color: '#ffffff' }],
    ['Contorno', { box: 'none', align: 'center', outline: 4, outlineColor: '#000000', shadow: 30, v: 'bottom', my: 7, mx: 5, color: '#ffffff' }],
    ['Faixa inteira', { box: 'full', boxColor: '#000000', boxAlpha: 60, align: 'center', outline: 0, shadow: 20, v: 'bottom', my: 6, mx: 5, color: '#ffffff' }],
    ['Caixa escura', { box: 'block', boxColor: '#101116', boxAlpha: 78, radius: 16, align: 'center', outline: 0, shadow: 0, v: 'bottom', my: 7, mx: 5, color: '#ffffff' }],
    ['Caixa clara', { box: 'block', boxColor: '#ffffff', boxAlpha: 92, radius: 16, align: 'center', outline: 0, shadow: 0, v: 'bottom', my: 7, mx: 5, color: '#16181d', refColor: '#8a5a00' }],
    ['Canto esquerdo', { box: 'line', boxColor: '#000000', boxAlpha: 70, radius: 8, align: 'left', outline: 0, shadow: 0, v: 'bottom', my: 8, mx: 5, width: 60, color: '#ffffff' }]
  ];
  var lo = null;
  function liveOutDlg() {
    loadHost().then(function () {
      var here = location.origin + '/live', net = (host.addresses || []).map(function (a) { return a + '/live'; });
      lo = { tab: 'song', conf: JSON.parse(JSON.stringify(S.caption)), back: 'foto' };
      var link = function (label, url) { return '<div class="lolink"><span>' + label + '</span><code>' + esc(url) + '</code><button data-a="copy" data-c="' + esc(url) + '">📋 Copiar</button></div>'; };
      var d = openDlg('<h3><span>📡 Letra na live</span><button class="g" data-a="close">✕</button></h3><div class="body lo"><div class="loleft"><div class="seg" id="lo-tabs"></div><div id="lo-form"></div></div><div class="loright"><div id="lo-view"><div id="lo-cap"></div></div><div class="tools"><span class="mu">Fundo da prévia:</span><span class="seg" id="lo-back"></span></div><div id="lo-on"></div><h5>Link para o programa de transmissão</h5>' + link('Neste computador', here) + (net[0] ? link(host.fixed && host.fixed.state === 'ok' ? 'Outro PC (IP fixo)' : 'Outro PC da rede', net[0]) : '') + '<p class="mu">No OBS: <b>Fontes → + → Navegador</b>, cole o link, largura <b>1920</b> e altura <b>1080</b>. O fundo já sai transparente.</p></div></div>');
      $('modal').querySelector('.dlg').classList.add('wide');
      lo.cap = LiveCaption.Caption($('lo-cap'));
      d.close = function () { lo = null; }; d.onState = liveOutShow;
      d.input = function (t) {
        var k = t.dataset.lo; if (!k) return;
        if (t.dataset.top) lo.conf[k] = t.checked; else { var v = t.type === 'checkbox' ? t.checked : t.type === 'range' || t.type === 'number' ? Number(t.value) : t.value; if (t.type === 'number' && (t.value === '' || !isFinite(v))) return; lo.conf[lo.tab][k] = v; }
        Array.prototype.forEach.call(document.querySelectorAll('[data-lo="' + k + '"]'), function (n) { if (n !== t && n.type !== 'checkbox') n.value = t.value; });
        if (k === 'box') liveOutForm(); liveOutSend();
      };
      liveOutForm(); liveOutShow();
    });
  }
  function liveOutForm() {
    var c = lo.conf[lo.tab], L = LiveCaption.LIMITS, bible = lo.tab === 'bible';
    var num = function (k, label, step, unit) { return '<label class="f"><span>' + label + '</span><input type="range" data-lo="' + k + '" min="' + L[k][0] + '" max="' + L[k][1] + '" step="' + step + '" value="' + c[k] + '"><input type="number" data-lo="' + k + '" min="' + L[k][0] + '" max="' + L[k][1] + '" step="' + step + '" value="' + c[k] + '"><em>' + (unit || '') + '</em></label>'; };
    var sel1 = function (k, label, list) { return '<label class="f"><span>' + label + '</span><select data-lo="' + k + '">' + list.map(function (x) { return opt(x[0], x[1], c[k]); }).join('') + '</select></label>'; };
    var color = function (k, label) { return '<label class="f"><span>' + label + '</span><input type="color" data-lo="' + k + '" value="' + c[k] + '"></label>'; }, check = function (k, label) { return '<label class="ck"><input type="checkbox" data-lo="' + k + '"' + (c[k] ? ' checked' : '') + '> ' + label + '</label>'; };
    var fonts = Stage.FONTS.concat((db.fonts || []).map(function (f) { return f.family; }));
    $('lo-tabs').innerHTML = [['song', '♪ Músicas e Harpa'], ['bible', '✝ Bíblia']].map(function (x) { return '<button data-a="lo-tab" data-k="' + x[0] + '" class="' + (lo.tab === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    $('lo-form').innerHTML = '<h5>Modelos prontos</h5><div class="tools">' + LIVE_LOOKS.map(function (x, i) { return '<button data-a="lo-look" data-i="' + i + '">' + x[0] + '</button>'; }).join('') + '</div>' +
      '<h5>Letra</h5>' + sel1('font', 'Fonte', fonts.map(function (f) { return [f, f]; })) + num('size', 'Tamanho', 1, 'px') + color('color', 'Cor') + '<div class="tools">' + check('bold', 'Negrito') + check('upper', 'Tudo em maiúsculas') + '</div>' + num('line', 'Entre linhas', 0.05) + num('outline', 'Contorno', 0.5, 'px') + color('outlineColor', 'Cor do contorno') + num('shadow', 'Sombra', 5, '%') +
      '<h5>Fundo atrás da letra</h5>' + sel1('box', 'Tipo', [['none', 'Nenhum'], ['line', 'Tarja em cada linha'], ['block', 'Caixa'], ['full', 'Faixa de lado a lado']]) + (c.box === 'none' ? '' : color('boxColor', 'Cor') + num('boxAlpha', 'Opacidade', 5, '%') + (c.box === 'full' ? '' : num('radius', 'Cantos redondos', 1, 'px'))) +
      '<h5>Posição</h5>' + sel1('v', 'Altura', [['bottom', 'Embaixo'], ['center', 'No meio'], ['top', 'Em cima']]) + sel1('align', 'Lado', [['left', 'Esquerda'], ['center', 'Centro'], ['right', 'Direita']]) + num('my', 'Distância da borda', 0.5, '%') + num('mx', 'Margem dos lados', 0.5, '%') + num('width', 'Largura máxima', 1, '%') + num('maxH', 'Altura máxima', 1, '%') + '<p class="mu">Se o texto passar da altura máxima, a letra diminui sozinha.</p>' +
      (bible ? '<h5>Referência</h5><div class="tools">' + check('ref', 'Mostrar (João 3:16)') + '</div>' + num('refSize', 'Tamanho', 1, 'px') + color('refColor', 'Cor') : '') +
      '<h5>Entrada</h5>' + sel1('anim', 'Efeito', [['cut', 'Corte seco'], ['fade', 'Fade'], ['slide', 'Deslizar com fade']]) + num('time', 'Tempo', 0.1, 's') + '<div class="tools"><button class="g" data-a="lo-copy">Usar este visual também em ' + (bible ? 'Músicas e Harpa' : 'Bíblia') + '</button><button class="g" data-a="lo-reset">Voltar ao padrão</button></div>';
  }
  /** Prévia: o que está no ar, se for do tipo da aba; senão, um exemplo. */
  function liveOutShow() {
    if (!lo || !lo.cap) return;
    var c = lo.conf, top = function (k, label) { return '<label class="ck"><input type="checkbox" data-top="1" data-lo="' + k + '"' + (c[k] ? ' checked' : '') + '> ' + label + '</label>'; };
    if (!$('lo-on').firstChild) $('lo-on').innerHTML = '<div class="tools">' + top('on', '<b>Letra na live ligada</b>') + top('songs', 'Músicas') + top('hymns', 'Harpa') + top('bibles', 'Bíblia') + '</div>';
    $('lo-back').innerHTML = [['foto', 'Palco'], ['claro', 'Claro'], ['xadrez', 'Transparente']].map(function (x) { return '<button data-a="lo-back" data-k="' + x[0] + '" class="' + (lo.back === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('');
    $('lo-view').className = lo.back;
    var now = LiveCaption.pick(Object.assign({}, S, { caption: Object.assign({}, c, { on: true }) })), bible = lo.tab === 'bible';
    if (!now || (S.deck.type === 'bible') !== bible) now = bible ? { key: 'ex-b', text: 'Porque Deus amou o mundo de tal maneira que deu o seu Filho unigênito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', ref: 'João 3:16' } : { key: 'ex-s', text: 'Aqui vai a primeira linha\ne aqui a segunda linha', ref: '' };
    now.style = c[lo.tab]; lo.cap.update(now);
  }
  function liveOutSend() { liveOutShow(); if (lo.wait) return; var me = lo; lo.wait = setTimeout(function () { me.wait = 0; DS.cmd('caption.set', me.conf); }, 120); }
  /* ---------- histórico e resumo do culto ---------- */
  function daysAgo(time) { var a = new Date(), b = new Date(time); return Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 86400000); }
  function agoText(n) { return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + n + ' dias'; }
  /** Etiqueta na lista: cantada nos últimos 60 dias. */
  function sungTag(key) { var t = (db.sung || {})[key], n = t ? daysAgo(t) : 99; return n > 60 ? '' : '<small class="sung" title="Cantada pela última vez em ' + new Date(t).toLocaleDateString('pt-BR') + '">' + agoText(n) + '</small>'; }
  function historyDlg() {
    DS.cmd('history.get').then(function (r) {
      if (!r.ok) return;
      var d = openDlg('<h3><span>🕘 Histórico</span><button class="g" data-a="close">✕</button></h3><div class="body"><div class="tools"><select id="hi-type">' + opt('song', 'Músicas', 'song') + opt('hymn', 'Harpa', '') + '</select><select id="hi-time">' + opt('30', 'Últimos 30 dias', '90') + opt('90', 'Últimos 3 meses', '90') + opt('180', 'Últimos 6 meses', '90') + opt('365', 'Último ano', '90') + opt('9999', 'Tudo', '90') + '</select><select id="hi-sort">' + opt('n', 'Mais cantadas primeiro', 'n') + opt('t', 'Mais recentes primeiro', 'n') + opt('old', 'Há mais tempo sem cantar', 'n') + '</select></div><div id="hi-list"></div></div>');
      d.change = d.input = function () {
        var type = $('hi-type').value, limit = +$('hi-time').value, sort = $('hi-sort').value, map = {};
        r.list.forEach(function (x) { if (x.type !== type || x.secs < 20 || daysAgo(x.end) > limit) return; var m = map[x.ref] || (map[x.ref] = { title: x.title, artist: x.artist, n: 0, t: 0, where: '' }); m.n++; if (x.end > m.t) { m.t = x.end; m.title = x.title; m.where = x.name; } });
        var rows = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return sort === 'n' ? b.n - a.n || b.t - a.t : sort === 't' ? b.t - a.t : a.t - b.t; });
        $('hi-list').innerHTML = rows.length ? '<table class="hist"><tr><th>' + (type === 'song' ? 'Música' : 'Hino') + '</th><th>Cultos</th><th>Última vez</th></tr>' + rows.map(function (x) { return '<tr><td><b>' + esc(x.title) + '</b>' + (x.artist ? ' <small>' + esc(x.artist) + '</small>' : '') + '</td><td>' + x.n + '</td><td>' + new Date(x.t).toLocaleDateString('pt-BR') + ' · ' + agoText(daysAgo(x.t)) + '<small> · ' + esc(x.where) + '</small></td></tr>'; }).join('') + '</table>' : '<p class="mu" style="line-height:1.6">Nada neste período. O histórico começou na versão 60: a partir dela, o que ficar pelo menos 20 segundos na projeção entra aqui sozinho.</p>';
      };
      d.input();
    });
  }
  var rep = null;
  function reportDlg() {
    DS.cmd('history.get').then(function (r) {
      if (!r.ok) return;
      var map = {}, groups = [], now = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; }, today = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
      r.list.forEach(function (x) { var k = x.date + '|' + x.culto; if (!map[k]) groups.push(map[k] = { key: k, date: x.date, culto: x.culto, name: x.name, items: [], end: 0 }); map[k].items.push(x); map[k].name = x.name; map[k].end = Math.max(map[k].end, x.end); });
      groups.sort(function (a, b) { return b.end - a.end; });
      // Sem projeção registrada, dá para montar pela lista do culto aberto.
      var plan = { key: 'plan', date: today, culto: '', name: cultoName(), plan: true, items: db.roteiro.filter(function (x) { return /^(song|hymn|bible)$/.test(x.spec.type); }).map(function (x) {
        var s = x.spec, song = s.type === 'song' && db.songs.filter(function (y) { return y.id === s.id; })[0], from = s.from != null ? s.from : x.index || 0, verses = [];
        if (s.type === 'bible') for (var v = from; v <= (s.to != null ? s.to : from); v++) verses.push(v + 1);
        return { id: x.id, type: s.type, title: s.type === 'bible' ? db.books[s.b].n + ' ' + (s.c + 1) : x.title, artist: song ? song.artist || '' : '', verses: verses, secs: 999, at: 0 };
      }) };
      var saved = r.report || {}, ready = groups.filter(function (g) { return daysAgo(g.end) <= 1 && g.items.some(function (x) { return x.secs >= 20; }); })[0];
      rep = { groups: groups, plan: plan, open: saved.open || Report.OPEN[0], close: saved.close || Report.CLOSE[0], sign: saved.sign == null ? 'Equipe de Multimídia' : saved.sign, saved: saved, at: null };
      openDlg('<h3><span>📝 Resumo do culto</span><button class="g" data-a="close">✕</button></h3><div class="body rep"><div class="repform"><label class="f"><span>Culto</span><select id="re-culto" style="flex:1">' + groups.slice(0, 60).map(function (g) { var d = g.date.split('-'); return opt(g.key, d[2] + '/' + d[1] + '/' + d[0] + ' · ' + g.name + (g.date === today ? ' (hoje)' : ''), ready ? ready.key : ''); }).join('') + opt('plan', 'Pela lista do culto aberto: ' + cultoName(), ready ? '' : 'plan') + '</select></label><div id="re-items"></div><h5>Palavra central</h5><label class="f"><span>Tema</span><input id="re-title" style="flex:1" placeholder="Título da mensagem"></label><label class="f"><span>Quem pregou</span><input id="re-who" style="flex:1" placeholder="Opcional"></label><h5>Mensagem do início <button class="g" data-a="re-other" data-k="open">↻ Outra</button></h5><textarea id="re-open" rows="4"></textarea><h5>Mensagem do final <button class="g" data-a="re-other" data-k="close">↻ Outra</button></h5><textarea id="re-close" rows="4"></textarea><label class="f"><span>Assinatura</span><input id="re-sign" style="flex:1"></label></div><div class="repview"><h5>Texto pronto</h5><textarea id="re-text" spellcheck="true"></textarea><p class="mu">Dá para corrigir direto aqui. Mudar algo do lado esquerdo monta o texto de novo.</p></div></div><div class="foot"><button class="g" data-a="re-drop" id="re-drop">🗑 Apagar este registro</button><span style="flex:1"></span><button data-a="re-copy">📋 Copiar</button><button class="p" data-a="re-whats">Enviar no WhatsApp</button></div>').input = function (t) {
        if (t.id === 're-culto') { reportPick(); return; }
        if (t.id === 're-text') return;
        var item = t.dataset.it && rep.at.items[+t.dataset.it]; if (item) item.role = t.type === 'checkbox' ? (t.checked ? 'in' : '') : t.value;
        reportText();
      };
      $('re-open').value = rep.open; $('re-close').value = rep.close; $('re-sign').value = rep.sign;
      reportPick();
    });
  }
  function reportPick() {
    var g = $('re-culto').value === 'plan' ? rep.plan : rep.groups.filter(function (x) { return x.key === $('re-culto').value; })[0], seen = 0; rep.at = g; rep.drop = 0;
    var reads = g.items.filter(function (x) { return x.type === 'bible' && x.secs >= 5; }).length;
    // Primeira leitura: introdutória; a segunda: texto base. Com uma só, é o texto base. A pessoa troca se for diferente.
    g.items.forEach(function (x) { if (x.role != null) return; if (x.type !== 'bible') { x.role = x.secs >= 20 ? 'in' : ''; return; } if (x.secs < 5) { x.role = ''; return; } seen++; x.role = reads === 1 ? 'main' : seen === 1 ? 'intro' : seen === 2 ? 'main' : 'other'; });
    var time = function (x) { return x.at ? '<small>' + new Date(x.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' · ' + (x.secs < 60 ? Math.round(x.secs) + ' s' : Math.round(x.secs / 60) + ' min') + '</small>' : ''; };
    var group = function (type, head, none) { var h = ''; g.items.forEach(function (x, i) { if (x.type !== type) return; h += type === 'bible' ? '<div class="reit"><b>' + esc(Report.refOf(x)) + '</b>' + time(x) + '<select data-it="' + i + '">' + opt('intro', 'Leitura introdutória', x.role) + opt('main', 'Texto base da palavra', x.role) + opt('other', 'Outra passagem', x.role) + opt('', 'Não colocar', x.role) + '</select></div>' : '<label class="reit"><input type="checkbox" data-it="' + i + '"' + (x.role ? ' checked' : '') + '><b>' + esc(x.title) + '</b>' + time(x) + '</label>'; }); return '<h5>' + head + '</h5>' + (h || '<p class="mu">' + none + '</p>'); };
    $('re-items').innerHTML = (g.plan ? '<p class="mu">Montado pela <b>lista do culto</b>, não pelo que foi projetado.</p>' : '') + group('song', 'Louvores', 'Nenhum louvor registrado.') + group('hymn', 'Harpa Cristã', 'Nenhum hino registrado.') + group('bible', 'Leituras', 'Nenhuma leitura registrada.');
    var mine = rep.saved.draft === g.key; $('re-title').value = mine ? rep.saved.title || '' : ''; $('re-who').value = mine ? rep.saved.preacher || '' : '';
    $('re-drop').style.display = g.plan ? 'none' : ''; $('re-drop').textContent = '🗑 Apagar este registro';
    reportText();
  }
  function reportText() {
    var g = rep.at; $('re-text').value = Report.build({ name: g.name, date: g.date, open: $('re-open').value, close: $('re-close').value, sign: $('re-sign').value, title: $('re-title').value, preacher: $('re-who').value, items: g.items });
    clearTimeout(rep.t); var send = { open: $('re-open').value, close: $('re-close').value, sign: $('re-sign').value, draft: g.key, title: $('re-title').value, preacher: $('re-who').value }; Object.assign(rep.saved, send);
    rep.t = setTimeout(function () { DS.cmd('report.save', send); }, 500);
  }
  function reportCopy(done) {
    var box = $('re-text'), plain = function () { box.focus(); box.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } if (ok) done(); else toast('Não consegui copiar. Selecione o texto e use Ctrl+C.', true); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(box.value).then(done, plain); else plain();
  }
  /* ---------- atalhos: mídias sempre à mão, um clique projeta ---------- */
  function renderCuts() {
    var box = $('cuts'); if (!box || !db) return;
    var list = (db.settings.cuts || []).map(function (id) { return db.media.filter(function (m) { return m.id === id; })[0]; }).filter(Boolean), over = S && S.mode === 'show' && S.deck ? S.deck.id : '';
    var h = '<span class="cutl">ATALHOS</span>' + list.map(function (m, i) {
      var pic = m.kind === 'youtube' && m.yt && m.yt.v ? 'background-image:url(https://i.ytimg.com/vi/' + esc(m.yt.v) + '/default.jpg)' : m.kind === 'image' || m.kind === 'video' ? shotOf(m.id, m.kind) : '';
      return '<button class="cut' + (over === 'media:' + m.id ? ' live' : '') + (m.missing ? ' miss' : '') + '" draggable="true" data-a="cut" data-id="' + esc(m.id) + '" style="' + pic + '" title="' + esc(m.name + (i < 9 ? ' · Ctrl+' + (i + 1) : '')) + '">' + (pic ? '' : { image: '🖼', video: '🎬', audio: '♪', youtube: '▶', stream: '📺' }[m.kind]) + (i < 9 ? '<i>' + (i + 1) + '</i>' : '') + '<u data-a="cut-del" data-id="' + esc(m.id) + '" title="Tirar dos atalhos">✕</u></button>';
    }).join('') + (list.length < 12 ? '<button class="cutadd" data-a="cut-add" title="Escolher imagens e vídeos para ficarem sempre aqui. Também dá para arrastar o arquivo.">＋' + (list.length ? '' : '<span> Imagem ou vídeo</span>') + '</button>' : '');
    document.documentElement.classList.toggle('hascuts', !!list.length);
    if (h !== renderCuts.last) { renderCuts.last = h; box.innerHTML = h; }
  }
  function shotOf(id, kind) {
    if (thumbs[id] === undefined && !cardAsked[id]) { cardAsked[id] = 1; cardWait.push([id, kind]); nextCard(); }
    return thumbs[id] ? 'background-image:url(' + thumbs[id] + ')' : '';
  }
  function cutsSave(ids, text) { return DS.cmd('cuts.set', { ids: ids }).then(function (r) { return loadDb().then(function () { renderCuts(); if (r.ok && text) toast(text); }); }); }
  function cutUse(id) {
    // Clicar no atalho que já está no ar tira ele: volta para a apresentação, se houver uma por baixo, ou para a tela do culto.
    if (S.mode === 'show' && S.deck && S.deck.id === 'media:' + id) { if (overShow()) setMode('hide'); else DS.cmd('home'); return; }
    DS.cmd('deck.open', { spec: { type: 'media', id: id }, index: 0 });
  }
  function cutDlg() {
    var list = db.media.filter(function (m) { return !m.missing && m.kind !== 'audio'; });
    openDlg('<h3><span>Atalhos</span><button class="g" data-a="close">✕</button></h3><div class="body"><p class="mu" style="line-height:1.55">Clique nas mídias que devem ficar sempre na barra de cima (até 12). Um clique no atalho projeta; outro clique tira.</p><div class="cutgrid">' + list.map(function (m) { return '<button data-a="cut-pick" data-id="' + esc(m.id) + '" class="' + ((db.settings.cuts || []).indexOf(m.id) >= 0 ? 'on' : '') + '">' + mediaThumb(m) + '<b>' + esc(m.name) + '</b></button>'; }).join('') + '</div>' + (list.length ? '' : '<p class="mu">A Mídia ainda está vazia. Escolha um arquivo do computador.</p>') + '</div><div class="foot"><button data-a="cut-file">＋ Do computador…</button><span style="flex:1"></span><button class="p" data-a="close">Pronto</button></div>');
    watchThumbs($('modal'));
  }
  function added(r) { return (r.added ? r.added + (r.added === 1 ? ' arquivo guardado' : ' arquivos guardados') : '') + (r.added && r.repeated ? ' · ' : '') + (r.repeated ? r.repeated + (r.repeated === 1 ? ' já estava no programa' : ' já estavam no programa') : ''); }
  var boardStay = false;
  function quickAdded(ids) {
    if (!ids || !ids.length) return;
    if (boardStay) { boardStay = false; loadDb().then(function () { renderRot(); toast('Adicionado: ' + cultoName()); }); return; }
    loadDb().then(function () { renderCuts(); tab = 'media'; renderTabs(); renderPanel(); renderRot(); select({ type: 'media', id: ids[0] }); toast(ids.length + ' item(ns) adicionado(s). F5 projeta.'); });
  }

  /* ---------- biblioteca (esquerda) ---------- */
  function cultoNow() { return db && db.cultos.list.filter(function (x) { return x.id === db.cultos.active; })[0] || { name: 'Culto', count: 0 }; }
  function cultoName() { return cultoNow().name; }
  function cultoIcon(x) { return x.icon || esc((x.name.replace(/^culto (de |da |do )?/i, '') || x.name).trim().charAt(0).toUpperCase()); }
  function onBoard() { return !sel && !bibleNav && !(tab === 'ppt' && S && S.ppt.active && S.ppt.kind !== 'stream'); }
  function renderTabs() {
    var c = cultoNow(), h = '<button data-a="culto-board" class="cb' + (onBoard() ? ' on' : '') + '" style="--cc:' + (c.color || '#5d6d7e') + '" title="Ver tudo o que vai ser projetado neste culto">' + cultoFace(c, 'i') + '<b>' + esc(c.name) + '<small>' + (db && db.roteiro.length ? db.roteiro.length + (db.roteiro.length === 1 ? ' item na lista' : ' itens na lista') : 'lista vazia · clique para montar') + '</small></b></button>' + TABS.map(function (t) { return '<button data-a="tab" data-t="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('');
    if (h !== renderTabs.last) { renderTabs.last = h; $('tabs').innerHTML = h; }
  }
  function renderPanel() {
    if (!db) return;
    var h = '', s = db.settings;
    if (tab === 'songs') h = '<div class="tools"><input id="q" placeholder="Título, artista ou um trecho da letra" value="' + esc(query.songs) + '"></div><div class="tools"><button class="p" data-a="song-new">+ Nova música</button><button data-a="song-web">🌐 Buscar na internet</button><button data-a="song-import">Importar TXT / JSON</button><button data-a="std" title="Deixa todas as letras com 2 linhas por slide, em caixa alta e com boa leitura">🔠 2 linhas em CAIXA ALTA</button><button data-a="history" title="O que já foi cantado, quantas vezes e quando">🕘 Histórico</button></div><div class="list" id="list"></div>';
    else if (tab === 'hymns') h = '<div class="tools"><input id="q" placeholder="Número, título ou um trecho do hino" value="' + esc(query.hymns) + '"></div><div class="tools"><button class="p" data-a="hymn-import">Importar Harpa (TXT / JSON)</button><button data-a="hymn-new">+ Hino</button></div><div class="tools"><select id="hsplit" title="Como dividir os hinos em slides">' + opt(0, 'Dividir: por estrofe', db.themes.hymn.maxLines) + opt(2, 'Dividir: 2 linhas por slide', db.themes.hymn.maxLines) + opt(4, 'Dividir: 4 linhas por slide', db.themes.hymn.maxLines) + '</select></div><div class="list" id="list"></div>';
    else if (tab === 'bible') h = '<div class="tools"><select id="ver">' + (db.versions.length ? '' : '<option>Nenhuma Bíblia instalada</option>') + db.versions.map(function (v) { return opt(v.k, v.a + ' · ' + v.n, s.bible); }).join('') + '</select><button class="g" data-a="bible-import" title="Importar outra versão em JSON">＋</button><button class="g" data-a="bible-manage" title="Renomear ou remover versões">⚙</button></div><div class="tools"><input id="q" autocomplete="off" spellcheck="false" placeholder="jo  ·  jo 3 16  ·  ou palavras" value="' + esc(query.bible) + '"><button class="p" data-a="bible-go">Projetar</button></div><div class="mu">Vá digitando: livro, referência ou palavras. <b>↑ ↓</b> escolhe, <b>Enter</b> projeta. “jo 3 16-18” junta os versículos num slide; Shift+clique faz o mesmo. <b>Ctrl+B</b> traz para cá.</div><div class="list" id="list"></div>';
    else if (tab === 'media') h = '<div class="tools"><button class="p" data-a="media-add">+ Adicionar arquivos</button><button data-a="web-media" title="Vídeos e imagens grátis, e o Canva">🌐 Baixar da internet</button>' + (s.hasFolder ? '<button data-a="media-scan" title="Procurar de novo na pasta da igreja">⟳ Atualizar pasta</button>' : '<button data-a="dlg" data-d="config">Escolher pasta da igreja…</button>') + '</div><div class="tools"><input id="yturl" placeholder="Link do YouTube, Netflix, Prime, Globoplay…"><button data-a="yt-add">Adicionar</button></div><div class="mu">' + (s.hasFolder ? 'Tudo o que estiver na pasta da igreja aparece aqui sozinho.' : 'Escolha a pasta da igreja para as imagens e vídeos dela aparecerem aqui sozinhos.') + ' O que você adicionar é copiado para o programa: pode tirar o pen drive.</div><div class="list" id="list"></div>';
    else if (tab === 'ppt') h = '<h5 style="margin-top:0">PDF</h5><div class="tools"><button class="p" data-a="pdf-add">📄 Adicionar PDF…</button></div><div id="pdfs">' + pdfRows() + '</div><h5>PowerPoint e outros</h5><div class="tools"><button class="p" data-a="cmd" data-c="ppt.pick">Abrir no PowerPoint…</button><button data-a="cmd" data-c="ppt.attach">Usar o PowerPoint já aberto</button></div><div class="tools"><button data-a="cmd" data-c="ppt.libre">Abrir no LibreOffice…</button><button data-a="cmd" data-c="ppt.other" title="A apresentação já está em tela cheia em outro programa">Outro programa já aberto</button></div><div class="tools"><input id="gsurl" placeholder="Link do Google Slides"><button data-a="gs-open">Abrir</button></div><div id="pptinfo"></div><label class="f"><span>Tema do versículo</span><select id="ppttheme">' + opt('', 'Padrão da Bíblia', s.pptTheme) + db.presets.map(function (p) { return opt(p.id, p.name, s.pptTheme); }).join('') + '</select></label><div class="mu" style="line-height:1.6">A apresentação roda no programa dela, na tela do projetor. Projetar um versículo ou hino cobre o slide <b>sem fechar nada</b>; <b>Voltar à apresentação</b> (Esc) mostra o slide onde parou.<br>No PowerPoint, o programa lê os slides e sugere os versículos citados em cada um.</div>';
    else if (tab === 'raffle') { var r = db.raffle; h = '<label class="f"><span>Título na tela</span><input id="rtitle" value="' + esc(r.title || 'Sorteio') + '"></label><div class="seg"><button data-a="rsrc" data-s="names" class="' + (r.source !== 'numbers' ? 'on' : '') + '">Nomes</button><button data-a="rsrc" data-s="numbers" class="' + (r.source === 'numbers' ? 'on' : '') + '">Números</button></div>' + (r.source === 'numbers' ? '<div class="tools"><label class="f" style="flex:1"><span style="flex:0 0 auto">De</span><input id="rfrom" type="number" value="' + r.from + '"></label><label class="f" style="flex:1"><span style="flex:0 0 auto">até</span><input id="rto" type="number" value="' + r.to + '"></label></div>' : '<textarea id="rnames" rows="9" placeholder="Um nome por linha">' + esc(r.names) + '</textarea>') + '<label class="f"><input type="checkbox" id="rnorep"' + (r.norepeat ? ' checked' : '') + '> Não repetir quem já foi sorteado</label><h5>Animação</h5><div class="rfan">' + Stage.RAFFLES.map(function (x) { return '<button data-a="raffle-anim" data-k="' + x[0] + '" class="' + ((r.anim || 'roll') === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><label class="f"><span>Duração</span><input type="range" id="rdur" min="2" max="30" step="1" value="' + (r.dur || 5) + '"><b id="rdurv" style="flex:0 0 40px;text-align:right">' + (r.dur || 5) + ' s</b></label><div class="tools"><button data-a="raffle-try" title="Mostra só aqui, com um resultado de mentira">👁 Ver sem projetar</button></div><div class="tools"><button class="p" data-a="raffle-go" style="flex:1;padding:12px">🎲 Sortear</button><button data-a="cmd" data-c="raffle.clear">Tirar da tela</button></div><h5>Já sorteados <button class="g" data-a="raffle-reset">limpar</button></h5><div class="hist list" id="rhist"></div>'; }
    else if (tab === 'notes') h = '<h5 style="margin-top:0">Aviso por cima da projeção</h5><div class="tools"><select id="altpl">' + opt('', 'Modelo: texto livre', alertTpl) + db.alerts.map(function (x) { return opt(x.id, x.name, alertTpl); }).join('') + '</select>' + (alertTpl ? '<button class="g" data-a="alert-tpl-del" title="Excluir este modelo">🗑</button>' : '') + '</div><div id="alfields"></div><textarea id="alert" rows="3" placeholder="Ex.: Veículo Gol prata, placa ABC-1234: favor procurar o diácono no estacionamento."></textarea><div class="seg" style="margin:0"><button data-a="alert-pos" data-k="top" class="' + (S && S.alertPos === 'top' ? 'on' : '') + '">Em cima</button><button data-a="alert-pos" data-k="bottom" class="' + (S && S.alertPos === 'top' ? '' : 'on') + '">No rodapé</button></div><label class="f" style="margin:0"><input type="checkbox" id="almain" checked> Na projeção <input type="checkbox" id="alstage" checked style="margin-left:14px"> No palco</label><label class="f" style="margin:0"><span style="flex:0 0 auto">Some sozinho em</span><input id="alsecs" type="number" min="0" max="3600" value="0" style="max-width:80px"><span class="mu">s (0 = fica até remover)</span></label><div class="tools"><button class="p" data-a="alert-on" style="flex:1">Mostrar aviso</button><button data-a="alert-off">Remover</button></div><div class="tools"><input id="alname" placeholder="Nome para salvar como modelo"><button data-a="alert-tpl-save">Salvar modelo</button></div><p class="mu">No modelo, o que estiver entre chaves vira um campo para preencher: {placa}, {modelo}, {nome}.</p><h5>Contagem na projeção</h5><input id="ctext" value="O culto começa em" style="width:100%"><div class="tools" style="display:flex;gap:4px;align-items:center"><input id="cmin" type="number" min="1" max="600" value="5" style="width:60px"><span class="mu">min</span><button class="p" data-a="count-go" data-k="min">Iniciar</button><input id="cuntil" type="time" value="' + esc((db.cultos.list.filter(function (x) { return x.id === db.cultos.active; })[0] || {}).time || '19:30') + '" style="width:104px"><button data-a="count-go" data-k="until">Até o horário</button><button data-a="count-stop">Parar</button></div><h5>Recado só para o palco</h5><textarea id="smsg" rows="2" placeholder="Ex.: faltam 5 minutos"></textarea><div class="tools"><button class="p" data-a="smsg-on">Enviar</button><button data-a="smsg-off">Limpar</button></div><h5>Texto livre (slide)</h5><textarea id="free" rows="4" placeholder="Escreva um texto. Linha em branco separa os slides."></textarea><div class="tools"><button class="p" data-a="free-go">Projetar</button><button data-a="free-add">+ Culto</button></div>';
    $('panel').innerHTML = h;
    if (tab === 'notes' && S) { $('alert').value = S.alert || S.alertStage || ''; $('smsg').value = S.stageMsg; if (alertTpl) alertFields(); }
    renderList(); renderLive();
  }
  function pdfRows() {
    return (pdfBusy ? '<p class="mu" id="pdfbusy">' + esc(pdfBusy) + '</p>' : '') + ((db.pdfs || []).map(function (x) { var spec = { type: 'pdf', id: x.id }; return '<div class="row' + (sel && specKey(sel.spec) === specKey(spec) ? ' sel' : '') + '" data-a="pick" data-spec=\'' + esc(JSON.stringify(spec)) + '\'><i>📄</i><b title="' + esc(x.name) + '">' + esc(x.name) + '</b><em>' + x.pages + (x.pages === 1 ? ' pág.' : ' págs.') + '</em><button class="g" data-a="pdf-rename" data-id="' + x.id + '" title="Renomear">✎</button><button class="g plus" data-a="add" title="Adicionar ao culto">＋</button><button class="g" data-a="pdf-del" data-id="' + x.id + '" title="Excluir do programa">✕</button></div>'; }).join('') || (pdfBusy ? '' : '<p class="mu">Escolha um PDF: cada página vira um slide, e você passa com as setas. Também dá para arrastar o arquivo para cá.</p>'));
  }
  /** Prepara um ou mais PDFs; o arquivo original não é alterado e nem precisa continuar no computador. */
  var pdfBusy = '';
  function addPdfs(files, culto, stay) {
    if (pdfBusy) { toast('Ainda estou preparando o outro PDF. Espere terminar.', true); return; }
    var say = function (text) { pdfBusy = text; if ($('pdfbusy')) $('pdfbusy').textContent = text; else if ($('pdfs')) $('pdfs').innerHTML = pdfRows(); }, last = '', chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () { say('Abrindo ' + f.name + '…'); toast('Preparando ' + f.name + '…'); return DSPdf.add(f, function (n, total) { say('Preparando ' + f.name + ': página ' + n + ' de ' + total); }); })
        .then(function (r) { last = r.id; if (culto) return DS.cmd('roteiro.add', { spec: { type: 'pdf', id: r.id } }); })
        .catch(function (e) { toast(f.name + ': ' + (e && e.message || 'não consegui abrir.'), true); });
    });
    chain.then(loadDb).then(function () { pdfBusy = ''; if (!last) { if ($('pdfs')) $('pdfs').innerHTML = pdfRows(); return; } if (culto && (stay || onBoard())) { renderRot(); toast('PDF adicionado ao culto'); return; } tab = 'ppt'; renderTabs(); select({ type: 'pdf', id: last }); renderPanel(); renderRot(); toast('PDF pronto. F5 projeta; as setas passam as páginas.'); });
  }
  function pickPdf(culto, stay) { var i = document.createElement('input'); i.type = 'file'; i.accept = '.pdf,application/pdf'; i.multiple = true; i.onchange = function () { if (i.files.length) addPdfs(Array.prototype.slice.call(i.files), culto, stay); }; i.click(); }
  function renderList() {
    var box = $('list'); if (!box || !db) return;
    var q, h = '';
    if (tab === 'songs') {
      q = DS.plain(query.songs.trim());
      h = db.songs.filter(function (x) { return !q || DS.plain(x.title + ' ' + x.artist).indexOf(q) >= 0; }).map(function (x) { return '<div class="row" data-a="pick" data-spec=\'' + esc(JSON.stringify({ type: 'song', id: x.id })) + '\'><b>' + esc(x.title) + '</b><em>' + esc(x.artist) + '</em>' + sungTag('song:' + x.id) + '<button class="g" data-a="song-edit" data-id="' + x.id + '" title="Editar">✎</button><button class="g plus" data-a="add" title="Adicionar ao culto de hoje">＋</button></div>'; }).join('') || '<p class="mu" style="padding:10px">' + (db.songs.length ? 'Nada encontrado.' : 'Nenhuma música ainda. Crie uma ou importe um arquivo.') + '</p>';
    } else if (tab === 'hymns') {
      q = DS.plain(query.hymns.trim());
      h = db.hymns.filter(function (x) { return !q || String(x.n).indexOf(q) === 0 || DS.plain(x.t).indexOf(q) >= 0; }).map(function (x) { return '<div class="row" data-a="pick" data-spec=\'' + esc(JSON.stringify({ type: 'hymn', id: x.n })) + '\'><i>' + x.n + '</i><b>' + esc(x.t) + '</b>' + sungTag('hymn:' + x.n) + '<button class="g" data-a="hymn-edit" data-id="' + x.n + '" title="Editar">✎</button><button class="g plus" data-a="add" title="Adicionar ao culto de hoje">＋</button></div>'; }).join('') || '<p class="mu" style="padding:10px;line-height:1.6">' + (db.hymns.length ? 'Nada encontrado.' : 'A Harpa ainda não foi importada.<br>Use o mesmo arquivo TXT ou JSON do seu app Bíblia e Harpa. No TXT, cada hino começa com o número e o título (“15 - Título”), linha em branco entre as estrofes e “Coro” antes do coro.') + '</p>';
    } else if (tab === 'bible') {
      if (lv) h = liveHtml();
      else {
        // Mesmos grupos e cores da tela grande; os capítulos abrem logo abaixo do grupo do livro escolhido.
        h = GROUPS.map(function (g) {
          var row = ''; for (var b = g[0]; b <= g[1]; b++) row += '<button data-a="book" data-b="' + b + '" class="' + (b === bibleBook ? 'on' : '') + '" title="' + esc(db.books[b].n) + '"><b>' + esc(db.books[b].a) + '</b><span>' + esc(db.books[b].n) + '</span></button>';
          return (g[0] === 0 ? '<h5 class="bkt">Antigo Testamento</h5>' : g[0] === 39 ? '<h5 class="bkt">Novo Testamento</h5>' : '') + '<div class="bkg" style="--g:' + g[4] + '"><h6>' + g[3] + ' ' + g[2] + '</h6><div class="books">' + row + '</div>' + (bibleBook >= g[0] && bibleBook <= g[1] ? '<h6 class="cp">' + esc(db.books[bibleBook].n) + ' · capítulo</h6><div class="chaps" id="chaps"></div>' : '') + '</div>';
        }).join('');
      }
    } else if (tab === 'media') {
      var lastDir = null;
      h = db.media.map(function (x) {
        var head = '';
        if (x.auto && x.dir !== lastDir) { lastDir = x.dir; head = '<h5 style="margin:10px 8px 4px">📁 ' + esc(x.dir || 'Pasta da igreja') + '</h5>'; } else if (!x.auto && lastDir !== false) { lastDir = false; head = '<h5 style="margin:10px 8px 4px">Outros arquivos e links</h5>'; }
        return head + '<div class="row med' + (x.missing ? ' miss' : '') + '" data-a="pick" data-spec=\'' + esc(JSON.stringify({ type: 'media', id: x.id })) + '\'>' + mediaThumb(x) + '<b title="' + esc(x.name) + '">' + esc(x.name) + '</b>' + (x.kind === 'youtube' ? '<button class="g" data-a="yt-audio" data-id="' + x.id + '" title="Tocar só o som (sem ir para a projeção)">♫</button>' : '') + '<button class="g" data-a="media-rename" data-id="' + x.id + '" title="Renomear (só dentro do programa)">✎</button><button class="g plus" data-a="add" title="Adicionar ao culto">＋</button>' + (x.auto ? '' : '<button class="g" data-a="media-del" data-id="' + x.id + '" title="Tirar da lista">✕</button>') + '</div>';
      }).join('') || '<p class="mu" style="padding:10px">Nenhuma mídia na lista.</p>';
    }
    box.innerHTML = h;
    if (tab === 'media') watchThumbs(box);
    if (tab === 'songs' || tab === 'hymns') lyricHits(tab === 'songs' ? 'song' : 'hymn', query[tab], Array.prototype.map.call(box.querySelectorAll('.row[data-spec]'), function (row) { return String(JSON.parse(row.dataset.spec).id); }));
    if (tab === 'bible' && bibleBook >= 0 && !lv) { chapters(); var bk = box.querySelector('.books .on'); if (bk) bk.scrollIntoView({ block: 'nearest' }); }
    renderPanelMarks();
  }
  /* Miniaturas da lista de mídia: feitas uma vez, em tamanho pequeno, só quando a linha aparece na tela, duas por vez. */
  var thumbs = {}, thumbQueue = [], thumbBusy = 0, thumbEye = null;
  function mediaThumb(x) {
    var icon = { image: '🖼', video: '🎬', audio: '♪', youtube: '▶', stream: '📺' }[x.kind] || '', shot = thumbs[x.id];
    if (x.kind === 'youtube' && x.yt && x.yt.v) return '<span class="mth"><i>▶</i><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(x.yt.v) + '/mqdefault.jpg" onerror="this.remove()"><em>▶</em></span>';
    var draw = (x.kind === 'image' || x.kind === 'video') && !x.missing;
    return '<span class="mth"' + (draw && shot === undefined ? ' data-th="' + esc(x.id) + '" data-k="' + x.kind + '"' : '') + '>' + (shot ? '<img src="' + shot + '">' : '<i>' + icon + '</i>') + (x.kind === 'video' ? '<em>▶</em>' : '') + '</span>';
  }
  function watchThumbs(box) {
    if (thumbEye) thumbEye.disconnect(); thumbQueue = [];
    thumbEye = new IntersectionObserver(function (seen) { seen.forEach(function (x) { if (!x.isIntersecting) return; thumbEye.unobserve(x.target); thumbQueue.push(x.target); }); nextThumb(); }, { rootMargin: '150px' });
    Array.prototype.forEach.call(box.querySelectorAll('[data-th]'), function (el) { thumbEye.observe(el); });
  }
  function nextThumb() {
    while (thumbBusy < 2 && thumbQueue.length) {
      var el = thumbQueue.shift(); if (!el.isConnected || thumbs[el.dataset.th] !== undefined) continue;
      thumbBusy++; makeThumb(el.dataset.th, el.dataset.k, function (id, shot) {
        thumbBusy--; thumbs[id] = shot;
        // A lista pode ter sido refeita enquanto a miniatura era criada: procura a linha de novo.
        if (shot) Array.prototype.forEach.call(document.querySelectorAll('[data-th="' + id + '"]'), function (node) { node.removeAttribute('data-th'); node.querySelector('i').outerHTML = '<img src="' + shot + '">'; });
        nextThumb();
      });
    }
  }
  function makeThumb(id, kind, done) {
    var video = kind === 'video', el = document.createElement(video ? 'video' : 'img'), over = false;
    var end = function (shot) { if (over) return; over = true; clearTimeout(timer); if (video) { el.removeAttribute('src'); el.load(); } done(id, shot); }, timer = setTimeout(function () { end(''); }, 12000);
    var shoot = function () {
      try {
        var w = el.videoWidth || el.naturalWidth || 160, h = el.videoHeight || el.naturalHeight || 90, c = document.createElement('canvas'), k = Math.max(320 / w, 180 / h); c.width = 320; c.height = 180;
        c.getContext('2d').drawImage(el, (320 - w * k) / 2, (180 - h * k) / 2, w * k, h * k); end(c.toDataURL('image/jpeg', 0.75));
      } catch (e) { end(''); }
    };
    el.onerror = function () { end(''); };
    if (video) { el.muted = true; el.preload = 'auto'; el.onloadedmetadata = function () { el.currentTime = Math.min(2, (el.duration || 0) / 3) || 0.01; }; el.onseeked = shoot; } else el.onload = shoot;
    el.src = '/media/' + encodeURIComponent(id);
  }
  /** Além do título, procura o trecho digitado dentro das letras e mostra a linha onde achou. */
  var lyricToken = 0;
  function lyricHits(kind, q, shown) {
    var token = ++lyricToken;
    if (q.trim().length < 3) return;
    DS.get('/api/lyrics/search?kind=' + kind + '&q=' + encodeURIComponent(q)).then(function (list) {
      var box = $('list'); if (token !== lyricToken || !box || !Array.isArray(list)) return;
      var extra = list.filter(function (x) { return shown.indexOf(String(x.id)) < 0; });
      if (!extra.length) return;
      var empty = box.querySelector('p.mu'); if (empty && !box.querySelector('.row')) empty.remove();
      box.insertAdjacentHTML('beforeend', '<h5 style="margin:10px 8px 4px">Achado na letra</h5>' + extra.map(function (x) { return '<div class="row lyr" data-a="pick" data-spec=\'' + esc(JSON.stringify({ type: kind, id: x.id })) + '\'><b>' + esc(x.title) + '<span>' + esc(x.line) + '</span></b><button class="g plus" data-a="add" title="Adicionar ao culto de hoje">＋</button></div>'; }).join(''));
      renderPanelMarks();
    });
  }
  /** Prévia de vídeo ou áudio só na tela do operador (não vai para a projeção). Só é refeita quando o item muda, para não reiniciar o player. */
  function fitButtons(id, fit) { return '<span class="fitset" title="Como a imagem ou o vídeo ocupa a tela">' + [['contain', 'Caber'], ['cover', 'Preencher'], ['fill', 'Esticar']].map(function (f) { return '<button data-a="media-fit" data-id="' + esc(id) + '" data-f="' + f[0] + '" class="' + ((fit || 'contain') === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</span>'; }
  /** Controles da mídia escolhida, prontos antes de projetar: volume, loop e ajuste; depois de projetar, tocar, pausar, reiniciar e parar. */
  function streamButtons() {
    return '<div class="mctl"><button class="p" data-a="cmd" data-c="stream.media">' + (S.ppt.playing ? '⏸ Pausar' : '▶ Tocar') + '</button><button data-a="cmd" data-c="ppt.prev" title="Seta para a esquerda no player">⏪ Voltar</button><button data-a="cmd" data-c="ppt.next" title="Seta para a direita no player">Avançar ⏩</button><button class="w" data-a="cmd" data-c="ppt.close">✕ Fechar ' + esc(S.ppt.file) + '</button></div>';
  }
  function mediaControls() {
    var box = $('mediactl'), m = sel && sel.type === 'media' && sel.slides[0] && sel.slides[0].media;
    if (!box) return;
    if (!m) { box.innerHTML = ''; return; }
    if (m.kind === 'stream') {
      var mine = S.ppt.active && S.ppt.kind === 'stream' && S.ppt.media === m.id;
      box.innerHTML = (S.ppt.error ? '<p class="err">' + esc(S.ppt.error) + '</p>' : '') + (S.ppt.busy ? '<p class="mu">Abrindo no navegador…</p>' : '') + (mine ? streamButtons() : '<div class="mctl"><button class="p" data-a="project-now">▶ Abrir no projetor</button></div>') +
        '<p class="mu" style="line-height:1.55">Abre no navegador deste computador (Chrome, Edge, Brave ou Firefox), em tela cheia no projetor e com a conta que já estiver aberta nele. Se pedir login ou perfil, escolha com o mouse na própria janela. O navegador usado fica em <b>Configurações</b>.<br>Confira antes se o serviço permite exibir o título em público: contas pessoais costumam valer só para uso em casa.</p>';
      return;
    }
    var act = document.activeElement; if (act && act.id === 'vol2') return;
    var live = S.deck && S.deck.id === sel.id, v = S.video, timed = m.kind !== 'image';
    if (timed && !live) { var own = soundOf(m.id); v = { volume: own.mute ? 0 : own.volume, loop: own.loop }; }
    box.innerHTML = (timed ? '<div class="mctl"><span title="Volume">🔊</span><input type="range" id="vol2" min="0" max="1" step="0.05" value="' + v.volume + '" title="Volume do vídeo na projeção"><b>' + Math.round(v.volume * 100) + '%</b><button data-a="video-loop" class="' + (v.loop ? 'on' : '') + '" title="Repetir sem parar">🔁 Loop</button>' +
      (live ? '<button data-a="video" data-do="' + (v.playing ? 'pause' : 'play') + '">' + (v.playing ? '⏸ Pausar' : '▶ Tocar') + '</button><button data-a="video" data-do="restart">⟲ Reiniciar</button><button data-a="video" data-do="stop">⏹ Parar</button>' : '<span class="mu">Vai assim para a projeção, e fica guardado.</span>') + '</div>' : '') +
      (m.kind === 'image' || m.kind === 'video' ? '<div class="mctl"><span class="mu">Na tela:</span>' + fitButtons(m.id, m.fit) + '</div>' : '');
  }
  var YT_ERR = { 2: 'O link está incompleto ou errado.', 5: 'O player do YouTube falhou neste computador.', 100: 'O vídeo não existe mais ou é privado.', 101: 'O dono deste vídeo não permite que ele toque fora do site do YouTube.', 150: 'O dono deste vídeo não permite que ele toque fora do site do YouTube.', 153: 'O YouTube recusou o player (erro 153).' };
  function ytPreview(m) {
    var yt = m.yt || {};
    if (!yt.v && !yt.list) return '<h5>Prévia</h5><p class="mu" id="ytmsg">Conferindo se o canal está ao vivo…</p><button data-a="yt-check" data-id="' + esc(m.id) + '">⟳ Conferir de novo</button>';
    return '<h5>Prévia <span class="mu">— toca só aqui e sem som, não vai para a projeção.</span></h5><iframe id="ytprev" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" src="https://www.youtube.com/embed/' + esc(yt.v || '') + '?autoplay=1&mute=1&rel=0&playsinline=1&enablejsapi=1' + (yt.list ? '&listType=playlist&list=' + encodeURIComponent(yt.list) : '') + '&origin=' + encodeURIComponent(location.origin) + '"></iframe><p class="mu" id="ytmsg"></p>' + (yt.channel ? '<button data-a="yt-check" data-id="' + esc(m.id) + '">⟳ Conferir a transmissão do canal</button>' : '');
  }
  /** Escuta a prévia para dizer, em palavras, se está ao vivo ou por que não tocou. */
  var ytTimer = null;
  function ytWatch(m, onAir) {
    clearInterval(ytTimer); if (onAir) return;
    if (m.yt.channel) DS.cmd('youtube.check', { id: m.id }).then(function (r) { var note = $('ytmsg'); if (!r.live && note && !$('ytprev')) note.textContent = 'Este canal não está ao vivo agora.'; else if (r.live) loadDb().then(function () { var now = db.media.filter(function (x) { return x.id === m.id; })[0]; if (now && now.yt.v !== m.yt.v && sel && sel.spec.id === m.id) select(sel.spec, mark); }); });
    var n = 0; ytTimer = setInterval(function () { var f = $('ytprev'); if (!f || n++ > 25 || f.dataset.heard) { clearInterval(ytTimer); return; } ['{"event":"listening","id":2,"channel":"widget"}', '{"event":"command","func":"addEventListener","args":["onError"]}'].forEach(function (x) { try { f.contentWindow.postMessage(x, 'https://www.youtube.com'); } catch (e) { /* ainda carregando */ } }); if (n === 25 && $('ytmsg')) $('ytmsg').textContent = 'O YouTube não respondeu. Confira a internet deste computador.'; }, 400);
  }
  window.addEventListener('message', function (e) {
    var f = $('ytprev'), d; if (!f || e.source !== f.contentWindow) return; f.dataset.heard = '1';
    try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch (err) { return; }
    var note = $('ytmsg'); if (!d || !note) return;
    if (d.event === 'onError') { note.innerHTML = '<b style="color:#ff8080">Não tocou:</b> ' + esc(YT_ERR[d.info] || 'erro ' + d.info + ' do YouTube.'); return; }
    var i = d.info && typeof d.info === 'object' ? d.info : {}; if (i.videoData && typeof i.videoData.isLive === 'boolean') note.innerHTML = i.videoData.isLive ? '<b style="color:#ff5252">● AO VIVO agora</b>' : '';
  });
  function tubeNote(x) { if (x.error) toast('YouTube no ar: ' + (YT_ERR[x.error] || 'erro ' + x.error), true); }
  var previewKey = '';
  function mediaPreview() {
    var m = sel && sel.type === 'media' && sel.slides[0] && sel.slides[0].media, key = m && (m.kind === 'video' || m.kind === 'audio' || m.kind === 'image') ? m.kind + m.id : '', onAir = !!(m && S && S.deck && S.deck.id === sel.id && S.index >= 0);
    if (m && m.kind === 'youtube') key = onAir ? 'yt-noar' : 'yt' + m.id + (m.yt.v || '');
    var box = $('mediaprev');
    if (!box) { box = document.createElement('div'); box.id = 'mediaprev'; $('grid').parentNode.insertBefore(box, $('grid').nextSibling); }
    if (!$('mediactl')) { var ctl = document.createElement('div'); ctl.id = 'mediactl'; box.parentNode.insertBefore(ctl, box); }
    $('grid').style.flex = m ? 'none' : ''; box.style.display = m ? 'block' : 'none';
    mediaControls();
    if (key === previewKey) return; previewKey = key; freeMedia(box);
    if (m && m.kind === 'youtube') { box.innerHTML = onAir ? '<p class="mu">Está no ar: acompanhe no quadro <b>NO AR</b>, à direita.</p>' : ytPreview(m); ytWatch(m, onAir); return; }
    box.innerHTML = !key ? '' : m.kind === 'image' ? '<h5>Prévia</h5><img src="/media/' + esc(m.id) + '">' : '<h5>Prévia <span class="mu">— toca só aqui, não vai para a projeção. Começa sem som; use o alto-falante do player se quiser ouvir.</span></h5><' + m.kind + ' controls muted preload="metadata" src="/media/' + esc(m.id) + '"></' + m.kind + '>';
  }
  var CHAPTERS = [50, 40, 27, 36, 34, 24, 21, 4, 31, 24, 22, 25, 29, 36, 10, 13, 10, 42, 150, 31, 12, 8, 66, 52, 5, 48, 12, 14, 3, 9, 1, 4, 7, 3, 3, 3, 2, 14, 4, 28, 16, 24, 21, 28, 16, 16, 13, 6, 6, 4, 4, 5, 3, 6, 4, 3, 1, 13, 5, 5, 3, 5, 1, 1, 1, 22];
  function chapters() {
    var cur = sel && sel.type === 'bible' && sel.spec.b === bibleBook ? sel.spec.c : -1, h = '';
    for (var c = 0; c < CHAPTERS[bibleBook]; c++) h += '<button data-a="chap" data-c="' + c + '" class="' + (c === cur ? 'on' : '') + '">' + (c + 1) + '</button>';
    $('chaps').innerHTML = h;
  }
  function renderPanelMarks() {
    var key = sel ? specKey(sel.spec) : '';
    Array.prototype.forEach.call(document.querySelectorAll('#list .row[data-spec],#pdfs .row[data-spec]'), function (row) { row.classList.toggle('sel', specKey(JSON.parse(row.dataset.spec)) === key); });
  }
  /** Partes dos painéis que mudam com o que está no ar, sem refazer os campos onde a pessoa digita. */
  function renderLive() {
    if (!S || !db) return;
    var info = $('pptinfo'), p = S.ppt;
    if (info) {
      var refs = p.kind === 'powerpoint' && p.refs && p.refs[p.slide] || [], pp = p.kind === 'powerpoint';
      info.innerHTML = (p.error ? '<p class="err">' + esc(p.error) + '</p>' : '') + (p.busy ? '<p class="mu">Falando com o programa da apresentação…</p>' : '') + (p.active ? '<p><b>' + esc(p.file) + '</b>' + (pp ? '<br>Slide ' + p.slide + ' de ' + p.total : '') + '</p>' + (p.kind === 'stream' ? streamButtons() : '') +
        (refs.length ? '<div class="verses"><b>Versículo neste slide:</b> ' + refs.map(function (r) { return '<button class="p" data-a="ppt-verse" data-b="' + r.b + '" data-c="' + r.c + '" data-v="' + r.v + '">✝ ' + esc(r.label) + '</button>'; }).join(' ') + '</div>' : '') +
        '<div class="tools"><button data-a="cmd" data-c="ppt.prev">◀ Slide</button><button data-a="cmd" data-c="ppt.next">Slide ▶</button></div><div class="tools" style="margin-top:6px"><button class="p" data-a="cmd" data-c="ppt.back">Voltar à apresentação</button>' + (p.path ? '<button data-a="ppt-add">+ Culto</button>' : '') + '<button class="w" data-a="cmd" data-c="ppt.close">Encerrar</button></div>' : '<p class="mu">Nenhuma apresentação em exibição.</p>');
    }
    var hist = $('rhist');
    if (hist) hist.innerHTML = db.raffle.history.map(function (x) { return '<div>' + esc(x.winner) + ' <span class="mu">· ' + new Date(x.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '</span></div>'; }).join('') || '<p class="mu">Ninguém ainda.</p>';
  }

  /** Campos do modelo de aviso: cada {campo} do texto vira uma caixa, e o aviso é montado enquanto se digita. */
  function alertFields() {
    var tpl = db.alerts.filter(function (x) { return x.id === alertTpl; })[0], box = $('alfields');
    if (!box) return;
    if (!tpl) { box.innerHTML = ''; return; }
    var names = [], re = /\{([^{}]{1,30})\}/g, m;
    while ((m = re.exec(tpl.text))) if (names.indexOf(m[1]) < 0) names.push(m[1]);
    box.innerHTML = names.map(function (n) { return '<label class="f" style="margin:4px 0"><span style="flex:0 0 80px;text-transform:capitalize">' + esc(n) + '</span><input data-al="' + esc(n) + '" value="' + esc(alertVals[n] || '') + '"></label>'; }).join('');
    alertFill();
  }
  function alertFill() {
    var tpl = db.alerts.filter(function (x) { return x.id === alertTpl; })[0];
    if (tpl && $('alert')) $('alert').value = tpl.text.replace(/\{([^{}]{1,30})\}/g, function (all, n) { return (alertVals[n] || '').trim() || '____'; });
  }

  /* ---------- meio: slides do item escolhido ---------- */
  var GROUPS = [[0, 4, 'Pentateuco', '📜', '#7a5a2e'], [5, 16, 'Históricos', '⚔', '#8a4a3a'], [17, 21, 'Poéticos', '🎵', '#3f7a52'], [22, 26, 'Profetas maiores', '🔥', '#96602a'], [27, 38, 'Profetas menores', '🕯', '#7d6a2f'], [39, 42, 'Evangelhos', '✝', '#2f6f8f'], [43, 43, 'Atos', '🕊', '#3d5f9a'], [44, 56, 'Cartas de Paulo', '✉', '#5a4f96'], [57, 64, 'Cartas gerais', '📨', '#7a4a86'], [65, 65, 'Apocalipse', '👑', '#8f3a55']];
  /** Livros da Bíblia em cartões grandes, por grupo e com cor, e depois os capítulos: fácil de achar de longe. */
  /** Uma tecla por versão instalada: clicou, trocou (inclusive o versículo que está no ar). */
  function versionButtons(now) {
    var two = db.settings.bible2;
    return '<div class="vers">' + db.versions.map(function (v) { var on = v.k === now, side = v.k === two && !on; return '<button data-a="ver-pick" data-k="' + esc(v.k) + '" class="' + (on ? 'on' : side ? 'v2' : '') + '" title="' + esc(v.n + (side ? ' · aparece ao lado como 2ª versão; clique para trocar as duas de lugar' : '')) + '">' + esc(v.a) + (side ? '<i>2ª</i>' : '') + '</button>'; }).join('') + '<button class="g" data-a="bible-manage" title="Importar, renomear ou remover versões">⚙</button></div>';
  }
  function bibleDlg() {
    if (!$('bv-list')) { dlg = null; openDlg('<h3><span>Versões da Bíblia</span><button class="g" data-a="close">✕</button></h3><div class="body"><p class="mu" style="line-height:1.55">A <b>sigla</b> aparece nos botões e no rodapé da projeção. Ela também serve na busca: <b>jo 3 16 nvi</b> abre direto na versão com a sigla NVI.</p><div id="bv-list"></div></div><div class="foot" id="bv-foot"></div>'); }
    $('bv-list').innerHTML = db.versions.map(function (v) { return '<div class="bvrow" data-k="' + esc(v.k) + '"><input data-bv="a" maxlength="14" value="' + esc(v.a) + '" title="Sigla"><input data-bv="n" maxlength="60" value="' + esc(v.n) + '" title="Nome"><em>' + (v.builtin ? 'do programa' : 'importada') + '</em><button class="g" data-a="bible-del" data-k="' + esc(v.k) + '" title="Remover">🗑</button></div>'; }).join('') || '<p class="mu">Nenhuma Bíblia instalada. Importe um arquivo JSON ou traga de volta as que vêm no programa.</p>';
    $('bv-foot').innerHTML = (db.versions.length ? '<button class="w" data-a="bible-del-all">Remover todas</button>' : '') + (db.biblesHidden ? '<button data-a="bible-restore">Trazer de volta as do programa (' + db.biblesHidden + ')</button>' : '') + '<span style="flex:1"></span><button data-a="bible-import">＋ Importar</button><button class="p" data-a="close">Pronto</button>';
  }
  /** Depois de mexer nas versões: atualiza a lista, o painel e o capítulo aberto. */
  function biblesChanged() { return loadDb().then(function () { if ($('bv-list')) bibleDlg(); if (tab === 'bible') renderPanel(); if (sel && sel.type === 'bible') { if (db.versions.length) select(Object.assign({}, sel.spec, { v: db.settings.bible }), mark); else { sel = null; bibleNav = 'books'; renderMid(); } } else renderMid(); }); }
  function pickVersion(k) {
    var set = { bible: k }; if (k === db.settings.bible2) set.bible2 = db.settings.bible;
    return DS.cmd('settings.set', set).then(loadDb).then(function () { if (tab === 'bible') { renderPanel(); if (lv) liveSearch(true); } if (sel && sel.type === 'bible') select(Object.assign({}, sel.spec, { v: k }), mark); else renderMid(); });
  }
  function renderBibleNav(head, grid) {
    var h = '';
    if (bibleNav === 'chapters' && bibleBook >= 0) {
      var g = GROUPS.filter(function (x) { return bibleBook >= x[0] && bibleBook <= x[1]; })[0], cur = sel && sel.type === 'bible' && sel.spec.b === bibleBook ? sel.spec.c : -1;
      head.innerHTML = '<button data-a="bible-books">📖 Livros</button><h2>' + g[3] + ' ' + esc(db.books[bibleBook].n) + '<small>escolha o capítulo</small></h2>' + versionButtons(db.settings.bible);
      for (var c = 0; c < CHAPTERS[bibleBook]; c++) h += '<button class="chapbig' + (c === cur ? ' on' : '') + '" data-a="chap" data-c="' + c + '" style="--g:' + g[4] + '">' + (c + 1) + '</button>';
      grid.className = 'chapsbig'; grid.innerHTML = h; return;
    }
    head.innerHTML = '<h2>📖 Livros da Bíblia<small>clique no livro e depois no capítulo</small></h2>' + versionButtons(db.settings.bible) + (sel && sel.type === 'bible' ? '<button data-a="bible-back">Voltar para ' + esc(sel.title) + '</button>' : '');
    GROUPS.forEach(function (g) {
      h += '<div class="bkhead">' + (g[0] === 0 ? '<b>ANTIGO TESTAMENTO</b>' : g[0] === 39 ? '<b>NOVO TESTAMENTO</b>' : '') + '<span>' + g[3] + ' ' + g[2] + '</span></div>';
      for (var b = g[0]; b <= g[1]; b++) h += '<button class="bk' + (b === bibleBook ? ' on' : '') + '" data-a="bkbig" data-b="' + b + '" style="--g:' + g[4] + '"><i>' + g[3] + '</i><b>' + esc(db.books[b].a) + '</b><span>' + esc(db.books[b].n) + '</span></button>';
    });
    grid.className = 'bks'; grid.innerHTML = h;
  }
  /** Letra do quadro com as palavras em destaque sublinhadas. */
  function hlText(s) { return !s.hl || !s.hl.length ? esc(s.text) : '<span>' + s.text.split(/(\s+)/).map(function (w) { return s.hl.indexOf(Stage.bare(w)) >= 0 && w.trim() ? '<u class="hlw">' + esc(w) + '</u>' : esc(w); }).join('') + '</span>'; }
  var KIND = { song: 'Música', hymn: 'Harpa Cristã', bible: 'Bíblia', ppt: 'PowerPoint', gslides: 'Google Slides', pdf: 'PDF', text: 'Texto' }, MKIND = { image: 'Imagem', video: 'Vídeo', audio: 'Áudio', youtube: 'YouTube', stream: 'Link · abre no navegador' };
  /** Este item do culto é o que está na tela agora? */
  function itemLive(item) { return !!S && (item.spec.type === 'ppt' || item.spec.type === 'gslides' ? S.ppt.active && S.ppt.item === item.id && S.mode === 'hide' : S.ppt.active && S.mode === 'hide' ? S.ppt.kind === 'stream' && item.spec.type === 'media' && item.spec.id === S.ppt.media : !!S.deck && specKey(item.spec) === specKey(S.deck.spec)); }
  /** Lista grande do culto no meio da tela: tudo o que vai ser projetado, na ordem, e os botões para adicionar. */
  function renderBoard(head, grid) {
    if (!db) return;
    var c = cultoNow(), when = cultoWhen(c), bg = c.wall && c.wall.bg && c.wall.bg.type !== 'none' ? c.wall.bg : null, add = function (a, extra, label) { return '<button data-a="' + a + '" ' + extra + '>' + label + '</button>'; };
    var m = bg && (bg.type === 'image' || bg.type === 'video') && db.media.filter(function (x) { return x.id === bg.media; })[0];
    var thumb = !bg ? '<span class="bt none">—</span>' : m ? (m.kind === 'image' ? '<span class="bt"><img src="/media/' + esc(m.id) + '"></span>' : '<span class="bt">' + videoShot(m) + '</span>') : '<span class="bt" style="background:' + Stage.swatch(bg) + '"></span>';
    var hh = '<h2>' + cultoFace(c, 'span', 'bi') + esc(c.name) + '<small>' + esc(when || 'sem dia marcado') + '</small></h2>' + (db.roteiro.length ? '<button class="g" data-a="rot-clear">Esvaziar lista</button>' : '') + '<button data-a="report" title="Gera o texto com os louvores, a Harpa e as leituras do culto, pronto para o WhatsApp">📝 Resumo do culto</button><button data-a="culto-dlg" data-m="rename">⚙ Configurar culto</button>';
    var h = '<div class="bhint">O que vai ser projetado neste culto, na ordem. <b>Clique</b> num item para abrir os slides. <b>▷ Prévia</b> mostra só aqui; <b>▶ Projetar</b> manda para a tela. Os dois sem sair da lista.</div>' +
      '<div class="bitem wallrow' + (!S.deck && S.mode === 'show' && bg ? ' live' : '') + '"><span class="bn">⌂</span>' + thumb + '<div class="bx"><b>Tela do culto</b><small>' + (bg ? 'Fica projetada quando não há letra no ar' + (m ? ' · ' + esc(m.name) : '') : 'Nenhum fundo escolhido: fica preto quando não há letra no ar') + '</small></div><button data-a="culto-dlg" data-m="rename">' + (bg ? 'Trocar fundo' : 'Escolher fundo') + '</button><button class="p two" data-a="cmd" data-c="home" title="Voltar para a tela do culto (T)">▶<small>Projetar</small></button></div>' +
      db.roteiro.map(function (item, i) {
        var md = item.spec.type === 'media' && db.media.filter(function (x) { return x.id === item.spec.id; })[0], t = rotThumb(item).replace('class="thumb"', 'class="bt"');
        if (t.indexOf('<i') === 0) t = '<span class="bt none">' + (ICON[item.spec.type] || '') + '</span>';
        return '<div class="bitem' + (itemLive(item) ? ' live' : '') + (addedIds.indexOf(item.id) >= 0 ? ' new' : '') + (item.id === lastRot ? ' last' : '') + '" draggable="true" data-a="rot" data-id="' + esc(item.id) + '"><span class="bn">' + (i + 1) + '</span>' + t + '<div class="bx"><b>' + esc(itemName(item)) + '</b><small>' + (md ? (MKIND[md.kind] || 'Mídia') + soundLabel(md) : item.spec.type === 'media' ? 'Arquivo não encontrado' : KIND[item.spec.type] || '') + (itemLive(item) ? ' · NO AR<span class="pos"></span>' : '') + '</small></div><button class="g" data-a="rot-move" data-d="-1" data-id="' + esc(item.id) + '" title="Subir"' + (i ? '' : ' disabled') + '>▲</button><button class="g" data-a="rot-move" data-d="1" data-id="' + esc(item.id) + '" title="Descer"' + (i < db.roteiro.length - 1 ? '' : ' disabled') + '>▼</button><button class="g" data-a="rot-del" data-id="' + esc(item.id) + '" title="Tirar da lista">✕</button><button class="two" data-a="rot-peek" data-id="' + esc(item.id) + '" title="Ver só aqui no painel, sem projetar">▷<small>Prévia</small></button><button class="p two" data-a="rot-go" data-id="' + esc(item.id) + '" title="Mandar para a projeção. A lista continua aberta">▶<small>Projetar</small></button></div>';
      }).join('') +
      '<div class="badd"><b>' + (db.roteiro.length ? '＋ Adicionar mais' : 'A lista está vazia. O que vai ter em ' + esc(c.name) + '?') + '</b><div>' + add('board-tab', 'data-t="songs"', '♪ Música') + add('board-tab', 'data-t="hymns"', 'H Harpa') + add('board-tab', 'data-t="bible"', '✝ Bíblia') + add('board-media', 'data-k="image"', '🖼 Imagem') + add('board-media', 'data-k="video"', '🎬 Vídeo') + add('board-media', 'data-k="audio"', '♫ Áudio') + add('board-tab', 'data-t="media"', '▣ Da Mídia') + add('attach-ppt', '', '📽 PowerPoint') + add('attach-pdf', '', '📄 PDF') + add('attach-link', '', '🔗 Link') + '</div><small>Em Música, Harpa e Mídia, use o <b>＋</b> ao lado do nome na lista da esquerda: o item aparece aqui na hora.</small></div>';
    if (hh + h !== renderBoard.last || grid.className !== 'board') { renderBoard.last = hh + h; head.innerHTML = hh; grid.className = 'board'; grid.innerHTML = h; }
    boardMarks();
  }
  /** O que muda a toda hora na lista grande (slide atual, item em prévia), sem refazer as miniaturas. */
  function boardMarks() {
    var pos = $('grid').querySelector('.pos'), p = S.ppt, total = 0, now = 0;
    if (pos) {
      if (p.active && p.kind !== 'stream' && S.mode === 'hide') { total = p.total; now = p.slide; } else if (S.deck) { total = S.deck.slides.length; now = S.index + 1; }
      var text = total > 1 ? now > 0 ? ' · ' + now + ' de ' + total : ' · fundo, sem letra' : ''; if (pos.textContent !== text) pos.textContent = text;
    }
    if (peek && !db.roteiro.some(function (x) { return x.id === peek.id; })) peekClose();
    Array.prototype.forEach.call($('grid').querySelectorAll('[data-a="rot-peek"]'), function (b) { b.classList.toggle('on', !!peek && b.dataset.id === peek.id); });
  }
  /* Prévia embaixo da lista grande: mostra o item só no painel, com a lista aberta. */
  var peek = null;
  function peekClose() { if (!peek) return; if (peek.stage) peek.stage.destroy(); peek = null; clearInterval(ytTimer); var box = $('peek'); if (box) { freeMedia(box); box.remove(); } Array.prototype.forEach.call(document.querySelectorAll('[data-a="rot-peek"].on'), function (b) { b.classList.remove('on'); }); }
  function peekOpen(item) {
    peekClose();
    var me = peek = { id: item.id, at: item.index || 0, deck: null, stage: null }, box = document.createElement('div'); box.id = 'peek'; $('grid').parentNode.insertBefore(box, $('grid').nextSibling);
    box.innerHTML = '<div id="pk-view"></div><div id="pk-side"><h5>Prévia · só aqui</h5><b>' + esc(itemName(item)) + '</b><p class="mu" id="pk-note"></p><div class="tools" id="pk-nav"></div><div id="pk-snd" hidden></div><div class="tools"><button class="p" data-a="rot-go" data-id="' + esc(item.id) + '">▶ Projetar</button><button data-a="peek-close">Fechar prévia</button></div></div>';
    boardMarks();
    var row = $('grid').querySelector('[data-a="rot-peek"].on'); if (row) row.closest('.bitem').scrollIntoView({ block: 'nearest' });
    if (item.spec.type === 'ppt' || item.spec.type === 'gslides') { peekDraw(item); return; }
    DS.get('/api/deck?spec=' + encodeURIComponent(JSON.stringify(item.spec))).then(function (deck) {
      if (peek !== me) return;
      if (deck.error) { $('pk-note').textContent = deck.error; return; }
      me.deck = deck; peekDraw(item);
    });
  }
  /** Volume, mudo e loop com que a mídia vai para a projeção. */
  function soundOf(id) {
    var m = db.media.filter(function (x) { return x.id === id; })[0], own = m && m.sound || {}, base = S.video.base || { volume: 1, loop: false };
    return { volume: own.volume == null ? base.volume : own.volume, mute: !!own.mute, loop: own.loop == null ? !!base.loop : own.loop, own: !!(m && m.sound) };
  }
  /** Configura o som da mídia. A lista em memória muda já; o envio espera a barra parar. */
  var soundWait = {};
  function soundSet(id, set) {
    var m = db.media.filter(function (x) { return x.id === id; })[0], now = soundOf(id); if (!m) return;
    m.sound = { volume: set.volume == null ? now.volume : set.volume, mute: set.mute == null ? now.mute : set.mute, loop: set.loop == null ? now.loop : set.loop };
    var send = m.sound; clearTimeout(soundWait[id]); soundWait[id] = setTimeout(function () { DS.cmd('media.sound', { id: id, volume: send.volume, mute: send.mute, loop: send.loop }); }, 120);
    if (peek && peek.media === id) peekSoundShow(m.sound);
    if (onBoard()) renderMid();
  }
  function soundLabel(m) { if (!m || !m.sound) return ''; var s = m.sound; return ' · ' + (s.mute || !s.volume ? '🔇 mudo' : '🔊 ' + Math.round(s.volume * 100) + '%') + (s.loop ? ' · 🔁' : ''); }
  /** Painel da prévia: escolhe como vai para a projeção. A prévia em si não toca som. */
  function peekSound(id) {
    peek.media = id; var box = $('pk-snd'); box.hidden = false;
    box.innerHTML = '<button data-a="peek-mute"></button><input type="range" id="pk-vol" min="0" max="1" step="0.05" title="Volume na projeção"><b></b><button data-a="peek-loop" title="Repetir sem parar na projeção">🔁 Loop</button>';
    peekSoundShow(soundOf(id));
  }
  function peekSoundShow(s) {
    var box = $('pk-snd'), quiet = s.mute || !s.volume; if (!box || !box.firstChild) return;
    box.children[0].textContent = quiet ? '🔇 Sem som' : '🔊 Com som'; box.children[0].classList.toggle('off', quiet); box.children[1].value = s.volume; box.children[2].textContent = quiet ? 'mudo' : Math.round(s.volume * 100) + '%'; box.children[3].classList.toggle('on', !!s.loop); box.classList.toggle('quiet', quiet);
  }
  function peekDraw(item) {
    var view = $('pk-view'), note = $('pk-note'), nav = $('pk-nav'), deck = peek.deck, total = 1, h = '';
    if (!deck) {
      if (S.ppt.active && S.ppt.item === item.id && S.ppt.thumbs) { total = S.ppt.thumbs; peek.at = Math.max(0, Math.min(total - 1, peek.at)); h = '<img src="/ppt/' + (peek.at + 1) + '.png?' + encodeURIComponent(S.ppt.file) + '">'; }
      else { h = item.cover ? '<img src="/capa/' + esc(item.cover) + '">' : '<span>' + (ICON[item.spec.type] || '') + '</span>'; note.textContent = 'Aqui aparece só a capa. Os outros slides aparecem depois que a apresentação for aberta na tela.'; }
      view.innerHTML = h;
    } else {
      total = deck.slides.length; peek.at = Math.max(0, Math.min(total - 1, peek.at));
      var m = deck.slides[0] && deck.slides[0].media, k = m && m.kind;
      if (k === 'video' || k === 'audio') { view.innerHTML = k === 'audio' ? '<span>♪</span>' : '<video controls muted autoplay loop playsinline src="/media/' + esc(m.id) + '"></video>'; if (k === 'video') view.firstChild.addEventListener('volumechange', function () { if (!this.muted) this.muted = true; }); note.textContent = 'Vai assim para a projeção, e fica guardado. A prévia não toca som.'; peekSound(m.id); }
      else if (k === 'youtube') { view.innerHTML = ytPreview(m); ytWatch(m, false); note.textContent = 'Vai assim para a projeção, e fica guardado. A prévia não toca som.'; peekSound(m.id); }
      else if (k === 'stream') { view.innerHTML = '<span>🔗</span>'; note.textContent = 'Este link abre no navegador quando for projetado, por isso não tem prévia.'; }
      else {
        if (!peek.stage) { view.innerHTML = ''; peek.stage = Stage(view, {}); }
        var v = Stage.view({ deck: deck, index: peek.at, mode: 'show', trans: S.trans, fade: S.fade }, 0); v.video = { playing: true, t0: DS.now(), pos: 0 }; peek.stage.update(v);
      }
    }
    nav.innerHTML = total > 1 ? '<button data-a="peek-step" data-d="-1"' + (peek.at ? '' : ' disabled') + '>◀</button><span>' + (peek.at + 1) + ' de ' + total + '</span><button data-a="peek-step" data-d="1"' + (peek.at < total - 1 ? '' : ' disabled') + '>▶</button>' : '';
  }
  /** Itens que acabaram de entrar na lista piscam por alguns segundos, para dar para ver onde foram parar. */
  var addedIds = [], knownIds = null, knownCulto = '';
  function noticeAdded() {
    var ids = db.roteiro.map(function (x) { return x.id; }), fresh = knownIds && knownCulto === db.cultos.active ? ids.filter(function (id) { return knownIds.indexOf(id) < 0; }) : [];
    knownIds = ids; knownCulto = db.cultos.active;
    if (!fresh.length) return;
    addedIds = addedIds.concat(fresh);
    setTimeout(function () { addedIds = addedIds.filter(function (id) { return fresh.indexOf(id) < 0; }); renderRot(); }, 4000);
    setTimeout(function () { var el = document.querySelector('#grid .bitem.new,#rot .row.new'); if (el) el.scrollIntoView({ block: 'nearest' }); }, 60);
  }
  function renderMid() {
    if (!S) return;
    if (peek && !onBoard()) peekClose();
    document.documentElement.classList.toggle('board-on', onBoard());
    mediaPreview();
    var head = $('midhead'), grid = $('grid'), h = '';
    if (tab === 'bible' && bibleNav && db) { renderBibleNav(head, grid); return; }
    if (tab === 'ppt' && S.ppt.active && S.ppt.kind !== 'stream' && !(sel && sel.type === 'pdf')) {
      head.innerHTML = '<h2>' + esc(S.ppt.file) + '<small>PowerPoint · slide ' + S.ppt.slide + ' de ' + S.ppt.total + '</small></h2>';
      for (var n = 1; n <= S.ppt.total; n++) h += '<div class="cell' + (n === S.ppt.slide && S.mode === 'hide' ? ' live' : n === S.ppt.slide ? ' mark' : '') + '" data-a="ppt-goto" data-n="' + n + '"><span class="n">' + n + (S.ppt.refs && S.ppt.refs[n] ? ' ✝ ' + esc(S.ppt.refs[n].map(function (r) { return r.label; }).join(', ')) : '') + '</span>' + (n <= S.ppt.thumbs ? '<img src="/ppt/' + n + '.png?' + encodeURIComponent(S.ppt.file) + '">' : 'Slide ' + n) + '</div>';
      grid.className = ''; grid.innerHTML = h; return;
    }
    renderTabs();
    if (!sel) { fromBoard = true; renderBoard(head, grid); return; }
    renderBoard.last = '';
    var live = S.deck && S.deck.id === sel.id, bible = sel.type === 'bible';
    var styled = sel.style && !bible;
    head.innerHTML = '<h2' + (bible ? ' class="fit"' : '') + '>' + esc(sel.title) + (bible ? '' : '<small>' + esc(sel.subtitle) + '</small>') + '</h2>' + (bible ? versionButtons(sel.spec.v) + '<button data-a="bible-books">📖 Livros</button><button data-a="chap-step" data-d="-1">◀ Cap.</button><button data-a="chap-step" data-d="1">Cap. ▶</button>' : '') + (sel.type === 'song' ? '<button data-a="song-edit" data-id="' + esc(sel.spec.id) + '">✎ Editar</button>' : sel.type === 'hymn' ? '<button data-a="hymn-edit" data-id="' + sel.spec.id + '">✎ Editar</button>' : '') + (styled ? '<select id="itemtheme" title="Tema usado em todos os slides deste item">' + opt('', 'Tema: padrão', sel.style.all) + db.presets.map(function (p) { return opt(p.id, 'Tema: ' + p.name, sel.style.all); }).join('') + '</select>' : '') + '<button class="p" data-a="add-sel" title="Pôr este item na lista do culto">＋ ' + esc(cultoName()) + '</button>';
    h = sel.slides.map(function (s, i) {
      var body = s.media ? (sel.type === 'pdf' ? '<img loading="lazy" src="/media/' + s.media.id + 's">' + (s.refs || []).map(function (r) { return '<button class="refb" data-a="ppt-verse" data-b="' + r.b + '" data-c="' + r.c + '" data-v="' + r.v + '" title="Projetar este versículo; depois é só voltar ao PDF">✝ ' + esc(r.label) + '</button>'; }).join('') : s.media.kind === 'image' ? '<img src="/media/' + s.media.id + '">' : s.media.kind === 'youtube' && s.media.yt.v ? '<img src="https://i.ytimg.com/vi/' + esc(s.media.yt.v) + '/mqdefault.jpg">' : (s.media.kind === 'video' ? '🎬 ' : s.media.kind === 'youtube' ? '▶ ' : s.media.kind === 'stream' ? '📺 ' : '♪ ') + esc(s.media.name)) : hlText(s);
      if (styled) body += ((sel.style.voices || {})[i] ? '<span class="vtag" style="background:' + (VOICES.filter(function (v) { return v[0] === sel.style.voices[i]; })[0] || ['', '#555'])[1] + '">' + esc(sel.style.voices[i]) + '</span>' : '') + '<button class="g stb' + (sel.style.slides[i] ? ' has' : '') + '" data-a="slide-theme" data-i="' + i + '" title="Quem canta e tema deste slide">🎨</button>';
      return '<div class="cell' + (s.chorus ? ' ch' : '') + (live && i === S.index ? ' live' : live && S.intro && i === S.intro.at ? ' wait' : '') + (i === mark ? ' mark' : '') + '" data-a="slide" data-i="' + i + '"><span class="n">' + esc(s.label) + (s.wordBg ? ' <em class="wtag" title="Fundo por palavra: ' + esc(s.wordBg.name) + '">🎞 ' + esc(s.wordBg.word) + '</em>' : '') + '</span>' + body + '</div>';
    }).join('');
    grid.className = bible ? 'verses' : ''; grid.innerHTML = h || '<div class="empty">Este item está sem letra.</div>';
    mediaPreview();
    var on = grid.querySelector('.cell.live, .cell.wait'); if (on) on.scrollIntoView({ block: 'nearest' });
  }
  function renderBar() {
    if (!S) return;
    if (document.activeElement && document.activeElement.id === 'livever') document.activeElement.blur();
    var cur = DS.current(S), stream = S.ppt.active && S.ppt.kind === 'stream', ppt = S.ppt.active && !stream, video = cur && cur.media && cur.media.kind !== 'image', v = S.video;
    $('bar').innerHTML = '<button class="p" data-a="project-now" title="Coloca no ar o item escolhido">▶ Projetar<kbd>F5</kbd></button><button class="nav" data-a="cmd" data-c="prev">◀<kbd>←</kbd></button><button class="nav" data-a="cmd" data-c="next">▶<kbd>→</kbd></button><button data-a="cmd" data-c="home" title="Tira a letra e deixa a tela padrão do culto">Tela do culto<kbd>' + (ppt ? 'T' : 'Esc') + '</kbd></button><button data-a="qt" class="' + (qt ? 'on' : '') + '" title="Mudar letra, cor e fundo com a projeção no ar">🎨 Ajustar<kbd>V</kbd></button><div class="sp"></div>' +
      (S.deck && S.deck.type === 'bible' && db ? '<select id="livever" title="Trocar a versão do versículo que está no ar">' + db.versions.map(function (x) { return opt(x.k, x.a, S.deck.spec.v); }).join('') + '</select>' : '') +
      (S.deck && (S.deck.type === 'song' || S.deck.type === 'hymn') ? '<button data-a="live-edit" title="Corrigir a letra que está no ar; ao salvar, a projeção atualiza na hora">✎ Letra</button><button data-a="cmd" data-c="chorus" title="Vai para o coro; no fim dele, a seta segue para a próxima estrofe"' + (S.deck.slides.some(function (x) { return x.chorus; }) ? ' class="p"' : '') + '>🎵 Coro<kbd>R</kbd></button>' : '') +
      (ppt ? '<button class="w" data-a="show-exit" title="Encerra a apresentação e volta para a tela do culto">✕ Encerrar apresentação' + (overShow() ? '' : '<kbd>Esc</kbd>') + '</button>' : '') +
      (stream ? streamButtons().replace('<div class="mctl">', '').replace(/<\/div>$/, '') : '') +
      (S.pdf && !(S.deck && S.deck.type === 'pdf') ? '<button class="p" data-a="cmd" data-c="pdf.back" title="Volta ao PDF na página em que estava">↩ Voltar ao PDF · pág. ' + (S.pdf.index + 1) + '<kbd>P</kbd></button><button class="g" data-a="cmd" data-c="pdf.forget" title="Terminei com o PDF: tirar este botão">✕</button>' : '') +
      (video ? '<button data-a="video" data-do="' + (v.playing ? 'pause' : 'play') + '">' + (v.playing ? '⏸ Pausar' : '▶ Tocar') + '</button><button data-a="video" data-do="restart" title="Volta ao começo">⟲ Reiniciar</button><button data-a="video" data-do="stop" title="Para e volta ao começo">⏹ Parar</button><button data-a="video-loop" class="' + (v.loop ? 'on' : '') + '" title="Repetir sem parar">🔁 Loop</button><span title="Volume">🔊</span><input type="range" id="vol" min="0" max="1" step="0.05" value="' + v.volume + '" title="Volume" style="width:90px"><div class="sp"></div>' : '') +
      (cur && cur.media && cur.media.kind !== 'youtube' && cur.media.kind !== 'audio' ? fitButtons(cur.media.id, cur.media.fit) : '') +
      [['show', 'Mostrar', 'M'], ['clear', 'Tirar letra', 'C'], ['black', 'Tela preta', 'B'], ['hide', stream ? 'Voltar: ' + esc(S.ppt.file) : ppt ? 'Voltar ao PPT' : 'Esconder', overShow() ? 'Esc' : 'H']].map(function (m) { return '<button data-a="mode" data-m="' + m[0] + '" class="' + (S.mode === m[0] ? 'on' : '') + '">' + m[1] + '<kbd>' + m[2] + '</kbd></button>'; }).join('');
    $('livemode').textContent = { show: S.deck && S.intro ? '· só o fundo (→ mostra a letra)' : '', clear: '· sem letra', black: '· tela preta', hide: stream ? '· ' + S.ppt.file + ' na tela' : ppt ? '· PowerPoint na tela' : '· escondido' }[S.mode];
  }
  function itemName(item) { return item.spec.type === 'ppt' ? item.title.replace(/(\.(pptx?|ppsx?|pptm|odp))+$/i, '') : item.title; }
  /** Miniatura do item do culto: imagem e vídeo mostram o próprio conteúdo; o resto, o ícone do tipo. */
  /** Capa de um vídeo como foto. Um player por linha deixava um arquivo aberto para cada vídeo da lista e pesava a troca. */
  function videoShot(m) {
    if (thumbs[m.id] === undefined && !cardAsked[m.id]) { cardAsked[m.id] = 1; cardWait.push([m.id, 'video']); setTimeout(nextCard, 0); }
    return thumbs[m.id] ? '<img src="' + thumbs[m.id] + '">' : '<i>🎬</i>';
  }
  /** Solta os vídeos de um pedaço da página antes de apagá-lo. */
  function freeMedia(box) { Array.prototype.forEach.call(box.querySelectorAll('video,audio'), function (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) { /* já solto */ } }); }
  function rotThumb(item) {
    var m = item.spec.type === 'media' && db.media.filter(function (x) { return x.id === item.spec.id; })[0];
    if (item.spec.type === 'ppt' && item.cover) return '<span class="thumb"><img loading="lazy" src="/capa/' + esc(item.cover) + '"><em>P</em></span>';
    if (item.spec.type === 'pdf') return '<span class="thumb"><img loading="lazy" src="/media/pdf-' + esc(item.spec.id) + '-1s"></span>';
    if (m && m.kind === 'image') return '<span class="thumb"><img loading="lazy" src="/media/' + esc(m.id) + '"></span>';
    if (m && m.kind === 'video') return '<span class="thumb">' + videoShot(m) + '<em>▶</em></span>';
    if (m && m.kind === 'youtube' && m.yt && m.yt.v) return '<span class="thumb"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(m.yt.v) + '/default.jpg"><em>▶</em></span>';
    return '<i style="min-width:18px;text-align:center">' + (ICON[item.spec.type] || '') + '</i>';
  }
  /** O quadradinho do culto: a tela padrão dele em miniatura; sem fundo escolhido (ou enquanto carrega), o ícone. */
  function cultoFace(x, tag, cls) {
    var pic = cardPicture(x), base = 'background:' + (x.color || '#5d6d7e');
    return '<' + tag + ' class="' + (cls || '') + (pic ? ' face' : '') + '" style="' + (pic || base) + '">' + (pic ? '' : cultoIcon(x)) + '</' + tag + '>';
  }
  /** Fundo do culto como estilo de CSS: a imagem, uma cena do vídeo, a cor ou o fundo animado. Uma miniatura de cada vez, guardada depois de pronta. */
  var cardWait = [], cardAsked = {}, cardBusy = false;
  function cardPicture(x) {
    var bg = x.wall && x.wall.bg; if (!bg || bg.type === 'none') return '';
    if (bg.type !== 'image' && bg.type !== 'video') return 'background:' + Stage.swatch(bg);
    if (!bg.media) return '';
    if (thumbs[bg.media] === undefined && !cardAsked[bg.media]) { cardAsked[bg.media] = 1; cardWait.push([bg.media, bg.type]); nextCard(); }
    return thumbs[bg.media] ? 'background:url(' + thumbs[bg.media] + ') center/cover' : '';
  }
  function nextCard() {
    if (cardBusy || !cardWait.length) return; var x = cardWait.shift(); cardBusy = true;
    makeThumb(x[0], x[1], function (id, shot) { cardBusy = false; thumbs[id] = shot; if (shot) { renderRot(); renderCuts(); } nextCard(); });
  }
  function renderRot() {
    if (!db) return;
    noticeAdded(); renderTabs(); if ($('qcn') && $('qcn').textContent !== cultoName()) $('qcn').textContent = cultoName();
    var plus = document.querySelector('#midhead [data-a="add-sel"]'); if (plus) plus.textContent = '＋ ' + cultoName();
    if (S && onBoard()) renderMid();
    var c = db.cultos, hint = 'Vazio. Use o botão ＋ nas listas (músicas, harpa, mídia) para montar a lista. Arraste para mudar a ordem; clique duplo projeta.';
    var rotHtml = '<h4><span>CULTO ESCOLHIDO</span></h4><button id="bigbtn" data-a="culto-board" title="Mostra no meio da tela tudo o que vai ser projetado">☰ <span>Abrir lista grande</span></button><div class="cultos">' + c.list.map(function (x) { var on = x.id === c.active, col = x.color || '#5d6d7e', when = cultoWhen(x); return '<button data-a="culto-pick" data-id="' + esc(x.id) + '" class="' + (on ? 'on' : '') + '" style="--cc:' + col + '" title="' + esc(x.name + (when ? ' — ' + when : '')) + '">' + cultoFace(x, 'i') + '<b>' + esc(x.name) + '</b><small>' + esc(when || 'sem dia marcado') + ' · ' + x.count + (x.count === 1 ? ' item' : ' itens') + '</small></button>'; }).join('') + '</div><div class="tools" style="display:flex;gap:4px;justify-content:flex-end"><button class="g" data-a="culto-dlg" data-m="new" title="Novo culto">＋ Novo</button><button class="g" data-a="culto-dlg" data-m="rename" title="Configurar o culto escolhido: nome, dias, semanas do mês, ícone e tela padrão">⚙ Configurar</button><button class="g" data-a="culto-del" title="Excluir este culto">🗑</button></div><h4><span>O QUE VAI SER PROJETADO</span><button class="g" data-a="attach" title="Pôr uma apresentação, um PDF ou um link nesta lista">📎 Anexar</button></h4>' + (db.roteiro.map(function (item) { return '<div class="row' + (addedIds.indexOf(item.id) >= 0 ? ' new' : '') + (itemLive(item) ? ' sel' : '') + '" draggable="true" data-a="rot" data-id="' + esc(item.id) + '">' + rotThumb(item) + '<b title="' + esc(item.title) + '">' + esc(itemName(item)) + '</b><button class="g" data-a="rot-del" data-id="' + esc(item.id) + '">✕</button></div>'; }).join('') || '<p class="mu">' + hint + '</p>');
    // Só redesenha quando muda: as miniaturas de vídeo não ficam recarregando a cada atualização.
    if (rotHtml !== renderRot.last) { renderRot.last = rotHtml; $('rot').innerHTML = rotHtml; }
  }
  function renderPreviews() { if (!S) return; liveStage.update(Stage.view(S, 0)); var nv = Stage.view(S, 1); nv.video = { playing: false, pos: 0 }; nextStage.update(nv); }
  /** Som do YouTube (música ou playlist) tocando neste computador, sem ocupar a projeção. */
  function renderAudio() {
    var a = S.audio, key = a && local ? a.id + ':' + a.at : '', box = $('audio');
    if (key === audioKey) return;
    audioKey = key;
    if (!key) { box.innerHTML = ''; return; }
    box.innerHTML = '<h4>SOM · ' + esc(a.name) + ' <button class="g" data-a="cmd" data-c="audio.stop">parar</button></h4><iframe referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media" src="https://www.youtube.com/embed/' + esc(a.yt.v || '') + '?autoplay=1&rel=0' + (a.yt.list ? '&listType=playlist&list=' + encodeURIComponent(a.yt.list) : '') + '&origin=' + encodeURIComponent(location.origin) + '"></iframe>';
  }
  var VOICES = [['Todos', '#2e7d4f'], ['Homens', '#2f6fb5'], ['Mulheres', '#b5457f'], ['Crianças', '#c98a1e'], ['Adolescentes', '#7a55b8'], ['Jovens', '#c2552d'], ['Solo', '#b3261e']];
  function idleOptions() {
    var now = db.settings.stageIdle || 'wall', list = function (kind, label) { var h = db.media.filter(function (m) { return m.kind === kind && !m.missing; }).map(function (m) { return opt(m.id, m.name, now); }).join(''); return h ? '<optgroup label="' + label + '">' + h + '</optgroup>' : ''; };
    return opt('wall', 'Fundo do culto', now) + opt('black', 'Tela preta', now) + '<option value="+">＋ Escolher imagem do computador…</option>' + list('image', 'Imagens da Mídia') + list('video', 'Vídeos da Mídia');
  }
  /** Palco: quem canta agora (aparece em destaque na tela de retorno) e liga/desliga da prévia da próxima letra. */
  function renderStageBox() {
    if (!S || !db) return;
    var act = document.activeElement; if (act && (act.id === 'tmin' || act.id === 'tlabel' || act.id === 'stidle')) return;
    $('stagebox').innerHTML = '<h4>PALCO · QUEM CANTA</h4><div class="voices">' + VOICES.map(function (v) { return '<button data-a="voice" data-v="' + v[0] + '" class="' + (S.voice === v[0] ? 'on' : '') + '" style="' + (S.voice === v[0] ? 'background:' + v[1] : '') + '">' + v[0] + '</button>'; }).join('') + '</div><div class="tools" style="display:flex;gap:4px;margin-top:6px;align-items:center"><input id="tmin" type="number" min="1" max="600" value="' + (renderStageBox.minutes || 40) + '" style="width:64px" title="Minutos"><span class="mu">min</span><input id="tlabel" placeholder="Rótulo (ex.: Palavra)" value="' + esc(renderStageBox.label || '') + '" style="flex:1;min-width:0"><button data-a="timer-go" class="' + (S.timer ? 'on' : '') + '" id="tbtn">' + (S.timer ? '⏱ …' : '⏱ Iniciar') + '</button>' + (S.timer ? '<button data-a="timer-stop">Parar</button>' : '') + '</div><label class="f" style="margin:6px 0 0"><input type="checkbox" id="stnext"' + (db.settings.stageNext !== false ? ' checked' : '') + '> Mostrar no palco a prévia da próxima letra</label><label class="f" style="margin:6px 0 0"><span style="flex:0 0 auto">Palco sem nada no ar</span><select id="stidle" title="O que aparece na tela do palco quando não há letra, leitura nem apresentação no ar">' + idleOptions() + '</select></label>';
  }
  function renderState() { renderCuts(); renderStageBox(); renderMid(); renderBar(); qtSync(); renderPreviews(); renderRot(); renderLive(); renderAudio(); if (dlg && dlg.onState) dlg.onState(); }

  /* ---------- janelas ---------- */
  function openDlg(html, small) { var m = $('modal'); m.innerHTML = '<div class="dlg' + (small ? ' small' : '') + '">' + html + '</div>'; m.classList.add('on'); dlg = {}; var f = m.querySelector('[autofocus]'); if (f) f.focus(); return dlg; }
  function nudgeDlg() { var box = $('modal').querySelector('.dlg'); if (box) box.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.012)' }, { transform: 'scale(1)' }], { duration: 180 }); }
  function closeDlg() { if (dlg && dlg.close) dlg.close(); dlg = null; $('modal').classList.remove('on'); $('modal').innerHTML = ''; }
  /** Anexar à lista do culto: PowerPoint, PDF ou link. */
  function attachDlg(only) {
    var link = only === 'link';
    openDlg('<h3><span>' + (link ? 'Anexar link' : 'Anexar') + ' em ' + esc(cultoName()) + '</span><button class="g" data-a="close">✕</button></h3><div class="body">' +
      (link ? '' : '<div class="att"><button data-a="attach-ppt"><i>📽</i><b>PowerPoint</b><small>.pptx, .ppt, .odp</small></button><button data-a="attach-pdf"><i>📄</i><b>PDF</b><small>cada página vira um slide</small></button></div><h5>Ou cole um link</h5>') +
      '<label class="f"><span>Link</span><input id="at-url" autofocus placeholder="Google Slides, Canva, YouTube, Netflix…" style="flex:1"></label><label class="f"><span>Nome na lista</span><input id="at-name" placeholder="Opcional" style="flex:1"></label><p class="mu" style="line-height:1.55">O link precisa de internet na hora do culto. Google Slides e YouTube abrem no próprio programa; os outros sites abrem no navegador deste computador.</p></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="attach-link-go">Anexar link</button></div>', true);
  }
  function attachPpt(paths, at) {
    DS.cmd('ppt.pick.culto', paths ? { paths: paths, at: at == null ? -1 : at } : {}).then(function (r) { if (r.ok && r.added) loadDb().then(function () { renderRot(); toast((r.added > 1 ? r.added + ' apresentações anexadas: ' : 'Apresentação anexada: ') + cultoName()); }); else if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); });
  }
  /* ---------- buscar letra na internet: resultado aqui mesmo, um clique salva ---------- */
  var found = { list: [], split: '', q: '' };
  /** Divisão usada em música nova: a do padrão escolhido (2 linhas) ou por estrofe. */
  function newSplit() { return db.settings && db.settings.songSplit || 'stanza'; }
  function webSongDlg() {
    var sites = [['letras', 'Letras.mus.br'], ['vagalume', 'Vagalume'], ['cifraclub', 'Cifra Club'], ['google', 'Google']];
    found.list = [];
    found.split = found.split || newSplit(); openDlg('<h3><span>Buscar letra na internet</span><button class="g" data-a="close">✕</button></h3><div class="body"><label class="f"><input id="webq" autofocus style="flex:1;font-size:17px" placeholder="Nome da música e do cantor" value="' + esc(query.songs) + '"><button class="p" data-a="lf-go">🔍 Buscar</button></label>' +
      '<div class="lfopt"><span class="mu">Dividir em</span><span class="seg" style="margin:0">' + [['stanza', 'Estrofes'], ['2', '2 linhas'], ['4', '4 linhas']].map(function (x) { return '<button data-a="lf-split" data-s="' + x[0] + '" class="' + (found.split === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</span><label class="f" style="margin:0"><input type="checkbox" id="lf-culto" checked> já colocar em <b>' + esc(cultoName()) + '</b></label></div>' +
      '<div id="lf-list"></div><details id="lf-more"><summary>Não achou? Procure nos sites ou cole a letra</summary><p class="mu" style="line-height:1.55">O site abre numa janela já com a busca. Entre na página da música e clique em <b>“Usar esta letra no DS-Projetor”</b>, no canto de baixo.</p><div class="tools" style="display:flex;gap:8px;flex-wrap:wrap">' + sites.map(function (x) { return '<button data-a="web-go" data-s="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '<button data-a="web-import">⬇ Trazer da página aberta</button><button data-a="song-new">✍ Digitar ou colar</button></div></details></div>');
    if (query.songs.trim().length > 2) findLyrics();
  }
  function findLyrics() {
    var q = $('webq').value.trim(), box = $('lf-list'); if (q.length < 2) { $('webq').focus(); return; }
    found.q = q; box.innerHTML = '<p class="mu">Buscando “' + esc(q) + '”…</p>';
    DS.cmd('lyrics.find', { q: q }).then(function (r) {
      if (!$('lf-list') || found.q !== q) return;
      found.list = r.list || [];
      if (!found.list.length) { box.innerHTML = '<p class="mu">' + esc(r.error || 'Não achei essa letra. Tente só o nome da música, ou use os sites abaixo.') + '</p>'; $('lf-more').open = true; return; }
      box.innerHTML = found.list.map(function (x, i) {
        var have = db.songs.some(function (s) { return Stage.bare(s.title) === Stage.bare(x.title) && Stage.bare(s.artist || '') === Stage.bare(x.artist); });
        return '<div class="lf"><div class="lfh"><div><b>' + esc(x.title) + '</b><span>' + esc(x.artist) + (have ? ' · <em>já está na sua lista</em>' : '') + '</span><small>' + esc(x.text.split('\n').slice(0, 2).join(' / ')) + '</small></div><button data-a="lf-see">Ver letra</button><button data-a="lf-edit" data-i="' + i + '" title="Abrir no editor antes de salvar">✎</button><button class="p" data-a="lf-save" data-i="' + i + '">⬇ Salvar</button></div><pre hidden>' + esc(x.text) + '</pre></div>';
      }).join('');
    });
  }

  /* ---------- ajuste rápido do tema, com a letra no ar ---------- */
  var qt = null;
  function qtSource() { return S && S.deck && db.themes[S.deck.type] ? S.deck : sel && db.themes[sel.type] ? sel : null; }
  function qtTarget() {
    var dk = qtSource(), st = dk && dk.style || {}, i = dk === (S && S.deck) ? (S.intro ? S.intro.at : S.index) : Math.max(0, mark), id = dk && (st.slides && st.slides[i] || st.all), p = id && db.presets.filter(function (x) { return x.id === id; })[0];
    var kinds = { song: 'todas as músicas', hymn: 'todos os hinos', bible: 'a Bíblia', text: 'os textos livres' }, kind = dk ? dk.type : 'song';
    return p ? { key: 'p' + p.id, preset: p, label: 'tema “' + p.name + '”', deck: dk } : { key: 'k' + kind, kind: kind, label: 'tema padrão: vale para ' + kinds[kind], deck: dk };
  }
  function qtToggle() { if (qt) { qt = null; $('qt').innerHTML = ''; $('qt').className = ''; renderBar(); return; } qtLoad(); renderBar(); }
  function qtLoad() { var g = qtTarget(), th = JSON.parse(JSON.stringify(g.preset ? g.preset.theme : db.themes[g.kind])); qt = { g: g, t: th, orig: JSON.stringify(th) }; qtDraw(); }
  /** Se a letra no ar passou a usar outro tema, o painel acompanha. */
  function qtSync() { if (!qt || !db) return; var g = qtTarget(); if (g.key !== qt.g.key) qtLoad(); else if ((g.deck && g.deck.id) !== (qt.g.deck && qt.g.deck.id)) { qt.g = g; if (!typing()) qtDraw(); } }
  function qtSend(now) {
    clearTimeout(qtSend.t); var q = qt;
    qtSend.t = setTimeout(function () { if (!q) return; if (q.g.preset) { q.g.preset.theme = JSON.parse(JSON.stringify(q.t)); DS.cmd('preset.save', { id: q.g.preset.id, name: q.g.preset.name, theme: q.t }); } else { db.themes[q.g.kind] = JSON.parse(JSON.stringify(q.t)); DS.cmd('theme.set', { kind: q.g.kind, theme: q.t }); } }, now ? 0 : 70);
  }
  function qtDraw() {
    var t = qt.t, bg = t.bg, g = qt.g, set = function (key, v, label, title) { return '<button data-a="qt-set" data-k="' + key + '" data-v="' + v + '" class="' + (String(t[key]) === String(v) ? 'on' : '') + '" title="' + title + '">' + label + '</button>'; }, flip = function (key, label, title) { return '<button data-a="qt-flip" data-k="' + key + '" class="' + (t[key] ? 'on' : '') + '" title="' + title + '">' + label + '</button>'; };
    var fonts = Stage.FONTS.concat((db.fonts || []).map(function (f) { return f.family; })), files = db.media.filter(function (m) { return m.kind === 'image' || m.kind === 'video'; });
    $('qt').className = 'on';
    $('qt').innerHTML = '<div class="qr"><b>🎨 Ajuste ao vivo</b><span class="mu">Mexendo no ' + esc(g.label) + '</span><span class="sp"></span><button data-a="qt-undo" title="Volta para como estava quando você abriu este painel">↶ Desfazer</button><button data-a="dlg" data-d="theme">Todas as opções</button><button class="g" data-a="qt" title="Fechar (V)">✕</button></div>' +
      '<div class="qr"><label>Letra</label><button data-a="qt-size" data-d="-6" title="Diminuir">A−</button><b id="qtsz">' + t.size + '</b><button data-a="qt-size" data-d="6" title="Aumentar">A＋</button><select data-qt="font" title="Fonte">' + fonts.map(function (f) { return opt(f, f, t.font); }).join('') + '</select><input type="color" data-qt="color" value="' + esc(t.color) + '" title="Cor da letra">' + flip('bold', '<b>N</b>', 'Negrito') + flip('upper', 'AA', 'Tudo em maiúsculas') + flip('shadow', 'S', 'Sombra') +
      '<span class="gap"></span>' + set('valign', 'top', '⤒', 'Letra em cima') + set('valign', 'center', '↕', 'Letra no meio') + set('valign', 'bottom', '⤓', 'Letra embaixo') + '<span class="gap"></span>' + set('align', 'left', '⇤', 'À esquerda') + set('align', 'center', '↔', 'Centralizada') + set('align', 'right', '⇥', 'À direita') + '</div>' +
      '<div class="qr"><label>Fundo</label>' + Stage.BACKGROUNDS.map(function (b) { return '<button class="qsw' + (bg.type === 'anim' && bg.id === b[0] ? ' on' : '') + '" data-a="qt-bg" data-k="' + b[0] + '" title="' + b[1] + '" style="background:' + Stage.swatch({ type: 'anim', id: b[0] }) + '"></button>'; }).join('') + '<input type="color" data-qt="bgcolor" value="' + esc(bg.color || '#101116') + '" title="Cor lisa"><select data-qt="bgmedia" title="Imagem ou vídeo da Mídia"><option value="">Imagem ou vídeo…</option>' + files.map(function (m) { return opt(m.id, (m.kind === 'video' ? '🎬 ' : '🖼 ') + m.name, bg.type === 'image' || bg.type === 'video' ? bg.media : ''); }).join('') + '</select><span class="mu">Escurecer</span><input type="range" data-qt="dim" min="0" max="0.8" step="0.05" value="' + (bg.dim || 0) + '"></div>' +
      '<div class="qr"><label>Estilo</label><select data-qt="mount" title="Montagem da letra">' + styleOpts(Stage.MOUNTS, t.mount) + '</select><select data-qt="mat" title="Acabamento da letra">' + styleOpts(Stage.MATS, t.mat) + '</select></div><div class="qr"><label>Animação</label><select data-qt="anim" title="Como a letra entra">' + animOpts(t.anim) + '</select>' + pace('Letra', 'data-qt="animTime"', t.animTime) + (bg.type === 'anim' ? pace('Fundo', 'data-qt="speed"', bg.speed) : '') + '<span class="mu">a letra muda a partir do próximo slide</span></div>' +
      (g.deck && !g.preset && (g.deck.type === 'song' || g.deck.type === 'hymn') ? '<div class="qr"><label>Só aqui</label><button data-a="qt-only" title="Cria um tema só para este item e devolve o padrão como estava">Usar este visual só em “' + esc(g.deck.title) + '”</button><span class="mu">sem mexer nas outras</span></div>' : '');
  }
  function qtInput(el) {
    var k = el.dataset.qt, t = qt.t;
    if (k === 'speed') t.bg.speed = Number(el.value);
    else if (k === 'animTime') t.animTime = Number(el.value);
    else if (k === 'dim') t.bg.dim = Number(el.value);
    else if (k === 'bgcolor') { t.bg.type = 'color'; t.bg.color = el.value; }
    else if (k === 'bgmedia') { var m = db.media.filter(function (x) { return x.id === el.value; })[0]; if (!m) return; t.bg.type = m.kind; t.bg.media = m.id; t.bg.loop = true; }
    else t[k] = el.value;
    qtSend();
  }
  document.addEventListener('input', function (e) { if (e.target.id === 's-text' || e.target.id === 'h-text') { clearTimeout(drawStanzas.t); drawStanzas.t = setTimeout(drawStanzas, 200); } });
  document.addEventListener('input', function (e) { if (qt && e.target.dataset && e.target.dataset.qt) qtInput(e.target); });
  // Solta o foco depois de escolher, para as setas do teclado voltarem a passar os slides.
  document.addEventListener('change', function (e) { if (qt && e.target.dataset && e.target.dataset.qt) { e.target.blur(); qtDraw(); } });
  var SPLITS = [['2', '2 linhas'], ['4', '4 linhas'], ['stanza', 'Por estrofe'], ['manual', 'Manual']];
  var SPLIT_HELP = { '2': 'Cada slide mostra no máximo 2 linhas na tela; frase comprida é dividida nas duas (sem misturar estrofes).', '4': 'Cada slide leva 4 linhas da letra (sem misturar estrofes).', stanza: 'Cada estrofe vira um slide. Linha em branco separa as estrofes.', manual: 'Você decide: coloque uma linha com --- onde o slide deve trocar.' };
  /* Marcar o coro: uma lista com as partes da letra; um clique põe ou tira a linha "Coro" antes da parte. */
  var CORO = /^\s*[\[(]?\s*(coro|refr[aã]o|estribilho|chorus)\s*[\])]?\s*[:.]?\s*$/i, CORO_IN = /^\s*[\[(]?\s*(coro|refr[aã]o|estribilho)\s*[\])]?\s*[:.\-–]\s*(\S.*)$/i;
  function stanzaBox(repeat) { return '<div class="stz"><h5>Qual parte é o coro?</h5><p class="mu">Clique em <b>Marcar como coro</b> na parte certa. Na projeção, a tecla <kbd>R</kbd> ou o botão <b>🎵 Coro</b> volta para ele a qualquer momento.</p><div id="stz"></div>' + (arguments.length === 0 ? '' : '<label class="f"><input type="checkbox" id="s-repeat"' + (repeat ? ' checked' : '') + '> Repetir o coro sozinho depois de cada estrofe, como na Harpa</label>') + '</div>'; }
  function lyricBox() { return $('s-text') || $('h-text'); }
  /** Partes da letra com a linha onde começam. Na divisão manual a parte vai até o ---; nas outras, até a linha em branco. */
  function stanzaParts() {
    var on = $('s-split') && $('s-split').querySelector('.on'), manual = on && on.dataset.s === 'manual', out = [], cur = null;
    lyricBox().value.split('\n').forEach(function (line, i) {
      if (manual ? /^\s*-{3,}\s*$/.test(line) : !line.trim()) { cur = null; return; }
      if (!line.trim()) return;
      var mark = CORO.test(line), inline = !mark && CORO_IN.exec(line);
      if (!cur || (mark && !manual) || (inline && !manual)) { cur = { at: i, coro: mark || !!inline, mark: mark, inline: !!inline, lines: [] }; out.push(cur); if (mark) return; }
      cur.lines.push(inline ? inline[2] : line.trim());
    });
    return out.filter(function (p) { return p.lines.length; });
  }
  function drawStanzas() {
    if (!$('stz') || !lyricBox()) return;
    var parts = stanzaParts(), n = 0;
    $('stz').innerHTML = parts.map(function (p, i) { return '<div class="stp' + (p.coro ? ' on' : '') + '"><b>' + (p.coro ? 'Coro' : ++n) + '</b><span>' + esc(p.lines.slice(0, 2).join(' / ')) + (p.lines.length > 2 ? '…' : '') + '</span><button data-a="stz" data-i="' + i + '">' + (p.coro ? '✔ É o coro' : 'Marcar como coro') + '</button></div>'; }).join('') || '<p class="mu">Escreva a letra acima; as partes aparecem aqui.</p>';
  }
  function toggleStanza(i) {
    var box = lyricBox(), parts = stanzaParts(), p = parts[i]; if (!p) return;
    var key = function (x) { return x.lines.join(' ').toLowerCase().replace(/[^a-zà-ú0-9 ]/g, '').replace(/\s+/g, ' ').trim(); }, same = parts.filter(function (x) { return x.coro === p.coro && key(x) === key(p); }), L = box.value.split('\n');
    // De baixo para cima, para as posições não mudarem; o coro repetido em outros pontos da letra é marcado junto.
    same.reverse().forEach(function (x) { if (!x.coro) L.splice(x.at, 0, 'Coro'); else if (x.mark) L.splice(x.at, 1); else L[x.at] = CORO_IN.exec(L[x.at])[2]; });
    box.value = L.join('\n'); drawStanzas(); if (same.length > 1) toast(same.length + ' partes iguais ' + (p.coro ? 'desmarcadas' : 'marcadas como coro'));
  }
  function songDlg(song) {
    song = song || { id: '', title: '', artist: '', text: '' };
    var split = song.split || newSplit();
    openDlg('<h3><span>' + (song.id ? 'Editar música' : 'Nova música') + '</span></h3><div class="body"><label class="f"><span>Título</span><input id="s-title" autofocus value="' + esc(song.title) + '"></label><label class="f"><span>Artista</span><input id="s-artist" value="' + esc(song.artist) + '"></label><label class="f"><span>Dividir os slides</span><div class="seg" id="s-split" style="flex:1;margin:0">' + SPLITS.map(function (x) { return '<button data-a="song-split" data-s="' + x[0] + '" class="' + (x[0] === split ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></label><p class="mu" id="s-help" style="margin:0 0 8px">' + SPLIT_HELP[split] + '</p><textarea id="s-text" rows="15" placeholder="Cole a letra aqui.&#10;&#10;Escreva “Coro” numa linha sozinha antes do refrão.">' + esc(song.text) + '</textarea>' + stanzaBox(song.repeat) + '</div><div class="foot">' + (song.id ? '<button class="w" data-a="song-del" data-id="' + song.id + '" style="margin-right:auto">Excluir</button>' : '') + '<button data-a="close">Cancelar</button><button class="p" data-a="song-save" data-id="' + song.id + '">Salvar</button></div>'); drawStanzas();
  }
  /** Antes de importar, pergunta como dividir a letra em slides. */
  function importDlg(kind) {
    var cur = kind === 'hymn' ? (db.themes.hymn.maxLines === 2 ? '2' : db.themes.hymn.maxLines === 4 ? '4' : 'stanza') : 'stanza';
    openDlg('<h3><span>' + (kind === 'hymn' ? 'Importar Harpa' : 'Importar músicas') + '</span><button class="g" data-a="close">✕</button></h3><div class="body"><h5 style="margin-top:0">Como dividir a letra em slides</h5><div class="seg" id="i-split">' + [['2', '2 linhas'], ['4', '4 linhas'], ['stanza', 'Por estrofe']].map(function (x) { return '<button data-a="import-split" data-s="' + x[0] + '" class="' + (x[0] === cur ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><p class="mu" style="line-height:1.6">' + (kind === 'hymn' ? 'Vale para toda a Harpa e pode ser trocado depois na caixa “Dividir” da aba Harpa. Cada hino também pode ter a sua divisão no ✎.<br>Arquivo TXT ou JSON, o mesmo do app Bíblia e Harpa.' : 'Vale para as músicas destes arquivos. Depois dá para mudar em cada música, no ✎ (lá existe também a divisão manual).<br>Pode escolher vários arquivos de uma vez: TXT (uma música por arquivo) ou JSON (várias).<br><b>Vindo do Holyrics:</b> lá, use Arquivo → Exportar para salvar as músicas em TXT ou JSON e escolha os arquivos aqui. Músicas que já existem com o mesmo título e artista são puladas.') + '</p></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="import-go" data-k="' + kind + '">Escolher arquivo…</button></div>', true);
  }
  function hymnDlg(hymn) {
    hymn = hymn || { n: '', t: '', text: '' };
    openDlg('<h3><span>' + (hymn.n ? 'Editar hino' : 'Novo hino') + '</span></h3><div class="body"><label class="f"><span>Número</span><input id="h-n" type="number" min="1" autofocus value="' + esc(hymn.n) + '"></label><label class="f"><span>Título</span><input id="h-t" value="' + esc(hymn.t) + '"></label><label class="f"><span>Dividir os slides</span><div class="seg" id="h-split" style="flex:1;margin:0">' + [['', 'Padrão da Harpa'], ['2', '2 linhas'], ['4', '4 linhas'], ['stanza', 'Por estrofe']].map(function (x) { return '<button data-a="hymn-split" data-s="' + x[0] + '" class="' + (x[0] === (hymn.split || '') ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></label><textarea id="h-text" rows="16" placeholder="Linha em branco entre as estrofes.&#10;Escreva “Coro” numa linha sozinha antes do coro.">' + esc(hymn.text) + '</textarea>' + stanzaBox() + '</div><div class="foot">' + (hymn.n ? '<button class="w" data-a="hymn-del" data-id="' + hymn.n + '" style="margin-right:auto">Excluir</button>' : '') + '<button data-a="close">Cancelar</button><button class="p" data-a="hymn-save" data-old="' + esc(hymn.n) + '">Salvar</button></div>'); drawStanzas();
  }
  function qrDraw(canvas, text) { var q = qrcode(0, 'M'); q.addData(text); q.make(); var n = q.getModuleCount(), k = 6, m = 3; canvas.width = canvas.height = (n + m * 2) * k; var x = canvas.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, canvas.width, canvas.width); x.fillStyle = '#000'; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) x.fillRect((j + m) * k, (i + m) * k, k, k); }
  /** Tempo das animações: 1× é o normal, mais que isso demora mais, menos passa mais rápido. */
  function paceText(v) { v = Number(v) || 1; return v === 1 ? 'normal' : String(v).replace('.', ',') + '× ' + (v > 1 ? 'mais longo' : 'mais curto'); }
  function pace(label, attr, value) {
    var v = Number(value) || 1, all = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6];
    if (all.indexOf(v) < 0) all = all.concat(v).sort(function (a, b) { return a - b; });
    return '<label class="f"><span>' + label + '</span><select ' + attr + ' data-num="1" title="Mais longo deixa a animação mais devagar; mais curto, mais rápida">' + all.map(function (x) { return opt(String(x), { 0.25: 'Muito rápido', 0.5: 'Rápido', 0.75: 'Um pouco mais rápido', 1: 'Normal', 1.5: 'Um pouco mais longo', 2: 'Longo (2×)', 3: 'Bem longo (3×)', 4: 'Muito longo (4×)', 6: 'Máximo (6×)' }[x] || paceText(x), String(v)); }).join('') + '</select></label>';
  }
  function phoneDlg() {
    // Linha de endereço com botões de copiar; o link com a senha já abre direto, sem perguntar.
    var link = function (url, key) { return '<p class="u ulink"><span>' + esc(url) + '</span><button data-a="copy" data-c="' + esc(url) + '">📋 Copiar</button>' + (key ? '<button class="p" data-a="copy" data-c="' + esc(url + (url.indexOf('?') > 0 ? '&' : '?') + 'k=' + key) + '" title="Quem abrir este link entra direto. Mande só para quem vai controlar.">📋 Copiar já com a senha</button>' : '') + '</p>'; };
    loadHost().then(function () {
      var a = host.addresses[0], h = '<h3><span>Celular e telas pela rede local</span><button class="g" data-a="close">✕</button></h3><div class="body">';
      if (!a) h += '<p class="err">Este computador não está ligado a nenhuma rede. Conecte no Wi-Fi ou no cabo e abra esta janela de novo.</p>';
      else {
        h += '<p class="mu">O celular ou a TV precisa estar na <b>mesma rede</b> deste computador. Na primeira vez o Windows pergunta se o programa pode usar a rede: escolha <b>Permitir</b> em redes privadas.</p><div id="wall"></div>' + fixBox();
        h += '<h5>Controle completo em outro computador</h5><p class="mu">Abra no navegador do outro PC. Ele vê os slides, o culto e as prévias, e passa a projeção de lá. Senha do controle: <b class="u">' + esc(host.pin) + '</b></p>' + link(a + '/operador', host.pin);
        h += '<h5>Controle remoto no celular</h5><div class="qr"><button class="qrb" data-a="qr-show" data-k="controle"></button><canvas hidden data-k="controle" data-qr="' + esc(a + '/controle?k=' + host.pin) + '"></canvas><div><p class="mu">Mostre o QR code e aponte a câmera, ou digite no navegador:</p>' + link(a + '/controle', host.pin) + '<p class="mu" style="margin-top:8px">Senha do controle: <b class="u">' + esc(host.pin) + '</b></p></div></div>';
        h += '<h5>Passador de slides (para quem vai pregar)</h5><div class="qr"><button class="qrb" data-a="qr-show" data-k="passador"></button><canvas hidden data-k="passador" data-qr="' + esc(a + '/controle?apresentar=1&k=' + host.pin) + '"></canvas><div><p class="mu">Abre direto o slide em tela cheia: toque à direita avança, à esquerda volta. Tem botão para projetar versículo e voltar ao slide.</p>' + link(a + '/controle?apresentar=1', host.pin) + '</div></div>';
        h += '<h5>Projeção em outra tela (TV, notebook, tablet)</h5><div class="qr"><button class="qrb" data-a="qr-show" data-k="tela"></button><canvas hidden data-k="tela" data-qr="' + esc(a + '/tela') + '"></canvas><div><p class="mu">Mostra a mesma projeção, com letras, imagens e vídeos. O som sai só neste computador.</p>' + link(a + '/tela') + '</div></div>';
        h += '<h5>Tela de palco (retorno)</h5><div class="qr"><button class="qrb" data-a="qr-show" data-k="palco"></button><canvas hidden data-k="palco" data-qr="' + esc(a + '/palco') + '"></canvas><div><p class="mu">Letra atual, a próxima e o relógio.</p>' + link(a + '/palco') + '</div></div>';
        if (host.addresses.length > 1) h += '<p class="mu">Este PC tem mais de uma rede. Se não abrir, tente: ' + host.addresses.slice(1).map(esc).join(' · ') + '</p>';
      }
      openDlg(h + '</div>');
      Array.prototype.forEach.call($('modal').querySelectorAll('[data-qr]'), function (c) { qrDraw(c, c.dataset.qr); });
      var last = ''; try { last = localStorage.getItem('ds-qr') || ''; } catch (e) { /* sem armazenamento */ }
      qrOnly(last); wallBox();
    });
  }
  /** O celular consegue chegar aqui? Mostra o último que chegou e se o firewall do Windows está barrando. */
  function wallBox() {
    if (!host.canFix || !$('wall')) return;
    var g = host.guest, seen = g ? 'Último aparelho que conectou: <b>' + esc(g.ip) + '</b>, às ' + new Date(g.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.' : 'Nenhum aparelho conectou desde que o programa abriu.';
    $('wall').innerHTML = '<div class="fixip"><div><b>📱 Celular</b><p class="mu">' + seen + ' Conferindo o firewall…</p></div></div>';
    DS.cmd('net.wall').then(function (r) {
      if (!$('wall') || !r.ok) return;
      var shut = !r.unknown && !r.free, text = r.unknown ? 'Não consegui ler o firewall do Windows. Se o celular não abrir, use o botão.' : shut ? r.all ? 'O Windows está com a opção de <b>bloquear todas as conexões</b> ligada. Desligue em Segurança do Windows → Firewall.' : 'O <b>firewall do Windows está barrando</b> o celular' + (r.public ? ' (esta rede está marcada como pública)' : '') + '. O botão libera só o DS-Projetor, só para a rede local.' : 'O firewall do Windows está liberado.' + (g ? '' : ' Se o celular não abrir, veja se ele está no mesmo Wi-Fi, com os dados móveis desligados, e fora da rede de visitantes.');
      $('wall').innerHTML = '<div class="fixip ' + (shut ? 'warn' : r.unknown ? '' : 'ok') + '"><div><b>📱 Celular' + (shut ? ' bloqueado' : '') + '</b><p class="mu">' + seen + '<br>' + text + '</p></div>' + (shut && !r.all || r.unknown ? '<button class="p" data-a="wall-open">Liberar o celular</button>' : '') + '</div>';
    });
  }
  /** IP fixo do programa: situação e botão. */
  function fixBox() {
    var f = host.fixed, bad = f && f.port !== host.port;
    if (!f) return host.canFix ? '<div class="fixip"><div><b>📌 IP fixo</b><p class="mu">Os endereços abaixo podem mudar quando o roteador reinicia. Com o IP fixo, ficam sempre os mesmos.</p></div><button class="p" data-a="fix-open">Fixar o IP</button></div>' : '';
    var text = f.state === 'ok' ? 'Celular, TV, palco, live e o outro computador usam sempre este endereço.' : f.state === 'other' ? 'Você está em <b>outra rede</b> agora. O IP fixo volta a valer quando este computador estiver na rede onde foi criado.' : 'Ele não está ativo agora: a rede está desligada, ou mudou entre Wi-Fi e cabo. Foi criado em <b>' + esc(f.alias) + '</b>.';
    return '<div class="fixip ' + (f.state === 'ok' && !bad ? 'ok' : 'warn') + '"><div><b>📌 IP fixo: ' + esc(f.ip) + '</b><p class="mu">' + text + (bad ? '<br>O final do endereço mudou de ' + f.port + ' para ' + host.port + ', porque outro programa ocupou o ' + f.port + '. Feche o outro programa e reinicie o DS-Projetor.' : '') + '</p></div>' + (f.state === 'off' ? '<button class="p" data-a="fix-go" data-ip="' + esc(f.ip) + '">Ativar de novo</button>' : '') + '<button class="g" data-a="fix-undo">Desfazer</button></div>';
  }
  function fixDlg() {
    openDlg('<h3><span>📌 IP fixo do programa</span><button class="g" data-a="dlg" data-d="phone">✕</button></h3><div class="body" id="fx"><p class="mu">Olhando a rede…</p></div>', true);
    DS.cmd('net.info').then(function (r) {
      if (!$('fx')) return; if (!r.ok) { $('fx').innerHTML = '<p class="err">' + esc(r.error || 'Não consegui ler a rede.') + '</p>'; return; }
      $('fx').innerHTML = '<p style="line-height:1.55">O computador ganha um <b>segundo endereço</b>, só para o DS-Projetor. O endereço automático continua, e a internet segue como está.</p><p class="mu">Rede: <b>' + esc(r.net.alias) + '</b> · IP automático de agora: <b>' + esc(r.net.ip) + '</b></p><label class="f"><span>IP fixo</span><input id="fx-ip" value="' + esc(r.suggest) + '" placeholder="' + esc(r.net.ip.split('.').slice(0, 3).join('.')) + '.250" style="flex:1"></label><p class="mu" style="line-height:1.55">' + (r.suggest ? 'Já conferi: ninguém na rede está usando este número agora.' : 'Não achei um número livre sozinho. Escreva um que ninguém use.') + ' Para garantir, peça a quem cuida do roteador para reservar este IP.</p><p class="mu" style="line-height:1.55">O Windows vai pedir permissão para mudar a rede: clique em <b>Sim</b>. Nessa hora as telas piscam ou escurecem, então <b>não faça durante o culto</b>. Dá para desfazer depois.</p><div class="tools"><button class="p" data-a="fix-go">Fixar este IP</button><button data-a="dlg" data-d="phone">Cancelar</button></div>';
    });
  }
  /** Só um QR code aparece por vez, para a câmera não ler o da tela errada. Vazio esconde todos. */
  function qrOnly(kind) {
    Array.prototype.forEach.call($('modal').querySelectorAll('canvas[data-k]'), function (c) { c.hidden = c.dataset.k !== kind; });
    Array.prototype.forEach.call($('modal').querySelectorAll('.qrb'), function (b) { var on = b.dataset.k === kind; b.classList.toggle('on', on); b.textContent = on ? 'Ocultar QR code' : 'Mostrar QR code'; });
    try { localStorage.setItem('ds-qr', kind); } catch (e) { /* sem armazenamento */ }
  }
  function mb(n) { return n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' GB' : n >= 1e6 ? Math.round(n / 1e6) + ' MB' : Math.max(1, Math.round((n || 0) / 1e3)) + ' KB'; }
  function lostList(names, count, text) { return count ? '<p class="err"><b>' + count + '</b> arquivo(s) ' + text + ':</p><p class="mu">' + (names || []).map(esc).join(' · ') + (count > (names || []).length ? '…' : '') + '</p>' : ''; }
  function bkBox(key, label, note, on) { return '<label class="f"><input type="checkbox" data-bk="' + key + '"' + (on ? ' checked' : ' disabled') + '> ' + label + '<span class="mu" style="margin-left:auto;min-width:0">' + note + '</span></label>'; }
  function backupWant() { var w = {}; Array.prototype.forEach.call($('modal').querySelectorAll('[data-bk]'), function (x) { w[x.dataset.bk] = x.checked && !x.disabled; }); return w; }
  function backupDlg() {
    DS.cmd('backup.info').then(function (r) {
      if (!r.ok) return;
      openDlg('<h3><span>Backup completo</span><button class="g" data-a="close">✕</button></h3><div class="body"><h5 style="margin-top:0">Fazer backup</h5><p class="mu" style="line-height:1.55">Sempre entram: <b>' + r.songs + '</b> músicas, <b>' + r.hymns + '</b> hinos da Harpa, <b>' + r.bibles + '</b> Bíblias importadas, <b>' + r.cultos + '</b> cultos, os temas, as fontes, os avisos e os links do YouTube e dos streamings.</p>' +
        bkBox('image', '🖼 Imagens', r.image.count + ' · ' + mb(r.image.size), r.image.count) + bkBox('video', '🎬 Vídeos e áudios', r.video.count + ' · ' + mb(r.video.size), r.video.count) + bkBox('pdf', '📄 PDFs', r.pdf.count + ' · ' + mb(r.pdf.size), r.pdf.count) + bkBox('ppt', 'P PowerPoints que estão nos cultos', r.ppt.count + ' · ' + mb(r.ppt.size), r.ppt.count) +
        lostList(r.missing, r.missingCount, 'da lista não estão mais no computador e vão ficar de fora') +
        '<div class="tools"><button class="p" data-a="backup-save">💾 Salvar backup…</button></div><h5>Restaurar</h5><p class="mu" style="line-height:1.55">Escolha o arquivo de backup. Antes de mudar qualquer coisa, eu mostro o que tem dentro.</p><div class="tools"><button data-a="backup-look">📂 Restaurar backup…</button></div></div><div class="foot"><button data-a="close">Fechar</button></div>', true);
    });
  }
  function restoreDlg(r) {
    var d = new Date(r.date), when = isNaN(d) ? '' : ' de ' + d.toLocaleDateString('pt-BR') + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    openDlg('<h3><span>Restaurar backup' + when + '</span><button class="g" data-a="close">✕</button></h3><div class="body"><p class="mu">' + esc(r.name) + '</p>' + bkBox('songs', '♪ Músicas', r.songs, r.songs) + bkBox('hymns', 'Harpa Cristã', r.hymns + ' hinos', r.hymns) + bkBox('bibles', '✝ Bíblias importadas', r.bibles, r.bibles) + bkBox('cultos', 'Cultos e suas listas', r.cultos, r.cultos) + bkBox('themes', '🎨 Temas, fontes e avisos', r.presets + ' temas salvos', r.themes) +
      bkBox('image', '🖼 Imagens e links', r.image.count + ' · ' + mb(r.image.size), r.image.count || r.links) + bkBox('video', '🎬 Vídeos e áudios', r.video.count + ' · ' + mb(r.video.size), r.video.count) + bkBox('pdf', '📄 PDFs', r.pdf.count, r.pdf.count) + bkBox('ppt', 'P PowerPoints', r.ppt.count, r.ppt.count) +
      '<label class="f"><span>Se já existir aqui</span><select id="bk-over"><option value="0">Manter o que está neste computador</option><option value="1">Trocar pelo que está no backup</option></select></label><p class="mu" style="line-height:1.5">Nos dois casos, o que só existe neste computador continua aqui. Nada é apagado.</p></div><div class="foot"><button data-a="backup-dlg">Voltar</button><button class="p" data-a="backup-restore">Restaurar</button></div>', true);
  }
  function backupRun(text, promise) {
    openDlg('<h3><span>Backup</span></h3><div class="body"><p id="bk-text">' + text + '</p><div class="bkbar"><i id="bk-bar"></i></div><p class="mu">Pode continuar projetando enquanto isso, mas não feche o programa.</p></div><div class="foot"><button data-a="close">Esconder esta janela</button><button class="w" data-a="backup-cancel">Cancelar</button></div>', true);
    return promise;
  }
  function backupDone(title, html) { openDlg('<h3><span>✔ ' + title + '</span><button class="g" data-a="close">✕</button></h3><div class="body">' + html + '</div><div class="foot"><button class="p" data-a="close">Fechar</button></div>', true); saved(title); }
  function configDlg() {
    Promise.all([loadHost(), loadDb()]).then(function () {
      var s = db.settings, ds = host.displays, list = function (cur) { return opt('', 'Automática (a tela que não é a principal)', cur == null ? '' : cur) + ds.map(function (d) { return opt(d.id, d.label, cur); }).join(''); };
      openDlg('<h3><span>Configurações</span><button class="g" data-a="close">✕</button></h3><div class="body"><h5>Backup completo</h5><p class="mu" style="line-height:1.55">Guarda num arquivo só as letras, a Harpa, as Bíblias, os temas, os cultos, as imagens e os vídeos, para trazer de volta depois ou levar para outro computador.</p><div class="tools"><button class="p" data-a="backup-dlg">💾 Fazer ou restaurar backup…</button></div><h5>Pasta da igreja</h5><p class="mu" style="line-height:1.55">Uma pasta só para tudo: as imagens e vídeos que estiverem nela aparecem na aba Mídia sem copiar nada, e as letras, a Harpa, os temas e os cultos ficam salvos dentro dela (subpasta “DS-Projetor dados”). Bom para manter num pendrive, no OneDrive ou numa pasta de rede.</p><p class="u" style="font:600 13px ui-monospace,Consolas,monospace;word-break:break-all;margin:6px 0">' + esc(host.folder || 'Nenhuma pasta escolhida (dados em ' + host.dataDir + ')') + '</p><div style="display:flex;gap:8px"><button class="p" data-a="folder-pick">Escolher pasta…</button>' + (host.folder ? '<button data-a="folder-off">Parar de usar</button>' : '') + '</div><h5>Telas</h5>' + (ds.length ? '' : '<p class="mu">As telas aparecem aqui quando o programa roda no Windows.</p>') +
        '<div class="tools"><button class="p" data-a="screens">🖥 Monitores e ajuste da projeção</button></div><p class="mu">Escolha o que vai para cada monitor (projeção, palco ou nada) e ajuste tamanho, posição e cantos da imagem. Com uma tela só, a projeção abre numa janela para você testar. O palco também pode ir para um celular ou TV pela rede (veja “Celular e telas”).</p>' +
        '<h5>Opções</h5><label class="f"><input type="checkbox" id="c-auto"' + (s.autoStart !== false ? ' checked' : '') + '> Ao abrir o programa, já começar projetando</label><label class="f"><input type="checkbox" id="c-chorus"' + (s.hymnChorus ? ' checked' : '') + '> Na Harpa, repetir o coro depois de cada estrofe</label><label class="f"><input type="checkbox" id="c-intro"' + (s.introBlank !== false ? ' checked' : '') + '> Música, Harpa e Bíblia começam só com o fundo, sem letra</label><label class="f"><input type="checkbox" id="c-next"' + (s.stageNext ? ' checked' : '') + '> No palco, mostrar a prévia da próxima letra</label><label class="f"><span>Prévia no palco</span><select id="c-nextlines">' + opt(1, 'Só o início (1 linha)', s.stageNextLines) + opt(2, 'As 2 primeiras linhas', s.stageNextLines) + opt(0, 'A estrofe inteira', s.stageNextLines) + '</select></label><h5>Transições</h5><label class="f"><span>Troca de tela</span><select id="c-tstyle">' + [['cut', 'Corte seco'], ['cross', 'Cross fade (uma dissolve na outra)'], ['fade', 'Fade (apaga e depois acende)'], ['slide', 'Deslizar'], ['zoom', 'Zoom']].map(function (x) { return opt(x[0], x[1], s.trans.style); }).join('') + '</select><input id="c-ttime" type="number" min="0" max="5" step="0.1" value="' + s.trans.time + '" style="flex:0 0 70px" title="Tempo em segundos"><span class="mu">s</span></label><label class="f"><span>Troca de letra</span><select id="c-xstyle">' + [['cut', 'Corte seco'], ['cross', 'Cross fade'], ['fade', 'Fade (sai e depois entra)']].map(function (x) { return opt(x[0], x[1], s.trans.text); }).join('') + '</select><input id="c-xtime" type="number" min="0" max="5" step="0.1" value="' + s.trans.textTime + '" style="flex:0 0 70px" title="Tempo em segundos"><span class="mu">s</span></label><p class="mu">Estes são os valores gerais; cada tema pode ter os seus (em Temas → Transições deste tema). Troca de tela vale para fundos, imagens, vídeos e a tela do culto. A animação de entrada da letra continua vindo do tema.</p><label class="f"><span>Tirar/voltar letra</span><span style="flex:1" class="mu">Fade</span><input id="c-fade" type="number" min="0" max="5" step="0.1" value="' + s.fade + '" style="flex:0 0 70px"><span class="mu">s · tecla C</span></label><label class="f"><span>Senha do controle</span><input id="c-pin" inputmode="numeric" maxlength="8" value="' + esc(host.pin) + '" style="max-width:140px"></label>' +
        '<h5>Streaming (Netflix, Globoplay…)</h5><label class="f"><span>Abrir no navegador</span><select id="c-browser">' + [['auto', 'O padrão do Windows'], ['chrome', 'Google Chrome'], ['edge', 'Microsoft Edge'], ['brave', 'Brave'], ['firefox', 'Firefox']].map(function (x) { return opt(x[0], x[1], s.streamBrowser); }).join('') + '</select></label><p class="mu">Escolha aquele em que você já entrou na sua conta.</p>' +
        '<h5>Atualização</h5><p class="mu">Versão em uso: <b>' + (host.update ? host.update.build : 0) + '</b>' + (host.update && host.update.ready > host.update.build ? ' · versão ' + host.update.ready + ' baixada, vale ao reiniciar' : '') + '</p><label class="f"><input type="checkbox" id="c-update"' + (s.autoUpdate !== false ? ' checked' : '') + '> Procurar e baixar atualizações sozinho pela internet</label><div style="display:flex;gap:8px"><button data-a="update-check">Procurar atualização agora</button><button data-a="news">✨ Ver novidades</button></div><h5>Cópia automática das letras</h5><p class="mu" style="line-height:1.5">O programa faz sozinho uma cópia por dia (músicas, Harpa, temas, cultos e avisos) e guarda as 7 últimas em:<br><span class="u" style="font:600 12.5px ui-monospace,Consolas,monospace;word-break:break-all">' + esc(host.backupDir || '') + '</span></p><div class="tools" style="display:flex;gap:8px;flex-wrap:wrap"><button data-a="backup-now">Fazer cópia agora</button></div></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="config-save">Salvar</button></div>', true);
    });
  }
  /** Culto: nome, dias da semana em que se repete e a tela padrão que já fica projetada. */
  var CULTO_ICONS = ['⛪', '✝️', '📖', '🍷', '🙏', '🎵', '🔥', '🕊️', '👨‍👩‍👧', '🧒', '🧑‍🤝‍🧑', '👩', '👨', '🎓', '💒', '⭐', '☀️', '🌙', '🎄', '🎉'], CULTO_COLORS = ['#c0392b', '#d35400', '#b7950b', '#1e8449', '#117a65', '#1f618d', '#6c3483', '#a93276', '#5d6d7e'];
  function cultoWhen(x) { var D = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], W = { 1: '1º', 2: '2º', 3: '3º', 4: '4º', 5: 'último' }; var days = (x.days || []).map(function (d) { return D[d]; }).join(', '), weeks = (x.weeks || []).map(function (w) { return W[w]; }).join(' e '); return [weeks && days ? weeks + ' ' + days : days, x.time].filter(Boolean).join(' · '); }
  /** Vídeo de fundo: repetir em loop e como o fim emenda no começo. `at` é o prefixo dos campos (tela do culto ou tema). */
  function loopFields(bg, at) {
    var on = bg.loop !== false, style = bg.loopStyle || 'cut';
    return '<label class="f"><input type="checkbox" data-' + at + '="loop"' + (on ? ' checked' : '') + '> Repetir o vídeo sem parar (loop)</label>' + (!on ? '' :
      '<label class="f"><span>Emenda do loop</span><select data-' + at + '="loopStyle">' + [['cut', 'Corte seco'], ['cross', 'Cross fade (o fim dissolve no começo)'], ['fade', 'Fade (apaga e acende)']].map(function (x) { return opt(x[0], x[1], style); }).join('') + '</select>' + (style === 'cut' ? '' : '<input type="number" data-' + at + '="loopTime" min="0.2" max="5" step="0.1" value="' + (bg.loopTime || 1) + '" style="flex:0 0 74px;min-width:0"> <span class="mu" style="flex:none">s</span>') + '</label><div class="tools"><button data-a="loop-see" title="Pula para o fim do vídeo na prévia">▶ Ver a emenda na prévia</button></div>');
  }
  function cultoDlg(culto) {
    var DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'], d0 = new Date(), longo = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
    var c = culto ? JSON.parse(JSON.stringify(culto)) : { id: '', name: 'Culto de ' + longo[d0.getDay()], days: [d0.getDay()], weeks: [], icon: '', color: '', time: '', wall: null }, d;
    c.weeks = c.weeks || [];
    var wall = c.wall || { text: '', bg: { type: 'none', id: 'aurora', color: '#101116', media: '', dim: 0, loop: true } }, bg = wall.bg;
    var medias = function (k) { return db.media.filter(function (m) { return m.kind === k; }); };
    function body() {
      return '<div class="two"><div><label class="f"><span>Nome</span><input id="cu-name" value="' + esc(c.name) + '"></label><h5>Dias da semana</h5><div class="seg">' + DIAS.map(function (n, i) { return '<button data-a="cu-day" data-k="' + i + '" class="' + (c.days.indexOf(i) >= 0 ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div><h5>Em quais semanas do mês</h5><div class="seg"><button data-a="cu-week" data-k="0" class="' + (c.weeks.length ? '' : 'on') + '">Todas</button>' + ['1ª', '2ª', '3ª', '4ª', 'Última'].map(function (n, i) { return '<button data-a="cu-week" data-k="' + (i + 1) + '" class="' + (c.weeks.indexOf(i + 1) >= 0 ? 'on' : '') + '">' + n + '</button>'; }).join('') + '</div><p class="mu">Ex.: Santa Ceia no 1º domingo → marque Dom e 1ª. Culto alternado (semana sim, semana não) → marque 1ª e 3ª, ou 2ª e 4ª. Se cair junto com um culto de “toda semana” no mesmo horário, vale o da semana específica.</p><h5>Ícone e cor (para achar rápido na lista)</h5><div class="seg" style="flex-wrap:wrap">' + CULTO_ICONS.map(function (ic) { return '<button data-a="cu-icon" data-k="' + ic + '" class="' + (c.icon === ic ? 'on' : '') + '" style="flex:0 0 42px;font-size:18px;padding:6px 0">' + ic + '</button>'; }).join('') + '</div><div class="seg" style="margin-top:6px">' + CULTO_COLORS.map(function (col) { return '<button data-a="cu-color" data-k="' + col + '" style="flex:0 0 34px;height:26px;background:' + col + ';outline:' + (c.color === col ? '3px solid var(--ring)' : 'none') + '"></button>'; }).join('') + '</div><label class="f"><span>Horário de início</span><input type="time" id="cu-time" value="' + esc(c.time || '') + '" style="max-width:130px"></label><p class="mu">Nesses dias, a partir de 1 hora antes do horário, o programa passa sozinho para este culto, com a tela padrão dele. Dá para ter dois cultos no mesmo dia em horários diferentes. Sem dia marcado, você escolhe na lista.</p>' + (c.id ? '' : '<label class="f"><input type="checkbox" id="cu-copy"> Começar com os mesmos itens do culto atual</label>') +
        '<h5>Tela padrão (fica projetada quando não há letra no ar)</h5><div class="seg">' + [['none', 'Nenhuma'], ['anim', 'Animado'], ['color', 'Cor'], ['image', 'Imagem'], ['video', 'Vídeo']].map(function (k) { return '<button data-a="cu-bg" data-k="' + k[0] + '" class="' + (bg.type === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>' +
        (bg.type === 'anim' ? '<div class="sw">' + Stage.BACKGROUNDS.map(function (b) { return '<button data-a="cu-id" data-k="' + b[0] + '" class="' + (bg.id === b[0] ? 'on' : '') + '" style="background:' + Stage.swatch({ type: 'anim', id: b[0] }) + '">' + b[1] + '</button>'; }).join('') + '</div>' : '') +
        (bg.type === 'color' ? '<label class="f"><span>Cor</span><input type="color" data-cu="color" value="' + esc(bg.color) + '"></label>' : '') +
        (bg.type === 'image' || bg.type === 'video' ? ((medias(bg.type).length ? '<label class="f"><span>Arquivo</span><select data-cu="media">' + opt('', 'Escolha…', bg.media) + medias(bg.type).map(function (m) { return opt(m.id, (m.dir ? m.dir + ' / ' : '') + m.name, bg.media); }).join('') + '</select></label>' : '<p class="mu">Ainda não há ' + (bg.type === 'image' ? 'imagens' : 'vídeos') + ' na Mídia.</p>') + '<div class="tools"><button data-a="cu-pick">＋ Adicionar ' + (bg.type === 'image' ? 'imagem' : 'vídeo') + ' do computador…</button></div>') : '') +
        (bg.type === 'video' ? loopFields(bg, 'cu') : '') +
        (bg.type !== 'none' ? '<label class="f"><span>Transição ao entrar</span><select id="cu-trans">' + [['', 'A das Configurações'], ['cut', 'Corte seco'], ['cross', 'Cross fade (uma dissolve na outra)'], ['fade', 'Fade (apaga e depois acende)'], ['slide', 'Deslizar'], ['zoom', 'Zoom']].map(function (x) { return opt(x[0], x[1], wall.transStyle || ''); }).join('') + '</select>' + (wall.transStyle && wall.transStyle !== 'cut' ? '<input id="cu-ttime" type="number" min="0.1" max="5" step="0.1" value="' + (wall.transTime == null ? 1 : wall.transTime) + '" style="flex:0 0 74px;min-width:0"> <span class="mu" style="flex:none">s</span>' : '') + '</label>' : '') +
        (bg.type !== 'none' ? '<label class="f"><span>Escurecer</span><input type="range" data-cu="dim" min="0" max="0.8" step="0.05" value="' + bg.dim + '"></label><label class="f"><span>Texto na tela</span><input id="cu-text" placeholder="Opcional. Ex.: Culto de Ensino" value="' + esc(wall.text) + '"></label>' : '') +
        '</div><div><div class="pvstick"><div id="cu-prev" class="pvbox"></div></div><p class="mu" style="margin-top:8px">O texto usa a fonte e as cores do tema “Texto livre”.</p></div></div>';
    }
    function keep() { if ($('cu-time')) c.time = $('cu-time').value; if ($('cu-name')) c.name = $('cu-name').value; if ($('cu-text')) wall.text = $('cu-text').value; if ($('cu-trans')) wall.transStyle = $('cu-trans').value; if ($('cu-ttime')) wall.transTime = Number($('cu-ttime').value) || 1; }
    function preview() { d.stage.update(bg.type === 'none' ? { mode: 'show' } : { mode: 'show', slide: { text: wall.text || ' ', label: '' }, theme: Object.assign({}, db.themes.text, { bg: bg, anim: 'none' }), key: 'tela' }); }
    function draw() { var at = $('cu-body').scrollTop; $('cu-body').innerHTML = body(); $('cu-body').scrollTop = at; if (d.stage) d.stage.destroy(); d.stage = Stage($('cu-prev'), { still: true }); preview(); }
    d = openDlg('<h3><span>' + (c.id ? 'Configurar culto' : 'Novo culto') + '</span><button class="g" data-a="close">✕</button></h3><div class="body" id="cu-body"></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="cu-save">Salvar</button></div>');
    d.close = function () { if (d.stage) d.stage.destroy(); };
    d.theme = function (action, el) {
      keep();
      if (action === 'cu-day') { var k = +el.dataset.k, at = c.days.indexOf(k); if (at >= 0) c.days.splice(at, 1); else c.days.push(k); draw(); }
      else if (action === 'cu-week') { var w = +el.dataset.k, wi = c.weeks.indexOf(w); if (!w) c.weeks = []; else if (wi >= 0) c.weeks.splice(wi, 1); else c.weeks.push(w); draw(); }
      else if (action === 'cu-icon') { c.icon = c.icon === el.dataset.k ? '' : el.dataset.k; draw(); }
      else if (action === 'cu-color') { c.color = c.color === el.dataset.k ? '' : el.dataset.k; draw(); }
      else if (action === 'cu-bg') { bg.type = el.dataset.k; if (bg.type === 'image' || bg.type === 'video') { var m = medias(bg.type); bg.media = m.some(function (x) { return x.id === bg.media; }) ? bg.media : (m[0] ? m[0].id : ''); } draw(); }
      else if (action === 'cu-pick') { DS.cmd('media.pick', { kind: bg.type }).then(function (r) { if (r.ok && r.ids && r.ids.length) loadDb().then(function () { bg.media = r.ids[0]; draw(); }); else if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); }); }
      else if (action === 'cu-id') { bg.id = el.dataset.k; draw(); }
      else if (action === 'cu-save') DS.cmd('culto.save', { id: c.id, name: c.name, days: c.days, weeks: c.weeks, icon: c.icon, color: c.color, time: c.time, wall: wall, copy: $('cu-copy') ? $('cu-copy').checked : false }).then(function (r) { if (r.ok) { closeDlg(); saved('Culto “' + c.name + '” salvo'); } });
    };
    d.input = function (el) {
      if (el.dataset.cu) bg[el.dataset.cu] = el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.type === 'number' ? Math.min(5, Math.max(0.2, Number(el.value) || 1)) : el.value;
      keep(); if (el.dataset.cu === 'loop' || el.dataset.cu === 'loopStyle' || el.id === 'cu-trans') draw(); else preview();
    };
    draw();
  }

  /** Edita os temas padrão (Músicas, Harpa, Bíblia, Texto) e os temas salvos, que valem por item ou por slide. */
  /** Efeitos de entrada em grupos: Suaves, Máscara, Luz, Letras, Impacto, Desenho. */
  function styleOpts(list, now) { return list.map(function (a) { return opt(a[0], a[1], now || ''); }).join(''); }
  function animOpts(now) { var h = '', g = ''; Stage.ANIMS.forEach(function (a) { if (a[2] !== g) { h += (g ? '</optgroup>' : '') + '<optgroup label="' + a[2] + '">'; g = a[2]; } h += opt(a[0], a[1], now); }); return h + '</optgroup>'; }
  function themeDlg(start) {
    var KINDS = [['song', 'Músicas'], ['hymn', 'Harpa'], ['bible', 'Bíblia'], ['text', 'Texto livre']];
    var target = start && start.preset ? start : { kind: sel && db.themes[sel.type] ? sel.type : 'song' }, t, d;
    var copy = function (x) { return JSON.parse(JSON.stringify(x)); };
    var presetOf = function () { return db.presets.find(function (p) { return p.id === target.preset; }); };
    function load() { var p = presetOf(); if (target.preset && !p) target = { kind: 'song' }; t = copy(p ? p.theme : db.themes[target.kind]); }
    var SECOND = { song: { text: 'Eu cantarei do teu amor\nEnquanto eu viver' }, hymn: { text: 'Quarta linha do hino\nQuinta linha do hino' }, text: { text: 'Mais um aviso\npara a igreja' } };
    var hlSeen = false; // ao mexer no destaque, o exemplo mostra uma palavra destacada mesmo sem a lista automática
    var samples = { song: { text: 'Senhor, tu és a minha força\nMinha esperança está em ti', label: '1' }, hymn: { text: 'Primeira linha do hino\nSegunda linha do hino\nTerceira linha', label: '1' }, bible: { text: 'Porque Deus amou o mundo de tal maneira, que deu o seu Filho unigênito; para que todo aquele que nele crê não pereça, mas tenha a vida eterna.', label: '16', footer: 'João 3:16  ·  BLIVRE' }, text: { text: 'Sejam bem-vindos!', label: '1' } };
    var mrg = function (label, key) { return '<label class="f"><span>' + label + '</span><input type="range" data-t="' + key + '" min="0" max="40" step="1" value="' + t[key] + '"><input type="number" data-t="' + key + '" min="0" max="40" value="' + t[key] + '" style="flex:0 0 64px;min-width:0"><span class="mu" style="flex:none;min-width:0">%</span></label>'; };
    var num = function (label, key, min, max, step) { return '<label class="f"><span>' + label + '</span><input type="number" data-t="' + key + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '" value="' + t[key] + '"></label>'; };
    var rng = function (label, key, min, max) { return '<label class="f"><span>' + label + '</span><input type="range" data-t="' + key + '" min="' + min + '" max="' + max + '" step="1" value="' + t[key] + '"></label>'; };
    var chk = function (label, key) { return '<label class="f"><input type="checkbox" data-t="' + key + '"' + (t[key] ? ' checked' : '') + '> ' + label + '</label>'; };
    var medias = function (k) { return db.media.filter(function (m) { return m.kind === k; }); };
    function body() {
      if (typeof t.marginY !== 'number') t.marginY = t.margin;
      var bg = t.bg, kind = target.kind, p = presetOf(), bible = kind === 'bible';
      return '<h5 style="margin-top:0">Temas padrão</h5><div class="seg">' + KINDS.map(function (k) { return '<button data-a="theme-kind" data-k="' + k[0] + '" class="' + (k[0] === kind ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>' +
        '<h5>Meus temas (para usar numa música inteira ou só num slide)</h5><div class="seg" style="flex-wrap:wrap">' + (db.presets.map(function (x) { return '<button data-a="theme-preset" data-k="' + x.id + '" class="' + (p && p.id === x.id ? 'on' : '') + '" style="flex:0 1 auto">' + esc(x.name) + '</button>'; }).join('') || '<span class="mu" style="padding:6px 0">Nenhum ainda. Monte um visual abaixo e clique em “Salvar como tema novo”.</span>') + '</div>' +
        (p ? '<label class="f"><span>Nome do tema</span><input id="t-name" value="' + esc(p.name) + '"><button class="w" data-a="theme-del">Excluir</button></label><label class="f"><span>Usar como padrão</span><span style="flex:1;display:flex;gap:4px">' + KINDS.map(function (k) { return '<button data-a="theme-default" data-k="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</span></label>' : '') +
        '<h5 style="display:flex;align-items:center;gap:8px;margin-top:10px">Estilos prontos<span style="flex:1"></span><button data-a="an-bg" class="' + (lookBg ? 'on' : '') + '" style="text-transform:none;letter-spacing:0">' + (lookBg ? '✓ ' : '') + 'Trocar o fundo também</button></h5><div id="t-looks"></div>' +
        '<div class="two" style="margin-top:10px"><div>' +
        '<h5 style="margin-top:0">Fundo</h5><div class="seg">' + [['anim', 'Animado'], ['color', 'Cor'], ['image', 'Imagem'], ['video', 'Vídeo'], ['none', 'Nenhum']].map(function (k) { return '<button data-a="bg-type" data-k="' + k[0] + '" class="' + (bg.type === k[0] ? 'on' : '') + '">' + k[1] + '</button>'; }).join('') + '</div>' +
        (bg.type === 'anim' ? '<div class="sw">' + Stage.BACKGROUNDS.map(function (b) { return '<button data-a="bg-id" data-k="' + b[0] + '" class="' + (bg.id === b[0] ? 'on' : '') + '" style="background:' + Stage.swatch({ type: 'anim', id: b[0] }) + '">' + b[1] + '</button>'; }).join('') + '</div>' : '') +
        (bg.type === 'anim' ? pace('Tempo do fundo', 'data-bg="speed"', bg.speed) : '') +
        (bg.type === 'color' ? '<label class="f"><span>Cor do fundo</span><input type="color" data-bg="color" value="' + esc(bg.color) + '"></label>' : '') +
        (bg.type === 'image' || bg.type === 'video' ? ((medias(bg.type).length ? '<label class="f"><span>Arquivo</span><select data-bg="media">' + opt('', 'Escolha…', bg.media) + medias(bg.type).map(function (m) { return opt(m.id, m.name, bg.media); }).join('') + '</select></label>' : '<p class="mu">Ainda não há ' + (bg.type === 'image' ? 'imagens' : 'vídeos') + ' na Mídia.</p>') + '<div class="tools" style="display:flex;gap:6px"><button data-a="bg-pick">＋ Adicionar ' + (bg.type === 'image' ? 'imagem' : 'vídeo') + ' do computador…</button><button data-a="bg-web" title="Vídeos e imagens grátis e o Canva">🌐 Baixar da internet</button></div>') : '') +
        (bg.type === 'video' ? loopFields(bg, 'bg') : '') +
        (bg.type === 'none' ? '<p class="mu">Sem fundo: na janela do projetor aparece o que estiver atrás (o PowerPoint, por exemplo).</p>' : '<label class="f"><span>Escurecer</span><input type="range" data-bg="dim" min="0" max="0.8" step="0.05" value="' + bg.dim + '"></label>') +
        '<h5>Letra</h5><label class="f"><span>Fonte</span><select data-t="font">' + Stage.FONTS.map(function (f) { return opt(f, f, t.font); }).join('') + (db.fonts || []).map(function (f) { return opt(f.family, f.family + (f.source === 'google' ? ' · Google' : ' · importada'), t.font); }).join('') + '</select><button data-a="fonts" title="Baixar do Google Fonts ou importar um arquivo de fonte">＋ Fontes</button></label>' + num('Tamanho máximo', 'size', 30, 260) + '<label class="f"><span>Cores</span><input type="color" data-t="color" value="' + esc(t.color) + '" title="Letra"><input type="color" data-t="chorusColor" value="' + esc(t.chorusColor) + '" title="Destaque: referência, rodapé e, se marcado abaixo, o coro"><span class="mu" style="flex:1">letra · destaque (referência)</span></label>' +
        '<label class="f"><input type="checkbox" data-t="chorusOn"' + (t.chorusOn ? ' checked' : '') + '> Projetar o coro na cor de destaque (desmarcado: o coro sai na mesma cor da letra)</label>' +
        '<h5>Estilo da letra</h5><label class="f"><span>Montagem</span><select data-t="mount">' + styleOpts(Stage.MOUNTS, t.mount) + '</select></label><label class="f"><span>Acabamento</span><select data-t="mat">' + styleOpts(Stage.MATS, t.mat) + '</select></label>' +
        (t.mount ? '<label class="f"><span>Fonte da palavra forte</span><select data-t="font2">' + Stage.FONTS.concat((db.fonts || []).map(function (f) { return f.family; })).map(function (f) { return opt(f, f, t.font2 || 'Anton'); }).join('') + '</select><input type="color" data-t="hlColor" value="' + esc(t.hlColor || '#ffd24a') + '" title="Cor da palavra forte"></label><label class="f"><span>Palavra forte em</span><select data-t="keyCase">' + styleOpts([['', 'MAIÚSCULAS'], ['lower', 'minúsculas'], ['asis', 'Como está na letra']], t.keyCase) + '</select></label><label class="f"><span>Texto de apoio</span><select data-t="soft">' + styleOpts([['', 'Normal'], ['caps', 'Fino e espaçado']], t.soft) + '</select></label>' + (t.mat && /^(hero|side|over|under|circle|repeat)$/.test(t.mount) ? '<label class="f"><input type="checkbox" data-t="matKey"' + (t.matKey ? ' checked' : '') + '> Acabamento só na palavra forte</label>' : '') + '<p class="mu">O programa escolhe a palavra forte sozinho. Para escolher você, marque a palavra como destaque no slide.</p>' : '') +
        '<h5>Animação da letra</h5>' +
        '<label class="f"><span>Entrada</span><select data-t="anim">' + animOpts(t.anim) + '</select> <button data-a="an-gal" class="' + (gallery ? 'on' : '') + '">🎞 Ver todas</button></label>' + (gallery ? '<div id="an-gal">' + Stage.ANIMS.filter(function (a) { return a[0] !== 'none'; }).map(function (a) { return '<button data-a="an-pick" data-k="' + a[0] + '" class="' + (t.anim === a[0] ? 'on' : '') + '"><span class="ansmp" data-an="' + a[0] + '"></span><small>' + a[1] + '</small></button>'; }).join('') + '</div>' : '') +
        (/^(hero|side|over|under|circle|repeat)$/.test(t.mount || '') ? '<label class="f"><span>Entrada da palavra forte</span><select data-t="keyAnim">' + opt('', 'Igual ao resto', t.keyAnim || '') + animOpts(t.keyAnim || '-') + '</select></label>' : '') + '<label class="f"><span>Enquanto fica</span><select data-t="stay">' + Stage.STAYS.map(function (a) { return opt(a[0], a[1], t.stay || ''); }).join('') + '</select></label><label class="f"><span>Saída</span><select data-t="animOut">' + Stage.EXITS.map(function (a) { return opt(a[0], a[1], t.animOut || ''); }).join('') + '</select></label>' + (t.anim === 'none' ? '' : pace('Tempo da animação', 'data-t="animTime"', t.animTime)) +
        '<h5>Palavras em destaque</h5><label class="f"><span>Efeito</span><select data-t="hlStyle">' + Stage.HLS.map(function (x) { return opt(x[0], x[1], t.hlStyle || 'pop'); }).join('') + '</select><input type="color" data-t="hlColor" value="' + esc(t.hlColor || '#ffd24a') + '" title="Cor do destaque"></label><label class="f"><span>Fonte da palavra</span><select data-t="hlFont">' + opt('', 'A mesma da letra', t.hlFont == null ? 'Bebas Neue' : t.hlFont) + Stage.FONTS.concat((db.fonts || []).map(function (f) { return f.family; })).map(function (f) { return opt(f, f, t.hlFont == null ? 'Bebas Neue' : t.hlFont); }).join('') + '</select></label><label class="f"><span>Tamanho da palavra</span><input type="range" data-t="hlSize" min="100" max="300" step="5" value="' + (t.hlSize || 160) + '" title="Em relação às outras letras: 100% é o mesmo tamanho"><b id="hlsz" style="min-width:48px">' + (t.hlSize || 160) + '%</b></label>' + pace('Tempo do destaque', 'data-t="hlTime"', t.hlTime) + chk('Destacar sozinho as palavras da lista', 'hlAuto') + '<textarea id="hl-words" rows="3" style="width:100%" title="Separe por vírgula. A lista é a mesma para todos os temas.">' + esc(db.settings.hlWords || '') + '</textarea><p class="mu">Para escolher palavra por palavra, use o 🎨 no quadro do slide.</p>' +
        '<h5>Transições deste tema</h5><label class="f"><span>Troca de tela</span><select data-t="transStyle">' + [['', 'Igual à configuração geral'], ['cut', 'Corte seco'], ['cross', 'Cross fade (uma dissolve na outra)'], ['fade', 'Fade (apaga e depois acende)'], ['slide', 'Deslizar'], ['zoom', 'Zoom']].map(function (x) { return opt(x[0], x[1], t.transStyle || ''); }).join('') + '</select><input type="number" data-t="transTime" min="0" max="5" step="0.1" value="' + (t.transTime == null ? 0.6 : t.transTime) + '" style="flex:0 0 70px" title="Tempo em segundos"><span class="mu">s</span></label>' +
        '<label class="f"><span>Troca de letra</span><select data-t="transText">' + [['', 'Igual à configuração geral'], ['cut', 'Corte seco'], ['cross', 'Cross fade'], ['fade', 'Fade (sai e depois entra)']].map(function (x) { return opt(x[0], x[1], t.transText || ''); }).join('') + '</select><input type="number" data-t="transTextTime" min="0" max="5" step="0.1" value="' + (t.transTextTime == null ? 0.3 : t.transTextTime) + '" style="flex:0 0 70px" title="Tempo em segundos"><span class="mu">s</span></label><p class="mu">Vale quando este tema está no ar. Em “Igual à configuração geral” usa o que está em Configurações → Transições (o tempo ao lado só conta quando você escolhe um estilo aqui).</p>' +
        '</div><div><div class="pvstick"><div class="pvwrap"><div id="t-prev" class="pvbox"></div><div id="t-guide" hidden></div></div><div class="tools" style="margin-top:6px"><button data-a="an-loop" id="an-loop" class="' + (loopOn ? 'on' : '') + '">' + (loopOn ? '⏸ Parar a repetição' : '▶ Repetir a animação') + '</button></div></div>' +
        '<h5>Posição da letra</h5><label class="f"><span>Alinhamento</span><select data-t="align">' + opt('left', 'Esquerda', t.align) + opt('center', 'Centro', t.align) + opt('right', 'Direita', t.align) + '</select><select data-t="valign">' + opt('top', 'Em cima', t.valign) + opt('center', 'No meio', t.valign) + opt('bottom', 'Embaixo', t.valign) + '</select></label>' + rng('Mover ← →', 'posX', -40, 40) + rng('Mover ↑ ↓', 'posY', -40, 40) +
        '<h5>Estilo</h5>' + chk('Negrito', 'bold') + chk('TUDO EM MAIÚSCULAS', 'upper') + chk('Sombra na letra', 'shadow') +
        '<label class="f"><span>Contorno</span><input type="number" data-t="outline" min="0" max="12" value="' + t.outline + '" style="max-width:70px"><input type="color" data-t="outlineColor" value="' + esc(t.outlineColor) + '"></label>' + mrg('Margem dos lados', 'margin') + mrg('Margem em cima e embaixo', 'marginY') + num('Entrelinha', 'lineHeight', 0.9, 2, 0.05) +
        (bible ? chk('Mostrar a referência', 'footer') + '<label class="f"><span>Referência</span><select data-t="refPos">' + opt('bottom', 'No rodapé', t.refPos) + opt('top', 'No topo', t.refPos) + '</select></label><label class="f"><span>Nome do livro</span><select data-t="refBook">' + opt('full', 'Inteiro (João 3:16)', t.refBook) + opt('abbr', 'Abreviado (Jo 3:16)', t.refBook) + '</select></label>' + chk('Mostrar a sigla da versão (· ARC)', 'refVersion') + num('Tamanho da referência (%)', 'refSize', 40, 250, 5) + '<label class="f"><span>Disposição</span><select data-t="layout">' + opt('full', 'Tela cheia', t.layout) + opt('lower', 'Faixa embaixo (bom sobre o PPT)', t.layout) + '</select></label>' : '') +
        (kind === 'hymn' ? num('Linhas por slide', 'maxLines', 0, 12) + '<p class="mu">0 = cada estrofe num slide.</p>' : '') +
        '<h5>Guardar este visual</h5><label class="f"><input id="t-new" placeholder="Nome do tema novo" style="flex:1"><button data-a="theme-new">Salvar como tema novo</button></label></div></div>';
    }
    /** Prévia viva: entra, fica um instante, sai e entra de novo, alternando duas frases. Para quando a pessoa mexe em outra coisa. */
    var laneX = 0, loopOn = true, loopTimer = null, turn = 0, gallery = false, galTimer = null;
    function again() {
      clearTimeout(loopTimer); if (!loopOn) return;
      loopTimer = setTimeout(function () { if (!$('t-prev') || !d || dlg !== d) return; if (!loopOn) return; turn++; preview(); again(); }, (1.9 * (t.anim === 'none' ? 0.3 : t.animTime || 1) + 2) * 1000);
    }
    /** Faixa de estilos prontos. É montada uma vez só e reaproveitada a cada redesenho da janela. */
    var strip = null, stripStages = [], lookBg = true;
    function lookTheme(lk) { return Object.assign({}, t, { keyAnim: '', soft: '', keyCase: '' }, lk, { upper: !!lk.upper, outline: 0, margin: 6, marginY: 6, posX: 0, posY: 0, size: 150, align: 'center', valign: 'center', layout: 'full', footer: false, bg: { type: 'anim', id: lk.bg, dim: 0 } }); }
    function looks() {
      var at = $('t-looks'); if (!at) return;
      if (!strip) {
        strip = document.createElement('div'); strip.id = 'an-looks';
        strip.innerHTML = Stage.LOOKS.map(function (lk, i) { return '<button data-a="an-look" data-k="' + i + '"><span class="lkp"></span><small>' + lk.n + '</small></button>'; }).join('');
        at.appendChild(strip);
        Array.prototype.forEach.call(strip.querySelectorAll('.lkp'), function (n, i) { var s = Stage(n, { still: true, thumb: true }); stripStages.push(s); s.update({ mode: 'show', key: 'look' + i, kind: 'song', slide: { text: 'Santo é o Senhor' }, theme: lookTheme(Stage.LOOKS[i]) }); });
      } else at.appendChild(strip);
      Array.prototype.forEach.call(strip.children, function (b, i) { var lk = Stage.LOOKS[i]; b.classList.toggle('on', ['font', 'font2', 'mount', 'mat', 'anim', 'keyAnim', 'stay', 'animOut'].every(function (k) { return (t[k] || '') === (lk[k] || ''); })); });
    }
    function setLoop(on) { loopOn = on; var b = $('an-loop'); if (b) { b.classList.toggle('on', on); b.textContent = on ? '⏸ Parar a repetição' : '▶ Repetir a animação'; } if (on) { turn++; preview(); } again(); }
    /** Galeria: as amostras à vista tocam em rodízio, três de cada vez, e a que está debaixo do mouse toca na hora. */
    function galleryRun() {
      clearInterval(galTimer); if (!gallery) return; var box = $('an-gal'), at = 0; if (!box) return;
      var nodes = Array.prototype.slice.call(box.querySelectorAll('.ansmp')), play = function (n) { Stage.sample(n, n.dataset.an, 'Graça sem fim', t.hlColor); };
      nodes.forEach(function (n) { Stage.sample(n, 'none', 'Graça sem fim'); });
      box.addEventListener('mouseover', function (e) { var b = e.target.closest('button'), from = e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('button'); if (b && b !== from) play(b.querySelector('.ansmp')); });
      var step = function () { if (!box.isConnected) { clearInterval(galTimer); return; } var top = box.scrollTop, seen = nodes.filter(function (n) { var y = n.parentNode.offsetTop; return y + 40 > top && y < top + box.clientHeight; }); for (var i = 0; i < 3 && seen.length; i++) play(seen[at++ % seen.length]); };
      step(); galTimer = setInterval(step, 1100);
    }
    function draw() { var at = $('t-body').scrollTop, gal = $('an-gal') ? $('an-gal').scrollTop : 0; if (strip) laneX = strip.scrollLeft; $('t-body').innerHTML = body(); looks(); if (strip) strip.scrollLeft = laneX; $('t-body').scrollTop = at; if ($('an-gal')) $('an-gal').scrollTop = gal; if (d.stage) d.stage.destroy(); d.stage = Stage($('t-prev'), {}); preview(); again(); galleryRun(); }
    /** Contorno da área da letra, por cima da prévia, enquanto a margem (ou a posição) está sendo ajustada. */
    function guide(on) {
      var g = $('t-guide'); if (!g) return; g.hidden = !on; if (!on) return;
      g.style.left = t.margin + (t.posX || 0) + '%'; g.style.right = t.margin - (t.posX || 0) + '%'; g.style.top = t.marginY + (t.posY || 0) + '%'; g.style.bottom = t.marginY - (t.posY || 0) + '%';
    }
    function preview(still) { samples.bible.footer = (t.refBook === 'abbr' ? 'Jo' : 'João') + ' 3:16' + (t.refVersion === false ? '' : '  ·  ' + ((db.versions.filter(function (v) { return v.k === db.settings.bible; })[0] || {}).a || 'ARC')); var smp = Object.assign({}, samples[target.kind || 'song']), auto = ($('hl-words') ? $('hl-words').value : db.settings.hlWords || '').split(/[\s,;]+/).map(Stage.bare); if (turn % 2 && !still && SECOND[target.kind || 'song']) Object.assign(smp, SECOND[target.kind || 'song']); else if (still && preview.text) smp.text = preview.text; preview.text = smp.text; smp.hl = smp.text.split(/\s+/).map(Stage.bare).filter(function (w) { return w && (t.hlAuto ? auto.indexOf(w) >= 0 : hlSeen && ['senhor', 'linha', 'deus', 'vindos'].indexOf(w) >= 0); }); d.stage.update({ mode: 'show', slide: smp, theme: t, key: still ? preview.key : (preview.key = 'amostra' + Date.now()) }); }
    function refresh() { return loadDb().then(function () { if (sel) select(sel.spec, mark); }); }
    load();
    d = openDlg('<h3><span>Temas da projeção</span><button class="g" data-a="close">✕</button></h3><div class="body" id="t-body"></div><div class="foot"><span class="mu" style="margin-right:auto">Para usar um tema salvo: abra a música e escolha em “Tema”, ou clique no 🎨 de um slide.</span><button data-a="close">Fechar</button><button class="p" data-a="theme-save">Salvar</button></div>');
    d.close = function () { if (d.stage) d.stage.destroy(); stripStages.forEach(function (x) { x.destroy(); }); clearTimeout(loopTimer); clearInterval(galTimer); };
    d.theme = function (action, el) {
      var p = presetOf();
      if (action === 'an-look') { var lk = Stage.LOOKS[+el.dataset.k]; ['font', 'font2', 'mount', 'mat', 'matKey', 'anim', 'keyAnim', 'soft', 'keyCase', 'stay', 'animOut', 'color', 'hlColor'].forEach(function (k) { t[k] = lk[k] === undefined ? '' : lk[k]; }); t.upper = !!lk.upper; t.outline = 0; if (lookBg) t.bg = Object.assign({}, t.bg, { type: 'anim', id: lk.bg }); loopOn = true; draw(); return; }
      if (action === 'an-bg') { lookBg = !lookBg; el.classList.toggle('on', lookBg); el.textContent = (lookBg ? '✓ ' : '') + 'Trocar o fundo também'; return; }
      if (action === 'an-pick') { t.anim = el.dataset.k; loopOn = true; draw(); return; }
      if (action === 'an-gal') { gallery = !gallery; draw(); return; }
      if (action === 'an-loop') { setLoop(!loopOn); return; }
      if (action === 'theme-kind') { target = { kind: el.dataset.k }; load(); draw(); }
      else if (action === 'theme-preset') { target = { preset: el.dataset.k }; load(); draw(); }
      else if (action === 'bg-type') { t.bg.type = el.dataset.k; if (t.bg.type === 'image' || t.bg.type === 'video') { var m = medias(t.bg.type); t.bg.media = m.some(function (x) { return x.id === t.bg.media; }) ? t.bg.media : (m[0] ? m[0].id : ''); } draw(); }
      else if (action === 'bg-pick') { DS.cmd('media.pick', { kind: t.bg.type }).then(function (r) { if (r.ok && r.ids && r.ids.length) loadDb().then(function () { t.bg.media = r.ids[0]; draw(); if (d.changed) d.changed(); }); else if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); }); }
      else if (action === 'bg-web') { webDlg(); }
      else if (action === 'bg-id') { t.bg.id = el.dataset.k; draw(); }
      else if (action === 'theme-save') (p ? DS.cmd('preset.save', { id: p.id, name: $('t-name').value, theme: t }) : DS.cmd('theme.set', { kind: target.kind, theme: t })).then(function (r) { if (r.ok) { closeDlg(); saved(p ? 'Tema “' + p.name + '” salvo' : 'Tema de ' + KINDS.filter(function (k) { return k[0] === target.kind; })[0][1] + ' salvo'); refresh(); } });
      else if (action === 'theme-new') { var name = $('t-new').value.trim(); if (!name) { toast('Dê um nome ao tema novo.', true); $('t-new').focus(); return; } DS.cmd('preset.save', { name: name, theme: t }).then(function (r) { if (r.ok) { saved('Tema “' + name + '” criado e salvo'); target = { preset: r.id }; refresh().then(function () { load(); draw(); }); } }); }
      else if (action === 'theme-del' && p && confirm('Excluir o tema “' + p.name + '”?')) DS.cmd('preset.delete', { id: p.id }).then(function () { target = { kind: 'song' }; refresh().then(function () { load(); draw(); }); });
      else if (action === 'theme-default') DS.cmd('theme.set', { kind: el.dataset.k, theme: t }).then(function (r) { if (r.ok) { saved('Salvo: agora é o padrão de ' + KINDS.filter(function (k) { return k[0] === el.dataset.k; })[0][1]); refresh(); } });
    };
    d.input = function (el) {
      if (el.dataset.bg) t.bg[el.dataset.bg] = el.type === 'checkbox' ? el.checked : el.dataset.bg === 'loopTime' ? Math.min(5, Math.max(0.2, Number(el.value) || 1)) : el.type === 'range' || el.dataset.num ? Number(el.value) : el.value;
      else if (el.dataset.t) { if (/^hl/.test(el.dataset.t)) hlSeen = true; t[el.dataset.t] = el.type === 'checkbox' ? el.checked : el.type === 'number' || el.type === 'range' || el.dataset.num ? Number(el.value) || 0 : el.value; }
      else return;
      if (el.dataset.t === 'hlSize' && $('hlsz')) $('hlsz').textContent = el.value + '%';
      if (/^(anim|animTime|animOut|stay|mount|mat|matKey|keyAnim|soft|keyCase)$/.test(el.dataset.t || '')) { draw(); setLoop(true); return; }
      if (loopOn && !/^(anim|hl|trans)/.test(el.dataset.t || '')) setLoop(false);
      if (el.dataset.t === 'anim' || el.dataset.bg === 'loop' || el.dataset.bg === 'loopStyle') draw();
      // Só o visual mudou: a letra muda no lugar, sem repetir a animação de entrada.
      else preview(!/^(anim|hl|trans)/.test(el.dataset.t || ''));
      if (/^(margin|marginY|posX|posY)$/.test(el.dataset.t || '')) {
        Array.prototype.forEach.call(document.querySelectorAll('#t-body [data-t="' + el.dataset.t + '"]'), function (x) { if (x !== el) x.value = el.value; }); guide(true);
      }
    };
    $('t-body').addEventListener('focusin', function (e) { guide(/^(margin|marginY|posX|posY)$/.test(e.target.dataset.t || '')); });
    draw();
  }

  /* ---------- ações ---------- */
  /** F5: coloca no ar o que está escolhido no meio da tela (ou volta a mostrar o que já está no ar). */
  function projectNow() {
    if (sel && !(S.deck && S.deck.id === sel.id)) project(sel.spec, mark >= 0 ? mark : 0);
    else if (S.deck) { if (S.intro) DS.cmd('next'); else if (S.index < 0) DS.cmd('goto', { index: 0 }); else setMode('show'); }
    else if (db.roteiro[0]) DS.cmd('roteiro.open', { id: db.roteiro[0].id });
    else toast('Escolha uma música, hino ou versículo para projetar.');
  }
  function setMode(mode) { DS.cmd(mode === 'hide' && S.ppt.active ? 'ppt.back' : 'mode', { mode: mode }); }
  function saveRaffle() { var r = db.raffle; return DS.cmd('raffle.save', { title: $('rtitle').value, source: r.source, names: $('rnames') ? $('rnames').value : r.names, from: $('rfrom') ? $('rfrom').value : r.from, to: $('rto') ? $('rto').value : r.to, norepeat: $('rnorep').checked, anim: r.anim, dur: $('rdur') ? Number($('rdur').value) : r.dur }); }
  /** Ensaio da animação só na tela do operador: não sorteia de verdade nem entra no histórico. */
  function raffleTry() {
    var r = db.raffle, names = r.source === 'numbers' ? Array.from({ length: Math.min(24, Math.abs(r.to - r.from) + 1) }, function (_, i) { return String(Math.min(r.from, r.to) + i); }) : (r.names || '').split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x, i, l) { return x && l.indexOf(x) === i; }).slice(0, 24);
    if (names.length < 2) names = ['Ana Paula', 'João Pedro', 'Maria Clara', 'Lucas', 'Débora', 'Samuel', 'Raquel', 'Tiago'];
    var kinds = Stage.RAFFLES.map(function (x) { return x[0]; }).filter(function (k) { return k !== 'any'; }), anim = r.anim === 'any' ? kinds[Math.floor(Math.random() * kinds.length)] : r.anim || 'roll';
    if (!$('rf-prev')) { var d = openDlg('<h3><span>Prévia do sorteio</span><button class="g" data-a="close">✕</button></h3><div class="body"><div id="rf-prev" class="pvbox"></div><p class="mu">É só um ensaio: ninguém foi sorteado e nada aparece na projeção.</p></div><div class="foot"><button data-a="raffle-try">⟲ De novo</button><button class="p" data-a="close">Fechar</button></div>', true); d.stage = Stage($('rf-prev'), {}); d.close = function () { d.stage.destroy(); }; }
    dlg.stage.update({ mode: 'show', raffle: { id: 'ensaio' + Date.now(), title: r.title || 'Sorteio', sample: names, cast: names, winner: names[Math.floor(Math.random() * names.length)], anim: anim, t0: DS.now(), dur: (r.dur || 5) * 1000, numbers: r.source === 'numbers' } });
  }
  /* ---------- busca da Bíblia enquanto digita ---------- */
  var lv = null, lvTimer = null, lvTurn = 0;
  /** Separa a sigla da versão no fim ("jo 3 16 nvi") do que está sendo procurado. */
  function bibleAsk() {
    var q = query.bible.trim(), version = db.settings.bible;
    db.versions.some(function (v) { return [v.a, v.n].some(function (name) { var tail = ' ' + DS.plain(name), whole = DS.plain(q); if (!name || whole.slice(-tail.length) !== tail) return false; var rest = q.slice(0, q.length - tail.length).trim(); if (!Core.ref(rest)) return false; q = rest; version = v.k; return true; }); });
    return { q: q, v: version };
  }
  function liveSearch(now) {
    clearTimeout(lvTimer); var turn = ++lvTurn;
    if (!query.bible.trim()) { lv = null; renderList(); return Promise.resolve(); }
    return new Promise(function (done) {
      lvTimer = setTimeout(function () {
        var ask = bibleAsk();
        DS.get('/api/bible/live?v=' + encodeURIComponent(ask.v) + '&q=' + encodeURIComponent(ask.q)).then(function (r) {
          if (turn !== lvTurn || tab !== 'bible' || r.error) return done();
          var rows = r.books.map(function (b) { return { book: b }; }).concat(r.refs, r.hits);
          lv = { typed: query.bible, v: ask.v, q: ask.q, rows: rows, books: r.books.length, refs: r.refs.length, total: r.total, pos: rows.length ? 0 : -1 };
          renderList(); $('list').scrollTop = 0; livePeek(); done();
        });
      }, now ? 0 : 130);
    });
  }
  /** Marca as palavras procuradas dentro do versículo. */
  function litWords(text) {
    var words = DS.plain(lv.q).split(/[^a-z0-9']+/).filter(Boolean), t = String(text).normalize('NFC'), p = DS.plain(t); if (p.length !== t.length || !words.length) return esc(t);
    return t.replace(/[A-Za-zÀ-ÿ0-9']+/g, function (w, at) { var x = p.slice(at, at + w.length), k = words.indexOf(x); if (k >= 0) return '\u0001' + w + '\u0002'; var last = words[words.length - 1]; return x.indexOf(last) === 0 ? '\u0001' + w.slice(0, last.length) + '\u0002' + w.slice(last.length) : w; }).split(/(\u0001[^\u0002]*\u0002)/).map(function (x) { return x[0] === '\u0001' ? '<mark>' + esc(x.slice(1, -1)) + '</mark>' : esc(x); }).join('');
  }
  function liveHtml() {
    var h = '', hitAt = lv.books + lv.refs, color = function (b) { return GROUPS.filter(function (g) { return b >= g[0] && b <= g[1]; })[0][4]; };
    if (!lv.rows.length) return '<p class="mu" style="padding:8px">Nada encontrado para “' + esc(lv.typed.trim()) + '”.</p>';
    if (lv.books) h += '<h6 class="lvh">Livros</h6><div class="lvb">' + lv.rows.slice(0, lv.books).map(function (x, i) { return '<button data-a="lv" data-i="' + i + '" class="' + (i === lv.pos ? 'on' : '') + '" style="--g:' + color(x.book) + '">' + esc(db.books[x.book].n) + '</button>'; }).join('') + '</div>';
    lv.rows.slice(lv.books).forEach(function (x, n) {
      var i = n + lv.books; if (i === hitAt) h += '<h6 class="lvh">' + lv.total + (lv.total === 1 ? ' versículo' : ' versículos') + (lv.total > 80 ? ' · mostrando 80, digite mais palavras' : '') + '</h6>';
      h += '<div class="lvr' + (i === lv.pos ? ' on' : '') + '" data-a="lv" data-i="' + i + '" style="--g:' + color(x.b) + '"><b>' + esc(x.ref) + '</b><span>' + (i < hitAt ? esc(x.text) : litWords(x.text)) + '</span></div>';
    });
    return h;
  }
  /** O capítulo do item destacado já abre no meio da tela (sem projetar nada). */
  function livePeek() {
    clearTimeout(livePeek.t); var x = lv && lv.rows[lv.pos]; if (!x) return;
    livePeek.t = setTimeout(function () {
      if (!lv || tab !== 'bible') return;
      if (x.book != null) { if (lv.books === 1 || Core.book(lv.q) === x.book) { bibleBook = x.book; bibleNav = 'chapters'; renderMid(); } return; }
      bibleBook = x.b; select({ type: 'bible', v: lv.v, b: x.b, c: x.c }, x.v);
    }, 180);
  }
  function liveMove(d) {
    if (!lv || !lv.rows.length) return; lv.pos = Math.max(0, Math.min(lv.rows.length - 1, lv.pos + d)); liveMark(); livePeek();
  }
  /** Só muda o destaque: refazer a lista entre um clique e outro perderia o duplo clique. */
  function liveMark() {
    Array.prototype.forEach.call(document.querySelectorAll('#list [data-a="lv"]'), function (el) { var on = +el.dataset.i === lv.pos; el.classList.toggle('on', on); if (on) el.scrollIntoView({ block: 'nearest' }); });
  }
  /** Abre (ou projeta) um item da lista. Livro: completa o nome e espera o capítulo. */
  function liveUse(i, show) {
    var x = lv.rows[i], input = $('q'); if (!x) return; clearTimeout(livePeek.t); lvTurn++;
    if (x.book != null) { query.bible = db.books[x.book].n + ' '; if (input) { input.value = query.bible; input.focus(); } bibleBook = x.book; bibleNav = 'chapters'; renderMid(); liveSearch(true); return; }
    var spec = { type: 'bible', v: lv.v, b: x.b, c: x.c }; if (x.e > x.v) { spec.from = x.v; spec.to = x.e; }
    lv.pos = i; bibleBook = x.b; liveMark();
    // Projetou: o cursor sai do campo, e as setas passam a comandar a projeção.
    if (show) { if (input) input.blur(); project(spec, Math.max(0, x.v)).then(function () { select(spec, -1); }); } else select(spec, x.v);
  }
  function bibleGo(show) {
    if (!query.bible.trim()) return;
    if (!db.versions.length) { toast('Nenhuma Bíblia instalada.', true); return; }
    if (lv && lv.typed === query.bible) { if (lv.rows.length) liveUse(Math.max(0, lv.pos), show); return; }
    // Enter antes de a lista chegar: referência completa vai direto; palavra solta só mostra a lista.
    var straight = !!Core.ref(bibleAsk().q); liveSearch(true).then(function () { if (straight && lv && lv.rows.length) liveUse(0, show); });
  }
  var actions = {
    tab: function (el) { fromBoard = false; if (el.dataset.t === 'ppt' && tab !== 'ppt' && S.ppt.active && sel && sel.type === 'pdf' && !(S.deck && S.deck.id === sel.id)) sel = null; tab = el.dataset.t; if (tab === 'bible' && !(sel && sel.type === 'bible')) bibleNav = 'books'; renderTabs(); renderPanel(); renderMid(); var q = $('q'); if (q) q.focus(); },
    pick: function (el) { fromBoard = false; select(JSON.parse(el.dataset.spec)); },
    add: function (el) { var row = el.closest('.row'); DS.cmd('roteiro.add', { spec: JSON.parse(row.dataset.spec) }).then(function (r) { if (r.ok) toast('Adicionado: ' + cultoName()); }); },
    'add-sel': function () { if (sel) DS.cmd('roteiro.add', { spec: sel.spec, index: sel.type === 'bible' ? Math.max(0, mark >= 0 ? mark : S.deck && S.deck.id === sel.id ? (S.intro ? S.intro.at : S.index) : 0) : 0 }).then(function (r) { if (r.ok) toast('Adicionado: ' + cultoName()); }); },
    slide: function (el) {
      var i = +el.dataset.i, liveHere = S.deck && S.deck.id === sel.id;
      if (sel.type === 'bible' && lastClick && lastClick.shiftKey && (liveHere ? S.index >= 0 : mark >= 0)) {
        // Shift+clique: junta do versículo de partida até o clicado num slide só.
        var span = function (slide) { var p = String(slide.label).split('-'); return [Number(p[0]), Number(p[1] || p[0])]; }, a = span(sel.slides[liveHere ? S.index : mark]), b = span(sel.slides[i]), from = Math.min(a[0], b[0]) - 1, to = Math.max(a[1], b[1]) - 1;
        if (to > from) { var spec = { type: 'bible', v: sel.spec.v, b: sel.spec.b, c: sel.spec.c, from: from, to: to }; mark = -1; project(spec, from).then(function () { select(spec); }); return; }
      }
      mark = -1; if (liveHere) DS.cmd('goto', { index: i }); else project(sel.spec, i);
    },
    cmd: function (el) { if (el.dataset.c === 'home') goHome(); else DS.cmd(el.dataset.c); },
    mode: function (el) { setMode(el.dataset.m); },
    toggle: function (el) { var k = el.dataset.k, o = {}; o[k] = { on: !db.settings[k].on, display: db.settings[k].display }; DS.cmd('settings.set', o); },
    dlg: function (el) { ({ phone: phoneDlg, theme: function () { themeDlg(); }, config: configDlg })[el.dataset.d](); },
    close: closeDlg,
    'project-now': projectNow,
    news: function () { newsDlg(true); },
    'fix-open': fixDlg,
    'wall-open': function (el) { if (el.disabled) return; el.disabled = true; el.textContent = 'Aguardando o Windows…'; DS.cmd('net.open').then(function (r) { if (r.ok) toast('Celular liberado. Tente abrir de novo nele.'); wallBox(); }); },
    'fix-go': function (el) { var ip = el.dataset.ip || $('fx-ip').value.trim(), old = el.textContent; if (el.disabled) return; el.disabled = true; el.textContent = 'Aguardando o Windows…'; DS.cmd('net.fix', { ip: ip }).then(function (r) { el.disabled = false; el.textContent = old; if (r.ok) { toast('IP fixo pronto: ' + r.ip); phoneDlg(); } }); },
    'fix-undo': function (el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Clique de novo para desfazer'; return; } if (el.disabled) return; el.disabled = true; el.textContent = 'Aguardando o Windows…'; DS.cmd('net.undo').then(function (r) { if (r.ok) toast('IP fixo desfeito'); phoneDlg(); }); },
    report: reportDlg, history: historyDlg, 'live-out': liveOutDlg,
    'lo-tab': function (el) { lo.tab = el.dataset.k; liveOutForm(); liveOutShow(); },
    'lo-back': function (el) { lo.back = el.dataset.k; liveOutShow(); },
    'lo-look': function (el) { Object.assign(lo.conf[lo.tab], LIVE_LOOKS[+el.dataset.i][1]); liveOutForm(); liveOutSend(); },
    'lo-copy': function () { var from = lo.conf[lo.tab], to = lo.tab === 'song' ? 'bible' : 'song', keep = lo.conf[to]; lo.conf[to] = Object.assign({}, from, { ref: keep.ref, refSize: keep.refSize, refColor: keep.refColor }); liveOutSend(); toast('Visual copiado'); },
    'lo-reset': function () { lo.conf[lo.tab] = LiveCaption.fix({})[lo.tab]; liveOutForm(); liveOutSend(); },
    're-other': function (el) { var k = el.dataset.k, list = k === 'open' ? Report.OPEN : Report.CLOSE, box = $('re-' + k); box.value = list[(list.indexOf(box.value) + 1) % list.length]; reportText(); },
    're-copy': function () { reportCopy(function () { toast('Resumo copiado. É só colar no WhatsApp.'); }); },
    're-whats': function () { reportCopy(function () { DS.cmd('report.whats', { text: $('re-text').value }).then(function (x) { if (x.ok) toast(x.paste ? 'WhatsApp aberto. Escolha o grupo e cole com Ctrl+V.' : 'WhatsApp aberto. Escolha o grupo e envie.'); }); }); },
    're-drop': function (el) { if (!rep.drop) { rep.drop = 1; el.textContent = 'Clique de novo para apagar'; return; } var g = rep.at; DS.cmd('history.drop', { date: g.date, culto: g.culto }).then(function (x) { if (x.ok) { toast('Registro apagado do histórico'); loadDb().then(function () { renderList(); }); reportDlg(); } }); },
    cut: function (el) { cutUse(el.dataset.id); },
    'cut-del': function (el) { cutsSave(db.settings.cuts.filter(function (id) { return id !== el.dataset.id; }), 'Tirado dos atalhos (continua na Mídia)'); },
    'cut-add': cutDlg,
    'cut-pick': function (el) { var ids = (db.settings.cuts || []).slice(), at = ids.indexOf(el.dataset.id); if (at >= 0) ids.splice(at, 1); else if (ids.length >= 12) { toast('Já são 12 atalhos. Tire um para pôr outro.', true); return; } else ids.push(el.dataset.id); el.classList.toggle('on', at < 0); cutsSave(ids); },
    'cut-file': function () { DS.cmd('media.pick').then(function (r) { if (r.ok && r.ids && r.ids.length) cutsSave((db.settings.cuts || []).concat(r.ids), 'Atalho criado').then(function () { if ($('modal').querySelector('.cutgrid')) cutDlg(); }); else if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); }); },
    'show-exit': function () { DS.cmd('ppt.exit'); goHome(); },
    'loop-see': function () { if (dlg && dlg.stage) dlg.stage.seam(); },
    'update-check': function (el) { el.disabled = true; el.textContent = 'Procurando…'; DS.cmd('update.check').then(function (r) { el.disabled = false; el.textContent = 'Procurar atualização agora'; if (r.message) toast(r.message); loadHost().then(renderHead); }); },
    'update-restart': function () { if (confirm('Reiniciar o programa agora para usar a versão nova? A projeção fecha por alguns segundos.')) DS.cmd('update.restart'); },
    'quick-media': function (el) { DS.cmd('media.pick', { kind: el.dataset.k, culto: $('qculto').checked }).then(function (r) { if (r.ok && r.ids && r.ids.length) quickAdded(r.ids); else if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); }); },
    voice: function (el) { DS.cmd('voice', { v: el.dataset.v }); },
    'qr-show': function (el) { qrOnly(el.classList.contains('on') ? '' : el.dataset.k); },
    std: function () {
      openDlg('<h3><span>2 linhas em CAIXA ALTA</span><button class="g" data-a="close">✕</button></h3><div class="body"><p style="line-height:1.55">Deixa as letras no padrão de boa leitura para tela 1920×1080:</p><ul class="mu" style="line-height:1.7"><li>No máximo <b>2 linhas</b> na tela em cada slide, nas músicas que já estão aqui e nas próximas. Frase comprida é dividida nas duas linhas</li><li>TUDO EM MAIÚSCULAS, letra Montserrat em negrito, grande e branca</li><li>Contorno e sombra, para ler bem sobre qualquer vídeo</li></ul><label class="f"><input type="checkbox" id="std-hymn" checked> Fazer o mesmo na Harpa</label><p class="mu">O fundo e as animações dos seus temas continuam como estão. Músicas que você dividiu à mão (com ---) não mudam.</p></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="std-go">Aplicar</button></div>', true);
    },
    'std-go': function () { DS.cmd('songs.standard', { hymns: $('std-hymn').checked }).then(function (r) { if (!r.ok) return; closeDlg(); saved('Padrão aplicado' + (r.songs ? ' em ' + r.songs + ' música(s)' : '')); found.split = ''; loadDb().then(function () { renderPanel(); if (sel) select(sel.spec, mark); }); }); },
    copy: function (el) {
      var text = el.dataset.c, done = function () { var old = el.dataset.label || el.textContent; el.dataset.label = old; el.textContent = '✔ Copiado'; setTimeout(function () { el.textContent = old; }, 1800); };
      var plain = function () { var box = document.createElement('textarea'); box.value = text; el.parentNode.appendChild(box); box.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } box.remove(); if (ok) done(); else toast('Não consegui copiar. Selecione o endereço e use Ctrl+C.', true); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, plain); else plain();
    },
    screens: function () { loadHost().then(screensDlg); },
    'media-fit': function (el) { DS.cmd('media.fit', { id: el.dataset.id, fit: el.dataset.f }).then(function () { if (sel && sel.type === 'media') select(sel.spec, mark); }); },
    'media-rename': function (el) {
      var m = db.media.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!m) return;
      openDlg('<h3><span>Renomear mídia</span><button class="g" data-a="close">✕</button></h3><div class="body"><label class="f"><span>Nome</span><input id="mr-name" autofocus style="flex:1" value="' + esc(m.name) + '"></label><p class="mu">O nome muda só dentro do programa (listas, culto de hoje, temas). O arquivo no computador continua como está' + (m.file ? ': <b>' + esc(m.file) + '</b>' : '') + '. Deixe vazio para voltar ao nome do arquivo.</p></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="media-rename-save" data-id="' + esc(m.id) + '">Salvar</button></div>');
      var input = $('mr-name'); input.select(); input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); actions['media-rename-save']({ dataset: { id: m.id } }); } });
    },
    'media-rename-save': function (el) { DS.cmd('media.rename', { id: el.dataset.id, name: $('mr-name').value }).then(function (r) { if (r.ok) { closeDlg(); saved('Salvo: agora se chama “' + r.name + '”'); loadDb().then(function () { renderPanel(); renderMid(); }); } }); },
    fonts: function () { fontsDlg(); },
    'font-google': function (el) { var name = (el.dataset.n || $('gf-name').value).trim(); if (!name) return; toast('Baixando “' + name + '”…'); DS.cmd('fonts.google', { name: name }).then(function (r) { if (r.ok) { toast('Fonte “' + r.family + '” pronta para usar'); loadDb().then(fontsDlg); } }); },
    'font-import': function () { DS.cmd('fonts.import').then(function (r) { if (r.ok && r.added && r.added.length) { toast('Fonte importada: ' + r.added.join(', ')); loadDb().then(fontsDlg); } else if (r.ok && !local) toast('Importar arquivo só funciona no computador da projeção.', true); }); },
    'font-remove': function (el) { DS.cmd('fonts.remove', { family: el.dataset.f }).then(function () { loadDb().then(fontsDlg); }); },
    'web-media': function () { webDlg(); },
    site: function (el) { var q = $('web-q') ? $('web-q').value.trim() : ''; DS.cmd('sites.open', { site: el.dataset.s, q: q }); },
    'screen-geo': function (el) { geoDlg(el.dataset.id, el.dataset.label); },
    'geo-corner': function (el) { geoState.corner = +el.dataset.c; if (geoState.test) DS.cmd('screens.test', { id: geoState.id, corner: geoState.corner }); geoPaint(); },
    'geo-reset': function () { geoState.geo = geoBlank(); geoSend(); geoPaint(); },
    'geo-test': function () { geoState.test = !geoState.test; DS.cmd('screens.test', { id: geoState.test ? geoState.id : '', corner: geoState.corner }); geoPaint(); },
    'geo-nudge': function (el) { geoNudge(+el.dataset.x, +el.dataset.y, lastClick && lastClick.shiftKey ? 1 : 0.1); },
    'font-back': function () { closeDlg(); },
    'blend-open': blendDlg,
    'bl-back': function () { blendTest(''); bl = null; loadDb().then(function () { loadHost().then(screensDlg); }); },
    'bl-on': function () { var on = !bl.conf.on; if (!on) blendTest(''); DS.cmd('blend.set', Object.assign({}, bl.conf, { on: on })).then(function (r) { if (!r.ok || !bl) return; bl.conf.on = on; loadDb(); blendForm(); blendDraw(); }); },
    'bl-test': function (el) { blendTest(el.dataset.k); blendForm(); blendDraw(); },
    'bl-geo': function (el) { var p = bl.conf.list[+el.dataset.i], d = bl.ds.filter(function (x) { return String(x.id) === p.id; })[0]; geoDlg(p.id, d ? d.label : 'Projetor'); geoState.back = true; if (bl.conf.on) DS.cmd('blend.test', { kind: 'align' }); },
    'bl-add': function () { var c = bl.conf, d = bl.demo ? { id: String(c.list.length + 1), bounds: { width: 1920, height: 1080 } } : bl.ds.filter(function (x) { return !c.list.some(function (p) { return p.id === String(x.id); }); })[0]; if (!d) return; c.list.push({ id: String(d.id), w: d.bounds.width, h: d.bounds.height, lum: 100 }); bl.conf = Blend.fix(c); blendForm(); blendDraw(); blendSend(); },
    'bl-del': function (el) { bl.conf.list.splice(+el.dataset.i, 1); bl.conf = Blend.fix(bl.conf); blendForm(); blendDraw(); blendSend(); },
    'geo-back': function () { if (geoState && geoState.back) { DS.cmd('screens.test', { id: '' }); geoState = null; loadDb().then(function () { blendDlg(); if (bl.conf.on) { blendTest('align'); blendForm(); blendDraw(); } }); return; } DS.cmd('screens.test', { id: '' }); loadDb().then(function () { loadHost().then(screensDlg); }); },
    'timer-go': function () { renderStageBox.minutes = Number($('tmin').value) || 40; renderStageBox.label = $('tlabel').value; document.activeElement && document.activeElement.blur(); DS.cmd('timer', { minutes: renderStageBox.minutes, label: renderStageBox.label }); },
    'timer-stop': function () { DS.cmd('timer', { do: 'stop' }); },
    'count-go': function (el) { var until = el.dataset.k === 'until' ? $('cuntil').value : ''; DS.cmd('countdown', { minutes: el.dataset.k === 'until' ? 0 : Number($('cmin').value) || 5, until: until, text: $('ctext').value }).then(function (r) { if (r.ok) toast('Contagem no ar'); }); },
    'count-stop': function () { DS.cmd('countdown', { do: 'stop' }); },
    'backup-now': function () { DS.cmd('backup.now').then(function (r) { if (r.ok) toast('Cópia feita em ' + r.dir); }); },
    'live-edit': function () { var spec = S.deck.spec; if (S.deck.type === 'song') DS.get('/api/song?id=' + encodeURIComponent(spec.id)).then(function (x) { if (!x.error) songDlg(x); }); else DS.get('/api/hymn?n=' + spec.id).then(function (x) { if (!x.error) hymnDlg(x); }); },
    'ui-theme': function () { DS.cmd('settings.set', { uiTheme: db.settings.uiTheme === 'light' ? 'dark' : 'light' }); },
    'pdf-add': function () { pickPdf(false); },
    attach: attachDlg,
    'attach-pdf': function () { closeDlg(); pickPdf(true, true); },
    'attach-ppt': function () { closeDlg(); attachPpt(); },
    'attach-link': function () { if ($('at-url')) $('at-url').focus(); else attachDlg('link'); },
    'attach-link-go': function (el) {
      var url = $('at-url').value.trim(); if (!url) { $('at-url').focus(); return; }
      el.disabled = true; el.textContent = 'Anexando…';
      DS.cmd('link.add', { url: url, name: $('at-name').value }).then(function (r) { if (!r.ok) { if ($('at-url')) { el.disabled = false; el.textContent = 'Anexar link'; } return; } closeDlg(); loadDb().then(function () { renderRot(); toast(r.warn || 'Link anexado: ' + cultoName()); }); });
    },
    'pdf-del': function (el) { var p = db.pdfs.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!p || !confirm('Excluir “' + p.name + '” do programa e dos cultos? O arquivo PDF original não é apagado.')) return; DS.cmd('pdf.remove', { id: p.id }).then(function (r) { if (r.ok && sel && sel.type === 'pdf' && sel.spec.id === p.id) select(null); }); },
    'pdf-rename': function (el) { var p = db.pdfs.filter(function (x) { return x.id === el.dataset.id; })[0]; if (!p) return; openDlg('<h3><span>Renomear PDF</span><button class="g" data-a="close">✕</button></h3><div class="body"><input id="pdf-name" style="width:100%" value="' + esc(p.name) + '"></div><div class="foot"><button data-a="close">Cancelar</button><button class="p" data-a="pdf-rename-save" data-id="' + p.id + '">Salvar</button></div>', true); $('pdf-name').select(); },
    'pdf-rename-save': function (el) { DS.cmd('pdf.rename', { id: el.dataset.id, name: $('pdf-name').value }).then(function (r) { if (r.ok) { closeDlg(); saved('Salvo: agora se chama “' + r.name + '”'); if (sel && sel.type === 'pdf') select(sel.spec, mark); } }); },
    'ppt-verse': function (el) { DS.cmd('ppt.verse', { b: +el.dataset.b, c: +el.dataset.c, v: +el.dataset.v }); },
    'gs-open': function () { var url = $('gsurl').value.trim(); if (url) DS.cmd('ppt.web', { url: url }).then(function (r) { if (r.ok) $('gsurl').value = ''; }); },
    'media-scan': function () { DS.cmd('media.scan').then(function (r) { if (r.ok) toast(r.total + ' arquivo(s) na pasta da igreja'); }); },
    'folder-pick': function () { DS.cmd('folder.pick').then(function (r) { if (r.ok && !r.canceled) { toast(r.existing ? 'Pasta ligada. Usei a biblioteca que já estava nela.' : 'Pasta ligada. A biblioteca foi movida para lá.'); closeDlg(); select(null); loadDb().then(function () { renderHead(); renderPanel(); renderRot(); }); } }); },
    'folder-off': function () { if (confirm('Parar de usar a pasta? A biblioteca volta para os dados do programa.')) DS.cmd('folder.set', { path: '' }).then(function () { closeDlg(); select(null); loadDb().then(function () { renderPanel(); renderRot(); }); }); },
    'culto-pick': function (el) { if (el.dataset.id !== db.cultos.active) DS.cmd('culto.open', { id: el.dataset.id }); actions['culto-board'](); },
    'culto-dlg': function (el) { cultoDlg(el.dataset.m === 'rename' ? db.cultos.list.filter(function (x) { return x.id === db.cultos.active; })[0] : null); },
    'culto-del': function () { if (confirm('Excluir este culto da lista?')) DS.cmd('culto.delete'); },
    sim: function () { var on = !db.settings.sim; DS.cmd('settings.set', on ? { sim: true, output: { on: true, display: db.settings.output.display } } : { sim: false }); },
    'song-web': function () { webSongDlg(); },
    'lf-go': function () { findLyrics(); },
    'lf-see': function (el) { var box = el.closest('.lf').querySelector('pre'); box.hidden = !box.hidden; el.textContent = box.hidden ? 'Ver letra' : 'Fechar'; },
    'lf-split': function (el) { found.split = el.dataset.s; Array.prototype.forEach.call(el.parentNode.children, function (b) { b.classList.toggle('on', b === el); }); },
    'lf-save': function (el) {
      var x = found.list[+el.dataset.i], split = found.split;
      // Letra sem linha em branco entre as estrofes viraria um slide só: divide de 4 em 4.
      if (split === 'stanza' && !/\n\s*\n/.test(x.text)) split = '4';
      el.disabled = true;
      DS.cmd('song.save', { title: x.title, artist: x.artist, text: x.text, split: split }).then(function (r) {
        if (!r.ok) { el.disabled = false; return; }
        x.saved = r.id; el.textContent = '✔ Salva';
        return ($('lf-culto').checked ? DS.cmd('roteiro.add', { spec: { type: 'song', id: r.id } }) : Promise.resolve()).then(function () { saved('“' + x.title + '” salva' + ($('lf-culto') && $('lf-culto').checked ? ' e colocada em ' + cultoName() : '')); return loadDb(); }).then(function () { tab = 'songs'; renderTabs(); renderPanel(); renderRot(); });
      });
    },
    'lf-edit': function (el) { var x = found.list[+el.dataset.i]; closeDlg(); songDlg({ id: x.saved || '', title: x.title, artist: x.artist, text: x.text, split: found.split }); },
    'qt': function () { qtToggle(); },
    'web-import': function () { DS.cmd('lyrics.import'); },
    'web-go': function (el) { var q = $('webq').value.trim(); if (q) DS.cmd('lyrics.search', { q: q, site: el.dataset.s }); },
    'yt-check': function (el) { DS.cmd('youtube.check', { id: el.dataset.id }).then(function (r) { toast(r.live ? 'O canal está ao vivo' : 'O canal não está ao vivo agora', !r.live); previewKey = ''; loadDb().then(function () { if (sel) select(sel.spec, mark); }); }); },
    'yt-add': function () { var url = $('yturl').value.trim(); if (url) DS.cmd('youtube.add', { url: url }).then(function (r) { if (r.ok) { $('yturl').value = ''; toast(r.warn || 'Link adicionado', !!r.warn); loadDb().then(function () { renderList(); select({ type: 'media', id: r.id }); }); } }); },
    'yt-audio': function (el) { DS.cmd('audio.play', { id: el.dataset.id }); },
    'slide-theme': function (el) {
      var i = +el.dataset.i, cur = sel.style.slides[i] || '', voice = (sel.style.voices || {})[i] || '';
      openDlg('<h3><span>Slide ' + esc(sel.slides[i].label) + '</span><button class="g" data-a="close">✕</button></h3><div class="body"><h5 style="margin-top:0">Quem canta este slide (aparece no palco sozinho)</h5><div class="voices"><button data-a="slide-voice-set" data-i="' + i + '" data-v="" class="' + (voice ? '' : 'on') + '">Não marcar</button>' + VOICES.map(function (v) { return '<button data-a="slide-voice-set" data-i="' + i + '" data-v="' + v[0] + '" class="' + (voice === v[0] ? 'on' : '') + '" style="' + (voice === v[0] ? 'background:' + v[1] : '') + '">' + v[0] + '</button>'; }).join('') + '</div><h5>Palavras em destaque</h5><p class="mu">Clique nas palavras que devem se destacar. O efeito e a cor ficam no tema. Vale para todos os slides com esta mesma letra (o coro repetido, por exemplo).</p><div class="hlpick">' + wordPick(i) + '</div><h5>Tema só deste slide</h5>' + (db.presets.length ? '' : '<p class="mu">Você ainda não criou temas. Abra <b>Temas</b>, monte um visual e use “Salvar como tema novo”.</p>') + '<div style="display:flex;flex-direction:column;gap:6px"><button data-a="slide-theme-set" data-i="' + i + '" data-p="" class="' + (cur ? '' : 'on') + '">O mesmo do item</button>' + db.presets.map(function (p) { return '<button data-a="slide-theme-set" data-i="' + i + '" data-p="' + p.id + '" class="' + (cur === p.id ? 'on' : '') + '" style="text-align:left;background:' + Stage.swatch(p.theme.bg) + ';text-shadow:0 1px 4px #000">' + esc(p.name) + '</button>'; }).join('') + '</div></div>', true);
    },
    'hl-word': function (el) {
      var i = +el.dataset.i, s = sel.slides[i], hand = (s.hlHand || []).slice(), k = hand.indexOf(el.dataset.w);
      if (k >= 0) hand.splice(k, 1); else hand.push(el.dataset.w);
      s.hlHand = hand; DS.cmd('style.set', { deck: sel.id, text: s.text, hl: hand }).then(function () { return select(sel.spec, mark); }).then(function () { var box = document.querySelector('.hlpick'); if (box && sel) box.innerHTML = wordPick(i); });
    },
    wordbg: function () {
      var on = !(db.settings.wordBg || {}).on;
      DS.cmd('settings.set', { wordBg: { on: on } }).then(function (r) { if (r.ok) loadDb().then(function () { renderHead(); if (sel) select(sel.spec, mark); toast(on ? 'Fundo por palavra ligado' : 'Fundo por palavra desligado'); }); });
    },
    'wordbg-dlg': function () { wordBgDlg(); },
    'slide-voice-set': function (el) { DS.cmd('style.set', { deck: sel.id, index: +el.dataset.i, voice: el.dataset.v }).then(function () { closeDlg(); select(sel.spec, mark); }); },
    'slide-theme-set': function (el) { DS.cmd('style.set', { deck: sel.id, index: +el.dataset.i, preset: el.dataset.p }).then(function () { closeDlg(); select(sel.spec, mark); }); },
    video: function (el) { DS.cmd('video', { do: el.dataset.do }); },
    'video-loop': function (el) { if (el.closest('#mediactl') && !(S.deck && sel && S.deck.id === sel.id)) { soundSet(sel.spec.id, { loop: !soundOf(sel.spec.id).loop }); mediaControls(); } else DS.cmd('video', { loop: !S.video.loop }); },
    'song-new': function () { songDlg(); },
    'song-split': function (el) { Array.prototype.forEach.call($('s-split').children, function (b) { b.classList.toggle('on', b === el); }); $('s-help').textContent = SPLIT_HELP[el.dataset.s]; drawStanzas(); },
    stz: function (el) { toggleStanza(+el.dataset.i); },
    'song-edit': function (el) { DS.get('/api/song?id=' + encodeURIComponent(el.dataset.id)).then(function (s) { if (!s.error) songDlg(s); }); },
    'song-save': function (el) { DS.cmd('song.save', { id: el.dataset.id, title: $('s-title').value, artist: $('s-artist').value, text: $('s-text').value, repeat: $('s-repeat').checked, split: $('s-split').querySelector('.on').dataset.s }).then(function (r) { if (r.ok) { closeDlg(); saved('Música salva'); loadDb().then(function () { renderList(); select({ type: 'song', id: r.id }); }); } }); },
    'song-del': function (el) { if (confirm('Excluir esta música?')) DS.cmd('song.delete', { id: el.dataset.id }).then(function () { closeDlg(); if (sel && sel.spec.id === el.dataset.id) select(null); }); },
    'song-import': function () { importDlg('song'); },
    'import-split': function (el) { Array.prototype.forEach.call($('i-split').children, function (b) { b.classList.toggle('on', b === el); }); },
    'import-go': function (el) {
      var split = $('i-split').querySelector('.on').dataset.s, kind = el.dataset.k;
      var total = 0;
      pickFile('.txt,.json,.muf,.mufl,.hbac', function (text, name, last) {
        if (/\.(muf|mufl|hbac)$/i.test(name)) { toast('“' + name + '” é um arquivo fechado do Holyrics, que só ele lê. No Holyrics, exporte as músicas em JSON ou TXT e importe aqui.', true); return; }
        closeDlg();
        if (kind === 'song') return DS.cmd('songs.import', { text: text, name: name, split: split }).then(function (r) { total += r.added || 0; if (last) toast(total ? total + ' música(s) importada(s)' : 'Nenhuma música nova nesses arquivos (as repetidas são puladas).', !total); });
        return DS.cmd('hymns.import', { text: text, maxLines: split === '2' ? 2 : split === '4' ? 4 : 0 }).then(function (r) { if (r.ok) { toast(r.added + ' hino(s) importado(s). Total: ' + r.total); loadDb().then(renderPanel); } });
      }, kind === 'song');
    },
    'hymn-new': function () { hymnDlg(); },
    'hymn-split': function (el) { Array.prototype.forEach.call($('h-split').children, function (b) { b.classList.toggle('on', b === el); }); },
    'hymn-edit': function (el) { DS.get('/api/hymn?n=' + el.dataset.id).then(function (h) { if (!h.error) hymnDlg(h); }); },
    'hymn-save': function (el) { var n = $('h-n').value; DS.cmd('hymn.save', { n: n, old: el.dataset.old, t: $('h-t').value, text: $('h-text').value, split: $('h-split').querySelector('.on').dataset.s }).then(function (r) { if (r.ok) { closeDlg(); saved('Hino ' + n + ' salvo'); loadDb().then(function () { renderList(); select({ type: 'hymn', id: +n }); }); } }); },
    'hymn-del': function (el) { if (confirm('Excluir este hino?')) DS.cmd('hymn.delete', { n: el.dataset.id }).then(function () { closeDlg(); select(null); }); },
    'hymn-import': function () { importDlg('hymn'); },
    'bible-import': function () { pickFile('.json', function (text, name) { toast('Lendo a versão…'); DS.cmd('bible.import', { text: text, name: name }).then(function (r) { if (r.ok) DS.cmd('settings.set', { bible: r.k }).then(biblesChanged).then(function () { saved('Versão importada'); }); }); }); },
    'ver-pick': function (el) { pickVersion(el.dataset.k); },
    'bible-manage': bibleDlg,
    'bible-del': function (el) { var v = db.versions.filter(function (x) { return x.k === el.dataset.k; })[0]; if (v && confirm('Remover “' + v.n + '”?\n\n' + (v.builtin ? 'Ela veio com o programa: dá para trazer de volta depois.' : 'Ela foi importada: para ter de volta, será preciso importar o arquivo de novo.'))) DS.cmd('bible.remove', { k: v.k }).then(function (r) { if (r.ok) biblesChanged().then(function () { saved('Removida: ' + v.a); }); }); },
    'bible-del-all': function () { var own = db.versions.filter(function (v) { return !v.builtin; }); if (confirm('Remover TODAS as Bíblias (' + db.versions.length + ')?\n\nAs que vieram com o programa podem voltar depois.' + (own.length ? '\nAs importadas são apagadas e precisam ser importadas de novo: ' + own.map(function (v) { return v.a; }).join(', ') + '.' : ''))) DS.cmd('bible.remove', { all: true }).then(function (r) { if (r.ok) biblesChanged().then(function () { saved('Bíblias removidas'); }); }); },
    'bible-restore': function () { DS.cmd('bible.restore').then(function (r) { if (r.ok) biblesChanged().then(function () { saved('As Bíblias do programa voltaram'); }); }); },
    'bible-go': function () { bibleGo(true); },
    lv: function (el) { if (lv) liveUse(+el.dataset.i, false); },
    hit: function (el) { bibleBook = +el.dataset.b; select({ type: 'bible', v: db.settings.bible, b: +el.dataset.b, c: +el.dataset.c }, +el.dataset.v); },
    book: function (el) { bibleBook = +el.dataset.b; bibleNav = 'chapters'; renderList(); renderMid(); },
    bkbig: function (el) { bibleBook = +el.dataset.b; if (CHAPTERS[bibleBook] === 1) { bibleNav = ''; select({ type: 'bible', v: db.settings.bible, b: bibleBook, c: 0 }); } else { bibleNav = 'chapters'; renderMid(); } renderList(); },
    'bible-books': function () { tab = 'bible'; bibleNav = 'books'; renderTabs(); renderPanel(); renderMid(); },
    'bible-back': function () { bibleNav = ''; renderMid(); },
    chap: function (el) { bibleNav = ''; select({ type: 'bible', v: db.settings.bible, b: bibleBook, c: +el.dataset.c }).then(function () { if ($('chaps')) chapters(); }); },
    'chap-step': function (el) { var spec = sel.spec, c = spec.c + (+el.dataset.d); if (c >= 0 && c < CHAPTERS[spec.b]) select({ type: 'bible', v: spec.v, b: spec.b, c: c }).then(function () { if ($('chaps')) chapters(); }); },
    'media-add': function () { DS.cmd('media.pick').then(function (r) { if (r.ok && r.warn) toast(r.warn, true); else if (r.ok && r.ids && r.ids.length) toast(added(r)); else if (r.ok && !host.displays.length) toast('Escolher arquivos só funciona no aplicativo do Windows.', true); }); },
    'media-del': function (el) { var gone = db.media.filter(function (m) { return m.id === el.dataset.id; })[0]; if (gone && gone.own && !confirm('Tirar “' + gone.name + '” do programa?\n\nA cópia guardada aqui será apagada. O arquivo original, se ainda existir, não muda.')) return; DS.cmd('media.remove', { id: el.dataset.id }); if (sel && sel.spec.id === el.dataset.id) select(null); },
    'ppt-goto': function (el) { DS.cmd('ppt.goto', { slide: +el.dataset.n }); },
    'ppt-add': function () { DS.cmd('roteiro.add', { spec: { type: 'ppt', path: S.ppt.path } }).then(function (r) { if (r.ok) toast('Adicionado: ' + cultoName()); }); },
    rsrc: function (el) { db.raffle.source = el.dataset.s; saveRaffle().then(function () { loadDb().then(renderPanel); }); },
    'raffle-go': function () { saveRaffle().then(function () { DS.cmd('raffle.start'); }); },
    'raffle-anim': function (el) { db.raffle.anim = el.dataset.k; Array.prototype.forEach.call(document.querySelectorAll('.rfan button'), function (b) { b.classList.toggle('on', b === el); }); saveRaffle(); },
    'raffle-try': function () { if ($('rtitle')) { db.raffle.title = $('rtitle').value; if ($('rnames')) db.raffle.names = $('rnames').value; if ($('rfrom')) { db.raffle.from = Number($('rfrom').value) || 1; db.raffle.to = Number($('rto').value) || 100; } db.raffle.dur = Number($('rdur').value); } raffleTry(); },
    'raffle-reset': function () { if (confirm('Limpar a lista de sorteados?')) DS.cmd('raffle.reset'); },
    'alert-on': function () { var text = $('alert').value.trim(); if (!text) { toast('Escreva o aviso.', true); return; } if (text.indexOf('____') >= 0) { toast('Preencha os campos do aviso.', true); return; } DS.cmd('alert', { text: text, pos: $('panel').querySelector('[data-a="alert-pos"].on').dataset.k, main: $('almain').checked, stage: $('alstage').checked, secs: Number($('alsecs').value) || 0 }).then(function (r) { if (r.ok) toast('Aviso no ar'); }); },
    'alert-pos': function (el) { Array.prototype.forEach.call(el.parentNode.children, function (b) { b.classList.toggle('on', b === el); }); if (S.alert || S.alertStage) DS.cmd('alert', { text: S.alert || S.alertStage, pos: el.dataset.k, main: !!S.alert, stage: !!S.alertStage }); },
    'alert-tpl-save': function () { var name = $('alname').value.trim(), text = $('alert').value.trim(); if (!name || !text) { toast('Escreva o aviso e dê um nome ao modelo.', true); return; } var items = db.alerts.concat([{ id: '', name: name, text: text }]); DS.cmd('alerts.set', { items: items }).then(function () { saved('Modelo de aviso salvo'); loadDb().then(function () { alertTpl = db.alerts[db.alerts.length - 1].id; alertVals = {}; renderPanel(); }); }); },
    'alert-tpl-del': function () { if (!confirm('Excluir este modelo de aviso?')) return; DS.cmd('alerts.set', { items: db.alerts.filter(function (x) { return x.id !== alertTpl; }) }).then(function () { alertTpl = ''; loadDb().then(renderPanel); }); },
    'alert-off': function () { DS.cmd('alert', { text: '' }); if (!alertTpl) $('alert').value = ''; },
    'smsg-on': function () { DS.cmd('stage.msg', { text: $('smsg').value }); },
    'smsg-off': function () { $('smsg').value = ''; DS.cmd('stage.msg', { text: '' }); },
    'free-go': function () { var text = $('free').value.trim(); if (text) project({ type: 'text', text: text }).then(function () { select({ type: 'text', text: text }); }); },
    'free-add': function () { var text = $('free').value.trim(); if (text) DS.cmd('roteiro.add', { spec: { type: 'text', text: text } }).then(function (r) { if (r.ok) toast('Adicionado: ' + cultoName()); }); },
    rot: function (el) { lastRot = el.dataset.id; var item = db.roteiro.find(function (x) { return x.id === el.dataset.id; }); if (!item) return; if (item.spec.type === 'ppt' || item.spec.type === 'gslides') { if (S.ppt.active && S.ppt.item === item.id) { tab = 'ppt'; sel = null; renderTabs(); renderPanel(); renderMid(); } else { renderRot(); toast('Clique em ▶ (ou dê dois cliques) para abrir “' + item.title + '” na tela.'); } } else select(item.spec, item.spec.type === 'bible' ? item.index : -1); },
    'qt-size': function (el) { qt.t.size = Math.max(30, Math.min(260, qt.t.size + (+el.dataset.d))); $('qtsz').textContent = qt.t.size; qtSend(); },
    'qt-set': function (el) { qt.t[el.dataset.k] = el.dataset.v; if (el.dataset.k === 'valign') qt.t.posY = 0; if (el.dataset.k === 'align') qt.t.posX = 0; qtSend(); qtDraw(); },
    'qt-flip': function (el) { qt.t[el.dataset.k] = !qt.t[el.dataset.k]; qtSend(); qtDraw(); },
    'qt-bg': function (el) { qt.t.bg.type = 'anim'; qt.t.bg.id = el.dataset.k; qtSend(); qtDraw(); },
    'qt-undo': function () { qt.t = JSON.parse(qt.orig); qtSend(true); qtDraw(); toast('Voltou como estava'); },
    'qt-only': function () {
      var q = qt, dk = q.g.deck; clearTimeout(qtSend.t);
      DS.cmd('preset.save', { name: dk.title.slice(0, 60), theme: q.t }).then(function (r) { if (!r.ok) return; return DS.cmd('style.set', { deck: dk.id, preset: r.id }).then(function () { return DS.cmd('theme.set', { kind: q.g.kind, theme: JSON.parse(q.orig) }); }).then(loadDb).then(function () { qtLoad(); if (sel) select(sel.spec, mark); toast('Este visual agora é só de “' + dk.title + '”'); }); });
    },
    'rot-peek': function (el) { if (peek && peek.id === el.dataset.id) { peekClose(); return; } var item = db.roteiro.find(function (x) { return x.id === el.dataset.id; }); if (item) peekOpen(item); },
    'peek-mute': function () { if (!peek) return; var s = soundOf(peek.media), quiet = s.mute || !s.volume; soundSet(peek.media, quiet ? { mute: false, volume: s.volume || 1 } : { mute: true }); },
    'peek-loop': function () { if (peek) soundSet(peek.media, { loop: !soundOf(peek.media).loop }); },
    'peek-close': function () { peekClose(); },
    'peek-step': function (el) { var item = peek && db.roteiro.find(function (x) { return x.id === peek.id; }); if (!item) return; peek.at += +el.dataset.d; peekDraw(item); },
    'rot-go': function (el) { lastRot = el.dataset.id; if (onBoard() && tab === 'ppt') { tab = 'songs'; renderTabs(); renderPanel(); } if (peek && el.closest('#peek')) peekClose(); DS.cmd('roteiro.open', { id: el.dataset.id }); },
    'rot-move': function (el) { var items = db.roteiro.slice(), i = items.findIndex(function (x) { return x.id === el.dataset.id; }), to = i + (+el.dataset.d); if (i < 0 || to < 0 || to >= items.length) return; items.splice(to, 0, items.splice(i, 1)[0]); db.roteiro = items; renderRot(); DS.cmd('roteiro.set', { items: items }); },
    'culto-board': function () { fromBoard = true; bibleNav = ''; if (tab === 'ppt' || tab === 'bible') { tab = 'songs'; renderPanel(); } select(null); renderPanelMarks(); },
    'board-tab': function (el) { actions.tab(el); },
    'board-media': function (el) { boardStay = true; DS.cmd('media.pick', { kind: el.dataset.k, culto: true }).then(function (r) { if (r.ok && r.ids && r.ids.length) quickAdded(r.ids); else { boardStay = false; if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); } }); },
    'rot-del': function (el) { DS.cmd('roteiro.set', { items: db.roteiro.filter(function (x) { return x.id !== el.dataset.id; }) }); },
    'rot-clear': function () { if (confirm('Esvaziar o culto?')) DS.cmd('roteiro.set', { items: [] }); },
    'config-save': function () { var num = function (v) { return v === '' ? null : Number(v); }; DS.cmd('settings.set', { streamBrowser: $('c-browser').value, hymnChorus: $('c-chorus').checked, introBlank: $('c-intro').checked, autoStart: $('c-auto').checked, autoUpdate: $('c-update').checked, fade: Number($('c-fade').value) || 0, trans: { style: $('c-tstyle').value, time: Number($('c-ttime').value) || 0, text: $('c-xstyle').value, textTime: Number($('c-xtime').value) || 0 }, stageNext: $('c-next').checked, stageNextLines: Number($('c-nextlines').value), pin: $('c-pin').value.trim() }).then(function (r) { if (r.ok) { if (!/^\d{4,8}$/.test($('c-pin').value.trim())) toast('A senha precisa ter de 4 a 8 números; mantive a anterior.', true); else saved('Configurações salvas'); closeDlg(); } }); },
    'backup-dlg': function () { backupDlg(); },
    'backup-save': function () { var w = backupWant(); backupRun('Escolha onde salvar…', DS.cmd('backup.save', w)).then(function (r) { if (!r.ok || r.canceled) return backupDlg(); backupDone('Backup salvo', '<p>Arquivo de <b>' + mb(r.size) + '</b> em:</p><p class="u" style="word-break:break-all">' + esc(r.file) + '</p><p class="mu">Copie este arquivo para um pendrive ou para a nuvem (Google Drive, OneDrive). Se ele ficar só neste computador, some junto se o computador estragar.</p>' + lostList(r.missing, r.missingCount, 'não foram encontrados no computador e ficaram de fora')); }); },
    'backup-look': function () { DS.cmd('backup.look').then(function (r) { if (r.ok && !r.canceled) restoreDlg(r); }); },
    'backup-restore': function () { backupRun('Restaurando…', DS.cmd('backup.restore', { want: backupWant(), over: $('bk-over').value === '1' })).then(function (r) { if (!r.ok) return backupDlg(); loadDb().then(function () { renderPanel(); renderRot(); }); if (r.canceled) { backupDlg(); toast('Restauração cancelada. Letras, cultos e temas não foram mexidos.'); return; } var g = r.got, L = [[g.songs, 'música(s)'], [g.hymns, 'hino(s) da Harpa'], [g.bibles, 'versão(ões) da Bíblia'], [g.cultos, 'culto(s)'], [g.presets, 'tema(s) novo(s)'], [g.media, 'imagem(ns), vídeo(s) e link(s)'], [g.pdf, 'PDF(s)'], [g.ppt, 'apresentação(ões)']].filter(function (x) { return x[0]; }); backupDone('Backup restaurado', (L.length ? '<p>Trazido do backup:</p><ul>' + L.map(function (x) { return '<li><b>' + x[0] + '</b> ' + x[1] + '</li>'; }).join('') + '</ul>' : '<p>Tudo o que está no backup já estava neste computador.</p>') + lostList(r.bad, r.badCount, 'não puderam ser restaurados')); }); },
    'backup-cancel': function (el) { el.disabled = true; el.textContent = 'Cancelando…'; DS.cmd('backup.cancel'); },
  };
  var lastClick = null;
  document.addEventListener('click', function (e) {
    lastClick = e;
    // Clicar fora não fecha (perderia o que está sendo editado): a janela só pisca. Fecha apenas pelos botões dela.
    if (e.target.id === 'modal') { nudgeDlg(); return; }
    var el = e.target.closest('[data-a]'); if (!el) return;
    var action = el.dataset.a;
    if (dlg && dlg.theme && /^(theme-|bg-|cu-|an-)/.test(action)) { dlg.theme(action, el); return; }
    if (actions[action]) { if (el.tagName === 'BUTTON') e.stopPropagation(); actions[action](el); }
  });
  /* ---------- botão direito: pôr na lista de um culto ---------- */
  var menu = null;
  function menuClose() { if (menu) { menu.box.remove(); menu = null; } }
  /** O culto é de hoje? (dia da semana e, se marcado, a semana do mês; 5 = última) */
  function isToday(x) {
    var d = new Date(), n = Math.ceil(d.getDate() / 7), last = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7).getMonth() !== d.getMonth(), w = x.weeks || [];
    return (x.days || []).indexOf(d.getDay()) >= 0 && (!w.length || w.indexOf(n) >= 0 || last && w.indexOf(5) >= 0);
  }
  /** O que está debaixo do mouse: versículo do capítulo, resultado da busca ou linha das listas. */
  function menuItem(t) {
    var cell = t.closest('#grid.verses .cell[data-i]'), row = t.closest('.lvr'), line = t.closest('#list .row[data-spec],#pdfs .row[data-spec]'), i, x;
    if (cell && sel && sel.type === 'bible') { i = +cell.dataset.i; return { node: cell, spec: sel.spec, index: i, name: db.books[sel.spec.b].n + ' ' + (sel.spec.c + 1) + ':' + sel.slides[i].label }; }
    if (row && lv) { x = lv.rows[+row.dataset.i]; if (!x || x.book != null) return null; var spec = { type: 'bible', v: lv.v, b: x.b, c: x.c }; if (x.e > x.v) { spec.from = x.v; spec.to = x.e; } return { node: row, spec: spec, index: Math.max(0, x.v), name: x.ref }; }
    if (line) { var b = line.querySelector('b'); return { node: line, spec: JSON.parse(line.dataset.spec), index: 0, name: b ? b.title || b.firstChild.textContent : '' }; }
    return null;
  }
  document.addEventListener('contextmenu', function (e) {
    menuClose(); if (dlg || !db || !S || !e.target.closest) return;
    var item = menuItem(e.target); if (!item) return; e.preventDefault();
    var order = function (x) { return x.id === db.cultos.active ? 0 : isToday(x) ? 1 : 2; }, box = document.createElement('div');
    var list = db.cultos.list.slice().sort(function (a, b) { return order(a) - order(b); });
    box.id = 'ctx'; box.innerHTML = '<h6>' + esc(item.name) + '</h6><p>Adicionar à lista de:</p><div>' + list.map(function (x) { return '<button data-to="' + esc(x.id) + '" class="' + (x.id === db.cultos.active ? 'open' : '') + '"><i style="background:' + (x.color || '#5d6d7e') + '"></i><b>＋ ' + esc(x.name) + '</b><small>' + (x.id === db.cultos.active ? 'aberto' : isToday(x) ? 'hoje' : esc(cultoWhen(x))) + '</small></button>'; }).join('') + '</div><hr><button data-show="1">▶ <b>Projetar agora</b></button>';
    document.body.appendChild(box); menu = { box: box, item: item };
    box.style.left = Math.max(6, Math.min(e.clientX, innerWidth - box.offsetWidth - 6)) + 'px'; box.style.top = Math.max(6, Math.min(e.clientY, innerHeight - box.offsetHeight - 6)) + 'px';
  });
  document.addEventListener('mousedown', function (e) { if (menu && !menu.box.contains(e.target)) menuClose(); }, true);
  document.addEventListener('wheel', function (e) { if (menu && !menu.box.contains(e.target)) menuClose(); }, { capture: true, passive: true });
  window.addEventListener('blur', menuClose);
  document.addEventListener('keydown', function (e) { if (!menu) return; menuClose(); if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  document.addEventListener('click', function (e) {
    var b = menu && e.target.closest('#ctx button'); if (!b) return; e.stopImmediatePropagation(); var item = menu.item, to = b.dataset.to; menuClose();
    if (!to) { project(item.spec, item.index); return; }
    DS.cmd('roteiro.add', { spec: item.spec, index: item.index, culto: to }).then(function (r) { if (r.ok) toast(item.name + ' adicionado: ' + (r.culto || cultoName())); });
  }, true);
  document.addEventListener('dblclick', function (e) {
    if (e.target.closest('button')) return;
    var row = e.target.closest('[data-a="pick"]'); if (row) { project(JSON.parse(row.dataset.spec), 0); return; }
    var rot = e.target.closest('[data-a="rot"]'); if (rot) { DS.cmd('roteiro.open', { id: rot.dataset.id }); return; }
    var hit = e.target.closest('.lvr'); if (hit && lv) liveUse(+hit.dataset.i, true);
  });
  document.addEventListener('pointerup', function () { var a = document.activeElement; if (a && /^(pk-vol|vol|vol2)$/.test(a.id)) setTimeout(function () { a.blur(); }, 0); });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (dlg && dlg.input && t.closest('#modal')) { dlg.input(t); return; }
    if (t.dataset.al) { alertVals[t.dataset.al] = t.value; alertFill(); return; }
    if (t.id === 'q') { query[tab] = t.value; if (tab === 'bible') liveSearch(); else renderList(); }
    else if (t.id === 'pk-vol') { if (peek) soundSet(peek.media, { volume: Number(t.value), mute: false }); }
    else if (t.id === 'rdur') { db.raffle.dur = Number(t.value); $('rdurv').textContent = t.value + ' s'; }
    else if (t.id === 'vol' || t.id === 'vol2') { if (t.id === 'vol2' && !(S.deck && sel && S.deck.id === sel.id)) soundSet(sel.spec.id, { volume: Number(t.value), mute: false }); else DS.cmd('video', { volume: Number(t.value) }); if (t.id === 'vol2' && t.nextElementSibling) t.nextElementSibling.textContent = Math.round(t.value * 100) + '%'; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    // Soltou o volume: as setas voltam a passar os slides.
    if (/^(pk-vol|vol|vol2)$/.test(t.id)) { t.blur(); return; }
    if (t.id === 'ver' || t.id === 'livever') { if (db.versions.length) pickVersion(t.value); }
    else if (t.dataset.bv) { var line = t.closest('.bvrow'); DS.cmd('bible.rename', { k: line.dataset.k, a: line.querySelector('[data-bv="a"]').value, n: line.querySelector('[data-bv="n"]').value }).then(function (r) { loadDb().then(function () { if (!r.ok) { bibleDlg(); return; } if (tab === 'bible') renderPanel(); if (sel && sel.type === 'bible') select(sel.spec, mark); else renderMid(); saved('Nome salvo'); }); }); }
    else if (/^(rtitle|rnames|rfrom|rto|rnorep|rdur)$/.test(t.id)) saveRaffle();
    else if (t.id === 'hsplit') DS.cmd('theme.set', { kind: 'hymn', theme: Object.assign({}, db.themes.hymn, { maxLines: Number(t.value) }) }).then(function () { loadDb().then(function () { if (sel && sel.type === 'hymn') select(sel.spec, mark); }); });
    else if (t.id === 'stidle') {
      var use = function (id) { return DS.cmd('settings.set', { stageIdle: id }).then(loadDb).then(function () { renderStageBox(); toast('Palco sem nada no ar: ' + (id === 'wall' ? 'fundo do culto' : id === 'black' ? 'tela preta' : (db.media.filter(function (m) { return m.id === id; })[0] || {}).name)); }); };
      t.blur();
      if (t.value !== '+') use(t.value);
      else DS.cmd('media.pick', { kind: 'image' }).then(function (r) { if (r.ok && r.ids && r.ids.length) loadDb().then(function () { use(r.ids[0]); }); else { renderStageBox(); if (r.ok && !local) toast('Escolher arquivos só funciona no computador da projeção.', true); } });
    }
    else if (t.id === 'stnext') DS.cmd('settings.set', { stageNext: t.checked });
    else if (t.id === 'ver2') DS.cmd('settings.set', { bible2: t.value }).then(loadDb).then(function () { if (sel && sel.type === 'bible') select(sel.spec, mark); });
    else if (t.id === 'altpl') { alertTpl = t.value; alertVals = {}; renderPanel(); var first = $('alfields').querySelector('input'); if (first) first.focus(); }
    else if (t.id === 'ppttheme') DS.cmd('settings.set', { pptTheme: t.value });
    else if (t.id === 'culto') DS.cmd('culto.open', { id: t.value });
    else if (t.id === 'itemtheme' && sel) DS.cmd('style.set', { deck: sel.id, preset: t.value }).then(function () { select(sel.spec, mark); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && dlg) { e.preventDefault(); nudgeDlg(); return; }
    if (e.key === 'Enter' && e.target.id === 'culto-name') { $('modal').querySelector('[data-a="culto-ok"]').click(); return; }
    if (e.key === 'Enter' && e.target.id === 'qyt') { var link = e.target.value.trim(); if (/docs\.google\.com\/.*presentation/.test(link)) { DS.cmd('link.add', { url: link }).then(function (r) { if (r.ok) { e.target.value = ''; e.target.blur(); toast('Google Slides anexado: ' + cultoName()); } }); return; } if (link) DS.cmd('youtube.add', { url: link }).then(function (r) { if (r.ok) { e.target.value = ''; e.target.blur(); if ($('qculto').checked) DS.cmd('roteiro.add', { spec: { type: 'media', id: r.id } }); quickAdded([r.id]); } }); return; }
    if (e.ctrlKey && !dlg && (e.key === 'o' || e.key === 'O' || e.key === 'i' || e.key === 'I')) { e.preventDefault(); actions['quick-media']({ dataset: { k: /o/i.test(e.key) ? 'video' : 'image' } }); return; }
    if (e.key === 'Enter' && (e.target.id === 'at-url' || e.target.id === 'at-name')) { e.preventDefault(); actions['attach-link-go'](document.querySelector('[data-a="attach-link-go"]')); return; }
    if (e.key === 'Enter' && e.target.id === 'yturl') { actions['yt-add'](); return; }
    if (e.key === 'Enter' && e.target.id === 'webq') { e.preventDefault(); findLyrics(); return; }
    if (e.target.id === 'q' && tab === 'bible' && lv && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); liveMove(e.key === 'ArrowDown' ? 1 : -1); return; }
    if (e.target.id === 'q' && tab === 'bible' && e.key === 'Escape' && query.bible) { e.preventDefault(); e.target.value = query.bible = ''; liveSearch(); return; }
    if (e.ctrlKey && !dlg && /^[1-9]$/.test(e.key)) { var cutId = (db.settings.cuts || [])[e.key - 1]; if (cutId) { e.preventDefault(); cutUse(cutId); } return; }
    if (e.ctrlKey && !dlg && /^b$/i.test(e.key)) { e.preventDefault(); actions.tab({ dataset: { t: 'bible' } }); var bq = $('q'); if (bq) bq.select(); return; }
    if (e.key === 'Enter' && e.target.id === 'q') {
      if (tab === 'bible') bibleGo(!e.shiftKey);
      else { var first = $('list').querySelector('.row[data-spec]'); if (first) { var spec = JSON.parse(first.dataset.spec); if (e.ctrlKey) project(spec, 0); select(spec); } }
      return;
    }
    if (e.key === 'F5' && !dlg) { e.preventDefault(); projectNow(); return; }
    if (dlg || e.ctrlKey || e.altKey || e.metaKey) return;
    if (typing()) { if (e.key === 'Escape') document.activeElement.blur(); return; }
    var k = e.key;
    if (k === ' ' && S.ppt.active && S.ppt.kind === 'stream' && S.mode === 'hide') { e.preventDefault(); DS.cmd('stream.media'); return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ') { e.preventDefault(); DS.cmd('next'); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') { e.preventDefault(); DS.cmd('prev'); }
    else if (k === 'Escape') escape();
    else if (k === 'h' || k === 'H') setMode(S.mode === 'hide' && !S.ppt.active ? 'show' : 'hide');
    else if (k === 't' || k === 'T') goHome();
    else if ((k === 'r' || k === 'R') && S.deck) DS.cmd('chorus');
    else if (k === 'b' || k === 'B') setMode(S.mode === 'black' ? 'show' : 'black');
    else if (k === 'c' || k === 'C' || k === 'f' || k === 'F') setMode(S.mode === 'clear' ? 'show' : 'clear');
    else if (k === 'v' || k === 'V') qtToggle();
    else if ((k === 'p' || k === 'P') && S.pdf) DS.cmd('pdf.back');
    else if (k === 'm' || k === 'M' || k === 'Enter') setMode('show');
  });
  $('grid').addEventListener('scroll', function () { if ($('grid').className === 'board') boardTop = $('grid').scrollTop; });
  /* arrastar músicas, hinos, mídias, PDFs e versículos das listas para o culto (ou para os atalhos) */
  var dragSpec = null, dragCut = '';
  /** Onde o que está sendo arrastado vai cair: atalhos, lista do culto (e em que posição) ou nenhum dos dois. */
  function dropPlace(e) {
    if (e.target.closest && e.target.closest('#cuts')) { var c = e.target.closest('.cut'), k = c ? (db.settings.cuts || []).indexOf(c.dataset.id) : -1; return { cuts: true, at: k }; }
    if (!e.target.closest || !e.target.closest('#rot,#grid.board')) return null;
    var row = e.target.closest('[data-a="rot"]'); if (!row) return { culto: true, at: -1 };
    var i = db.roteiro.findIndex(function (x) { return x.id === row.dataset.id; }), box = row.getBoundingClientRect(); return { culto: true, at: i < 0 ? -1 : e.clientY > box.top + box.height / 2 ? i + 1 : i };
  }
  document.addEventListener('mousedown', function (e) { var row = e.target.closest && e.target.closest('#list .row[data-spec],#pdfs .row[data-spec],.lvr'); if (row && !e.target.closest('button')) row.draggable = true; });
  document.addEventListener('dragstart', function (e) {
    var cut = e.target.closest && e.target.closest('.cut'), row = e.target.closest && e.target.closest('#list .row[data-spec],#pdfs .row[data-spec],.lvr');
    if (cut) { dragCut = cut.dataset.id; dragSpec = { spec: { type: 'media', id: dragCut }, index: 0 }; }
    else if (row && row.classList.contains('lvr')) { var x = lv && lv.rows[+row.dataset.i]; if (!x) return; dragSpec = { spec: { type: 'bible', v: lv.v, b: x.b, c: x.c }, index: Math.max(0, x.v) }; if (x.e > x.v) { dragSpec.spec.from = x.v; dragSpec.spec.to = x.e; } }
    else if (row) dragSpec = { spec: JSON.parse(row.dataset.spec), index: 0 };
    else return;
    e.dataTransfer.effectAllowed = 'copyMove'; e.dataTransfer.setData('text/plain', row ? row.textContent.trim().slice(0, 80) : 'atalho'); document.documentElement.classList.add('dragitem');
  });
  document.addEventListener('dragend', function () { dragSpec = null; dragCut = ''; document.documentElement.classList.remove('dragitem'); });
  $('quick').addEventListener('dragover', function (e) { if (dragSpec && dragSpec.spec.type === 'media' && e.target.closest('#cuts')) e.preventDefault(); });
  $('quick').addEventListener('drop', function (e) {
    if (!dragSpec || dragSpec.spec.type !== 'media' || !e.target.closest('#cuts')) return; e.preventDefault();
    var id = dragSpec.spec.id, place = dropPlace(e), ids = (db.settings.cuts || []).filter(function (x) { return x !== id; }); if (ids.length >= 12) { toast('Já são 12 atalhos. Tire um para pôr outro.', true); return; }
    ids.splice(place.at < 0 ? ids.length : place.at, 0, id); cutsSave(ids, dragCut ? '' : 'Atalho criado');
  });
  /* arrastar para reordenar o roteiro */
  ['rot', 'grid'].forEach(function (boxId) {
  $(boxId).addEventListener('dragstart', function (e) { var row = e.target.closest('[data-a="rot"]'); if (row) { dragId = row.dataset.id; row.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; } });
  $(boxId).addEventListener('dragover', function (e) { if (dragId || (dragSpec && dropPlace(e))) e.preventDefault(); });
  $(boxId).addEventListener('dragend', function () { dragId = null; renderRot.last = ''; renderBoard.last = ''; renderRot(); });
  $(boxId).addEventListener('drop', function (e) {
    if (dragSpec && !dragId) { var place = dropPlace(e); if (place) { e.preventDefault(); DS.cmd('roteiro.add', { spec: dragSpec.spec, index: dragSpec.index, at: place.at }).then(function (r) { if (r.ok) toast('Adicionado: ' + cultoName()); }); } return; }
    if (!dragId) return; e.preventDefault();
    var row = e.target.closest('[data-a="rot"]'), items = db.roteiro.slice(), from = items.findIndex(function (x) { return x.id === dragId; });
    if (from < 0) return;
    var moved = items.splice(from, 1)[0], to = row ? items.findIndex(function (x) { return x.id === row.dataset.id; }) : items.length;
    if (row && from <= to) to++;
    items.splice(to < 0 ? items.length : to, 0, moved); dragId = null; db.roteiro = items; renderRot();
    DS.cmd('roteiro.set', { items: items });
  });
  });

  setInterval(function () { var b = $('tbtn'); if (!b || !S || !S.timer) return; var left = Math.round((S.timer.end - DS.now()) / 1000), abs = Math.abs(left); b.textContent = '⏱ ' + (left < 0 ? '+' : '') + Math.floor(abs / 60) + ':' + ('0' + abs % 60).slice(-2); b.style.background = left < 0 ? '#b3261e' : ''; }, 500);

  function wordPick(i) {
    var s = sel.slides[i], hand = s.hlHand || [], all = s.hl || [];
    return s.text.split('\n').map(function (line) { return '<div>' + line.split(/\s+/).filter(Boolean).map(function (w) { var k = Stage.bare(w); return k ? '<button data-a="hl-word" data-i="' + i + '" data-w="' + k + '" class="' + (hand.indexOf(k) >= 0 ? 'on' : all.indexOf(k) >= 0 ? 'auto' : '') + '"' + (all.indexOf(k) >= 0 && hand.indexOf(k) < 0 ? ' title="Já em destaque pela lista automática do tema"' : '') + '>' + esc(w) + '</button>' : ''; }).join('') + '</div>'; }).join('');
  }
  function wordBgDlg() {
    var o = db.settings.wordBg || {}, list = db.media.filter(function (m) { return m.kind === 'image' || m.kind === 'video'; });
    var ck = function (k, label) { return '<label class="f"><input type="checkbox" data-wb="' + k + '"' + (o[k] ? ' checked' : '') + '> ' + label + '</label>'; };
    openDlg('<h3><span>Fundo por palavra</span><button class="g" data-a="close">✕</button></h3><div class="body"><p class="mu" style="line-height:1.55">Se a letra do slide tem a palavra <b>mar</b> e existe um vídeo ou imagem chamado <b>mar</b> na Mídia, ele vira o fundo desse slide. Acento, maiúscula e número no nome não contam (“Mar 2.mp4” também serve).</p>' +
      ck('on', '<b>Ligado</b>') + ck('hold', 'Manter o último fundo até aparecer outra palavra (desmarcado: volta para o fundo do tema)') + ck('bible', 'Usar também na Bíblia') +
      '<h5>Nomes na sua Mídia</h5><p class="mu">Use o ✎ para dar o nome da palavra. Para várias palavras no mesmo arquivo, separe por vírgula: <b>mar, oceano, águas</b>. Com vários arquivos da mesma palavra, eles se revezam entre as letras.</p>' +
      (list.length ? list.slice(0, 200).map(function (m) { return '<div class="row med" style="cursor:default">' + mediaThumb(m) + '<b>' + esc(m.name) + '</b><button class="g" data-a="media-rename" data-id="' + esc(m.id) + '" title="Renomear" style="opacity:1;visibility:visible">✎</button></div>'; }).join('') : '<p class="mu">Ainda não há vídeos nem imagens na Mídia.</p>') +
      '<p class="mu">Slide com tema próprio (escolhido no 🎨) não muda.</p></div>');
    watchThumbs($('modal'));
  }
  document.addEventListener('change', function (e) {
    var t = e.target, v = {};
    if (t.dataset.wb) { v[t.dataset.wb] = t.checked; DS.cmd('settings.set', { wordBg: v }).then(function () { loadDb().then(function () { renderHead(); if (sel) select(sel.spec, mark); }); }); }
    if (t.id === 'hl-words') DS.cmd('settings.set', { hlWords: t.value }).then(function () { loadDb().then(function () { if (sel) select(sel.spec, mark); }); });
  });

  /* ---------- fontes extras (Google Fonts ou arquivo) e sites de vídeos e imagens ---------- */
  var GOOGLE_FONTS = ['Roboto', 'Open Sans', 'Lato', 'Rubik', 'Ubuntu', 'Quicksand', 'Josefin Sans', 'League Spartan', 'Anton', 'Alfa Slab One', 'Bree Serif', 'Abril Fatface', 'Righteous', 'Kanit', 'Great Vibes', 'Pacifico', 'Satisfy', 'Lobster', 'Caveat', 'Sacramento'];
  function fontsDlg() {
    var mine = db.fonts || [], have = mine.map(function (f) { return f.family.toLowerCase(); }).concat(Stage.FONTS.map(function (f) { return f.toLowerCase(); }));
    var d = openDlg('<h3><span>Fontes</span><button class="g" data-a="font-back">✕</button></h3><div class="body"><h5 style="margin-top:0">Baixar do Google Fonts</h5><label class="f"><input id="gf-name" autofocus placeholder="Nome da fonte, igual ao do site (ex.: Great Vibes)" style="flex:1"><button class="p" data-a="font-google">Baixar</button><button data-a="site" data-s="gfonts" title="Abre o catálogo para você escolher; depois digite aqui o nome">Ver catálogo</button></label>' +
      '<p class="mu">Sugestões (um clique baixa):</p><div class="seg" style="flex-wrap:wrap">' + GOOGLE_FONTS.filter(function (n) { return have.indexOf(n.toLowerCase()) < 0; }).map(function (n) { return '<button data-a="font-google" data-n="' + n + '">' + n + '</button>'; }).join('') + '</div>' +
      '<h5>Importar do computador</h5><div class="tools"><button data-a="font-import">Escolher arquivos de fonte (TTF, OTF, WOFF, WOFF2)…</button></div><p class="mu">Também dá para arrastar o arquivo da fonte para a janela do programa. Se tiver o normal e o negrito, escolha os dois juntos.</p>' +
      '<h5>Minhas fontes</h5>' + (mine.length ? mine.map(function (f) { return '<div class="row" style="cursor:default"><b style="font-family:\'' + esc(f.family) + '\';font-size:20px;font-weight:500">' + esc(f.family) + ' <span style="font-weight:700">Aa Bb 123</span><span style="font:400 12px system-ui;display:block;color:var(--mute)">' + (f.source === 'google' ? 'Google Fonts' : 'importada') + '</span></b><button class="g" data-a="font-remove" data-f="' + esc(f.family) + '" title="Remover">🗑</button></div>'; }).join('') : '<p class="mu">Nenhuma ainda. As 16 fontes que já vêm no programa continuam sempre disponíveis.</p>') +
      '<p class="mu">As fontes ficam guardadas junto com os dados do programa e aparecem na lista “Fonte” dos temas.</p></div>');
    d.close = function () { setTimeout(function () { if (!dlg) themeDlg(); }, 0); };
  }
  function webDlg() {
    var site = function (key, name, note) { return '<button data-a="site" data-s="' + key + '" style="text-align:left;flex:1 1 30%"><b>' + name + '</b><span class="mu" style="display:block;font-weight:400">' + note + '</span></button>'; };
    openDlg('<h3><span>Baixar da internet</span><button class="g" data-a="close">✕</button></h3><div class="body"><input id="web-q" autofocus style="width:100%" placeholder="O que procurar? (ex.: céu, cruz, natureza, fundo abstrato) — pode deixar vazio">' +
      '<h5>Vídeos grátis</h5><div class="seg" style="flex-wrap:wrap">' + site('pexelsv', 'Pexels Vídeos', 'Fundos em vídeo, em português') + site('pixabayv', 'Pixabay Vídeos', 'Muitos fundos animados') + site('mixkit', 'Mixkit', 'Clipes curtos, sem cadastro') + site('coverr', 'Coverr', 'Vídeos de fundo') + '</div>' +
      '<h5>Imagens grátis</h5><div class="seg" style="flex-wrap:wrap">' + site('pexelsi', 'Pexels', 'Fotos') + site('pixabayi', 'Pixabay', 'Fotos e ilustrações') + site('unsplash', 'Unsplash', 'Fotos em alta qualidade') + '</div>' +
      '<h5>Canva</h5><div class="seg" style="flex-wrap:wrap">' + site('canva', 'Abrir o Canva', 'Entre na sua conta, monte a arte e use Compartilhar → Baixar') + '</div>' +
      '<p class="mu" style="line-height:1.55">O site abre numa janela do programa. Tudo o que você baixar por ela (imagem, vídeo, áudio ou o ZIP do Canva) é guardado ' + (db.settings.hasFolder ? 'na pasta da igreja, em “Baixados”,' : 'em Downloads › DS-Projetor') + ' e já aparece na aba Mídia' + ' — e entra no culto de hoje se a opção da barra de cima estiver marcada.<br>Esses sites liberam o uso gratuito, mas cada um tem a sua licença; vale conferir no próprio site. No Canva, se o botão “Continuar com o Google” for recusado nessa janela, entre com e-mail e senha — ou baixe pelo seu navegador direto para a pasta da igreja, que aparece aqui do mesmo jeito.</p></div>');
  }

  /* ---------- monitores: o que vai para cada um e o ajuste da imagem ---------- */
  function screenConf(id) { return (db.settings.screens || {})[id] || { role: 'auto', stretch: false, geo: null }; }
  function screensDlg() {
    var ds = host.displays || [], auto = { out: null, stage: null }, free = ds.filter(function (d) { return !d.operator && !d.primary && screenConf(d.id).role === 'auto'; });
    if (!ds.some(function (d) { return !d.operator && screenConf(d.id).role === 'out'; })) auto.out = free.shift();
    if (!ds.some(function (d) { return !d.operator && screenConf(d.id).role === 'stage'; })) auto.stage = free.shift();
    var rows = ds.map(function (d) {
      var c = screenConf(d.id), now = d.operator ? 'Tela do operador' : c.role === 'out' || auto.out === d ? 'Projeção' : c.role === 'stage' || auto.stage === d ? 'Palco' : 'Nada';
      return '<div class="scr' + (d.operator ? ' own' : '') + '"><div class="mon" style="aspect-ratio:' + d.bounds.width + '/' + d.bounds.height + '"><b>' + esc(d.label.replace(/^Monitor (\d+).*/, '$1')) + '</b><span>' + now + '</span></div><div class="opt"><b>' + esc(d.label) + '</b>' +
        (d.operator ? '<p class="mu">É onde está esta janela. Para projetar nele, arraste o programa para outro monitor.</p>' :
          '<label class="f"><span>O que vai</span><select data-scr-role="' + d.id + '">' + opt('auto', 'Automático (agora: ' + now.toLowerCase() + ')', c.role) + opt('out', 'Projeção', c.role) + opt('stage', 'Palco (retorno)', c.role) + opt('none', 'Nada', c.role) + '</select></label>' +
          '<label class="f"><input type="checkbox" data-scr-stretch="' + d.id + '"' + (c.stretch ? ' checked' : '') + '> Esticar a imagem para ocupar a tela toda (sem faixas pretas)</label>' +
          '<button data-a="screen-geo" data-id="' + d.id + '" data-label="' + esc(d.label) + '">📐 Posição, tamanho e cantos' + (c.geo ? ' · ajustado' : '') + '</button>') + '</div></div>';
    }).join('');
    var j = screenConf('janela');
    openDlg('<h3><span>Monitores</span><button class="g" data-a="close">✕</button></h3><div class="body">' + (ds.length ? rows : '<p class="mu">A lista de monitores só aparece no aplicativo do Windows.</p>') +
      '<div class="scr"><div class="mon" style="aspect-ratio:16/9;border-style:dashed"><b>▣</b><span>Simulação</span></div><div class="opt"><b>Janela de simulação</b><p class="mu">Aparece quando não há monitor para a projeção. Serve para treinar o ajuste.</p><button data-a="screen-geo" data-id="janela" data-label="Janela de simulação">📐 Posição, tamanho e cantos' + (j.geo ? ' · ajustado' : '') + '</button></div></div>' +
      '<p class="mu">Dá para mandar a projeção para mais de um monitor ao mesmo tempo (ex.: projetor e TV), cada um com o seu ajuste. O som sai só pelo primeiro.</p>' + blendCard(ds) + '</div>');
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.scrRole) DS.cmd('screens.set', { id: t.dataset.scrRole, role: t.value }).then(function () { loadDb().then(function () { loadHost().then(screensDlg); }); });
    if (t.dataset.scrStretch) DS.cmd('screens.set', { id: t.dataset.scrStretch, stretch: t.checked }).then(loadDb);
  });
  /* ---------- unir projetores (edge blending) ---------- */
  var bl = null;
  function blendCard(ds) {
    var b = db.settings.blend, free = ds.filter(function (d) { return !d.operator; });
    return '<div class="scr"><div class="mon" style="aspect-ratio:32/9;border-style:dashed"><b>▣▣</b><span>' + (b.on ? 'Unidos' : 'Unir') + '</span></div><div class="opt"><b>🔗 Unir projetores numa imagem só</b><p class="mu">' + (b.on ? 'Ligado com ' + b.list.length + ' projetores.' : 'Dois, três ou quatro projetores lado a lado, com a emenda dissolvida em degradê.') + (free.length < 2 && !b.on ? ' Ligue os projetores no computador, como telas estendidas, para usar.' : '') + '</p><button data-a="blend-open">' + (b.on ? 'Ajustar' : free.length < 2 ? 'Ver como funciona' : 'Configurar') + '</button></div></div>';
  }
  function blendDlg() {
    var ds = (host.displays || []).filter(function (d) { return !d.operator; }), b = JSON.parse(JSON.stringify(db.settings.blend)), demo = ds.length < 2 && !b.on;
    if (!b.list.length || demo) { b.list = (demo ? [{ id: '1', bounds: { width: 1920, height: 1080 } }, { id: '2', bounds: { width: 1920, height: 1080 } }] : ds.slice(0, 4).sort(function (x, y) { return x.bounds.x - y.bounds.x; })).map(function (d) { return { id: String(d.id), w: d.bounds.width, h: d.bounds.height, lum: 100 }; }); b = Blend.fix(b); }
    bl = { conf: b, demo: demo, ds: ds, test: '' };
    var d = openDlg('<h3><span>🔗 Unir projetores</span><button class="g" data-a="bl-back">✕</button></h3><div class="body" id="bl"></div>'); d.close = function () { blendTest(''); bl = null; };
    d.input = function (t) {
      var k = t.dataset.bl; if (!k || !bl) return; var c = bl.conf, i = +t.dataset.i, v = t.type === 'checkbox' ? t.checked : t.tagName === 'SELECT' ? t.value : Number(t.value);
      if (t.type === 'number' && (t.value === '' || !isFinite(v))) return;
      if (k === 'mon') { var j = c.list.findIndex(function (x) { return x.id === v; }), dsp = bl.ds.filter(function (x) { return String(x.id) === v; })[0]; if (j >= 0) { var keep = c.list[i]; c.list[i] = c.list[j]; c.list[j] = keep; } else if (dsp) c.list[i] = { id: v, w: dsp.bounds.width, h: dsp.bounds.height, lum: 100 }; }
      else if (k === 'lum') c.list[i].lum = v; else if (k === 'gamma' || k === 'lift' || k === 'fit') c[k] = v; else c.seams[i][k] = k === 'mid' ? v / 100 : v;
      Array.prototype.forEach.call(document.querySelectorAll('[data-bl="' + k + '"]' + (t.dataset.i != null ? '[data-i="' + t.dataset.i + '"]' : '')), function (n) { if (n !== t) n.value = t.value; });
      if (k === 'mon') blendForm(); blendDraw(); blendSend();
    };
    blendForm(); blendDraw();
  }
  function blendSend() { if (!bl || bl.demo || !bl.conf.on || blendSend.t) return; blendSend.t = setTimeout(function () { blendSend.t = 0; if (bl) DS.cmd('blend.set', bl.conf); }, 60); }
  function blendTest(kind) { if (!bl || bl.demo) return; bl.test = kind; DS.cmd('blend.test', { kind: kind }); }
  function blendForm() {
    var c = bl.conf, num = function (k, i, label, v, min, max, step, unit, tip) { return '<label class="f" title="' + (tip || '') + '"><span>' + label + '</span><input type="range" data-bl="' + k + '" data-i="' + i + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '"><input type="number" data-bl="' + k + '" data-i="' + i + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + v + '" style="flex:0 0 76px"><span class="mu" style="flex:0 0 18px">' + unit + '</span></label>'; };
    var test = [['', 'Culto normal'], ['align', '1. Alinhar'], ['white', '2. Branco'], ['gray', 'Cinza'], ['black', '3. Preto']];
    $('bl').innerHTML = (bl.demo ? '<p class="mu" style="line-height:1.55">Só há uma tela livre agora, então isto é uma <b>demonstração</b>: nada muda na projeção.</p>' : '<div class="fixip ' + (c.on ? 'ok' : '') + '"><div><b>' + (c.on ? 'Projetores unidos' : 'Ainda separados') + '</b><p class="mu">' + ('A <b>Projeção</b> precisa estar ligada no topo. O som sai só por um deles.') + '</p></div><button class="' + (c.on ? '' : 'p') + '" data-a="bl-on">' + (c.on ? 'Separar' : 'Unir agora') + '</button></div>') +
      '<canvas id="bl-draw" width="880" height="190"></canvas>' +
      (c.on ? '<h5>Imagem de teste nos projetores</h5><div class="seg">' + test.map(function (x) { return '<button data-a="bl-test" data-k="' + x[0] + '" class="' + (bl.test === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div><p class="mu" id="bl-tip" style="line-height:1.55">' + blendTip() + '</p>' : '') +
      '<h5>Projetores, da esquerda para a direita</h5>' + c.list.map(function (p, i) { return '<div class="blp"><b>' + (i + 1) + '</b>' + (bl.demo ? '<span style="flex:1">Projetor ' + (i + 1) + '</span>' : '<select data-bl="mon" data-i="' + i + '" style="flex:1">' + bl.ds.map(function (d) { return opt(String(d.id), d.label, p.id); }).join('') + (bl.ds.some(function (d) { return String(d.id) === p.id; }) ? '' : opt(p.id, 'Desligado agora', p.id)) + '</select><button data-a="bl-geo" data-i="' + i + '">📐 Cantos</button>') + (c.list.length > 2 ? '<button class="g" data-a="bl-del" data-i="' + i + '" title="Tirar">✕</button>' : '') + '</div>' + num('lum', i, 'Brilho', p.lum, 20, 100, 1, '%', 'Baixe no projetor mais forte até igualar os dois'); }).join('') +
      (c.list.length < 4 && (bl.demo || bl.ds.length > c.list.length) ? '<button data-a="bl-add">＋ Mais um projetor</button>' : '') +
      c.seams.map(function (s, i) { return '<h5>Emenda entre ' + (i + 1) + ' e ' + (i + 2) + '</h5>' + num('size', i, 'Largura do fader', s.size, 0, 60, 0.1, '%', 'Quanto um projetor entra por cima do outro') + num('curve', i, 'Curva do fader', s.curve, 0.5, 4, 0.05, '', 'Mais alto: passa de um para o outro mais rápido no meio') + num('mid', i, 'Luz no meio', Math.round(s.mid * 100), 20, 80, 1, '%', 'Suba se o meio da emenda estiver escuro; baixe se estiver claro'); }).join('') +
      '<h5>Geral</h5>' + num('gamma', 0, 'Gama do projetor', c.gamma, 1, 3.2, 0.05, '', 'Quase sempre 2,2') + num('lift', 0, 'Compensar o preto', c.lift, 0, 20, 0.2, '%', 'Clareia de leve fora da emenda, para o preto ficar igual') + '<label class="f"><span>Fotos e vídeos</span><select data-bl="fit" style="flex:1">' + opt('contain', 'Inteiros, no meio da imagem larga', c.fit) + opt('cover', 'Preencher tudo (corta em cima e embaixo)', c.fit) + '</select></label>';
  }
  function blendTip() { return { '': 'Mostrando o que estiver no ar.', align: 'Cada projetor mostra a mesma grade, um em vermelho e outro em ciano. Mova os projetores, ajuste a <b>Largura do fader</b> e os <b>Cantos</b> até as linhas da emenda ficarem brancas, uma em cima da outra.', white: 'Tudo branco. Mexa em <b>Luz no meio</b> e <b>Curva</b> até a emenda sumir. Se um projetor for mais forte, baixe o <b>Brilho</b> dele.', gray: 'Confira no cinza. Se a emenda aparecer aqui e não no branco, mexa na <b>Gama</b>.', black: 'Com a sala escura, suba <b>Compensar o preto</b> até a faixa mais clara da emenda sumir.' }[bl.test]; }
  /** Desenho da imagem larga e, embaixo, a luz de cada projetor e a soma: reta é emenda perfeita na conta. */
  function blendDraw() {
    var c = $('bl-draw'); if (!c || !bl) return; var x = c.getContext('2d'), L = Blend.layout(bl.conf), k = Math.min((c.width - 20) / L.total, 105), x0 = (c.width - L.total * k) / 2, cols = ['255,90,90', '0,200,230', '255,200,60', '140,220,110'], n, sum, y0 = 178, high = 52;
    x.clearRect(0, 0, c.width, c.height); x.font = '700 26px system-ui'; x.textAlign = 'center';
    L.parts.forEach(function (p, i) { x.fillStyle = 'rgba(' + cols[i] + ',.28)'; x.fillRect(x0 + p.x * k, 4, p.w * k, k); x.strokeStyle = 'rgb(' + cols[i] + ')'; x.lineWidth = 2; x.strokeRect(x0 + p.x * k, 4, p.w * k, k); x.fillStyle = '#fff'; x.fillText(i + 1, x0 + (p.x + (p.left + p.w - p.right) / 2) * k, 4 + k / 2 + 9); });
    var at = function (p, i, u) { if (u < p.x || u > p.x + p.w) return 0; var f = 1; if (p.left && u < p.x + p.left) f = Blend.light((u - p.x) / p.left, bl.conf.seams[i - 1]); if (p.right && u > p.x + p.w - p.right) f *= Blend.light((p.x + p.w - u) / p.right, bl.conf.seams[i]); return f * bl.conf.list[i].lum / 100; };
    L.parts.forEach(function (p, i) { x.beginPath(); x.strokeStyle = 'rgb(' + cols[i] + ')'; for (n = 0; n <= p.w * k; n++) { var u = p.x + n / k, y = y0 - at(p, i, u) * high; if (n) x.lineTo(x0 + u * k, y); else x.moveTo(x0 + u * k, y); } x.stroke(); });
    x.beginPath(); x.strokeStyle = '#fff'; x.setLineDash([5, 4]); for (n = 0; n <= L.total * k; n++) { sum = 0; L.parts.forEach(function (p, i) { sum += at(p, i, n / k); }); if (n) x.lineTo(x0 + n, y0 - sum * high - 3); else x.moveTo(x0 + n, y0 - sum * high - 3); } x.stroke(); x.setLineDash([]);
  }
  /** "No ar" acompanha o formato da imagem unida. */
  function blendPreview() { var L = S.blend ? Blend.layout(S.blend) : null, box = $('pvlive'); box.style.aspectRatio = L ? L.total : ''; liveStage.size(L ? 1080 * L.total : 1920, false); }
  var geoState = null, CORNERS = ['↖ Cima esquerda', '↗ Cima direita', '↘ Baixo direita', '↙ Baixo esquerda'];
  function geoBlank() { return { w: 100, h: 100, x: 0, y: 0, c: [[0, 0], [0, 0], [0, 0], [0, 0]] }; }
  function geoSend() { if (geoSend.t) return; geoSend.t = setTimeout(function () { geoSend.t = 0; if (!geoState) return; var g = geoState.geo, blank = JSON.stringify(g) === JSON.stringify(geoBlank()); DS.cmd('screens.set', { id: geoState.id, geo: blank ? null : g }); }, 40); }
  function geoNudge(dx, dy, step) { var g = geoState.geo, k = geoState.corner; if (k < 0) { g.x = Math.round((g.x + dx * step) * 100) / 100; g.y = Math.round((g.y + dy * step) * 100) / 100; } else { g.c[k][0] = Math.round((g.c[k][0] + dx * step) * 100) / 100; g.c[k][1] = Math.round((g.c[k][1] + dy * step) * 100) / 100; } geoSend(); geoPaint(); }
  function geoPaint() {
    var g = geoState.geo, box = $('geo'); if (!box) return;
    var num = function (id, label, v, min, max) { return '<label class="f"><span>' + label + '</span><input type="range" data-geo="' + id + '" min="' + min + '" max="' + max + '" step="0.1" value="' + v + '"><input type="number" data-geo="' + id + '" min="' + min + '" max="' + max + '" step="0.1" value="' + v + '" style="flex:0 0 76px"><span class="mu">%</span></label>'; };
    // Miniatura: a tela em cinza e, por cima, o contorno da imagem ajustada.
    var P = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (p, i) { var w = g.w / 100, h = g.h / 100; return [((1 - w) / 2 + g.x / 100 + p[0] * w + g.c[i][0] / 100) * 160 + 40, ((1 - h) / 2 + g.y / 100 + p[1] * h + g.c[i][1] / 100) * 90 + 30]; });
    var svg = '<svg id="geo-map" viewBox="0 0 240 150"><title>Segure um canto com o mouse e arraste</title><rect x="40" y="30" width="160" height="90" fill="#000" stroke="#777"/><polygon points="' + P.map(function (p) { return p.join(','); }).join(' ') + '" fill="rgba(80,160,255,.35)" stroke="#6ab0ff" stroke-width="1.5" data-grab="-1"/>' + P.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (geoState.corner === i ? 5 : 3.5) + '" fill="' + (geoState.corner === i ? '#ffd400' : '#fff') + '"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="13" fill="transparent" data-grab="' + i + '"/>'; }).join('') + '</svg>';
    var k = geoState.corner, cur = k < 0 ? [g.x, g.y] : g.c[k];
    box.innerHTML = '<div style="display:flex;gap:14px;align-items:center">' + svg + '<div style="flex:1;min-width:0">' + num('w', 'Largura', g.w, 10, 200) + num('h', 'Altura', g.h, 10, 200) + num('x', 'Horizontal', g.x, -100, 100) + num('y', 'Vertical', g.y, -100, 100) + '</div></div>' +
      '<h5>Canto por canto</h5><div class="voices"><button data-a="geo-corner" data-c="-1" class="' + (k < 0 ? 'on' : '') + '">✥ Imagem inteira</button>' + CORNERS.map(function (name, i) { return '<button data-a="geo-corner" data-c="' + i + '" class="' + (k === i ? 'on' : '') + '">' + name + '</button>'; }).join('') + '</div>' +
      '<div style="display:flex;gap:14px;align-items:center;margin-top:10px"><div class="pad"><button data-a="geo-nudge" data-x="0" data-y="-1" style="grid-area:u">▲</button><button data-a="geo-nudge" data-x="-1" data-y="0" style="grid-area:l">◀</button><button data-a="geo-nudge" data-x="1" data-y="0" style="grid-area:r">▶</button><button data-a="geo-nudge" data-x="0" data-y="1" style="grid-area:d">▼</button></div><div style="flex:1"><b>' + (k < 0 ? 'Imagem inteira' : CORNERS[k]) + '</b>: ' + cur[0].toFixed(1) + '% na horizontal, ' + cur[1].toFixed(1) + '% na vertical<p class="mu" style="margin:4px 0 0"><b>Mouse:</b> segure um canto no desenho e arraste; segurando no meio, move a imagem inteira. Com Shift, anda devagar para o ajuste fino.<br><b>Teclado:</b> as setas movem 0,1 por vez; com Shift, 1.</p></div></div>' +
      '<div class="tools" style="display:flex;gap:8px;margin-top:12px"><button data-a="geo-test" class="' + (geoState.test ? 'on' : '') + '">▦ Tela de teste na projeção</button><button data-a="geo-reset">Zerar ajuste</button><span style="flex:1"></span><button class="p" data-a="geo-back">Pronto</button></div>';
  }
  /** Arrastar no desenho: um canto (0 a 3) ou a imagem inteira (-1). A projeção acompanha enquanto o mouse anda. */
  document.addEventListener('pointerdown', function (e) {
    var grab = geoState && e.button === 0 && e.target.dataset && e.target.dataset.grab, map = $('geo-map'); if (!grab || !map) return;
    e.preventDefault(); if (document.activeElement) document.activeElement.blur();
    var k = +grab, g = geoState.geo, unit = 240 / map.getBoundingClientRect().width, last = [e.clientX, e.clientY], raw = k < 0 ? [g.x, g.y] : g.c[k].slice(), max = k < 0 ? 100 : 60;
    if (geoState.corner !== k) { geoState.corner = k; if (geoState.test) DS.cmd('screens.test', { id: geoState.id, corner: k }); geoPaint(); }
    document.documentElement.classList.add('grabbing');
    var move = function (ev) {
      if (!geoState) { up(); return; }
      var slow = ev.shiftKey ? 0.1 : 1;
      raw[0] += (ev.clientX - last[0]) * unit / 160 * 100 * slow; raw[1] += (ev.clientY - last[1]) * unit / 90 * 100 * slow; last = [ev.clientX, ev.clientY];
      // Perto do zero, encaixa sozinho no lugar original (menos no ajuste fino).
      var v = raw.map(function (n) { n = Math.max(-max, Math.min(max, n)); return !ev.shiftKey && Math.abs(n) < 0.5 ? 0 : Math.round(n * 10) / 10; });
      if (k < 0) { g.x = v[0]; g.y = v[1]; } else g.c[k] = v;
      geoSend(); geoPaint();
    }, up = function () { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up); document.documentElement.classList.remove('grabbing'); };
    document.addEventListener('pointermove', move); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
  function geoDlg(id, label) {
    var c = screenConf(id); geoState = { id: String(id), geo: c.geo ? JSON.parse(JSON.stringify(c.geo)) : geoBlank(), corner: -1, test: true };
    DS.cmd('screens.test', { id: geoState.id });
    var d = openDlg('<h3><span>Ajuste · ' + esc(label) + '</span><button class="g" data-a="geo-back">✕</button></h3><div class="body" id="geo"></div>');
    d.close = function () { DS.cmd('screens.test', { id: '' }); if (bl) blendTest(''); bl = null; geoState = null; loadDb(); };
    geoPaint();
  }
  document.addEventListener('input', function (e) {
    var key = e.target.dataset && e.target.dataset.geo; if (!key || !geoState) return;
    var v = Number(e.target.value); if (!isFinite(v)) return; geoState.geo[key] = v; geoSend();
    Array.prototype.forEach.call(document.querySelectorAll('[data-geo="' + key + '"]'), function (n) { if (n !== e.target) n.value = v; });
    var poly = document.querySelector('#geo svg'); if (poly && e.target.type === 'range') { clearTimeout(geoPaint.t); geoPaint.t = setTimeout(function () { if (document.activeElement && document.activeElement.type !== 'number') geoPaint(); }, 250); }
  });
  document.addEventListener('keydown', function (e) {
    if (!geoState || !$('geo') || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'range') return;
    var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.target.blur && e.target.type === 'range') e.target.blur(); geoNudge(d[0], d[1], e.shiftKey ? 1 : 0.1);
  }, true);

  /* ---------- painéis com largura ajustável: arraste a divisória; duplo clique volta ao padrão ---------- */
  (function () {
    var cols = $('cols'), root = document.documentElement, saved = {};
    try { saved = JSON.parse(localStorage.getItem('ds-paineis') || '{}') || {}; } catch (e) { saved = {}; }
    function apply() {
      var total = cols.clientWidth || window.innerWidth, room = Math.max(0, total - 380);
      ['lw', 'rw'].forEach(function (k) { var v = Number(saved[k]); if (v > 0) root.style.setProperty('--' + k, Math.round(Math.max(200, Math.min(v, room - 200, 900))) + 'px'); else root.style.removeProperty('--' + k); });
    }
    function store() { try { localStorage.setItem('ds-paineis', JSON.stringify(saved)); } catch (e) { /* sem onde guardar: vale só até fechar */ } }
    [['l', 'lw'], ['r', 'rw']].forEach(function (side) {
      var bar = document.createElement('div'); bar.className = 'split ' + side[0]; bar.title = 'Arraste para mudar a largura · duplo clique volta ao padrão'; cols.appendChild(bar);
      bar.addEventListener('pointerdown', function (e) {
        e.preventDefault(); bar.setPointerCapture(e.pointerId); bar.classList.add('drag'); root.classList.add('resizing');
        var box = cols.getBoundingClientRect(), other = side[1] === 'lw' ? $('right').offsetWidth : $('lib').offsetWidth;
        function move(ev) { var w = side[1] === 'lw' ? ev.clientX - box.left : box.right - ev.clientX; saved[side[1]] = Math.max(200, Math.min(w, box.width - other - 380, 900)); apply(); }
        function up() { bar.removeEventListener('pointermove', move); bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', up); bar.classList.remove('drag'); root.classList.remove('resizing'); store(); window.dispatchEvent(new Event('resize')); }
        bar.addEventListener('pointermove', move); bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
      });
      bar.addEventListener('dblclick', function () { delete saved[side[1]]; apply(); store(); window.dispatchEvent(new Event('resize')); });
    });
    apply(); window.addEventListener('resize', apply);
  })();

  /* ---------- arrastar e soltar arquivos na janela ---------- */
  var MEDIA_EXT = /\.(png|apng|jpe?g|jfif|gif|webp|bmp|avif|svg|ico|mp4|webm|mkv|mov|m4v|avi|ogv|mp3|wav|ogg|m4a|flac|aac)$/i;
  function dropFiles(files, place) {
    // Soltou em cima da lista do culto ou dos atalhos: guarda no programa e já coloca ali.
    if (place) {
      var of = function (re) { return files.filter(function (f) { return re.test(f.name); }); }, where = function (f) { return window.dsNative ? window.dsNative.pathOf(f) : ''; }, med = of(MEDIA_EXT).map(where).filter(Boolean), pd = of(/\.pdf$/i), pp = of(/\.(pptx?|pps|ppsx|pptm|odp)$/i).map(where).filter(Boolean), at = place.at;
      if (of(MEDIA_EXT).length && !med.length) { toast('Arrastar imagens e vídeos só funciona no computador da projeção.', true); return; }
      if (med.length || (place.culto && (pd.length || pp.length))) {
        if (med.length) toast('Guardando no programa…');
        (med.length ? DS.cmd('media.add', { paths: med }) : Promise.resolve({ ok: true, ids: [] })).then(function (r) {
          if (!r.ok) return; if (r.warn) toast(r.warn, true);
          if (place.cuts) { var ids = (db.settings.cuts || []).slice(); r.ids = r.ids.filter(function (id) { return ids.indexOf(id) < 0; }); ids.splice.apply(ids, [at < 0 ? ids.length : at, 0].concat(r.ids)); return cutsSave(ids, ids.length > 12 ? 'Cabem 12 atalhos; os que sobraram ficaram na Mídia.' : 'Atalho criado'); }
          var chain = Promise.resolve(); r.ids.forEach(function (id) { chain = chain.then(function () { return DS.cmd('roteiro.add', { spec: { type: 'media', id: id }, at: at }); }).then(function () { if (at >= 0) at++; }); });
          return chain.then(function () { if (pp.length) attachPpt(pp, at); if (pd.length) addPdfs(pd, true, true); return loadDb(); }).then(function () { renderRot(); if (r.ids.length && !r.warn) toast(added(r) + ' · em ' + cultoName()); });
        });
        files = files.filter(function (f) { return !MEDIA_EXT.test(f.name) && !(place.culto && /\.(pdf|pptx?|pps|ppsx|pptm|odp)$/i.test(f.name)); }); if (!files.length) return;
      }
    }
    var paths = [], texts = [], ppt = '', ppts = [], fontFiles = [], pdfs = files.filter(function (f) { return /\.pdf$/i.test(f.name); });
    if (pdfs.length) { addPdfs(pdfs, $('qculto') && $('qculto').checked); if (pdfs.length === files.length) return; }
    files.forEach(function (f) { var p = window.dsNative ? window.dsNative.pathOf(f) : ''; if (MEDIA_EXT.test(f.name)) { if (p) paths.push(p); } else if (/\.(ttf|otf|woff2?)$/i.test(f.name)) { if (p) fontFiles.push(p); } else if (/\.(txt|json)$/i.test(f.name)) texts.push(f); else if (/\.(pptx?|pps|ppsx|pptm|odp)$/i.test(f.name) && p) { ppt = p; ppts.push(p); } });
    if (fontFiles.length) DS.cmd('fonts.import', { paths: fontFiles }).then(function (r) { if (r.ok && r.added.length) { toast('Fonte importada: ' + r.added.join(', ')); loadDb(); } });
    if (!paths.length && !texts.length && !ppt && !fontFiles.length) { toast(window.dsNative ? 'Esse tipo de arquivo eu não sei usar.' : 'Arrastar imagens e vídeos só funciona no computador da projeção.', true); return; }
    var culto = $('qculto') && $('qculto').checked;
    if (paths.length) DS.cmd('media.add', { paths: paths }).then(function (r) { if (!r.ok || !r.ids) return; var chain = Promise.resolve(); if (culto) r.ids.forEach(function (id) { chain = chain.then(function () { return DS.cmd('roteiro.add', { spec: { type: 'media', id: id } }); }); }); chain.then(function () { quickAdded(r.ids); }); });
    if (texts.length) { var total = 0, chain2 = Promise.resolve(); texts.forEach(function (f) { chain2 = chain2.then(function () { return readText(f); }).then(function (text) { return DS.cmd('songs.import', { text: text, name: f.name, split: newSplit() }); }).then(function (r) { total += r.added || 0; }); }); chain2.then(function () { toast(total ? total + ' música(s) importada(s)' : 'Nenhuma música nova nesses arquivos.', !total); if (total) { tab = 'songs'; renderTabs(); loadDb().then(renderPanel); } }); }
    if (ppts.length && onBoard()) attachPpt(ppts);
    else if (ppt) DS.cmd('ppt.open', { path: ppt }).then(function () { tab = 'ppt'; renderTabs(); renderPanel(); });
  }
  var dragDepth = 0;
  document.addEventListener('dragenter', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) { dragDepth++; document.documentElement.classList.add('dropping'); } });
  document.addEventListener('dragleave', function () { dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) document.documentElement.classList.remove('dropping'); });
  document.addEventListener('dragover', function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types, 'Files') >= 0) e.preventDefault(); });
  document.addEventListener('drop', function (e) { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); dragDepth = 0; document.documentElement.classList.remove('dropping'); dropFiles(Array.prototype.slice.call(e.dataTransfer.files), dropPlace(e)); });

  /* ---------- início ---------- */
  function auth() {
    return DS.get('/api/auth?k=' + encodeURIComponent(DS.key())).then(function (r) {
      local = !!r.local;
      if (r.ok) return;
      var pin = prompt('Senha do controle (aparece no computador da projeção, em "Celular e telas"):') || '';
      DS.key(pin.trim()); return auth();
    });
  }
  auth().then(function () { return Promise.all([loadDb(), local ? loadHost() : null]); }).then(function () {
    renderHead(); renderQuick(); renderTabs(); renderPanel();
    if (local && db.build > db.seenBuild) setTimeout(function () { newsDlg(false); }, 900);
    DS.connect(function (s) {
      // Projetou com a lista grande aberta: ela continua aberta; o item só fica marcado NO AR.
      var before = S, keep = !!before && onBoard(); S = s; if (!before || before.caption.on !== s.caption.on) renderHead(); if (JSON.stringify(before && before.blend) !== JSON.stringify(s.blend)) blendPreview();
      // Se o item no ar mudou por outro aparelho (celular), acompanha no meio da tela.
      if (!keep && s.deck && (!before || !before.deck || before.deck.id !== s.deck.id) && (!sel || sel.id !== s.deck.id) && !typing()) { sel = s.deck; mark = -1; if (s.deck.type === 'bible') bibleBook = s.deck.spec.b; bibleNav = ''; renderPanelMarks(); }
      else if (sel && s.deck && sel.id === s.deck.id) sel = s.deck;
      renderState();
    }, function (name) {
      loadDb().then(function () {
        if (name === 'cultos') { renderRot(); return; }
        if (onBoard() && (name === 'media' || name === 'sounds')) renderMid();
        if (name === 'sounds') return;
        if (name === 'alerts') return;
        if (name === 'pdfs') { if ($('pdfs')) $('pdfs').innerHTML = pdfRows(); return; }
        if (name === 'presets' && tab === 'ppt' && !typing()) renderPanel();
        if (name === 'settings' || name === 'media') renderCuts();
        if (name === 'settings') { renderStageBox(); renderHead(); if (tab === 'bible' && !typing()) renderPanel(); }
        else if (name === 'roteiro') renderRot();
        else if (name === 'media') { if (tab === 'media') renderList(); }
        else if (name === 'fonts') { /* a lista de fontes já veio no loadDb */ }
        else if (name === 'raffle') { if (tab === 'raffle') renderLive(); }
        else if (name === 'themes') { /* o deck no ar já chega atualizado */ }
        else if (name === 'presets' || name === 'styles') { if (sel && !dlg) select(sel.spec, mark); }
        else if (tab === 'bible' && name === 'bibles') renderPanel();
        else renderList();
      });
    }, function (data) {
      if (data.type === 'safe' && local) { toast('Da última vez o programa travou ao abrir. Abri com a projeção desligada; ligue no botão “Projeção” quando quiser.', true); return; }
      if (data.type === 'backup') { if ($('bk-text')) { $('bk-text').textContent = data.text + '… ' + data.pct + '%'; $('bk-bar').style.width = data.pct + '%'; } return; }
      if (data.type === 'stream' || data.type === 'note') { toast(data.text, data.bad); return; }
      if (data.type === 'downloading' && local) { toast('Baixando ' + data.name + '…'); return; }
      if (data.type === 'download' && local) {
        if (data.refused) { toast('“' + data.refused + '” não é imagem, vídeo nem áudio; não baixei.', true); return; }
        if (data.failed) { toast('O download de ' + data.failed + ' não terminou.', true); return; }
        var ids = data.ids || [], chain = Promise.resolve();
        if ($('qculto') && $('qculto').checked) ids.forEach(function (id) { chain = chain.then(function () { return DS.cmd('roteiro.add', { spec: { type: 'media', id: id } }); }); });
        chain.then(function () { toast('Baixado: ' + (data.names || []).join(', ')); loadDb().then(function () { if (ids.length) quickAdded(ids); }); });
        return;
      }
      if (data.type === 'update' && local) { loadHost().then(renderHead); toast('Versão ' + data.build + ' baixada. Vale na próxima vez que o programa abrir.'); return; } if (data.type === 'lyrics' && local) { closeDlg(); songDlg({ id: '', title: data.title, artist: data.artist, text: data.text, split: newSplit() }); toast('Letra trazida da internet. Confira e salve.'); } });
  });
})();
