// Anfitriao da partida: monstros, bau, loot e acertos. Roda igual sozinho ou em dupla.
import { itemDoChefe, forcaEsp, lutaEsp, habDe, RAIO_CEU, danoCeu, sorteiaLinha, gradeDoNivel, nivelMinimo, DIFS, forcaMonstro, areaDe, REGIOES, MONSTROS, CLASSES, FORMAS, HAB, TEMAS, rolarItem, pecaDeSet, matBase, visual, sortearReceita, eTorre } from './dados.js'
import { mover, cacheMapas } from './mapa.js'

import { Acontece } from './acontece.js'
export class Sala {
  constructor(semente, dif = 1) { this.dif = DIFS[dif] || DIFS[1]; this.semente = semente; this.mapa = cacheMapas(); this.jog = new Map(); this.zonas = new Map(); this.prox = 1; this.t = 0; this.acum = 0; this.dupla = 0 }
  entrar(id, heroi, enviar) {
    this.jog.set(id, { id, h: this.resumo(heroi), x: 0, z: 0, r: 0, v: 0, vida: 100, max: 100, zona: 0, enviar })
    enviar({ t: 'oi', id, semente: this.semente })
  }
  resumo(h) { return { id: h.id, nome: String(h.nome).slice(0, 14), genero: h.genero ? 1 : 0, classe: Math.min(3, Math.max(0, h.classe | 0)), cls: (h.cls || [h.classe]).slice(0, 3), nivel: h.nivel | 0, pv: h.prova && h.prova.seg === 0 ? 2 : 0, vis: h.vis || visual(h) } }
  cl(p) { const c = p.h.cls || [p.h.classe]; return c[Math.floor(Math.random() * c.length)] }
  sair(id) { this.fimTroca(id); this.jog.delete(id) }
  // Troca entre dois jogadores. Quem decide que fechou e o anfitriao, e so quando os dois confirmam exatamente as mesmas ofertas.
  fimTroca(id) { const T = this.jog.get(id)?.troca; if (!T) return; for (const k of T.q) { const p = this.jog.get(k); if (p?.troca === T) { p.troca = null; if (k !== id) p.enviar({ t: 'troca', a: 'fim' }) } } }
  troca(id, p, m) {
    if (m.a === 'pede') { const q = this.jog.get(m.para); if (!q || q === p) return; if (q.troca || p.troca) return p.enviar({ t: 'troca', a: 'ocupado' }); p.pediu = m.para; q.enviar({ t: 'troca', a: 'pede', de: id, nome: p.h.nome }); return }
    if (m.a === 'recusa') { const q = this.jog.get(m.para); if (q?.pediu === id) { q.pediu = null; q.enviar({ t: 'troca', a: 'recusou', nome: p.h.nome }) } return }
    if (m.a === 'aceita') { const q = this.jog.get(m.para); if (!q || q.pediu !== id || q.troca || p.troca) return p.enviar({ t: 'troca', a: 'ocupado' }); q.pediu = null; const T = { q: [id, m.para], of: {}, v: { [id]: 0, [m.para]: 0 }, ok: {} }; p.troca = q.troca = T; p.enviar({ t: 'troca', a: 'abre', nome: q.h.nome, genero: q.h.genero }); q.enviar({ t: 'troca', a: 'abre', nome: p.h.nome, genero: p.h.genero }); return }
    const T = p.troca; if (!T) return; if (m.a === 'fim') return this.fimTroca(id); const o = T.q.find(k => k !== id), q = this.jog.get(o); if (!q) return this.fimTroca(id)
    if (m.a === 'oferta') { T.of[id] = m.o; T.v[id] = m.v; T.ok = {}; q.enviar({ t: 'troca', a: 'oferta', o: m.o, v: m.v }) }
    else if (m.a === 'ok') { if (m.v !== T.v[id] || m.dele !== T.v[o]) return; T.ok[id] = 1; q.enviar({ t: 'troca', a: 'ok' }); if (T.ok[o]) { p.troca = q.troca = null; const nada = { itens: [], ouro: 0, mat: {} }; p.enviar({ t: 'troca', a: 'fecha', o: T.of[o] || nada }); q.enviar({ t: 'troca', a: 'fecha', o: T.of[id] || nada }) } }
  }
  zona(z) {
    if (!this.zonas.has(z)) {
      const m = this.mapa(this.semente, z)
      const Z = { m, mon: [], loot: [], baus: m.baus.map(() => 0), ev: [], volta: [], fila: [], porta: 0, limpo: 0 }
      if (m.porta && !m.blocos.includes(m.porta.b)) m.blocos.push(m.porta.b)
      const nh = Math.max(1, ...[...this.jog.values()].map(p => p.h.nivel)); const mi = m.zona && !eTorre(m.zona) && !this.dif.livre ? nivelMinimo(nh) : 0; m.ninhos.forEach(n => this.nascer(Z, n.porNivel ? { ...n, nivel: Math.max(n.nivel, Math.round(2 + nh * .3)) } : n.nivel < mi ? { ...n, nivel: mi, nb: Math.round((n.nivel + mi) / 2) } : n)); this.zonas.set(z, Z)
    }
    return this.zonas.get(z)
  }
  nascer(Z, n) {
    const b = MONSTROS[n.tipo], F = forcaMonstro(b, n.nivel, n.tita ? 'tita' : n.elite ? 'elite' : 0), el = n.tita ? 9 : n.elite ? 2.6 : 1
    const vida = Math.round(b.vida * F.vida * this.dif.vida * (n.vk || 1) * (1 + (this.jog.size - 1) * .6))
    Z.mon.push({ id: this.prox++, n, tipo: n.tipo, x: n.x, z: n.z, r: Math.random() * 6, vida, max: vida, gelo: 0, tonto: 0, fogo: 0, golpe: 3, passoG: 0, dano: (n.dk || 1) * b.dano * F.dano * this.dif.dano, xp: Math.round(b.xp * (1 + (n.nivel - 1) * .5) * el * this.dif.premio), esc: b.imune || n.tipo === 'braseiro' ? 1 : 0, luz: n.luz, exp: 0, fase: 0, venen: 0, esp: 0, kx: 0, kz: 0, ox: n.x, oz: n.z, tv: Math.random() * 4 })
  }
  receber(id, m) {
    const p = this.jog.get(id); if (!p) return
    if (m.t === 'ficha') { p.h.nivel = Math.max(1, m.nv | 0); p.h.pv = m.pv | 0; return } // nivel e missao de agora: a sala usa para a forca dos monstros
    if (m.t === 'p') { // estado do jogador
      if (m.zona !== p.zona) this.zona(m.zona)
      Object.assign(p, { x: +m.x || 0, z: +m.z || 0, r: +m.r || 0, v: +m.v || 0, vida: m.vida, max: m.max, zona: m.zona | 0, morto: m.morto, fl: m.fl | 0 }); if (m.vis) { p.h.vis = m.vis; p.ceuD = Math.min(+m.ceu || 0, 99999) } if (m.nivel) p.h.nivel = m.nivel
    } else if (m.t === 'troca') this.troca(id, p, m)
    else if (m.t === 'atq') { if (!m.ss && +m.dano) for (const q of this.zona(p.zona).ali || []) if (q.dono === id && q.f) { q.D = Math.min(+m.dano, 99999) * (m.hab >= 54 ? 1 : 1.1) * q.f; q.crit = Math.min(80, +m.crit || 8) / 100; q.cd = Math.min(4, +m.cd || 1.8) } this.ataque(p, m) } // o espirito acompanha a sua forca de agora
    else if (m.t === 'espn') this.evolui(p, m)
    else if (m.t === 'dispensa') this.dispensar(p)
    else if (m.t === 'pegar') {
      const Z = this.zona(p.zona), i = Z.loot.findIndex(l => l.id === m.id && (!l.para || l.para === id)); if (i < 0) return
      const l = Z.loot.splice(i, 1)[0]; Z.ev.push(['pego', id, l])
    } else if (m.t === 'bau') {
      const Z = this.zona(p.zona), b = Z.m.baus[m.i]; if (!b || Z.baus[m.i] || (b.dupla && !Z.porta) || (b.limpa && !Z.limpo) || (b.chefe && Z.mon.some(e => MONSTROS[e.tipo].chefe))) return
      if (Math.hypot(b.x - p.x, b.z - p.z) > 4.5) return; if (b.chefe) return this.bauChefe(Z, b, m.i)
      Z.baus[m.i] = 1; Z.ev.push(['bau', m.i]); const tm = Z.m.tema || TEMAS.find(t => t.est === b.est)
      const q = (b.bom ? 2 : Math.random() < .65 ? 1 : 0) + (this.jog.size > 1 && Math.random() < .5 ? 1 : 0)
      for (let k = 0; k < q; k++) this.largar(Z, b.x + 1.2 + Math.random() * 1.6, b.z + 1.2 + Math.random() * 1.6, { de: [b.x, b.z], item: rolarItem(b.nv || (Z.m.nivel ?? p.zona) + 1, b.bom ? 1.6 : .7, this.cl(p), tm.est) })
      this.largar(Z, b.x + 2, b.z + .4, { ouro: 10 + (Z.m.nivel ?? p.zona) * 8 + (b.tesouro ? 150 : 0) }); if (p.zona && Math.random() < .14) this.largar(Z, b.x + 2.7, b.z + 1, { mat: 'mapa', n: 1 }); this.largar(Z, b.x + .8 + Math.random() * 2, b.z + .8 + Math.random() * 2, { mat: matBase(), n: 2 + Math.floor(Math.random() * 3) }); if (b.bom || Math.random() < .3) this.largar(Z, b.x + 1.4, b.z + 2.4, { mat: 'cristal', n: 1 }); if (b.bom || Math.random() < .55) this.largar(Z, b.x + 2.2, b.z + 1.8, { mat: Math.random() < .45 ? 'e_arma' : 'e_armadura', n: b.bom ? 2 : 1 }); if (Math.random() < (b.bom ? .2 : .03)) this.largar(Z, b.x + 3, b.z + 2, { mat: Math.random() < .4 ? 'd_arma' : 'd_armadura', n: 1 }); if (Math.random() < .35) this.largar(Z, b.x + .8, b.z + 2.6, { mat: 'p_' + tm.el, n: 1 }); if (Math.random() < (b.ilha ? 1 : b.bom ? .1 : .02)) this.largar(Z, b.x + 1.8, b.z + 2.8, { rec: sortearReceita(this.cl(p)) }); if (Math.random() < .3) this.largar(Z, b.x + .4, b.z + 2, { pocao: 1 })
    } else if (m.t === 'ergue') { const q = this.jog.get(m.para); if (q && q !== p && q.fl & 64 && q.zona === p.zona && !p.morto && Math.hypot(q.x - p.x, q.z - p.z) < 5) this.zona(p.zona).ev.push(['erguido', q.id, id]) }
    else if (m.t === 'dupla') this.golpeDupla(p, m)
    else if (m.t === 'casa') { p.casa = m.d; for (const q of this.jog.values()) if (q.casa) for (const o of this.jog.values()) o.enviar({ t: 'casa', id: q.id, nome: q.h.nome, genero: q.h.genero, d: q.casa }) }
    else if (m.t === 'rega') { const q = this.jog.get(m.para); if (q && q !== p) q.enviar({ t: 'rega', k: m.k, nome: p.h.nome }) }
    else if (m.t === 'luz') this.lanterna(p, m.reg)
    else if (m.t === 'soltar' && m.item) this.largar(this.zona(p.zona), p.x + 1.4, p.z + 1.4, { item: m.item })
  }
  // Golpe em dupla: a barra enche quando os dois lutam juntos; os dois apertam em ate 5 segundos.
  par(p) { return [...this.jog.values()].find(q => q !== p && q.zona === p.zona && !q.morto && Math.hypot(q.x - p.x, q.z - p.z) < 15) }
  golpeDupla(p, m) {
    if (p.morto || this.dupla < 100) return; const q = this.par(p), Z = this.zona(p.zona); if (!q) return Z.ev.push(['duplaN', p.id])
    p.dp = this.t; p.dd = Math.min(+m.dano || 1, 99999); if (!(this.t - (q.dp ?? -99) < 5)) return Z.ev.push(['duplaP', p.id, p.h.nome])
    this.dupla = 0; const x = (p.x + q.x) / 2, z = (p.z + q.z) / 2, D = p.dd + q.dd, a = this.alvo(Z, x, z, 0, 14, 9), c = a ? [a.x, a.z] : [x, z]; p.dp = q.dp = -99
    Z.ev.push(['duplaG', q.id, p.id, +c[0].toFixed(1), +c[1].toFixed(1)]); for (const [t, k, r] of [[.75, 1.6, 6], [1.0, 1.6, 7.5], [1.3, 3.4, 9]]) this.depois(Z, t, () => this.area(Z, c[0], c[1], r, D * k, { x: c[0], z: c[1], emp: 1.6, dono: p.id, crit: .5, cd: 2, el: 'luz', tonto: 1.5, dupla: 1 }))
    this.depois(Z, 1.3, () => { for (const j of [p, q]) Z.ev.push(['efeito', j.id, 'cura', .35, 'luz']) })
  }
  // Lanterna da aurora: chama sombras em duas levas; acende quando a ultima cai
  lanterna(p, reg) {
    const Z = this.zona(0), s = Z.m.segredos.find(s => s.id === 'lanterna' && s.reg === reg); if (!s || p.zona || Z.luz?.[reg]?.viva) return; const L = (Z.luz ||= {})[reg] = { viva: 1, leva: 0, x: s.x, z: s.z, reg, mon: [] }, nv = REGIOES[reg].nivel
    L.vem = () => { L.leva++; const q = (L.leva > 1 ? 4 : 3) + this.jog.size; for (let i = 0; i < q; i++) { const w = i / q * 6.28 + L.leva, [x, z] = mover(Z.m, s.x, s.z, Math.sin(w) * 5, Math.cos(w) * 5, .5); this.nascer(Z, { x, z, tipo: L.leva > 1 && i === 0 ? 'sombrona' : 'sombra', nivel: nv, temp: 1, luz: reg }); const e = Z.mon.at(-1); e.bravo = 60; L.mon.push(e); Z.ev.push(['surge', +x.toFixed(1), +z.toFixed(1), '#a45cff']) } }
    Z.ev.push(['luzI', reg]); this.depois(Z, .8, L.vem)
  }
  luzes(Z) { for (const L of Object.values(Z.luz || {})) if (L.viva && L.leva) {
    if (![...this.jog.values()].some(p => !p.zona && !p.morto && Math.hypot(p.x - L.x, p.z - L.z) < 26)) { L.viva = 0; for (const e of L.mon) if (e.vida > 0) { e.vida = 0; Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['some', e.id]) } Z.ev.push(['luzF', L.reg]) }
    else if (!L.mon.some(e => e.vida > 0)) { if (L.leva < 2) { L.leva = 1; if (!L.esp) { L.esp = 1; this.depois(Z, 1, L.vem) } } else { L.viva = 0; Z.ev.push(['luz', L.reg, +L.x.toFixed(1), +L.z.toFixed(1)]) } } } }
  // Bau do chefe: cada heroi da sala ganha a sua peca (lendaria ou melhor) e os seus encantos; ninguem pega o do outro
  bauChefe(Z, b, i) {
    Z.baus[i] = 1; Z.ev.push(['bau', i]); const nv = Math.max(Z.nvChefe || 0, b.nv || 0, (Z.m.nivel ?? Z.m.zona) + 1), L = [], el = (Z.m.tema || TEMAS[0]).el
    for (const p of this.jog.values()) if (p.zona === Z.m.zona) { const d = o => L.push({ ...o, para: p.id }); d({ item: itemDoChefe(this.cl(p), nv) }); d({ mat: 'e_arma', n: 2 }); d({ mat: 'e_armadura', n: 3 }); if (Math.random() < .35) d({ mat: Math.random() < .4 ? 'd_arma' : 'd_armadura', n: 1 }); if (Math.random() < .3) d({ rec: sortearReceita(this.cl(p)) }) }
    L.push({ ouro: 60 + nv * 25 }, { mat: 'estrela', n: 1 }, { mat: 'cristal', n: 2 }, { mat: 'p_' + el, n: 2 }); const ab = Math.sin(b.rot || 0), cd = Math.cos(b.rot || 0)
    L.forEach((o, k) => { const w = (k / Math.max(1, L.length - 1) - .5) * 2.5, R = 2.7 + (k % 2) * .9, sx = Math.sin(w) * R, cz = Math.cos(w) * R; this.largar(Z, b.x + sx * cd + cz * ab, b.z + cz * cd - sx * ab, { ...o, de: [b.x, b.z] }) })
  }
  largar(Z, x, z, o) { const [a, b] = mover(Z.m, x, z, 0, 0, .2); Z.loot.push({ id: this.prox++, x: Z.m.dentro(a, b) ? a : x - 1.5, z: Z.m.dentro(a, b) ? b : z - 1.5, vida: 90, ...o }) }
  alvo(Z, x, z, r, alc, leque) {
    let m = null, s = 1e9
    for (const e of Z.mon) {
      if (e.tipo === 'pilar') continue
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
    if (m.ss) this.zona(p.zona).ev.push(['carga', p.id, m.ss === 2 ? 2 : 1])
    if (m.hab != null && m.hab >= 0) return this.habilidade(p, m)
    const Z = this.zona(p.zona), F = FORMAS[m.f] || FORMAS.espada, kc = F.c, c = CLASSES[kc], x = m.x, z = m.z, r = m.r, fx = Math.sin(r), fz = Math.cos(r), ar = 1 + (m.ar || 0) / 100
    const D = Math.min(+m.dano || 1, 99999), al = [], o = this.op(p, m, x, z, F.vel < .9 ? 1.5 : 1); o.bas = kc; o.arma = m.el ? { t: m.el.t, n: m.el.n, b: m.eb || 0 } : null; if (m.cg && Math.random() < m.cg * .07) o.gelo = 1.2
    const alc = c.alcance * F.alc
    if (kc === 0) { al.push([x + fx * 1.3, z + fz * 1.3]); this.area(Z, x + fx * alc, z + fz * alc, c.raio * F.raio * ar, D, o) }
    else if (kc === 1) {
      const e = this.alvo(Z, x, z, r, alc, .8), a = e ? [e.x, e.z] : [x + fx * alc, z + fz * alc], pf = Math.min(5, m.pf | 0); o.emp = .6
      if (e) this.depois(Z, Math.hypot(a[0] - x, a[1] - z) / 34, () => this.ferir(Z, e, D, o))
      if (pf && e) { const rr = Math.atan2(a[0] - x, a[1] - z); this.linha(Z, x, z, rr, alc + 3, 1, D * (.4 + pf * .1), o, .3, e); al.push([x + Math.sin(rr) * (alc + 3), z + Math.cos(rr) * (alc + 3)]) } else al.push(a)
    } else { const e = this.alvo(Z, x, z, r, alc, .9), a = e ? [e.x, e.z] : [x + fx * 6, z + fz * 6]; al.push(a); this.depois(Z, Math.hypot(a[0] - x, a[1] - z) / 26, () => this.area(Z, a[0], a[1], c.raio * F.raio * ar, D, o)) }
    Z.ev.push(['atq', p.id, m.n | 0, r, al.map(a => [+a[0].toFixed(1), +a[1].toFixed(1)]), m.el?.t || 0])
  }
  // Campos no chao: 'puxa' arrasta os monstros para o centro; 'muro' ninguem atravessa andando (chefe so passa saltando).
  campo(Z, c) { (Z.campos ||= []).push(c) }
  vento(Z, e, b) { // puxao que age neste monstro agora: [vx, vz, quanto sobra do passo dele]
    if (!Z.campos?.length || b.chefe || b.fixo || b.obj || e.tipo === 'guardiao') return null; let v = null
    for (const c of Z.campos) { if (c.k !== 'puxa' || this.t < c.de || this.t > c.ate) continue; const dx = c.x - e.x, dz = c.z - e.z, L = Math.hypot(dx, dz); if (L > c.R || L < .05) continue; const f = e.n.tita ? .25 : e.n.gig ? .5 : e.n.elite ? .75 : 1, s = Math.min(8, L * 5) * f / L; v = [dx * s, dz * s, 1 - .9 * f] }
    return v
  }
  barra(Z, e, b, x0, z0) {
    if (!Z.campos?.length || b.fixo || b.obj) return; const g = .55 + .4 * Math.min(1.6, b.tam)
    for (const c of Z.campos) { if (c.k !== 'muro' || this.t < c.de || this.t > c.ate) continue
      const lado = (x, z) => [(x - c.x) * c.fx + (z - c.z) * c.fz, (x - c.x) * c.fz - (z - c.z) * c.fx], [d0, u0] = lado(x0, z0), [d1, u1] = lado(e.x, e.z), k = d0 * d1 < 0 ? d0 / (d0 - d1) : 1, u = u0 + (u1 - u0) * k
      if (Math.abs(u) > c.c / 2 + .3 || (d0 * d1 > 0 && Math.abs(d1) >= g)) continue
      const s = d0 < 0 ? -g : g, m = s - d1; [e.x, e.z] = mover(Z.m, e.x, e.z, c.fx * m, c.fz * m, .3); const [d2] = lado(e.x, e.z); if (d2 * s < 0) { e.x = x0; e.z = z0 } }
  }
  murado(Z, a, b) { // ha muro de fogo entre os dois?
    return !!Z.campos?.some(c => { if (c.k !== 'muro' || this.t < c.de || this.t > c.ate) return false; const d = q => (q.x - c.x) * c.fx + (q.z - c.z) * c.fz, u = q => (q.x - c.x) * c.fz - (q.z - c.z) * c.fx, p = d(a), q = d(b); return p * q < 0 && Math.abs(u(a) + (u(b) - u(a)) * p / (p - q)) < c.c / 2 })
  }
  op(p, m, x, z, emp) { return { x, z, emp, dono: p.id, crit: Math.min(80, +m.crit || 8) / 100, cd: Math.min(4, +m.cd || 1.8), fogo: Math.min(8, m.q | 0) * .75, ss: m.ss === 2 ? 2 : m.ss ? 1 : 0, sv: m.ss ? new Set() : null } }
  habilidade(p, m) {
    const i = m.hab | 0, s = HAB[Math.floor(i / 27)]?.[i % 27]; if (!s?.a) return
    const Z = this.zona(p.zona), n = Math.max(1, Math.min(5, m.n | 0)), x = m.x, z = m.z, r = m.r, fx = Math.sin(r), fz = Math.cos(r), ar = 1 + ((m.ar || 0) + areaDe(n)) / 100, st = s.st || {}, al = []
    const D = Math.min(+m.dano || 1, 99999) * (s.m ? s.m[0] + s.m[1] * n : 1), o = { ...this.op(p, m, x, z, s.emp || 1), el: s.el, alv: new Map() }; if (st.fogo) o.fogo = Math.max(o.fogo, st.fogo); if (st.gelo) o.gelo = st.gelo; if (st.tonto) o.tonto = st.tonto; if (st.veneno) o.veneno = 1; if (st.preso) o.tonto = st.preso; if (st.fraco) o.fraco = st.fraco; if (st.lento) o.lento = st.lento + (st.preso || 0); if (st.marca) { o.marca = st.marca; o.marcaV = .15 + n * .03 }
    const mira = (alc, sol) => { const e = this.alvo(Z, x, z, r, alc, 1); return e ? [e.x, e.z] : [x + fx * sol, z + fz * sol] }, turma = (d, t, v) => { for (const q of this.jog.values()) if (q.zona === p.zona && !q.morto && Math.hypot(q.x - p.x, q.z - p.z) < d) Z.ev.push(['efeito', q.id, t, v, s.el]) }
    const R = (s.r || 0) * ar, em = (a, k = 1) => ({ ...o, x: a[0], z: a[1], emp: o.emp * k })
    if (s.k === 'giro') this.depois(Z, s.atraso || .05, () => this.area(Z, x, z, R, D, o))
    else if (s.k === 'frente') { al.push([x + fx * s.dist, z + fz * s.dist]); this.depois(Z, .22, () => this.area(Z, al[0][0], al[0][1], R, D, o)) }
    else if (s.k === 'salto') { al.push(m.al || mira(8, 4)); this.depois(Z, .42, () => this.area(Z, al[0][0], al[0][1], R, D, em(al[0], 1.3))) }
    else if (s.k === 'cone') { let ac = 0; for (const e of [...Z.mon]) { const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz), a = Math.abs(((Math.atan2(dx, dz) - r + 9.4248) % 6.2832) - 3.1416); if (d < R + MONSTROS[e.tipo].tam * .5 && (a < s.ang || d < 1.3)) { ac = 1; this.depois(Z, d / R * .22, () => this.ferir(Z, e, D, o)) } } if (ac && s.cura) Z.ev.push(['efeito', p.id, 'cura', s.cura, s.el]) }
    else if (s.k === 'area') { const a = mira(12, 7); al.push(a); this.depois(Z, s.atraso || Math.hypot(a[0] - x, a[1] - z) / (s.tiro || 26), () => { const n0 = o.alv.size; this.area(Z, a[0], a[1], R, D, em(a, st.preso || st.marca || st.lento ? .2 : 1.2)); if (s.curaA && o.alv.size > n0) turma(16, 'curaz', s.curaA) }) }
    else if (s.k === 'linha') this.linha(Z, x, z, r, s.c, s.l * ar, D, o, s.dur)
    else if (s.k === 'leque' || s.k === 'recuo') for (let k = 0; k < s.n; k++) { const d = (k - (s.n - 1) / 2) * s.abre; this.linha(Z, x, z, r + d, s.c, .9, D, o, .3, null, 1); al.push([x + Math.sin(r + d) * s.c, z + Math.cos(r + d) * s.c]) }
    else if (s.k === 'cadeia') { let e = this.alvo(Z, x, z, r, 11, 1.2), ja = new Set(), t = 0; while (e && ja.size < s.n + n) { ja.add(e); al.push([e.x, e.z]); const q = e; this.depois(Z, t += .07, () => this.ferir(Z, q, D, { ...o, emp: .2, tonto: .35 })); e = Z.mon.filter(a => !ja.has(a) && a.tipo !== 'pilar' && Math.hypot(a.x - q.x, a.z - q.z) < 7).sort((a, b) => Math.hypot(a.x - q.x, a.z - q.z) - Math.hypot(b.x - q.x, b.z - q.z))[0] } if (!al.length) al.push([x + fx * 7, z + fz * 7]) }
    else if (s.k === 'alvos') { const l = Z.mon.filter(e => e.tipo !== 'pilar').map(e => [Math.hypot(e.x - x, e.z - z), e]).filter(a => a[0] < s.r).sort((a, b) => a[0] - b[0]).slice(0, s.n + n); for (const [, e] of l) { al.push([e.x, e.z]); this.depois(Z, .3, () => this.ferir(Z, e, D, { ...o, emp: .5 })) } while (al.length < 5) { const a = Math.random() * 6.28, d = 1 + Math.random() * 3; al.push([x + fx * 5 + Math.sin(a) * d, z + fz * 5 + Math.cos(a) * d]) } }
    else if (s.k === 'zona' || s.k === 'orbe' || s.k === 'muro') {
      const a = s.segue || s.aqui ? [x, z] : s.k === 'muro' ? [x + fx * 4, z + fz * 4] : mira(12, 6); al.push(a); const t0 = s.tiro ? Math.hypot(a[0] - x, a[1] - z) / s.tiro : .3
      if (st.puxa) this.campo(Z, { k: 'puxa', x: a[0], z: a[1], R: R + 2.5, de: this.t + t0, ate: this.t + t0 + s.t }); if (s.k === 'muro') this.campo(Z, { k: 'muro', x: a[0], z: a[1], fx, fz, c: s.c, de: this.t + .1, ate: this.t + t0 + s.t })
      for (let t = 0; t < s.t; t += s.tick) this.depois(Z, t0 + t, () => {
        const q = s.segue ? [p.x, p.z] : a
        if (s.k === 'orbe') { const l = Z.mon.filter(e => Math.hypot(e.x - q[0], e.z - q[1]) < R && e.tipo !== 'pilar'); if (l.length) { const e = l[Math.floor(Math.random() * l.length)]; this.ferir(Z, e, D, { ...o, x: q[0], z: q[1], emp: .1, tonto: .2 }); Z.ev.push(['arco', +q[0].toFixed(1), +q[1].toFixed(1), +e.x.toFixed(1), +e.z.toFixed(1)]) } }
        else if (s.k === 'muro') { const px = fz, pz = -fx; for (const e of [...Z.mon]) { const dx = e.x - q[0], dz = e.z - q[1]; if (Math.abs(dx * px + dz * pz) < s.c / 2 && Math.abs(dx * fx + dz * fz) < s.l * ar + .5) this.ferir(Z, e, D, { ...o, x: q[0], z: q[1], emp: .15 }) } }
        else this.area(Z, q[0], q[1], R, D, { ...o, x: q[0], z: q[1], emp: st.puxa ? 0 : .12 })
        if (s.curaZ) for (const j of this.jog.values()) if (j.zona === p.zona && !j.morto && Math.hypot(j.x - q[0], j.z - q[1]) < R) Z.ev.push(['efeito', j.id, 'curaz', s.curaZ, s.el])
      })
      if (s.fim) this.depois(Z, t0 + s.t, () => this.area(Z, a[0], a[1], R, D * s.fim, em(a, 1.8)))
    } else if (s.k === 'chuva') { const c0 = this.alvo(Z, x, z, r, 10, 1.2), c = c0 && s.ult ? [c0.x, c0.z] : [x, z]; for (let k = 0; k < s.n; k++) { const viv = Z.mon.filter(e => e.tipo !== 'pilar' && Math.hypot(e.x - c[0], e.z - c[1]) < R), e = viv.length && Math.random() < .7 ? viv[Math.floor(Math.random() * viv.length)] : null, w = Math.random() * 6.28, d = Math.sqrt(Math.random()) * R, a = e ? [e.x + Math.random() - .5, e.z + Math.random() - .5] : [c[0] + Math.sin(w) * d, c[1] + Math.cos(w) * d]; al.push(a); this.depois(Z, .45 + s.t * k / s.n, () => this.area(Z, a[0], a[1], s.rr * ar, D, em(a, .5))) } }
    else if (s.k === 'inv') this.linha(Z, x, z, r, s.c, s.l * ar, D, o, .28)
    else if (s.k === 'tele') { al.push(m.al || [x + fx * s.c, z + fz * s.c]); this.depois(Z, .12, () => this.area(Z, al[0][0], al[0][1], R, D, em(al[0]))) }
    else if (s.k === 'cura' || s.k === 'barreira') turma(10, s.k, s.q(n))
    else if (s.k === 'benc') { for (const q of this.jog.values()) if (q.zona === p.zona && !q.morto && Math.hypot(q.x - p.x, q.z - p.z) < 16) Z.ev.push(['benc', q.id, i, n, Math.min(60, +m.bt || 0)]); if (s.cura) turma(16, 'cura', s.cura) }
    else if (s.k === 'summon') this.invocar(p, Z, i, s, n, m)
    else if (s.k === 'uivo') for (const q of Z.ali || []) if (q.dono === p.id) { q.vida = q.max; q.uivo = this.t + s.t; q.uv = s.q(n); Z.ev.push(['surge', +q.x.toFixed(1), +q.z.toFixed(1), '#8dffb0']) }
    Z.ev.push(['hab', p.id, i, +r.toFixed(2), al.map(a => [+a[0].toFixed(1), +a[1].toFixed(1)]), n, +x.toFixed(1), +z.toFixed(1), +ar.toFixed(2)])
  }
  // ---------------- espiritos do evocador: seguem o dono, atacam sozinhos e podem apanhar no lugar dele
  // um por vez. O dragao (com tempo) guarda o atual e devolve quando vai embora
  invocar(p, Z, i, s, n, m) {
    const nv = Math.max(1, Math.min(100, m.en | 0)), fe = forcaEsp(nv), u = lutaEsp(s.u, nv), L = Z.ali ||= [], meus = L.filter(q => q.dono === p.id), fx = u.t === 'fatuo' || u.t === 'dragao' ? '#ffb04a' : '#7dffb0'; Z.ali = L.filter(q => q.dono !== p.id); for (const q of meus) this.sumiu(Z, q); p.guarda = s.t ? meus.filter(q => q.ate === Infinity && q.vida > 0) : null
    const f = (s.m[0] + s.m[1] * n) * fe, iv = 1 + Math.min(120, +m.iv || 0) / 100, v = Math.max(60, p.max || 100) * u.vida * fe * iv * (1 + Math.min(80, +m.it || 0) / 100) * (n >= 5 && !s.t ? 1.3 : 1)
    for (let k = 0; k < u.q; k++) { const w = m.r + (k - (u.q - 1) / 2) * 1.1 + (u.q > 1 ? 0 : .8), [x, z] = mover(Z.m, p.x, p.z, Math.sin(w) * 1.9, Math.cos(w) * 1.9, .35)
      Z.ali.push({ id: 'a' + this.prox++, ali: 1, hab: i, t: u.t, u, nv, dono: p.id, x, z, r: m.r, vida: v, max: v, ate: s.t ? this.t + s.t * (n >= 5 ? 1.3 : 1) : Infinity, f: f * iv, D: Math.min(+m.dano || 1, 99999) * f * iv, crit: Math.min(80, +m.crit || 8) / 100, cd: Math.min(4, +m.cd || 1.8), esp: .5 + k * .2, lugar: w - m.r, k }); Z.ev.push(['surge', +x.toFixed(1), +z.toFixed(1), fx]) }
  }
  // o espirito subiu de nivel em campo: fica mais forte na hora, sem sumir
  evolui(p, m) { const nv = Math.max(1, Math.min(100, m.nv | 0)); for (const q of [...(this.zona(p.zona).ali || []), ...(p.guarda || [])]) { if (q.dono !== p.id || nv <= q.nv) continue; const k = forcaEsp(nv) / forcaEsp(q.nv); q.f *= k; q.D *= k; q.max *= k; q.vida *= k; q.u = lutaEsp(habDe(q.hab).u, nv); q.nv = nv } }
  // campo celestial: a cada segundo, um pulso fere quem esta colado no heroi
  campoCeu(Z, p, dt) {
    const n = p.h.vis?.a | 0; if (n < 16 || !(p.ceuD > 0) || p.morto) return; if ((p.ceuT = (p.ceuT ?? .5) - dt) > 0) return; p.ceuT = 1
    const l = Z.mon.filter(e => { const b = MONSTROS[e.tipo]; return e.vida > 0 && !b.obj && !(e.esc && !(e.exp > 0)) && Math.hypot(e.x - p.x, e.z - p.z) < RAIO_CEU + b.tam * .45 }); if (!l.length) return
    Z.ev.push(['ceu', p.id]); for (const e of l) this.ferir(Z, e, p.ceuD * danoCeu(Math.min(20, n)), { x: p.x, z: p.z, dono: p.id, mudo: 1, inv: 1, crit: 0, el: p.h.vis.l?.[0] })
  }
  sumiu(Z, q) { Z.ev.push(['surge', +q.x.toFixed(1), +q.z.toFixed(1), '#9ad8c0']) }
  dispensar(p) { const Z = this.zona(p.zona); if (!Z.ali) return; const era = Z.ali.some(q => q.dono === p.id && q.ate < Infinity); Z.ali = Z.ali.filter(q => { if (q.dono === p.id) this.sumiu(Z, q); return q.dono !== p.id }); if (era) this.devolver(p, Z); else p.guarda = null }
  devolver(p, Z) { for (const q of p.guarda || []) { q.x = p.x; q.z = p.z; q.muda = this.t + .4; Z.ali.push(q) } if (p.guarda?.length) Z.ev.push(['surge', +p.x.toFixed(1), +p.z.toFixed(1), '#7dffb0']); p.guarda = null }
  // o espirito vai junto quando o dono muda de lugar
  seguemDono() { for (const [zn, Z] of [...this.zonas]) if (Z.ali?.length) Z.ali = Z.ali.filter(q => { const p = this.jog.get(q.dono); if (!p) return false; if (p.zona === zn) return true; if (q.ate > this.t && q.vida > 0) { const N = this.zona(p.zona); q.x = p.x; q.z = p.z; q.muda = this.t + .4; (N.ali ||= []).push(q) } return false }) }
  aliados(Z, dt) {
    if (!Z.ali?.length) return; const foi = Z.ali.filter(q => !this.jog.get(q.dono) || q.ate <= this.t || q.vida <= 0); if (foi.length) { Z.ali = Z.ali.filter(q => !foi.includes(q)); for (const q of foi) { this.sumiu(Z, q); const p = this.jog.get(q.dono); if (!p || Z.ali.some(o => o.dono === q.dono)) continue; if (q.ate < Infinity) this.devolver(p, Z); else Z.ev.push(['alim', q.dono, q.hab]) } }
    for (const q of Z.ali) {
      const p = this.jog.get(q.dono), u = q.u, dp = Math.hypot(p.x - q.x, p.z - q.z); q.anda = 0; q.esp -= dt * (q.uivo > this.t ? 1.4 : 1); if (dp > 17 || q.muda > this.t) { [q.x, q.z] = mover(Z.m, p.x, p.z, Math.sin(p.r + q.lugar) * 1.8, Math.cos(p.r + q.lugar) * 1.8, .35); q.alvo = null; if (dp > 17) continue }
      if (!q.alvo && q.vida < q.max) q.vida = Math.min(q.max, q.vida + q.max * .04 * dt); let e = null, bd = 99; for (const o of Z.mon) { const b = MONSTROS[o.tipo]; if (o.vida <= 0 || b.imune || /^(pilar|braseiro|orbe)$/.test(o.tipo) || Math.hypot(o.x - p.x, o.z - p.z) > 13) continue; const d = Math.hypot(o.x - q.x, o.z - q.z) - b.tam * .4 - (o === q.alvo ? 1.5 : 0) + (q.k ? (o.id % 3 === q.k ? 0 : 1.2) : 0); if (d < bd) { bd = d; e = o } } q.alvo = e
      let ax, az, para; if (e) { ax = e.x; az = e.z; para = u.alc + MONSTROS[e.tipo].tam * .45 } else { const w = p.r + Math.PI + q.lugar; const ds = u.t === 'dragao' ? 3.6 : 2; ax = p.x + Math.sin(w) * ds; az = p.z + Math.cos(w) * ds; para = .5 }
      const dx = ax - q.x, dz = az - q.z, L = Math.hypot(dx, dz) || .01; let vx = 0, vz = 0; if (e || L > para) q.r = Math.atan2(dx, dz)
      if (L > para * (e ? .92 : 1)) { const v = u.vel * (e ? 1 : Math.min(1.3, .4 + L * .35)); vx = dx / L * v; vz = dz / L * v; q.anda = 1 }
      for (const o of Z.ali) if (o !== q) { const a = q.x - o.x, b = q.z - o.z, d = Math.hypot(a, b); if (d < .95 && d > .01) { vx += a / d * 2; vz += b / d * 2 } }
      { const f = u.t === 'dragao' ? 3.4 : 1.5, a = q.x - p.x, b = q.z - p.z, d = Math.hypot(a, b) || .1; if (d < f) { const w = d < .3 ? p.r + Math.PI : Math.atan2(a, b); vx += Math.sin(w) * (f - d) * 5; vz += Math.cos(w) * (f - d) * 5 } }
      ;[q.x, q.z] = mover(Z.m, q.x, q.z, vx * dt, vz * dt, .35)
      if (e && L <= para && q.esp <= 0) {
        q.esp = u.ritmo; const D = q.D * (q.uivo > this.t ? 1 + q.uv : 1), o = { x: q.x, z: q.z, emp: u.prov ? .5 : .15, dono: q.dono, crit: q.crit + (u.crit || 0), cd: q.cd, inv: 1, el: u.t === 'fatuo' || u.t === 'dragao' ? 'fogo' : 'natureza', alv: u.r ? new Map() : null, fogo: u.st?.fogo || (u.tiro ? 1 : 0), fraco: u.st?.fraco, tonto: u.st?.tonto, lento: u.st?.lento }, tx = e.x, tz = e.z, t = u.tiro ? L / 20 + .12 : .22
        Z.ev.push(['alig', q.id, +tx.toFixed(1), +tz.toFixed(1), +t.toFixed(2)]); this.depois(Z, t, () => u.r ? this.areaEsp(Z, e, tx, tz, u, D, o) : this.ferir(Z, e, D, o))
      }
    }
  }
  areaEsp(Z, alvo, x, z, u, D, o) { for (const e of [...Z.mon]) { const b = MONSTROS[e.tipo]; if (e === alvo) this.ferir(Z, e, D, o); else if (!b.obj && Math.hypot(e.x - x, e.z - z) < u.r + b.tam * .45) this.ferir(Z, e, D * u.sp, o) } }
  area(Z, x, z, raio, d, o) { for (const e of [...Z.mon]) if (Math.hypot(e.x - x, e.z - z) < raio + MONSTROS[e.tipo].tam * .45) this.ferir(Z, e, d, o) }
  // Corte em linha: acerta na hora em que a frente passa pelo monstro. dur = tempo para percorrer tudo.
  linha(Z, x, z, r, comp, larg, d, o, dur, fora, um) {
    const fx = Math.sin(r), fz = Math.cos(r), l = []
    for (const e of Z.mon) { if (e === fora) continue; const dx = e.x - x, dz = e.z - z, f = dx * fx + dz * fz, s = Math.abs(dx * fz - dz * fx); if (f > -.5 && f < comp && s < larg + MONSTROS[e.tipo].tam * .5) l.push([f, e]) }
    l.sort((a, b) => a[0] - b[0]); for (const [f, e] of um ? l.slice(0, 1) : l) dur ? this.depois(Z, Math.max(0, f) / comp * dur, () => this.ferir(Z, e, d, o)) : this.ferir(Z, e, d, o)
  }
  // Fogo, veneno: dano que continua. mudo = nao empurra nem mostra faisca.
  ferir(Z, e, d, o) {
    if (e.vida <= 0) return
    const b = MONSTROS[e.tipo]
    if (b.obj) { // objetos das lutas
      if (o.mudo) return
      if (e.tipo === 'braseiro') { if (!(e.aceso > 0)) { Z.ev.push(['acende', e.id]) } e.aceso = 18; return }
      if (e.tipo === 'orbe') { if (!e.volta) { e.volta = 1; e.vel = 13 + (e.trocas || 0) * 3; Z.ev.push(['rebate', e.id]) } return }
      if (b.imune) return
    }
    if (e.esc && !(e.exp > 0)) { if (!o.mudo && this.t - (e.avisou || -9) > .35) { e.avisou = this.t; Z.ev.push(['imune', e.id, o.dono]) } if (e.tipo !== 'colosso') return; d *= .3 }
    d = this.combo(Z, e, d, o); if (Z.m.desafio?.id === 'vidro' && !o.mudo) d *= 2
    // habilidade em area: forca total nos 3 primeiros, 45% nos outros. Assim ninguem varre a sala com um botao
    if (o.alv && !b.obj && !o.mudo) { let k = 0; for (const [a, t] of o.alv) { if (a === e) break; if (a.vida > 0 || this.t - t < .5) k++ } o.alv.set(e, this.t); if (k >= 3) d *= .45 }
    const crit = !o.mudo && Math.random() < (o.crit ?? .08), tm = Z.m.tema; let fr = 0
    if (tm && !b.obj && (o.el === tm.fraco || o.arma?.t === tm.fraco)) { d *= 1.35; fr = 1 } if (e.exp > 0) d *= 1.5; if (e.gelo > 0) d *= 1.12; if (e.marca > 0) d *= 1 + e.marcaV
    let ex = 0; if (o.arma) { ex = d * .07 * o.arma.n * (1 + o.arma.b); if (Math.random() < .12 + o.arma.n * .04) { const q = o.arma; if (q.t === 'fogo') o = { ...o, fogo: Math.max(o.fogo || 0, 2 + q.n) }; if (q.t === 'gelo') o = { ...o, gelo: .8 + q.n * .2 }; if (q.t === 'agua') { o = { ...o, emp: (o.emp || 1) * 1.8 }; e.fraco = 4 } if (q.t === 'luz') Z.ev.push(['efeito', o.dono, 'curaz', .02 + q.n * .006, 'luz']); if (q.t === 'raio') { const v = Z.mon.find(a => a !== e && !MONSTROS[a.tipo].obj && Math.hypot(a.x - e.x, a.z - e.z) < 5.5); if (v) { Z.ev.push(['arco', +e.x.toFixed(1), +e.z.toFixed(1), +v.x.toFixed(1), +v.z.toFixed(1)]); this.depois(Z, .06, () => this.ferir(Z, v, d * (.3 + q.n * .08), { dono: o.dono, mudo: 1, x: e.x, z: e.z, ss: o.ss })) } } } }
    d = Math.max(1, Math.round((d + ex) * (.9 + Math.random() * .2) * (crit ? o.cd || 1.8 : 1)))
    e.vida -= d; e.bravo = Math.max(e.bravo || 0, 8); if (!o.mudo && !o.dupla && !o.inv && this.jog.size > 1 && this.dupla < 100) { const p = this.jog.get(o.dono); if (p && this.par(p)) this.dupla = Math.min(100, this.dupla + (b.chefe ? 1.5 : e.n.elite ? 1.6 : 1.2)) }
    if (!o.mudo) this.marcaDono(e, o)
    if (!o.mudo) { const L = Math.hypot(e.x - o.x, e.z - o.z) || 1, f = b.fixo ? 0 : (o.emp ?? 1) * 7 / b.tam / b.tam; if (f > .01) { e.kx = (e.x - o.x) / L * f; e.kz = (e.z - o.z) / L * f } const q = b.chefe || e.n.tita ? .3 : e.n.elite ? .6 : 1
      if (o.fraco) e.fraco = Math.max(e.fraco || 0, o.fraco); if (o.lento) e.lento = Math.max(e.lento || 0, o.lento * q); if (o.marca) { e.marca = Math.max(e.marca || 0, o.marca); e.marcaV = Math.max(e.marcaV || 0, o.marcaV) }
      if (o.gelo) e.gelo = Math.max(e.gelo, o.gelo * q); if (o.tonto) e.tonto = Math.max(e.tonto, o.tonto * q); if (o.fogo) { e.fogo = 3; e.fogoD = Math.max(1, d * o.fogo * .035); e.fogoT = .5; e.fogoO = o.dono; e.fogoS = o.ss || 0 } if (o.veneno) { e.venen = 5; e.venenD = Math.max(1, d * .09); e.venenT = .6; e.fogoO = o.dono; e.venenS = o.ss || 0 } }
    const alma = o.ss || 0, rep = alma && (o.mudo || o.sv?.has(e.id)) ? 1 : 0; if (alma) o.sv?.add(e.id) // a carga estoura em todo dano; depois do primeiro no mesmo monstro, o estouro e mais leve
    Z.ev.push(alma ? ['dano', e.id, d, crit ? 1 : 0, o.dono, o.mudo ? 1 : 0, fr, alma, rep] : ['dano', e.id, d, crit ? 1 : 0, o.dono, o.inv ? 2 : o.mudo ? 1 : 0, fr])
    if (b.chefe && e.vida > 0) this.fase(Z, e)
    if (e.vida > 0) return
    Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['morreu', e.id, e.n.temp ? Math.round(e.xp / 3) : e.xp, e.tipo, e.n.tita ? 2 : e.n.elite ? 1 : 0, o.dono, e.n.nivel])
    this.morreuDesafio(Z, e); if (Z.m.desafio && b.chefe) Z.venceu = 1
    if (e.n.temp) return; if (Z.m.semana || Z.m.final || Z.m.prova && b.chefe) { for (const o of [...Z.mon]) if (o.n.temp) { o.vida = 0; Z.mon.splice(Z.mon.indexOf(o), 1); Z.ev.push(['some', o.id]) } Z.ev.push(['venceu', Z.m.zona]); return }
    const g = b.ouro, nv = e.n.nb || e.n.nivel, el = e.n.elite, est = tm?.est || 'base', forte = el || b.chefe, dg = (Z.m.zona ? .66 : .8) * this.dif.premio, sorte = v => Math.random() < v * (forte ? 1 : dg), de = [+e.x.toFixed(1), +e.z.toFixed(1)]; if (b.chefe) Z.nvChefe = nv; if (forte || sorte(.45)) this.largar(Z, e.x, e.z, { ouro: Math.round((g[0] + Math.random() * (g[1] - g[0])) * (1 + nv * .2) * (el ? 3 : b.chefe ? 1 : 1 / .45)) }) // menos pilhas, mesmo total
    const q = b.chefe ? 2 : sorte(b.item * (el ? 5.5 : .75)) || !el && this.seco > 28 ? 1 : 0, js = [...this.jog.values()], cl = js.map(p => this.cl(p)), sc = () => cl[Math.floor(Math.random() * cl.length)], esp = () => [e.x + Math.random() * 3 - 1.5, e.z + Math.random() * 3 - 1.5], mat = (k, n = 1) => this.largar(Z, ...esp(), { mat: k, n, de })
    for (let i = 0; i < q; i++) this.largar(Z, e.x + Math.random() * 2 - 1, e.z + 1 + Math.random(), { de, item: this.semAzar(nv, b.chefe ? 2.5 : el ? 1.8 : 0, sc(), est) }); if (!q) this.seco = (this.seco || 0) + 1
    if (b.mat && sorte(el ? 1 : .2)) mat(b.mat, el ? 4 : 2); if (sorte(el ? .9 : .13)) mat('carga', el ? 25 : b.chefe ? 60 : 8 + Math.floor(Math.random() * 8)); if (el && Math.random() < .3 || b.chefe) mat('carga_b', b.chefe ? 40 : 10); if (!b.chefe && sorte(.04)) mat(matBase(), 2); if (el || (!b.chefe && sorte(.03))) mat('cristal'); if (tm && sorte(el ? .8 : .05)) mat('p_' + tm.el, el ? 2 : 1)
    if (!b.chefe && Math.random() < (el ? .55 : .05)) mat('e_armadura'); if (!b.chefe && Math.random() < (el ? .45 : .034)) mat('e_arma')
    // encanto divino: nunca falha. Raro em qualquer monstro, melhor chance em elites e chefes
    if (Math.random() < (b.chefe ? .45 : el ? .06 : .004)) mat('d_armadura'); if (Math.random() < (e.n.tita ? .04 : b.chefe && nv >= 18 ? .015 : 0)) mat('e_ceu'); if (Math.random() < (b.chefe ? .3 : el ? .04 : .0025)) mat('d_arma')
    if (Math.random() < (b.chefe ? .4 : el ? .05 : .002)) this.largar(Z, ...esp(), { rec: sortearReceita(sc()) })
    if (e.n.tita) { for (const p of js.filter(p => p.zona === Z.m.zona && Math.hypot(p.x - e.x, p.z - e.z) < 30)) this.largar(Z, ...esp(), { item: rolarItem(nv, 2.2, this.cl(p), REGIOES[e.n.tita].est) }); mat('estrela', 3); mat('cristal', 4); mat('d_arma'); mat('d_armadura') }
    // ate o andar 15 o chefe da mais o conjunto dele; o resto e qualquer conjunto da grade do andar
    const estS = () => Z.m.zona <= 15 && Math.random() < .65 ? est : sorteiaLinha(gradeDoNivel(nv))
    if (b.chefe) { // cada jogador presente ganha uma peca do conjunto, da propria classe
      for (const p of js.filter(p => p.zona === Z.m.zona)) { this.largar(Z, ...esp(), { de, item: pecaDeSet(estS(), this.cl(p), nv) }); if (Math.random() < .45) this.largar(Z, ...esp(), { de, item: pecaDeSet(estS(), this.cl(p), nv) }) }
      mat(b.trofeu); mat('cristal', 3); mat('estrela', 2); mat('p_' + tm.el, 4); mat('e_arma', 2); mat('e_armadura', 3); if (Math.random() < .75) mat('b_armadura'); if (Math.random() < .6) mat('b_arma'); for (const o of [...Z.mon]) if (o.n.temp) { o.vida = 0; Z.mon.splice(Z.mon.indexOf(o), 1); Z.ev.push(['some', o.id]) }
    }
    if (sorte(el ? .25 : .045)) this.largar(Z, e.x + .9, e.z, { pocao: 1 })
    if (!Z.m.semVolta) Z.volta.push([this.t + (Z.m.zona ? (b.chefe ? 240 : 75) : e.n.tita ? 600 : 26), e.n])
  }
  // sem azar: quanto mais monstros sem peca epica, melhor a proxima; com 28 ela vem garantida
  semAzar(nv, s, c, est) { let i = rolarItem(nv, s, c, est); for (let k = 0; this.seco > 28 && i.q < 2 && k < 60; k++) i = rolarItem(nv, s + 2, c, est); this.seco = i.q > 1 ? 0 : (this.seco || 0) + 1; return i }
  // ---------------- mecanicas dos chefes
  objetos(Z, e, tipo, n, d, o = {}) { const l = []; for (let i = 0; i < n; i++) { const w = (i + .5) / n * 6.283, [x, z] = mover(Z.m, e.ox, e.oz, Math.sin(w) * d, Math.cos(w) * d, .7); this.nascer(Z, { x, z, tipo, nivel: e.n.nivel, temp: 1, ...o }); l.push(Z.mon.at(-1)); Z.ev.push(['surge', +x.toFixed(1), +z.toFixed(1), MONSTROS[e.tipo].corGolpe]) } return l }
  expor(Z, e, t) { e.esc = 0; e.exp = t; e.canta = this.t + t; e.golpe = t + 1; e.voo = e.dash = null; Z.ev.push(['exposto', e.id, t]) }
  fase(Z, e) {
    const k = e.vida / e.max
    if (e.tipo === 'rei' && !e.guarda && k < [.7, .4, .15, -1][e.fase]) { e.fase++; e.esc = 1; e.exp = 0; e.canta = this.t + 99; e.voo = null; e.guarda = this.objetos(Z, e, 'gosma', 3 + Math.min(2, this.jog.size), 4.5); Z.ev.push(['dica', e.id]) }
    if (e.tipo === 'matriarca' && !e.guarda && k < [.8, .5, .22, -1][e.fase]) { e.fase++; e.esc = 1; e.exp = 0; e.guarda = this.objetos(Z, e, 'broto', 3, 7); Z.ev.push(['dica', e.id]) }
  }
  mecanica(Z, e, dt, a) {
    if (!e.pronto && a) { e.pronto = 1; if (e.tipo === 'colosso') { e.esc = 1; e.pil = this.objetos(Z, e, 'pilar', 4, 7.5) } if (e.tipo === 'ceifador') { e.esc = 1; e.br = this.objetos(Z, e, 'braseiro', 4, 7.5) } if (e.tipo === 'vesper') { e.esc = 1; e.br = this.objetos(Z, e, 'braseiro', 4, 8.5) } if (e.tipo === 'guardiao') e.esc = 1; if (e.esc) Z.ev.push(['dica', e.id]) }
    if (e.exp > 0) { e.exp -= dt; if (e.exp <= 0) { e.exp = 0; e.canta = 0; if (e.tipo === 'vesper') { e.livre = 16; Z.ev.push(['fecha', e.id]) } if (e.tipo === 'colosso' || e.tipo === 'ceifador' || e.tipo === 'guardiao') { e.esc = 1; Z.ev.push(['fecha', e.id]) } } }
    if (e.guarda && !e.guarda.some(g => g.vida > 0)) { e.guarda = null; this.expor(Z, e, 7) } else if (e.guarda && e.tipo === 'matriarca') e.vida = Math.min(e.max, e.vida + e.max * .008 * dt)
    if (e.livre > 0 && (e.livre -= dt) <= 0) { e.livre = 0; e.esc = 1; for (const q of e.br) q.aceso = 0; Z.ev.push(['dica', e.id]) }
    if (e.br && !(e.livre > 0)) { for (const q of e.br) q.aceso = Math.max(0, (q.aceso || 0) - dt); if (!(e.exp > 0) && e.br.every(q => q.aceso > 0)) { this.expor(Z, e, 9); e.br.forEach(q => q.aceso = 9) } }
    if (e.tipo === 'colosso' && e.dash) { const q = e.pil.find(q => q.vida > 0 && Math.hypot(q.x - e.x, q.z - e.z) < 2.3); if (q) { q.vida = 0; Z.mon.splice(Z.mon.indexOf(q), 1); Z.ev.push(['morreu', q.id, 0, 'pilar', 0, 0]); this.expor(Z, e, 7.5) } }
    if (e.tipo === 'colosso' && !e.pil?.some(q => q.vida > 0) && e.pil) { e.reP = (e.reP || 0) + dt; if (e.reP > 9) { e.reP = 0; e.pil = this.objetos(Z, e, 'pilar', 4, 7.5) } }
  }
  orbe(Z, e, dt, vivos) { // bola de luz que os jogadores rebatem no Guardiao
    const ch = Z.mon.find(o => o.id === e.n.dono); if (!ch || (e.idade = (e.idade || 0) + dt) > 14) { Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['some', e.id]); return }
    const alvo = e.volta ? ch : vivos.reduce((m, p) => !m || Math.hypot(p.x - e.x, p.z - e.z) < Math.hypot(m.x - e.x, m.z - e.z) ? p : m, null); if (!alvo) return
    const dx = alvo.x - e.x, dz = alvo.z - e.z, L = Math.hypot(dx, dz) || 1, v = (e.vel || 6 + (e.trocas || 0) * 2.2) * dt; e.x += dx / L * Math.min(v, L); e.z += dz / L * Math.min(v, L); e.r += dt * 6; e.anda = 1
    if (L < (e.volta ? 1.9 : 1.1)) {
      if (e.volta) { if ((e.trocas = (e.trocas || 0) + 1) < 3 - (this.jog.size > 1 ? 0 : 1) + (ch.vida < ch.max * .4 ? 1 : 0)) { e.volta = 0; e.vel = 7 + e.trocas * 2.5; Z.ev.push(['rebate', e.id, ch.id]); return } this.expor(Z, ch, 8) }
      else Z.ev.push(['aviso', 'c', +e.x.toFixed(1), +e.z.toFixed(1), 2.4, 0, 0, .02, Math.round(ch.dano * 1.3), MONSTROS.guardiao.corGolpe, ch.id])
      Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['some', e.id]); Z.ev.push(['surge', +e.x.toFixed(1), +e.z.toFixed(1), '#ffe28a'])
    }
  }
  // Golpes de chefe: o anfitriao anuncia a area; cada aparelho confere se o proprio heroi estava dentro.
  aviso(Z, e, f, x, z, a, b, r, t, k = 1) { Z.ev.push(['aviso', f, +x.toFixed(1), +z.toFixed(1), +a.toFixed(1), +b.toFixed(2), +r.toFixed(2), t, Math.round(e.dano * k * (e.fraco > 0 ? .7 : 1)), MONSTROS[e.tipo].corGolpe, e.id]) }
  poca(Z, e, x, z, r, t, k) { Z.ev.push(['poca', +x.toFixed(1), +z.toFixed(1), r, t, Math.round(e.dano * k), MONSTROS[e.tipo].corGolpe]) }
  golpeChefe(Z, e, a, md, vivos) {
    const b = MONSTROS[e.tipo], raiva = e.vida < e.max * .45, v = raiva ? .8 : 1, al = vivos[Math.floor(Math.random() * vivos.length)], vivo = f => () => { if (e.vida > 0 && !(e.exp > 0)) f() }
    let g = b.golpes[e.passoG++ % b.golpes.length]; if (e.n.escolta && e.passoG % 3 === 1) g = 'invoca'; if (g === 'orbe' && (Z.mon.some(o => o.tipo === 'orbe') || !e.esc)) g = 'estrela'; if (g === 'invoca' && Z.mon.filter(o => o.n.temp).length > 3) g = b.golpes[0]
    const para = t => { e.canta = this.t + t; e.golpe = t + (raiva ? 1.7 : 2.8) * (e.n.ritmo || 1) }, R = e.r
    Z.ev.push(['canta', e.id, g])
    if (g === 'salto') { const x = al.x, z = al.z, t = 1.05 * v, x0 = e.x, z0 = e.z; this.aviso(Z, e, 'c', x, z, 3.4, 0, 0, t, 1.5); Z.ev.push(['pula', e.id, t]); e.voo = { x0, z0, x, z, t0: this.t, t }; para(t + .5); if (raiva) this.depois(Z, t, vivo(() => this.aviso(Z, e, 'a', x, z, 6.4, 3.4, 0, .7, 1.1))) }
    else if (g === 'orbe') { para(1.6); this.depois(Z, .8, vivo(() => { this.nascer(Z, { x: e.x + Math.sin(e.r) * 2, z: e.z + Math.cos(e.r) * 2, tipo: 'orbe', nivel: 1, temp: 1, dono: e.id }) })) }
    else if (g === 'raios') { para(3); const n = raiva ? 4 : 3, r0 = Math.random() * 6, sg = Math.random() < .5 ? 1 : -1; for (let k = 0; k < 6; k++) this.depois(Z, k * .38, vivo(() => { for (let i = 0; i < n; i++) this.aviso(Z, e, 'l', e.x, e.z, 13, .75, r0 + i * 6.283 / n + sg * k * .28, .7, .9) })) }
    else if (g === 'sois') { para(1.8); for (let k = 0; k < (raiva ? 4 : 3); k++) this.depois(Z, k * .5, vivo(() => { for (const q of vivos) { this.aviso(Z, e, 'c', q.x, q.z, 2.6, 0, 0, .95 * v, 1.1); this.aviso(Z, e, 'a', q.x, q.z, 5.2, 4, 0, 1.25 * v, .9) } })) }
    else if (g === 'ondas') { para(1.9); const x = e.x, z = e.z; for (let k = 0; k < 3; k++) this.depois(Z, k * .45, vivo(() => this.aviso(Z, e, k ? 'a' : 'c', x, z, 3.2 + k * 3, k ? 3 * k : 0, 0, .85 * v, 1.1))) }
    else if (g === 'pocas') { para(.9); for (let i = 0; i < (raiva ? 6 : 4); i++) { const w = Math.random() * 6.28, d = i ? 2 + Math.random() * 4 : 0, x = al.x + Math.sin(w) * d, z = al.z + Math.cos(w) * d; this.aviso(Z, e, 'c', x, z, 1.7, 0, 0, .9 * v, .8); this.depois(Z, .9 * v, () => this.poca(Z, e, x, z, 1.7, 5, .3)) } }
    else if (g === 'invoca') { para(1); for (let i = 0; i < 2 + Math.min(2, vivos.length); i++) { const w = i * 2.1 + Math.random(), [x, z] = mover(Z.m, e.x, e.z, Math.sin(w) * 2.6, Math.cos(w) * 2.6, .5); this.depois(Z, .7, vivo(() => { this.nascer(Z, { x, z, tipo: b.capanga, nivel: Math.max(1, e.n.nivel - 1), temp: 1 }); Z.ev.push(['surge', +x.toFixed(1), +z.toFixed(1), b.corGolpe]) })) } }
    else if (g === 'esporos') { para(1.6); for (let i = 0; i < (raiva ? 10 : 7); i++) this.depois(Z, i * .16, vivo(() => { const q = vivos[i % vivos.length], w = Math.random() * 6.28, d = i % 3 ? 1.5 + Math.random() * 4 : 0; this.aviso(Z, e, 'c', q.x + Math.sin(w) * d, q.z + Math.cos(w) * d, 1.9, 0, 0, .95 * v, .95) })) }
    else if (g === 'investida') { const t = .85 * v, r = Math.atan2(al.x - e.x, al.z - e.z); e.r = r; para(t + .7); this.aviso(Z, e, 'l', e.x, e.z, 11, 1.7, r, t, 1.4); this.depois(Z, t, vivo(() => { e.dash = { r, ate: this.t + (e.tipo === 'colosso' ? .55 : .42) } })) }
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
    const ps = [...this.jog.values()]; this.seguemDono()
    for (const [zn, Z] of this.zonas) {
      const aqui = ps.filter(p => p.zona === zn); if (!aqui.length) { if (zn && (Z.m.semVolta || !ps.some(p => p.zona))) this.zonas.delete(zn); continue }
      const vivos = aqui.filter(p => !p.morto)
      if (Z.fila.length) { const ja = Z.fila.filter(f => f[0] <= this.t); if (ja.length) { Z.fila = Z.fila.filter(f => f[0] > this.t); ja.forEach(f => f[1]()) } }
      Z.volta = Z.volta.filter(([t, n]) => { if (t > this.t || aqui.some(p => Math.hypot(p.x - n.x, p.z - n.z) < 9)) return true; this.nascer(Z, n); if (MONSTROS[n.tipo].chefe) Z.m.baus.forEach((b, i) => { if (b.chefe) Z.baus[i] = 0 }); return false })
      Z.loot = Z.loot.filter(l => (l.vida -= dt) > 0)
      if (Z.m.porta && !Z.porta) { const w = Z.m.porta.placas.map(q => vivos.find(p => Math.hypot(p.x - q[0], p.z - q[1]) < 1.35)); if (w[0] && w[1] && w[0] !== w[1]) { Z.porta = 1; Z.m.blocos = Z.m.blocos.filter(b => b !== Z.m.porta.b); Z.ev.push(['porta']) } }
      if (eTorre(zn) && !Z.limpo && !Z.mon.some(e => !e.n.temp)) { Z.limpo = 1; Z.ev.push(['limpo', Z.m.torre, aqui.map(p => p.h.nome)]) }
      if (Z.m.prova && !Z.fim && !Z.mon.some(e => !e.n.temp)) { // provacao: a proxima onda entra 2,5 s depois da anterior
        const seg = Z.m.desafio ? Z.m.ondas.length : aqui.some(p => p.h.pv === 2) ? 4 : 3; if (Z.prx == null) Z.prx = this.t + 2.5; else if (this.t >= Z.prx) { Z.prx = null; const k = Z.onda = (Z.onda || 0) + 1, nv = Math.max(4, Math.round(2 + Math.max(...ps.map(p => p.h.nivel)) * .3)), ch = k > seg, l = ch ? [Z.m.chefe] : Z.m.ondas[k - 1]; if (ch) Z.fim = 1; l.forEach((n, i) => { const w = i / l.length * 6.28 + k, d = ch ? 0 : 6 + i % 2 * 2.5, [x, z] = mover(Z.m, 0, -1, Math.sin(w) * d, Math.cos(w) * d, .6); this.nascer(Z, { ...n, x, z, nivel: ch ? nv - 1 : nv, vk: (ch ? .8 : 1) * (n.vk || 1) }) }); Z.ev.push(['onda', k, seg, ch ? Z.m.chefe.tipo : 0]) }
      }
      if (!zn && Z.luz) this.luzes(Z); if (!zn) this.eventos(Z, dt, aqui); if (Z.m.desafio) this.tempoDesafio(Z, dt)
      for (const e of [...Z.mon]) {
        if (!zn && !aqui.some(p => Math.hypot(p.x - e.x, p.z - e.z) < 34)) continue
        if (e.vida <= 0) continue
        if (e.tipo === 'orbe') { this.orbe(Z, e, dt, vivos); continue }
        if (e.venen > 0) { e.venen -= dt; if ((e.venenT -= dt) <= 0) { e.venenT = .6; this.ferir(Z, e, e.venenD, { mudo: 1, dono: e.fogoO, ss: e.venenS }); if (e.vida <= 0) continue } }
        if (e.fraco > 0) e.fraco -= dt; if (e.lento > 0) e.lento -= dt; if (e.molh > 0) e.molh -= dt; if (e.marca > 0 && (e.marca -= dt) <= 0) e.marcaV = 0
        if (e.fogo > 0) { e.fogo -= dt; if ((e.fogoT -= dt) <= 0) { e.fogoT = .5; this.ferir(Z, e, e.fogoD, { mudo: 1, dono: e.fogoO, ss: e.fogoS }); if (e.vida <= 0) continue } }
        e.gelo = Math.max(0, e.gelo - dt); e.tonto = Math.max(0, e.tonto - dt)
        const b = MONSTROS[e.tipo]; if (b.obj) { e.anda = 0; continue }
        if (b.chefe) this.mecanica(Z, e, dt, vivos.some(p => Math.hypot(p.x - e.x, p.z - e.z) < 13))
        const x0 = e.x, z0 = e.z, ve = this.vento(Z, e, b)
        if (e.voo) { const v = e.voo, k = Math.min(1, (this.t - v.t0) / v.t), [x, z] = mover(Z.m, e.x, e.z, v.x0 + (v.x - v.x0) * k - e.x, v.z0 + (v.z - v.z0) * k - e.z, .8); e.x = x; e.z = z; if (k >= 1) e.voo = null; e.anda = 0; continue }
        if (e.dash) { if (this.t > e.dash.ate) e.dash = null; else { [e.x, e.z] = mover(Z.m, e.x, e.z, Math.sin(e.dash.r) * 22 * dt, Math.cos(e.dash.r) * 22 * dt, .8); this.barra(Z, e, b, x0, z0); e.anda = 1; continue } }
        if ((e.gelo > 0 || e.tonto > 0) && !b.chefe) { e.anda = 0; const q = Math.exp(-9 * dt); [e.x, e.z] = mover(Z.m, e.x, e.z, (e.kx + (ve ? ve[0] : 0)) * dt, (e.kz + (ve ? ve[1] : 0)) * dt, .4); this.barra(Z, e, b, x0, z0); e.kx *= q; e.kz *= q; e.esp = Math.max(e.esp, .4); continue }
        const lento = (e.gelo > 0 ? .5 : 1) * (e.lento > 0 ? b.chefe ? .75 : .5 : 1); e.esp -= dt; e.bravo = Math.max(0, (e.bravo || 0) - dt)
        let a = null, md = e.bravo ? 22 : e.luz ? 40 : zn ? (Z.m.torre && !b.chefe ? 40 : b.visao) : Z.m.regiao(e.x, e.z) === 'vila' ? 6.5 : b.visao * .85
        for (const p of vivos) { const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < md) { md = d; a = p } }
        if (Z.ali?.length) { let pr = md; for (const q of Z.ali) { const d = Math.hypot(q.x - e.x, q.z - e.z), w = d * (q.u.prov ? .45 : 1.15); if (d < (q.u.prov ? 11 : 7) && w < pr) { pr = w; md = d; a = q } } }
        if (e.n.evt && Z.prot) for (const q of Z.prot) { const d = Math.hypot(q.x - e.x, q.z - e.z); if (d < 45 && (!a || d * .7 < md)) { md = d; a = q } }
        let vx = 0, vz = 0; e.anda = 0
        if (b.chefe && a && !(e.exp > 0) && !(e.tipo === 'rei' && e.guarda)) { e.golpe -= dt * lento; if (e.golpe <= 0) this.golpeChefe(Z, e, a, md, vivos.filter(p => Math.hypot(p.x - e.x, p.z - e.z) < 24)) }
        if (a && e.canta > this.t) { if (!e.voo && !e.dash) { /* parado enquanto prepara o golpe */ } }
        else if (a) {
          const dx = a.x - e.x, dz = a.z - e.z; e.r = Math.atan2(dx, dz)
          if (!b.chefe && b.tiro && md < b.tiro && md > b.alcance * 1.1 && (e.esp2 = (e.esp2 ?? 1) - dt) <= 0) { e.esp2 = 2.4 + Math.random(); e.bateu = this.t + .6; Z.ev.push(['cuspe', e.id, +a.x.toFixed(1), +a.z.toFixed(1), .75, Math.round(e.dano * (e.fraco > 0 ? .63 : .9)), Z.m.tema ? Z.m.tema.el : 'natureza']); if (a.ali) { const q = a; this.depois(Z, .75, () => q.vida -= e.dano * .5) } }
          if (e.n.tita && md < 8 && (e.esp3 = (e.esp3 ?? 2) - dt) <= 0) { e.esp3 = 5; e.canta = this.t + 1.1; const c = b.luz || '#ffb01f', raiva = e.vida < e.max * .5; Z.ev.push(['canta', e.id, 'tremor'], ['aviso', 'c', +e.x.toFixed(1), +e.z.toFixed(1), 4.6, 0, 0, 1, Math.round(e.dano * 1.3), c, e.id]); if (raiva) this.depois(Z, 1, () => { if (e.vida > 0) Z.ev.push(['aviso', 'a', +e.x.toFixed(1), +e.z.toFixed(1), 8, 4.6, 0, .8, Math.round(e.dano * 1.1), c, e.id]) }) }
          if (b.carga && md < 7 && md > 2.5 && (e.esp2 = (e.esp2 ?? 1.5) - dt) <= 0) { e.esp2 = 4; const rr = e.r; e.canta = this.t + .7; Z.ev.push(['aviso', 'l', +e.x.toFixed(1), +e.z.toFixed(1), 7.5, .8, +rr.toFixed(2), .65, Math.round(e.dano * 1.2), '#ffd24a', e.id]); this.depois(Z, .65, () => { if (e.vida > 0 && !(e.gelo > 0 || e.tonto > 0)) e.dash = { r: rr, ate: this.t + .3 } }) }
          if (md > b.alcance * (e.n.tita ? 2 : e.n.elite ? 1.2 : 1)) { const vv = b.vel * lento * (e.n.vel || 1); vx = dx / md * vv; vz = dz / md * vv; e.anda = 1; if (e.bateu > this.t) vx = vz = 0 }
          else if (e.esp <= 0 && !this.murado(Z, e, a)) { e.esp = 1.35; e.bateu = this.t + .5; Z.ev.push(['bate', e.id, a.id, Math.round(e.dano * (.85 + Math.random() * .3) * (e.fraco > 0 ? .7 : 1)), +(b.alcance * (e.n.tita ? 2 : e.n.elite ? 1.2 : 1) + .75).toFixed(2)]); if (a.ali) { const q = a, D = e.dano * (e.fraco > 0 ? .7 : 1) * .45; this.depois(Z, .4, () => { if (e.vida > 0 && Math.hypot(q.x - e.x, q.z - e.z) < 5) { q.vida -= D; Z.ev.push(['alif', q.id]) } }) } }
        } else {
          e.tv -= dt; if (e.tv < 0) { e.tv = 2 + Math.random() * 4; const w = Math.random() * 6.28; e.px = e.ox + Math.sin(w) * 2.5; e.pz = e.oz + Math.cos(w) * 2.5 }
          if (e.px != null) { const dx = e.px - e.x, dz = e.pz - e.z, d = Math.hypot(dx, dz); if (d > .3) { vx = dx / d * b.vel * .4; vz = dz / d * b.vel * .4; e.r = Math.atan2(dx, dz); e.anda = 1 } }
        }
        if (ve) { vx = vx * ve[2] + ve[0]; vz = vz * ve[2] + ve[1] }
        for (const o of Z.mon) if (o !== e) { const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz), R = (b.tam + MONSTROS[o.tipo].tam) * .55; if (d < R && d > .01) { vx += dx / d * 1.6; vz += dz / d * 1.6 } }
        if (e.tipo === 'guardiao' && e.esc) { const dx = e.ox - e.x, dz = e.oz - e.z, d = Math.hypot(dx, dz); vx = d > .4 ? dx / d * 3 : 0; vz = d > .4 ? dz / d * 3 : 0 }
        if (b.fixo) { vx = vz = e.kx = e.kz = 0; e.anda = 0 }
        vx += e.kx; vz += e.kz; const q = Math.exp(-9 * dt); e.kx *= q; e.kz *= q
        ;[e.x, e.z] = mover(Z.m, e.x, e.z, vx * dt, vz * dt, .4 * Math.min(1.6, b.tam)); this.barra(Z, e, b, x0, z0)
      }
      this.aliados(Z, dt); for (const p of vivos) this.campoCeu(Z, p, dt)
      if (Z.campos?.length) Z.campos = Z.campos.filter(c => c.ate > this.t)
    }
    this.acum += dt; if (this.acum < .075) return; this.acum = 0
    const F = v => +v.toFixed(2)
    const jj = ps.map(p => [p.id, p.h, F(p.x), F(p.z), F(p.r), F(p.v), p.vida, p.max, p.zona, p.morto ? 1 : 0, p.fl | 0])
    for (const p of ps) {
      const Z = this.zona(p.zona)
      p.enviar({ t: 's', zona: p.zona, j: jj, m: Z.mon.filter(e => MONSTROS[e.tipo].chefe || MONSTROS[e.tipo].obj || Math.hypot(e.x - p.x, e.z - p.z) < 30).map(e => [e.id, e.tipo, F(e.x), F(e.z), F(e.r), e.vida, e.max, e.anda, e.n.nivel, e.n.tita ? 2 : e.n.gig ? 3 : e.n.elite ? 1 : 0, (e.gelo > 0 ? 1 : 0) | (e.tonto > 0 ? 2 : 0) | (e.fogo > 0 ? 4 : 0) | (e.esc ? 8 : 0) | (e.exp > 0 ? 16 : 0) | (e.aceso > 0 ? 32 : 0) | (e.venen > 0 ? 64 : 0) | (e.volta ? 128 : 0) | (e.fraco > 0 ? 256 : 0) | (e.marca > 0 ? 512 : 0) | (e.lento > 0 ? 1024 : 0)]), a: (Z.ali || []).map(q => [q.id, q.t, F(q.x), F(q.z), F(q.r), F(Math.max(0, q.vida / q.max)), q.anda, q.dono === p.id ? 1 : 0, q.ate === Infinity ? 0 : Math.ceil(q.ate - this.t), q.hab, q.uivo > this.t ? 1 : 0, q.nv]), l: Z.loot.filter(l => !l.para || l.para === p.id).map(l => ({ id: l.id, de: l.de, x: F(l.x), z: F(l.z), ouro: l.ouro, pocao: l.pocao, item: l.item, mat: l.mat, n: l.n, rec: l.rec })), b: Z.baus, e: Z.ev, pt: Z.porta, lp: Z.limpo, q: Z.m.torre ? Z.mon.filter(e => !e.n.temp).length : 0, dp: Math.round(this.dupla), ...(!p.zona && this.evt ? { ev: this.estadoEvento(), pr: (Z.prot || []).map(q => [q.id, q.t, F(q.x), F(q.z), F(q.r), F(Math.max(0, q.vida / q.max)), q.anda || 0]) } : {}), rl: Z.relogio != null ? Math.ceil(Z.relogio) : undefined, on: Z.m.desafio ? [Z.onda || 0, Z.m.ondas.length] : undefined })
    }
    for (const Z of this.zonas.values()) Z.ev = []
  }
}
Object.assign(Sala.prototype, Acontece)
