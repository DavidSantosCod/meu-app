import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { rng, MONSTROS, CLASSES, RARIDADES } from './dados.js'

export const M = {} // modelos carregados
const PIVO_TAMPA = [0, .5, -.5649]
const geos = {}, mats = {}, feitos = {}
// Pecas modeladas no Blender (blender/monstros.py)
export function feito(nome, mt = mats.cor) { const f = feitos[nome], g = new T.Group(); if (!f) { console.warn('sem modelo', nome); return g } for (const [geo, m] of f.g) { const o = new T.Mesh(geo, m === 'brilho' ? mats.brilho : mt); o.castShadow = true; g.add(o) } g.position.copy(f.p); return g }
const solto = g => { const n = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k], s = a.itemSize, o = new Float32Array(a.count * s); for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) o[i * s + j] = a.getComponent(i, j); n.setAttribute(k, new T.BufferAttribute(o, s)) } if (g.index) { n.setIndex(g.index.clone()); return n.toNonIndexed() } return n }
export async function carregar(progresso) {
  const L = new GLTFLoader(), p = [0, 0, 0, 0], pesos = [1.56, .57, .52, .25]
  const um = (u, i) => L.loadAsync(u, e => { p[i] = e.total ? e.loaded / e.total : .5; progresso(p.reduce((s, v, k) => s + v * pesos[k], 0) / 2.9) })
  const [cen, h, m, mo] = await Promise.all([um('m/cenario.glb', 0), um('m/homem.glb', 1), um('m/mulher.glb', 2), um('m/monstros.glb', 3)])
  mats.cor = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); mats.brilho = new T.MeshBasicMaterial({ vertexColors: true }); mo.scene.updateMatrixWorld(true)
  mo.scene.traverse(o => { if (o.isMesh) { const no = o.parent.userData?.name?.includes('/') ? o.parent : o; (feitos[no.userData.name] ||= { p: no.position.clone(), g: [] }).g.push([o.geometry, o.material.name]) } })
  cen.scene.updateMatrixWorld(true)
  cen.scene.traverse(o => { if (!o.isMesh) return; const nome = nomeReal(o), g = solto(o.geometry); g.applyMatrix4(o.matrixWorld); const mt = o.material; if (!mats[mt.name]) { mt.map.colorSpace = T.SRGBColorSpace; mats[mt.name] = new T.MeshLambertMaterial({ map: mt.map, name: mt.name }) } geos[nome] = { g, m: mats[mt.name] } })
  M.herois = [h, m].map(g => { g.scene.traverse(o => { if (o.isMesh) o.material = new T.MeshLambertMaterial({ map: o.material.map }) }); const cx = new T.Box3().setFromObject(g.scene, true); prepararClipes(g); return { cena: g.scene, clipes: g.animations, esc: 2.1 / (cx.max.y - cx.min.y), y: cx.min.y } })
}
const nomeReal = o => (o.userData?.name || o.name).replace(/^(vila|dungeon|armas)_?\/?/, '$1/')
function prepararClipes(g) { // mantem o corpo no lugar: quem anda e o jogo
  let hip; g.scene.traverse(o => { if (o.isBone && /Hips$/.test(o.name)) hip = o })
  for (const c of g.animations) for (const t of c.tracks) if (/Hips\.position$/.test(t.name)) for (let i = 0; i < t.values.length; i += 3) { t.values[i] = hip.position.x; t.values[i + 2] = hip.position.z }
}
export const peca = (nome, esc = 1) => { const p = geos[nome]; if (!p) { console.warn('sem modelo', nome); return new T.Group() } const m = new T.Mesh(p.g, p.m); m.scale.setScalar(esc); m.castShadow = true; return m }
export const temPeca = n => !!geos[n]

let texBrilho
function brilho(cor, tam) {
  if (!texBrilho) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); texBrilho = new T.CanvasTexture(c) }
  const s = new T.Sprite(new T.SpriteMaterial({ map: texBrilho, color: cor, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(tam); return s
}
const L = (cor, o = {}) => new T.MeshLambertMaterial({ color: cor, flatShading: true, ...o })
const caixa = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; return b }

export function montarZona(mapa) {
  const mur = [], raiz = new T.Group(), lotes = {}, mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler()
  for (const [n, x, y, z, rot, esc, ey] of mapa.pecas) {
    const p = geos[n]; if (!p) { if (n === 'item/mureta') { const f = feito(n); f.position.set(x, y, z); f.rotation.y = rot; f.updateMatrix(); mur.push(f.children[0].geometry.clone().applyMatrix4(f.matrix)) } else console.warn('sem modelo', n); continue }
    const g = p.g.clone().applyMatrix4(mx.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(0, rot, 0)), new T.Vector3(esc, esc * (ey || 1), esc)))
    const k = p.m.name + Math.floor((x + 200) / 26) + '_' + Math.floor((z + 200) / 26); (lotes[k] ||= { m: p.m, g: [] }).g.push(g)
  }
  for (const l of Object.values(lotes)) { const m = new T.Mesh(mergeGeometries(l.g), l.m); m.castShadow = m.receiveShadow = true; raiz.add(m) }
  if (mur.length) { const m = new T.Mesh(mergeGeometries(mur), mats.cor); m.receiveShadow = true; raiz.add(m) }
  const vivos = []
  if (!mapa.zona) { chao(raiz); galinhas(raiz, vivos); nuvens(raiz, vivos) }
  for (const [x, y, z] of mapa.luzes || []) { const s = brilho(0xff9a3d, 3.4); s.position.set(x, y, z); raiz.add(s); vivos.push(t => s.scale.setScalar(3.2 + Math.sin(t * 9 + x) * .25 + Math.sin(t * 23 + z) * .15)) }
  if (!mapa.zona) for (const [x, z] of [[-23.4, -25.6], [-18.6, -25.6]]) { const s = brilho(0xff9a3d, 3); s.position.set(x, 1.7, z); raiz.add(s) }
  for (const a of mapa.acoes) if (a.portal || a.t === 'descer') {
    const cor = a.portal || 0xffa53a, y = .12, anel = new T.Mesh(new T.TorusGeometry(1.15, .13, 5, 14), new T.MeshBasicMaterial({ color: cor })); anel.rotation.x = -Math.PI / 2; anel.position.set(a.x, y + .06, a.z); raiz.add(anel)
    const d = new T.Mesh(new T.CircleGeometry(1.1, 14), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .4 })); d.rotation.x = -Math.PI / 2; d.position.set(a.x, y + .03, a.z); raiz.add(d)
    const s = brilho(cor, 4.5); s.position.set(a.x, 1, a.z); raiz.add(s); vivos.push(t => { anel.rotation.z = t; s.material.opacity = .65 + Math.sin(t * 2.4) * .2 })
  }
  const baus = mapa.baus.map(b => { const nm = b.bom ? 'dungeon/chest_gold' : 'dungeon/chest', m = new T.Group(), tp = peca(nm + '_tampa'); m.add(peca(nm), tp); tp.position.set(...PIVO_TAMPA); m.userData.tampa = tp; m.scale.setScalar(.95); m.position.set(b.x, .05, b.z); m.rotation.y = b.rot; raiz.add(m); return m })
  return { raiz, vivos, baus, limpar() { raiz.traverse(o => { if (o.isMesh && !Object.values(geos).some(p => p.g === o.geometry)) o.geometry.dispose() }) } }
}
function chao(raiz) {
  const g = new T.PlaneGeometry(130, 130, 118, 118).rotateX(-Math.PI / 2).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3), r = rng(5), k = new T.Color()
  const cam = [[0, 0, -20, -20, 1.9], [0, 0, -9, 11, 1.7], [-3, 3.5, -2, 17, 1.5], [0, 0, 6, 13, 1.3], [0, 0, 8, -13, 1.5], [0, 0, 21, 5, 1.4]]
  const dist = (x, z, [a, b, u, v]) => { const dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) }
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3
    const cx = Math.hypot(x, z) < 5.6 || cam.some(l => dist(x, z, l) < l[4])
    const o = Math.sin(x * .16) * Math.cos(z * .13) * .5 + .5, v = r() * .035
    if (cx) k.setHSL(.1, .5, .6 + v); else k.setHSL(.275 - o * .035, .5, .4 + o * .06 + v)
    for (let j = 0; j < 3; j++) k.toArray(c, (i + j) * 3)
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); const m = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; raiz.add(m)
  const livre = (x, z) => Math.hypot(x, z) > 6.2 && !cam.some(l => dist(x, z, l) < l[4] + .4) && !(x < -10 && z < -10)
  const inst = (geo, mat, n, esc, cores) => { const I = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); for (let i = 0; i < n;) { const x = r() * 74 - 37, z = r() * 74 - 37; if (!livre(x, z)) continue; o.position.set(x, 0, z); o.rotation.y = r() * 6; o.scale.setScalar(esc * (.7 + r() * .7)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); if (cores) I.setColorAt(i, k.set(cores[Math.floor(r() * cores.length)])); i++ } raiz.add(I) }
  const tufo = mergeGeometries([[-.12, .2], [.1, -.25], [0, .1]].map(([x, a], i) => new T.ConeGeometry(.07, .42, 3).rotateZ(a).translate(x, .2, i * .06)))
  inst(tufo, L('#4c9a3a'), 620, 1); inst(new T.IcosahedronGeometry(.1, 0).translate(0, .26, 0), L('#ffffff'), 230, 1, ['#fff4cf', '#ff9ec0', '#ffd95a', '#ffffff', '#b9a7e8'])
}
function galinhas(raiz, vivos) {
  for (let i = 0; i < 5; i++) {
    const g = new T.Group(), b = L(i % 2 ? '#fff6e6' : '#d98b4a'), v = L('#e2523f'), a = L('#f2b03d')
    const c = new T.Mesh(new T.IcosahedronGeometry(.24, 1), b); c.scale.set(.85, .85, 1.15); c.position.y = .33; c.castShadow = true
    const h = new T.Mesh(new T.IcosahedronGeometry(.13, 1), b); h.position.set(0, .6, .2); g.add(c, h, caixa(.04, .1, .12, v, 0, .74, .2), caixa(.06, .05, .1, a, 0, .59, .35), caixa(.03, .2, .03, a, -.08, .1, 0), caixa(.03, .2, .03, a, .08, .1, 0), caixa(.06, .2, .1, b, 0, .5, -.27))
    const o = [[-3, 9], [2, 7], [6, -9], [9, -10], [-7, 12]][i]; let x = o[0], z = o[1], r = i, t0 = 0, anda = false; raiz.add(g)
    vivos.push((t, dt) => { if (t > t0) { t0 = t + 1 + Math.random() * 3; anda = Math.random() < .55; r = Math.hypot(x - o[0], z - o[1]) > 2 ? Math.atan2(o[0] - x, o[1] - z) : Math.random() * 6.28 } if (anda) { x += Math.sin(r) * dt * .8; z += Math.cos(r) * dt * .8 } g.position.set(x, anda ? Math.abs(Math.sin(t * 14)) * .05 : 0, z); g.rotation.y = r; h.position.y = .6 - (!anda && Math.sin(t * 3 + i) > .6 ? .28 : 0); h.position.z = h.position.y < .5 ? .32 : .2 })
  }
}
function nuvens(raiz, vivos) { // sombras de nuvem passando no chao
  const m = new T.MeshBasicMaterial({ color: '#1d4a2c', transparent: true, opacity: .1, depthWrite: false })
  for (let i = 0; i < 4; i++) { const s = new T.Mesh(new T.CircleGeometry(5 + i, 9), m); s.rotation.x = -Math.PI / 2; s.scale.x = 1.6; raiz.add(s); vivos.push(t => s.position.set(((t * .8 + i * 31) % 120) - 60, .06, ((i * 37) % 70) - 35)) }
}

// ---------------------------------------------------------------- Heroi
const osso = (r, n) => { let o; r.traverse(b => { if (b.isBone && b.name.endsWith(n)) o ||= b }); return o }
export class Heroi {
  constructor(genero, classe) {
    const M0 = M.herois[genero], g = this.corpo = clone(M0.cena); this.raiz = new T.Group(); this.classe = classe; g.scale.multiplyScalar(M0.esc); g.position.y = -M0.y * M0.esc; this.raiz.add(g)
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone() } }); this.raiz.updateMatrixWorld(true)
    // Na pose A o polegar aponta para a frente: a lamina tambem.
    const pos = b => b.getWorldPosition(new T.Vector3()), prender = (obj, b, p, quat) => { this.raiz.add(obj); obj.position.copy(p); if (quat) obj.quaternion.copy(quat); this.raiz.updateMatrixWorld(true); b.attach(obj) }
    const mao = (lado, obj, esc) => { const h = osso(g, lado + 'Hand'), f = osso(g, lado + 'ForeArm'), ph = pos(h), d = ph.clone().sub(pos(f)).normalize(), z = d.clone().setZ(0).normalize(), y = new T.Vector3(0, 0, 1), x = new T.Vector3().crossVectors(y, z); obj.scale.setScalar(esc); prender(obj, h, ph.addScaledVector(d, .13), new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))) }
    if (classe === 0) { mao('Right', peca('armas/sword_1handed'), .72); const e = peca('armas/shield_round_color'), h = osso(g, 'LeftForeArm'), p = pos(h).lerp(pos(osso(g, 'LeftHand')), .65); e.scale.setScalar(.92); prender(e, h, p.add(new T.Vector3(.1, .05, .02)), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.8, .55, .2).normalize())) }
    if (classe === 1) { this.arcoMao = feito('item/arco'); mao('Left', this.arcoMao, .92); this.arcoMao.visible = false; const q = peca('armas/quiver'), b = osso(g, 'Spine2') || osso(g, 'Spine1') || osso(g, 'Spine'); q.scale.setScalar(.95); prender(q, b, pos(b).add(new T.Vector3(-.05, .08, -.3)), new T.Quaternion().setFromEuler(new T.Euler(.1, 0, .5))); this.arcoCostas = feito('item/arco'); this.arcoCostas.scale.setScalar(.86); prender(this.arcoCostas, b, pos(b).add(new T.Vector3(.0, .02, -.44)), new T.Quaternion().setFromEuler(new T.Euler(.1, Math.PI, .62))) }
    if (classe === 2) { mao('Right', peca('armas/staff'), .76); const b = osso(g, 'Head'); const ch = feito('item/chapeu'); ch.scale.setScalar(.98); prender(ch, b, new T.Vector3(pos(b).x, 1.79, pos(b).z - .02), new T.Quaternion().setFromEuler(new T.Euler(-.3, 0, 0))) }
    this.mix = new T.AnimationMixer(g); this.ac = {}; for (const c of M0.clipes) this.ac[c.name] = this.mix.clipAction(c); for (const k of ['espada', 'arco', 'magia']) { this.ac[k].setLoop(T.LoopOnce); this.ac[k].clampWhenFinished = true }
    this.atual = 'parado'; this.ac.parado.play(); this.ate = 0; this.t = 0; this.giro = 0; this.x = this.z = this.r = 0; this.vel = 0
  }
  tocar(n, f = .15) { if (n === this.atual) return; const a = this.ac[n]; a.reset().fadeIn(f).play(); this.ac[this.atual].fadeOut(f); this.atual = n }
  atacar(hab) { const c = CLASSES[this.classe], d = c.durAnim, a = this.ac[c.anim]; this.ac[this.atual].fadeOut(.05); a.reset(); a.timeScale = a.getClip().duration / d; a.fadeIn(.05).play(); this.atual = c.anim; this.ate = this.t + d * .92; if (hab && this.classe === 0) this.giro = .5 }
  flash() { this.fl = .14 }
  passo(dt) {
    this.t += dt; if (this.t > this.ate) this.tocar(this.vel > .6 ? 'correr' : 'parado'); if (this.atual === 'correr') this.ac.correr.timeScale = Math.max(.7, this.vel / 5.4)
    if (this.arcoMao) { const at = this.t < this.ate; this.arcoMao.visible = at; this.arcoCostas.visible = !at }
    this.mix.update(dt); this.raiz.position.set(this.x, 0, this.z); this.giro = Math.max(0, this.giro - dt); this.raiz.rotation.y = this.r + (this.giro ? (this.giro / .5) * Math.PI * 4 : 0)
    if (this.fl != null) { this.fl -= dt; const v = this.fl > 0; this.corpo.traverse(o => { if (o.isSkinnedMesh) o.material.emissive.setHex(v ? 0xaa2211 : 0) }); if (!v) this.fl = null }
  }
}

// ---------------------------------------------------------------- Monstros
const gIco = (r, d = 1) => new T.IcosahedronGeometry(r, d)
const PARTES = ['corpo', 'braco_e', 'braco_d', 'pe_e', 'pe_d']
const mBarra = [new T.SpriteMaterial({ color: '#2c1a10', depthTest: false }), new T.SpriteMaterial({ color: '#e84c3d', depthTest: false }), new T.SpriteMaterial({ color: '#c06bff', depthTest: false })]
export class Monstro {
  constructor(id, tipo, nivel, elite) {
    this.id = id; this.tipo = tipo; const b = MONSTROS[tipo]; this.tam = b.tam * (elite ? 1.45 : 1); this.raiz = new T.Group(); this.corpo = new T.Group(); this.mat = mats.cor.clone(); this.pt = {}; for (const p of PARTES) if (feitos[tipo + '/' + p]) this.corpo.add(this.pt[p] = feito(tipo + '/' + p, this.mat)); this.corpo.scale.setScalar(this.tam); this.raiz.add(this.corpo)
    this.alt = { gosma: 1.1, rei: 1.05, cogumelo: 1.35, fantasma: 1.8, golem: 1.95 }[tipo] * this.tam + .25; this.w = b.chefe ? 2.6 : 1.15
    this.f = new T.Sprite(mBarra[0]); this.b = new T.Sprite(mBarra[elite || b.chefe ? 2 : 1]); this.f.scale.set(this.w + .1, .2, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b); this.t = Math.random() * 9; this.x = null;
  }
  estado(x, z, r, v, m, anda) { this.ax = x; this.az = z; this.ar = r; this.anda = anda; this.pct = Math.max(0, v / m); if (this.x == null) { this.x = x; this.z = z; this.r = r } }
  bater() { this.bt = .32 } ferir() { this.fl = .12 }
  passo(dt) {
    this.t += dt; const k = 1 - Math.exp(-12 * dt); this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    // Animacao rigida: so gira e move as partes, nunca estica o modelo.
    const c = this.corpo, s = this.tam, p = this.pt, tt = this.t, an = this.anda; this.bt = Math.max(0, (this.bt || 0) - dt); const bt = Math.sin(this.bt / .32 * Math.PI); this.am = (this.am || 0) + ((an ? 1 : 0) - (this.am || 0)) * k; const m = this.am
    c.rotation.set(bt * (this.tipo === 'golem' ? .12 : .3), 0, 0); c.position.set(0, 0, bt * .5)
    if (this.tipo === 'gosma' || this.tipo === 'rei') { const f = this.tipo === 'rei' ? 4.2 : 6, h = Math.abs(Math.sin(tt * f)); c.position.y = h * (this.tipo === 'rei' ? .28 : .34) * m; c.rotation.x += Math.cos(tt * f * 2) * .1 * m; c.rotation.z = Math.sin(tt * 2) * .035 }
    else if (this.tipo === 'fantasma') { c.position.y = .1 + Math.sin(tt * 2.6) * .1; c.rotation.x += .16 * m; c.rotation.z = Math.sin(tt * 1.7) * .05; for (const [q, l] of [[p.braco_e, -1], [p.braco_d, 1]]) q.rotation.set(Math.sin(tt * 2.6 + l) * .14 - bt * 1.1, 0, 0) }
    else { const f = this.tipo === 'golem' ? 5 : 9, w = Math.sin(tt * f) * m; c.position.y = Math.abs(Math.cos(tt * f)) * .05 * m * s; c.rotation.z = w * .07; const pa = this.tipo === 'golem' ? .32 : .6; p.pe_e.rotation.x = w * pa; p.pe_d.rotation.x = -w * pa; const r = Math.sin(tt * 1.8) * .05; p.braco_e.rotation.set(-w * .5 - bt * 1.5, 0, -r); p.braco_d.rotation.set(w * .5 - bt * 1.5, 0, r) }
    this.raiz.position.set(this.x, 0, this.z); this.raiz.rotation.y = this.r
    const v = this.pct < .999; this.f.visible = this.b.visible = v; if (v) { this.b.scale.set(Math.max(.01, this.w * this.pct), .12, 1); this.b.center.set(.5 / Math.max(.01, this.pct), .5) }
    if (this.fl != null) { this.fl -= dt; const on = this.fl > 0; this.mat.emissive.setHex(on ? 0x888888 : 0); if (!on) this.fl = null }
  }
}

// ---------------------------------------------------------------- Loot e efeitos
export function lootMesh(l) {
  const g = new T.Group(); let o
  if (l.ouro) { o = peca('dungeon/coin_stack_large', l.ouro > 40 ? .42 : .26) } else if (l.pocao) o = feito('item/pocao')
  else { const c = RARIDADES[l.item.q].cor; o = new T.Group(); o.add(l.item.tipo === 'arma' ? (() => { const a = l.item.classe === 1 ? feito('item/arco') : peca(l.item.classe ? 'armas/staff' : 'armas/sword_1handed'); a.scale.setScalar(.55); a.position.y = .55; a.rotation.z = .5; return a })() : l.item.tipo === 'armadura' ? (() => { const a = peca('armas/shield_round_color', .75); a.position.y = .55; return a })() : (() => { const a = feito('item/anel'); a.scale.setScalar(.85); a.position.y = .2; return a })()); const s = brilho(c, 1.1 + l.item.q * .35); s.position.y = .5; s.material.opacity = .6; g.add(s); if (l.item.q > 1) { const f = new T.Mesh(new T.CylinderGeometry(.05, .11, 5, 6, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .4, depthWrite: false })); f.position.y = 2.5; g.add(f) } }
  g.add(o); g.position.set(l.x, 0, l.z); g.userData.o = o; return g
}
export class Efeitos {
  constructor(cena) { this.c = cena; this.l = [] }
  add(o, dur, f) { this.c.add(o); this.l.push({ o, t: 0, dur, f }) }
  passo(dt) { const ant = this.l; this.l = []; const fica = ant.filter(e => { e.t += dt; const k = Math.min(1, e.t / e.dur); e.f(k, e.o, dt); if (k < 1) return true; this.c.remove(e.o); e.fim?.(); return false }); this.l = fica.concat(this.l) }
  estilhaco(x, y, z, cor, n = 8, f = 3) { const m = L(cor); for (let i = 0; i < n; i++) { const o = new T.Mesh(new T.TetrahedronGeometry(.13), m), a = Math.random() * 6.28, v = f * (.5 + Math.random() * .7); let vy = 2 + Math.random() * 3; o.position.set(x, y, z); this.add(o, .55, (k, o, dt) => { vy -= 12 * dt; o.position.x += Math.sin(a) * v * dt; o.position.z += Math.cos(a) * v * dt; o.position.y = Math.max(.05, o.position.y + vy * dt); o.rotation.x += dt * 9; o.scale.setScalar(1 - k * k) }) } }
  corte(x, z, r, raio, volta) { const m = new T.MeshBasicMaterial({ color: '#fff3c4', transparent: true, side: T.DoubleSide, depthWrite: false }), arco = volta ? 6.28 : 2.3, o = new T.Mesh(new T.RingGeometry(raio * .55, raio, 18, 1, -arco / 2, arco), m); o.rotation.set(-Math.PI / 2, 0, r - Math.PI / 2); o.position.set(x, .85, z); this.add(o, volta ? .4 : .2, k => { m.opacity = .75 * (1 - k); o.scale.setScalar(.75 + k * .3) }) }
  flecha(a, b, fim) { const o = new T.Group(), m = L('#8a5a30'); o.add(caixa(.05, .05, .8, m), caixa(.1, .1, .16, L('#dfe6ee'), 0, 0, .45), caixa(.16, .03, .16, L('#f2f2f2'), 0, 0, -.38)); const A = new T.Vector3(a[0], 1.15, a[1]), B = new T.Vector3(b[0], .7, b[1]); o.position.copy(A); o.lookAt(B); const d = A.distanceTo(B); this.add(o, Math.max(.07, d / 30), k => o.position.lerpVectors(A, B, k)); this.l[this.l.length - 1].fim = fim }
  magia(a, b, raio) { const o = brilho(0x6fc4ff, 1.5), n = new T.Mesh(gIco(.2, 0), new T.MeshBasicMaterial({ color: '#dff4ff' })), g = new T.Group(); g.add(o, n); const A = new T.Vector3(a[0], 1.5, a[1]), B = new T.Vector3(b[0], .6, b[1]); this.add(g, Math.max(.08, A.distanceTo(B) / 24), k => { g.position.lerpVectors(A, B, k); n.rotation.x += .4 }); this.l[this.l.length - 1].fim = () => this.explosao(b[0], b[1], raio, '#6fc4ff') }
  explosao(x, z, raio, cor) { const m = new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .55, depthWrite: false }), o = new T.Mesh(gIco(1, 1), m), an = new T.Mesh(new T.RingGeometry(.82, 1, 24), m.clone()); o.position.set(x, .3, z); an.position.set(x, .12, z); an.rotation.x = -Math.PI / 2; this.add(o, .3, k => { o.scale.setScalar(raio * (.3 + .6 * k)); m.opacity = .55 * (1 - k) }); this.add(an, .4, k => { an.scale.setScalar(raio * (.4 + .65 * k)); an.material.opacity = .8 * (1 - k) }); this.estilhaco(x, .6, z, cor, 6, 4) }
  subir(x, z, cor) { const m = new T.MeshBasicMaterial({ color: cor, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), o = new T.Mesh(new T.CylinderGeometry(1, 1, 3.4, 12, 1, true), m); o.position.set(x, 1.7, z); this.add(o, 1, k => { m.opacity = .6 * (1 - k); o.scale.set(1 + k * .3, .3 + k, 1 + k * .3) }) }
}
