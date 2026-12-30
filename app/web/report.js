'use strict';
/* Resumo do culto: monta o texto para o WhatsApp a partir do histórico. Sem tela aqui, só as contas e o texto. */
(function () {
  var OPEN = [
    'A paz do Senhor, amados irmãos! 🙏\nSegue o resumo do nosso culto, com os louvores e as leituras, para continuarmos meditando em casa no que Deus falou conosco.',
    'Paz do Senhor, igreja! 🙌\nTivemos mais um momento precioso na presença de Deus. Compartilhamos aqui tudo o que foi cantado e lido, para você relembrar e meditar.',
    'Graça e paz, queridos irmãos! ✨\nPara quem esteve conosco e para quem não pôde vir, aqui está o resumo do que vivemos neste culto.'
  ];
  var CLOSE = [
    'Agradecemos a cada irmão e irmã que esteve presente e louvou ao Senhor conosco. Que Deus abençoe a sua casa e a sua semana. Esperamos você no próximo culto! 💙',
    'Obrigado, irmãos, pela presença, pelas orações e pela comunhão. Que a Palavra ministrada permaneça em nossos corações. Até o próximo culto! 🙏',
    'Nossa gratidão a todos que participaram, serviram e adoraram conosco. Que o Senhor os abençoe e os guarde. Convide alguém e venha estar conosco no próximo culto! ✨'
  ];
  /** [16,17,18,20] vira "16-18, 20". */
  function ranges(list) {
    var v = (list || []).slice().sort(function (a, b) { return a - b; }), out = [], i = 0;
    while (i < v.length) { var j = i; while (j + 1 < v.length && v[j + 1] <= v[j] + 1) j++; out.push(v[i] === v[j] ? '' + v[i] : v[i] + '-' + v[j]); i = j + 1; }
    return out.join(', ');
  }
  function refOf(x) { var r = ranges(x.verses); return x.title + (r ? ':' + r : ''); }
  function longDate(date) { var p = date.split('-'); return new Date(+p[0], p[1] - 1, +p[2], 12).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  /** r: { name, date, open, close, sign, title, preacher, items:[{type,title,artist,verses,role}] }; role: '' não entra, 'in', 'intro', 'main', 'other'. */
  function build(r) {
    var pick = function (type, role) { return r.items.filter(function (x) { return x.type === type && x.role === role; }); }, out = [], block = function (head, lines) { if (lines.length) out.push('*' + head + '*\n' + lines.join('\n')); };
    out.push('*RESUMO DO CULTO*\n' + (r.name ? '*' + r.name + '*\n' : '') + longDate(r.date));
    if (r.open.trim()) out.push(r.open.trim());
    block('🎵 Louvores', pick('song', 'in').map(function (x) { return '• ' + x.title + (x.artist ? ' (' + x.artist + ')' : ''); }));
    block('📖 Harpa Cristã', pick('hymn', 'in').map(function (x) { return '• Hino ' + x.title; }));
    block('📜 Leitura introdutória', pick('bible', 'intro').map(function (x) { return '• ' + refOf(x); }));
    var main = pick('bible', 'main').map(refOf), other = pick('bible', 'other').map(refOf), word = [];
    if (r.title.trim()) word.push('Tema: ' + r.title.trim());
    if (main.length) word.push('Texto base: ' + main.join('; '));
    if (r.preacher.trim()) word.push('Ministração: ' + r.preacher.trim());
    if (other.length) word.push('Outras passagens: ' + other.join('; '));
    block('✝️ Palavra central', word);
    if (r.close.trim()) out.push(r.close.trim());
    if (r.sign.trim()) out.push('_' + r.sign.trim() + '_');
    return out.join('\n\n');
  }
  window.Report = { OPEN: OPEN, CLOSE: CLOSE, ranges: ranges, refOf: refOf, longDate: longDate, build: build };
})();
