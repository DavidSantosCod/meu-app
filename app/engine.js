/* Motor do DS-Projetor: biblioteca, estado ao vivo e comandos. Não depende do Electron, para poder testar só com Node. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { EventEmitter } = require('node:events');
const Core = require('./web/core.js');
const { Fonts } = require('./fonts');
const { Backup } = require('./backup.js');
const { History } = require('./history.js');
const LiveCaption = require('./web/caption.js');
const { order } = require('./netfix.js');
const Blend = require('./web/blend.js');
const { parseStream, playUrl, titleOf } = require('./stream.js');

const BIBLES = [
  { k: 'blivre', a: 'BLIVRE', n: 'Bíblia Livre' },
  { k: 'onbv', a: 'ONBV', n: 'Nova Bíblia Viva' },
  { k: 'bpm', a: 'BPM', n: 'Bíblia Portuguesa Mundial' },
  { k: 'bdl', a: 'BDL', n: 'Bíblia Desbloqueada Literal' },
  { k: 'arc1911', a: 'ARC 1911', n: 'Almeida Revista e Corrigida, 1911' },
];
const baseTheme = {
  bg: { type: 'anim', id: 'aurora', color: '#101116', media: '', dim: 0, loop: true },
  font: 'Montserrat', bold: true, size: 100, color: '#ffffff', chorusColor: '#ffe9a8', chorusOn: false, refPos: 'bottom', refSize: 100, refBook: 'full', refVersion: true, transStyle: '', transTime: 0.6, transText: '', transTextTime: 0.3, hlAuto: false, hlStyle: 'pop', hlColor: '#ffd24a', hlSize: 160, hlTime: 1, animTime: 1, hlFont: 'Bebas Neue', align: 'center', valign: 'center',
  upper: false, shadow: true, outline: 0, outlineColor: '#000000', anim: 'rise', animOut: '', stay: '', mount: '', mat: '', matKey: false, font2: 'Anton', keyAnim: '', soft: '', keyCase: '', lineHeight: 1.22, margin: 7, marginY: 7,
  maxLines: 0, footer: true, layout: 'full', posX: 0, posY: 0,
};
const defaultThemes = {
  song: { ...baseTheme },
  hymn: { ...baseTheme, bg: { ...baseTheme.bg, id: 'gold' }, anim: 'fade', font: 'Lora' },
  bible: { ...baseTheme, bg: { ...baseTheme.bg, id: 'ocean' }, anim: 'fade', font: 'Lora', size: 88, chorusColor: '#ffffff' },
  text: { ...baseTheme, bg: { ...baseTheme.bg, id: 'midnight' }, anim: 'fade' },
};
const DATA_FOLDER = 'DS-Projetor dados';
const LIBRARY = ['songs', 'hymns', 'media', 'themes', 'roteiro', 'raffle', 'bibles', 'presets', 'styles', 'cultos', 'alerts', 'names', 'fits', 'sounds', 'pdfs', 'history'];
const VOICES = ['Todos', 'Homens', 'Mulheres', 'Crianças', 'Adolescentes', 'Jovens', 'Solo'];
const DEFAULT_ALERTS = [
  { id: 'carro', name: 'Carro no estacionamento', text: 'Veículo {modelo}, placa {placa}: favor procurar o diácono no estacionamento.' },
  { id: 'farol', name: 'Farol aceso', text: 'Veículo {modelo}, placa {placa}, está com o farol aceso.' },
  { id: 'crianca', name: 'Criança', text: 'Responsáveis pela criança {nome}: favor comparecer ao {local}.' },
  { id: 'pessoa', name: 'Chamar pessoa', text: '{nome}, favor comparecer à {local}.' },
  { id: 'celular', name: 'Celulares', text: 'Por favor, deixe o celular no silencioso.' },
];
const IMG = /\.(png|apng|jpe?g|jfif|gif|webp|bmp|avif|svg|ico)$/i, VID = /\.(mp4|webm|mkv|mov|m4v|avi|ogv)$/i, AUD = /\.(mp3|wav|ogg|m4a|flac|aac)$/i;
const DEFAULT_HL = 'Jesus, Cristo, Deus, Senhor, Espírito Santo, Santo, Glória, Aleluia, Cruz, Graça, Amor, Salvação';
const HL_STYLES = ['color', 'pop', 'glow', 'float', 'shine', 'under', 'marker', 'shake'];
/** Palavra sem acento, maiúscula nem pontuação: é assim que as palavras são comparadas. */
const bare = (word) => Core.plain(word).replace(/[^a-z0-9]+/g, '');
const wordsOf = (text) => String(text || '').split(/\s+/).map(bare).filter(Boolean);
/** "mar" vale também para "mares" (plural), mas não o contrário. */
const sameWord = (key, word) => key === word || (key.length > 2 && (word === key + 's' || word === key + 'es'));
/** Posição em que a palavra (ou sequência de palavras) aparece no texto; -1 se não aparece. */
const findWords = (keys, words) => { for (let i = 0; i + keys.length <= words.length; i++) if (keys.every((k, n) => sameWord(k, words[i + n]))) return i; return -1; };
const newId = () => crypto.randomBytes(6).toString('hex');
const str = (v, max = 200000) => String(v == null ? '' : v).slice(0, max);

const RAFFLES = ['roll', 'slot', 'wheel', 'letters', 'out', 'count'];
/** Animação do sorteio (ou uma surpresa) e quem aparece nela: até 24 participantes diferentes, sempre com o sorteado no meio deles. */
function raffleShow(raffle, pool, winner) {
  const anim = raffle.anim === 'any' ? RAFFLES[crypto.randomInt(RAFFLES.length)] : RAFFLES.includes(raffle.anim) ? raffle.anim : 'roll', picked = new Set();
  for (let i = 0; i < 400 && picked.size < Math.min(23, pool.length - 1); i++) { const name = pool[crypto.randomInt(pool.length)]; if (name !== winner) picked.add(name); }
  const cast = [...picked]; cast.splice(crypto.randomInt(cast.length + 1), 0, winner);
  return { anim, cast };
}
/** Nome de arquivo que qualquer Windows aceita. */
const safeName = (file) => path.basename(String(file).replace(/\\/g, '/')).replace(/[<>:"|?*\x00-\x1f]/g, '_').replace(/[. ]+$/, '').slice(-120) || 'arquivo';
const between = (value, min, max, fallback) => { const n = Number(value); return value === '' || value == null || !Number.isFinite(n) ? fallback : Math.min(max, Math.max(min, n)); };
/** Emenda do vídeo que se repete: corte, cross fade (o fim dissolve no começo) ou fade (apaga e acende). */
const loopOf = (bg) => ({ loopStyle: ['cross', 'fade'].includes(bg.loopStyle) ? bg.loopStyle : 'cut', loopTime: between(bg.loopTime, 0.2, 5, 1) });
/** Endereço de exibição de uma apresentação do Google Slides, ou '' se o link não for de uma. */
function googleSlides(text) {
  const m = /docs\.google\.com\/(?:a\/[^/]+\/)?presentation\/(?:u\/\d+\/)?d\/(e\/)?([\w-]{20,})/.exec(str(text, 1500));
  return !m ? '' : m[1] ? `https://docs.google.com/presentation/d/e/${m[2]}/pub?start=false&loop=false&delayms=3600000` : `https://docs.google.com/presentation/d/${m[2]}/present`;
}
/** Aceita links de vídeo, de música (music.youtube.com), curtos (youtu.be), shorts, ao vivo e playlists. */
function parseYoutube(text) {
  let url; try { url = new URL(/^https?:/i.test(text.trim()) ? text.trim() : 'https://' + text.trim()); } catch { return null; }
  const host = url.hostname.replace(/^(www|m|music)\./, '');
  let v = '';
  const list = (url.searchParams.get('list') || '').replace(/[^\w-]/g, '');
  // Link do canal: aponta sempre para a transmissão que estiver no ar na hora de projetar.
  const canal = host === 'youtube.com' && /^\/(@[^/?#]+|(?:channel|c|user)\/[^/?#]+)(?:\/(?:live|streams|featured|videos))?\/?$/.exec(url.pathname);
  if (canal) return { v: '', list: '', live: true, channel: 'https://www.youtube.com/' + canal[1] + '/live' };
  const studio = host === 'studio.youtube.com' && /^\/video\/([\w-]{6,20})/.exec(url.pathname);
  if (studio) return { v: studio[1], list: '', live: true };
  if (host === 'youtu.be') v = url.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') { const m = /^\/(?:shorts|embed|live|v)\/([\w-]{6,})/.exec(url.pathname); v = m ? m[1] : url.searchParams.get('v') || ''; } else return null;
  v = /^[\w-]{6,20}$/.test(v) ? v : '';
  return v || list ? { v, list, ...(/^\/live\//.test(url.pathname) ? { live: true } : {}) } : null;
}
/** Qual vídeo está ao vivo agora no canal ('' se nenhum). */
async function liveOf(channel) {
  const res = await fetch(channel, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept-Language': 'pt-BR,pt;q=0.9' }, signal: AbortSignal.timeout(9000) });
  if (!res.ok) throw new Error('resposta ' + res.status);
  const html = await res.text(), m = /<link rel="canonical" href="https:\/\/www\.youtube\.com\/watch\?v=([\w-]{6,20})"/.exec(html);
  return { v: m ? m[1] : '', title: ((/<meta name="title" content="([^"]{1,200})"/.exec(html) || [])[1] || '').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&') };
}

/**
 * Alguns arquivos da Harpa trazem duas frases na mesma linha ("Toda carga por ti, Ele quer levar; Alma dolorida, ouve o Seu falar;").
 * Para a divisão de 2 em 2 frases funcionar, a linha comprida é partida no ponto mais natural perto do meio.
 */
const REVERENT = /^(Deus|Jesus|Cristo|Senhor|Salvador|Pai|Filho|Espírito|Santo|Rei|Mestre|Redentor|Cordeiro|Criador|Consolador|Pastor|Ele|Seu|Sua|Seus|Suas|Teu|Tua|Teus|Tuas|Ti|Tu|Te|Lhe|Dele|Nele|Sião|Jerusalém|Canaã|Calvário|Israel|Belém|Jordão|Aleluia|Hosana|Amém|Glória|Emanuel|Jeová|Messias|Trindade|Céu|Céus)[,;:.!?…]*$/;
function splitPhrases(line) {
  if (line.length <= 40) return [line];
  const words = line.split(' '), cuts = [];
  let at = 0;
  for (let i = 1; i < words.length; i++) {
    at += words[i - 1].length + 1;
    const left = at - 1, right = line.length - at;
    if (left < 12 || right < 12) continue;
    const afterPunct = /[,;:.!?…]$/.test(words[i - 1]), strong = /[;:.!?…]$/.test(words[i - 1]), upper = /^[A-ZÀ-Ý]/.test(words[i]) && !REVERENT.test(words[i]);
    // Quanto mais forte o sinal de que ali começava outra linha, maior a nota; a distância do meio desempata.
    const score = (upper ? 3 : 0) + (strong ? 2 : afterPunct ? 1 : 0);
    if (score >= 3 || (line.length > 52 && score >= 1)) cuts.push({ at, score, off: Math.abs(left - right) });
  }
  if (!cuts.length) return [line];
  cuts.sort((a, b) => b.score - a.score || a.off - b.off);
  const best = cuts.find((c) => c.off <= line.length * 0.45) || cuts[0];
  return [line.slice(0, best.at - 1), line.slice(best.at)];
}

/** Quebra uma frase em linhas de até `max` letras, de tamanhos parecidos e sem deixar "de", "que", "e" pendurado no fim. */
function breakLine(line, max) {
  const words = line.trim().split(/\s+/), count = Math.ceil(line.trim().length / max);
  if (count < 2 || words.length < 2) return [line.trim()];
  const best = Array(words.length + 1).fill(null); best[words.length] = { cost: 0, next: 0 };
  for (let i = words.length - 1; i >= 0; i--) {
    for (let j = i + 1, size = 0; j <= words.length; j++) {
      size += words[j - 1].length + (j > i + 1 ? 1 : 0);
      if (size > max && j > i + 1) break;
      const last = words[j - 1], hang = j < words.length && /^(a|o|as|os|e|é|de|da|do|das|dos|em|no|na|nos|nas|que|com|por|pra|para|ao|à|um|uma|se|teu|tua|meu|minha|seu|sua|tão|não|ou|mas)$/i.test(last), stop = j < words.length && /[,;:.!?…]$/.test(last);
      const cost = best[j].cost + (max - size) ** 2 + 60 + (hang ? 90 : 0) - (stop ? 60 : 0);
      if (!best[i] || cost < best[i].cost) best[i] = { cost, next: j };
    }
  }
  const out = []; for (let i = 0; i < words.length; i = best[i].next) out.push(words.slice(i, best[i].next).join(' '));
  return out;
}
/** "2 linhas": cada slide mostra no máximo duas linhas na tela. Frase curta faz par com a seguinte; frase comprida ocupa as duas linhas sozinha. */
function twoLines(lines) {
  const out = []; let single = '';
  const flush = () => { if (single) out.push(single); single = ''; };
  for (const line of lines) {
    if (!line.trim()) continue;
    const parts = breakLine(line, 28);
    if (parts.length === 1) { if (single) { out.push(single + '\n' + parts[0]); single = ''; } else single = parts[0]; continue; }
    flush(); for (let at = 0; at < parts.length; at += 2) out.push(parts.slice(at, at + 2).join('\n'));
  }
  flush(); return out;
}

class Engine extends EventEmitter {
  constructor({ dataDir, appDir }) {
    super();
    this.dataDir = dataDir; this.appDir = appDir; const firstRun = !fs.existsSync(path.join(dataDir, 'settings.json'));
    try { this.build = JSON.parse(fs.readFileSync(path.join(appDir, 'build.json'), 'utf8')).build || 0; } catch { this.build = 0; }
    fs.mkdirSync(dataDir, { recursive: true });
    this.db = { settings: { port: 8090, pin: String(crypto.randomInt(1000, 10000)), bible: 'blivre', hymnChorus: true, introBlank: true, stageIdle: 'wall', hiddenBibles: [], bibleNames: {}, church: '', sim: false, folder: '', uiTheme: 'dark', autoStart: true, autoUpdate: true, fade: 0.6, pptTheme: '', alertPos: 'bottom', bible2: '', trans: { style: 'cross', time: 0.6, text: 'cross', textTime: 0.3 }, output: { on: false, display: null }, stage: { on: false, display: null }, stageNext: true, stageNextLines: 1, screens: {}, wordBg: { on: false, hold: false, bible: false }, hlWords: DEFAULT_HL, ...this.read('settings', {}) } };
    this.scanned = []; this.saveTimers = {}; this.coverFail = new Set();
    // Novidades: instalação nova não mostra nada; quem já usava vê as da versão que acabou de entrar.
    if (!Number.isInteger(this.db.settings.seenBuild)) this.db.settings.seenBuild = firstRun ? this.build : this.build - 1;
    this.db.settings.trans = { style: 'cross', time: 0.6, text: 'cross', textTime: 0.3, ...(this.db.settings.trans && typeof this.db.settings.trans === 'object' ? this.db.settings.trans : {}) };
    // Cross fade passou a ser o padrão de toda troca: vale uma vez para quem já usava o programa; depois disso, fica o que a pessoa escolher.
    if (!this.db.settings.crossDefault) { const t = this.db.settings.trans; this.db.settings.crossDefault = true; t.style = 'cross'; t.text = 'cross'; if (!(t.time > 0)) t.time = 0.6; if (!(t.textTime > 0)) t.textTime = 0.3; this.flush('settings'); }
    this.libDir = this.libraryDir(this.db.settings.folder);
    this.loadLibrary(); this.scanFolder(); this.watchFolder();
    this.coversSoon();
    if (!fs.existsSync(this.file('settings'))) this.flush('settings'); // guarda a senha do controle sorteada na primeira vez
    this.live = { seq: 0, mode: 'show', deck: null, index: -1, alert: '', alertStage: '', voice: '', timer: null, countdown: null, alertPos: this.db.settings.alertPos === 'top' ? 'top' : 'bottom', stageMsg: '', raffle: null, audio: null, pdf: null, video: { playing: false, t0: 0, pos: 0, loop: false, volume: 1, base: { volume: 1, loop: false } }, ppt: { active: false, kind: 'powerpoint', file: '', path: '', slide: 0, total: 0, thumbs: 0, refs: {}, error: '', busy: false } };
    this.host = { pick: async () => [], displays: () => [], addresses: () => [], lyrics: null };
    this.history = new History(this);
    this.fonts = new Fonts(() => this.libDir); this.backup = new Backup(this);
    this.ppt = null; this.bibleCache = new Map(); this.indexCache = new Map();
    this.openToday(); this.updateWall();
    setTimeout(() => this.autoBackup(), 5000).unref(); setInterval(() => this.autoBackup(), 3600 * 1000).unref();
    // Quando chega o dia e o horário de outro culto, troca sozinho para ele.
    setInterval(() => { if (this.openToday()) { this.save('roteiro'); this.updateWall(); this.changed(); } }, 30000).unref();
  }
  activeCulto() { return this.db.cultos.list.find((c) => c.id === this.db.cultos.active); }
  /** Abre o culto marcado para o dia e o horário de agora. No mesmo dia pode haver mais de um: vale o que começou por último (ou começa em até 1 hora). */
  openToday() {
    const now = new Date(), minutes = now.getHours() * 60 + now.getMinutes();
    const start = (c) => { const m = /^(\d{1,2}):(\d{2})$/.exec(c.time || ''); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
    // Semana do mês: 1º, 2º, 3º, 4º ou último dia-da-semana do mês (ex.: Santa Ceia no 1º domingo). Sem semana marcada, vale toda semana.
    const nth = Math.ceil(now.getDate() / 7), last = now.getDate() + 7 > new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const specific = (c) => Array.isArray(c.weeks) && c.weeks.length > 0;
    const inWeek = (c) => !specific(c) || c.weeks.includes(nth) || (c.weeks.includes(5) && last);
    // No mesmo horário, o culto de semana específica passa na frente do de toda semana.
    const today = this.db.cultos.list.filter((c) => Array.isArray(c.days) && c.days.includes(now.getDay()) && inWeek(c)).sort((x, y) => start(x) - start(y) || Number(specific(x)) - Number(specific(y)));
    if (!today.length) { this.autoPick = ''; return false; }
    const culto = today.filter((c) => start(c) <= minutes + 60).pop() || today[0];
    if (culto.id === this.autoPick) return false; // já trocou para este; respeita a escolha manual depois disso
    this.autoPick = culto.id;
    if (culto.id === this.db.cultos.active) return false;
    this.db.cultos.active = culto.id; this.db.roteiro = culto.items; return true;
  }
  /** Tela padrão do culto: o fundo (e o título, se houver) que fica projetado quando não há letra no ar. */
  updateWall() {
    const culto = this.activeCulto(), wall = culto && culto.wall;
    this.live.wall = wall && wall.bg && wall.bg.type !== 'none' ? { text: wall.text || '', theme: { ...this.db.themes.text, bg: wall.bg, anim: 'fade', ...(wall.transStyle ? { transStyle: wall.transStyle, transTime: wall.transTime } : {}) } } : null;
  }
  fixWall(value) {
    const v = value && typeof value === 'object' ? value : {}, bg = v.bg && typeof v.bg === 'object' ? v.bg : {};
    return { text: str(v.text, 300).trim(), bg: { type: ['anim', 'color', 'image', 'video', 'none'].includes(bg.type) ? bg.type : 'none', id: str(bg.id, 20) || 'aurora', color: /^#[0-9a-f]{6}$/i.test(bg.color) ? bg.color : '#101116', media: str(bg.media, 40), dim: Math.min(0.9, Math.max(0, Number(bg.dim) || 0)), loop: bg.loop !== false, ...loopOf(bg) }, transStyle: ['cut', 'cross', 'fade', 'slide', 'zoom'].includes(v.transStyle) ? v.transStyle : '', transTime: between(v.transTime, 0, 5, 1) };
  }

  /* ---------- arquivos ---------- */
  /** Com a pasta da igreja escolhida, a biblioteca (letras, harpa, temas, cultos) mora dentro dela; senão, nos dados do programa. */
  libraryDir(folder) {
    if (folder) { try { const dir = path.join(folder, DATA_FOLDER); fs.mkdirSync(dir, { recursive: true }); return dir; } catch { /* pasta fora do ar (pendrive, rede): usa os dados locais */ } }
    return this.dataDir;
  }
  loadLibrary() {
    fs.mkdirSync(path.join(this.libDir, 'bibles'), { recursive: true });
    const db = this.db;
    Object.assign(db, {
      songs: this.read('songs', []), hymns: this.read('hymns', []), media: this.read('media', []), themes: { ...defaultThemes, ...this.read('themes', {}) }, roteiro: this.read('roteiro', []),
      raffle: { names: '', from: 1, to: 100, source: 'names', norepeat: true, anim: 'roll', dur: 5, history: [], ...this.read('raffle', {}) }, bibles: this.read('bibles', []), presets: this.read('presets', []), styles: this.read('styles', {}),
      cultos: { active: '', list: [], ...this.read('cultos', {}) }, alerts: this.read('alerts', null) || DEFAULT_ALERTS.map((x) => ({ ...x })), names: this.read('names', {}), fits: this.read('fits', {}), sounds: this.read('sounds', {}), history: this.read('history', []), pdfs: this.read('pdfs', []),
    });
    // A segunda versão lado a lado saiu do painel (a troca é pelos botões): quem estava com ela ligada volta para uma só, uma única vez.
    if (this.db.settings.oneBible !== 1) { this.db.settings.oneBible = 1; this.db.settings.bible2 = ''; this.save('settings'); }
    for (const kind of Object.keys(defaultThemes)) db.themes[kind] = this.fixTheme(db.themes[kind], kind);
    // Mídia guardada dentro da própria biblioteca (veio de um backup): o caminho acompanha a pasta, mesmo que ela mude de lugar ou de letra.
    for (const m of db.media) if (m && typeof m.local === 'string') m.path = path.join(this.libDir, ...m.local.split('/'));
    if (!Array.isArray(db.cultos.list)) db.cultos.list = [];
    if (!db.cultos.list.length) { const first = { id: newId(), name: 'Culto de hoje', items: db.roteiro }; db.cultos.list.push(first); db.cultos.active = first.id; }
    const active = db.cultos.list.find((c) => c.id === db.cultos.active) || db.cultos.list[0];
    db.cultos.active = active.id; db.roteiro = Array.isArray(active.items) ? active.items : (active.items = []);
    this.bibleCache && this.bibleCache.clear(); this.indexCache && this.indexCache.clear();
  }
  /** Lista as imagens, vídeos e áudios da pasta da igreja, sem copiar nada: o arquivo é usado de onde está. */
  scanFolder() {
    const root = this.db.settings.folder, found = [];
    const walk = (dir, depth) => {
      let entries; try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (found.length >= 5000 || entry.name.startsWith('.') || entry.name === DATA_FOLDER) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { if (depth < 5) walk(full, depth + 1); continue; }
        const kind = IMG.test(entry.name) ? 'image' : VID.test(entry.name) ? 'video' : AUD.test(entry.name) ? 'audio' : null;
        if (!kind) continue;
        const rel = path.relative(root, full);
        found.push({ id: 'f' + crypto.createHash('md5').update(rel.toLowerCase()).digest('hex').slice(0, 11), name: entry.name, path: full, kind, dir: path.dirname(rel) === '.' ? '' : path.dirname(rel).split(path.sep).join(' / '), auto: true });
      }
    };
    if (root) walk(root, 0);
    found.sort((x, y) => (x.dir + '/' + x.name).localeCompare(y.dir + '/' + y.name, 'pt', { numeric: true }));
    const changed = found.length !== this.scanned.length || found.some((m, i) => m.id !== this.scanned[i].id);
    this.scanned = found;
    return changed;
  }
  watchFolder() {
    if (this.watcher) { try { this.watcher.close(); } catch { /* já fechado */ } this.watcher = null; }
    const root = this.db.settings.folder;
    if (!root) return;
    try {
      this.watcher = fs.watch(root, { recursive: true }, (_event, name) => {
        if (name && String(name).split(/[\\/]/)[0] === DATA_FOLDER) return;
        clearTimeout(this.scanTimer); this.scanTimer = setTimeout(() => { if (this.scanFolder()) { this.emit('db', 'media'); this.mediaChanged(); } }, 1500);
      });
      this.watcher.on('error', () => {});
    } catch { /* sem vigia: o botão Atualizar resolve */ }
  }
  /** Nome dado pelo usuário dentro do programa (o arquivo no disco continua com o nome dele). */
  named(m) { const alias = m && this.db.names && this.db.names[m.id]; return alias ? { ...m, name: alias, file: m.name } : m; }
  mediaList() { const inside = new Set(this.scanned.flatMap((m) => [m.path, m.id])); return [...this.scanned, ...this.db.media.filter((m) => !inside.has(m.path) && !inside.has(m.id))].map((m) => this.named(m)); }
  /** PDFs: cada página é uma imagem em <biblioteca>/pdf/<id>/<n>.jpg (e <n>s.jpg, a miniatura). O id da página é "pdf-<id>-<n>". */
  pdfFile(id, n, small) { return path.join(this.libDir, 'pdf', id, n + (small ? 's' : '') + '.jpg'); }
  savePdfPage(id, n, small, data) {
    if (!/^[0-9a-f]{12}$/.test(id) || !(n >= 1 && n <= 600) || !fs.existsSync(path.join(this.libDir, 'pdf', id)) || this.db.pdfs.some((p) => p.id === id)) return { error: 'PDF inválido.' };
    if (data[0] !== 0xff || data[1] !== 0xd8) return { error: 'Página inválida.' };
    try { fs.writeFileSync(this.pdfFile(id, n, small), data); return { ok: true }; } catch (error) { return { error: 'Não consegui guardar a página: ' + (error.code === 'ENOSPC' ? 'o disco está cheio.' : error.message) }; }
  }
  /** Guarda em que página o PDF estava, para voltar a ela depois de um versículo ou de uma música. */
  markPdf() { const live = this.live; if (live.deck && live.deck.type === 'pdf') live.pdf = { id: live.deck.spec.id, title: live.deck.title, index: Math.max(0, live.index), total: live.deck.slides.length }; }
  mediaById(id) { const page = /^pdf-([0-9a-f]{12})-(\d{1,3})(s?)$/.exec(String(id)); if (page) return { id, kind: 'image', name: 'Página ' + page[2], path: this.pdfFile(page[1], page[2], page[3]), fixed: true }; return this.named(this.scanned.find((m) => m.id === id) || this.db.media.find((m) => m.id === id)); }
  setFolder(folder) {
    this.flushAll();
    const from = this.libDir, to = this.libraryDir(folder);
    if (folder && to === this.dataDir) return { error: 'Não consegui usar essa pasta. Confira se ela existe e se dá para gravar nela.' };
    let moved = 0;
    const existing = fs.existsSync(path.join(to, 'songs.json')) || fs.existsSync(path.join(to, 'hymns.json')) || fs.existsSync(path.join(to, 'cultos.json'));
    if (from !== to && !existing) {
      // Muda os arquivos de lugar em vez de copiar, para não ficar com duas bibliotecas.
      const move = (name) => { const a = path.join(from, name), b = path.join(to, name); if (!fs.existsSync(a) || fs.existsSync(b)) return; fs.mkdirSync(path.dirname(b), { recursive: true }); try { fs.renameSync(a, b); } catch { fs.copyFileSync(a, b); fs.unlinkSync(a); } moved++; };
      for (const name of LIBRARY) move(name + '.json');
      for (const name of ['pdf', 'fontes', 'midias']) {
        const a = path.join(from, name), b = path.join(to, name); if (!fs.existsSync(a) || fs.existsSync(b)) continue;
        try { fs.renameSync(a, b); } catch { try { fs.cpSync(a, b, { recursive: true }); fs.rmSync(a, { recursive: true, force: true }); } catch (error) { console.error('Não consegui levar', name, error.message); } }
      }
      try { for (const name of fs.readdirSync(path.join(from, 'bibles'))) move(path.join('bibles', name)); } catch { /* sem versões importadas */ }
    }
    this.db.settings.folder = folder; this.flush('settings');
    this.libDir = to; this.loadLibrary(); this.scanFolder(); this.watchFolder(); this.openToday(); this.updateWall();
    this.live.deck = null; this.live.index = -1; this.changed();
    for (const name of [...LIBRARY, 'settings']) this.emit('db', name);
    return { ok: true, existing, moved };
  }
  file(name) { return path.join(LIBRARY.includes(name) ? this.libDir : this.dataDir, name + '.json'); }
  read(name, fallback) { try { return JSON.parse(fs.readFileSync(this.file(name), 'utf8')); } catch { return fallback; } }
  save(name) {
    if (name === 'roteiro') { const active = this.db.cultos.list.find((c) => c.id === this.db.cultos.active); if (active) active.items = this.db.roteiro; this.save('cultos'); if (this.db.roteiro.some((x) => x.spec && x.spec.type === 'ppt')) this.coversSoon(); }
    clearTimeout(this.saveTimers[name]);
    this.saveTimers[name] = setTimeout(() => this.flush(name), 300);
    this.emit('db', name);
  }
  flush(name) {
    clearTimeout(this.saveTimers[name]); delete this.saveTimers[name];
    const target = this.file(name), temp = target + '.tmp';
    try { fs.writeFileSync(temp, JSON.stringify(this.db[name])); fs.renameSync(temp, target); } catch (error) { console.error('Falha ao salvar', name, error.message); }
  }
  flushAll() { for (const name of Object.keys(this.saveTimers)) this.flush(name); }
  fixTheme(value, kind) {
    const base = defaultThemes[kind] || baseTheme, source = value && typeof value === 'object' ? value : {}, out = {};
    for (const [key, fallback] of Object.entries(base)) out[key] = typeof source[key] === typeof fallback && key !== 'bg' ? source[key] : fallback;
    out.bg = { ...base.bg, ...(source.bg && typeof source.bg === 'object' ? source.bg : {}) };
    if (!['top', 'bottom'].includes(out.refPos)) out.refPos = 'bottom'; if (!['full', 'abbr'].includes(out.refBook)) out.refBook = 'full'; out.refSize = Math.min(250, Math.max(40, out.refSize));
    if (!['', 'cut', 'cross', 'fade', 'slide', 'zoom'].includes(out.transStyle)) out.transStyle = ''; if (!['', 'cut', 'cross', 'fade'].includes(out.transText)) out.transText = '';
    out.transTime = Math.min(5, Math.max(0, out.transTime)); out.transTextTime = Math.min(5, Math.max(0, out.transTextTime));
    if (!HL_STYLES.includes(out.hlStyle)) out.hlStyle = 'pop'; if (!/^#[0-9a-f]{6}$/i.test(out.hlColor)) out.hlColor = '#ffd24a'; out.hlSize = Math.min(300, Math.max(100, out.hlSize));
    for (const key of ['mount', 'mat', 'stay', 'animOut', 'anim', 'keyAnim', 'soft', 'keyCase']) if (!/^[a-z]{0,12}$/.test(out[key])) out[key] = '';
    for (const key of ['animTime', 'hlTime']) out[key] = Math.min(6, Math.max(0.2, out[key] || 1));
    if (out.bg.loopStyle !== undefined || out.bg.loopTime !== undefined) Object.assign(out.bg, loopOf(out.bg));
    out.bg.speed = Math.min(6, Math.max(0.2, Number(out.bg.speed) || 1));
    out.size = Math.min(260, Math.max(30, out.size)); out.margin = Math.min(40, Math.max(0, out.margin));
    // Tema de antes da margem separada: em cima e embaixo valem o mesmo que nos lados.
    out.marginY = Math.min(40, Math.max(0, typeof source.marginY === 'number' ? source.marginY : out.margin));
    return out;
  }

  /* ---------- Bíblia ---------- */
  /** Versões em uso: as que vêm no programa (menos as removidas, com o nome que a pessoa deu) e as importadas. */
  versions() {
    const s = this.db.settings, hidden = Array.isArray(s.hiddenBibles) ? s.hiddenBibles : [], names = s.bibleNames || {};
    return [...BIBLES.filter((b) => !hidden.includes(b.k)).map((b) => ({ ...b, ...(names[b.k] || {}), builtin: true })), ...this.db.bibles];
  }
  /** A versão pedida, se ainda existir; senão a padrão; senão a primeira da lista ('' quando não há nenhuma). */
  version(key) { const all = this.versions(), has = (k) => all.some((v) => v.k === k); return has(key) ? key : has(this.db.settings.bible) ? this.db.settings.bible : all.length ? all[0].k : ''; }
  /** Depois de remover: a padrão e a segunda versão não podem apontar para uma que não existe mais. */
  fixBibles() { const s = this.db.settings; s.bible = this.version(s.bible); if (!this.versions().some((v) => v.k === s.bible2) || s.bible2 === s.bible) s.bible2 = ''; this.save('settings'); if (this.live.deck && this.live.deck.type === 'bible') this.refreshDeck(); }
  bible(key) {
    key = this.version(key); if (!key) return { b: [] };
    if (this.bibleCache.has(key)) return this.bibleCache.get(key);
    const builtin = BIBLES.some((b) => b.k === key);
    const data = JSON.parse(fs.readFileSync(builtin ? path.join(this.appDir, 'data', 'bibles', key + '.json') : path.join(this.libDir, 'bibles', key + '.json'), 'utf8'));
    if (this.bibleCache.size >= 3) { const old = this.bibleCache.keys().next().value; this.bibleCache.delete(old); this.indexCache.delete(old); }
    this.bibleCache.set(key, data);
    return data;
  }
  bibleIndex(key) {
    if (!this.indexCache.has(key)) {
      const index = [];
      this.bible(key).b.forEach((book, b) => book.forEach((chapter, c) => chapter.forEach((text, v) => { if (text) index.push([b, c, v, Core.plain(text)]); })));
      this.indexCache.set(key, index);
    }
    return this.indexCache.get(key);
  }
  abbr(key) { return (this.versions().find((v) => v.k === key) || { a: '' }).a; }
  chapter(key, b, c) {
    const book = this.bible(key).b[b];
    if (!book || !book[c]) return null;
    return { v: key, b, c, book: Core.BK[b].n, chapters: book.length, verses: book[c] };
  }
  /** Busca enquanto digita: "jo" mostra os livros; "jo 3 16", o versículo em cada livro que combina; palavras, os trechos. */
  bibleLive(asked, query) {
    const key = this.version(asked), q = String(query || '').normalize('NFC').trim(), out = { books: [], refs: [], hits: [], total: 0 }; if (!key || !q) return out;
    const m = /^([1-3]|i{1,3}(?=\s))?\s*[ªº°]?\s*([a-zà-ú][a-zà-ú\s]*?)\.?\s*(?:(\d{1,3})(?:\s*[:.,\s]\s*(?:(\d{1,3})(?:\s*[-–]\s*(\d{1,3})?)?)?)?)?$/i.exec(q);
    let books = [];
    if (m) {
      const num = m[1] ? String(m[1]).replace(/^i+$/i, (x) => String(x.length)) : '', part = Core.plain(m[2]).replace(/\s+/g, ''), exact = Core.book((num ? num + ' ' : '') + m[2]);
      const flat = Core.BK.map((b, i) => { const n = /^(\d) (.+)$/.exec(b.n); return { i, num: n ? n[1] : '', name: Core.plain(n ? n[2] : b.n).replace(/\s+/g, ''), abbr: Core.plain(b.a).replace(/^\d/, '') }; });
      books = flat.filter((b) => (!num || b.num === num) && (b.name.startsWith(part) || b.abbr === part)).sort((x, y) => (x.num ? 1 : 0) - (y.num ? 1 : 0) || x.i - y.i).map((b) => b.i);
      if (exact >= 0) books = [exact, ...books.filter((b) => b !== exact)];
    }
    if (m && m[3] && books.length) {
      const c = Number(m[3]) - 1, v = m[4] ? Number(m[4]) - 1 : -1, e = m[5] ? Number(m[5]) - 1 : -1;
      for (const b of books) { const chapter = this.chapter(key, b, c); if (!chapter || (v >= 0 && !chapter.verses[v])) continue; const last = e > v ? Math.min(e, chapter.verses.length - 1) : -1; out.refs.push({ b, c, v, e: last, ref: `${Core.BK[b].n} ${c + 1}${v >= 0 ? ':' + (v + 1) + (last > v ? '-' + (last + 1) : '') : ''}`, text: chapter.verses[Math.max(0, v)] || '' }); }
      return out;
    }
    out.books = books;
    // Trechos: todas as palavras no versículo, a última podendo estar pela metade. Quem tem a frase na ordem (ou a palavra exata) vem primeiro.
    const words = Core.plain(q).split(/[^a-z0-9']+/).filter(Boolean); if (words.join('').length < 3) return out;
    const tests = words.map((w, i) => new RegExp('(^|[^a-z0-9])' + w + (i === words.length - 1 ? '' : '(?![a-z0-9])'))), phrase = ' ' + words.join(' ') + ' ', front = [], rest = [];
    for (const x of this.bibleIndex(key)) if (tests.every((r) => r.test(x[3]))) ((' ' + x[3].replace(/[^a-z0-9']+/g, ' ') + ' ').includes(phrase) ? front : rest).push(x);
    const data = this.bible(key), all = [...front, ...rest]; out.total = all.length;
    out.hits = all.slice(0, 80).map((x) => ({ b: x[0], c: x[1], v: x[2], e: -1, ref: `${Core.BK[x[0]].n} ${x[1] + 1}:${x[2] + 1}`, text: data.b[x[0]][x[1]][x[2]] }));
    return out;
  }
  bibleSearch(key, query) {
    const reference = Core.ref(query);
    if (reference && this.chapter(key, reference.b, reference.c)) return { ref: reference };
    const data = this.bible(key);
    const hits = Core.search(this.bibleIndex(key), query, 0, 65);
    return { total: hits.length, hits: hits.slice(0, 200).map((x) => ({ b: x[0], c: x[1], v: x[2], ref: `${Core.BK[x[0]].a} ${x[1] + 1}:${x[2] + 1}`, text: data.b[x[0]][x[1]][x[2]] })) };
  }

  /** Procura um trecho dentro das letras (músicas ou hinos) e devolve a linha onde achou. */
  lyricSearch(kind, query) {
    const q = Core.plain(str(query, 80)).trim(), out = [];
    if (q.length < 3) return out;
    const find = (text) => { const lines = String(text).split('\n'); for (const line of lines) if (Core.plain(line).includes(q)) return line.trim().slice(0, 90); const flat = Core.plain(lines.join(' ')); return flat.includes(q) ? lines.find((l) => l.trim()) || '' : null; };
    if (kind === 'hymn') { for (const h of this.db.hymns) { const line = find(h.s.map((x) => x.x).join('\n')); if (line != null) out.push({ id: h.n, title: h.n + ' - ' + h.t, line }); if (out.length >= 40) break; } }
    else for (const song of this.db.songs) { const line = find(song.text); if (line != null) out.push({ id: song.id, title: song.title, artist: song.artist || '', line }); if (out.length >= 40) break; }
    return out;
  }

  /* ---------- decks ---------- */
  stanzaSlides(text, maxLines, manual, repeat) {
    const out = [];
    let number = 0;
    if (manual) {
      // Manual: só quebra onde houver uma linha com --- ; linhas em branco ficam dentro do slide.
      for (const chunk of str(text).replace(/\r/g, '').split(/^\s*-{3,}\s*$/m)) {
        const lines = chunk.replace(/^\s*\n|\s+$/g, '').split('\n');
        const chorus = /^\s*[[(]?\s*(coro|refr[aã]o|estribilho)\s*[\])]?\s*[:.]?\s*$/i.test(lines[0] || '');
        if (chorus) lines.shift();
        const body = lines.join('\n').trim();
        if (body) out.push({ text: body, label: chorus ? 'Coro' : String(++number), chorus });
      }
      return out;
    }
    let stanzas = Core.stanzas(str(text).split(/\r?\n/));
    // "Repetir o coro": como na Harpa, se a letra traz o coro uma vez só, ele volta depois de cada estrofe.
    const choruses = stanzas.filter((s) => s.c);
    if (repeat && choruses.length === 1) { let verses = 0; stanzas = stanzas.flatMap((s) => s.c ? (verses ? [] : [s]) : (verses++, [s, choruses[0]])); }
    for (const stanza of stanzas) {
      const lines = stanza.x.split('\n');
      const label = stanza.c ? 'Coro' : String(++number);
      if (maxLines === 2) { for (const two of twoLines(lines)) out.push({ text: two, label, chorus: !!stanza.c, nowrap: true }); continue; }
      const size = maxLines > 0 ? maxLines : lines.length;
      for (let at = 0; at < lines.length; at += size) out.push({ text: lines.slice(at, at + size).join('\n'), label, chorus: !!stanza.c });
    }
    return out;
  }
  /** Monta os slides de um item sem colocá-lo ao vivo, já com os temas escolhidos para o item e para cada slide. */
  buildDeck(spec) {
    const deck = this.styledDeck(spec);
    if (deck && deck.type !== 'media') { this.applyHighlights(deck); this.applyWordBg(deck); }
    return deck;
  }
  /** Palavras em destaque de cada slide: as marcadas à mão e, se o tema pedir, as da lista automática. */
  applyHighlights(deck) {
    const manual = (this.db.styles[deck.id] || {}).hl || {}, list = String(this.db.settings.hlWords || '').split(/[,;\n]/).map(wordsOf).filter((k) => k.length);
    for (const slide of deck.slides) {
      const theme = slide.theme || deck.theme || {}, words = wordsOf(slide.text + ' ' + (slide.text2 || '')), hand = manual[this.textKey(slide.text)] || [], found = new Set(hand.filter((w) => words.includes(w)));
      if (theme.hlAuto) for (const keys of list) for (let i = 0; i + keys.length <= words.length; i++) if (keys.every((k, n) => sameWord(k, words[i + n]))) for (let n = 0; n < keys.length; n++) found.add(words[i + n]);
      if (found.size) slide.hl = [...found];
      if (hand.length) slide.hlHand = hand;
    }
  }
  textKey(text) { return crypto.createHash('md5').update(wordsOf(text).join(' ')).digest('hex').slice(0, 12); }
  /** Nomes que cada imagem ou vídeo atende: "mar.mp4" → mar; "mar, oceano, águas" → qualquer um dos três; números no nome são ignorados. */
  wordMedia() {
    const out = [];
    for (const m of this.mediaList()) {
      if (m.kind !== 'image' && m.kind !== 'video') continue;
      for (const part of String(m.name).replace(IMG, '').replace(VID, '').split(/[,;]/)) {
        const keys = wordsOf(part.replace(/[_()[\].-]+/g, ' ')).filter((w) => !/^\d+$/.test(w));
        if (keys.length && keys.join('').length > 1) out.push({ keys, m });
      }
    }
    return out.sort((a, b) => b.keys.length - a.keys.length || b.keys.join('').length - a.keys.join('').length);
  }
  /** Fundo por palavra: o slide que tem uma palavra com o nome de um vídeo ou imagem da Mídia ganha esse fundo. */
  applyWordBg(deck) {
    const o = this.db.settings.wordBg || {};
    if (!o.on || (deck.type === 'bible' && !o.bible)) return;
    const media = this.wordMedia(); if (!media.length) return;
    let held = null;
    for (const slide of deck.slides) {
      // Slide com tema próprio foi escolha do usuário: fica como está.
      if (slide.theme) { held = null; continue; }
      const words = wordsOf(slide.text), hits = media.filter((x) => findWords(x.keys, words) >= 0 && fs.existsSync(x.m.path));
      let hit = null;
      if (hits.length) {
        // Ganha o nome mais específico; empate, a palavra que aparece antes. Vários arquivos da mesma palavra se revezam entre as letras.
        const first = hits.filter((x) => x.keys.length === hits[0].keys.length).sort((a, b) => findWords(a.keys, words) - findWords(b.keys, words))[0], word = first.keys.join(' '), same = hits.filter((x) => x.keys.join(' ') === word);
        hit = { word, m: same[parseInt(this.textKey(slide.text).slice(0, 6), 16) % same.length].m };
      }
      if (hit) held = hit; else if (o.hold) hit = held;
      if (!hit) continue;
      const base = deck.theme || {};
      slide.theme = { ...base, bg: { ...(base.bg || {}), type: hit.m.kind, media: hit.m.id, loop: true, dim: Math.max(0.25, Number(base.bg && base.bg.dim) || 0) } };
      slide.wordBg = { word: hit.word, name: hit.m.name };
    }
  }
  /** Impressão digital do arquivo: tamanho e três pedaços dele. Rápida até em vídeo grande. */
  async printOf(file, size) {
    const part = 1 << 20, handle = await fs.promises.open(file, 'r'), hash = crypto.createHash('sha1').update(String(size));
    try { for (const at of size > part * 3 ? [0, Math.floor(size / 2), size - part] : [0, part, part * 2]) { if (at >= size && size) break; const buffer = Buffer.alloc(Math.min(part, Math.max(0, size - at))); const { bytesRead } = await handle.read(buffer, 0, buffer.length, at); hash.update(buffer.subarray(0, bytesRead)); } } finally { await handle.close(); }
    return hash.digest('hex').slice(0, 20);
  }
  /** O mesmo arquivo já guardado (mesmo com outro nome), na lista ou na pasta da igreja. */
  async twinOf(file, size, kind) {
    let mine = '';
    for (const m of [...this.db.media, ...this.scanned]) {
      if (m.kind !== kind || !m.path) continue;
      try { if (fs.statSync(m.path).size !== size) continue; mine = mine || await this.printOf(file, size); if ((m.print && m.size === size ? m.print : await this.printOf(m.path, size)) === mine) return m; } catch { /* arquivo sumiu */ }
    }
    return null;
  }
  /* ---------- capa das apresentações na lista do culto ---------- */
  coverBase(file) { try { const s = fs.statSync(file); return crypto.createHash('md5').update(file + '|' + s.size + '|' + Math.round(s.mtimeMs)).digest('hex').slice(0, 16); } catch { return ''; } }
  coverOf(file) { const base = this.coverBase(String(file || '')); return base ? ['.png', '.jpg'].map((ext) => base + ext).find((name) => fs.existsSync(path.join(this.dataDir, 'capas', name))) || '' : ''; }
  /** Miniatura que o próprio PowerPoint guarda dentro do arquivo, se houver. */
  async insideCover(file) {
    const handle = await fs.promises.open(file, 'r');
    try {
      const { size } = await handle.stat(), read = async (at, length) => { const b = Buffer.alloc(length); await handle.read(b, 0, length, at); return b; };
      const tail = await read(Math.max(0, size - 66000), Math.min(size, 66000)); let end = tail.length - 22; while (end >= 0 && tail.readUInt32LE(end) !== 0x06054b50) end--; if (end < 0) return null;
      const dir = await read(tail.readUInt32LE(end + 16), Math.min(tail.readUInt32LE(end + 12), 8e6));
      for (let at = 0; at + 46 <= dir.length && dir.readUInt32LE(at) === 0x02014b50;) {
        const method = dir.readUInt16LE(at + 10), packed = dir.readUInt32LE(at + 20), n = dir.readUInt16LE(at + 28), name = dir.toString('utf8', at + 46, at + 46 + n), local = dir.readUInt32LE(at + 42);
        if (/^docProps\/thumbnail\.(jpe?g|png)$/i.test(name) && packed < 8e6) { const head = await read(local, 30), raw = await read(local + 30 + head.readUInt16LE(26) + head.readUInt16LE(28), packed), data = method === 8 ? require('node:zlib').inflateRawSync(raw) : raw; return data[0] === 0xff && data[1] === 0xd8 ? { ext: '.jpg', data } : data[0] === 0x89 ? { ext: '.png', data } : null; }
        at += 46 + n + dir.readUInt16LE(at + 30) + dir.readUInt16LE(at + 32);
      }
      return null;
    } finally { await handle.close(); }
  }
  keepCover(file, ext, data) { const base = this.coverBase(file); if (!base) return; const dir = path.join(this.dataDir, 'capas'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, base + ext), data); this.emit('db', 'roteiro'); }
  /** Uma de cada vez: a que veio no arquivo ou, na falta dela, o primeiro slide pedido ao PowerPoint (só quando não há apresentação na tela). */
  async makeCovers() {
    if (this.covering) return; this.covering = true;
    try {
      for (const item of this.db.roteiro.slice()) {
        const file = item.spec && item.spec.type === 'ppt' ? String(item.spec.path) : ''; if (!file || this.coverFail.has(file) || !fs.existsSync(file) || this.coverOf(file)) continue;
        let inside = null; try { inside = await this.insideCover(file); } catch { /* .ppt antigo ou arquivo diferente */ }
        if (inside) { this.keepCover(file, inside.ext, inside.data); continue; }
        if (!this.ppt || this.live.ppt.active || this.live.ppt.busy) continue;
        this.coverFail.add(file);
        try { const out = path.join(this.ppt.dir, 'capa-nova.png'); fs.rmSync(out, { force: true }); await this.ppt.call('cover', file); this.keepCover(file, '.png', fs.readFileSync(out)); } catch { /* sem PowerPoint: fica o ícone */ }
      }
    } finally { this.covering = false; }
  }
  coversSoon() { clearTimeout(this.coverTimer); this.coverTimer = setTimeout(() => this.makeCovers().catch(() => {}), 1200); this.coverTimer.unref(); }
  /** Apresentação anexada: cópia guardada no programa, uma só por arquivo. */
  async keepShow(file) {
    const root = path.join(this.dataDir, 'apresentacoes'); if (path.dirname(path.dirname(file)) === root) return file;
    try {
      const size = fs.statSync(file).size, dir = path.join(root, (await this.printOf(file, size)).slice(0, 10)), old = fs.existsSync(dir) && fs.readdirSync(dir).find((n) => fs.statSync(path.join(dir, n)).size === size);
      if (old) return path.join(dir, old);
      const target = path.join(dir, safeName(file)); await fs.promises.mkdir(dir, { recursive: true }); await fs.promises.copyFile(file, target); return target;
    } catch (error) { console.error('Não consegui copiar a apresentação', error.message); return file; }
  }
  mediaChanged() { if ((this.db.settings.wordBg || {}).on) this.refreshDeck(); }
  styledDeck(spec) {
    const deck = this.rawDeck(spec);
    if (!deck || deck.type === 'media' || deck.type === 'pdf') return deck;
    const style = this.db.styles[deck.id], preset = (id) => { const p = this.db.presets.find((x) => x.id === id); return p ? p.theme : null; };
    deck.style = { all: '', slides: {}, voices: {} };
    if (style) {
      const all = preset(style.all);
      if (all) { deck.theme = all; deck.style.all = style.all; }
      for (const [index, id] of Object.entries(style.slides || {})) { const theme = preset(id); if (theme && deck.slides[index]) { deck.slides[index].theme = theme; deck.style.slides[index] = id; } }
      for (const [index, voice] of Object.entries(style.voices || {})) if (deck.slides[index] && VOICES.includes(voice)) { deck.slides[index].voice = voice; deck.hasVoices = true; deck.style.voices[index] = voice; }
    }
    return deck;
  }
  rawDeck(spec) {
    if (!spec || typeof spec !== 'object') return null;
    let themes = this.db.themes;
    if (spec.type === 'song') {
      const song = this.db.songs.find((s) => s.id === spec.id);
      if (!song) return null;
      const theme = song.bg ? { ...themes.song, bg: { ...themes.song.bg, ...song.bg } } : themes.song;
      return { id: 'song:' + song.id, type: 'song', spec: { type: 'song', id: song.id }, title: song.title, subtitle: song.artist || '', theme, slides: this.stanzaSlides(song.text, song.split === '2' ? 2 : song.split === '4' ? 4 : 0, song.split === 'manual', song.repeat) };
    }
    if (spec.type === 'hymn') {
      const hymn = this.db.hymns.find((h) => h.n === Number(spec.id));
      if (!hymn) return null;
      const choruses = hymn.s.filter((s) => s.c), repeat = this.db.settings.hymnChorus && choruses.length === 1;
      const slides = [];
      let number = 0;
      const push = (stanza) => {
        const max = hymn.split === '2' ? 2 : hymn.split === '4' ? 4 : hymn.split === 'stanza' ? 0 : themes.hymn.maxLines, raw = stanza.x.split('\n').map((l) => l.trim()).filter(Boolean), lines = max > 0 ? raw.flatMap(splitPhrases) : raw, size = max > 0 ? max : lines.length, label = stanza.c ? 'Coro' : String(number);
        if (max === 2) { for (const two of twoLines(lines)) slides.push({ text: two, label, chorus: !!stanza.c, nowrap: true }); return; }
        for (let at = 0; at < lines.length; at += size) slides.push({ text: lines.slice(at, at + size).join('\n'), label, chorus: !!stanza.c });
      };
      hymn.s.forEach((stanza) => { if (stanza.c) { if (!repeat || !number) push(stanza); return; } number++; push(stanza); if (repeat) push(choruses[0]); });
      return { id: 'hymn:' + hymn.n, type: 'hymn', spec: { type: 'hymn', id: hymn.n }, title: `${hymn.n} - ${hymn.t}`, subtitle: 'Harpa Cristã', theme: themes.hymn, slides };
    }
    if (spec.type === 'bible') {
      const key = this.version(spec.v); if (!key) return null;
      const chapter = this.chapter(key, Number(spec.b), Number(spec.c));
      if (!chapter) return null;
      const abbr = this.abbr(key), over = this.live && (this.live.ppt.active || this.live.pdf) && this.db.presets.find((p) => p.id === this.db.settings.pptTheme);
      if (over) themes = { ...themes, bible: { ...over.theme, footer: true } };
      // Segunda versão lado a lado (se escolhida e diferente da primeira).
      const key2 = this.db.settings.bible2 && this.db.settings.bible2 !== key && this.versions().some((v) => v.k === this.db.settings.bible2) ? this.db.settings.bible2 : '';
      const second = key2 ? this.chapter(key2, chapter.b, chapter.c) : null, abbr2 = second ? this.abbr(key2) : '';
      // Como a referência aparece: nome do livro inteiro ou abreviado, com ou sem a sigla da versão (opções do tema da Bíblia).
      const label = abbr + (second ? ' | ' + abbr2 : ''), bookName = themes.bible.refBook === 'abbr' ? Core.BK[chapter.b].a : chapter.book, tail = themes.bible.refVersion === false ? '' : `  ·  ${label}`;
      const slides = chapter.verses.map((text, v) => ({ text: text || '—', ...(second ? { text2: second.verses[v] || '—' } : {}), label: String(v + 1), footer: `${bookName} ${chapter.c + 1}:${v + 1}${tail}` }));
      // Vários versículos num slide só (João 3:16-17): o intervalo vira um único slide, com o número de cada versículo.
      const from = Number.isInteger(spec.from) ? spec.from : -1, to = Number.isInteger(spec.to) ? Math.min(spec.to, slides.length - 1) : -1;
      if (from >= 0 && to > from && slides[from]) {
        const join = (field) => slides.slice(from, to + 1).map((x, i) => `${from + i + 1} ${x[field]}`).join(' ');
        slides.splice(from, to - from + 1, { text: join('text'), ...(second ? { text2: join('text2') } : {}), label: `${from + 1}-${to + 1}`, footer: `${bookName} ${chapter.c + 1}:${from + 1}-${to + 1}${tail}` });
      }
      const ranged = from >= 0 && to > from;
      return {
        id: `bible:${key}:${chapter.b}:${chapter.c}` + (key2 ? ':' + key2 : '') + (ranged ? `:${from}-${to}` : ''), type: 'bible', spec: { type: 'bible', v: key, b: chapter.b, c: chapter.c, ...(ranged ? { from, to } : {}) }, title: `${chapter.book} ${chapter.c + 1}`, subtitle: label, theme: themes.bible, slides,
      };
    }
    if (spec.type === 'pdf') {
      const pdf = this.db.pdfs.find((p) => p.id === spec.id);
      if (!pdf) return null;
      const fit = (this.db.fits && this.db.fits['pdf-' + pdf.id]) || 'contain';
      return { id: 'pdf:' + pdf.id, type: 'pdf', spec: { type: 'pdf', id: pdf.id }, title: pdf.name, subtitle: 'PDF · ' + pdf.pages + (pdf.pages === 1 ? ' página' : ' páginas'), theme: themes.text, slides: Array.from({ length: pdf.pages }, (_, i) => ({ text: '', label: String(i + 1), refs: (pdf.refs || {})[i + 1], media: { id: `pdf-${pdf.id}-${i + 1}`, kind: 'image', name: 'Página ' + (i + 1) + ((pdf.heads || [])[i] ? ' · ' + pdf.heads[i] : ''), fit } })) };
    }
    if (spec.type === 'media') {
      const media = this.mediaById(spec.id);
      if (!media) return null;
      if (media.kind === 'stream') return { id: 'media:' + media.id, type: 'media', spec: { type: 'media', id: media.id }, title: media.name, subtitle: media.service + ' · abre no navegador', theme: themes.text, slides: [{ text: '', label: media.service, media: { id: media.id, kind: 'stream', name: media.name, service: media.service } }] };
      if (media.kind === 'youtube') return { id: 'media:' + media.id, type: 'media', spec: { type: 'media', id: media.id }, title: media.name, subtitle: media.yt.live ? 'YouTube ao vivo' : media.yt.list && !media.yt.v ? 'Playlist do YouTube' : 'YouTube', theme: themes.text, slides: [{ text: '', label: 'YouTube', media: { id: media.id, kind: 'youtube', name: media.name, yt: media.yt } }] };
      return { id: 'media:' + media.id, type: 'media', spec: { type: 'media', id: media.id }, title: media.name, subtitle: media.kind === 'video' ? 'Vídeo' : media.kind === 'audio' ? 'Áudio' : 'Imagem', theme: themes.text, slides: [{ text: '', label: media.kind === 'video' ? 'Vídeo' : media.kind === 'audio' ? 'Áudio' : 'Imagem', media: { id: media.id, kind: media.kind, name: media.name, fit: (this.db.fits && this.db.fits[media.id]) || 'contain' } }] };
    }
    if (spec.type === 'text') {
      const text = str(spec.text, 20000).trim();
      if (!text) return null;
      return { id: 'text:' + crypto.createHash('md5').update(text).digest('hex').slice(0, 10), type: 'text', spec: { type: 'text', text, title: str(spec.title, 120) }, title: str(spec.title, 120) || text.split('\n')[0].slice(0, 60), subtitle: 'Texto', theme: themes.text, slides: this.stanzaSlides(text, 0) };
    }
    return null;
  }

  /* ---------- estado ---------- */
  changed() {
    // A abertura sem letra só existe com um item no ar e nenhum slide dele mostrado.
    const live = this.live;
    if (live.intro && (!live.deck || live.index >= 0 || !live.deck.slides.length)) live.intro = null;
    if (live.intro) live.intro.at = Math.max(0, Math.min(live.intro.at, live.deck.slides.length - 1));
    if (this.history) this.history.track();
    this.markPdf(); this.live.seq++; this.emit('state'); }
  /** O que o palco mostra quando não há nada no ar: preto, o fundo do culto ou uma imagem (ou vídeo) escolhida. */
  stageIdle() {
    const pick = this.db.settings.stageIdle || 'wall'; if (pick === 'black' || pick === 'wall') return pick;
    const media = this.mediaById(pick); return media && (media.kind === 'image' || media.kind === 'video') ? { type: media.kind, media: media.id } : 'black';
  }
  /** Projetores unidos: só vale com pelo menos dois deles ligados agora. */
  blendState() {
    const b = this.db.settings.blend; if (!b || !b.on) return null;
    if (!this.seenScreens || Date.now() - this.seenScreens.at > 2000) this.seenScreens = { at: Date.now(), ids: this.host.displays().filter((d) => !d.operator).map((d) => String(d.id)) };
    return b.list.filter((p) => this.seenScreens.ids.includes(p.id)).length > 1 ? b : null;
  }
  state() { return { ...this.live, blend: this.blendState(), caption: this.captionConf(), stageIdle: this.stageIdle(), fade: this.db.settings.fade, trans: this.db.settings.trans, screens: this.db.settings.screens || {}, fontsRev: this.fonts.rev, now: Date.now() }; }
  summary() {
    const s = this.db.settings;
    return {
      sung: this.history ? this.history.lastSung() : {}, songs: this.db.songs.map((x) => ({ id: x.id, title: x.title, artist: x.artist || '' })).sort((a, b) => a.title.localeCompare(b.title, 'pt')),
      hymns: this.db.hymns.map((h) => ({ n: h.n, t: h.t })), media: this.mediaList().map((m) => ({ id: m.id, name: m.name, file: m.file || '', kind: m.kind, sound: this.db.sounds[m.id], yt: m.yt, service: m.service, dir: m.dir || '', auto: !!m.auto, own: !!m.local, missing: !m.auto && m.kind !== 'youtube' && m.kind !== 'stream' && !fs.existsSync(m.path) })),
      cultos: { active: this.db.cultos.active, list: this.db.cultos.list.map((c) => ({ id: c.id, name: c.name, count: c.items.length, days: c.days || [], weeks: c.weeks || [], icon: c.icon || '', color: c.color || '', time: c.time || '', wall: c.wall || null })) }, presets: this.db.presets, styles: this.db.styles, alerts: this.db.alerts,
      fonts: this.fonts.families(), pdfs: this.db.pdfs.map((p) => ({ id: p.id, name: p.name, pages: p.pages })),
      themes: this.db.themes, build: this.build, seenBuild: this.db.settings.seenBuild, roteiro: this.db.roteiro.map((x) => x.spec && x.spec.type === 'ppt' ? { ...x, cover: this.coverOf(x.spec.path) } : x), raffle: this.db.raffle, versions: this.versions(), biblesHidden: BIBLES.length - this.versions().filter((v) => v.builtin).length, books: Core.BK,
      settings: { blend: Blend.fix(s.blend), bible: s.bible, hymnChorus: s.hymnChorus, introBlank: s.introBlank !== false, stageIdle: s.stageIdle || 'wall', cuts: (s.cuts || []).filter((id) => this.mediaById(id)), church: s.church, sim: s.sim, uiTheme: s.uiTheme, autoStart: s.autoStart, autoUpdate: s.autoUpdate, bible2: s.bible2, trans: s.trans, fade: s.fade, pptTheme: s.pptTheme, streamBrowser: s.streamBrowser || 'auto', songSplit: s.songSplit || 'stanza', hasFolder: !!s.folder, output: s.output, stage: s.stage, stageNext: s.stageNext, stageNextLines: s.stageNextLines, port: s.port, screens: s.screens || {}, wordBg: s.wordBg, hlWords: s.hlWords },
    };
  }
  /** Só para o operador (no próprio PC): senha do controle, telas e endereços. */
  hostInfo() { const fixed = this.db.settings.fixedIp || null, net = order(this.host.addresses(), fixed); return { fixed: fixed ? { ip: fixed.ip, alias: fixed.alias, port: fixed.port, state: net.state } : null, canFix: !!this.host.net, guest: this.guest || null, backupDir: path.join(this.libDir, 'copias'), update: this.host.updateInfo ? this.host.updateInfo() : { build: 0, ready: 0 }, folder: this.db.settings.folder, dataDir: this.libDir, pin: this.db.settings.pin, displays: this.host.displays(), addresses: net.list, port: this.port || this.db.settings.port }; }

  setDeck(deck, index) {
    const live = this.live;
    this.markPdf();
    live.resume = null; live.intro = null; live.deck = deck; live.index = Math.max(-1, Math.min(deck.slides.length - 1, index));
    live.mode = 'show';
    this.startVideo();
  }
  /** Música, hino e leitura bíblica começam só com o fundo; a primeira letra entra no "próximo". */
  /** Visual da saída para a live, sempre completo e dentro dos limites. */
  captionConf() { const raw = this.db.settings.caption; if (!this.capFixed || this.capRaw !== raw) { this.capRaw = raw; this.capFixed = LiveCaption.fix(raw); } return this.capFixed; }
  startDeck(deck, index) {
    const live = this.live, now = live.deck, same = now && now.type === 'bible' && deck.type === 'bible' && live.index >= 0 && now.spec.b === deck.spec.b && now.spec.c === deck.spec.c;
    const at = Math.max(0, Math.min(deck.slides.length - 1, index)), blank = this.hasIntro(deck) && !same;
    this.setDeck(deck, blank ? -1 : index);
    if (blank) { live.intro = { at }; this.applyVoice(); }
  }
  /** Versículo projetado por cima do PowerPoint ou do PDF entra direto: ali não é o começo de uma leitura. */
  hasIntro(deck) { const live = this.live; return this.db.settings.introBlank !== false && deck.slides.length > 0 && (deck.type === 'song' || deck.type === 'hymn' || (deck.type === 'bible' && !live.ppt.active && !live.pdf)); }
  /** Se o item tem "quem canta" marcado por slide, a indicação do palco acompanha o slide no ar. */
  applyVoice() { const live = this.live, deck = live.deck; if (deck && deck.hasVoices) { const slide = deck.slides[live.intro ? live.intro.at : live.index]; live.voice = (slide && slide.voice) || ''; } }
  /** Volume e loop de quem entra no ar: os configurados para a mídia ou, sem configuração, os gerais. */
  mediaSound(deck) {
    const video = this.live.video, slide = deck && deck.slides[0], own = slide && slide.media && deck.type === 'media' && this.db.sounds[slide.media.id] || {};
    video.volume = own.mute ? 0 : Number.isFinite(own.volume) ? own.volume : video.base.volume; video.loop = typeof own.loop === 'boolean' ? own.loop : video.base.loop;
    video.own = Object.keys(own).length > 0;
  }
  startVideo() {
    this.applyVoice();
    const slide = this.live.deck && this.live.deck.slides[this.live.index];
    const video = this.live.video;
    if (slide && slide.media && slide.media.kind !== 'image') { video.playing = true; video.t0 = Date.now(); video.pos = 0; } else { video.playing = false; video.pos = 0; }
  }
  /** Vai para o começo do coro. Lembra a estrofe seguinte, para o "próximo" continuar dali quando o coro acabar. */
  toChorus() {
    const live = this.live, slides = live.deck ? live.deck.slides : [], n = slides.length, isCh = (i) => i >= 0 && i < n && slides[i].chorus;
    if (!slides.some((s) => s.chorus)) return { error: 'Esta letra não tem coro marcado. Clique em ✎ Letra e marque qual parte é o coro.' };
    const starts = slides.map((_, i) => i).filter((i) => isCh(i) && !isCh(i - 1)), endOf = (i) => { while (isCh(i + 1)) i++; return i; }, at = live.intro ? live.intro.at : Math.max(0, live.index);
    live.intro = null;
    if (isCh(at)) { live.index = starts.filter((i) => i <= at).pop(); } else {
      let after = at + 1; while (after < n && !slides[after].chorus && slides[after].label === slides[at].label) after++;
      const start = isCh(after) ? after : starts.filter((i) => i < at).pop() ?? starts[0];
      live.resume = start === after ? null : { start, end: endOf(start), at: after }; live.index = start;
    }
    live.mode = 'show'; live.raffle = null; this.changed(); return { ok: true };
  }
  step(delta) {
    const live = this.live;
    if (live.mode === 'hide' && live.ppt.active) return this.pptCall(delta > 0 ? 'next' : 'prev');
    if (!live.deck) return;
    if (live.intro && delta < 0) return;
    let index = live.intro ? live.intro.at : live.index + delta;
    live.intro = null;
    // Terminou o coro chamado pela tecla R: segue para a estrofe que viria depois, em vez de repetir o que já foi cantado.
    if (live.resume && delta > 0 && live.index === live.resume.end) { if (live.resume.at >= live.deck.slides.length) return; index = live.resume.at; }
    if (live.resume && (delta < 0 ? index < live.resume.start : index === live.resume.at)) live.resume = null;
    if (index < 0) { if (live.index === 0 && !live.ppt.active && this.hasIntro(live.deck)) { live.index = -1; live.intro = { at: 0 }; live.resume = null; this.applyVoice(); this.changed(); } return; }
    if (index >= live.deck.slides.length) {
      if (live.deck.type !== 'bible') return;
      const next = this.buildDeck({ type: 'bible', v: live.deck.spec.v, b: live.deck.spec.b, c: live.deck.spec.c + 1 });
      if (next) { this.setDeck(next, 0); this.changed(); }
      return;
    }
    live.index = index; if (live.mode === 'hide') live.mode = 'show';
    this.startVideo(); this.changed();
  }

  /* ---------- PowerPoint ---------- */
  /** Procura referências bíblicas no texto de cada slide ("João 3:16", "1 Co 13.4-7"). */
  findRefs(texts) {
    const out = {};
    (Array.isArray(texts) ? texts : []).forEach((text, i) => {
      const found = [], seen = new Set(), re = /((?:[1-3]|I{1,3})?\s?[A-Za-zÀ-ú]{2,}\.?)\s+(\d{1,3})\s*[:.,]\s*(\d{1,3})/g;
      let m;
      while ((m = re.exec(String(text || ''))) && found.length < 8) {
        const ref = Core.ref(`${m[1]} ${m[2]} ${m[3]}`);
        if (!ref || ref.v < 0) continue;
        let ok = false; try { ok = !!this.bible(this.db.settings.bible).b[ref.b][ref.c][ref.v]; } catch { /* capítulo ou versículo não existe */ }
        const key = ref.b + ':' + ref.c + ':' + ref.v;
        if (ok && !seen.has(key)) { seen.add(key); found.push({ b: ref.b, c: ref.c, v: ref.v, label: `${Core.BK[ref.b].a} ${ref.c + 1}:${ref.v + 1}` }); }
      }
      if (found.length) out[i + 1] = found;
    });
    return out;
  }
  /** Terminou a apresentação: além de esquecer dela, a projeção volta a aparecer (com a tela do culto, se não houver letra no ar). */
  resetPpt() { this.pptScan = (this.pptScan || 0) + 1; if (this.live.mode === 'hide') this.live.mode = 'show'; Object.assign(this.live.ppt, { active: false, kind: 'powerpoint', file: '', path: '', slide: 0, total: 0, thumbs: 0, big: {}, refs: {}, media: '', playing: false, item: '', seen: false }); }
  /** A pessoa saiu pelo próprio PowerPoint (Esc, fim dos slides, janela fechada). */
  pptEnded() { const own = this.live.ppt.kind === 'powerpoint'; this.resetPpt(); this.live.ppt.error = ''; this.changed(); this.coversSoon(); if (own && this.ppt) this.ppt.call('close').catch(() => {}); }
  /** De tempos em tempos: em que slide está e se a apresentação ainda está na tela. */
  async pptWatch() {
    const ppt = this.live.ppt; if (!this.ppt || !ppt.active || ppt.busy || this.pptAsking || (ppt.kind !== 'powerpoint' && ppt.kind !== 'keys')) return;
    this.pptAsking = true;
    try {
      const kind = ppt.kind, s = await this.ppt.call(kind === 'keys' ? 'alive' : 'status');
      if (!ppt.active || ppt.busy || ppt.kind !== kind) return;
      if (kind === 'keys') { if (s.running) ppt.seen = true; else if (ppt.seen) this.pptEnded(); return; }
      if (!s.running) { this.pptEnded(); return; }
      if ((s.slide || 0) !== ppt.slide || (s.total || 0) !== ppt.total) { ppt.slide = s.slide || 0; ppt.total = s.total || 0; this.changed(); }
    } catch { /* tenta de novo na próxima volta */ } finally { this.pptAsking = false; }
  }
  /** Textos (para achar versículos) e miniaturas, depois que a apresentação já está na tela. */
  async pptScanAll() {
    const turn = this.pptScan = (this.pptScan || 0) + 1, ppt = this.live.ppt, go = () => turn === this.pptScan && ppt.active && ppt.kind === 'powerpoint';
    try {
      await this.ppt.call('texts'); if (!go()) return;
      try { ppt.refs = this.findRefs(JSON.parse(fs.readFileSync(path.join(this.ppt.dir, 'textos.json'), 'utf8').replace(/^\ufeff/, '')).t || []); this.changed(); } catch { /* sem texto extraído */ }
      for (let n = 1; n <= ppt.total && go(); n++) { await this.ppt.call('thumb', n); if (!go()) return; ppt.thumbs = n; if (n === 1 && ppt.path) { try { this.keepCover(ppt.path, '.png', fs.readFileSync(path.join(this.ppt.dir, '1.png'))); } catch { /* fica sem capa */ } } if (n % 3 === 0 || n === ppt.total) this.changed(); }
      // Depois, em tamanho grande para o passador em tela cheia, começando pelo slide de agora. Sem pressa, para não atrasar a passagem.
      const first = Math.max(1, ppt.slide), order = Array.from({ length: ppt.total }, (_, i) => (first - 1 + i) % ppt.total + 1);
      for (const n of order) { await new Promise((r) => setTimeout(r, 120)); while (go() && ppt.busy) await new Promise((r) => setTimeout(r, 200)); if (!go()) return; await this.ppt.call('big', n); if (!go()) return; ppt.big = { ...ppt.big, [n]: 1 }; this.changed(); }
    } catch { /* a apresentação foi fechada no meio */ }
  }
  /* ---------- streamings no navegador do computador ---------- */
  /** Abre (ou volta para) o streaming na tela do projetor. A projeção só sai da frente depois que a janela está no lugar. */
  async streamOpen(media) {
    const ppt = this.live.ppt;
    if (!this.host.stream) return { error: 'Streaming só abre no aplicativo do Windows, no computador da projeção.' };
    if (ppt.busy) return { error: 'Ainda estou abrindo. Espere um instante.' };
    if (ppt.active && ppt.kind === 'stream' && ppt.media === media.id) return this.command('ppt.back');
    if (ppt.active && ppt.kind === 'web' && this.host.slidesClose) this.host.slidesClose();
    ppt.busy = true; ppt.error = ''; this.emit('push', { type: 'stream', text: 'Abrindo ' + media.service + ' no navegador…' }); this.changed();
    try {
      const r = await this.host.stream('open', { url: playUrl(media.url), browser: this.db.settings.streamBrowser || 'auto' });
      Object.assign(ppt, { active: true, kind: 'stream', item: '', file: media.service, media: media.id, path: '', slide: 0, total: 0, thumbs: 0, refs: {}, playing: true });
      this.live.deck = null; this.live.index = -1; this.live.raffle = null; this.live.video.playing = false; this.live.mode = 'hide';
      if (r.wanted && !r.full) this.emit('push', { type: 'stream', bad: true, text: 'Abriu, mas não ficou em tela cheia. Clique na janela do navegador e aperte F11.' });
      return { ok: true };
    } catch (error) { ppt.error = String(error && error.message || error).slice(0, 300); return { error: ppt.error }; } finally { ppt.busy = false; this.changed(); }
  }
  /** Confere de tempos em tempos se a janela ainda existe e se está tocando. */
  async streamStatus() {
    const ppt = this.live.ppt;
    if (!ppt.active || ppt.kind !== 'stream' || ppt.busy) return;
    const s = await this.host.stream('status');
    if (!ppt.active || ppt.kind !== 'stream') return;
    if (!s.running) { this.resetPpt(); if (this.live.mode === 'hide') this.live.mode = 'show'; this.changed(); } else if (s.known && s.playing !== ppt.playing) { ppt.playing = s.playing; this.changed(); }
  }
  async streamCall(action) {
    const ppt = this.live.ppt;
    try {
      if (action === 'close') { await this.host.stream('close'); this.resetPpt(); if (this.live.mode === 'hide') this.live.mode = 'show'; }
      else if (action === 'next' || action === 'prev') await this.host.stream('key', action === 'next' ? 0x27 : 0x25);
      else if (action === 'toggle' || action === 'pause' || action === 'play') { const r = await this.host.stream('media', action); if (r.done) ppt.playing = action === 'toggle' ? !ppt.playing : action === 'play'; }
      ppt.error = '';
    } catch (error) {
      ppt.error = String(error && error.message || error).slice(0, 300); this.changed();
      if (/fechada/.test(ppt.error)) { this.resetPpt(); if (this.live.mode === 'hide') this.live.mode = 'show'; this.changed(); }
      return { error: ppt.error };
    }
    this.changed(); return { ok: true };
  }
  async pptCall(action, arg) {
    if (this.live.ppt.active && this.live.ppt.kind === 'stream') {
      if (!['open', 'attach', 'soffice'].includes(action)) return action === 'status' || action === 'goto' ? { ok: true } : this.streamCall(action);
      await this.streamCall('close');
    }
    // Abrir outra apresentação com o Google Slides na tela: fecha a janela dele primeiro.
    if (this.live.ppt.active && this.live.ppt.kind === 'web' && ['open', 'attach', 'soffice'].includes(action)) { if (this.host.slidesClose) this.host.slidesClose(); this.resetPpt(); }
    if (['open', 'attach', 'soffice'].includes(action)) this.live.ppt.item = '';
    const ppt = this.live.ppt, kind = ppt.kind || 'powerpoint', move = action === 'next' || action === 'prev';
    // Google Slides (janela do próprio programa) e outros programas (LibreOffice etc.) não passam pelo PowerPoint.
    if (kind === 'web' && ppt.active) {
      if (move && this.host.slidesKey) this.host.slidesKey(action);
      if (action === 'close') { if (this.host.slidesClose) this.host.slidesClose(); this.resetPpt(); this.changed(); }
      return { ok: true };
    }
    if (kind === 'keys' && ppt.active && !move) { if (action === 'close') { this.resetPpt(); this.changed(); if (this.ppt) this.ppt.call('sendkey', 'esc').catch(() => {}); } if (action !== 'open' && action !== 'attach' && action !== 'soffice') return { ok: true }; }
    if (!this.ppt) { ppt.error = 'O controle de apresentações só funciona no aplicativo do Windows.'; this.changed(); return { error: ppt.error }; }
    const keys = kind === 'keys' && ppt.active && move;
    ppt.busy = true; this.changed();
    try {
      const result = await this.ppt.call(keys ? 'sendkey' : action, keys ? action : arg);
      ppt.error = '';
      if (keys) return result;
      if (action === 'soffice') { Object.assign(ppt, { active: true, kind: 'keys', file: path.basename(String(arg)), path: '', slide: 0, total: 0, thumbs: 0, refs: {} }); this.live.mode = 'hide'; return result; }
      if (action === 'open') ppt.path = String(arg || ''); else if (action === 'attach') ppt.path = '';
      if (action === 'close') this.resetPpt();
      else Object.assign(ppt, { kind: 'powerpoint', active: !!result.running, file: result.name || ppt.file, slide: result.slide || 0, total: result.total || 0, thumbs: result.thumbs != null ? result.thumbs : ppt.thumbs });
      if (action === 'open' || action === 'attach') { ppt.refs = {}; ppt.big = {}; if (ppt.active) setTimeout(() => this.pptScanAll(), 50); }
      if ((action === 'open' || action === 'attach') && ppt.active) this.live.mode = 'hide';
      if (!ppt.active && this.live.mode === 'hide' && action !== 'close' && action !== 'status') ppt.error = 'A apresentação não está em modo de exibição.';
      return result;
    } catch (error) {
      ppt.error = String(error && error.message || error).slice(0, 300);
      return { error: ppt.error };
    } finally { ppt.busy = false; this.changed(); }
  }

  /* ---------- comandos ---------- */
  async command(name, a = {}) {
    const live = this.live, db = this.db;
    switch (name) {
      case 'youtube.check': {
        // Canal: descobre a transmissão que está no ar agora.
        const media = db.media.find((m) => m.id === a.id && m.kind === 'youtube');
        if (!media || !media.yt.channel) return { ok: true, live: true };
        try { const now = await liveOf(media.yt.channel); if (now.v !== media.yt.v) { media.yt.v = now.v; this.save('media'); this.refreshDeck(); this.changed(); } return { ok: true, live: !!now.v }; } catch { return { ok: true, live: !!media.yt.v, offline: true }; }
      }
      case 'deck.open': {
        if (a.spec && a.spec.type === 'media') { const st = db.media.find((x) => x.id === a.spec.id && x.kind === 'stream'); if (st) return this.streamOpen(st); const m = db.media.find((x) => x.id === a.spec.id && x.kind === 'youtube' && x.yt.channel); if (m) { await this.command('youtube.check', { id: m.id }); if (!m.yt.v) return { error: 'Esse canal não está ao vivo agora.' }; } }
        const deck = this.buildDeck(a.spec);
        if (!deck) return { error: 'Item não encontrado.' };
        this.mediaSound(deck); this.startDeck(deck, Number.isInteger(a.index) ? a.index : 0); this.changed();
        return { ok: true };
      }
      case 'goto': if (live.deck && Number.isInteger(a.index) && live.deck.slides[a.index]) { live.resume = null; live.intro = null; live.index = a.index; live.mode = 'show'; this.startVideo(); this.changed(); } return { ok: true };
      case 'chorus': return this.toChorus();
      case 'next': await this.step(1); return { ok: true };
      case 'prev': await this.step(-1); return { ok: true };
      case 'mode': if (['show', 'clear', 'black', 'hide'].includes(a.mode)) { live.mode = a.mode; if (a.mode !== 'show' && a.mode !== 'clear' && live.video.playing) { live.video.pos = (Date.now() - live.video.t0) / 1000; live.video.playing = false; } this.changed(); } return { ok: true };
      case 'alert': {
        // Aviso por cima do que estiver no ar: em cima ou no rodapé, na projeção e/ou no palco, com tempo opcional.
        const text = str(a.text, 400).trim();
        if (a.pos === 'top' || a.pos === 'bottom') { live.alertPos = a.pos; if (db.settings.alertPos !== a.pos) { db.settings.alertPos = a.pos; this.save('settings'); } }
        live.alert = a.main === false ? '' : text; live.alertStage = a.stage === false ? '' : text;
        clearTimeout(this.alertTimer);
        const secs = Number(a.secs) || 0;
        if (text && secs > 0) this.alertTimer = setTimeout(() => { live.alert = ''; live.alertStage = ''; this.changed(); }, Math.min(3600, secs) * 1000);
        this.changed(); return { ok: true };
      }
      case 'alerts.set': if (Array.isArray(a.items)) { db.alerts = a.items.slice(0, 60).map((x) => ({ id: str(x.id, 20) || newId(), name: str(x.name, 60).trim() || 'Aviso', text: str(x.text, 400).trim() })).filter((x) => x.text); this.save('alerts'); } return { ok: true };
      case 'voice': live.voice = VOICES.includes(a.v) && live.voice !== a.v ? a.v : ''; this.changed(); return { ok: true };
      case 'timer': {
        // Cronômetro regressivo do palco (pregação, louvor...). Passado do zero, continua contando em vermelho.
        const minutes = Number(a.minutes);
        if (a.do === 'stop' || !(minutes > 0)) live.timer = null; else live.timer = { end: Date.now() + Math.min(600, minutes) * 60000, total: Math.min(600, minutes) * 60, label: str(a.label, 40).trim() };
        this.changed(); return { ok: true };
      }
      case 'countdown': {
        // Contagem na projeção ("O culto começa em 05:00"), por minutos ou até um horário HH:MM.
        clearTimeout(this.countdownTimer);
        if (a.do === 'stop') { live.countdown = null; this.changed(); return { ok: true }; }
        let end = 0;
        const m = /^(\d{1,2}):(\d{2})$/.exec(str(a.until, 5));
        if (m) { const d = new Date(); d.setHours(Number(m[1]), Number(m[2]), 0, 0); if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1); end = d.getTime(); } else if (Number(a.minutes) > 0) end = Date.now() + Math.min(600, Number(a.minutes)) * 60000;
        if (!end) return { error: 'Informe os minutos ou o horário.' };
        live.countdown = { end, text: str(a.text, 80).trim() || 'O culto começa em' };
        this.countdownTimer = setTimeout(() => { live.countdown = null; this.changed(); }, end - Date.now() + 4000);
        if (live.mode === 'hide' || live.mode === 'black') live.mode = 'show';
        this.changed(); return { ok: true };
      }
      case 'stage.msg': live.stageMsg = str(a.text, 400).trim(); this.changed(); return { ok: true };
      case 'bible.ref': {
        const version = this.version(a.v); if (!version) return { error: 'Nenhuma Bíblia instalada. Na aba Bíblia, clique em ⚙ Versões para importar ou trazer de volta.' };
        const reference = Core.ref(str(a.q, 80));
        if (!reference) return { error: 'Não entendi a referência. Exemplo: jo 3 16' };
        const ranged = reference.v >= 0 && reference.e > reference.v;
        const deck = this.buildDeck({ type: 'bible', v: version, b: reference.b, c: reference.c, ...(ranged ? { from: reference.v, to: reference.e } : {}) });
        if (!deck) return { error: 'Capítulo não existe.' };
        if (a.direct) { this.setDeck(deck, Math.max(0, reference.v)); this.changed(); } else if (a.show !== false) { this.startDeck(deck, Math.max(0, reference.v)); this.changed(); }
        return { ok: true, spec: deck.spec, index: Math.max(0, reference.v) };
      }
      case 'video': {
        const video = live.video, now = Date.now();
        if (a.do === 'play' && !video.playing) { video.t0 = now - video.pos * 1000; video.playing = true; }
        if (a.do === 'pause' && video.playing) { video.pos = (now - video.t0) / 1000; video.playing = false; }
        if (a.do === 'restart') { video.pos = 0; video.t0 = now; }
        if (a.do === 'stop') { video.pos = 0; video.t0 = now; video.playing = false; }
        if (a.do === 'seek' && Number.isFinite(a.pos)) { video.pos = Math.max(0, a.pos); video.t0 = now - video.pos * 1000; }
        // Mídia com volume próprio: mexer durante a projeção vale só para agora; o configurado continua guardado.
        const own = video.own && live.deck;
        if (typeof a.loop === 'boolean') { video.loop = a.loop; if (!own) video.base.loop = a.loop; }
        if (Number.isFinite(a.volume)) { video.volume = Math.min(1, Math.max(0, a.volume)); if (!own) video.base.volume = video.volume; }
        this.changed(); return { ok: true };
      }

      /* biblioteca */
      case 'song.save': {
        const title = str(a.title, 200).trim() || 'Sem título';
        let song = db.songs.find((s) => s.id === a.id);
        if (!song) { song = { id: newId() }; db.songs.push(song); }
        Object.assign(song, { title, artist: str(a.artist, 200).trim(), text: str(a.text).replace(/\r/g, ''), split: ['2', '4', 'stanza', 'manual'].includes(a.split) ? a.split : song.split || 'stanza' });
        if (typeof a.repeat === 'boolean') { if (a.repeat) song.repeat = true; else delete song.repeat; }
        if (a.bg === null) delete song.bg; else if (a.bg && typeof a.bg === 'object') song.bg = a.bg;
        this.save('songs'); this.refreshDeck(); return { ok: true, id: song.id };
      }
      // Padrão de leitura: 2 linhas por slide, caixa alta, letra grande com contorno. Fundo, cores do coro e animação do tema ficam como estão.
      case 'songs.standard': {
        const look = { upper: true, bold: true, font: 'Montserrat', size: 120, color: '#ffffff', align: 'center', valign: 'center', shadow: true, outline: 2, outlineColor: '#000000', lineHeight: 1.25, margin: 6, marginY: 6 }; let n = 0;
        for (const song of db.songs) if (song.split !== 'manual' && song.split !== '2') { song.split = '2'; n++; }
        db.settings.songSplit = '2'; db.themes.song = this.fixTheme({ ...db.themes.song, ...look }, 'song');
        if (a.hymns) { db.themes.hymn = this.fixTheme({ ...db.themes.hymn, ...look, maxLines: 2 }, 'hymn'); for (const h of db.hymns) if (h.split && h.split !== '2') delete h.split; this.save('hymns'); }
        this.save('songs'); this.save('settings'); this.save('themes'); this.refreshDeck(); return { ok: true, songs: n };
      }
      case 'song.delete': db.songs = db.songs.filter((s) => s.id !== a.id); this.save('songs'); return { ok: true };
      case 'songs.import': {
        const added = this.importSongs(str(a.text, 40e6), str(a.name, 200), ['2', '4', 'stanza', 'manual'].includes(a.split) ? a.split : 'stanza');
        if (added) this.save('songs');
        return added ? { ok: true, added } : { error: 'Não encontrei músicas nesse arquivo.' };
      }
      case 'hymns.import': {
        const hymns = Core.hymns(str(a.text, 40e6));
        if (!hymns.length) return { error: 'Não encontrei hinos nesse arquivo. No TXT, comece cada hino com o número e o título ("15 - Título").' };
        const byNumber = new Map(a.replace ? [] : db.hymns.map((h) => [h.n, h]));
        hymns.forEach((h) => byNumber.set(h.n, h));
        db.hymns = [...byNumber.values()].sort((x, y) => x.n - y.n);
        if ([0, 2, 4].includes(a.maxLines)) { db.themes.hymn.maxLines = a.maxLines; this.save('themes'); }
        this.save('hymns'); return { ok: true, added: hymns.length, total: db.hymns.length };
      }
      case 'hymn.save': {
        const n = parseInt(a.n, 10), stanzas = Core.stanzas(str(a.text).split(/\r?\n/));
        if (!(n > 0) || !stanzas.length) return { error: 'Informe o número e a letra do hino.' };
        db.hymns = db.hymns.filter((h) => h.n !== n && h.n !== Number(a.old)); db.hymns.push({ n, t: str(a.t, 200).trim() || 'Hino ' + n, s: stanzas, ...(['2', '4', 'stanza'].includes(a.split) ? { split: a.split } : {}) }); db.hymns.sort((x, y) => x.n - y.n);
        this.save('hymns'); this.refreshDeck(); return { ok: true };
      }
      case 'hymn.delete': db.hymns = db.hymns.filter((h) => h.n !== Number(a.n)); this.save('hymns'); return { ok: true };
      case 'hymns.clear': db.hymns = []; this.save('hymns'); return { ok: true };
      case 'bible.import': {
        const data = Core.bible(str(a.text, 60e6));
        if (!data) return { error: 'Arquivo não reconhecido. É preciso um JSON com os 66 livros, cada um com capítulos e versículos.' };
        const key = 'imp' + newId(), label = str(a.name, 60).replace(/\.json$/i, '').trim() || 'Importada';
        fs.writeFileSync(path.join(this.libDir, 'bibles', key + '.json'), JSON.stringify(data));
        db.bibles.push({ k: key, a: label.slice(0, 14).toUpperCase(), n: label }); this.save('bibles'); this.fixBibles();
        return { ok: true, k: key };
      }
      case 'bible.remove': {
        // Uma versão ou todas. As que vêm no programa só somem da lista (dá para trazer de volta); as importadas são apagadas.
        const gone = this.versions().filter((v) => a.all === true || v.k === a.k);
        if (!gone.length) return { error: 'Essa versão não está mais na lista.' };
        for (const v of gone) {
          this.bibleCache.delete(v.k); this.indexCache.delete(v.k);
          if (v.builtin) { db.settings.hiddenBibles = [...new Set([...(db.settings.hiddenBibles || []), v.k])]; continue; }
          db.bibles = db.bibles.filter((b) => b.k !== v.k);
          try { fs.unlinkSync(path.join(this.libDir, 'bibles', v.k + '.json')); } catch { /* já não existe */ }
        }
        this.save('bibles'); this.fixBibles(); return { ok: true, removed: gone.length };
      }
      case 'bible.restore': db.settings.hiddenBibles = []; this.fixBibles(); this.save('bibles'); return { ok: true };
      case 'bible.rename': {
        const version = this.versions().find((v) => v.k === a.k); if (!version) return { error: 'Essa versão não está mais na lista.' };
        const short = str(a.a, 14).trim() || version.a, name = str(a.n, 60).trim() || version.n;
        if (this.versions().some((v) => v.k !== a.k && Core.plain(v.a) === Core.plain(short))) return { error: `Já existe uma versão com a sigla “${short}”.` };
        if (version.builtin) { db.settings.bibleNames = { ...(db.settings.bibleNames || {}), [a.k]: { a: short, n: name } }; this.save('settings'); } else { const own = db.bibles.find((b) => b.k === a.k); own.a = short; own.n = name; }
        this.save('bibles'); if (live.deck && live.deck.type === 'bible') this.refreshDeck();
        return { ok: true };
      }
      case 'media.pick': {
        const files = await this.host.pick(['image', 'video', 'audio'].includes(a.kind) ? a.kind : 'media');
        const result = await this.command('media.add', { paths: files });
        // Atalho da barra: o que foi escolhido já entra no culto de hoje, se pedido.
        if (a.culto && result.ids) for (const id of result.ids) await this.command('roteiro.add', { spec: { type: 'media', id } });
        return result;
      }
      case 'media.add': {
        // Cada arquivo é copiado para o banco de dados do programa (pode vir de um pen drive). Repetido não copia de novo: usa o que já está lá.
        let added = 0, repeated = 0, warn = '';
        const ids = [];
        for (const file of Array.isArray(a.paths) ? a.paths.map(String) : []) {
          const kind = IMG.test(file) ? 'image' : VID.test(file) ? 'video' : AUD.test(file) ? 'audio' : null;
          if (!kind || !fs.existsSync(file)) continue;
          const scanned = this.scanned.find((m) => m.path === file); if (scanned) { ids.push(scanned.id); repeated++; continue; }
          let media = db.media.find((m) => m.path === file), size = 0; try { size = fs.statSync(file).size; } catch { continue; }
          if (media && media.local) { ids.push(media.id); repeated++; continue; }
          if (!media) { const twin = await this.twinOf(file, size, kind); if (twin) { ids.push(twin.id); repeated++; continue; } }
          const fresh = !media; if (fresh) media = { id: newId(), name: path.basename(file), path: file, kind }; else repeated++;
          if (size > 40e6) this.emit('push', { type: 'note', text: `Copiando “${path.basename(file)}” (${Math.round(size / 1e6)} MB) para o programa…` });
          const local = 'midias/' + media.id + '/' + safeName(file), target = path.join(this.libDir, ...local.split('/'));
          try { await fs.promises.mkdir(path.dirname(target), { recursive: true }); await fs.promises.copyFile(file, target); media.path = target; media.local = local; media.size = size; media.print = await this.printOf(target, size); } catch (error) { warn = `Não consegui copiar “${path.basename(file)}” (${error.code === 'ENOSPC' ? 'disco cheio' : error.message}). Vou usar o arquivo de onde ele está.`; fs.rm(path.dirname(target), { recursive: true, force: true }, () => {}); }
          if (fresh) { db.media.push(media); added++; }
          ids.push(media.id); this.save('media');
        }
        if (added) this.mediaChanged();
        return { ok: true, added, repeated, ids: [...new Set(ids)], warn };
      }
      case 'youtube.add': {
        const yt = parseYoutube(str(a.url, 500));
        if (!yt) {
          // Não é YouTube: Netflix, Prime Video, Globoplay e outros sites abrem no navegador, já com a conta da pessoa.
          const link = parseStream(str(a.url, 1500));
          if (!link || /(^|\.)(youtube\.com|youtu\.be)$/.test(new URL(link.url).hostname)) return { error: 'Não reconheci esse link. Cole o endereço completo, começando com https://' };
          let item = db.media.find((m) => m.kind === 'stream' && m.url === link.url);
          if (!item) {
            let title = str(a.name, 200).trim() || ((/["“]([^"”]{2,120})["”]/.exec(str(a.url, 1500).split(/https?:/i)[0]) || [])[1] || '');
            if (!title && link.known) { try { title = str(await titleOf(link.url), 120); } catch { /* sem internet ou site fechado: fica só o nome do serviço */ } }
            item = { id: newId(), name: title && title.toLowerCase() !== link.service.toLowerCase() ? title + ' · ' + link.service : link.service, path: '', kind: 'stream', url: link.url, service: link.service };
            db.media.push(item); this.save('media');
          }
          return { ok: true, id: item.id };
        }
        let media = db.media.find((m) => m.kind === 'youtube' && (yt.channel ? m.yt.channel === yt.channel : !m.yt.channel && m.yt.v === yt.v && m.yt.list === yt.list));
        if (media && yt.live && !media.yt.live) { media.yt.live = true; this.save('media'); }
        if (!media && yt.channel) {
          let now = { v: '' }; try { now = await liveOf(yt.channel); } catch { /* sem internet: confere de novo ao projetar */ }
          media = { id: newId(), name: 'Ao vivo · ' + decodeURIComponent(yt.channel.split('/').slice(-2)[0]).slice(0, 80), path: '', kind: 'youtube', yt: { ...yt, v: now.v } };
          db.media.push(media); this.save('media');
          return { ok: true, id: media.id, warn: now.v ? '' : 'Link do canal guardado. Ele não está ao vivo agora (ou não consegui conferir); o programa confere de novo na hora de projetar.' };
        }
        if (!media) {
          let name = str(a.name, 200).trim();
          if (!name) { try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(yt.v ? 'https://www.youtube.com/watch?v=' + yt.v : 'https://www.youtube.com/playlist?list=' + yt.list), { signal: AbortSignal.timeout(6000) }); if (r.ok) name = str((await r.json()).title, 200); } catch { /* sem internet: fica o link */ } }
          media = { id: newId(), name: name || (yt.v ? 'YouTube ' + yt.v : 'Playlist ' + yt.list), path: '', kind: 'youtube', yt };
          db.media.push(media); this.save('media');
        }
        return { ok: true, id: media.id };
      }
      case 'audio.play': {
        const media = db.media.find((m) => m.id === a.id && m.kind === 'youtube');
        if (!media) return { error: 'Link não encontrado.' };
        live.audio = { id: media.id, name: media.name, yt: media.yt, at: Date.now() }; this.changed(); return { ok: true };
      }
      case 'audio.stop': live.audio = null; this.changed(); return { ok: true };
      case 'update.check': return this.host.update ? this.host.update() : { error: 'A atualização só funciona no aplicativo do Windows.' };
      case 'update.restart': if (this.host.restart) this.host.restart(); return { ok: true };
      case 'lyrics.import': return this.host.lyricsImport ? this.host.lyricsImport() : { error: 'A busca na internet só funciona no aplicativo do Windows.' };
      case 'fonts.import': {
        const files = Array.isArray(a.paths) ? a.paths.map(String) : await this.host.pick('font');
        const added = this.fonts.importFiles(files);
        if (added.length) { this.emit('db', 'fonts'); this.changed(); }
        return added.length ? { ok: true, added } : files.length ? { error: 'Não consegui ler esses arquivos de fonte (use TTF, OTF, WOFF ou WOFF2).' } : { ok: true, added: [] };
      }
      case 'fonts.google': {
        try { const family = await this.fonts.google(str(a.name, 60), process.env.DS_TESTE_FONTES); this.emit('db', 'fonts'); this.changed(); return { ok: true, family }; } catch (error) { return { error: error.message }; }
      }
      case 'fonts.remove': if (this.fonts.remove(str(a.family, 60))) { this.emit('db', 'fonts'); this.changed(); } return { ok: true };
      case 'sites.open': return this.host.site ? (this.host.site(str(a.site, 20), str(a.q, 80)), { ok: true }) : { error: 'Abrir os sites só funciona no aplicativo do Windows.' };
      case 'lyrics.find': {
        // Busca direta na LRCLIB (base aberta de letras, sem cadastro): a letra vem pronta, sem abrir site.
        const q = str(a.q, 200).trim(); if (q.length < 2) return { error: 'Escreva o nome da música.' };
        const base = process.env.DS_TESTE_LETRAS || 'https://lrclib.net', agent = 'DS-Projetor (https://github.com/DavidSantosCod/meu-app)';
        let rows;
        try {
          const res = await fetch(base + '/api/search?q=' + encodeURIComponent(q), { headers: { 'User-Agent': agent, 'Lrclib-Client': agent }, signal: AbortSignal.timeout(20000) });
          if (!res.ok) throw new Error('resposta ' + res.status);
          rows = await res.json();
        } catch { return { error: 'Não consegui buscar agora. Confira a internet ou use os sites abaixo.' }; }
        const seen = new Set(), list = [];
        for (const row of Array.isArray(rows) ? rows : []) {
          const text = str(row && row.plainLyrics, 20000).replace(/\r/g, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim(), title = str(row && (row.trackName || row.name), 200).trim();
          if (!text || !title) continue;
          const key = wordsOf(title + ' ' + row.artistName).join(' ') + '|' + wordsOf(text).slice(0, 12).join(' '); if (seen.has(key)) continue; seen.add(key);
          list.push({ title, artist: str(row.artistName, 200).trim(), text });
        }
        return { ok: true, list };
      }
      case 'lyrics.search': return this.host.lyrics ? (this.host.lyrics(str(a.q, 200), str(a.site, 20)), { ok: true }) : { error: 'A busca na internet só funciona no aplicativo do Windows.' };
      case 'preset.save': {
        const name = str(a.name, 60).trim() || 'Tema sem nome';
        let preset = db.presets.find((p) => p.id === a.id);
        if (!preset) { preset = { id: newId() }; db.presets.push(preset); }
        Object.assign(preset, { name, theme: this.fixTheme(a.theme, 'song') });
        this.save('presets'); this.refreshDeck(); return { ok: true, id: preset.id };
      }
      case 'preset.delete': db.presets = db.presets.filter((p) => p.id !== a.id); this.save('presets'); this.refreshDeck(); return { ok: true };
      case 'style.set': {
        const key = str(a.deck, 300);
        if (!/^(song|hymn|text):/.test(key)) return { error: 'Este item usa o tema padrão.' };
        const style = db.styles[key] || (db.styles[key] = { all: '', slides: {} }), id = db.presets.some((p) => p.id === a.preset) ? a.preset : '';
        if (!style.voices) style.voices = {};
        if (Array.isArray(a.hl)) { style.hl = style.hl || {}; const words = [...new Set(a.hl.map(bare).filter(Boolean))].slice(0, 60), k = this.textKey(str(a.text, 5000)); if (words.length) style.hl[k] = words; else delete style.hl[k]; }
        else if (a.voice !== undefined) { if (Number.isInteger(a.index)) { if (VOICES.includes(a.voice)) style.voices[a.index] = a.voice; else delete style.voices[a.index]; } }
        else if (Number.isInteger(a.index)) { if (id) style.slides[a.index] = id; else delete style.slides[a.index]; } else { style.all = id; if (a.clear) style.slides = {}; }
        if (!style.all && !Object.keys(style.slides).length && !Object.keys(style.voices).length && !Object.keys(style.hl || {}).length) delete db.styles[key];
        this.save('styles'); this.refreshDeck(); return { ok: true };
      }
      case 'media.scan': { const changed = this.scanFolder(); if (changed) this.emit('db', 'media'); return { ok: true, total: this.scanned.length }; }
      case 'folder.pick': { const picked = await this.host.pick('folder'); return picked[0] ? this.setFolder(picked[0]) : { ok: true, canceled: true }; }
      case 'folder.set': return this.setFolder(str(a.path, 1000));
      case 'home': if (live.ppt.active && live.ppt.kind === 'stream' && live.mode === 'hide') this.streamCall('pause'); live.deck = null; live.index = -1; live.mode = 'show'; live.raffle = null; live.video.playing = false; this.changed(); return { ok: true };
      case 'culto.save': {
        let culto = db.cultos.list.find((c) => c.id === a.id);
        if (!culto) { culto = { id: newId(), items: a.copy ? JSON.parse(JSON.stringify(db.roteiro)) : [] }; db.cultos.list.unshift(culto); db.cultos.active = culto.id; db.roteiro = culto.items; }
        culto.name = str(a.name, 80).trim() || culto.name || 'Culto';
        culto.days = (Array.isArray(a.days) ? a.days : []).map(Number).filter((d) => d >= 0 && d <= 6);
        culto.time = /^\d{1,2}:\d{2}$/.test(a.time || '') ? a.time : '';
        culto.weeks = [...new Set((Array.isArray(a.weeks) ? a.weeks : []).map(Number).filter((w) => w >= 1 && w <= 5))].sort();
        culto.icon = str(a.icon, 8); culto.color = /^#[0-9a-fA-F]{6}$/.test(a.color || '') ? a.color : '';
        this.autoPick = culto.id;
        culto.wall = this.fixWall(a.wall);
        this.save('roteiro'); this.updateWall(); this.changed(); return { ok: true, id: culto.id };
      }
      case 'culto.new': {
        const culto = { id: newId(), name: str(a.name, 80).trim() || 'Culto', items: a.copy ? JSON.parse(JSON.stringify(db.roteiro)) : [] };
        db.cultos.list.unshift(culto); db.cultos.active = culto.id; db.roteiro = culto.items; this.save('roteiro'); return { ok: true };
      }
      case 'culto.open': { const culto = db.cultos.list.find((c) => c.id === a.id); if (!culto) return { error: 'Culto não encontrado.' }; db.cultos.active = culto.id; db.roteiro = culto.items; this.save('roteiro'); this.updateWall(); this.changed(); return { ok: true }; }
      case 'culto.rename': { const culto = db.cultos.list.find((c) => c.id === db.cultos.active); if (culto) { culto.name = str(a.name, 80).trim() || culto.name; this.save('cultos'); this.emit('db', 'roteiro'); } return { ok: true }; }
      case 'culto.delete': {
        db.cultos.list = db.cultos.list.filter((c) => c.id !== db.cultos.active);
        if (!db.cultos.list.length) db.cultos.list.push({ id: newId(), name: 'Culto de hoje', items: [] });
        db.cultos.active = db.cultos.list[0].id; db.roteiro = db.cultos.list[0].items; this.save('roteiro'); this.updateWall(); this.changed(); return { ok: true };
      }
      case 'media.sound': {
        // Volume, mudo e loop configurados antes de projetar; ficam guardados com a mídia. Se ela já está no ar, vale na hora.
        const media = this.mediaById(str(a.id, 60)); if (!media || !['video', 'audio', 'youtube'].includes(media.kind)) return { error: 'Mídia não encontrada.' };
        const sound = db.sounds[media.id] || { volume: live.video.base.volume, mute: false, loop: live.video.base.loop };
        if (Number.isFinite(a.volume)) sound.volume = Math.min(1, Math.max(0, a.volume));
        if (typeof a.mute === 'boolean') sound.mute = a.mute;
        if (typeof a.loop === 'boolean') sound.loop = a.loop;
        db.sounds[media.id] = sound; this.save('sounds');
        if (live.deck && live.deck.id === 'media:' + media.id) { this.mediaSound(live.deck); this.changed(); }
        return { ok: true, sound };
      }
      case 'media.fit': {
        // Como a imagem ou o vídeo ocupa a tela: caber inteiro, preencher (corta as sobras) ou esticar. Vale na hora, mesmo já projetado.
        const id = str(a.id, 60).replace(/^(pdf-[0-9a-f]{12})-\d+$/, '$1'); if (!['contain', 'cover', 'fill'].includes(a.fit)) return { error: 'Ajuste inválido.' };
        if (!db.fits || typeof db.fits !== 'object' || Array.isArray(db.fits)) db.fits = {};
        if (a.fit === 'contain') delete db.fits[id]; else db.fits[id] = a.fit;
        this.save('fits'); this.refreshDeck(); this.changed(); return { ok: true };
      }
      case 'media.rename': {
        const id = str(a.id, 60), name = str(a.name, 120).trim();
        if (!this.scanned.some((m) => m.id === id) && !db.media.some((m) => m.id === id)) return { error: 'Mídia não encontrada.' };
        if (!db.names || typeof db.names !== 'object' || Array.isArray(db.names)) db.names = {};
        if (name) db.names[id] = name; else delete db.names[id];
        this.save('names');
        // O nome novo vale também onde a mídia já estava: nos cultos e no que estiver no ar.
        const title = this.mediaById(id).name; let touched = false;
        for (const culto of db.cultos.list) for (const item of culto.items || []) if (item.spec && item.spec.type === 'media' && item.spec.id === id) { item.title = title; touched = true; }
        if (touched) { this.save('cultos'); this.emit('db', 'roteiro'); }
        this.emit('db', 'media'); this.refreshDeck(); this.changed(); return { ok: true, name: title };
      }
      case 'media.remove': {
        const gone = db.media.find((m) => m.id === a.id); db.media = db.media.filter((m) => m.id !== a.id); this.save('media');
        if (gone && gone.local === 'midias/' + gone.id + '/' + path.basename(gone.path)) fs.rm(path.join(this.libDir, 'midias', gone.id), { recursive: true, force: true, maxRetries: 5, retryDelay: 400 }, () => {});
        if ((db.settings.cuts || []).includes(a.id)) { db.settings.cuts = db.settings.cuts.filter((id) => id !== a.id); this.save('settings'); }
        return { ok: true };
      }
      case 'net.info': return this.host.net ? this.host.net.info((db.settings.fixedIp || {}).ip) : { error: 'O IP fixo só funciona no aplicativo do Windows.' };
      case 'net.fix': {
        if (!this.host.net) return { error: 'O IP fixo só funciona no aplicativo do Windows.' };
        const old = db.settings.fixedIp || null, ip = str(a.ip, 20).trim();
        if (old && old.ip !== ip) return { error: 'Já existe um IP fixo (' + old.ip + '). Desfaça antes de escolher outro.' };
        const r = await this.host.net.fix(ip, old); if (!r.ok) return r;
        // A porta também fica guardada: o programa passa a tentar sempre a mesma primeiro.
        const port = this.port || db.settings.port; db.settings.port = port; db.settings.fixedIp = { ...r.fixed, port }; this.save('settings'); this.flush('settings'); return { ok: true, ip };
      }
      case 'net.wall': return this.host.net && this.host.net.wall ? this.host.net.wall() : { ok: true, unknown: true };
      case 'net.open': return this.host.net && this.host.net.open ? this.host.net.open() : { error: 'Isso só funciona no aplicativo do Windows.' };
      case 'net.undo': {
        const old = db.settings.fixedIp; if (!old) return { ok: true }; if (!this.host.net) return { error: 'O IP fixo só funciona no aplicativo do Windows.' };
        const r = await this.host.net.undo(old); if (r.ok) { delete db.settings.fixedIp; this.save('settings'); } return r;
      }
      case 'caption.set': {
        const now = this.captionConf(), v = a && typeof a === 'object' ? a : {};
        db.settings.caption = LiveCaption.fix({ ...now, ...v, song: { ...now.song, ...(v.song || {}) }, bible: { ...now.bible, ...(v.bible || {}) } });
        this.save('settings'); this.changed(); return { ok: true };
      }
      case 'history.get': return { ok: true, list: this.history.get(), report: db.settings.report || {} };
      case 'history.drop': return { ok: true, gone: this.history.drop(str(a.date, 10), str(a.culto, 40)) };
      case 'report.save': {
        const r = db.settings.report || (db.settings.report = {});
        for (const k of ['open', 'close', 'sign', 'draft', 'title', 'preacher']) if (typeof a[k] === 'string') r[k] = str(a[k], 2000);
        this.save('settings'); return { ok: true };
      }
      case 'report.whats': {
        // O WhatsApp abre no navegador do computador. Texto comprido demais para o endereço vai pela área de transferência.
        if (!this.host.web) return { error: 'Abrir o WhatsApp só funciona no aplicativo do Windows. Use Copiar.' };
        const link = 'https://wa.me/?text=' + encodeURIComponent(str(a.text, 8000)), fits = link.length < 1900;
        this.host.web(fits ? link : 'https://web.whatsapp.com/'); return { ok: true, paste: !fits };
      }
      case 'news.seen': if (db.settings.seenBuild !== this.build) { db.settings.seenBuild = this.build; this.save('settings'); } return { ok: true };
      // Atalhos da barra de cima: até 12 mídias que ficam sempre à mão.
      case 'cuts.set': db.settings.cuts = [...new Set((Array.isArray(a.ids) ? a.ids : []).map((id) => str(id, 60)))].filter((id) => this.mediaById(id)).slice(0, 12); this.save('settings'); return { ok: true, count: db.settings.cuts.length };
      case 'roteiro.set': if (Array.isArray(a.items)) { db.roteiro = a.items.slice(0, 300).map((item) => ({ id: str(item.id, 20) || newId(), title: str(item.title, 200), spec: item.spec, index: Number.isInteger(item.index) ? item.index : 0 })).filter((item) => item.spec && typeof item.spec === 'object'); this.save('roteiro'); } return { ok: true };
      case 'roteiro.add': {
        const spec = a.spec && typeof a.spec === 'object' ? a.spec : null;
        if (!spec) return { error: 'Item inválido.' };
        if (spec.type === 'gslides' && !googleSlides(spec.url)) return { error: 'Link do Google Slides inválido.' };
        const deck = spec.type === 'ppt' ? { title: path.basename(str(spec.path, 1000)) } : spec.type === 'gslides' ? { title: str(a.title, 200).trim() || 'Google Slides' } : this.buildDeck(spec);
        if (!deck) return { error: 'Item não encontrado.' };
        const index = Number.isInteger(a.index) ? a.index : 0;
        const item = { id: newId(), title: spec.type === 'bible' && deck.slides[index] ? deck.slides[index].footer.split('  ·')[0] : deck.title, spec, index };
        // `culto`: outro culto que não o aberto (menu do botão direito).
        if (a.culto && a.culto !== db.cultos.active) {
          const other = db.cultos.list.find((c) => c.id === a.culto); if (!other) return { error: 'Culto não encontrado.' };
          (other.items || (other.items = [])).push(item); this.save('cultos'); return { ok: true, culto: other.name, id: item.id };
        }
        // `at`: lugar da lista onde a pessoa soltou o item.
        if (Number.isInteger(a.at) && a.at >= 0 && a.at < db.roteiro.length) db.roteiro.splice(a.at, 0, item); else db.roteiro.push(item);
        this.save('roteiro'); return { ok: true };
      }
      case 'roteiro.open': {
        const item = db.roteiro.find((x) => x.id === a.id);
        if (!item) return { error: 'Item não está mais no roteiro.' };
        if (item.spec.type === 'ppt' || item.spec.type === 'gslides') {
          // Já está aberta (um versículo ou hino passou por cima): volta para ela no slide em que parou.
          if (live.ppt.active && live.ppt.item === item.id) return this.command('ppt.back');
          let result;
          if (item.spec.type === 'gslides') result = await this.command('ppt.web', { url: item.spec.url, title: item.title });
          else {
            if (!fs.existsSync(String(item.spec.path))) return { error: `Não achei o arquivo “${item.title}”. Ele foi movido, apagado ou estava num pen drive. Anexe de novo.` };
            result = await this.pptCall('open', item.spec.path);
            // Computador sem PowerPoint: tenta o LibreOffice.
            if (result && /PowerPoint não está instalado/.test(result.error || '')) result = await this.pptCall('soffice', item.spec.path);
          }
          if (live.ppt.active && !(result && result.error)) { live.ppt.item = item.id; this.changed(); }
          return result;
        }
        return this.command('deck.open', { spec: item.spec, index: item.index || 0 });
      }
      case 'theme.set': if (defaultThemes[a.kind]) { db.themes[a.kind] = this.fixTheme(a.theme, a.kind); this.save('themes'); this.updateWall(); this.changed(); this.refreshDeck(); } return { ok: true };
      case 'screens.set': {
        // Cada monitor (ou a janela de simulação, "janela"): o que vai para ele e o ajuste da imagem.
        const id = str(a.id, 30); if (!/^(janela|-?\d+)$/.test(id)) return { error: 'Tela inválida.' };
        const all = this.db.settings.screens || (this.db.settings.screens = {}), cur = all[id] || { role: 'auto', stretch: false, geo: null };
        if (['auto', 'none', 'out', 'stage'].includes(a.role)) cur.role = a.role;
        if (typeof a.stretch === 'boolean') cur.stretch = a.stretch;
        if (a.geo === null) cur.geo = null;
        else if (a.geo && typeof a.geo === 'object') {
          const lim = (v, min, max, d) => { v = Number(v); return Number.isFinite(v) ? Math.round(Math.max(min, Math.min(max, v)) * 100) / 100 : d; };
          const c = Array.isArray(a.geo.c) ? a.geo.c : [];
          cur.geo = { w: lim(a.geo.w, 10, 200, 100), h: lim(a.geo.h, 10, 200, 100), x: lim(a.geo.x, -100, 100, 0), y: lim(a.geo.y, -100, 100, 0), c: [0, 1, 2, 3].map((i) => [lim((c[i] || [])[0], -60, 60, 0), lim((c[i] || [])[1], -60, 60, 0)]) };
        }
        all[id] = cur; this.save('settings'); if (a.role) this.emit('screens'); this.changed(); return { ok: true };
      }
      case 'blend.set': {
        const s = db.settings, old = Blend.fix(s.blend), next = Blend.fix({ ...old, ...a }), all = s.screens || (s.screens = {}), was = old.on ? old.list.map((x) => x.id) : [], now = next.on ? next.list.map((x) => x.id) : [];
        if (a.on && !next.on) return { error: 'Escolha pelo menos dois projetores.' };
        // Ao unir, todos viram "Projeção"; ao separar, cada um volta ao que era.
        next.before = s.blend && s.blend.before || {};
        for (const id of now) if (!was.includes(id)) { const cur = all[id] || (all[id] = { role: 'auto', stretch: false, geo: null }); next.before[id] = cur.role; cur.role = 'out'; }
        for (const id of was) if (!now.includes(id)) { if (all[id]) all[id].role = next.before[id] || 'auto'; delete next.before[id]; }
        s.blend = next; this.save('settings'); this.seenScreens = null; if (was.join() !== now.join()) this.emit('screens'); this.changed(); return { ok: true };
      }
      case 'blend.test': live.blendTest = ['align', 'white', 'gray', 'black'].includes(a.kind) ? a.kind : ''; this.changed(); return { ok: true };
      case 'screens.test': live.geoTest = /^(janela|-?\d+)$/.test(str(a.id, 30)) ? str(a.id, 30) : ''; live.geoCorner = [0, 1, 2, 3].includes(a.corner) ? a.corner : -1; this.changed(); return { ok: true };
      case 'settings.set': {
        const s = db.settings, v = a || {};
        if (typeof v.bible === 'string' && this.versions().some((x) => x.k === v.bible)) {
          s.bible = v.bible;
          // Troca de versão ao vivo: o versículo que está no ar passa para a versão nova, no mesmo ponto.
          const live = this.live;
          if (live.deck && live.deck.type === 'bible' && live.deck.spec.v !== v.bible) { const deck = this.buildDeck({ ...live.deck.spec, v: v.bible }); if (deck) { live.deck = deck; live.index = Math.min(live.index, deck.slides.length - 1); this.changed(); } }
        }
        if (typeof v.hymnChorus === 'boolean') s.hymnChorus = v.hymnChorus;
        if (typeof v.introBlank === 'boolean') s.introBlank = v.introBlank;
        if (typeof v.sim === 'boolean') s.sim = v.sim;
        if (typeof v.bible2 === 'string') { const was = s.bible2; s.bible2 = v.bible2 !== s.bible && this.versions().some((x) => x.k === v.bible2) ? v.bible2 : ''; if (was !== s.bible2 && this.live.deck && this.live.deck.type === 'bible') this.refreshDeck(); }
        if (typeof v.autoStart === 'boolean') s.autoStart = v.autoStart;
        if (typeof v.autoUpdate === 'boolean') s.autoUpdate = v.autoUpdate;
        if (Number.isFinite(v.fade)) s.fade = Math.min(5, Math.max(0, v.fade));
        if (v.trans && typeof v.trans === 'object') {
          const time = (x, fallback) => Number.isFinite(Number(x)) ? Math.min(5, Math.max(0, Number(x))) : fallback;
          s.trans = { style: ['cut', 'cross', 'fade', 'slide', 'zoom'].includes(v.trans.style) ? v.trans.style : s.trans.style, time: time(v.trans.time, s.trans.time), text: ['cut', 'cross', 'fade'].includes(v.trans.text) ? v.trans.text : s.trans.text, textTime: time(v.trans.textTime, s.trans.textTime) };
        }
        if (v.wordBg && typeof v.wordBg === 'object') s.wordBg = { ...s.wordBg, ...Object.fromEntries(['on', 'hold', 'bible'].filter((k) => typeof v.wordBg[k] === 'boolean').map((k) => [k, v.wordBg[k]])) };
        if (typeof v.hlWords === 'string') s.hlWords = v.hlWords.slice(0, 5000);
        if (['auto', 'chrome', 'edge', 'brave', 'firefox'].includes(v.streamBrowser)) s.streamBrowser = v.streamBrowser;
        if (typeof v.pptTheme === 'string') s.pptTheme = this.db.presets.some((p) => p.id === v.pptTheme) ? v.pptTheme : '';
        if (v.uiTheme === 'dark' || v.uiTheme === 'light') s.uiTheme = v.uiTheme;
        if (typeof v.stageNext === 'boolean') s.stageNext = v.stageNext;
        if (typeof v.stageIdle === 'string') { s.stageIdle = v.stageIdle === 'black' || v.stageIdle === 'wall' || this.mediaById(v.stageIdle) ? v.stageIdle : 'wall'; this.changed(); }
        if ([0, 1, 2].includes(v.stageNextLines)) s.stageNextLines = v.stageNextLines;
        if (typeof v.church === 'string') s.church = v.church.slice(0, 80);
        if (v.pin != null && /^\d{4,8}$/.test(String(v.pin))) s.pin = String(v.pin);
        if (Number.isInteger(v.port) && v.port >= 1024 && v.port < 65536) s.port = v.port;
        for (const key of ['output', 'stage']) if (v[key] && typeof v[key] === 'object') s[key] = { on: !!v[key].on, display: v[key].display == null ? null : Number(v[key].display) };
        this.save('settings'); this.emit('screens'); this.refreshDeck(); return { ok: true };
      }

      /* sorteio */
      case 'raffle.save': Object.assign(db.raffle, { names: str(a.names, 200000), from: parseInt(a.from, 10) || 1, to: parseInt(a.to, 10) || 100, source: a.source === 'numbers' ? 'numbers' : 'names', norepeat: a.norepeat !== false, title: str(a.title, 80), anim: RAFFLES.includes(a.anim) || a.anim === 'any' ? a.anim : db.raffle.anim || 'roll', dur: between(a.dur, 2, 30, db.raffle.dur || 5) }); this.save('raffle'); return { ok: true };
      case 'raffle.start': {
        const raffle = db.raffle;
        let pool = raffle.source === 'numbers'
          ? Array.from({ length: Math.min(100000, Math.max(0, Math.max(raffle.from, raffle.to) - Math.min(raffle.from, raffle.to) + 1)) }, (_, i) => String(Math.min(raffle.from, raffle.to) + i))
          : [...new Set(raffle.names.split(/\r?\n/).map((x) => x.trim()).filter(Boolean))];
        const size = pool.length;
        if (raffle.norepeat) { const drawn = new Set(raffle.history.filter((h) => h.source === raffle.source).map((h) => h.winner)); pool = pool.filter((x) => !drawn.has(x)); }
        if (!pool.length) return { error: size ? 'Todos já foram sorteados. Limpe o histórico para recomeçar.' : 'Não há participantes para sortear.' };
        const winner = pool[crypto.randomInt(pool.length)];
        const sample = Array.from({ length: Math.min(40, pool.length) }, () => pool[crypto.randomInt(pool.length)]);
        raffle.history.unshift({ winner, source: raffle.source, at: Date.now() }); raffle.history = raffle.history.slice(0, 500);
        live.raffle = { id: newId(), title: raffle.title || 'Sorteio', sample, winner, t0: Date.now(), dur: between(raffle.dur, 2, 30, 5) * 1000, ...raffleShow(raffle, pool, winner), numbers: raffle.source === 'numbers', left: pool.length - (raffle.norepeat ? 1 : 0) };
        if (live.mode === 'hide' || live.mode === 'black') live.mode = 'show';
        this.save('raffle'); this.changed(); return { ok: true };
      }
      case 'raffle.clear': live.raffle = null; this.changed(); return { ok: true };
      case 'raffle.reset': db.raffle.history = []; this.save('raffle'); return { ok: true };

      /* PowerPoint */
      case 'pdf.new': {
        const print = /^[0-9a-f]{64}$/.test(a.print) ? a.print : '', same = print && db.pdfs.find((p) => p.print === print); if (same) return { ok: true, id: same.id, same: true, pages: same.pages };
        const root = path.join(this.libDir, 'pdf'), id = newId();
        try {
          fs.mkdirSync(path.join(root, id), { recursive: true });
          // Sobras de um PDF que não terminou de entrar (programa fechado no meio).
          for (const name of fs.readdirSync(root)) if (/^[0-9a-f]{12}$/.test(name) && name !== id && !db.pdfs.some((p) => p.id === name) && Date.now() - fs.statSync(path.join(root, name)).mtimeMs > 864e5) fs.rmSync(path.join(root, name), { recursive: true, force: true });
        } catch (error) { return { error: 'Não consegui guardar o PDF: ' + error.message }; }
        return { ok: true, id };
      }
      case 'pdf.done': {
        const id = str(a.id, 20), pages = parseInt(a.pages, 10), texts = Array.isArray(a.texts) ? a.texts.map((t) => str(t, 4000)) : [];
        if (!/^[0-9a-f]{12}$/.test(id) || !(pages >= 1 && pages <= 600) || db.pdfs.some((p) => p.id === id)) return { error: 'PDF inválido.' };
        for (let n = 1; n <= pages; n++) if (!fs.existsSync(this.pdfFile(id, n))) return { error: 'Faltou guardar a página ' + n + '.' };
        db.pdfs.unshift({ id, ...(/^[0-9a-f]{64}$/.test(a.print) ? { print: a.print } : {}), name: str(a.name, 120).trim() || 'PDF', pages, refs: this.findRefs(texts), heads: texts.map((t) => ((t.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).find((l) => /[\p{L}]{2}/u.test(l))) || '').slice(0, 60)) });
        this.save('pdfs'); return { ok: true, id };
      }
      case 'pdf.rename': {
        const pdf = db.pdfs.find((p) => p.id === a.id), name = str(a.name, 120).trim();
        if (!pdf || !name) return { error: 'Escreva um nome para o PDF.' };
        pdf.name = name; let touched = false;
        for (const culto of db.cultos.list) for (const item of culto.items || []) if (item.spec && item.spec.type === 'pdf' && item.spec.id === pdf.id) { item.title = name; touched = true; }
        if (touched) { this.save('cultos'); this.emit('db', 'roteiro'); }
        this.save('pdfs'); this.refreshDeck(); this.changed(); return { ok: true, name };
      }
      case 'pdf.remove': {
        const id = str(a.id, 20); if (!/^[0-9a-f]{12}$/.test(id)) return { error: 'PDF inválido.' };
        if (live.deck && live.deck.type === 'pdf' && live.deck.spec.id === id) return { error: 'Este PDF está no ar. Projete outra coisa antes de excluir.' };
        db.pdfs = db.pdfs.filter((p) => p.id !== id); if (db.fits) { delete db.fits['pdf-' + id]; }
        for (const culto of db.cultos.list) if (culto.items) { const keep = culto.items.filter((x) => !(x.spec && x.spec.type === 'pdf' && x.spec.id === id)); if (keep.length !== culto.items.length) { culto.items = keep; if (culto.id === db.cultos.active) db.roteiro = keep; } }
        if (live.pdf && live.pdf.id === id) live.pdf = null;
        try { fs.rmSync(path.join(this.libDir, 'pdf', id), { recursive: true, force: true }); } catch { /* arquivo em uso: some na próxima limpeza */ }
        this.save('pdfs'); this.save('roteiro'); this.changed(); return { ok: true };
      }
      // Volta ao PDF na página em que ele estava.
      case 'pdf.back': { if (!live.pdf) return { ok: true }; const deck = this.buildDeck({ type: 'pdf', id: live.pdf.id }); if (!deck) { live.pdf = null; this.changed(); return { error: 'Esse PDF não está mais na lista.' }; } this.setDeck(deck, live.pdf.index); this.changed(); return { ok: true }; }
      case 'pdf.forget': if (!(live.deck && live.deck.type === 'pdf')) { live.pdf = null; this.changed(); } return { ok: true };
      case 'ppt.pick': { const files = await this.host.pick('ppt'); return files[0] ? this.pptCall('open', files[0]) : { ok: true }; }
      case 'ppt.other': Object.assign(live.ppt, { active: true, kind: 'keys', item: '', file: 'Apresentação em outro programa', path: '', slide: 0, total: 0, thumbs: 0, refs: {}, error: '' }); live.mode = 'hide'; this.changed(); return { ok: true };
      // Anexa apresentações à lista do culto, sem abrir. Só no computador da projeção.
      case 'ppt.pick.culto': {
        const files = (Array.isArray(a.paths) ? a.paths.map((p) => str(p, 1000)) : await this.host.pick('ppts')).filter((p) => /\.(pptx?|pps|ppsx|pptm|odp)$/i.test(p) && fs.existsSync(p));
        let at = Number.isInteger(a.at) ? a.at : -1;
        for (const file of files) { await this.command('roteiro.add', { spec: { type: 'ppt', path: await this.keepShow(file) }, at }); if (at >= 0) at++; }
        return { ok: true, added: files.length };
      }
      // Qualquer link vira item do culto: Google Slides, YouTube, streaming, Canva e outros sites.
      case 'link.add': {
        const url = str(a.url, 1500).trim(), name = str(a.name, 200).trim();
        if (!url) return { error: 'Cole o link.' };
        if (googleSlides(url)) {
          let title = name;
          if (!title) { try { title = str(await titleOf(googleSlides(url)), 120).replace(/\s*[-–]\s*(Google Slides|Apresenta[çc][õo]es Google)\s*$/i, ''); } catch { /* sem internet: fica o nome do serviço */ } if (/sign.?in|login|error|^google|n[ãa]o encontrad/i.test(title)) title = ''; }
          return this.command('roteiro.add', { spec: { type: 'gslides', url }, title: title || 'Google Slides' });
        }
        if (/^https?:\/\/[^?#]+\.pdf([?#]|$)/i.test(url)) return { error: 'Esse link é de um arquivo PDF. Baixe o arquivo e use o botão PDF: ele vira slides e funciona sem internet.' };
        const media = await this.command('youtube.add', { url, name });
        if (!media.ok) return media;
        const added = await this.command('roteiro.add', { spec: { type: 'media', id: media.id } });
        return added.ok ? { ok: true, id: media.id, warn: media.warn || '' } : added;
      }
      case 'ppt.libre': { const files = await this.host.pick('ppt'); return files[0] ? this.pptCall('soffice', files[0]) : { ok: true }; }
      case 'ppt.web': {
        if (!this.host.slides) return { error: 'O Google Slides só abre no aplicativo do Windows.' };
        const play = googleSlides(a.url);
        if (!play) return { error: 'Cole o link da apresentação do Google Slides (docs.google.com/presentation/…).' };
        if (live.ppt.active && live.ppt.kind === 'stream') await this.streamCall('close');
        this.host.slides(play);
        Object.assign(live.ppt, { active: true, kind: 'web', item: '', file: str(a.title, 200).trim() || 'Google Slides', path: '', slide: 0, total: 0, thumbs: 0, refs: {}, error: '' }); live.mode = 'hide'; this.changed(); return { ok: true };
      }
      case 'ppt.verse': {
        const deck = this.buildDeck({ type: 'bible', v: db.settings.bible, b: Number(a.b), c: Number(a.c) });
        if (!deck) return { error: 'Versículo não encontrado.' };
        this.setDeck(deck, Number(a.v) || 0); this.changed(); return { ok: true };
      }
      case 'ppt.open': return this.pptCall('open', str(a.path, 1000));
      case 'ppt.attach': return this.pptCall('attach');
      case 'ppt.next': return this.pptCall('next');
      case 'ppt.prev': return this.pptCall('prev');
      case 'ppt.goto': return this.pptCall('goto', parseInt(a.slide, 10) || 1);
      case 'ppt.status': return this.pptCall('status');
      case 'ppt.close': return this.pptCall('close');
      // Esc: encerra a apresentação e deixa a tela do culto. A tela do culto entra primeiro, para a igreja não ver o PowerPoint fechando.
      case 'ppt.exit': live.deck = null; live.index = -1; live.raffle = null; live.video.playing = false; live.mode = 'show'; this.changed(); await new Promise((r) => setTimeout(r, 350)); return this.pptCall('close');
      case 'stream.media': return live.ppt.active && live.ppt.kind === 'stream' ? this.streamCall(['play', 'pause'].includes(a.do) ? a.do : 'toggle') : { ok: true };
      case 'ppt.back': if (live.ppt.active && live.ppt.kind === 'stream') { await this.host.stream('top').catch(() => {}); live.mode = 'hide'; live.raffle = null; this.changed(); return this.streamCall('play'); } live.mode = 'hide'; live.raffle = null; this.changed(); return this.ppt ? this.pptCall('status') : { ok: true };

      case 'backup.export': return { ok: true, data: this.backupData() };
      case 'backup.now': { const d = new Date(), name = `copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; try { fs.unlinkSync(path.join(this.libDir, 'copias', name)); } catch { /* ainda não havia */ } this.autoBackup(); return { ok: true, dir: path.join(this.libDir, 'copias') }; }
      // Backup completo (arquivo .zip): ver backup.js. O caminho do arquivo vem sempre da janela do Windows, nunca da página.
      case 'backup.info': return this.backup.info();
      case 'backup.save': { const d = new Date(), name = `Backup DS-Projetor ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`, to = await this.host.pick('backup-save', name); return to[0] ? this.backup.save(to[0], a) : { ok: true, canceled: true }; }
      case 'backup.look': { const from = await this.host.pick('backup-open'); return from[0] ? this.backup.look(from[0]) : { ok: true, canceled: true }; }
      case 'backup.restore': return this.backup.restore(a.want && typeof a.want === 'object' ? a.want : {}, a.over === true);
      case 'backup.cancel': this.backup.stop = true; return { ok: true };
      default: return { error: 'Comando desconhecido: ' + name };
    }
  }
  /** Depois de editar tema ou letra, refaz o item que está na tela sem perder a posição. */
  refreshDeck() {
    const live = this.live;
    if (!live.deck) return;
    const deck = this.buildDeck(live.deck.spec);
    if (!deck) return;
    if (live.resume && deck.slides.length !== live.deck.slides.length) live.resume = null;
    live.deck = deck; live.index = Math.min(live.index, deck.slides.length - 1); this.applyVoice(); this.changed();
  }
  importSongs(text, fileName, split) {
    let added = 0;
    const have = new Set(this.db.songs.map((x) => Core.plain(x.title + '|' + (x.artist || ''))));
    const add = (title, artist, lyrics) => {
      lyrics = str(lyrics).replace(/\r/g, '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
      // Marcas de parte entre colchetes, como "[Refrão 2]" ou "[Verso 1]": o coro fica marcado; as outras saem, para não irem para a tela.
      lyrics = lyrics.replace(/^[ \t]*\[([^\]\n]{1,40})\][ \t]*$/gm, (all, name) => /coro|refr[aã]o|chorus|estribilho/i.test(name) && !/pr[eé]/i.test(name) ? 'Coro' : /^(verso|verse|estrofe|parte|ponte|bridge|intro|final|outro|tag|interl[uú]dio|pr[eé]|solo|slide)/i.test(name.trim()) ? '' : all).trim(); title = str(title, 200).trim() || 'Sem título'; artist = str(artist, 200).trim();
      const key = Core.plain(title + '|' + artist);
      if (!lyrics || have.has(key)) return; // não duplica o que já está na biblioteca
      have.add(key); this.db.songs.push({ id: newId(), title, artist, text: lyrics, split }); added++;
    };
    if (/^\s*\ufeff?\s*[[{]/.test(text)) {
      let data; try { data = JSON.parse(text.replace(/^\ufeff/, '')); } catch { return 0; }
      const list = Array.isArray(data) ? data : ['songs', 'musicas', 'músicas', 'data', 'items', 'lyrics'].map((k) => data[k]).find(Array.isArray) || [data];
      const pick = (o, keys) => { for (const k of keys) if (o[k] != null && o[k] !== '') return o[k]; return ''; };
      const flat = (v) => Array.isArray(v) ? v.map(flat).filter(Boolean).join('\n\n') : v && typeof v === 'object' ? flat(pick(v, ['full_text', 'text', 'texto', 'letra', 'lyrics', 'paragraphs', 'slides', 'verses']) || '') : String(v == null ? '' : v);
      // Exportação do Holyrics (e parecidas): cada parágrafo é um slide, com uma descrição ("Verse 1", "Chorus", "Coro").
      const parts = (item) => {
        const l = item.lyrics && typeof item.lyrics === 'object' ? item.lyrics : item, all = [l.paragraphs, l.slides, item.paragraphs, item.slides, Array.isArray(l) ? l : null].find((x) => Array.isArray(x) && x.some((p) => p && typeof p.text === 'string' && p.text.trim()));
        return all && all.filter((p) => p && typeof p.text === 'string' && p.text.trim()).map((p) => { const d = str(p.description || p.slide_description, 60); return (/coro|refr[aã]o|chorus|estribilho/i.test(d) && !/pr[eé]/i.test(d) ? 'Coro\n' : '') + p.text.replace(/\r/g, '').replace(/\n\s*\n/g, '\n').trim(); }).join('\n\n');
      };
      for (const item of list) if (item && typeof item === 'object') add(pick(item, ['title', 'titulo', 'título', 'name', 'nome']), pick(item, ['artist', 'artista', 'author', 'autor']), parts(item) || flat(pick(item, ['lyrics', 'letra', 'text', 'texto', 'full_text', 'paragraphs', 'slides', 'verses'])));
    } else {
      // Um arquivo com várias músicas: separadas por uma linha de ===== ou por cada nova linha "Título: ...".
      text = text.replace(/\ufeff/g, '');
      const heads = (text.match(/^[ \t]*(t[ií]tulo|title)[ \t]*:/gim) || []).length, bars = /^[ \t]*={3,}[ \t]*$/m.test(text);
      if (heads > 1 || bars) {
        const parts = (bars ? text.split(/^[ \t]*={3,}[ \t]*$/m) : text.split(/^(?=[ \t]*(?:t[ií]tulo|title)[ \t]*:)/im)).filter((p) => p.replace(/\ufeff/g, '').trim() && (heads < 2 || /^[ \t]*(t[ií]tulo|title)[ \t]*:/im.test(p)));
        if (parts.length > 1) { for (const part of parts) added += this.importSongs(part.replace(/\ufeff/g, '').trim(), fileName, split); return added; }
        text = parts[0] || '';
      }
      // TXT: aceita o cabeçalho "Título: ... / Artista: ..." usado em exportações (Holyrics e outros); sem ele, o nome do arquivo vira o título.
      const lines = text.replace(/^\ufeff/, '').replace(/\r/g, '').split('\n');
      let title = fileName.replace(/\.[^.]+$/, ''), artist = '', at = 0;
      for (; at < Math.min(lines.length, 8); at++) {
        const m = /^\s*(t[ií]tulo|title|artista|artist|autor|author|nota|note|tom|key|bpm|copyright)\s*:\s*(.*)$/i.exec(lines[at]);
        if (!m) { if (lines[at].trim() === '' && at > 0) continue; break; }
        if (/^t/i.test(m[1]) && !/^tom/i.test(m[1])) title = m[2] || title; else if (/^a/i.test(m[1])) artist = artist || m[2];
      }
      add(title, artist, lines.slice(at).join('\n'));
    }
    return added;
  }

  /* ---------- cópia de segurança automática ---------- */
  backupData() { const db = this.db; return { app: 'DS-Projetor', version: 2, date: new Date().toISOString(), songs: db.songs, hymns: db.hymns, themes: db.themes, presets: db.presets, styles: db.styles, alerts: db.alerts, raffle: db.raffle, cultos: { active: db.cultos.active, list: db.cultos.list.map((c) => ({ ...c, items: c.items.filter((x) => x.spec.type !== 'ppt' && x.spec.type !== 'pdf') })) } }; }
  /** Uma cópia por dia na pasta "copias" da biblioteca, guardando as 7 mais recentes. */
  autoBackup() {
    try {
      const dir = path.join(this.libDir, 'copias'), d = new Date(), today = `copia-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`;
      if (!this.db.songs.length && !this.db.hymns.length) return;
      fs.mkdirSync(dir, { recursive: true });
      if (fs.existsSync(path.join(dir, today))) return;
      fs.writeFileSync(path.join(dir, today), JSON.stringify(this.backupData()));
      const old = fs.readdirSync(dir).filter((n) => /^copia-\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort().reverse().slice(7);
      for (const name of old) fs.unlinkSync(path.join(dir, name));
    } catch (error) { console.error('Cópia automática falhou:', error.message); }
  }
}
Object.assign(Engine, { IMG, VID, AUD });
module.exports = { Engine, IMG, VID, AUD };
