/* Servidor da rede local: páginas (operador, projeção, palco, controle), comandos e arquivos de mídia. Sem dependências. */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');
const crypto = require('node:crypto');

const TYPES = { '.mjs': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.bmp': 'image/bmp', '.avif': 'image/avif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.m4v': 'video/mp4', '.webm': 'video/webm', '.mkv': 'video/x-matroska', '.mov': 'video/quicktime', '.avi': 'video/x-msvideo', '.ogv': 'video/ogg', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4', '.flac': 'audio/flac', '.aac': 'audio/aac' };
const PAGES = { '/': 'remote.html', '/controle': 'remote.html', '/operador': 'operator.html', '/tela': 'output.html', '/palco': 'stage.html', '/live': 'live.html' };

function addresses(port) {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) for (const net of list || []) if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('169.254.')) out.push(`http://${net.address}:${port}`);
  // A rede de verdade primeiro; as criadas por máquina virtual (VirtualBox, WSL) por último: o celular não chega nelas.
  const ipOf = (u) => u.slice(7).split(':')[0], rank = (u) => ipOf(u) === mainIp ? 0 : ipOf(u).startsWith('192.168.56.') ? 2 : 1;
  return out.sort((a, b) => rank(a) - rank(b));
}
/** O IP por onde este PC sai para a rede. Só pergunta ao sistema qual seria a rota; nada é enviado. */
let mainIp = '';
function findMain() { try { const s = require('dgram').createSocket('udp4'); s.on('error', () => { try { s.close(); } catch { /* fechado */ } }); s.connect(53, '8.8.8.8', () => { try { mainIp = s.address().address; s.close(); } catch { /* sem rede */ } }); } catch { /* sem rede */ } }
findMain(); setInterval(findMain, 20000).unref();
const isLocal = (req) => { const a = req.socket.remoteAddress || ''; return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1'; };
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

function sendFile(req, res, file, cache) {
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) { res.writeHead(404); res.end('Arquivo não encontrado'); return; }
    const headers = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': cache || 'no-cache' };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    let start = 0, end = stat.size - 1, code = 200;
    if (range && (range[1] || range[2])) {
      if (range[1]) { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])); } else start = Math.max(0, stat.size - Number(range[2]));
      if (start > end || start >= stat.size) { res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` }); res.end(); return; }
      code = 206; headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    }
    headers['Content-Length'] = end - start + 1;
    res.writeHead(code, headers);
    if (req.method === 'HEAD') { res.end(); return; }
    const stream = fs.createReadStream(file, { start, end });
    stream.on('error', () => res.destroy()); res.on('close', () => stream.destroy()); stream.pipe(res);
  });
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', (chunk) => { size += chunk.length; if (size > limit) { reject(new Error('grande demais')); req.destroy(); } else chunks.push(chunk); });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8'))); req.on('error', reject);
  });
}

function readBytes(req, limit) {
  return new Promise((resolve, reject) => { const chunks = []; let size = 0; req.on('data', (chunk) => { size += chunk.length; if (size > limit) { reject(new Error('grande demais')); req.destroy(); } else chunks.push(chunk); }); req.on('end', () => resolve(Buffer.concat(chunks))); req.on('error', reject); });
}

function start(engine, { webDir, port, pptDir }) {
  const clients = new Set();
  const push = (event, data) => { const text = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`; for (const res of clients) res.write(text); };
  engine.on('state', () => push('state', engine.state()));
  engine.on('db', (name) => push('db', { name }));
  engine.on('push', (data) => push('push', data));
  setInterval(() => { for (const res of clients) res.write(': ok\n\n'); }, 20000).unref();
  const json = (res, code, data) => { const body = JSON.stringify(data); res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); };

  const token = crypto.randomBytes(12).toString('hex');
  const server = http.createServer(async (req, res) => {
    if (req.url === '/api/quem?' + token) { res.writeHead(200, { 'Content-Type': 'text/plain' }); res.end('ds-projetor ' + token); return; }
    try {
      const url = new URL(req.url, 'http://x'), route = decodeURIComponent(url.pathname);
      if (req.method === 'POST' && route === '/api/cmd') {
        // Só páginas servidas por este programa podem mandar comandos (bloqueia sites de fora chamando o PC).
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Origem não permitida.' });
        if (!/^application\/json/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Formato inválido.' });
        const body = JSON.parse(await readBody(req, 64e6));
        const local = isLocal(req);
        if (!local) engine.guest = { ip: String(req.socket.remoteAddress || '').replace('::ffff:', ''), at: Date.now() };
        if (!local && !same(body.k || '', engine.db.settings.pin)) return json(res, 401, { error: 'Senha do controle incorreta.' });
        // Coisas que só o operador, no próprio PC, pode fazer.
        if (!local && body.name === 'settings.set') body.args = { bible: body.args && body.args.bible };
        if (!local && /^(media\.(pick|add)|ppt\.(pick|open)|backup\.|screens\.|fonts\.|sites\.|bible\.(import|remove|restore|rename)|hymns\.clear|lyrics\.|update\.|folder\.|history\.|report\.|caption\.|net\.|blend\.)/.test(body.name)) return json(res, 403, { error: 'Isso só dá para fazer no computador da projeção.' });
        return json(res, 200, await engine.command(String(body.name), body.args || {}) || { ok: true });
      }
      if (req.method === 'POST' && route === '/api/pdf') {
        const origin = req.headers.origin;
        if (origin && new URL(origin).host !== req.headers.host) return json(res, 403, { error: 'Origem não permitida.' });
        if (!/^image\/jpeg/i.test(req.headers['content-type'] || '')) return json(res, 415, { error: 'Formato inválido.' });
        if (!isLocal(req) && !same(req.headers['x-ds-key'] || '', engine.db.settings.pin)) return json(res, 401, { error: 'Senha do controle incorreta.' });
        return json(res, 200, engine.savePdfPage(url.searchParams.get('id') || '', Number(url.searchParams.get('n')), url.searchParams.get('s') === '1', await readBytes(req, 40e6)));
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
      if (route === '/api/events') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
        res.write(`retry: 1500\nevent: state\ndata: ${JSON.stringify(engine.state())}\n\n`);
        clients.add(res); req.on('close', () => clients.delete(res));
        return;
      }
      if (route === '/api/state') return json(res, 200, engine.state());
      if (route === '/api/db') return json(res, 200, engine.summary());
      if (route === '/api/host') return isLocal(req) ? json(res, 200, engine.hostInfo()) : json(res, 403, { error: 'Só no computador da projeção.' });
      if (route === '/api/auth') return json(res, 200, { ok: isLocal(req) || same(url.searchParams.get('k') || '', engine.db.settings.pin), local: isLocal(req) });
      if (route === '/api/deck') { let spec = null; try { spec = JSON.parse(url.searchParams.get('spec')); } catch { /* inválido */ } const deck = engine.buildDeck(spec); return deck ? json(res, 200, deck) : json(res, 404, { error: 'Item não encontrado.' }); }
      if (route === '/api/song') { const song = engine.db.songs.find((s) => s.id === url.searchParams.get('id')); return song ? json(res, 200, song) : json(res, 404, { error: 'Música não encontrada.' }); }
      if (route === '/api/hymn') { const hymn = engine.db.hymns.find((h) => h.n === Number(url.searchParams.get('n'))); return hymn ? json(res, 200, { n: hymn.n, t: hymn.t, split: hymn.split || '', text: hymn.s.map((s) => (s.c ? 'Coro\n' : '') + s.x).join('\n\n') }) : json(res, 404, { error: 'Hino não encontrado.' }); }
      if (route === '/api/lyrics/search') return json(res, 200, engine.lyricSearch(url.searchParams.get('kind') === 'hymn' ? 'hymn' : 'song', url.searchParams.get('q') || ''));
      if (route === '/api/bible/live') return json(res, 200, engine.bibleLive(url.searchParams.get('v') || '', String(url.searchParams.get('q') || '').slice(0, 120)));
      if (route === '/api/bible/search') return json(res, 200, engine.bibleSearch(url.searchParams.get('v') || engine.db.settings.bible, String(url.searchParams.get('q') || '').slice(0, 120)));
      if (route === '/fontes.css') { res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end(engine.fonts.css()); return; }
      if (route.startsWith('/fontes/')) { let name = ''; try { name = decodeURIComponent(route.slice(8)); } catch { name = ''; } const file = engine.fonts.file(name); if (!file) { res.writeHead(404); res.end(); return; } return sendFile(req, res, file, 'max-age=604800'); }
      if (route.startsWith('/media/')) {
        const media = engine.mediaById(route.slice(7));
        if (!media) { res.writeHead(404); res.end(); return; }
        return sendFile(req, res, media.path, media.fixed ? 'max-age=86400, immutable' : 'no-cache');
      }
      if (route.startsWith('/capa/')) { const name = path.basename(route); if (!/^[0-9a-f]{16}\.(png|jpg)$/.test(name)) { res.writeHead(404); res.end(); return; } return sendFile(req, res, path.join(engine.dataDir, 'capas', name), 'max-age=86400'); }
      if (route.startsWith('/ppt/') && pptDir) { const name = path.basename(route); if (!/^(\d+\.png|g\d+\.jpg)$/.test(name)) { res.writeHead(404); res.end(); return; } return sendFile(req, res, path.join(pptDir, name), 'no-store'); }
      const page = PAGES[route];
      const file = page ? path.join(webDir, page) : path.join(webDir, path.normalize(route).replace(/^([/\\]|\.\.[/\\]?)+/, ''));
      if (!file.startsWith(webDir)) { res.writeHead(403); res.end(); return; }
      return sendFile(req, res, file, /\.woff2$/.test(file) ? 'max-age=604800' : 'no-cache');
    } catch (error) {
      if (!res.headersSent) json(res, 400, { error: 'Pedido inválido.' }); else res.destroy();
    }
  });
  // A porta só serve se 127.0.0.1:porta cair NESTE programa. No Windows, outro programa pode estar ouvindo só em
  // 127.0.0.1 na mesma porta sem dar erro aqui — e aí as janelas abririam a página dele (vazia) em vez da nossa.
  const busy = (p) => new Promise((done) => { const socket = net.connect({ host: '127.0.0.1', port: p }); const end = (answer) => { socket.destroy(); done(answer); }; socket.setTimeout(400, () => end(false)); socket.once('connect', () => end(true)); socket.once('error', () => end(false)); });
  const mine = (p) => new Promise((done) => { const req = http.get({ host: '127.0.0.1', port: p, path: '/api/quem?' + token, timeout: 1500 }, (res) => { let body = ''; res.on('data', (c) => { body += c; }); res.on('end', () => done(body === 'ds-projetor ' + token)); }); req.on('timeout', () => { req.destroy(); done(false); }); req.on('error', () => done(false)); });
  const listen = (p) => new Promise((resolve, reject) => { const fail = (error) => reject(error); server.once('error', fail); server.listen(p, '0.0.0.0', () => { server.removeListener('error', fail); resolve(); }); });
  return (async () => {
    let last = null;
    for (let p = port, tries = 0; tries < 40; p++, tries++) {
      if (await busy(p)) { last = new Error('porta ' + p + ' em uso por outro programa'); continue; }
      try { await listen(p); } catch (error) { last = error; if (error.code === 'EADDRINUSE' || error.code === 'EACCES') continue; throw error; }
      if (await mine(p)) { engine.port = p; return { server, port: p }; }
      last = new Error('porta ' + p + ' responde por outro programa'); await new Promise((done) => server.close(done));
    }
    throw last || new Error('nenhuma porta livre');
  })();
}
module.exports = { start, addresses };
