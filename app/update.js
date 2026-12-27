/* Atualização pela internet: confere a versão publicada, baixa o pacote do programa, valida o sha256 e deixa pronto para a próxima abertura. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const crypto = require('node:crypto');

const SOURCE = process.env.DS_UPDATE_URL || 'https://raw.githubusercontent.com/DavidSantosCod/meu-app/ds-projetor/';
const buildOf = (dir) => { try { return Number(JSON.parse(fs.readFileSync(path.join(dir, 'build.json'), 'utf8')).build) || 0; } catch { return 0; } };

/** Leitor de ZIP mínimo (sem dependências): só arquivos guardados ou comprimidos com deflate, dentro de app/. */
function unzip(buffer, target) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('pacote inválido');
  const count = buffer.readUInt16LE(end + 10);
  let at = buffer.readUInt32LE(end + 16), files = 0;
  for (let i = 0; i < count; i++) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error('pacote inválido');
    const method = buffer.readUInt16LE(at + 10), size = buffer.readUInt32LE(at + 20), nameLength = buffer.readUInt16LE(at + 28), extra = buffer.readUInt16LE(at + 30), comment = buffer.readUInt16LE(at + 32), local = buffer.readUInt32LE(at + 42);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);
    at += 46 + nameLength + extra + comment;
    if (name.endsWith('/')) continue;
    const parts = name.split('/');
    if (parts[0] !== 'app' || parts.some((p) => p === '..' || p === '' || /[\\:]/.test(p))) throw new Error('pacote com caminho estranho: ' + name);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const raw = buffer.subarray(start, start + size);
    const data = method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null;
    if (!data) throw new Error('compressão não suportada');
    const file = path.join(target, ...parts);
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, data); files++;
  }
  return files;
}

class Updater {
  constructor({ appDir, updatesDir, onReady }) { this.appDir = appDir; this.dir = updatesDir; this.onReady = onReady; this.current = buildOf(appDir); this.ready = 0; this.busy = false; this.cleanup(); }
  /** Apaga atualizações mais antigas que a versão em uso. */
  cleanup() {
    try { for (const name of fs.readdirSync(this.dir)) { const number = Number(name); if (!(number >= this.current)) fs.rmSync(path.join(this.dir, name), { recursive: true, force: true }); else if (number > this.current && fs.existsSync(path.join(this.dir, name, 'pronto')) && !fs.existsSync(path.join(this.dir, name, 'falhou'))) this.ready = Math.max(this.ready, number); } } catch { /* pasta ainda não existe */ }
  }
  info() { return { build: this.current, ready: this.ready }; }
  async check() {
    if (this.busy) return { ok: true, status: 'ocupado', message: 'Já estou procurando atualização.' };
    this.busy = true;
    try {
      const response = await fetch(SOURCE + 'versao.json?t=' + Date.now(), { signal: AbortSignal.timeout(15000), cache: 'no-store' });
      if (!response.ok) throw new Error('servidor respondeu ' + response.status);
      const remote = await response.json(), build = Number(remote.build) || 0;
      if (!(build > this.current)) return { ok: true, status: 'atual', message: 'Você já está na versão mais recente (' + this.current + ').' };
      if (build <= this.ready) return { ok: true, status: 'pronta', build, message: 'A versão ' + build + ' já foi baixada. Reinicie o programa para usar.' };
      if (fs.existsSync(path.join(this.dir, String(build), 'falhou'))) return { ok: true, status: 'falhou', message: 'A versão ' + build + ' não abriu neste computador; continuo na ' + this.current + '.' };
      if (!/^[0-9a-f]{64}$/.test(String(remote.sha256)) || !/^[\w.-]+\.zip$/.test(String(remote.file))) throw new Error('descrição da versão incompleta');
      const pack = await fetch(SOURCE + remote.file + '?t=' + build, { signal: AbortSignal.timeout(180000), cache: 'no-store' });
      if (!pack.ok) throw new Error('pacote respondeu ' + pack.status);
      const buffer = Buffer.from(await pack.arrayBuffer());
      if (crypto.createHash('sha256').update(buffer).digest('hex') !== remote.sha256) throw new Error('o pacote baixado não confere com o publicado');
      const final = path.join(this.dir, String(build)), temp = final + '.baixando';
      fs.rmSync(temp, { recursive: true, force: true }); fs.rmSync(final, { recursive: true, force: true });
      unzip(buffer, temp);
      if (buildOf(path.join(temp, 'app')) !== build || !fs.existsSync(path.join(temp, 'app', 'main.js'))) throw new Error('pacote não é a versão anunciada');
      fs.renameSync(temp, final); fs.writeFileSync(path.join(final, 'pronto'), new Date().toISOString());
      this.ready = build;
      if (this.onReady) this.onReady(build, String(remote.notes || '').slice(0, 300));
      return { ok: true, status: 'baixada', build, message: 'Versão ' + build + ' baixada. Vale na próxima vez que o programa abrir.' };
    } catch (error) {
      return { error: 'Não consegui procurar atualização: ' + String(error && error.message || error).slice(0, 160) };
    } finally { this.busy = false; }
  }
}
/** Lista os arquivos de um ZIP qualquer (nome e conteúdo), sem gravar nada. Usado para abrir os pacotes baixados do Canva. */
function zipEntries(buffer) {
  let end = buffer.length - 22;
  while (end >= 0 && buffer.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('zip inválido');
  const count = buffer.readUInt16LE(end + 10), out = [];
  let at = buffer.readUInt32LE(end + 16);
  for (let i = 0; i < count && i < 500; i++) {
    if (buffer.readUInt32LE(at) !== 0x02014b50) throw new Error('zip inválido');
    const method = buffer.readUInt16LE(at + 10), size = buffer.readUInt32LE(at + 20), nameLength = buffer.readUInt16LE(at + 28), extra = buffer.readUInt16LE(at + 30), comment = buffer.readUInt16LE(at + 32), local = buffer.readUInt32LE(at + 42);
    const name = buffer.toString('utf8', at + 46, at + 46 + nameLength);
    at += 46 + nameLength + extra + comment;
    if (name.endsWith('/')) continue;
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28), raw = buffer.subarray(start, start + size);
    out.push({ name, data: method === 0 ? raw : method === 8 ? zlib.inflateRawSync(raw) : null });
  }
  return out;
}
module.exports = { Updater, unzip, zipEntries, buildOf };
