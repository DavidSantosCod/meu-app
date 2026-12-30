// Espiritos do evocador: modelos feitos por codigo (e o lobo e o dragao de fx), animados sem deformar nada
import * as T from 'three'
import { piso, feito, P, Luz, brilho, chao2, Monstro } from './mundo3d.js'
const mt = (c, e = 0, op = 1) => new T.MeshLambertMaterial({ color: c, emissive: e || 0, flatShading: true, transparent: op < 1, opacity: op }), lz = (c, op = 1) => new T.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op })
const me = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o }
const gota = () => { const g = new T.IcosahedronGeometry(.3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { p.setY(i, y * 2.3); p.setX(i, p.getX(i) * (1 - y * 1.6) + y * y * 1.2); p.setZ(i, p.getZ(i) * (1 - y * 1.6)) } } g.computeVertexNormals(); return g }
const asa = s => { const f = new T.Shape(); f.moveTo(0, .1); f.quadraticCurveTo(.3, .3, .72, .16); f.lineTo(.56, .02); f.lineTo(.5, -.1); f.lineTo(.36, -.08); f.lineTo(.28, -.2); f.lineTo(0, -.14); const g = new T.ExtrudeGeometry(f, { depth: .03, bevelEnabled: false }).rotateX(-Math.PI / 2); if (s < 0) g.scale(-1, 1, 1); return g }
const G = {}, geo = (k, f) => G[k] ||= f()
export const COR_ALI = { lobo: '#6dffc0', fatuo: '#59c4ff', golem: '#9dff8a', ave: '#a8fff0', dragao: '#7dffb8' }
// troca as cores do modelo por um degrade espectral, guardando claro e escuro
const ESP = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#1fa07c', emissiveIntensity: .38 })
const RC = {}, esp = (m, esc, meio, clara) => { const a = new T.Color(esc), b = new T.Color(meio), c = new T.Color(clara), q = new T.Color(); m.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color) return; const k = o.geometry.uuid + meio; if (!RC[k]) { const g = o.geometry.clone(), v = g.attributes.color.clone(); let mn = 9, mx = 0; const L = i => v.getX(i) * .3 + v.getY(i) * .55 + v.getZ(i) * .15; for (let i = 0; i < v.count; i++) { mn = Math.min(mn, L(i)); mx = Math.max(mx, L(i)) } for (let i = 0; i < v.count; i++) { const t = (L(i) - mn) / (mx - mn || 1); t < .5 ? q.lerpColors(a, b, t * 2) : q.lerpColors(b, c, t * 2 - 1); v.setXYZ(i, q.r, q.g, q.b) } g.setAttribute('color', v); RC[k] = g } o.geometry = RC[k]; o.castShadow = true }); return m }
const NOVO = {
  lobo() { const g = new T.Group(), m = esp(feito('fx/lobo', ESP), '#1c8f78', '#58e0b4', '#f0fff8'); m.scale.setScalar(.95); g.add(m); return { g, y: 0, alt: 1.5 } },
  dragao() { const g = new T.Group(), m = esp(feito('fx/dragao', ESP), '#178a6c', '#45dca4', '#f0fff6'); m.scale.setScalar(1.05); g.add(m); return { g, y: 1.5, alt: 3.3 } },
  fatuo() {
    const g = new T.Group(), f = geo('gota', gota), a = me(f, lz('#2f9dff', .85)), b = me(f, lz('#a8f0ff')); a.scale.setScalar(1.15); b.scale.setScalar(.72); b.position.set(0, -.03, .1); a.castShadow = b.castShadow = false; g.add(a, b)
    for (const s of [-1, 1]) { const o = me(geo('olho', () => new T.SphereGeometry(.052, 8, 6).scale(1, 1.5, .6)), lz('#123a78'), s * .09, 0, .31); g.add(o) } const h = brilho('#59c4ff', 1.9); h.material.blending = T.NormalBlending; h.material.opacity = .4; g.add(h); return { g, y: 1.35, alt: 2.2, fl: [a, b] }
  },
  ave() {
    const g = new T.Group(), c = mt('#d8fff6', '#2aa890'), e = mt('#8df5e0', '#1f8f7a'), co = me(geo('av', () => new T.IcosahedronGeometry(.17, 0).scale(.85, .85, 1.9)), c), ca = me(geo('avc', () => new T.IcosahedronGeometry(.12, 0)), c, 0, .08, .34), bi = me(geo('avb', () => new T.ConeGeometry(.04, .14, 4).rotateX(Math.PI / 2)), mt('#ffc84a', '#7a4a10'), 0, .07, .49), ra = me(geo('avr', () => new T.ConeGeometry(.13, .34, 3).rotateX(Math.PI / 2).scale(1.4, .3, 1)), e, 0, .02, -.42), as = [-1, 1].map(s => { const o = me(geo('as' + s, () => asa(s)), e, s * .08, .04, .04); g.add(o); return o })
    for (const s of [-1, 1]) g.add(me(geo('avo', () => new T.SphereGeometry(.025, 6, 5)), lz('#123a40'), s * .075, .11, .42)); g.add(co, ca, bi, ra); return { g, y: 1.4, alt: 1.9, as }
  },
}
const bA = [new T.SpriteMaterial({ color: '#17301f', depthTest: false }), new T.SpriteMaterial({ color: '#7dff8a', depthTest: false })]
export class Aliado {
  constructor(id, tipo) {
    this.id = id; this.tipo = tipo; this.raiz = new T.Group(); this.t = Math.random() * 9; this.x = null; this.nasce = 0; this.cor = COR_ALI[tipo]
    if (tipo === 'golem') { const m = this.m = new Monstro(id, 'golem', 1, 0); m.mat.color.set('#a8ffb0'); m.f.scale.setScalar(0); m.b.scale.setScalar(0); m.f.material = m.b.material = new T.SpriteMaterial({ visible: false }); this.alt = m.alt * .82; this.y = 0; this.corpo = m.corpo } else { const o = NOVO[tipo](); Object.assign(this, { corpo: new T.Group(), y: o.y, alt: o.alt, fl: o.fl, as: o.as }); this.corpo.add(o.g); this.raiz.add(this.corpo) }
    const s = this.chao = chao2('onda', this.cor, tipo === 'dragao' ? 1.6 : tipo === 'golem' ? 1.1 : .7, .6); s.position.y = .07; this.raiz.add(s)
    this.f = new T.Sprite(bA[0]); this.b = new T.Sprite(bA[1]); this.f.scale.set(1.0, .17, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b)
  }
  estado(x, z, r, v, anda, uivo) { if (this.x == null || Math.hypot(x - this.x, z - this.z) > 6) { this.x = x; this.z = z; this.r = r } this.ax = x; this.az = z; this.ar = r; this.pct = v; this.anda = anda; this.uivo = uivo }
  bater() { this.bt = .4; this.m?.bater() } ferir() { this.dor = .18; this.m?.ferir() }
  passo(dt) {
    this.t += dt; this.nasce = Math.min(1, this.nasce + dt * 3.2); const k = 1 - Math.exp(-12 * dt), t = this.t; this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    this.am = (this.am || 0) + ((this.anda ? 1 : 0) - (this.am || 0)) * k; this.bt = Math.max(0, (this.bt || 0) - dt); this.dor = Math.max(0, (this.dor || 0) - dt); const c = this.corpo, m = this.am, u = Math.sin(this.bt / .4 * Math.PI), e = this.nasce * (2 - this.nasce); this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z)
    if (this.m) { const g = this.m; if (!g.raiz.parent) this.raiz.add(g.raiz); g.estado(this.x, this.z, this.r, 1, 1, this.anda, 0); g.x = this.x; g.z = this.z; g.r = this.r; g.passo(dt); g.raiz.position.set(0, 0, 0); g.raiz.scale.setScalar(e * .8) }
    else {
      c.rotation.set(0, this.r, this.dor ? Math.sin(t * 60) * .12 : 0, 'YXZ'); c.scale.setScalar(e); c.position.set(Math.sin(this.r) * u * .5, this.y, Math.cos(this.r) * u * .5)
      if (this.tipo === 'lobo') { c.position.y = Math.abs(Math.sin(t * 9)) * .22 * m; c.rotation.x = Math.cos(t * 9) * .14 * m - u * .25 } else if (this.tipo === 'dragao') { c.position.y += Math.sin(t * 2.4) * .22; c.rotation.x = Math.sin(t * 2.4 + 1) * .07 - u * .3 } else if (this.tipo === 'fatuo') { c.position.y += Math.sin(t * 3) * .14; c.rotation.x = m * .18; const q = 1 + Math.sin(t * 11) * .06; this.fl[0].scale.set(1.15, 1.15 * q, 1.15) } else { c.position.y += Math.sin(t * 5) * .16; c.rotation.x = m * .15 + u * .7; const f = Math.sin(t * 15) * .7; this.as[0].rotation.z = -f; this.as[1].rotation.z = f }
    }
    this.chao.material.opacity = .35 + Math.sin(t * 3) * .1; const v = this.pct < .995; this.f.visible = this.b.visible = v; if (v) { this.b.scale.set(Math.max(.01, .92 * this.pct), .1, 1); this.b.center.set(.5 / Math.max(.01, this.pct), .5) }
    if (Math.random() < (this.uivo ? .6 : .16)) P.solta(this.x + (Math.random() - .5) * .8, .2 + Math.random() * this.alt * .7, this.z + (Math.random() - .5) * .8, { vy: .9, cor: this.uivo ? '#ff7a5a' : this.cor, t: .7, s0: .3, s1: 0, tp: this.tipo === 'ave' ? 1 : 0 })
  }
}
// golpe do espirito visto na tela
export function golpeAliado(fx, q, x, z, t) {
  q.bater(); const c = q.cor
  if (q.tipo === 'fatuo') fx.magia([q.x, q.z], [x, z], 1, 0, 'gelo', Math.hypot(x - q.x, z - q.z) / Math.max(.1, t))
  else if (q.tipo === 'dragao') { const L = Math.hypot(x - q.x, z - q.z) || 1, a = (x - q.x) / L, b = (z - q.z) / L; fx.dura(t + .15, () => { for (let i = 0; i < 6; i++) P.solta(q.x + a * 1.2, 1.7, q.z + b * 1.2, { vx: a * L / t + (Math.random() - .5) * 3, vz: b * L / t + (Math.random() - .5) * 3, vy: -1.2 / t + Math.random(), cor: ['#b0ffd0', '#4dffa0', '#1fc47a'][i % 3], t: t + .1, s0: .5, s1: 1.3 }) }); fx.espera(t, () => { fx.explosao(x, z, 3, '#4dffa0', ['#eafff2', '#4dffa0']); Luz.clarao(x, 1.4, z, '#4dffa0', 60, .4) }) }
  else if (q.tipo === 'golem') fx.espera(t, () => { fx.onda(x, z, 2, '#b8ff9a', .35); fx.marca('racha', x, z, 1.5, '#9dff8a', .8); P.jorro(x, .2, z, 8, 4, { cor: '#c9b08a', tp: 2, t: .5, s0: .5, s1: .9, a: .4 }) })
  else fx.espera(t, () => P.jorro(x, .9, z, 7, 4, { cor: [c, '#ffffff'], t: .3, s0: .4, tp: 1, fr: 3 }))
}
