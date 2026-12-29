// Combos, eventos do mundo aberto e regras do desafio da semana, do lado do anfitriao. Sem tela aqui.
import { TEMAS, COMBOS, MONSTROS, forcaMonstro, rolarItem, pecaDeSet, sorteiaLinha, gradeDoNivel } from './dados.js'
import { mover } from './mapa.js'
const um = l => l[Math.floor(Math.random() * l.length)], F1 = v => +v.toFixed(1)
export const EVENTOS = { invasao: { nome: 'Invasão na vila', dura: 260 }, caravana: { nome: 'Caravana em perigo', dura: 420 }, portal: { nome: 'Portal das sombras', dura: 260 } }
const ROTAS = [[[46, 3], [33, 5], [11.95, 7.14], [7.07, 7.07]], [[8, 48], [2, 33], [7.14, 11.95], [7.07, 7.07]], [[0, -50], [8.6, -33], [12.66, -13.51], [4, -4]], [[-48, -2], [-33, 4], [-13.51, 12.66], [-4, 4]]]

export const Acontece = {
  // ---------------- combos: um efeito prepara, outro golpe completa. Com dois jogadores rende quase o triplo
  combo(Z, e, d, o) {
    if (o.mudo || o.cb || o.dupla || MONSTROS[e.tipo].obj) return d; const por = e.por ||= {}, arma = o.arma?.t, base = o.bas != null, el = base ? arma || 'fisico' : o.el, fis = o.bas === 0 || o.bas === 1 || (!base && o.el === 'fisico'), L = (this.cbs ||= new Map()).get(o.dono) || []; let k = -1, q
    const ja = i => (e.cbT?.[i] || 0) > this.t
    if (e.gelo > 0 && fis && !ja(0)) { k = 0; q = por.gelo } else if (e.venen > 0 && el === 'fogo' && !ja(1)) { k = 1; q = por.venen } else if (e.fogo > 0 && el === 'gelo' && !ja(2)) { k = 2; q = por.fogo }
    else if ((e.molh > 0 || e.gelo > 0) && el === 'raio' && !ja(3)) { k = 3; q = e.molh > 0 ? por.molh : por.gelo } else if (e.tonto > 0 && (o.bas === 1 || el === 'sombra') && !ja(4)) { k = 4; q = por.tonto } else if ((e.marca > 0 || e.fraco > 0) && el === 'luz' && !ja(5)) { k = 5; q = por.mald }
    if (k < 0) return d; const rec = L.filter(t => this.t - t < .6); if (rec.length >= 3) return d; rec.push(this.t); this.cbs.set(o.dono, rec); (e.cbT ||= {})[k] = this.t + (k === 5 ? 5 : 2.6)
    const duo = q && q !== o.dono ? 1 : 0, m = (k === 4 ? duo ? 1.4 : .5 : duo ? .5 : .17) * (MONSTROS[e.tipo].chefe ? .7 : 1), x = e.x, z = e.z, O = (el, x2 = {}) => ({ x, z, dono: o.dono, cb: 1, ss: o.ss, sv: o.sv, crit: o.crit, cd: o.cd, emp: .7, el, ...x2 }), dep = (t, f) => this.depois(Z, t, f)
    if (k === 0) { if (!MONSTROS[e.tipo].chefe) e.gelo = 0; dep(.03, () => this.area(Z, x, z, 3, d * m, O('gelo'))) }
    else if (k === 1) { e.venen = 0; dep(.05, () => this.area(Z, x, z, 3.4, d * m * 1.15, O('fogo', { fogo: 2 }))) }
    else if (k === 2) { e.fogo = 0; dep(.03, () => this.area(Z, x, z, 2.8, d * m * .9, O('gelo', { emp: .3, fraco: duo ? 6 : 3, lento: 3 }))) }
    else if (k === 3) { let a = e; const f = new Set([e]); for (let i = 0; i < (duo ? 6 : 3); i++) { const b = Z.mon.filter(v => !f.has(v) && !MONSTROS[v.tipo].obj && Math.hypot(v.x - a.x, v.z - a.z) < 7).sort((u, v) => Math.hypot(u.x - a.x, u.z - a.z) - Math.hypot(v.x - a.x, v.z - a.z))[0]; if (!b) break; f.add(b); const p = a; dep(.05 * i, () => { Z.ev.push(['arco', F1(p.x), F1(p.z), F1(b.x), F1(b.z)]); this.ferir(Z, b, d * m * .85, O('raio', { emp: .1, tonto: .7 })) }); a = b } d *= 1 + m }
    else if (k === 4) d *= 1 + m
    else for (const j of this.jog.values()) if (j.zona === Z.m.zona && !j.morto && Math.hypot(j.x - x, j.z - z) < 16) Z.ev.push(['efeito', j.id, 'cura', duo ? .08 : .03, 'luz'])
    if (duo && this.jog.size > 1) this.dupla = Math.min(100, this.dupla + 5); Z.ev.push(['combo', k, F1(x), F1(z), duo, o.dono, q || o.dono]); return d
  },
  // quem deixou cada efeito
  marcaDono(e, o) { const p = e.por ||= {}; if (o.gelo) p.gelo = o.dono; if (o.tonto) p.tonto = o.dono; if (o.fogo) p.fogo = o.dono; if (o.veneno) p.venen = o.dono; if (o.fraco || o.marca) p.mald = o.dono; if ((o.el === 'agua' || o.arma?.t === 'agua') && !o.mudo) { e.molh = 4.5; p.molh = o.dono } },

  // ---------------- eventos do mundo de fora
  nivelEvento() { const ps = [...this.jog.values()].map(p => p.h.nivel || 1); return Math.max(1, Math.round((ps.reduce((a, b) => a + b, 0) / ps.length - 2) / 2.9 * .88)) },
  livre(Z, x, z, r = .8) { return Z.m.dentro(x, z) && Z.m.dentro(x + r, z) && Z.m.dentro(x - r, z) && Z.m.dentro(x, z + r) && Z.m.dentro(x, z - r) && !Z.m.blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + r) },
  onde(Z, x, z, a, b, n = 40, r = .8) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.28, d = a + Math.random() * (b - a), q = [x + Math.sin(w) * d, z + Math.cos(w) * d]; if (this.livre(Z, ...q, r)) return q } return null },
  evento(k) { // comeca um. Sem nome: o proximo da vez
    const Z = this.zona(0), ps = [...this.jog.values()].filter(p => !p.zona); if (this.evt || !ps.length) return false; const ks = Object.keys(EVENTOS); k ||= ks[(this.evN = (this.evN ?? Math.floor(Math.random() * 3)) + 1) % 3]
    const T = um(TEMAS), E = { k, T, nv: this.nivelEvento(), n: 0, fase: 'chama', ate: this.t + EVENTOS[k].dura, tot: 3 }, fd = forcaMonstro(MONSTROS.gosma, E.nv).dano * this.dif.dano
    if (k === 'invasao') { const q = this.livre(Z, 3.2, 4.6, 1) ? [3.2, 4.6] : this.onde(Z, 3, 4, 0, 7) || [3, 4]; Object.assign(E, { x: q[0], z: q[1], prx: this.t + 20 }); E.p = { id: 'p1', ali: 1, t: 'bandeira', x: q[0], z: q[1], r: .785, max: fd * 420, u: {} } }
    else if (k === 'caravana') { const p = um(ps), R = [...ROTAS].sort((a, b) => Math.hypot(a[0][0] - p.x, a[0][1] - p.z) - Math.hypot(b[0][0] - p.x, b[0][1] - p.z))[Math.random() < .7 ? 0 : 1]; Object.assign(E, { x: R[0][0], z: R[0][1], rota: R, seg: 0, and: 0, L: R.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - R[i][0], q[1] - R[i][1]), 0) }); E.p = { id: 'p1', ali: 1, t: 'carroca', x: E.x, z: E.z, r: 0, max: fd * 480, u: {} } }
    else { const p = um(ps); let q; for (let i = 0; i < 14 && (!q || Z.m.regiao(...q) === 'vila'); i++) q = this.onde(Z, p.x, p.z, 20 + i * 2, 34 + i * 3, 80, 2.4); if (!q || Z.m.regiao(...q) === 'vila') return false; Object.assign(E, { x: q[0], z: q[1], tot: 3 }); E.p = null }
    if (E.p) E.p.vida = E.p.max *= 1 + (this.jog.size - 1) * .4; Z.prot = E.p ? [E.p] : []; this.evt = E; Z.ev.push(['evtI', k, F1(E.x), F1(E.z)]); return true
  },
  leva(Z, E, n, elites, a, b) { const tab = E.T.tab.filter(t => !MONSTROS[t].fixo), c = E.p || E; for (let i = 0; i < n; i++) { const q = this.onde(Z, c.x, c.z, a, b) || this.onde(Z, c.x, c.z, 3, b) || [c.x + 2, c.z]; this.nascer(Z, { x: q[0], z: q[1], tipo: i < elites ? E.T.forte : um(tab), nivel: E.nv, elite: i < elites ? 1 : 0, temp: 1, luz: 1, evt: 1, vk: .8 }); Z.ev.push(['surge', F1(q[0]), F1(q[1]), '#c06bff']) } },
  eventos(Z, dt, aqui) {
    const E = this.evt; if (!E) { this.evF = (this.evF ?? 150) - dt; if (this.evF <= 0 && !this.semEvento) this.evF = this.evento() ? 0 : 20; return }
    const vivos = Z.mon.filter(e => e.n.evt && e.vida > 0), perto = aqui.some(p => !p.morto && Math.hypot(p.x - (E.p || E).x, p.z - (E.p || E).z) < (E.fase === 'chama' ? 15 : 34)), ex = this.jog.size - 1
    if (E.p && E.p.vida <= 0 || this.t > E.ate) return this.fimEvento(Z, 0)
    if (E.k === 'invasao') { if (!vivos.length && this.t >= (E.prx || 0)) { if (E.n >= E.tot) return this.fimEvento(Z, 1); E.n++; E.fase = 'luta'; this.leva(Z, E, 4 + E.n * 2 + ex * 2, E.n === 3 ? 2 : E.n - 1, 13, 20); Z.ev.push(['evtO', E.k, E.n, E.tot]); E.prx = this.t + 3 } }
    else if (E.k === 'caravana') {
      if (E.fase === 'chama') { if (perto) { E.fase = 'anda'; E.ate = this.t + 300; Z.ev.push(['evtO', E.k, 0, E.tot]) } return }
      const c = E.p; c.anda = 0; if (!vivos.length && perto) { const A = E.rota[E.seg], B = E.rota[E.seg + 1]; if (!B) return this.fimEvento(Z, 1); const dx = B[0] - c.x, dz = B[1] - c.z, L = Math.hypot(dx, dz), s = Math.min(L, 1.9 * dt); c.x += dx / (L || 1) * s; c.z += dz / (L || 1) * s; c.r = Math.atan2(dx, dz); c.anda = 1; E.and += s; if (L < .1) E.seg++; if (E.n < E.tot && E.and > E.L * [.18, .45, .74][E.n]) { E.n++; this.leva(Z, E, 4 + E.n + ex * 2, E.n - 1, 7, 11); Z.ev.push(['evtO', E.k, E.n, E.tot]) } }
    } else { if (E.fase === 'chama') { if (perto) { E.fase = 'luta'; E.ate = this.t + 200 } else return } if (!vivos.length && this.t >= (E.prx || 0)) { if (E.n > E.tot) return this.fimEvento(Z, 1); E.n++; E.prx = this.t + 2; if (E.n <= E.tot) this.leva(Z, E, 3 + E.n * 2 + ex * 2, E.n === 3 ? 1 : 0, 2.5, 6); else { const q = this.onde(Z, E.x, E.z, 1.5, 4) || [E.x + 2, E.z]; this.nascer(Z, { x: q[0], z: q[1], tipo: E.T.forte, nivel: E.nv + 1, elite: 1, gig: 0, temp: 1, luz: 1, evt: 1, vk: 2.2, dk: 1.2 }); this.leva(Z, E, 2 + ex, 0, 3, 6) } Z.ev.push(['evtO', E.k, E.n, E.tot]) } }
  },
  fimEvento(Z, ok) {
    const E = this.evt, c = E.p || E; for (const e of [...Z.mon]) if (e.n.evt) { e.vida = 0; Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['some', e.id]) } Z.prot = []; this.evt = null; this.evF = ok ? 330 + Math.random() * 120 : 240
    Z.ev.push(['evtF', E.k, ok, F1(c.x), F1(c.z)]); if (!ok) return; const nv = Math.max(1, E.nv + 1); for (const p of this.jog.values()) if (!p.zona && Math.hypot(p.x - c.x, p.z - c.z) < 45) { const e = () => { const q = this.onde(Z, c.x, c.z, 1.5, 3.6) || [c.x, c.z]; return q }; this.largar(Z, ...e(), { item: rolarItem(nv, 1.8, this.cl(p), 'base') }); if (Math.random() < .4) this.largar(Z, ...e(), { item: pecaDeSet(sorteiaLinha(gradeDoNivel(nv)), this.cl(p), nv) }) }
  },
  estadoEvento() { const E = this.evt; if (!E) return null; const c = E.p || E; return [E.k, F1(c.x), F1(c.z), E.fase, E.n, E.tot, Math.max(0, Math.ceil(E.ate - this.t)), E.p ? +(E.p.vida / E.p.max).toFixed(2) : -1, E.k === 'invasao' && !E.n ? Math.max(0, Math.ceil(E.prx - this.t)) : 0] },

  // ---------------- desafio da semana
  morreuDesafio(Z, e) { const R = Z.m.desafio, b = MONSTROS[e.tipo]; if (!R || b.obj) return
    if (R.id === 'bomba' && !b.chefe) Z.ev.push(['aviso', 'c', F1(e.x), F1(e.z), 2.5, 0, 0, 1, Math.round(e.dano * 1.1), '#ff7a2a', e.id])
    if (R.id === 'seca') for (const p of this.jog.values()) if (p.zona === Z.m.zona && !p.morto) Z.ev.push(['efeito', p.id, 'curaz', b.chefe ? .3 : e.n.elite ? .12 : .05, 'luz'])
    if (R.id === 'gemeos' && !b.chefe && !e.n.filho) for (const s of [-1, 1]) { const [x, z] = mover(Z.m, e.x, e.z, s * .8, .3, .4); this.nascer(Z, { x, z, tipo: e.n.elite ? e.tipo : e.tipo, nivel: e.n.nivel, filho: 1, vk: .4, dk: .7 }); Z.mon.at(-1).bravo = 60; Z.ev.push(['surge', F1(x), F1(z), '#c06bff']) }
    if (R.id === 'relogio') Z.relogio = Math.min(120, (Z.relogio ?? 90) + (e.n.elite ? 12 : 6))
  },
  tempoDesafio(Z, dt) { if (Z.m.desafio?.id !== 'relogio' || Z.acabou) return; if (Z.onda && !Z.venceu) { Z.relogio = (Z.relogio ?? 90) - dt; if (Z.relogio <= 0) { Z.acabou = 1; Z.ev.push(['desF', 0]) } } },
}
