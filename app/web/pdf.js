/* PDF como apresentação: cada página vira uma imagem (feita aqui, pelo pdf.js da Mozilla) e é guardada no programa. */
(function () {
  'use strict';
  var lib = null;
  function load() {
    if (!lib) lib = import('/pdfjs/pdf.min.mjs').then(function (m) { m.GlobalWorkerOptions.workerSrc = '/pdfjs/pdf.worker.min.mjs'; return m; });
    return lib;
  }
  function send(id, n, small, blob) {
    return fetch('/api/pdf?id=' + id + '&n=' + n + (small ? '&s=1' : ''), { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'X-DS-Key': DS.key() }, body: blob }).then(function (r) { return r.json(); }).then(function (r) { if (!r.ok) throw new Error(r.error || 'Não consegui guardar a página.'); });
  }
  // Sem canvas.toBlob: com a janela minimizada o navegador adia esse trabalho e a preparação pararia no meio.
  function jpeg(canvas, q) { var bin = atob(canvas.toDataURL('image/jpeg', q).split(',')[1]), out = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return new Blob([out], { type: 'image/jpeg' }); }
  /** Lê o arquivo, guarda as páginas e devolve {id, pages}. `progress(n, total)` avisa a cada página. */
  window.DSPdf = {
    add: async function (file, progress) {
      var pdfjs = await load(), doc, id = '', bytes = await file.arrayBuffer(), print = '', made;
      // O mesmo PDF já guardado: usa o que está lá, sem preparar de novo.
      try { print = Array.prototype.map.call(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); } catch (e) { print = ''; }
      if (print) { made = await DS.cmd('pdf.new', { print: print }); if (made.same) return { id: made.id, pages: made.pages, same: true }; }
      try { doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), cMapUrl: '/pdfjs/cmaps/', cMapPacked: true, standardFontDataUrl: '/pdfjs/standard_fonts/', isEvalSupported: false }).promise; } catch (e) {
        throw new Error(e && e.name === 'PasswordException' ? 'Este PDF tem senha. Salve uma cópia sem senha e tente de novo.' : 'Não consegui ler este PDF. O arquivo pode estar com defeito.');
      }
      try {
        var total = doc.numPages, texts = [];
        if (total > 600) throw new Error('Este PDF tem ' + total + ' páginas; o limite é 600.');
        made = made || await DS.cmd('pdf.new'); if (!made.id) throw new Error(made.error || 'Não consegui guardar o PDF.'); id = made.id;
        for (var n = 1; n <= total; n++) {
          progress(n, total);
          var page = await doc.getPage(n), base = page.getViewport({ scale: 1 });
          // Largura para encher uma tela Full HD com folga; página em pé fica com altura suficiente para "preencher".
          var view = page.getViewport({ scale: Math.min((base.width >= base.height ? 2240 : 1600) / base.width, 6, Math.sqrt(9e6 / (base.width * base.height))) });
          var c = document.createElement('canvas'); c.width = Math.round(view.width); c.height = Math.round(view.height);
          var ctx = c.getContext('2d', { alpha: false }); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
          await page.render({ canvasContext: ctx, viewport: view, intent: 'print', background: '#fff' }).promise;
          var k = Math.min(1, 420 / Math.max(c.width, c.height)), t = document.createElement('canvas'); t.width = Math.max(1, Math.round(c.width * k)); t.height = Math.max(1, Math.round(c.height * k));
          var tx = t.getContext('2d'); tx.imageSmoothingQuality = 'high'; tx.drawImage(c, 0, 0, t.width, t.height);
          await send(id, n, false, await jpeg(c, 0.92)); await send(id, n, true, await jpeg(t, 0.8));
          var text = ''; try { text = (await page.getTextContent()).items.map(function (x) { return (x.str || '') + (x.hasEOL ? '\n' : ''); }).join(''); } catch (e) { text = ''; }
          texts.push(text.slice(0, 4000)); page.cleanup(); c.width = t.width = 0;
        }
        var done = await DS.cmd('pdf.done', { id: id, print: print, name: file.name.replace(/\.pdf$/i, ''), pages: total, texts: texts });
        if (!done.ok) throw new Error(done.error || 'Não consegui guardar o PDF.');
        return { id: id, pages: total };
      } catch (e) { if (id) DS.cmd('pdf.remove', { id: id }); throw e; } finally { doc.destroy(); }
    }
  };
})();
