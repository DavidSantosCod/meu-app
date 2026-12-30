/* Backup completo num arquivo .zip só: letras, Harpa, Bíblias importadas, temas, fontes, cultos, imagens, vídeos, PDFs e apresentações.
   É um ZIP comum (com ZIP64, para passar de 4 GB) e tudo é lido e gravado aos poucos, sem carregar vídeos na memória. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const MAX32 = 0xffffffff, CHUNK = 4 * 1024 * 1024;
const newId = () => crypto.randomBytes(6).toString('hex');
const clean = (name) => path.basename(String(name).replace(/\\/g, '/')).replace(/[<>:"|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '').slice(-120) || 'arquivo';
const ID = /^[0-9a-z]{4,40}$/i;

/* ---------- ZIP ---------- */
class ZipWriter {
  constructor(file) { this.file = file; this.at = 0; this.entries = []; }
  async open() { this.fd = await fs.promises.open(this.file, 'w'); }
  async put(buffer) { await this.fd.write(buffer, 0, buffer.length, this.at); this.at += buffer.length; }
  header(e) {
    const name = Buffer.from(e.name, 'utf8'), h = Buffer.alloc(30 + name.length + 20);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(45, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(e.method, 8); h.writeUInt16LE(e.time, 10); h.writeUInt16LE(e.date, 12); h.writeUInt32LE(e.crc, 14);
    h.writeUInt32LE(MAX32, 18); h.writeUInt32LE(MAX32, 22); h.writeUInt16LE(name.length, 26); h.writeUInt16LE(20, 28); name.copy(h, 30);
    const x = 30 + name.length; h.writeUInt16LE(1, x); h.writeUInt16LE(16, x + 2); h.writeBigUInt64LE(BigInt(e.size), x + 4); h.writeBigUInt64LE(BigInt(e.packed), x + 12);
    return h;
  }
  entry(name, method) { const d = new Date(); return { name, method, crc: 0, size: 0, packed: 0, offset: this.at, time: d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, date: (d.getFullYear() - 1980) << 9 | (d.getMonth() + 1) << 5 | d.getDate() }; }
  async addText(name, text) {
    const raw = Buffer.from(text, 'utf8'), packed = await new Promise((ok, no) => zlib.deflateRaw(raw, (err, out) => err ? no(err) : ok(out))), e = this.entry(name, 8);
    e.crc = zlib.crc32(raw); e.size = raw.length; e.packed = packed.length; await this.put(this.header(e)); await this.put(packed); this.entries.push(e);
  }
  /** Copia o arquivo para dentro do zip sem comprimir (foto e vídeo já são comprimidos) e, no fim, acerta o tamanho no cabeçalho. */
  async addFile(name, source, onBytes) {
    const input = await fs.promises.open(source, 'r');
    try {
      const e = this.entry(name, 0), buffer = Buffer.allocUnsafe(CHUNK); await this.put(this.header(e));
      for (;;) { const { bytesRead } = await input.read(buffer, 0, CHUNK, null); if (!bytesRead) break; const part = buffer.subarray(0, bytesRead); e.crc = zlib.crc32(part, e.crc); e.size += bytesRead; await this.put(part); onBytes(bytesRead); }
      e.packed = e.size; const h = this.header(e); await this.fd.write(h, 0, h.length, e.offset); this.entries.push(e);
    } finally { await input.close(); }
  }
  async finish() {
    const start = this.at;
    for (const e of this.entries) {
      const name = Buffer.from(e.name, 'utf8'), h = Buffer.alloc(46 + name.length + 28);
      h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(45, 4); h.writeUInt16LE(45, 6); h.writeUInt16LE(0x0800, 8); h.writeUInt16LE(e.method, 10); h.writeUInt16LE(e.time, 12); h.writeUInt16LE(e.date, 14); h.writeUInt32LE(e.crc, 16);
      h.writeUInt32LE(MAX32, 20); h.writeUInt32LE(MAX32, 24); h.writeUInt16LE(name.length, 28); h.writeUInt16LE(28, 30); h.writeUInt32LE(MAX32, 42); name.copy(h, 46);
      const x = 46 + name.length; h.writeUInt16LE(1, x); h.writeUInt16LE(24, x + 2); h.writeBigUInt64LE(BigInt(e.size), x + 4); h.writeBigUInt64LE(BigInt(e.packed), x + 12); h.writeBigUInt64LE(BigInt(e.offset), x + 20);
      await this.put(h);
    }
    const size = this.at - start, n = this.entries.length, z = Buffer.alloc(98), at64 = this.at;
    z.writeUInt32LE(0x06064b50, 0); z.writeBigUInt64LE(44n, 4); z.writeUInt16LE(45, 12); z.writeUInt16LE(45, 14); z.writeBigUInt64LE(BigInt(n), 24); z.writeBigUInt64LE(BigInt(n), 32); z.writeBigUInt64LE(BigInt(size), 40); z.writeBigUInt64LE(BigInt(start), 48);
    z.writeUInt32LE(0x07064b50, 56); z.writeBigUInt64LE(BigInt(at64), 64); z.writeUInt32LE(1, 72);
    z.writeUInt32LE(0x06054b50, 76); z.writeUInt16LE(Math.min(n, 0xffff), 84); z.writeUInt16LE(Math.min(n, 0xffff), 86); z.writeUInt32LE(Math.min(size, MAX32), 88); z.writeUInt32LE(MAX32, 92);
    await this.put(z); await this.fd.sync(); await this.close();
  }
  async close() { if (this.fd) { const fd = this.fd; this.fd = null; await fd.close(); } }
}
class ZipReader {
  constructor(file) { this.file = file; this.map = new Map(); }
  async read(at, length) { const b = Buffer.alloc(length); const { bytesRead } = await this.fd.read(b, 0, length, at); if (bytesRead !== length) throw new Error('arquivo incompleto'); return b; }
  async open() {
    this.fd = await fs.promises.open(this.file, 'r');
    const total = (await this.fd.stat()).size, tail = await this.read(Math.max(0, total - 66000), Math.min(total, 66000));
    let end = tail.length - 22; while (end >= 0 && tail.readUInt32LE(end) !== 0x06054b50) end--;
    if (end < 0) throw new Error('arquivo incompleto');
    let count = tail.readUInt16LE(end + 10), size = tail.readUInt32LE(end + 12), start = tail.readUInt32LE(end + 16);
    if (end >= 20 && tail.readUInt32LE(end - 20) === 0x07064b50) { const z = await this.read(Number(tail.readBigUInt64LE(end - 12)), 56); count = Number(z.readBigUInt64LE(32)); size = Number(z.readBigUInt64LE(40)); start = Number(z.readBigUInt64LE(48)); }
    if (size > 200e6) throw new Error('arquivo inválido');
    const dir = await this.read(start, size);
    for (let i = 0, at = 0; i < count; i++) {
      if (dir.readUInt32LE(at) !== 0x02014b50) throw new Error('arquivo inválido');
      const e = { method: dir.readUInt16LE(at + 10), crc: dir.readUInt32LE(at + 16), packed: dir.readUInt32LE(at + 20), size: dir.readUInt32LE(at + 24), offset: dir.readUInt32LE(at + 42) }, n = dir.readUInt16LE(at + 28), x = dir.readUInt16LE(at + 30), c = dir.readUInt16LE(at + 32);
      for (let p = at + 46 + n; p + 4 <= at + 46 + n + x;) { const id = dir.readUInt16LE(p), len = dir.readUInt16LE(p + 2); if (id === 1) { let q = p + 4; for (const key of ['size', 'packed', 'offset']) if (e[key] === MAX32) { e[key] = Number(dir.readBigUInt64LE(q)); q += 8; } } p += 4 + len; }
      this.map.set(dir.toString('utf8', at + 46, at + 46 + n), e); at += 46 + n + x + c;
    }
  }
  async dataAt(e) { const h = await this.read(e.offset, 30); if (h.readUInt32LE(0) !== 0x04034b50) throw new Error('arquivo inválido'); return e.offset + 30 + h.readUInt16LE(26) + h.readUInt16LE(28); }
  async text(name) {
    const e = this.map.get(name); if (!e) return null;
    if (e.size > 400e6 || e.packed > 400e6) throw new Error('arquivo inválido');
    const raw = await this.read(await this.dataAt(e), e.packed), data = e.method === 8 ? zlib.inflateRawSync(raw, { maxOutputLength: 400e6 }) : raw;
    if (zlib.crc32(data) !== e.crc) throw new Error('arquivo danificado'); return data.toString('utf8');
  }
  /** Grava num nome provisório e só troca para o definitivo depois de conferir que o conteúdo está íntegro. */
  async extract(name, target, onBytes) {
    const e = this.map.get(name); if (!e) return false;
    await fs.promises.mkdir(path.dirname(target), { recursive: true });
    const temp = target + '.parte';
    if (e.method !== 0) { const data = Buffer.from(zlib.inflateRawSync(await this.read(await this.dataAt(e), e.packed))); if (zlib.crc32(data) !== e.crc) return false; await fs.promises.writeFile(temp, data); onBytes(data.length); } else {
      const out = await fs.promises.open(temp, 'w'); let at = await this.dataAt(e), left = e.size, crc = 0; const buffer = Buffer.allocUnsafe(CHUNK);
      try { while (left > 0) { const { bytesRead } = await this.fd.read(buffer, 0, Math.min(CHUNK, left), at); if (!bytesRead) break; const part = buffer.subarray(0, bytesRead); crc = zlib.crc32(part, crc); await out.write(part); at += bytesRead; left -= bytesRead; onBytes(bytesRead); } } finally { await out.close(); }
      if (left || crc !== e.crc) { await fs.promises.rm(temp, { force: true }); return false; }
    }
    await fs.promises.rename(temp, target); return true;
  }
  async close() { if (this.fd) { const fd = this.fd; this.fd = null; await fd.close(); } }
}

/* ---------- o que entra ---------- */
const sizeOf = (file) => { try { const s = fs.statSync(file); return s.isFile() ? s.size : -1; } catch { return -1; } };
const list = (dir) => { try { return fs.readdirSync(dir).map((n) => path.join(dir, n)).filter((f) => sizeOf(f) >= 0); } catch { return []; } };
/** Arquivos de cada parte, com o tamanho; o que não existe mais no computador vai para "missing". */
function collect(engine) {
  const db = engine.db, parts = { image: [], video: [], pdf: [], ppt: [], base: [] }, missing = [];
  const media = [];
  for (const m of engine.mediaList()) {
    const item = { id: m.id, name: m.file || m.name, kind: m.kind };
    if (m.kind === 'youtube' || m.kind === 'stream') { media.push({ ...item, name: m.name, yt: m.yt, url: m.url, service: m.service }); continue; }
    const size = sizeOf(m.path); if (size < 0) { missing.push(m.name); continue; }
    item.entry = 'midias/' + m.id + '/' + clean(m.path); item.size = size; media.push(item);
    parts[m.kind === 'image' ? 'image' : 'video'].push({ entry: item.entry, path: m.path, size });
  }
  for (const pdf of db.pdfs) for (let n = 1; n <= pdf.pages; n++) for (const small of [false, true]) { const file = engine.pdfFile(pdf.id, n, small), size = sizeOf(file); if (size >= 0) parts.pdf.push({ entry: `pdf/${pdf.id}/${path.basename(file)}`, path: file, size }); }
  const ppt = {};
  for (const culto of db.cultos.list) for (const item of culto.items || []) if (item.spec && item.spec.type === 'ppt' && item.spec.path && !ppt[item.spec.path]) {
    const size = sizeOf(item.spec.path); if (size < 0) { missing.push(path.basename(item.spec.path)); continue; }
    const entry = 'apresentacoes/' + crypto.createHash('md5').update(item.spec.path).digest('hex').slice(0, 10) + '/' + clean(item.spec.path);
    ppt[item.spec.path] = entry; parts.ppt.push({ entry, path: item.spec.path, size });
  }
  for (const b of db.bibles) { const file = path.join(engine.libDir, 'bibles', b.k + '.json'), size = sizeOf(file); if (size >= 0) parts.base.push({ entry: 'biblias/' + b.k + '.json', path: file, size }); }
  for (const file of list(engine.fonts.dir)) parts.base.push({ entry: 'fontes/' + path.basename(file), path: file, size: sizeOf(file) });
  return { parts, missing: [...new Set(missing)], media, ppt };
}
const total = (files) => files.reduce((sum, f) => sum + f.size, 0);
const SETTINGS = ['bible', 'bible2', 'stageIdle', 'introBlank', 'hymnChorus', 'church', 'uiTheme', 'fade', 'pptTheme', 'alertPos', 'trans', 'wordBg', 'hlWords', 'stageNext', 'stageNextLines', 'streamBrowser', 'songSplit', 'caption']; // senha, porta, pasta e monitores são deste computador e não entram

class Backup {
  constructor(engine) { this.engine = engine; this.busy = false; this.stop = false; this.source = ''; }
  info() {
    const { parts, missing } = collect(this.engine), db = this.engine.db, n = (kind) => ({ count: parts[kind].length, size: total(parts[kind]) });
    return { ok: true, songs: db.songs.length, hymns: db.hymns.length, bibles: db.bibles.length, cultos: db.cultos.list.length, presets: db.presets.length, base: total(parts.base), image: n('image'), video: n('video'), pdf: { count: db.pdfs.length, size: total(parts.pdf) }, ppt: n('ppt'), missing: missing.slice(0, 30), missingCount: missing.length };
  }
  say(text, done, all) { this.engine.emit('push', { type: 'backup', text, pct: all ? Math.min(100, Math.floor(done / all * 100)) : 0 }); }
  /** Avisa o andamento no máximo 5 vezes por segundo e atende o botão Cancelar. */
  meter(text, all) { let done = 0, last = 0; return (n) => { if (this.stop) throw new Error('CANCELADO'); done += n; const now = Date.now(); if (now - last > 200) { last = now; this.say(text, done, all); } }; }
  async run(work) {
    if (this.busy) return { error: 'Já há um backup em andamento. Espere terminar.' };
    this.busy = true; this.stop = false;
    try { return await work(); } catch (error) {
      if (error.message === 'CANCELADO') return { ok: true, canceled: true };
      return { error: error.code === 'ENOSPC' ? 'Faltou espaço no disco.' : error.code === 'EACCES' || error.code === 'EPERM' ? 'O Windows não deixou gravar nesse lugar. Escolha outra pasta.' : 'O backup não terminou: ' + String(error.message || error).slice(0, 200) };
    } finally { this.busy = false; }
  }
  async free(dir, need) { try { const s = await fs.promises.statfs(dir); if (s.bavail * s.bsize < need + 50e6) { const e = new Error(); e.code = 'ENOSPC'; throw e; } } catch (e) { if (e.code === 'ENOSPC') throw e; } }
  save(target, want) {
    return this.run(async () => {
      const engine = this.engine, db = engine.db; engine.flushAll();
      const { parts, missing, media, ppt } = collect(engine), use = { base: true, image: !!want.image, video: !!want.video, pdf: !!want.pdf, ppt: !!want.ppt };
      const files = Object.keys(parts).filter((k) => use[k]).flatMap((k) => parts[k]), all = total(files);
      if (files.some((f) => path.resolve(f.path) === path.resolve(target))) return { error: 'Escolha outro nome para o backup.' };
      await this.free(path.dirname(target), all);
      const data = { app: 'DS-Projetor', version: 3, date: new Date().toISOString(), songs: db.songs, hymns: db.hymns, themes: db.themes, presets: db.presets, styles: db.styles, alerts: db.alerts, raffle: db.raffle, bibles: db.bibles, names: db.names, fits: db.fits, sounds: db.sounds, history: db.history, settings: Object.fromEntries(SETTINGS.filter((k) => db.settings[k] !== undefined).map((k) => [k, db.settings[k]])),
        cultos: { active: db.cultos.active, list: db.cultos.list }, media: media.filter((m) => !m.entry || use[m.kind === 'image' ? 'image' : 'video']), pdfs: use.pdf ? db.pdfs : [], ppt: use.ppt ? ppt : {} };
      const temp = target + '.parte', zip = new ZipWriter(temp), meter = this.meter('Guardando', all);
      try {
        await zip.open(); await zip.addText('backup.json', JSON.stringify(data)); await zip.addText('LEIA-ME.txt', 'Backup do DS-Projetor. Para usar: Configurações > Backup completo > Restaurar backup.\r\nAs imagens e os vídeos estão na pasta "midias".\r\n');
        const lost = [];
        for (const f of files) { const mark = zip.at; try { await zip.addFile(f.entry, f.path, meter); } catch (error) { if (error.message === 'CANCELADO' || error.code === 'ENOSPC') throw error; zip.at = mark; lost.push(path.basename(f.path)); } }
        await zip.finish(); await fs.promises.rm(target, { force: true }); await fs.promises.rename(temp, target);
        const gone = [...missing, ...lost]; this.say('Pronto', 1, 1);
        return { ok: true, file: target, size: sizeOf(target), missing: gone.slice(0, 30), missingCount: gone.length };
      } catch (error) { await zip.close().catch(() => {}); await fs.promises.rm(temp, { force: true }).catch(() => {}); throw error; }
    });
  }
  /** Abre o arquivo escolhido e conta o que tem dentro, sem mudar nada no programa. */
  async look(file) {
    this.source = '';
    try {
      const { data, zip } = await this.load(file), count = (x) => Array.isArray(x) ? x.length : 0; if (zip) await zip.close();
      const media = Array.isArray(data.media) ? data.media : [], size = (kind) => media.filter((m) => m && (kind === 'image' ? m.kind === 'image' : m.kind === 'video' || m.kind === 'audio')).reduce((s, m) => s + (Number(m.size) || 0), 0);
      this.source = file;
      return { ok: true, name: path.basename(file), date: String(data.date || '').slice(0, 30), songs: count(data.songs), hymns: count(data.hymns), bibles: count(data.bibles), cultos: count(data.cultos && data.cultos.list), presets: count(data.presets), themes: !!data.themes, image: { count: media.filter((m) => m && m.kind === 'image').length, size: size('image') }, video: { count: media.filter((m) => m && ['video', 'audio'].includes(m.kind)).length, size: size('video') }, links: media.filter((m) => m && ['youtube', 'stream'].includes(m.kind)).length, pdf: { count: count(data.pdfs) }, ppt: { count: Object.keys(data.ppt || {}).length } };
    } catch (error) { return { error: 'Não consegui abrir esse backup: ' + (/incompleto|danificado/.test(error.message) ? 'o arquivo está incompleto ou danificado.' : /DS-Projetor/.test(error.message) ? error.message : 'o arquivo não é um backup do DS-Projetor.') }; }
  }
  async load(file) {
    if (/\.json$/i.test(file)) { if (sizeOf(file) > 200e6) throw new Error('inválido'); const data = JSON.parse((await fs.promises.readFile(file, 'utf8')).replace(/^\ufeff/, '')); if (!data || data.app !== 'DS-Projetor') throw new Error('esse arquivo não é um backup do DS-Projetor.'); return { data, zip: null }; }
    const zip = new ZipReader(file);
    try { await zip.open(); const text = await zip.text('backup.json'), data = text && JSON.parse(text); if (!data || data.app !== 'DS-Projetor') throw new Error('esse arquivo não é um backup do DS-Projetor.'); return { data, zip }; } catch (error) { await zip.close().catch(() => {}); throw error; }
  }
  /** Traz o conteúdo do backup. Sem `over`, só acrescenta o que falta; com `over`, o que existe nos dois lados fica como no backup. Nada que só existe aqui é apagado. */
  restore(want, over) {
    if (!this.source) return Promise.resolve({ error: 'Escolha o arquivo de backup primeiro.' });
    return this.run(async () => {
      const { data, zip } = await this.load(this.source);
      try { return await this.apply(data, zip, want, over); } finally { if (zip) await zip.close().catch(() => {}); this.engine.flushAll(); }
    });
  }
  async apply(data, zip, want, over) {
    const engine = this.engine, db = engine.db, arr = (x) => Array.isArray(x) ? x.filter((v) => v && typeof v === 'object') : [], obj = (x) => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, str = (x, n) => String(x == null ? '' : x).slice(0, n);
    const got = { songs: 0, hymns: 0, bibles: 0, cultos: 0, media: 0, pdf: 0, ppt: 0, presets: 0 }, bad = [], { plain } = require('./web/core.js'), songMap = {}, bibleMap = {}, pptMap = {};
    // Primeiro os arquivos (a parte que pode falhar ou ser cancelada); as listas só mudam depois.
    const jobs = [], newMedia = [], newPdfs = [], inMedia = new Set(engine.scanned.map((m) => m.id)), fileOk = (m) => m && sizeOf(m.path) >= 0;
    for (const m of arr(data.media)) {
      if (!ID.test(m.id) || !['image', 'video', 'audio', 'youtube', 'stream'].includes(m.kind)) continue;
      const link = m.kind === 'youtube' || m.kind === 'stream', old = db.media.find((x) => x.id === m.id);
      if (!(link ? want.image || want.video : want[m.kind === 'image' ? 'image' : 'video']) || inMedia.has(m.id)) continue;
      if (link) { if (!old && (m.kind === 'youtube' ? m.yt && typeof m.yt === 'object' : /^https:\/\//.test(m.url))) newMedia.push({ id: m.id, name: str(m.name, 200), path: '', kind: m.kind, ...(m.kind === 'youtube' ? { yt: { v: str(m.yt.v, 20), list: str(m.yt.list, 60), ...(m.yt.live ? { live: true } : {}), ...(m.yt.channel ? { channel: str(m.yt.channel, 200) } : {}) } } : { url: str(m.url, 1500), service: str(m.service, 60) }) }); continue; }
      if (old && fileOk(old)) continue;
      const local = 'midias/' + m.id + '/' + clean(m.entry), kindOk = { image: engine.constructor.IMG, video: engine.constructor.VID, audio: engine.constructor.AUD }[m.kind].test(local), e = zip && zip.map.get(String(m.entry));
      if (!e || !kindOk) { bad.push(str(m.name, 80)); continue; }
      jobs.push({ entry: m.entry, size: e.size, target: path.join(engine.libDir, ...local.split('/')), done: () => { newMedia.push({ id: m.id, name: str(m.name, 200), path: path.join(engine.libDir, ...local.split('/')), local, kind: m.kind }); }, name: m.name });
    }
    if (want.pdf && zip) for (const p of arr(data.pdfs)) {
      if (!/^[0-9a-f]{12}$/.test(p.id) || !(p.pages >= 1 && p.pages <= 600) || db.pdfs.some((x) => x.id === p.id)) continue;
      const pages = []; for (let n = 1; n <= p.pages; n++) for (const s of ['', 's']) pages.push(`${n}${s}.jpg`);
      if (pages.some((f) => !zip.map.has(`pdf/${p.id}/${f}`))) { bad.push(str(p.name, 80)); continue; }
      const state = { left: pages.length }; pages.forEach((f) => { const entry = `pdf/${p.id}/${f}`; jobs.push({ entry, size: zip.map.get(entry).size, target: path.join(engine.libDir, 'pdf', p.id, f), name: p.name, done: () => { if (--state.left === 0) newPdfs.push({ id: p.id, name: str(p.name, 120), pages: Number(p.pages), refs: obj(p.refs), heads: Array.isArray(p.heads) ? p.heads.map((h) => str(h, 60)) : [] }); } }); });
    }
    if (want.ppt && zip) for (const [from, entry] of Object.entries(obj(data.ppt))) {
      const m = /^apresentacoes\/([0-9a-f]{10})\/([^/\\]+)$/.exec(String(entry)), e = m && zip.map.get(entry); if (!e || !/\.(pptx?|ppsx?|pptm|odp)$/i.test(entry)) continue;
      if (sizeOf(from) >= 0) continue; // a apresentação ainda está no lugar de sempre
      const target = path.join(engine.dataDir, 'apresentacoes', m[1], clean(m[2])); if (sizeOf(target) === e.size) { pptMap[from] = target; continue; }
      jobs.push({ entry, size: e.size, target, name: m[2], done: () => { pptMap[from] = target; got.ppt++; } });
    }
    const bibles = []; if (want.bibles && zip) for (const b of arr(data.bibles)) {
      if (!/^imp[0-9a-f]{4,20}$/.test(b.k) || db.bibles.some((x) => x.k === b.k)) continue;
      const same = db.bibles.find((x) => plain(x.n) === plain(str(b.n, 60))); if (same) { bibleMap[b.k] = same.k; continue; }
      let text; try { const t = JSON.parse(await zip.text('biblias/' + b.k + '.json')); if (!t || !Array.isArray(t.b) || t.b.length !== 66) throw new Error(); text = JSON.stringify(t); } catch { bad.push('Bíblia ' + str(b.n, 60)); continue; }
      bibles.push({ k: b.k, a: str(b.a, 14), n: str(b.n, 60), text });
    }
    const all = jobs.reduce((s, j) => s + j.size, 0), meter = this.meter('Restaurando', all); await this.free(engine.libDir, all);
    for (const job of jobs) { if (await zip.extract(job.entry, job.target, meter)) job.done(); else bad.push(str(job.name, 80)); }

    if (want.songs) {
      const byId = new Map(db.songs.map((s) => [s.id, s])), key = (s) => plain(str(s.title, 200) + '|' + str(s.artist, 200)), byName = new Map(db.songs.map((s) => [key(s), s]));
      for (const s of arr(data.songs)) {
        if (!s.title || typeof s.text !== 'string') continue;
        const item = { ...(s.split != null ? { split: s.split } : {}), ...(s.repeat ? { repeat: true } : {}), id: ID.test(s.id) ? s.id : newId(), title: str(s.title, 200), artist: str(s.artist, 200), text: str(s.text, 200000) }, old = byId.get(item.id) || byName.get(key(item));
        if (old) { if (old.id !== s.id) songMap[s.id] = old.id; if (over && (old.text !== item.text || old.title !== item.title || old.artist !== item.artist || old.split !== item.split || !!old.repeat !== !!item.repeat)) { Object.assign(old, item, { id: old.id }); got.songs++; } } else { db.songs.push(item); byId.set(item.id, item); byName.set(key(item), item); got.songs++; }
      }
      engine.save('songs');
    }
    if (want.hymns) {
      const map = new Map(db.hymns.map((h) => [h.n, h]));
      for (const h of arr(data.hymns)) if (h.n > 0 && Array.isArray(h.s) && (over || !map.has(h.n))) { const item = { ...h, n: Number(h.n), t: str(h.t, 200), s: h.s.map((x) => ({ c: x && x.c ? 1 : 0, x: str(x && x.x, 5000) })) }; if (JSON.stringify(map.get(h.n)) !== JSON.stringify(item)) { map.set(item.n, item); got.hymns++; } }
      db.hymns = [...map.values()].sort((x, y) => x.n - y.n); engine.save('hymns');
    }
    for (const b of bibles) { fs.writeFileSync(path.join(engine.libDir, 'bibles', b.k + '.json'), b.text); db.bibles.push({ k: b.k, a: b.a, n: b.n }); got.bibles++; }
    if (bibles.length) engine.save('bibles');
    // Histórico: junta sem repetir o que já está aqui.
    if (arr(data.history).length) { const have = new Set(arr(db.history).map((x) => x.id)); db.history = arr(db.history).concat(arr(data.history).filter((x) => x && typeof x === 'object' && /^[0-9a-f]{12}$/.test(x.id) && !have.has(x.id) && ['song', 'hymn', 'bible'].includes(x.type) && /^\d{4}-\d\d-\d\d$/.test(x.date) && Number.isFinite(x.end) && Number.isFinite(x.secs)).map((x) => ({ ...x, title: str(x.title, 200), artist: str(x.artist, 200), name: str(x.name, 200), ...(x.type === 'bible' ? { verses: arr(x.verses).filter(Number.isInteger) } : {}) }))).sort((x, y) => x.end - y.end); engine.save('history'); }
    for (const m of newMedia) { const old = db.media.find((x) => x.id === m.id); if (old) Object.assign(old, { path: m.path, local: m.local }); else db.media.push(m); got.media++; }
    if (newMedia.length) { engine.save('media'); const names = obj(data.names), fits = obj(data.fits), sounds = obj(data.sounds); for (const m of newMedia) { const snd = sounds[m.id]; if (snd && typeof snd === 'object' && Number.isFinite(snd.volume) && !db.sounds[m.id]) db.sounds[m.id] = { volume: Math.min(1, Math.max(0, snd.volume)), mute: !!snd.mute, loop: !!snd.loop }; if (names[m.id] && !db.names[m.id]) db.names[m.id] = str(names[m.id], 200); if (['contain', 'cover', 'fill'].includes(fits[m.id]) && !db.fits[m.id]) db.fits[m.id] = fits[m.id]; } engine.save('names'); engine.save('fits'); engine.save('sounds'); }
    if (newPdfs.length) { db.pdfs.push(...newPdfs); got.pdf = newPdfs.length; engine.save('pdfs'); }

    if (want.themes) {
      const themes = obj(data.themes);
      // Tema padrão que ainda está como veio de fábrica recebe o do backup mesmo sem "substituir".
      for (const kind of Object.keys(db.themes)) if (themes[kind] && (over || JSON.stringify(db.themes[kind]) === JSON.stringify(engine.fixTheme(null, kind)))) db.themes[kind] = engine.fixTheme(themes[kind], kind);
      for (const p of arr(data.presets)) if (ID.test(p.id)) { const old = db.presets.find((x) => x.id === p.id), item = { id: p.id, name: str(p.name, 60), theme: engine.fixTheme(p.theme, 'song') }; if (!old) { db.presets.push(item); got.presets++; } else if (over) Object.assign(old, item); }
      const ids = new Set(db.alerts.map((x) => x.id)); for (const x of arr(data.alerts)) if (x.text && !ids.has(x.id)) db.alerts.push({ id: ID.test(x.id) ? x.id : newId(), name: str(x.name, 60), text: str(x.text, 400) });
      if (over && data.settings) await engine.command('settings.set', Object.fromEntries(SETTINGS.filter((k) => obj(data.settings)[k] !== undefined).map((k) => [k, data.settings[k]])));
      if (zip) {
        const fonts = JSON.parse(await zip.text('fontes/fontes.json').catch(() => null) || '[]'), have = engine.fonts.list(), names = new Set(have.map((f) => f.family.toLowerCase())); let added = false;
        for (const f of arr(fonts)) if (f.family && Array.isArray(f.faces) && !names.has(String(f.family).toLowerCase())) {
          let ok = f.faces.length > 0; for (const face of f.faces) { const file = clean(face.file); if (file !== face.file || !/\.(ttf|otf|woff2?)$/i.test(file) || !(sizeOf(path.join(engine.fonts.dir, file)) >= 0 || await zip.extract('fontes/' + file, path.join(engine.fonts.dir, file), () => {}))) ok = false; }
          if (ok) { have.push(f); added = true; }
        }
        if (added) { have.sort((a, b) => a.family.localeCompare(b.family, 'pt')); engine.fonts.write(have); engine.emit('db', 'fonts'); }
      }
      engine.save('themes'); engine.save('presets'); engine.save('alerts');
    }
    // Estilo escolhido por música/hino: a chave é "song:<id>".
    if (want.themes || want.songs) { for (const [key, value] of Object.entries(obj(data.styles))) { const m = /^song:(.+)$/.exec(key), to = m && songMap[m[1]] ? 'song:' + songMap[m[1]] : key; if (value && typeof value === 'object' && (over || !db.styles[to])) db.styles[to] = value; } engine.save('styles'); }
    if (want.cultos) {
      const fresh = db.cultos.list.length === 1 && !(db.cultos.list[0].items || []).length && !db.cultos.list[0].wall && !(db.cultos.list[0].days || []).length ? db.cultos.list[0].id : '';
      for (const c of arr(data.cultos && data.cultos.list)) {
        if (!ID.test(c.id)) continue;
        const items = arr(c.items).filter((x) => x.spec && typeof x.spec === 'object').map((x) => { const spec = { ...x.spec }; if (spec.type === 'song' && songMap[spec.id]) spec.id = songMap[spec.id]; if (spec.type === 'bible' && bibleMap[spec.v]) spec.v = bibleMap[spec.v]; if (spec.type === 'ppt' && pptMap[spec.path]) spec.path = pptMap[spec.path]; return { ...x, id: ID.test(x.id) ? x.id : newId(), title: str(x.title, 300), spec }; });
        const item = { id: c.id, name: str(c.name, 80), items, days: Array.isArray(c.days) ? c.days.filter((d) => d >= 0 && d <= 6) : [], weeks: Array.isArray(c.weeks) ? c.weeks.filter((w) => w >= 1 && w <= 5) : [], icon: str(c.icon, 8), color: /^#[0-9a-f]{6}$/i.test(c.color) ? c.color : '', time: str(c.time, 5), wall: c.wall ? engine.fixWall(c.wall) : null }, old = db.cultos.list.find((x) => x.id === c.id);
        if (!old) { db.cultos.list.push(item); got.cultos++; } else if (over) { Object.assign(old, item); got.cultos++; }
      }
      if (fresh && got.cultos && !arr(data.cultos.list).some((c) => c.id === fresh)) { db.cultos.list = db.cultos.list.filter((c) => c.id !== fresh); db.cultos.active = db.cultos.list.some((c) => c.id === data.cultos.active) ? data.cultos.active : db.cultos.list[0].id; }
      db.roteiro = engine.activeCulto().items; engine.save('cultos'); engine.emit('db', 'roteiro');
    }
    engine.updateWall(); engine.refreshDeck(); engine.changed(); this.say('Pronto', 1, 1);
    return { ok: true, got, bad: bad.slice(0, 30), badCount: bad.length };
  }
}
module.exports = { Backup, ZipReader, ZipWriter };
