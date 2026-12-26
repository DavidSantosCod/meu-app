// Anfitriao da partida: monstros, bau, loot e acertos. Roda igual sozinho ou em dupla.
import { MONSTROS, CLASSES, rolarItem, uid, MAT_DE, matBase } from './dados.js'
import { mover, cacheMapas } from './mapa.js'

export class Sala {
  constructor(semente) { this.semente = semente; this.mapa = cacheMapas(); this.jog = new Map(); this.zonas = new Map(); this.prox = 1; this.t = 0; this.acum = 0 }
  entrar(id, heroi, enviar) {
    this.jog.set(id, { id, h: this.resumo(heroi), x: 0, z: 0, r: 0, v: 0, vida: 100, max: 100, zona: 0, enviar })
    enviar({ t: 'oi', id, semente: this.semente })
  }
  resumo(h) { return { id: h.id, nome: String(h.nome).slice(0, 14), genero: h.genero ? 1 : 0, classe: Math.min(2, Math.max(0, h.classe | 0)), nivel: h.nivel | 0, aq: Math.min(3, h.equip?.arma?.q | 0 || h.aq | 0) } }
  sair(id) { this.jog.delete(id) }
  zona(z) {
    if (!this.zonas.has(z)) {
      const m = this.mapa(this.semente, z)
      const Z = { m, mon: [], loot: [], baus: m.baus.map(() => 0), ev: [], volta: [], fila: [] }
      m.ninhos.forEach(n => this.nascer(Z, n)); this.zonas.set(z, Z)
    }
    return this.zonas.get(z)
  }
  nascer(Z, n) {
    const b = MONSTROS[n.tipo], k = 1 + (n.nivel - 1) * .32, el = n.elite ? 2 : 1
    const vida = Math.round(b.vida * k * el * (1 + (this.jog.size - 1) * .35))
    Z.mon.push({ id: this.prox++, n, tipo: n.tipo, x: n.x, z: n.z, r: Math.random() * 6, vida, max: vida, gelo: 0, tonto: 0, fogo: 0, golpe: 3, passoG: 0, dano: b.dano * (1 + (n.nivel - 1) * .22) * (n.elite ? 1.3 : 1), xp: Math.round(b.xp * k * el), esp: 0, kx: 0, kz: 0, ox: n.x, oz: n.z, tv: Math.random() * 4 })
  }
  receber(id, m) {
    const p = this.jog.get(id); if (!p) return
    if (m.t === 'p') { // estado do jogador
      if (m.zona !== p.zona) this.zona(m.zona)
      Object.assign(p, { x: +m.x || 0, z: +m.z || 0, r: +m.r || 0, v: +m.v || 0, vida: m.vida, max: m.max, zona: m.zona | 0, morto: m.morto, fl: m.fl | 0 }); if (m.aq != null) p.h.aq = m.aq & 3; if (m.nivel) p.h.nivel = m.nivel
    } else if (m.t === 'atq') this.ataque(p, m)
    else if (m.t === 'pegar') {
      const Z = this.zona(p.zona), i = Z.loot.findIndex(l => l.id === m.id); if (i < 0) return
      const l = Z.loot.splice(i, 1)[0]; Z.ev.push(['pego', id, l])
    } else if (m.t === 'bau') {
      const Z = this.zona(p.zona), b = Z.m.baus[m.i]; if (!b || Z.baus[m.i]) return
      if (Math.hypot(b.x - p.x, b.z - p.z) > 4) return
      Z.baus[m.i] = 1; Z.ev.push(['bau', m.i])
      const q = (b.bom ? 2 : 1) + (this.jog.size > 1 ? 1 : 0)
      for (let k = 0; k < q; k++) this.largar(Z, b.x + 1.2 + Math.random() * 1.6, b.z + 1.2 + Math.random() * 1.6, { item: rolarItem(p.zona + 1, b.bom ? 1.6 : .7, p.h.classe) })
      this.largar(Z, b.x + 2, b.z + .4, { ouro: 10 + p.zona * 8 }); for (let k = 0; k < 2 + (b.bom ? 1 : 0); k++) this.largar(Z, b.x + .8 + Math.random() * 2, b.z + .8 + Math.random() * 2, { mat: matBase(), n: 1 + Math.floor(Math.random() * 2) }); if (b.bom || Math.random() < .3) this.largar(Z, b.x + 1.4, b.z + 2.4, { mat: 'cristal', n: 1 }); if (Math.random() < .6) this.largar(Z, b.x + .4, b.z + 2, { pocao: 1 })
    } else if (m.t === 'soltar' && m.item) this.largar(this.zona(p.zona), p.x + 1.4, p.z + 1.4, { item: m.item })
  }
  largar(Z, x, z, o) { const [a, b] = mover(Z.m, x, z, 0, 0, .2); Z.loot.push({ id: this.prox++, x: Z.m.dentro(a, b) ? a : x - 1.5, z: Z.m.dentro(a, b) ? b : z - 1.5, vida: 90, ...o }) }
  alvo(Z, x, z, r, alc, leque) {
    let m = null, s = 1e9
    for (const e of Z.mon) {
      const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz) - MONSTROS[e.tipo].tam * .4; if (d > alc) continue
      let a = Math.abs(Math.atan2(dx, dz) - r) % 6.2832; if (a > Math.PI) a = 6.2832 - a
      if (d > 1 && a > leque) continue
      const p = d + a * 4; if (p < s) { s = p; m = e }
    }
    return m
  }
  depois(Z, t, f) { Z.fila.push([this.t + t, f]) }
  ataque(p, m) {
    if (p.morto) return
    if (m.hab != null && m.hab >= 0) return this.habilidade(p, m)
    const Z = this.zona(p.zona), c = CLASSES[p.h.classe], x = m.x, z = m.z, r = m.r, fx = Math.sin(r), fz = Math.cos(r)
    const D = Math.min(+m.dano || 1, 99999), al = [], o = this.op(p, m, x, z, 1)
    if (p.h.classe === 0) { al.push([x + fx * 1.3, z + fz * 1.3]); this.area(Z, x + fx * c.alcance, z + fz * c.alcance, c.raio, D, o) }
    else if (p.h.classe === 1) {
      const e = this.alvo(Z, x, z, r, c.alcance, .8), a = e ? [e.x, e.z] : [x + fx * c.alcance, z + fz * c.alcance], pf = Math.min(5, m.pf | 0); o.emp = .6
      if (e) this.ferir(Z, e, D, o)
      if (pf && e) { const rr = Math.atan2(a[0] - x, a[1] - z); this.linha(Z, x, z, rr, c.alcance + 3, 1, D * (.4 + pf * .1), o, 0, e); al.push([x + Math.sin(rr) * (c.alcance + 3), z + Math.cos(rr) * (c.alcance + 3)]) } else al.push(a)
    } else { const e = this.alvo(Z, x, z, r, c.alcance, .9), a = e ? [e.x, e.z] : [x + fx * 6, z + fz * 6]; al.push(a); this.area(Z, a[0], a[1], c.raio, D, o) }
    Z.ev.push(['atq', p.id, 0, r, al.map(a => [+a[0].toFixed(1), +a[1].toFixed(1)])])
  }
  op(p, m, x, z, emp) { return { x, z, emp, dono: p.id, crit: Math.min(75, +m.crit || 8) / 100, fogo: Math.min(5, m.q | 0) } }
  habilidade(p, m) {
    const Z = this.zona(p.zona), k = p.h.classe, i = m.hab | 0, n = Math.max(1, Math.min(5, m.n | 0)), x = m.x, z = m.z, r = m.r, fx = Math.sin(r), fz = Math.cos(r)
    const D = Math.min(+m.dano || 1, 99999), o = this.op(p, m, x, z, 1), al = [], perto = (d, q) => Z.mon.map(e => [Math.hypot(e.x - x, e.z - z), e]).filter(a => a[0] < d).sort((a, b) => a[0] - b[0]).slice(0, q).map(a => a[1])
    const mira = (alc, sol) => { const e = this.alvo(Z, x, z, r, alc, 1); return e ? [e.x, e.z] : [x + fx * sol, z + fz * sol] }, turma = (d, t, v) => { for (const q of this.jog.values()) if (q.zona === p.zona && !q.morto && Math.hypot(q.x - p.x, q.z - p.z) < d) Z.ev.push(['efeito', q.id, t, v]) }
    if (k === 0) {
      if (i === 0) this.area(Z, x, z, 3.8, D * (1.8 + n * .2), o)
      else if (i === 1) { al.push([x + fx * 2.4, z + fz * 2.4]); this.depois(Z, .22, () => this.area(Z, al[0][0], al[0][1], 3.5, D * (2 + n * .35), { ...o, tonto: 1.2 + n * .2 })) }
      else if (i === 4) turma(12, 'grito', n)
      else if (i === 7) this.linha(Z, x, z, r, 12, 1.5, D * (1.7 + n * .3), o, .45)
    } else if (k === 1) {
      if (i === 0) { for (const e of perto(12, 4 + n)) { al.push([e.x, e.z]); this.depois(Z, .3, () => this.ferir(Z, e, D * (1.3 + n * .15), { ...o, emp: .6 })) } while (al.length < 5) { const a = Math.random() * 6.28, d = 1 + Math.random() * 3; al.push([x + fx * 5 + Math.sin(a) * d, z + fz * 5 + Math.cos(a) * d]) } }
      else if (i === 1) { const a = mira(12, 8); al.push(a); this.depois(Z, Math.hypot(a[0] - x, a[1] - z) / 26, () => this.area(Z, a[0], a[1], 3.1, D * (1.9 + n * .35), { ...o, x: a[0], z: a[1], emp: 1.3, fogo: Math.max(o.fogo, 1) })) }
      else if (i === 2) { const a = mira(12, 7); al.push(a); for (let t = 0; t < 10; t++) this.depois(Z, .35 + t * .4, () => this.area(Z, a[0], a[1], 4.1, D * (.5 + n * .1), { ...o, emp: .15 })) }
      else if (i === 4) for (const d of [-.32, 0, .32]) { this.linha(Z, x, z, r + d, 10, .9, D * (1.1 + n * .2), o, .3, null, 1); al.push([x + Math.sin(r + d) * 10, z + Math.cos(r + d) * 10]) }
      else if (i === 7) this.linha(Z, x, z, r, 13, 1.2, D * (1.5 + n * .25), { ...o, emp: .3, gelo: 1.5 + n * .3 }, .4)
    } else {
      if (i === 0) { const a = mira(10, 6); al.push(a); this.depois(Z, Math.hypot(a[0] - x, a[1] - z) / 24, () => this.area(Z, a[0], a[1], 4.6, D * (2.1 + n * .25), { ...o, x: a[0], z: a[1] })) }
      else if (i === 1) { const a = mira(12, 7); al.push(a); this.depois(Z, .85, () => this.area(Z, a[0], a[1], 4, D * (3 + n * .5), { ...o, x: a[0], z: a[1], emp: 1.4, fogo: Math.max(2, o.fogo) })) }
      else if (i === 3) this.area(Z, x, z, 5.4, D * (1.2 + n * .2), { ...o, emp: .2, gelo: 2 + n * .3 })
      else if (i === 4) turma(9, 'barreira', n)
      else if (i === 5) turma(9, 'cura', n)
      else if (i === 7) { let e = this.alvo(Z, x, z, r, 11, 1.2), ja = new Set(), t = 0; while (e && ja.size < 3 + n) { ja.add(e); al.push([e.x, e.z]); const q = e; this.depois(Z, t += .07, () => this.ferir(Z, q, D * (1.6 + n * .25), { ...o, emp: .2, tonto: .35 })); e = Z.mon.filter(a => !ja.has(a) && Math.hypot(a.x - q.x, a.z - q.z) < 7).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0] } if (!al.length) al.push([x + fx * 7, z + fz * 7]) }
    }
    Z.ev.push(['hab', p.id, i, +r.toFixed(2), al.map(a => [+a[0].toFixed(1), +a[1].toFixed(1)]), n, +x.toFixed(1), +z.toFixed(1)])
  }
  area(Z, x, z, raio, d, o) { for (const e of [...Z.mon]) if (Math.hypot(e.x - x, e.z - z) < raio + MONSTROS[e.tipo].tam * .45) this.ferir(Z, e, d, o) }
  // Corte em linha: acerta na hora em que a frente passa pelo monstro. dur = tempo para percorrer tudo.
  linha(Z, x, z, r, comp, larg, d, o, dur, fora, um) {
    const fx = Math.sin(r), fz = Math.cos(r), l = []
    for (const e of Z.mon) { if (e === fora) continue; const dx = e.x - x, dz = e.z - z, f = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); if (f > -.5 && f < comp && s < larg + MONSTROS[e.tipo].tam * .5) l.push([f, e]) }
    l.sort((a, b) => a[0] - b[0]); for (const [f, e] of um ? l.slice(0, 1) : l) dur ? this.depois(Z, Math.max(0, f) / comp * dur, () => this.ferir(Z, e, d, o)) : this.ferir(Z, e, d, o)
  }
  ferir(Z, e, d, o) {
    if (e.vida <= 0) return
    const b = MONSTROS[e.tipo], crit = !o.mudo && Math.random() < (o.crit ?? .08); if (e.gelo > 0) d *= 1.15; d = Math.max(1, Math.round(d * (.9 + Math.random() * .2) * (crit ? 1.8 : 1)))
    e.vida -= d; e.bravo = 8
    if (!o.mudo) { const L = Math.hypot(e.x - o.x, e.z - o.z) || 1, f = (o.emp ?? 1) * 7 / b.tam / b.tam; e.kx = (e.x - o.x) / L * f; e.kz = (e.z - o.z) / L * f; const q = b.chefe ? .35 : e.n.elite ? .6 : 1
      if (o.gelo) e.gelo = Math.max(e.gelo, o.gelo * q); if (o.tonto) { e.tonto = Math.max(e.tonto, o.tonto * q) } if (o.fogo) { e.fogo = 3; e.fogoD = Math.max(1, d * o.fogo * .04); e.fogoT = .5; e.fogoO = o.dono } }
    Z.ev.push(['dano', e.id, d, crit ? 1 : 0, o.dono, o.mudo ? 1 : 0])
    if (e.vida > 0) return
    Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['morreu', e.id, e.n.temp ? Math.round(e.xp / 3) : e.xp, e.tipo])
    if (e.n.temp) return
    const g = b.ouro, nv = e.n.nivel, el = e.n.elite; this.largar(Z, e.x, e.z, { ouro: Math.round((g[0] + Math.random() * (g[1] - g[0])) * (1 + nv * .2)) })
    const q = b.chefe ? 3 : Math.random() < b.item * (el ? 4 : 1) ? 1 : 0, cl = [...this.jog.values()].map(p => p.h.classe), esp = () => [e.x + Math.random() * 3 - 1.5, e.z + Math.random() * 3 - 1.5]
    for (let i = 0; i < q; i++) this.largar(Z, e.x + Math.random() * 2 - 1, e.z + 1 + Math.random(), { item: rolarItem(nv, b.chefe ? 2.5 : el ? 1 : 0, cl[Math.floor(Math.random() * cl.length)]) })
    if (MAT_DE[e.tipo] && Math.random() < (el ? 1 : .42)) this.largar(Z, ...esp(), { mat: MAT_DE[e.tipo], n: el ? 3 : 1 }); if (!b.chefe && Math.random() < .16) this.largar(Z, ...esp(), { mat: matBase(), n: 1 }); if (el || (!b.chefe && Math.random() < .03)) this.largar(Z, ...esp(), { mat: 'cristal', n: 1 })
    if (b.chefe) { this.largar(Z, ...esp(), { mat: b.trofeu, n: 1 }); this.largar(Z, ...esp(), { mat: 'cristal', n: 2 }); this.largar(Z, ...esp(), { mat: 'estrela', n: 1 }); this.largar(Z, ...esp(), { mat: matBase(), n: 4 }); for (const o of [...Z.mon]) if (o.n.temp) this.ferir(Z, o, 1e6, { mudo: 1 }) }
    if (Math.random() < .13) this.largar(Z, e.x + .9, e.z, { pocao: 1 })
    Z.volta.push([this.t + (Z.m.zona ? (b.chefe ? 240 : 75) : 14), e.n])
  }
  // Golpes de chefe: o anfitriao anuncia a area; cada aparelho confere se o proprio heroi estava dentro.
  aviso(Z, e, f, x, z, a, b, r, t, k = 1) { Z.ev.push(['aviso', f, +x.toFixed(1), +z.toFixed(1), +a.toFixed(1), +b.toFixed(2), +r.toFixed(2), t, Math.round(e.dano * k), MONSTROS[e.tipo].corGolpe, e.id]) }
  poca(Z, e, x, z, r, t, k) { Z.ev.push(['poca', +x.toFixed(1), +z.toFixed(1), r, t, Math.round(e.dano * k), MONSTROS[e.tipo].corGolpe]) }
  golpeChefe(Z, e, a, md, vivos) {
    const b = MONSTROS[e.tipo], raiva = e.vida < e.max * .45, v = raiva ? .8 : 1, al = vivos[Math.floor(Math.random() * vivos.length)], vivo = f => () => { if (e.vida > 0) f() }
    let g = b.golpes[e.passoG++ % b.golpes.length]; if (g === 'invoca' && Z.mon.filter(o => o.n.temp).length > 3) g = b.golpes[0]
    const para = t => { e.canta = this.t + t; e.golpe = t + (raiva ? 1.7 : 2.8) }, R = e.r
    Z.ev.push(['canta', e.id, g])
    if (g === 'salto') { const x = al.x, z = al.z, t = 1.05 * v, x0 = e.x, z0 = e.z; this.aviso(Z, e, 'c', x, z, 3.4, 0, 0, t, 1.5); Z.ev.push(['pula', e.id, t]); e.voo = { x0, z0, x, z, t0: this.t, t }; para(t + .5); if (raiva) this.depois(Z, t, vivo(() => this.aviso(Z, e, 'a', x, z, 6.4, 3.4, 0, .7, 1.1))) }
    else if (g === 'pocas') { para(.9); for (let i = 0; i < (raiva ? 6 : 4); i++) { const w = Math.random() * 6.28, d = i ? 2 + Math.random() * 4 : 0, x = al.x + Math.sin(w) * d, z = al.z + Math.cos(w) * d; this.aviso(Z, e, 'c', x, z, 1.7, 0, 0, .9 * v, .8); this.depois(Z, .9 * v, () => this.poca(Z, e, x, z, 1.7, 5, .3)) } }
    else if (g === 'invoca') { para(1); for (let i = 0; i < 2 + Math.min(2, vivos.length); i++) { const w = i * 2.1 + Math.random(), [x, z] = mover(Z.m, e.x, e.z, Math.sin(w) * 2.6, Math.cos(w) * 2.6, .5); this.depois(Z, .7, vivo(() => { this.nascer(Z, { x, z, tipo: b.capanga, nivel: Math.max(1, e.n.nivel - 1), temp: 1 }); Z.ev.push(['surge', +x.toFixed(1), +z.toFixed(1), b.corGolpe]) })) } }
    else if (g === 'esporos') { para(1.6); for (let i = 0; i < (raiva ? 10 : 7); i++) this.depois(Z, i * .16, vivo(() => { const q = vivos[i % vivos.length], w = Math.random() * 6.28, d = i % 3 ? 1.5 + Math.random() * 4 : 0; this.aviso(Z, e, 'c', q.x + Math.sin(w) * d, q.z + Math.cos(w) * d, 1.9, 0, 0, .95 * v, .95) })) }
    else if (g === 'investida') { const t = .85 * v, r = Math.atan2(al.x - e.x, al.z - e.z); e.r = r; para(t + .7); this.aviso(Z, e, 'l', e.x, e.z, 11, 1.7, r, t, 1.4); this.depois(Z, t, vivo(() => { e.dash = { r, ate: this.t + .42 } })) }
    else if (g === 'anel') { para(1.7); this.aviso(Z, e, 'c', e.x, e.z, 4, 0, 0, .9 * v, 1.2); const x = e.x, z = e.z; this.depois(Z, .8 * v, vivo(() => this.aviso(Z, e, 'a', x, z, 8, 4, 0, .9 * v, 1.2))) }
    else if (g === 'fissuras') { para(1.5); const r = Math.atan2(al.x - e.x, al.z - e.z), n = raiva ? 5 : 3; for (let i = 0; i < n; i++) { const q = r + (i - (n - 1) / 2) * .5; this.aviso(Z, e, 'l', e.x, e.z, 13, .85, q, 1.05 * v, 1.3) } }
    else if (g === 'tremor') { para(1.2); this.aviso(Z, e, 'k', e.x, e.z, 7.5, .85, Math.atan2(al.x - e.x, al.z - e.z), .95 * v, 1.6) }
    else if (g === 'magma') { para(1.2); for (const q of vivos) for (let i = 0; i < 3; i++) { const w = i * 2.1 + Math.random(), d = i ? 3 : 0, x = q.x + Math.sin(w) * d, z = q.z + Math.cos(w) * d; this.aviso(Z, e, 'c', x, z, 2.1, 0, 0, 1 * v, 1); this.depois(Z, 1 * v, () => this.poca(Z, e, x, z, 2.1, 6, .32)) } }
    else if (g === 'foice') { para(1.4); const r = Math.atan2(al.x - e.x, al.z - e.z); this.aviso(Z, e, 'k', e.x, e.z, 6, 1.35, r, .7 * v, 1.3); this.depois(Z, .75 * v, vivo(() => this.aviso(Z, e, 'k', e.x, e.z, 6, 1.35, r + Math.PI, .6 * v, 1.3))) }
    else if (g === 'sumir') { para(1.5); this.depois(Z, .35, vivo(() => { const w = al.r + Math.PI, [x, z] = mover(Z.m, al.x, al.z, Math.sin(w) * 2.4, Math.cos(w) * 2.4, .8); Z.ev.push(['surge', +e.x.toFixed(1), +e.z.toFixed(1), b.corGolpe]); if (Z.m.dentro(x, z)) { e.x = x; e.z = z } Z.ev.push(['surge', +e.x.toFixed(1), +e.z.toFixed(1), b.corGolpe]); this.aviso(Z, e, 'c', e.x, e.z, 3.6, 0, 0, .8 * v, 1.4) })) }
    else if (g === 'estrela') { para(1.6); const n = raiva ? 8 : 6, r = Math.random(); for (let i = 0; i < n; i++) this.aviso(Z, e, 'l', e.x, e.z, 12, .7, r + i * 6.283 / n, 1 * v, 1.1); if (raiva) this.depois(Z, 1, vivo(() => { for (let i = 0; i < n; i++) this.aviso(Z, e, 'l', e.x, e.z, 12, .7, r + (i + .5) * 6.283 / n, .8, 1.1) })) }
    else if (g === 'orbes') { para(1.8); for (let k = 0; k < 4; k++) this.depois(Z, k * .4, vivo(() => { const q = vivos[k % vivos.length]; this.aviso(Z, e, 'l', q.x - Math.sin(k * 1.3 + e.r) * 6, q.z - Math.cos(k * 1.3 + e.r) * 6, 12, .9, k * 1.3 + e.r, .85 * v, 1.1) })) }
  }
  passo(dt) {
    this.t += dt
    const ps = [...this.jog.values()]
    for (const [zn, Z] of this.zonas) {
      const aqui = ps.filter(p => p.zona === zn); if (!aqui.length) { if (zn && !ps.some(p => p.zona)) this.zonas.delete(zn); continue }
      const vivos = aqui.filter(p => !p.morto)
      if (Z.fila.length) { const ja = Z.fila.filter(f => f[0] <= this.t); if (ja.length) { Z.fila = Z.fila.filter(f => f[0] > this.t); ja.forEach(f => f[1]()) } }
      Z.volta = Z.volta.filter(([t, n]) => { if (t > this.t || aqui.some(p => Math.hypot(p.x - n.x, p.z - n.z) < 9)) return true; this.nascer(Z, n); return false })
      Z.loot = Z.loot.filter(l => (l.vida -= dt) > 0)
      for (const e of [...Z.mon]) {
        if (e.fogo > 0) { e.fogo -= dt; if ((e.fogoT -= dt) <= 0) { e.fogoT = .5; this.ferir(Z, e, e.fogoD, { mudo: 1, dono: e.fogoO }); if (e.vida <= 0) continue } }
        e.gelo = Math.max(0, e.gelo - dt); e.tonto = Math.max(0, e.tonto - dt)
        const b = MONSTROS[e.tipo]
        if (e.voo) { const v = e.voo, k = Math.min(1, (this.t - v.t0) / v.t), [x, z] = mover(Z.m, e.x, e.z, v.x0 + (v.x - v.x0) * k - e.x, v.z0 + (v.z - v.z0) * k - e.z, .8); e.x = x; e.z = z; if (k >= 1) e.voo = null; e.anda = 0; continue }
        if (e.dash) { if (this.t > e.dash.ate) e.dash = null; else { [e.x, e.z] = mover(Z.m, e.x, e.z, Math.sin(e.dash.r) * 24 * dt, Math.cos(e.dash.r) * 24 * dt, .8); e.anda = 1; continue } }
        if ((e.gelo > 0 || e.tonto > 0) && !b.chefe) { e.anda = 0; const q = Math.exp(-9 * dt); [e.x, e.z] = mover(Z.m, e.x, e.z, e.kx * dt, e.kz * dt, .4); e.kx *= q; e.kz *= q; e.esp = Math.max(e.esp, .4); continue }
        const lento = e.gelo > 0 ? .5 : 1; e.esp -= dt; e.bravo = Math.max(0, (e.bravo || 0) - dt)
        let a = null, md = e.bravo ? 22 : zn ? b.visao : 6.5
        for (const p of vivos) { const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < md) { md = d; a = p } }
        let vx = 0, vz = 0; e.anda = 0
        if (b.chefe && a) { e.golpe -= dt * lento; if (e.golpe <= 0) this.golpeChefe(Z, e, a, md, vivos.filter(p => Math.hypot(p.x - e.x, p.z - e.z) < 24)) }
        if (a && e.canta > this.t) { if (!e.voo && !e.dash) { /* parado enquanto prepara o golpe */ } }
        else if (a) {
          const dx = a.x - e.x, dz = a.z - e.z; e.r = Math.atan2(dx, dz)
          if (md > b.alcance * (e.n.elite ? 1.2 : 1)) { vx = dx / md * b.vel * lento; vz = dz / md * b.vel * lento; e.anda = 1; if (e.bateu > this.t) vx = vz = 0 }
          else if (e.esp <= 0) { e.esp = 1.35; e.bateu = this.t + .5; Z.ev.push(['bate', e.id, a.id, Math.round(e.dano * (.85 + Math.random() * .3)), +(b.alcance * (e.n.elite ? 1.2 : 1) + .75).toFixed(2)]) }
        } else {
          e.tv -= dt; if (e.tv < 0) { e.tv = 2 + Math.random() * 4; const w = Math.random() * 6.28; e.px = e.ox + Math.sin(w) * 2.5; e.pz = e.oz + Math.cos(w) * 2.5 }
          if (e.px != null) { const dx = e.px - e.x, dz = e.pz - e.z, d = Math.hypot(dx, dz); if (d > .3) { vx = dx / d * b.vel * .4; vz = dz / d * b.vel * .4; e.r = Math.atan2(dx, dz); e.anda = 1 } }
        }
        for (const o of Z.mon) if (o !== e) { const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz), R = (b.tam + MONSTROS[o.tipo].tam) * .55; if (d < R && d > .01) { vx += dx / d * 1.6; vz += dz / d * 1.6 } }
        vx += e.kx; vz += e.kz; const q = Math.exp(-9 * dt); e.kx *= q; e.kz *= q
        ;[e.x, e.z] = mover(Z.m, e.x, e.z, vx * dt, vz * dt, .4 * Math.min(1.6, b.tam))
      }
    }
    this.acum += dt; if (this.acum < .075) return; this.acum = 0
    const F = v => +v.toFixed(2)
    const jj = ps.map(p => [p.id, p.h, F(p.x), F(p.z), F(p.r), F(p.v), p.vida, p.max, p.zona, p.morto ? 1 : 0, p.fl | 0])
    for (const p of ps) {
      const Z = this.zona(p.zona)
      p.enviar({ t: 's', zona: p.zona, j: jj, m: Z.mon.map(e => [e.id, e.tipo, F(e.x), F(e.z), F(e.r), e.vida, e.max, e.anda, e.n.nivel, e.n.elite ? 1 : 0, (e.gelo > 0 ? 1 : 0) | (e.tonto > 0 ? 2 : 0) | (e.fogo > 0 ? 4 : 0)]), l: Z.loot.map(l => ({ id: l.id, x: F(l.x), z: F(l.z), ouro: l.ouro, pocao: l.pocao, item: l.item, mat: l.mat, n: l.n })), b: Z.baus, e: Z.ev })
    }
    for (const Z of this.zonas.values()) Z.ev = []
  }
}
