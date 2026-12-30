'use strict';
/** Histórico do que foi para a projeção: músicas, hinos e leituras. Serve de base para o resumo do culto e para "cantada há X dias". */
const crypto = require('crypto');
const DAY = 86400000, SESSION = 4 * 3600000, KEEP = 6000, SUNG = 20;
const dayOf = (time) => { const d = new Date(time); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

class History {
  constructor(engine) { this.engine = engine; this.cur = null; const timer = setInterval(() => this.track(), 5000); if (timer.unref) timer.unref(); }
  get list() { const db = this.engine.db; if (!Array.isArray(db.history)) db.history = []; return db.history; }
  /** Salva sem avisar as telas: ninguém precisa redesenhar por causa disso. */
  store() { const e = this.engine; if (!e.saveTimers.history) e.saveTimers.history = setTimeout(() => e.flush('history'), 1500); }
  /** O que está no ar agora e conta para o histórico (só com a letra à mostra; a abertura sem letra não conta). */
  air() {
    const live = this.engine.live, deck = live.deck;
    if (!deck || live.mode !== 'show' || !(live.index >= 0) || !['song', 'hymn', 'bible'].includes(deck.type)) return null;
    const spec = deck.spec;
    if (deck.type !== 'bible') return { key: deck.type + ':' + spec.id, type: deck.type, ref: spec.id, title: deck.title, artist: deck.type === 'song' ? deck.subtitle || '' : '' };
    const label = deck.slides[live.index] ? String(deck.slides[live.index].label).split('-').map(Number) : [];
    return { key: `bible:${spec.b}:${spec.c}`, type: 'bible', ref: `${spec.b}:${spec.c}`, title: deck.title, artist: '', verses: label.length ? [label[0], label[1] || label[0]] : null };
  }
  track(now = Date.now()) {
    const air = this.air(), cur = this.cur;
    if (cur) {
      const entry = cur.entry, slide = air && air.key === cur.key ? String(air.verses) : '';
      entry.secs = Math.round((entry.secs + Math.min(15, Math.max(0, (now - cur.last) / 1000))) * 10) / 10; entry.end = now; cur.last = now;
      // Versículo só passado com a seta, a caminho de outro, não entra: precisa ficar 2 segundos.
      if (cur.verses && now - cur.since >= 2000) for (let v = cur.verses[0]; v <= cur.verses[1]; v++) if (!entry.verses.includes(v)) entry.verses.push(v);
      if (cur.slide !== slide) { cur.slide = slide; cur.since = now; cur.verses = air && air.key === cur.key ? air.verses : null; }
      this.store();
      if (air && air.key === cur.key) return;
      // Aberto por engano e tirado logo em seguida: não fica registrado.
      if (entry.secs < 3) { const at = this.list.indexOf(entry); if (at >= 0) this.list.splice(at, 1); }
      this.cur = null;
    }
    if (!air) return;
    const culto = this.engine.activeCulto() || { id: '', name: 'Culto' }, list = this.list;
    // Culto que passa da meia-noite continua sendo o mesmo culto.
    let last = null; for (let i = list.length - 1; i >= 0 && i > list.length - 60; i--) if (list[i].culto === culto.id && now - list[i].end < SESSION && (!last || list[i].end > last.end)) last = list[i];
    const date = last ? last.date : dayOf(now);
    let entry = list.find((x) => x.date === date && x.culto === culto.id && x.type === air.type && String(x.ref) === String(air.ref));
    if (!entry) { entry = { id: crypto.randomBytes(6).toString('hex'), date, culto: culto.id, name: culto.name, type: air.type, ref: air.ref, title: air.title, artist: air.artist, at: now, end: now, secs: 0, ...(air.verses ? { verses: [] } : {}) }; list.push(entry); if (list.length > KEEP) list.splice(0, list.length - KEEP); }
    entry.name = culto.name; entry.title = air.title;
    this.cur = { key: air.key, entry, last: now, since: now, verses: air.verses || null, slide: String(air.verses) }; this.store();
  }
  /** Última vez que cada música ou hino foi cantado: { 'song:id': data }. */
  lastSung() { const out = {}; for (const x of this.list) if (x.type !== 'bible' && x.secs >= SUNG) { const key = x.type + ':' + x.ref; if (!out[key] || x.end > out[key]) out[key] = x.end; } return out; }
  get() { this.track(); return this.list.filter((x) => Date.now() - x.end < 800 * DAY); }
  /** Apaga um culto do histórico (ensaio, teste). */
  drop(date, culto) { const before = this.list.length; if (this.cur && this.cur.entry.date === date && this.cur.entry.culto === culto) this.cur = null; this.engine.db.history = this.list.filter((x) => !(x.date === date && x.culto === culto)); this.store(); return before - this.list.length; }
}
module.exports = { History };
