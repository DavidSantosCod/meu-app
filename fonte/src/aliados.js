// Espiritos do evocador: 5 bichos em 4 formas, animados so girando as partes
import * as T from 'three'
import { piso, feito, P, Luz, brilho, chao2 } from './mundo3d.js'
const TOM = [['#1c8f78', '#58e0b4', '#f0fff8', '#6dffc0'], ['#2a5fb0', '#7fc4ff', '#ffffff', '#7fc8ff'], ['#4a2aa0', '#a682ff', '#fbf0ff', '#b48aff'], ['#b06a12', '#ffcf5a', '#fffbe6', '#ffd45a']]
export const TAM_FORMA = [1, 1.1, 1.22, 1.36]
export const COR_ALI = { lobo: '#6dffc0', fatuo: '#59c4ff', golem: '#9dff8a', ave: '#a8fff0', dragao: '#7dffb8' }
// Modelos do Blender (blender/espiritos.py -> site/m/esp.bin). Cada parte gira no proprio pivo; nada estica
const PT = { lobo: ['corpo', 'cabeca', 'rabo', 'pata_fe', 'pata_fd', 'pata_te', 'pata_td'], ave: ['corpo', 'asa_e', 'asa_d'], golem: ['corpo', 'cabeca', 'braco_e', 'braco_d', 'perna_e', 'perna_d'], dragao: ['corpo', 'cabeca', 'rabo', 'asa_e', 'asa_d'], fatuo: ['corpo', 'chama', 'braco_e', 'braco_d'] }
// [tamanho, altura do voo, altura da barra, raio do brilho no chao]
const MED = { lobo: [1.08, 0, 2.1, .9], ave: [.86, 1.5, 2.2, .7], golem: [.94, 0, 2.45, 1.2], dragao: [.92, 2, 3.8, 1.8], fatuo: [.96, 1.25, 2.65, .8] }
const BRI = [['#6dffc0', '#59c4ff'], ['#7fc8ff', '#a582ff'], ['#c88aff', '#ff6a8a'], ['#ffd45a', '#ffc24a']]
const bA = [new T.SpriteMaterial({ color: '#17301f', depthTest: false }), new T.SpriteMaterial({ color: '#7dff8a', depthTest: false })]
export class Aliado {
  constructor(id, tipo, F = 0) { // F: forma, de 0 a 3
    const K = this.K = TAM_FORMA[F], [k, y, alt, ch] = MED[tipo]; Object.assign(this, { id, tipo, F, x: null, nasce: 0, y, alt: y + (alt - y) * K, t: Math.random() * 9, cor: F ? BRI[F][tipo === 'fatuo' ? 1 : 0] : COR_ALI[tipo] })
    this.raiz = new T.Group(); this.corpo = new T.Group(); const g = new T.Group(), q = this.q = {}; g.scale.setScalar(k * K); this.corpo.add(g); this.raiz.add(this.corpo)
    for (const p of [...PT[tipo], ...(tipo === 'fatuo' ? [...(F ? ['orbita'] : []), ...(F > 2 ? ['sol'] : [])] : [])]) g.add(q[p] = feito(`esp/${tipo}${F}_${p}`))
    if (tipo === 'fatuo' || F > 1) { const h = this.halo = brilho(this.cor, (tipo === 'dragao' ? 4.6 : tipo === 'golem' ? 3.4 : 2.4) * K); h.material.opacity = tipo === 'fatuo' ? .5 : .28; h.position.y = y ? 0 : 1; this.corpo.add(h) }
    const s = this.chao = chao2('onda', this.cor, ch * K, .6); s.position.y = .07; this.raiz.add(s)
    this.f = new T.Sprite(bA[0]); this.b = new T.Sprite(bA[1]); this.f.scale.set(1.0, .17, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b)
  }
  estado(x, z, r, v, anda, uivo) { if (this.x == null || Math.hypot(x - this.x, z - this.z) > 6) { this.x = x; this.z = z; this.r = r } this.ax = x; this.az = z; this.ar = r; this.pct = v; this.anda = anda; this.uivo = uivo }
  bater() { this.bt = .45 } ferir() { this.dor = .18 }
  passo(dt) {
    this.t += dt; this.nasce = Math.min(1, this.nasce + dt * 3.2); const k = 1 - Math.exp(-12 * dt), t = this.t; this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    this.am = (this.am || 0) + ((this.anda ? 1 : 0) - (this.am || 0)) * k; this.bt = Math.max(0, (this.bt || 0) - dt); this.dor = Math.max(0, (this.dor || 0) - dt); const c = this.corpo, m = this.am, u = Math.sin(this.bt / .45 * Math.PI), e = this.nasce * (2 - this.nasce); this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z)
    const q = this.q, S = Math.sin, dor = this.dor ? S(t * 60) * .12 : 0; c.rotation.set(0, this.r, dor, 'YXZ'); c.scale.setScalar(e); c.position.set(S(this.r) * u * .5, this.y, Math.cos(this.r) * u * .5)
    if (this.tipo === 'lobo') { // galope: patas da frente e de tras em tempos trocados
      const w = t * 13, a = m * .85, fr = u * .7; q.pata_fe.rotation.x = S(w) * a - fr; q.pata_fd.rotation.x = S(w + .7) * a - fr; q.pata_te.rotation.x = S(w + 2.8) * a + u * .4; q.pata_td.rotation.x = S(w + 3.5) * a + u * .4
      c.position.y = Math.max(0, S(w + 1.2)) * .2 * m + u * .22; c.rotation.x = S(w + .4) * .1 * m - u * .22; q.cabeca.rotation.set(S(t * 1.7) * .05 * (1 - m) - S(w + .4) * .1 * m + u * .35, S(t * .9) * .22 * (1 - m), 0); q.rabo.rotation.set(-.12 + S(w) * .12 * m + S(t * 2) * .05, S(t * (2.4 + m * 4)) * (.28 - m * .12), 0)
    } else if (this.tipo === 'golem') { const w = t * 7, a = m * .5; q.perna_e.rotation.x = S(w) * a; q.perna_d.rotation.x = -S(w) * a; const soco = u * 2.1; q.braco_e.rotation.set(-S(w) * a * .7 - soco, 0, -.04 - S(t * 1.8) * .025); q.braco_d.rotation.set(S(w) * a * .7 - soco, 0, .04 + S(t * 1.8) * .025); c.position.y = Math.abs(Math.cos(w)) * .06 * m; c.rotation.z += S(w) * .045 * m; c.rotation.x = u * .16; q.cabeca.rotation.set(S(t * 1.8) * .03, S(t * .7) * .25 * (1 - m), 0)
    } else if (this.tipo === 'dragao') { const w = t * (4.2 + m * 2.2), f = S(w) * .42 + .1; q.asa_e.rotation.set(0, -Math.cos(w) * .1, -f); q.asa_d.rotation.set(0, Math.cos(w) * .1, f); c.position.y += -S(w - .4) * .13; c.rotation.x = .04 + m * .1 - u * .1; q.cabeca.rotation.set(S(t * 1.6) * .06 + u * .32, S(t * .8) * .16, 0); q.rabo.rotation.set(S(t * 1.9) * .1, S(t * 1.5) * .24, 0)
    } else if (this.tipo === 'fatuo') { c.position.y += S(t * 2.6) * .12; c.rotation.x = m * .28 + u * .2; c.rotation.z += S(t * 1.9) * .07; q.chama.rotation.set(-m * .3 + S(t * 7) * .05, S(t * 3.1) * .16, S(t * 5.3) * .06); q.chama.scale.y = 1 + S(t * 11) * .05; q.braco_e.rotation.set(-u * 1.5 + S(t * 3) * .12, 0, -.1 + S(t * 3.4) * .18); q.braco_d.rotation.set(-u * 1.5 + S(t * 3 + 1) * .12, 0, .1 - S(t * 3.4 + .8) * .18); if (q.orbita) { q.orbita.rotation.y = t * 2.1; q.orbita.position.y = S(t * 2.2) * .12 } if (q.sol) q.sol.rotation.z = t * .7
    } else { const w = t * (m > .4 ? 13 : 8), f = S(w) * .6 + .12; q.asa_e.rotation.set(0, 0, -f); q.asa_d.rotation.set(0, 0, f); c.position.y += S(t * 2.7) * .14 - S(w - .5) * .05 - u * .45; c.rotation.x = m * .16 + u * .7 }
    this.chao.material.opacity = .35 + Math.sin(t * 3) * .1; const v = this.pct < .995; this.f.visible = this.b.visible = v; if (v) { this.b.scale.set(Math.max(.01, .92 * this.pct), .1, 1); this.b.center.set(.5 / Math.max(.01, this.pct), .5) }
    if (Math.random() < (this.uivo ? .6 : .16 + this.F * .05)) P.solta(this.x + (Math.random() - .5) * .8, .2 + Math.random() * this.alt * .7, this.z + (Math.random() - .5) * .8, { vy: .9, cor: this.uivo ? '#ff7a5a' : this.F > 2 && Math.random() < .4 ? '#ffffff' : this.cor, t: .7, s0: .3, s1: 0, tp: this.tipo === 'ave' ? 1 : 0 })
  }
}
// golpe do espirito visto na tela
export function golpeAliado(fx, q, x, z, t) {
  q.bater(); const c = q.cor
  if (q.tipo === 'fatuo') fx.magia([q.x, q.z], [x, z], q.F > 1 ? 2.8 : 2, 0, ['gelo', 'arcano', 'fogo', 'luz'][q.F], Math.hypot(x - q.x, z - q.z) / Math.max(.1, t))
  else if (q.tipo === 'dragao') { const L = Math.hypot(x - q.x, z - q.z) || 1, a = (x - q.x) / L, b = (z - q.z) / L; fx.dura(t + .15, () => { for (let i = 0; i < 6; i++) P.solta(q.x + a * 1.2, 1.7, q.z + b * 1.2, { vx: a * L / t + (Math.random() - .5) * 3, vz: b * L / t + (Math.random() - .5) * 3, vy: -1.2 / t + Math.random(), cor: (q.F ? TOM[q.F] : ['#b0ffd0', '#4dffa0', '#1fc47a'])[q.F ? 1 + i % 3 : i % 3], t: t + .1, s0: .5, s1: 1.3 }) }); fx.espera(t, () => { fx.explosao(x, z, q.F > 1 ? 3.9 : 3, c, ['#ffffff', c]); Luz.clarao(x, 1.4, z, c, 60, .4) }) }
  else if (q.tipo === 'golem') fx.espera(t, () => { fx.onda(x, z, 2.8, c, .4); fx.marca('racha', x, z, 1.9, c, .8); P.jorro(x, .2, z, 8, 4, { cor: '#c9b08a', tp: 2, t: .5, s0: .5, s1: .9, a: .4 }) })
  else fx.espera(t, () => { fx.onda(x, z, q.tipo === 'lobo' ? 2.4 : 1.9, c, .32, .12, .7); for (let i = 0; i < 6; i++) { const w = i * 1.047 + x, k = q.tipo === 'lobo' ? 2 : 1.5; P.solta(x, .7, z, { vx: Math.sin(w) * k * 5, vz: Math.cos(w) * k * 5, vy: .4, cor: i % 2 ? c : '#ffffff', t: .24, s0: .45, s1: .12, tp: 1 }) } }), fx.espera(t, () => P.jorro(x, .9, z, 7, 4, { cor: [c, '#ffffff'], t: .3, s0: .4, tp: 1, fr: 3 }))
}
