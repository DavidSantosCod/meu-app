// Anfitriao da partida: monstros, bau, loot e acertos. Roda igual sozinho ou em dupla.
import { MONSTROS, CLASSES, rolarItem, uid } from './dados.js'
import { mover, cacheMapas } from './mapa.js'

export class Sala {
  constructor(semente) { this.semente = semente; this.mapa = cacheMapas(); this.jog = new Map(); this.zonas = new Map(); this.prox = 1; this.t = 0; this.acum = 0 }
  entrar(id, heroi, enviar) {
    this.jog.set(id, { id, h: this.resumo(heroi), x: 0, z: 0, r: 0, v: 0, vida: 100, max: 100, zona: 0, enviar })
    enviar({ t: 'oi', id, semente: this.semente })
  }
  resumo(h) { return { id: h.id, nome: String(h.nome).slice(0, 14), genero: h.genero ? 1 : 0, classe: Math.min(2, Math.max(0, h.classe | 0)), nivel: h.nivel | 0 } }
  sair(id) { this.jog.delete(id) }
  zona(z) {
    if (!this.zonas.has(z)) {
      const m = this.mapa(this.semente, z)
      const Z = { m, mon: [], loot: [], baus: m.baus.map(() => 0), ev: [], volta: [] }
      m.ninhos.forEach(n => this.nascer(Z, n)); this.zonas.set(z, Z)
    }
    return this.zonas.get(z)
  }
  nascer(Z, n) {
    const b = MONSTROS[n.tipo], k = 1 + (n.nivel - 1) * .32, el = n.elite ? 2 : 1
    const vida = Math.round(b.vida * k * el * (1 + (this.jog.size - 1) * .35))
    Z.mon.push({ id: this.prox++, n, tipo: n.tipo, x: n.x, z: n.z, r: Math.random() * 6, vida, max: vida, dano: b.dano * (1 + (n.nivel - 1) * .22) * (n.elite ? 1.3 : 1), xp: Math.round(b.xp * k * el), esp: 0, kx: 0, kz: 0, ox: n.x, oz: n.z, tv: Math.random() * 4 })
  }
  receber(id, m) {
    const p = this.jog.get(id); if (!p) return
    if (m.t === 'p') { // estado do jogador
      if (m.zona !== p.zona) this.zona(m.zona)
      Object.assign(p, { x: +m.x || 0, z: +m.z || 0, r: +m.r || 0, v: +m.v || 0, vida: m.vida, max: m.max, zona: m.zona | 0, morto: m.morto }); if (m.nivel) p.h.nivel = m.nivel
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
      this.largar(Z, b.x + 2, b.z + .4, { ouro: 10 + p.zona * 8 }); if (Math.random() < .6) this.largar(Z, b.x + .4, b.z + 2, { pocao: 1 })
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
  ataque(p, m) {
    const Z = this.zona(p.zona), c = CLASSES[p.h.classe], x = m.x, z = m.z, r = m.r, fx = Math.sin(r), fz = Math.cos(r)
    const dano = Math.min(+m.dano || 1, 99999), H = m.hab ? c.hab : null, D = dano * (H ? H.mult : 1), al = []
    if (p.h.classe === 0) { al.push([x + fx * 1.3, z + fz * 1.3]); this.area(Z, H ? x : x + fx * c.alcance, H ? z : z + fz * c.alcance, H ? H.raio : c.raio, D, x, z) }
    else if (p.h.classe === 1) {
      if (H) {
        const perto = Z.mon.map(e => [Math.hypot(e.x - x, e.z - z), e]).filter(a => a[0] < H.alcance).sort((a, b) => a[0] - b[0]).slice(0, H.alvos)
        perto.forEach(([, e]) => { al.push([e.x, e.z]); this.ferir(Z, e, D, x, z, .6) })
        while (al.length < 5) { const a = r + (al.length - 2) * .3; al.push([x + Math.sin(a) * 10, z + Math.cos(a) * 10]) }
      } else { const e = this.alvo(Z, x, z, r, c.alcance, .8); al.push(e ? [e.x, e.z] : [x + fx * c.alcance, z + fz * c.alcance]); if (e) this.ferir(Z, e, D, x, z, .6) }
    } else { const e = this.alvo(Z, x, z, r, c.alcance, .9), a = e ? [e.x, e.z] : [x + fx * 6, z + fz * 6]; al.push(a); this.area(Z, a[0], a[1], (H || c).raio, D, x, z) }
    Z.ev.push(['atq', p.id, m.hab ? 1 : 0, r, al.map(a => [+a[0].toFixed(1), +a[1].toFixed(1)])])
  }
  area(Z, x, z, raio, d, ox, oz) { for (const e of [...Z.mon]) if (Math.hypot(e.x - x, e.z - z) < raio + MONSTROS[e.tipo].tam * .45) this.ferir(Z, e, d, ox, oz, 1) }
  ferir(Z, e, d, ox, oz, emp) {
    if (e.vida <= 0) return
    const crit = Math.random() < .12; d = Math.max(1, Math.round(d * (.9 + Math.random() * .2) * (crit ? 1.8 : 1)))
    e.vida -= d; e.bravo = 8; const b = MONSTROS[e.tipo], L = Math.hypot(e.x - ox, e.z - oz) || 1, f = emp * 7 / b.tam / b.tam; e.kx = (e.x - ox) / L * f; e.kz = (e.z - oz) / L * f
    Z.ev.push(['dano', e.id, d, crit ? 1 : 0])
    if (e.vida > 0) return
    Z.mon.splice(Z.mon.indexOf(e), 1); Z.ev.push(['morreu', e.id, e.xp, e.tipo])
    const g = b.ouro, nv = e.n.nivel; this.largar(Z, e.x, e.z, { ouro: Math.round((g[0] + Math.random() * (g[1] - g[0])) * (1 + nv * .2)) })
    const q = b.chefe ? 3 : Math.random() < b.item * (e.n.elite ? 4 : 1) ? 1 : 0, cl = [...this.jog.values()].map(p => p.h.classe)
    for (let i = 0; i < q; i++) this.largar(Z, e.x + Math.random() * 2 - 1, e.z + 1 + Math.random(), { item: rolarItem(nv, b.chefe ? 2.5 : e.n.elite ? 1 : 0, cl[Math.floor(Math.random() * cl.length)]) })
    if (Math.random() < .13) this.largar(Z, e.x + .9, e.z, { pocao: 1 })
    Z.volta.push([this.t + (Z.m.zona ? (b.chefe ? 240 : 75) : 14), e.n])
  }
  passo(dt) {
    this.t += dt
    const ps = [...this.jog.values()]
    for (const [zn, Z] of this.zonas) {
      const aqui = ps.filter(p => p.zona === zn); if (!aqui.length) { if (zn && !ps.some(p => p.zona)) this.zonas.delete(zn); continue }
      const vivos = aqui.filter(p => !p.morto)
      Z.volta = Z.volta.filter(([t, n]) => { if (t > this.t || aqui.some(p => Math.hypot(p.x - n.x, p.z - n.z) < 9)) return true; this.nascer(Z, n); return false })
      Z.loot = Z.loot.filter(l => (l.vida -= dt) > 0)
      for (const e of Z.mon) {
        const b = MONSTROS[e.tipo]; e.esp -= dt; e.bravo = Math.max(0, (e.bravo || 0) - dt)
        let a = null, md = e.bravo ? 22 : zn ? b.visao : 6.5
        for (const p of vivos) { const d = Math.hypot(p.x - e.x, p.z - e.z); if (d < md) { md = d; a = p } }
        let vx = 0, vz = 0; e.anda = 0
        if (a) {
          const dx = a.x - e.x, dz = a.z - e.z; e.r = Math.atan2(dx, dz)
          if (md > b.alcance * (e.n.elite ? 1.2 : 1)) { vx = dx / md * b.vel; vz = dz / md * b.vel; e.anda = 1 }
          else if (e.esp <= 0) { e.esp = 1.15; e.bate = this.t; Z.ev.push(['bate', e.id]); Z.ev.push(['fere', a.id, Math.round(e.dano * (.85 + Math.random() * .3)), e.id]) }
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
    const jj = ps.map(p => [p.id, p.h, F(p.x), F(p.z), F(p.r), F(p.v), p.vida, p.max, p.zona, p.morto ? 1 : 0])
    for (const p of ps) {
      const Z = this.zona(p.zona)
      p.enviar({ t: 's', zona: p.zona, j: jj, m: Z.mon.map(e => [e.id, e.tipo, F(e.x), F(e.z), F(e.r), e.vida, e.max, e.anda, e.n.nivel, e.n.elite ? 1 : 0]), l: Z.loot.map(l => ({ id: l.id, x: F(l.x), z: F(l.z), ouro: l.ouro, pocao: l.pocao, item: l.item })), b: Z.baus, e: Z.ev })
    }
    for (const Z of this.zonas.values()) Z.ev = []
  }
}
