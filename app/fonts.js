/* Fontes extras: baixadas do Google Fonts ou importadas de arquivo. Ficam em <dados>/fontes, com a lista em fontes.json. */
const fs = require('fs');
const path = require('path');

const FONT_EXT = /\.(ttf|otf|woff2?)$/i;
const FORMAT = { '.ttf': 'truetype', '.otf': 'opentype', '.woff': 'woff', '.woff2': 'woff2' };
const slug = (text) => String(text).normalize('NFD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-').toLowerCase().slice(0, 50) || 'fonte';
const cleanFamily = (text) => String(text).replace(/["'\\<>{};]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);

/** Nome da família e do estilo gravados no arquivo (TTF/OTF). Nos outros formatos, vale o nome do arquivo. */
function readNames(file) {
  try {
    const b = fs.readFileSync(file);
    const tag = b.toString('latin1', 0, 4);
    if (!['\x00\x01\x00\x00', 'OTTO', 'true'].includes(tag)) return null;
    const count = b.readUInt16BE(4);
    for (let i = 0; i < count; i++) {
      const at = 12 + i * 16;
      if (b.toString('latin1', at, at + 4) !== 'name') continue;
      const base = b.readUInt32BE(at + 8), n = b.readUInt16BE(base + 2), strings = base + b.readUInt16BE(base + 4), found = {};
      for (let k = 0; k < n; k++) {
        const r = base + 6 + k * 12, platform = b.readUInt16BE(r), id = b.readUInt16BE(r + 6), len = b.readUInt16BE(r + 8), off = strings + b.readUInt16BE(r + 10);
        if (![1, 2, 16, 17].includes(id) || off + len > b.length) continue;
        let text = '';
        if (platform === 3 || platform === 0) { for (let p = 0; p + 1 < len; p += 2) text += String.fromCharCode(b.readUInt16BE(off + p)); } else text = b.toString('latin1', off, off + len);
        if (text && (!found[id] || platform === 3)) found[id] = text;
      }
      const family = cleanFamily(found[16] || found[1] || '');
      return family ? { family, style: String(found[17] || found[2] || '') } : null;
    }
  } catch { /* arquivo ilegível: cai no nome do arquivo */ }
  return null;
}
function namesFromFile(file) {
  const stem = path.basename(file).replace(FONT_EXT, '');
  const m = /^(.*?)[-_ ]?(thin|extralight|light|regular|medium|semibold|bold|extrabold|black|italic|variablefont.*)*$/i.exec(stem);
  const family = cleanFamily((m && m[1] || stem).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]+/g, ' '));
  return { family: family || cleanFamily(stem), style: stem.slice((m && m[1] || stem).length) };
}

class Fonts {
  constructor(dirOf) { this.dirOf = dirOf; this.rev = Date.now(); }
  get dir() { const dir = path.join(this.dirOf(), 'fontes'); fs.mkdirSync(dir, { recursive: true }); return dir; }
  list() { try { const list = JSON.parse(fs.readFileSync(path.join(this.dir, 'fontes.json'), 'utf8')); return Array.isArray(list) ? list.filter((f) => f && f.family && Array.isArray(f.faces)) : []; } catch { return []; } }
  write(list) { fs.writeFileSync(path.join(this.dir, 'fontes.json'), JSON.stringify(list, null, 1)); this.rev = Date.now(); }
  families() { return this.list().map((f) => ({ family: f.family, source: f.source || 'arquivo' })); }
  file(name) { const safe = path.basename(String(name)); return FONT_EXT.test(safe) ? path.join(this.dir, safe) : null; }
  css() {
    return this.list().map((font) => font.faces.map((face) => `@font-face{font-family:"${cleanFamily(font.family)}";font-weight:${/^\d{3}( \d{3})?$/.test(face.weight) ? face.weight : '100 900'};font-display:swap;src:url(/fontes/${encodeURIComponent(path.basename(face.file))}) format('${FORMAT[path.extname(face.file).toLowerCase()] || 'woff2'}')${face.range && /^[U+0-9A-Fa-f,\-? ]+$/.test(face.range) ? ';unicode-range:' + face.range : ''}}`).join('\n')).join('\n');
  }
  /** Uma família com um peso só serve para tudo; com normal e negrito, cada um cobre a sua metade. */
  static spread(faces) {
    const bold = faces.some((f) => f.bold), regular = faces.some((f) => !f.bold);
    return faces.map((f) => ({ file: f.file, bold: !!f.bold, range: f.range || '', weight: bold && regular ? (f.bold ? '601 900' : '100 600') : '100 900' }));
  }
  put(family, faces, source) {
    const list = this.list().filter((f) => f.family.toLowerCase() !== family.toLowerCase());
    list.push({ family, source, faces: Fonts.spread(faces) }); list.sort((a, b) => a.family.localeCompare(b.family, 'pt')); this.write(list);
  }
  /** Importa arquivos de fonte do computador (são copiados para a pasta de dados). */
  importFiles(files) {
    const groups = new Map();
    for (const file of files) {
      if (!FONT_EXT.test(file)) continue;
      let stat; try { stat = fs.statSync(file); } catch { continue; }
      if (!stat.isFile() || stat.size > 30 * 1024 * 1024) continue;
      const names = readNames(file) || namesFromFile(file);
      if (/italic|oblique/i.test(names.style) && !/italic|oblique/i.test(names.family)) continue; // itálico não é usado na projeção
      const target = slug(names.family) + '-' + slug(names.style || 'regular') + path.extname(file).toLowerCase();
      fs.copyFileSync(file, path.join(this.dir, target));
      if (!groups.has(names.family)) groups.set(names.family, []);
      groups.get(names.family).push({ file: target, bold: /bold|black|heavy/i.test(names.style) && !/semi|demi/i.test(names.style), rank: /regular|^$|book|medium/i.test(names.style) || /bold/i.test(names.style) ? 0 : 1 });
    }
    for (const [family, faces] of groups) {
      // Fica um arquivo para o normal e um para o negrito, preferindo Regular e Bold.
      const pickOne = (bold) => faces.filter((f) => f.bold === bold).sort((a, b) => a.rank - b.rank)[0];
      const old = (this.list().find((f) => f.family.toLowerCase() === family.toLowerCase()) || { faces: [] }).faces.filter((f) => !f.range);
      const chosen = [pickOne(false) || old.find((f) => !f.bold), pickOne(true) || old.find((f) => f.bold)].filter(Boolean);
      this.put(family, chosen, 'arquivo');
    }
    return [...groups.keys()];
  }
  /** Baixa uma família do Google Fonts pelo nome (pesos normal e negrito, alfabeto latino). */
  async google(name, base) {
    const family = cleanFamily(name).replace(/\b\w/g, (c) => c.toUpperCase());
    if (!family) throw new Error('Diga o nome da fonte.');
    const root = base || 'https://fonts.googleapis.com', agent = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' };
    let css = '';
    for (const weights of [':wght@500;700', ':wght@400;700', '']) {
      let res; try { res = await fetch(`${root}/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}${weights}&display=swap`, { headers: agent, signal: AbortSignal.timeout(20000) }); } catch { throw new Error('Não consegui falar com o Google Fonts. Confira a internet.'); }
      if (res.ok) { css = await res.text(); break; }
    }
    if (!css) throw new Error(`Não achei a fonte “${family}” no Google Fonts. Confira o nome (ex.: Great Vibes).`);
    const faces = [], seen = new Map();
    for (const block of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*{([^}]*)}/g)) {
      const subset = block[1], body = block[2];
      if (!['latin', 'latin-ext'].includes(subset) || /font-style:\s*italic/.test(body)) continue;
      const url = ((base ? /url\((https?:\/\/[^)]+\.woff2)\)/ : /url\((https:\/\/[^)]+\.woff2)\)/).exec(body) || [])[1], weight = Number((/font-weight:\s*(\d+)/.exec(body) || [])[1] || 400), range = (/unicode-range:\s*([^;]+)/.exec(body) || [])[1] || '';
      const real = (/font-family:\s*'([^']+)'/.exec(body) || [])[1];
      if (!url || !(base || new URL(url).hostname === 'fonts.gstatic.com')) continue;
      if (!seen.has(url)) {
        const file = `${slug(real || family)}-${seen.size + 1}-${subset}.woff2`;
        let res; try { res = await fetch(url, { headers: agent, signal: AbortSignal.timeout(30000) }); } catch { res = null; }
        if (!res || !res.ok) throw new Error('O download da fonte falhou no meio. Tente de novo.');
        const data = Buffer.from(await res.arrayBuffer());
        if (data.length > 5 * 1024 * 1024 || data.toString('latin1', 0, 4) !== 'wOF2') throw new Error('O arquivo recebido não é uma fonte.');
        fs.writeFileSync(path.join(this.dir, file), data); seen.set(url, file);
      }
      faces.push({ file: seen.get(url), bold: weight >= 600, range: range.trim(), family: real });
    }
    if (!faces.length) throw new Error(`A fonte “${family}” não tem letras latinas para baixar.`);
    const real = cleanFamily(faces[0].family || family);
    this.put(real, faces, 'google');
    return real;
  }
  remove(family) {
    const list = this.list(), gone = list.find((f) => f.family === family); if (!gone) return false;
    const rest = list.filter((f) => f !== gone), used = new Set(rest.flatMap((f) => f.faces.map((x) => x.file)));
    for (const face of gone.faces) if (!used.has(face.file)) { try { fs.unlinkSync(path.join(this.dir, path.basename(face.file))); } catch { /* já não existe */ } }
    this.write(rest); return true;
  }
}
module.exports = { Fonts, FONT_EXT };
