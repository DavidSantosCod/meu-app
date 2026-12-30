/* Ligação das páginas com o programa: estado ao vivo, comandos e utilidades pequenas. */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var key = params.get('k') || '';
  try { if (key) localStorage.setItem('ds-k', key); else key = localStorage.getItem('ds-k') || ''; } catch (e) { /* sem armazenamento */ }
  var DS = window.DS = {
    params: params, state: null, offset: 0,
    key: function (value) { if (value != null) { key = String(value); try { localStorage.setItem('ds-k', key); } catch (e) { /* ok */ } } return key; },
    esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); },
    plain: function (s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); },
    get: function (url) { return fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }); },
    cmd: function (name, args) {
      return fetch('/api/cmd', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name, args: args || {}, k: key }) })
        .then(function (r) { return r.json(); })
        .then(function (result) { if (result && result.error && DS.onError) DS.onError(result.error); return result || {}; })
        .catch(function () { if (DS.onError) DS.onError('Sem ligação com o computador da projeção.'); return { error: 'offline' }; });
    },
    /** Hora do computador da projeção, para todos os aparelhos animarem juntos. */
    now: function () { return Date.now() + DS.offset; },
    connect: function (onState, onDb, onPush) {
      var source = new EventSource('/api/events');
      source.addEventListener('state', function (event) { var s = JSON.parse(event.data); DS.offset = s.now - Date.now(); DS.state = s; DS.fonts(s.fontsRev); onState(s); });
      source.addEventListener('db', function (event) { if (onDb) onDb(JSON.parse(event.data).name); });
      source.addEventListener('push', function (event) { if (onPush) onPush(JSON.parse(event.data)); });
      source.onopen = function () { document.documentElement.classList.remove('offline'); };
      source.onerror = function () { document.documentElement.classList.add('offline'); };
      return source;
    },
    /** Carrega (ou recarrega) as fontes extras: baixadas do Google Fonts ou importadas. */
    fonts: function (rev) {
      if (!rev || rev === DS.fontsRev) return; DS.fontsRev = rev;
      var link = document.getElementById('fontes-extra'); if (!link) { link = document.createElement('link'); link.id = 'fontes-extra'; link.rel = 'stylesheet'; document.head.appendChild(link); }
      link.href = '/fontes.css?r=' + rev;
    },
    current: function (s) { return s && s.deck && s.deck.slides[s.index] || null; },
    next: function (s) { return s && s.deck && s.deck.slides[s.intro ? s.intro.at : s.resume && s.index === s.resume.end ? s.resume.at : s.index + 1] || null; },
    /** matrix3d que leva o retângulo w×h (origem no canto de cima à esquerda) para os quatro cantos dados: ↖ ↗ ↘ ↙. */
    pin: function (w, h, d) {
      var src = [[0, 0], [w, 0], [w, h], [0, h]], A = [], i, j, k;
      for (i = 0; i < 4; i++) { var x = src[i][0], y = src[i][1], u = d[i][0], v = d[i][1]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u]); A.push([0, 0, 0, x, y, 1, -v * x, -v * y, v]); }
      for (i = 0; i < 8; i++) {
        var p = i; for (j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
        if (Math.abs(A[p][i]) < 1e-9) return '';
        var t = A[i]; A[i] = A[p]; A[p] = t;
        for (j = 0; j < 8; j++) if (j !== i) { var f = A[j][i] / A[i][i]; for (k = i; k < 9; k++) A[j][k] -= f * A[i][k]; }
      }
      var m = A.map(function (row, n) { return row[8] / row[n]; });
      return 'matrix3d(' + [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, 1].join(',') + ')';
    },
  };
})();
