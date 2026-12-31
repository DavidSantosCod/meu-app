/* DS-Projetor: janelas do Windows (operador, projeção, palco) em volta do motor e do servidor local. */
'use strict';
const { app, BrowserWindow, dialog, screen, shell, Menu, powerSaveBlocker } = require('electron');
const path = require('node:path');
const { Engine, IMG, VID, AUD } = require('./engine.js');
const { start, addresses } = require('./server.js');
const { PowerPoint } = require('./ppt.js');
const { Streaming } = require('./stream.js');
const { NetFix } = require('./netfix.js');
const { Updater, zipEntries } = require('./update.js');
const fs = require('node:fs');

app.setName('DS-Projetor');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
// Sem o limite de 6 conexões do navegador com o próprio programa: vídeo grande tocando não segura os comandos.
app.commandLine.appendSwitch('ignore-connections-limit', '127.0.0.1');
if (!app.requestSingleInstanceLock()) app.quit();

/* Registro para diagnóstico: erros do programa e das janelas vão para <dados do usuário>/registro.txt (guarda só o final). */
const LOG = path.join(app.getPath('userData'), 'registro.txt');
function log(...parts) {
  try {
    const line = new Date().toISOString() + ' ' + parts.map((p) => p instanceof Error ? (p.stack || p.message) : typeof p === 'string' ? p : JSON.stringify(p)).join(' ') + '\n';
    try { if (fs.statSync(LOG).size > 400000) fs.writeFileSync(LOG, fs.readFileSync(LOG, 'utf8').slice(-150000)); } catch { /* ainda não existe */ }
    fs.appendFileSync(LOG, line);
  } catch { /* sem registro, segue */ }
}
process.on('uncaughtException', (error) => { log('ERRO no programa:', error); });
process.on('unhandledRejection', (error) => { log('ERRO (promessa):', error instanceof Error ? error : String(error)); });
app.on('render-process-gone', (event, contents, details) => log('janela caiu:', contents.getURL(), details));
app.on('child-process-gone', (event, details) => log('processo caiu:', details));
app.on('web-contents-created', (event, contents) => {
  contents.on('did-fail-load', (e, code, text, url, main) => { if (main) log('não carregou:', url, code, text); });
  contents.on('did-finish-load', () => log('carregou:', contents.getURL()));
  contents.on('console-message', (e, oldLevel, oldMessage, oldLine, oldSource) => { const level = e && e.level !== undefined ? e.level : oldLevel, message = e && e.message !== undefined ? e.message : oldMessage; if (level === 'error' || level === 'warning' || level >= 2) log('erro na página:', String(message).slice(0, 600), String((e && e.sourceId) || oldSource || '') + ':' + ((e && e.lineNumber) || oldLine || '')); });
});

let updater = null;
let engine, port, operator = null, quitting = false;
const base = () => `http://127.0.0.1:${port}`;
const ICON = path.join(__dirname, 'icon.ico');

/** Os atalhos do Windows guardam o ícone à parte: os que apontam para este programa passam a usar o ícone atual. Não cria atalho nenhum. */
function refreshShortcuts() {
  if (process.platform !== 'win32' || !app.isPackaged) return;
  try {
    const data = fs.readFileSync(ICON), icon = path.join(app.getPath('userData'), 'icone-' + require('node:crypto').createHash('md5').update(data).digest('hex').slice(0, 8) + '.ico');
    if (!fs.existsSync(icon)) fs.writeFileSync(icon, data);
    const roaming = app.getPath('appData'), menu = path.join(roaming, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
    for (const dir of [app.getPath('desktop'), menu, path.join(menu, 'DS-Projetor'), path.join(roaming, 'Microsoft', 'Internet Explorer', 'Quick Launch', 'User Pinned', 'TaskBar')]) {
      let names = []; try { names = fs.readdirSync(dir).filter((n) => /\.lnk$/i.test(n)); } catch { continue; }
      for (const name of names) {
        const file = path.join(dir, name);
        try {
          const link = shell.readShortcutLink(file);
          if (String(link.target).toLowerCase() !== process.execPath.toLowerCase() || link.icon === icon) continue;
          shell.writeShortcutLink(file, 'update', { ...link, icon, iconIndex: 0 }); log('ícone do atalho atualizado:', file);
        } catch { /* atalho de outro tipo ou sem permissão */ }
      }
    }
  } catch (error) { log('atalhos:', error && error.message); }
}

function displays() {
  const primary = screen.getPrimaryDisplay().id;
  // A tela onde está a janela do operador nunca recebe projeção em tela cheia: ela ficaria por cima do programa.
  let own = null; try { if (operator && !operator.isDestroyed()) own = screen.getDisplayMatching(operator.getBounds()).id; } catch { own = null; }
  return screen.getAllDisplays().map((d, i) => ({ id: d.id, primary: d.id === primary, operator: d.id === own, label: `Monitor ${i + 1}${d.id === primary ? ' (principal)' : ''} · ${d.size.width}×${d.size.height}`, bounds: d.bounds }));
}
/** O que vai para cada monitor: o que o usuário escolheu; sem escolha, a primeira tela livre vira projeção e a seguinte, palco. */
function plan() {
  const settings = engine.db.settings, conf = settings.screens || {}, role = (d) => (conf[d.id] || {}).role || 'auto';
  const usable = displays().filter((d) => !d.operator && role(d) !== 'none');
  let outs = usable.filter((d) => role(d) === 'out'), stages = usable.filter((d) => role(d) === 'stage');
  const free = usable.filter((d) => role(d) === 'auto' && !d.primary);
  if (!outs.length && free.length) outs = [free.shift()];
  if (!stages.length && free.length) stages = [free.shift()];
  return { outs, stages };
}
function pickDisplay() { return plan().outs[0] || null; }

function createOperator() {
  operator = new BrowserWindow({ width: 1500, height: 900, minWidth: 1100, minHeight: 680, backgroundColor: '#161616', icon: ICON, title: 'DS-Projetor', autoHideMenuBar: true, webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, preload: path.join(__dirname, 'preload.js') } });
  operator.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  operator.webContents.on('will-navigate', (event, url) => { if (!url.startsWith(base())) event.preventDefault(); });
  operator.loadURL(base() + '/operador');
  // A janela abriu: a versão em uso está boa (ver boot.js).
  operator.webContents.once('did-finish-load', () => { const boot = global.dsBoot; if (boot && boot.flag) { try { fs.unlinkSync(boot.flag); } catch { /* já removido */ } } });
  operator.on('closed', () => { operator = null; quitting = true; app.quit(); });
}

/* ---------- busca de letras: abre o site numa janela e traz a letra da página que a pessoa escolheu ---------- */
const SITES = {
  letras: (q) => 'https://www.letras.mus.br/?q=' + encodeURIComponent(q),
  vagalume: (q) => 'https://www.vagalume.com.br/search?q=' + encodeURIComponent(q),
  cifraclub: (q) => 'https://www.cifraclub.com.br/?q=' + encodeURIComponent(q),
  google: (q) => 'https://www.google.com/search?q=' + encodeURIComponent('letra ' + q),
};
const IMPORT_MARK = '[[ds-projetor-importar]]';
const BUTTON = `(() => { if (window.top !== window || document.getElementById('ds-projetor-btn')) return; const b = document.createElement('button'); b.id = 'ds-projetor-btn'; b.textContent = '⬇ Usar esta letra no DS-Projetor'; b.style.cssText = 'position:fixed;z-index:2147483647;right:18px;bottom:18px;padding:14px 20px;border:0;border-radius:12px;background:#5464f0;color:#fff;font:700 16px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45);cursor:pointer'; b.onclick = () => { document.title = ${JSON.stringify(IMPORT_MARK)} + Date.now(); }; document.documentElement.appendChild(b); })()`;
const EXTRACT = String.raw`(() => {
  const clean = (t) => String(t || '').replace(/\u00a0/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const textOf = (node) => { const c = node.cloneNode(true); c.querySelectorAll('script,style,button,svg,ins,iframe').forEach((x) => x.remove()); c.querySelectorAll('br').forEach((x) => x.replaceWith('\n')); c.querySelectorAll('p,div').forEach((x) => x.append('\n\n')); return clean(c.textContent); };
  const selected = clean(String(getSelection()));
  let text = selected.length > 40 ? selected : '';
  if (!text) for (const q of ['.lyric-original', '.cnt-letra', '#lyrics', '.letra-l', '.letra', '[data-lyrics-container]', '.lyrics']) { const nodes = document.querySelectorAll(q); if (nodes.length) { text = Array.from(nodes).map(textOf).join('\n\n'); if (text.length > 40) break; text = ''; } }
  if (!text) { let best = null, score = 0; document.querySelectorAll('div,article,section,pre').forEach((n) => { const br = n.querySelectorAll(':scope > br, :scope > p, :scope > p > br').length; if (br > score && n.textContent.length < 8000) { score = br; best = n; } }); if (best && score >= 6) text = textOf(best); }
  const meta = (p) => { const m = document.querySelector('meta[property="' + p + '"]'); return m ? m.content : ''; };
  const h1 = document.querySelector('h1'), h2 = document.querySelector('h2');
  const parts = (meta('og:title') || document.title).split(/\s+[-|–]\s+/).map((x) => x.trim()).filter((x) => x && !/letras\.mus|vagalume|cifra club|google/i.test(x));
  let title = clean(h1 && h1.textContent) || parts[0] || '', artist = parts.find((x) => x.toLowerCase() !== title.toLowerCase()) || '';
  if (artist.length > 80) artist = '';
  return { title: title.split(/\s+[-|–]\s+/)[0].replace(/\s*\(letra\)\s*$/i, '').slice(0, 150), artist: artist.slice(0, 100), text: text.slice(0, 20000) };
})()`;
let lyricsWin = null;
/** Lê a letra da página que está aberta na janela de busca e manda para o editor de músicas. */
async function importLyrics() {
  if (!lyricsWin || lyricsWin.isDestroyed()) return { error: 'Abra primeiro a busca e entre na página da música.' };
  try {
    const found = await lyricsWin.webContents.executeJavaScript(EXTRACT, true);
    if (found && found.text) { engine.emit('push', { type: 'lyrics', title: String(found.title || ''), artist: String(found.artist || ''), text: String(found.text) }); if (operator) operator.focus(); return { ok: true }; }
  } catch { /* a página trocou no meio */ }
  return { error: 'Não achei a letra nesta página. Entre na página da música; se não funcionar, selecione a letra com o mouse e tente de novo.' };
}
function openLyrics(query, site) {
  const url = process.env.DS_TESTE_LETRA || (SITES[site] || SITES.letras)(query);
  if (lyricsWin && !lyricsWin.isDestroyed()) { lyricsWin.loadURL(url); lyricsWin.focus(); return; }
  lyricsWin = new BrowserWindow({ width: 1100, height: 820, icon: ICON, title: 'Buscar letra', autoHideMenuBar: true, parent: operator || undefined, webPreferences: { partition: 'persist:letras', sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const win = lyricsWin, contents = win.webContents;
  contents.setWindowOpenHandler(({ url: target }) => { if (/^https:/.test(target)) contents.loadURL(target); return { action: 'deny' }; });
  let lastTitle = '';
  contents.on('page-title-updated', (event, title) => {
    if (!title.startsWith(IMPORT_MARK)) { lastTitle = title; return; }
    event.preventDefault();
    contents.executeJavaScript('document.title = ' + JSON.stringify(lastTitle), true).catch(() => {});
    importLyrics();
  });
  // Coloca o botão assim que a página aparece e de novo a cada 2 segundos: páginas com muita propaganda demoram a "terminar de carregar".
  const addButton = () => { if (!win.isDestroyed()) contents.executeJavaScript(BUTTON, true).catch(() => {}); };
  contents.on('dom-ready', addButton); contents.on('did-finish-load', addButton); contents.on('did-navigate-in-page', addButton);
  const timer = setInterval(addButton, 2000);
  win.on('closed', () => clearInterval(timer));
  win.on('closed', () => { if (lyricsWin === win) lyricsWin = null; });
  win.loadURL(url);
}

/* ---------- Sites de vídeos e imagens grátis, Canva e Google Fonts: abrem numa janela do programa; o que for baixado ali entra na Mídia ---------- */
const WEB = {
  pexelsv: (q) => q ? 'https://www.pexels.com/pt-br/procurar/videos/' + encodeURIComponent(q) + '/' : 'https://www.pexels.com/pt-br/videos/',
  pixabayv: (q) => q ? 'https://pixabay.com/pt/videos/search/' + encodeURIComponent(q) + '/' : 'https://pixabay.com/pt/videos/',
  mixkit: (q) => q ? 'https://mixkit.co/free-stock-video/' + encodeURIComponent(q.replace(/\s+/g, '-')) + '/' : 'https://mixkit.co/free-stock-video/',
  coverr: (q) => q ? 'https://coverr.co/s?q=' + encodeURIComponent(q) : 'https://coverr.co/',
  pexelsi: (q) => q ? 'https://www.pexels.com/pt-br/procurar/' + encodeURIComponent(q) + '/' : 'https://www.pexels.com/pt-br/',
  pixabayi: (q) => q ? 'https://pixabay.com/pt/images/search/' + encodeURIComponent(q) + '/' : 'https://pixabay.com/pt/',
  unsplash: (q) => q ? 'https://unsplash.com/pt-br/s/fotografias/' + encodeURIComponent(q) : 'https://unsplash.com/pt-br',
  canva: () => 'https://www.canva.com/',
  gfonts: (q) => 'https://fonts.google.com/?subset=latin' + (q ? '&query=' + encodeURIComponent(q) : ''),
};
let siteWin = null, siteHooked = false;
/** Onde os downloads ficam: na pasta da igreja (subpasta "Baixados"); sem pasta escolhida, em Downloads\DS-Projetor. */
function downloadDir() {
  const folder = engine.db.settings.folder, dir = folder ? path.join(folder, 'Baixados') : path.join(app.getPath('downloads'), 'DS-Projetor');
  fs.mkdirSync(dir, { recursive: true }); return dir;
}
function freeName(dir, name) {
  const safe = path.basename(name).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').slice(0, 120) || 'arquivo', ext = path.extname(safe), stem = safe.slice(0, safe.length - ext.length);
  let file = path.join(dir, safe); for (let n = 2; fs.existsSync(file); n++) file = path.join(dir, `${stem} (${n})${ext}`);
  return file;
}
/** Arquivo que chegou: entra na Mídia (e avisa o operador). ZIP do Canva é aberto e as imagens e vídeos de dentro são aproveitados. */
async function received(file) {
  let files = [file];
  if (/\.zip$/i.test(file)) {
    const dir = file.replace(/\.zip$/i, ''); files = [];
    try {
      fs.mkdirSync(dir, { recursive: true });
      if (fs.statSync(file).size > 400 * 1024 * 1024) throw new Error('zip grande demais');
      for (const entry of zipEntries(fs.readFileSync(file))) { const name = path.basename(entry.name); if (!entry.data || !(IMG.test(name) || VID.test(name) || AUD.test(name))) continue; const target = freeName(dir, name); fs.writeFileSync(target, entry.data); files.push(target); }
      if (files.length) fs.unlinkSync(file);
    } catch (error) { console.error(error); }
  }
  files = files.filter((f) => IMG.test(f) || VID.test(f) || AUD.test(f));
  if (!files.length) return;
  let ids = [];
  if (engine.db.settings.folder) { if (engine.scanFolder()) engine.emit('db', 'media'); ids = files.map((f) => (engine.scanned.find((m) => m.path === f) || {}).id).filter(Boolean); }
  else { const result = await engine.command('media.add', { paths: files }); ids = result.ids || []; }
  engine.emit('push', { type: 'download', ids, names: files.map((f) => path.basename(f)) });
}
function openSite(site, query) {
  const url = process.env.DS_TESTE_SITE || (WEB[site] || WEB.pexelsv)(String(query || '').trim());
  if (siteWin && !siteWin.isDestroyed()) { siteWin.loadURL(url); siteWin.focus(); return; }
  siteWin = new BrowserWindow({ width: 1280, height: 860, icon: ICON, title: 'Baixar da internet · o que você baixar aqui entra na Mídia', autoHideMenuBar: true, webPreferences: { partition: 'persist:sites', sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const win = siteWin, contents = win.webContents;
  contents.setWindowOpenHandler(({ url: target }) => { if (/^https:/.test(target)) contents.loadURL(target); return { action: 'deny' }; });
  contents.on('page-title-updated', (event) => event.preventDefault());
  if (!siteHooked) {
    siteHooked = true;
    contents.session.on('will-download', (event, item) => {
      const name = item.getFilename();
      // Só mídia (e o ZIP do Canva) é guardada sozinha; qualquer outro tipo de arquivo é recusado.
      if (!(IMG.test(name) || VID.test(name) || AUD.test(name) || /\.zip$/i.test(name))) { event.preventDefault(); engine.emit('push', { type: 'download', ids: [], names: [], refused: name }); return; }
      const file = freeName(downloadDir(), name); item.setSavePath(file);
      engine.emit('push', { type: 'downloading', name: path.basename(file) });
      item.once('done', (done, state) => { if (state === 'completed') received(file).catch((error) => console.error(error)); else engine.emit('push', { type: 'download', ids: [], names: [], failed: path.basename(file) }); });
    });
  }
  win.on('closed', () => { if (siteWin === win) siteWin = null; });
  win.loadURL(url);
}

/* ---------- Google Slides: abre numa janela do programa, na tela do projetor, e passa os slides por teclas ---------- */
let slidesWin = null, streaming = null;
function openSlides(url) {
  if (slidesWin && !slidesWin.isDestroyed()) { const old = slidesWin; slidesWin = null; old.destroy(); }
  const display = engine.db.settings.sim ? null : pickDisplay();
  slidesWin = new BrowserWindow(display ? { ...display.bounds, frame: false, fullscreen: true, backgroundColor: '#000000', skipTaskbar: true, title: 'Google Slides', webPreferences: { partition: 'persist:slides', sandbox: true } } : { width: 960, height: 540, backgroundColor: '#000000', title: 'Google Slides', autoHideMenuBar: true, webPreferences: { partition: 'persist:slides', sandbox: true } });
  const win = slidesWin;
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.on('closed', () => { if (slidesWin === win) { slidesWin = null; if (!quitting && engine.live.ppt.kind === 'web') { engine.resetPpt(); engine.changed(); } } });
  // Clicaram na tela dos slides: o Esc ali também encerra e volta para a tela do culto.
  win.webContents.on('before-input-event', (event, input) => { if (input.type === 'keyDown' && input.key === 'Escape') { event.preventDefault(); engine.command('ppt.exit'); } });
  win.loadURL(url);
  win.showInactive(); if (operator) operator.focus();
}
function slidesKey(action) {
  if (!slidesWin || slidesWin.isDestroyed()) return;
  const keyCode = action === 'prev' ? 'Left' : 'Right';
  slidesWin.webContents.sendInputEvent({ type: 'keyDown', keyCode }); slidesWin.webContents.sendInputEvent({ type: 'keyUp', keyCode });
}

/** As janelas de simulação ficam pequenas, no canto de baixo à direita e sempre à frente, para dar para ver enquanto se opera. */
function simBounds(width, height, slot) {
  const area = screen.getPrimaryDisplay().workArea;
  return { width, height, x: area.x + area.width - width - 16, y: area.y + area.height - height - 16 - slot * (height + 40) };
}
/** Janelas abertas: chave "out:<id>", "stage:<id>", "out:janela" ou "stage:janela" → { win, sig }. */
const wins = new Map();
function openScreen(key, kind, display) {
  const full = !!display, settings = engine.db.settings;
  let win;
  log('criando janela', key);
  if (kind === 'out') {
    // Projeção: janela sem moldura por cima de tudo (inclusive do PowerPoint), que não rouba o foco.
    win = new BrowserWindow(full
      ? { ...display.bounds, frame: false, transparent: true, backgroundColor: '#00000000', alwaysOnTop: true, focusable: false, skipTaskbar: true, resizable: false, hasShadow: false, show: false, enableLargerThanScreen: true, minWidth: 0, minHeight: 0, title: 'Projeção', webPreferences: { backgroundThrottling: false, sandbox: true } }
      : { ...simBounds(640, 360, 0), alwaysOnTop: true, backgroundColor: '#000000', icon: ICON, title: 'Simulação da projeção', autoHideMenuBar: true, show: false, webPreferences: { backgroundThrottling: false, sandbox: true } });
    if (full) { win.setAlwaysOnTop(true, 'screen-saver'); win.setIgnoreMouseEvents(true); const cover = () => { if (win.isDestroyed()) return; const b = win.getBounds(), d = display.bounds; if (b.x !== d.x || b.y !== d.y || b.width !== d.width || b.height !== d.height) { win.setBounds(d); log('janela reajustada', key, 'de', b, 'para', win.getBounds()); } }; win.once('show', () => { cover(); setTimeout(cover, 500); }); }
    win.loadURL(base() + '/tela?local=1&tela=' + (full ? display.id : 'janela') + (full ? '&clear=1' : '') + (key === firstOut() ? '' : '&mudo=1'));
    log('janela criada', key);
    win.webContents.once('did-finish-load', () => { log('pronta', key); syncOutput(); setTimeout(syncOutput, 400); });
  } else {
    win = new BrowserWindow(full
      ? { ...display.bounds, frame: false, backgroundColor: '#000000', skipTaskbar: true, focusable: false, show: false, title: 'Palco', webPreferences: { backgroundThrottling: false, sandbox: true } }
      : { ...simBounds(560, 315, 1), alwaysOnTop: true, backgroundColor: '#000000', icon: ICON, title: 'Simulação do palco', autoHideMenuBar: true, show: false, webPreferences: { backgroundThrottling: false, sandbox: true } });
    win.loadURL(base() + '/palco');
    win.once('ready-to-show', () => win.showInactive());
  }
  win.once('show', () => log('janela aberta:', key, 'pedido', display ? display.bounds : 'janela', 'ficou em', win.getBounds()));
  // Fechar a janela de simulação no X desliga a projeção (ou o palco).
  win.on('closed', () => { const cur = wins.get(key); if (!cur || cur.win !== win) return; wins.delete(key); if (!quitting && !full && settings[kind === 'out' ? 'output' : 'stage'].on) engine.command('settings.set', { [kind === 'out' ? 'output' : 'stage']: { on: false, display: null } }); });
  return win;
}
let wantedKeys = [];
function firstOut() { return wantedKeys.find((k) => k.startsWith('out:')) || ''; }
function applyScreens() {
  const settings = engine.db.settings, { outs, stages } = settings.sim ? { outs: [], stages: [] } : plan();
  const want = new Map();
  if (settings.output.on) { if (outs.length) outs.forEach((d) => want.set('out:' + d.id, { kind: 'out', display: d })); else want.set('out:janela', { kind: 'out', display: null }); }
  // Sem monitor para o palco não abre janela: ele já aparece na prévia, ao lado de "A seguir".
  if (settings.stage.on) stages.forEach((d) => want.set('stage:' + d.id, { kind: 'stage', display: d }));
  wantedKeys = [...want.keys()];
  const sig = (key, w) => key + (w.display ? JSON.stringify(w.display.bounds) : '') + (key === firstOut() ? 'som' : '');
  for (const [key, cur] of [...wins]) if (!want.has(key) || cur.sig !== sig(key, want.get(key))) { wins.delete(key); cur.win.destroy(); }
  log('telas:', { projecao: settings.output.on, palco: settings.stage.on, simulacao: settings.sim, quer: wantedKeys, operador: operator && !operator.isDestroyed() ? operator.getBounds() : null });
  for (const [key, w] of want) if (!wins.has(key)) wins.set(key, { sig: sig(key, w), win: openScreen(key, w.kind, w.display) });
  syncOutput();
}
/** "Esconder" tira as janelas de projeção da frente: o que estiver atrás (o PowerPoint) aparece exatamente onde estava. */
/** Telas de teste (cantos ou emenda) aparecem mesmo com a projeção escondida. */
function inTest(key) { const { geoTest, blendTest } = engine.live, blend = blendTest && engine.blendState(); return !!geoTest && key === 'out:' + geoTest || !!blend && blend.list.some((p) => key === 'out:' + p.id); }
function syncOutput() {
  for (const [key, { win }] of wins) {
    if (!key.startsWith('out:') || win.isDestroyed() || win.webContents.isLoading()) continue;
    // Durante o ajuste de posição a tela de teste aparece mesmo com a projeção escondida (Esc).
    const full = key !== 'out:janela', testing = inTest(key), hidden = engine.live.mode === 'hide' && !engine.live.raffle && !engine.live.alert && !testing && full;
    // Esconder (Esc) sai com o mesmo fade da troca de telas: a página apaga primeiro e só depois a janela some.
    const entry = wins.get(key), trans = engine.db.settings.trans || {}, wait = trans.style === 'cut' ? 0 : Math.round((trans.time == null ? 0.6 : Number(trans.time)) * 1000) + 150;
    if (!hidden && entry.hideTimer) { clearTimeout(entry.hideTimer); entry.hideTimer = null; }
    if (hidden && win.isVisible() && !entry.hideTimer) { if (!wait) win.hide(); else entry.hideTimer = setTimeout(() => { entry.hideTimer = null; if (!win.isDestroyed() && engine.live.mode === 'hide' && !engine.live.raffle && !engine.live.alert && !inTest(key)) win.hide(); }, wait); }
    if (!hidden && !win.isVisible()) { log('mostrando', key); win.showInactive(); log('mostrou', key); if (full) { win.setAlwaysOnTop(true, 'screen-saver'); log('por cima', key); } }
  }
}

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  try { log('--- abrindo, versão', JSON.parse(fs.readFileSync(path.join(__dirname, 'build.json'), 'utf8')).build, process.platform, 'electron', process.versions.electron, 'pasta', __dirname); log('monitores:', screen.getAllDisplays().map((d) => ({ id: d.id, bounds: d.bounds, escala: d.scaleFactor, principal: d.id === screen.getPrimaryDisplay().id }))); } catch (error) { log(error); }
  engine = new Engine({ dataDir: path.join(app.getPath('userData'), 'dados'), appDir: __dirname });
  const work = path.join(app.getPath('temp'), 'ds-projetor');
  if (process.platform === 'win32') { try { engine.ppt = new PowerPoint(work); engine.ppt.panel = () => { try { return operator && !operator.isDestroyed() ? String(operator.getNativeWindowHandle().readUInt32LE(0)) : ''; } catch { return ''; } }; } catch (error) { console.error(error); } }
  engine.host = {
    displays,
    lyrics: openLyrics, lyricsImport: importLyrics, site: openSite,
    net: process.platform === 'win32' ? new NetFix(work, log) : null,
    web: (url) => { if (/^https:\/\/(wa\.me|web\.whatsapp\.com)\//.test(url)) shell.openExternal(url).catch((error) => log('whatsapp', error.message)); },
    update: () => updater ? updater.check() : { error: 'Atualização indisponível nesta execução.' }, updateInfo: () => updater ? updater.info() : { build: 0, ready: 0 },
    restart: () => { quitting = true; engine.flushAll(); app.relaunch(); app.quit(); },
    slides: openSlides, slidesKey, slidesClose: () => { if (slidesWin && !slidesWin.isDestroyed()) { const old = slidesWin; slidesWin = null; old.destroy(); } },
    addresses: () => addresses(port),
    pick: async (kind, name) => {
      if (kind === 'backup-save') { const chosen = await dialog.showSaveDialog(operator, { title: 'Salvar backup completo', defaultPath: path.join(app.getPath('documents'), name), filters: [{ name: 'Backup do DS-Projetor', extensions: ['zip'] }] }); return chosen.canceled || !chosen.filePath ? [] : [chosen.filePath]; }
      if (kind === 'backup-open') { const chosen = await dialog.showOpenDialog(operator, { title: 'Escolha o arquivo de backup', properties: ['openFile'], filters: [{ name: 'Backup do DS-Projetor', extensions: ['zip', 'json'] }] }); return chosen.canceled ? [] : chosen.filePaths; }
      const IMAGES = ['png', 'apng', 'jpg', 'jpeg', 'jfif', 'gif', 'webp', 'bmp', 'avif', 'svg', 'ico'], VIDEOS = ['mp4', 'webm', 'mkv', 'mov', 'm4v', 'avi', 'ogv'], AUDIOS = ['mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac'];
      const filters = kind === 'ppt' || kind === 'ppts' ? [{ name: 'Apresentações', extensions: ['pptx', 'ppt', 'pps', 'ppsx', 'pptm', 'odp'] }]
        : kind === 'image' ? [{ name: 'Imagens', extensions: IMAGES }] : kind === 'video' ? [{ name: 'Vídeos', extensions: VIDEOS }] : kind === 'audio' ? [{ name: 'Áudios', extensions: AUDIOS }]
          : [{ name: 'Imagens, vídeos e áudio', extensions: [...IMAGES, ...VIDEOS, ...AUDIOS] }];
      if (kind === 'font') { const chosen = await dialog.showOpenDialog(operator, { title: 'Arquivos de fonte', properties: ['openFile', 'multiSelections'], filters: [{ name: 'Fontes', extensions: ['ttf', 'otf', 'woff', 'woff2'] }] }); return chosen.canceled ? [] : chosen.filePaths; }
      if (kind === 'folder') { const chosen = await dialog.showOpenDialog(operator, { title: 'Pasta da igreja', properties: ['openDirectory', 'createDirectory'] }); return chosen.canceled ? [] : chosen.filePaths; }
      const result = await dialog.showOpenDialog(operator, { properties: kind === 'ppt' ? ['openFile'] : ['openFile', 'multiSelections'], filters });
      return result.canceled ? [] : result.filePaths;
    },
  };
  if (process.platform === 'win32') {
    const bridge = new Streaming(work); streaming = bridge;
    engine.host.stream = async (action, arg) => {
      if (action !== 'open') return bridge.call(action, arg);
      // Pontos de verdade da tela (sem a escala do Windows). Sem projetor, o navegador abre numa janela comum.
      const display = engine.db.settings.sim ? null : pickDisplay(), r = display ? screen.dipToScreenRect(null, display.bounds) : null;
      log('streaming:', arg.browser, 'tela', r);
      try { const result = await bridge.call('open', { ...arg, full: !!r, ...(r ? { x: r.x, y: r.y, w: r.width, h: r.height } : {}) }); log('streaming aberto', result); return { ...result, wanted: !!r }; } catch (error) { log('streaming falhou:', error.message); throw error; }
    };
  }
  try { ({ port } = await start(engine, { webDir: path.join(__dirname, 'web'), port: engine.db.settings.port, pptDir: engine.ppt ? engine.ppt.dir : null })); } catch (error) { dialog.showErrorBox('DS-Projetor', 'Não consegui abrir a porta de rede: ' + error.message); app.quit(); return; }
  log('servidor na porta', port, port !== engine.db.settings.port ? '(a ' + engine.db.settings.port + ' estava ocupada por outro programa)' : '');
  // Como no Holyrics: ao abrir, a projeção já começa ligada (quando há um projetor ou a simulação está ativa).
  if (engine.db.settings.autoStart !== false && !engine.db.settings.output.on && (engine.db.settings.sim || screen.getAllDisplays().length > 1)) { engine.db.settings.output.on = true; engine.save('settings'); }
  const startFile = path.join(app.getPath('userData'), 'partida.json');
  let safe = false;
  try { safe = JSON.parse(fs.readFileSync(startFile, 'utf8')).fase === 'abrindo'; } catch { safe = false; }
  if (safe) { log('a partida anterior não terminou: abrindo com projeção e palco desligados'); engine.db.settings.output.on = false; engine.db.settings.stage.on = false; engine.save('settings'); }
  try { fs.writeFileSync(startFile, JSON.stringify({ fase: 'abrindo', quando: Date.now() })); } catch { /* segue */ }
  const started = () => { try { fs.writeFileSync(startFile, JSON.stringify({ fase: 'ok', quando: Date.now() })); } catch { /* segue */ } };
  setTimeout(() => { log('aberto há 10 s, tudo respondendo'); started(); if (safe) engine.emit('push', { type: 'safe' }); }, 10000);
  app.on('before-quit', started);
  for (const s of [1, 2, 3, 5, 7]) setTimeout(() => log('vivo', s + ' s'), s * 1000);
  createOperator();
  log('janela do operador criada');
  // Escolha de tela das versões antigas vira a escolha por monitor.
  { const s = engine.db.settings; s.screens = s.screens || {}; let moved = false;
    for (const [key, role] of [['output', 'out'], ['stage', 'stage']]) if (s[key].display != null) { if (!s.screens[s[key].display]) s.screens[s[key].display] = { role, stretch: false, geo: null }; s[key].display = null; moved = true; }
    if (moved) engine.save('settings'); }
  let movedTimer = null; operator.on('moved', () => { clearTimeout(movedTimer); movedTimer = setTimeout(applyScreens, 800); });
  engine.on('screens', applyScreens);
  engine.on('state', syncOutput);
  screen.on('display-added', applyScreens); screen.on('display-removed', applyScreens); screen.on('display-metrics-changed', applyScreens);
  applyScreens();
  log('telas aplicadas');
  powerSaveBlocker.start('prevent-display-sleep');
  log('partida concluída');
  // Diagnóstico: pouco depois de abrir, anota o estado das janelas e guarda uma imagem de cada uma ao lado do registro.
  setTimeout(async () => {
    try {
      const shot = async (name, win) => {
        if (!win || win.isDestroyed()) return;
        log('janela', name, { visivel: win.isVisible(), minimizada: win.isMinimized(), lugar: win.getBounds(), carregando: win.webContents.isLoading(), url: win.webContents.getURL() });
        try { const image = await win.webContents.capturePage(); fs.writeFileSync(path.join(app.getPath('userData'), 'diag-' + name + '.png'), image.resize({ width: 1100 }).toPNG()); } catch (error) { log('sem imagem de', name, error); }
      };
      await shot('operador', operator);
      for (const [key, { win }] of wins) await shot(key.replace(':', '-'), win);
      if (operator && !operator.isDestroyed()) log('operador mostra:', await operator.webContents.executeJavaScript('JSON.stringify({ texto: document.body.innerText.length, abas: document.querySelectorAll("[data-t]").length, largura: innerWidth, altura: innerHeight, foco: document.hasFocus() })'));
    } catch (error) { log('diagnóstico falhou:', error); }
  }, 6000);
  // Atualização pela internet: confere pouco depois de abrir e a cada 6 horas.
  updater = new Updater({ appDir: __dirname, updatesDir: (global.dsBoot && global.dsBoot.updates) || path.join(app.getPath('userData'), 'atualizacoes'), onReady: (build, notes) => engine.emit('push', { type: 'update', build, notes }) });
  const autoCheck = () => { if (engine.db.settings.autoUpdate !== false) updater.check().catch(() => {}); };
  setTimeout(refreshShortcuts, 12000); setTimeout(autoCheck, 8000); setInterval(autoCheck, 6 * 3600 * 1000);
  // Acompanha o PowerPoint quando alguém troca o slide por lá (passador de slides, teclado).
  setInterval(() => { engine.pptWatch(); }, 700);
  setInterval(() => { engine.streamStatus().catch(() => {}); }, 2500);
  app.on('second-instance', () => { if (operator) { if (operator.isMinimized()) operator.restore(); operator.focus(); } });
});
app.on('web-contents-created', (_event, contents) => contents.setWindowOpenHandler(() => ({ action: 'deny' })));
app.on('before-quit', () => { quitting = true; if (engine) { engine.flushAll(); if (engine.ppt) engine.ppt.stop(); if (streaming) streaming.stop(); } });
app.on('window-all-closed', () => app.quit());
