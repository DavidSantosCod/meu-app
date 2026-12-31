// Espiritos do evocador: modelos feitos por codigo (e o lobo e o dragao de fx), animados sem deformar nada
import * as T from 'three'
import { piso, feito, P, Luz, brilho, chao2, Monstro } from './mundo3d.js'
const mt = (c, e = 0, op = 1) => new T.MeshLambertMaterial({ color: c, emissive: e || 0, flatShading: true, transparent: op < 1, opacity: op }), lz = (c, op = 1) => new T.MeshBasicMaterial({ color: c, transparent: op < 1, opacity: op })
const me = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o }
const gota = () => { const g = new T.IcosahedronGeometry(.3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y > 0) { p.setY(i, y * 2.3); p.setX(i, p.getX(i) * (1 - y * 1.6) + y * y * 1.2); p.setZ(i, p.getZ(i) * (1 - y * 1.6)) } } g.computeVertexNormals(); return g }
const asa = s => { const f = new T.Shape(); f.moveTo(0, .1); f.quadraticCurveTo(.3, .3, .72, .16); f.lineTo(.56, .02); f.lineTo(.5, -.1); f.lineTo(.36, -.08); f.lineTo(.28, -.2); f.lineTo(0, -.14); const g = new T.ExtrudeGeometry(f, { depth: .03, bevelEnabled: false }).rotateX(-Math.PI / 2); if (s < 0) g.scale(-1, 1, 1); return g }
const G = {}, geo = (k, f) => G[k] ||= f()
// ---- as quatro formas de cada espirito: [escura, media, clara, brilho]
const TOM = [['#1c8f78', '#58e0b4', '#f0fff8', '#6dffc0'], ['#2a5fb0', '#7fc4ff', '#ffffff', '#7fc8ff'], ['#4a2aa0', '#a682ff', '#fbf0ff', '#b48aff'], ['#b06a12', '#ffcf5a', '#fffbe6', '#ffd45a']]
const FOGO = [['#2f9dff', '#a8f0ff', '#59c4ff'], ['#7a4aff', '#e0c8ff', '#a582ff'], ['#ff2f6a', '#ffd0dc', '#ff6a8a'], ['#ff9a1e', '#fff6b0', '#ffc24a']]
const PENA = [['#d8fff6', '#8df5e0', '#2aa890'], ['#eaf4ff', '#6fb4ff', '#2a62b8'], ['#f6eaff', '#a874f0', '#5a2ab0'], ['#fff3b0', '#ff7a2a', '#c23a10']]
const PEDRA = [0, ['#22406e', '#5f93cf', '#e8f6ff'], ['#3c2470', '#8d6bd0', '#f8eaff'], ['#8a5a1c', '#e8b84a', '#fffbe0']]
export const TAM_FORMA = [1, 1.1, 1.22, 1.36]
const lasca = () => geo('lasca', () => new T.ConeGeometry(.5, 1, 5).translate(0, .5, 0)), anel = () => geo('anel', () => new T.TorusGeometry(1, .07, 6, 30))
const cristal = (g, c, x, y, z, r, h, rx = 0, rz = 0) => { const o = me(lasca(), mt(c[1], c[0]), x, y, z); o.scale.set(r, h, r); o.rotation.set(rx, 0, rz); g.add(o); return o }
const aro = (g, cor, x, y, z, r, rx = 0) => { const o = me(anel(), lz(cor), x, y, z); o.scale.setScalar(r); o.rotation.x = rx; o.castShadow = false; g.add(o); return o }
const orbes = (n, cor, r, y, z = 0) => ({ l: Array.from({ length: n }, () => { const s = brilho(cor, .55); s.material.blending = T.NormalBlending; return s }), r, y, z })
// enfeites de cada forma: pecas novas presas ao corpo, sem mexer no modelo
const ENF = {
  lobo(g, f, c, o) {
    if (f > 0) { cristal(g, c, 0, .78, .62, .13, .26, 2.2); for (const s of [-1, 1]) cristal(g, c, s * .19, 1, .3, .16, .36, -.35, -s * .75) }
    if (f > 1) { [[.12, .34], [-.14, .42], [-.4, .38], [-.64, .3], [-.86, .22]].forEach(([z, h]) => cristal(g, c, 0, 1.04, z, .17, h, -.5)); cristal(g, c, 0, 1.12, .86, .1, .26, .5) }
    if (f > 2) { aro(g, '#fff2b0', 0, 1.55, .72, .24, 1.35); o.orb = orbes(4, c[3], .95, .8) }
  },
  dragao(g, f, c, o) {
    if (f > 0) for (const s of [-1, 1]) cristal(g, c, s * .16, 1.38, 1.7, .13, .55, -1, -s * .35)
    if (f > 1) [[.95, .34], [.62, .4], [-.55, .42], [-.9, .4], [-1.25, .34], [-1.6, .3], [-1.95, .24]].forEach(([z, h]) => cristal(g, c, 0, z > .5 ? 1.46 : 1.14, z, .2, h, -.45))
    if (f > 2) { aro(g, '#fff2b0', 0, 1.85, 1.72, .36, 1.35); o.orb = orbes(5, c[3], 1.7, 1.1) }
  },
  golem(g, f, c, o, alt) {
    const h = alt; if (f > 0) for (const s of [-1, 1]) { cristal(g, c, s * h * .3, h * .74, .05, .34, .62, .1, -s * .5); cristal(g, c, s * h * .37, h * .7, -.16, .26, .44, -.3, -s * .95) }
    if (f > 1) { [[0, 1.25], [-.34, 1], [.34, 1]].forEach(([x, k]) => cristal(g, c, x, h * .62, -.42, .34, k, -.42, -x * 1.3)); cristal(g, c, 0, h * .97, .1, .2, .42, .15) }
    if (f > 2) { aro(g, '#fff2b0', 0, h * 1.3, 0, .42, Math.PI / 2); o.orb = orbes(4, c[3], 1.25, h * .5) }
  },
}
export const COR_ALI = { lobo: '#6dffc0', fatuo: '#59c4ff', golem: '#9dff8a', ave: '#a8fff0', dragao: '#7dffb8' }
// troca as cores do modelo por um degrade espectral, guardando claro e escuro
const ESP = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: '#1fa07c', emissiveIntensity: .38 })
const EM = {}, matEsp = F => F ? EM[F] ||= Object.assign(ESP.clone(), { emissive: new T.Color(TOM[F][0]) }) : ESP
const RC = {}, esp = (m, esc, meio, clara) => { const a = new T.Color(esc), b = new T.Color(meio), c = new T.Color(clara), q = new T.Color(); m.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color) return; const k = o.geometry.uuid + meio; if (!RC[k]) { const g = o.geometry.clone(), v = g.attributes.color.clone(); let mn = 9, mx = 0; const L = i => v.getX(i) * .3 + v.getY(i) * .55 + v.getZ(i) * .15; for (let i = 0; i < v.count; i++) { mn = Math.min(mn, L(i)); mx = Math.max(mx, L(i)) } for (let i = 0; i < v.count; i++) { const t = (L(i) - mn) / (mx - mn || 1); t < .5 ? q.lerpColors(a, b, t * 2) : q.lerpColors(b, c, t * 2 - 1); v.setXYZ(i, q.r, q.g, q.b) } g.setAttribute('color', v); RC[k] = g } o.geometry = RC[k]; o.castShadow = true }); return m }
const NOVO = {
  lobo(F) { const g = new T.Group(), c = TOM[F], m = esp(feito('fx/lobo', matEsp(F)), c[0], c[1], c[2]), o = { g, y: 0, alt: F > 2 ? 1.75 : 1.5, cor: c[3] }; g.add(m); ENF.lobo(g, F, c, o); g.scale.setScalar(.95); return o },
  dragao(F) { const g = new T.Group(), c = TOM[F], m = esp(feito('fx/dragao', matEsp(F)), c[0], c[1], c[2]), o = { g, y: 1.5, alt: 3.3, cor: c[3] }; g.add(m); ENF.dragao(g, F, c, o); g.scale.setScalar(1.05); return o },
  fatuo(F) {
    const C = FOGO[F], g = new T.Group(), f = geo('gota', gota), a = me(f, lz(C[0], .85)), b = me(f, lz(C[1])); a.scale.setScalar(1.15); b.scale.setScalar(.72); b.position.set(0, -.03, .1); a.castShadow = b.castShadow = false; g.add(a, b)
    for (const s of [-1, 1]) { const o = me(geo('olho', () => new T.SphereGeometry(.052, 8, 6).scale(1, 1.5, .6)), lz('#123a78'), s * .09, 0, .31); g.add(o) } const h = brilho(C[2], 1.9 + F * .3); h.material.blending = T.NormalBlending; h.material.opacity = .4; g.add(h); const o = { g, y: 1.35, alt: 2.2 + F * .1, fl: [a, b], cor: C[2], gira: [] }
    if (F > 0) { const r = new T.Group(); for (let i = 0; i < 1 + F; i++) { const w = i / (1 + F) * 6.283, q = me(f, lz(C[0], .9), Math.sin(w) * .62, 0, Math.cos(w) * .62), q2 = me(f, lz(C[1]), Math.sin(w) * .62, -.01, Math.cos(w) * .62); q.scale.setScalar(.38); q2.scale.setScalar(.22); q.castShadow = q2.castShadow = false; r.add(q, q2) } g.add(r); o.gira.push([r, 2.2]) }
    if (F > 1) for (const [x, k] of [[0, .5], [-.17, .36], [.17, .36]]) { const q = me(geo('coroaf', () => new T.ConeGeometry(.09, .4, 5).translate(0, .2, 0)), lz(C[1]), x, .3, .06); q.scale.y = k * 2; q.rotation.z = -x * 2.4; q.castShadow = false; g.add(q) }
    if (F > 2) { const r = new T.Group(); for (let i = 0; i < 10; i++) { const q = me(geo('raiof', () => new T.ConeGeometry(.075, .34, 4).translate(0, .62, 0)), lz(i % 2 ? '#fff6b0' : '#ffb02a')); q.rotation.z = i / 10 * 6.283; q.scale.y = i % 2 ? 1 : 1.12; q.castShadow = false; r.add(q) } r.position.z = -.16; r.add(Object.assign(me(anel(), lz('#ffd45a')), { castShadow: false })); r.children.at(-1).scale.setScalar(.54); g.add(r); o.roda = r } return o
  },
  ave(F) {
    const C = PENA[F], g = new T.Group(), c = mt(C[0], C[2]), e = mt(C[1], F ? C[2] : '#1f8f7a'), co = me(geo('av', () => new T.IcosahedronGeometry(.17, 0).scale(.85, .85, 1.9)), c), ca = me(geo('avc', () => new T.IcosahedronGeometry(.12, 0)), c, 0, .08, .34), bi = me(geo('avb', () => new T.ConeGeometry(.04, .14, 4).rotateX(Math.PI / 2)), mt('#ffc84a', '#7a4a10'), 0, .07, .49), ra = me(geo('avr', () => new T.ConeGeometry(.13, .34, 3).rotateX(Math.PI / 2).scale(1.4, .3, 1)), e, 0, .02, -.42), as = [-1, 1].map(s => { const o = me(geo('as' + s, () => asa(s)), e, s * .08, .04, .04); if (F > 1) { const q = me(geo('as' + s, () => asa(s)), c, 0, .035, -.12); q.scale.setScalar(.66); o.add(q) } o.scale.setScalar(1 + F * .1); g.add(o); return o })
    for (const s of [-1, 1]) g.add(me(geo('avo', () => new T.SphereGeometry(.025, 6, 5)), lz('#123a40'), s * .075, .11, .42)); g.add(co, ca, bi, ra); const o = { g, y: 1.4, alt: 1.9, as, cor: F ? C[1] : null }
    if (F > 0) for (const s of F > 1 ? [-1, 0, 1] : [0]) { const q = me(geo('avr', () => null), F > 1 ? c : e, s * .13, .01, -.62); q.scale.set(.6, 1, 1.5); q.rotation.y = s * .32; g.add(q) }
    if (F > 1) for (const [z, r] of [[.32, -.5], [.24, -.8], [.16, -1.1]]) { const q = me(geo('avp', () => new T.ConeGeometry(.035, .22, 4).translate(0, .11, 0)), e, 0, .16, z); q.rotation.x = r; g.add(q) }
    if (F > 2) { const h = brilho('#ffb03a', 1.7); h.material.blending = T.NormalBlending; h.material.opacity = .45; g.add(h); aro(g, '#fff2b0', 0, .36, .34, .13, 1.4) } return o
  },
}
const bA = [new T.SpriteMaterial({ color: '#17301f', depthTest: false }), new T.SpriteMaterial({ color: '#7dff8a', depthTest: false })]
export class Aliado {
  constructor(id, tipo, F = 0) { // F: forma, de 0 a 3
    this.id = id; this.tipo = tipo; this.raiz = new T.Group(); this.t = Math.random() * 9; this.x = null; this.nasce = 0; this.cor = COR_ALI[tipo]; this.F = F; const K = this.K = TAM_FORMA[F]
    if (tipo === 'golem') { const m = this.m = new Monstro(id, 'golem', 1, 0); if (F) { m.mat.color.set('#ffffff'); esp(m.corpo, ...PEDRA[F]) } else m.mat.color.set('#a8ffb0'); m.f.scale.setScalar(0); m.b.scale.setScalar(0); m.f.material = m.b.material = new T.SpriteMaterial({ visible: false }); this.alt = m.alt * .82; this.y = 0; this.corpo = m.corpo; if (F) { this.cor = TOM[F][3]; const g = new T.Group(); g.scale.setScalar(1 / m.tam); m.corpo.add(g); ENF.golem(g, F, TOM[F], this, m.alt - .25) } this.alt *= K } else { const o = NOVO[tipo](F); if (F && o.cor) this.cor = o.cor; o.g.scale.multiplyScalar(K); o.alt = o.y + (o.alt - o.y) * K; if (F > 2 && (tipo === 'lobo' || tipo === 'dragao')) this.orb = o.orb; this.gira = o.gira; this.roda = o.roda; Object.assign(this, { corpo: new T.Group(), y: o.y, alt: o.alt, fl: o.fl, as: o.as }); this.corpo.add(o.g); this.raiz.add(this.corpo) }
    if (this.orb) { const q = this.orbg = new T.Group(); q.add(...this.orb.l); this.raiz.add(q) } const s = this.chao = chao2('onda', this.cor, (tipo === 'dragao' ? 1.6 : tipo === 'golem' ? 1.1   : .7) * K, .6); s.position.y = .07; this.raiz.add(s)
    this.f = new T.Sprite(bA[0]); this.b = new T.Sprite(bA[1]); this.f.scale.set(1.0, .17, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b)
  }
  estado(x, z, r, v, anda, uivo) { if (this.x == null || Math.hypot(x - this.x, z - this.z) > 6) { this.x = x; this.z = z; this.r = r } this.ax = x; this.az = z; this.ar = r; this.pct = v; this.anda = anda; this.uivo = uivo }
  bater() { this.bt = .4; this.m?.bater() } ferir() { this.dor = .18; this.m?.ferir() }
  passo(dt) {
    this.t += dt; this.nasce = Math.min(1, this.nasce + dt * 3.2); const k = 1 - Math.exp(-12 * dt), t = this.t; this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    this.am = (this.am || 0) + ((this.anda ? 1 : 0) - (this.am || 0)) * k; this.bt = Math.max(0, (this.bt || 0) - dt); this.dor = Math.max(0, (this.dor || 0) - dt); const c = this.corpo, m = this.am, u = Math.sin(this.bt / .4 * Math.PI), e = this.nasce * (2 - this.nasce); this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z)
    if (this.m) { const g = this.m; if (!g.raiz.parent) this.raiz.add(g.raiz); g.estado(this.x, this.z, this.r, 1, 1, this.anda, 0); g.x = this.x; g.z = this.z; g.r = this.r; g.passo(dt); g.raiz.position.set(0, 0, 0); g.raiz.scale.setScalar(e * .8 * this.K) }
    else {
      c.rotation.set(0, this.r, this.dor ? Math.sin(t * 60) * .12 : 0, 'YXZ'); c.scale.setScalar(e); c.position.set(Math.sin(this.r) * u * .5, this.y, Math.cos(this.r) * u * .5)
      if (this.tipo === 'lobo') { c.position.y = Math.abs(Math.sin(t * 9)) * .22 * m; c.rotation.x = Math.cos(t * 9) * .14 * m - u * .25 } else if (this.tipo === 'dragao') { c.position.y += Math.sin(t * 2.4) * .22; c.rotation.x = Math.sin(t * 2.4 + 1) * .07 - u * .3 } else if (this.tipo === 'fatuo') { c.position.y += Math.sin(t * 3) * .14; c.rotation.x = m * .18; const q = 1 + Math.sin(t * 11) * .06; this.fl[0].scale.set(1.15, 1.15 * q, 1.15) } else { c.position.y += Math.sin(t * 5) * .16; c.rotation.x = m * .15 + u * .7; const f = Math.sin(t * 15) * .7; this.as[0].rotation.z = -f; this.as[1].rotation.z = f }
    }
    if (this.orb) this.orb.l.forEach((q, i) => { const w = t * 1.5 + i * 6.283 / this.orb.l.length, R = this.orb.r * this.K; q.position.set(Math.sin(w) * R, this.y + (this.orb.y + Math.sin(t * 2 + i * 2) * .22) * this.K, Math.cos(w) * R) }); if (this.gira) for (const [g, v] of this.gira) g.rotation.y = t * v; if (this.roda) this.roda.rotation.z = t * .8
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
