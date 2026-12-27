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
      source.addEventListener('state', function (event) { var s = JSON.parse(event.data); DS.offset = s.now - Date.now(); DS.state = s; onState(s); });
      source.addEventListener('db', function (event) { if (onDb) onDb(JSON.parse(event.data).name); });
      source.addEventListener('push', function (event) { if (onPush) onPush(JSON.parse(event.data)); });
      source.onopen = function () { document.documentElement.classList.remove('offline'); };
      source.onerror = function () { document.documentElement.classList.add('offline'); };
      return source;
    },
    current: function (s) { return s && s.deck && s.deck.slides[s.index] || null; },
    next: function (s) { return s && s.deck && s.deck.slides[s.index + 1] || null; },
  };
})();
