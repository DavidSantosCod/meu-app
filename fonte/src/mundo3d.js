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
  folhaItens = await new T.TextureLoader().loadAsync('ui/itens.webp'); folhaItens.colorSpace = T.SRGBColorSpace
  const [cen, h, m, mo] = await Promise.all([um('m/cenario.glb?v=' + VER, 0), um('m/homem.glb?v=' + VER, 1), um('m/mulher.glb?v=' + VER, 2), um('m/monstros.glb?v=' + VER, 3)])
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
  for (const [x, y, z] of mapa.luzes || []) { const cb = chaoBrilho('#ff8a34', 7.5, .42); cb.position.set(x, .07, z); raiz.add(cb); const s = brilho(0xff9a3d, 3.4); s.position.set(x, y, z); raiz.add(s); vivos.push(t => s.scale.setScalar(3.2 + Math.sin(t * 9 + x) * .25 + Math.sin(t * 23 + z) * .15)) }
  if (!mapa.zona) for (const [x, z] of [[-23.4, -25.6], [-18.6, -25.6]]) { const s = brilho(0xff9a3d, 3); s.position.set(x, 1.7, z); raiz.add(s) }
  for (const a of mapa.acoes) if (a.portal || a.t === 'descer') {
    const cor = a.portal || 0xffa53a, y = .12, anel = new T.Mesh(new T.TorusGeometry(1.15, .13, 5, 14), new T.MeshBasicMaterial({ color: cor })); anel.rotation.x = -Math.PI / 2; anel.position.set(a.x, y + .06, a.z); raiz.add(anel)
    const d = new T.Mesh(new T.CircleGeometry(1.1, 14), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .4 })); d.rotation.x = -Math.PI / 2; d.position.set(a.x, y + .03, a.z); raiz.add(d)
    const s = brilho(cor, 4.5); s.position.set(a.x, 1, a.z); raiz.add(s); vivos.push(t => { anel.rotation.z = t; s.material.opacity = .65 + Math.sin(t * 2.4) * .2 })
  }
  const baus = mapa.baus.map(b => { const nm = b.bom ? 'dungeon/chest_gold' : 'dungeon/chest', m = new T.Group(), tp = peca(nm + '_tampa'); m.add(peca(nm), tp); tp.position.set(...PIVO_TAMPA); m.userData.tampa = tp; m.scale.setScalar(.95); m.position.set(b.x, .05, b.z); m.rotation.y = b.rot; raiz.add(m); return m })
  return { raiz, vivos, baus, limpar() { raiz.traverse(o => { if (o.isMesh && !Object.values(geos).some(p => p.g === o.geometry) && o.geometry !== PL) o.geometry.dispose() }) } }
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
const EIXO = .8, V3 = (x, y, z) => new T.Vector3(x, y, z), tq = new T.Quaternion(), tq2 = new T.Quaternion(), tq3 = new T.Quaternion(), tm = new T.Matrix4(), tv = V3(), tv2 = V3(), tv3 = V3()
// Orientacao de uma arma no espaco do heroi (frente = +Z, direita dele = -X). y = eixo comprido, z = lado
const orienta = (y, z) => { const Y = V3(...y).normalize(), Z = V3(...z), X = V3().crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)) }
const POSE = {
  espada: { parado: orienta([-.42, -.5, .76], [0, -.8, -.5]), correr: orienta([-.5, -.34, -.8], [0, -.9, .4]), giro: orienta([-1, .05, .25], [0, -1, 0]) },
  cajado: { parado: orienta([-.06, 1, .1], [0, 0, 1]), correr: orienta([-.12, .86, .5], [0, 0, 1]), ataque: orienta([0, .84, .55], [0, 0, 1]) },
  escudo: { parado: orienta([0, 1, 0], [.72, .05, .7]), correr: orienta([0, 1, -.1], [.85, .05, .5]), ataque: orienta([0, 1, 0], [.6, .05, .8]) },
  arco: { ataque: orienta([.12, 1, 0], [0, 0, 1]) },
}
export class Heroi {
  constructor(genero, classe) {
    const M0 = M.herois[genero], g = this.corpo = clone(M0.cena); this.raiz = new T.Group(); this.eixo = new T.Group(); this.classe = classe; g.scale.multiplyScalar(M0.esc); g.position.y = -M0.y * M0.esc - EIXO; this.eixo.position.y = EIXO; this.eixo.add(g); this.raiz.add(this.eixo)
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone() } }); this.raiz.updateMatrixWorld(true)
    const O = this.o = {}; for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand']) O[n] = osso(g, n)
    const pos = b => b.getWorldPosition(V3()), prender = (obj, b, p, quat) => { this.raiz.add(obj); obj.position.copy(p); if (quat) obj.quaternion.copy(quat); this.raiz.updateMatrixWorld(true); b.attach(obj) }
    this.armas = []
    // A arma segue a palma da mao; a direcao vem da POSE de cada situacao, para nunca cruzar o corpo.
    const mao = (lado, obj, esc, pose) => { const h = O[lado + 'Hand'], f = O[lado + 'ForeArm'], ph = pos(h), d = ph.clone().sub(pos(f)).normalize(), z = d.clone().setZ(0).normalize(), y = V3(0, 0, 1), x = V3().crossVectors(y, z), p = new T.Object3D(); prender(p, h, ph.addScaledVector(d, .13), new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z))); return this.empunhar(obj, p, esc, pose) }
    if (classe === 0) { this.lamina = mao('Right', peca('armas/sword_1handed'), .72, POSE.espada); const p = new T.Object3D(); prender(p, O.LeftForeArm, pos(O.LeftForeArm).lerp(pos(O.LeftHand), .7)); this.empunhar(peca('armas/shield_round_color'), p, .92, POSE.escudo).fora = .1 }
    if (classe === 1) {
      this.arcoMao = mao('Left', feito('item/arco'), .92, POSE.arco); this.arcoMao.obj.visible = false; const q = peca('armas/quiver'), b = O.Spine2 || O.Spine1; q.scale.setScalar(.95); prender(q, b, pos(b).add(V3(-.05, .08, -.3)), new T.Quaternion().setFromEuler(new T.Euler(.1, 0, .5))); this.arcoCostas = feito('item/arco'); this.arcoCostas.scale.setScalar(.86); prender(this.arcoCostas, b, pos(b).add(V3(0, .02, -.44)), new T.Quaternion().setFromEuler(new T.Euler(.1, Math.PI, .62)))
      this.flecha = flechaMesh(); this.flecha.visible = false; this.raiz.add(this.flecha)
    }
    if (classe === 2) { this.cajado = mao('Right', peca('armas/staff'), .76, POSE.cajado); const ch = feito('item/chapeu'); ch.scale.setScalar(.98); prender(ch, O.Head, V3(pos(O.Head).x, 1.79, pos(O.Head).z - .02), new T.Quaternion().setFromEuler(new T.Euler(-.3, 0, 0))); this.gema = brilho(0x7dff9a, .9); this.gema.position.y = 1.02; this.cajado.obj.add(this.gema) }
    this.mix = new T.AnimationMixer(g); this.ac = {}; for (const c of M0.clipes) this.ac[c.name] = this.mix.clipAction(c); for (const k of ['espada', 'arco', 'magia']) { this.ac[k].setLoop(T.LoopOnce); this.ac[k].clampWhenFinished = true }
    this.desvio = M0.desvio ||= this.medir(); this.atual = 'parado'; this.ac.parado.play(); this.ate = 0; this.t = 0; this.giro = 0; this.x = this.z = this.r = 0; this.vel = 0; this.vira = 0; this.pulo = 0; this.fl2 = 0
    const A = this.aura = brilho(0xffffff, 3); A.position.y = .5; A.visible = false; this.raiz.add(A)
  }
  empunhar(obj, pega, esc, pose) { obj.scale.setScalar(esc); this.raiz.add(obj); const a = { obj, pega, pose, q: new T.Quaternion(), k: 1, nova: true }; this.armas.push(a); return a }
  // Descobre para que lado o corpo mira em cada animacao, para corrigir e acertar na frente.
  medir() {
    const d = {}; for (const [k, lado, t] of [['arco', 'Left', .72], ['magia', 'Right', .3]]) { for (const q in this.ac) this.ac[q].stop(); const a = this.ac[k]; a.reset().play(); a.time = a.getClip().duration * t; this.mix.update(0); this.raiz.updateMatrixWorld(true); const h = this.o[lado + 'Hand'].getWorldPosition(V3()), c = (this.o.Spine2 || this.o.Spine1).getWorldPosition(V3()); d[k] = -Math.atan2(h.x - c.x, h.z - c.z) }
    for (const q in this.ac) this.ac[q].stop(); return d
  }
  tocar(n, f = .15) { if (n === this.atual) return; const a = this.ac[n]; a.reset().fadeIn(f).play(); this.ac[this.atual].fadeOut(f); this.atual = n }
  gesto(n, d) { const a = this.ac[n]; this.ac[this.atual].fadeOut(.05); a.reset(); a.timeScale = a.getClip().duration / d; a.fadeIn(.05).play(); this.atual = n; this.ini = this.t; this.ate = this.t + d * .92 }
  atacar(hab = -1) {
    if (this.rola) return; const c = CLASSES[this.classe]; let d = c.durAnim, n = c.anim; if (this.classe === 0 && (hab === 2 || hab === 4)) { n = 'magia'; d = .7 } if (hab > 0) d *= 1.15; this.gesto(n, d)
    if (this.classe === 0 && hab === 0) this.giro = .5; if (this.classe === 0 && hab === 1) this.pulo = .3
  }
  rolar(d = .42) { this.rola = { t: 0, d }; this.ate = 0; this.giro = 0 }
  flash() { this.fl = .14 }
  dobra(b, ang) { // gira um osso em torno do eixo lateral do heroi
    if (!b) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(tq); this.eixo.getWorldQuaternion(tq2); tv.set(1, 0, 0).applyQuaternion(tq2); tq2.setFromAxisAngle(tv, ang); b.quaternion.premultiply(tq.clone().invert().multiply(tq2).multiply(tq)); b.updateMatrixWorld(true)
  }
  passo(dt) {
    this.t += dt; const at = this.t < this.ate, rl = this.rola; if (!at) this.tocar(this.vel > .6 && !rl ? 'correr' : 'parado'); if (this.atual === 'correr') this.ac.correr.timeScale = Math.max(.7, this.vel / 5.4)
    this.mix.update(dt); this.giro = Math.max(0, this.giro - dt); this.pulo = Math.max(0, this.pulo - dt)
    const al = at && this.desvio[this.atual] || 0; this.vira += (al - this.vira) * Math.min(1, dt * 22); this.corpo.rotation.y = this.vira
    this.raiz.position.set(this.x, 0, this.z); this.raiz.rotation.y = this.r + (this.giro ? (this.giro / .5) * Math.PI * 4 : 0); this.eixo.rotation.x = 0; this.eixo.position.y = EIXO + Math.sin(this.pulo / .3 * Math.PI) * .7
    if (rl) {
      rl.t += dt; const k = Math.min(1, rl.t / rl.d), c = Math.min(1, Math.sin(k * Math.PI) * 1.7), o = this.o; this.raiz.updateMatrixWorld(true)
      for (const n of ['Spine', 'Spine1', 'Spine2']) this.dobra(o[n], .42 * c); this.dobra(o.Neck, .45 * c); for (const s of ['Left', 'Right']) { this.dobra(o[s + 'UpLeg'], -1.95 * c); this.dobra(o[s + 'Leg'], 2.15 * c); this.dobra(o[s + 'Arm'], -.75 * c); this.dobra(o[s + 'ForeArm'], -1.1 * c) }
      this.eixo.rotation.x = (k * k * (3 - 2 * k)) * Math.PI * 2; this.eixo.position.y = EIXO - .3 * c + Math.sin(k * Math.PI) * .12; if (k >= 1) { this.rola = null; this.eixo.rotation.x = 0; this.eixo.position.y = EIXO }
    }
    this.raiz.updateMatrixWorld(true); this.raiz.getWorldQuaternion(tq3).invert(); tm.copy(this.raiz.matrixWorld).invert()
    if (this.arcoMao) { this.arcoMao.obj.visible = at && !rl; this.arcoCostas.visible = !at || !!rl }
    for (const a of this.armas) {
      a.pega.getWorldPosition(tv).applyMatrix4(tm); a.pega.getWorldQuaternion(tq).premultiply(tq3)
      const p = a.pose, alvo = rl ? null : this.giro && p.giro ? p.giro : at ? p.ataque : this.atual === 'correr' ? p.correr : p.parado, k = alvo ? 1 : 0; a.k += (k - a.k) * Math.min(1, dt * (k ? 12 : 26)); if (alvo) a.nova ? (a.q.copy(alvo), a.nova = false) : a.q.slerp(alvo, Math.min(1, dt * 16))
      a.obj.quaternion.copy(tq).slerp(a.q, a.k); a.obj.position.copy(tv); if (a.fora) a.obj.position.add(tv2.set(0, 0, a.fora).applyQuaternion(a.obj.quaternion))
    }
    if (this.flecha) { const k = at ? (this.t - this.ini) / (this.ate - this.ini) : 1, v = at && !rl && k > .22 && k < .72 && this.atual === 'arco'; this.flecha.visible = v; if (v) { this.o.RightHand.getWorldPosition(tv).applyMatrix4(tm); tv2.copy(this.arcoMao.obj.position).sub(tv).normalize(); this.flecha.position.copy(tv).addScaledVector(tv2, .42); this.flecha.quaternion.setFromUnitVectors(tv3.set(0, 0, 1), tv2) } }
    if (this.gema) { const f = at ? 1.9 : .85 + Math.sin(this.t * 3) * .08; this.gema.scale.setScalar(this.gema.scale.x + (f - this.gema.scale.x) * .25) }
    this.lastro(dt, at || this.giro > 0)
    if (this.fl != null) { this.fl -= dt; const v = this.fl > 0; this.corpo.traverse(o => { if (o.isSkinnedMesh) o.material.emissive.setHex(v ? 0xaa2211 : 0) }); if (!v) this.fl = null }
    this.estadoFx(dt)
  }
  // Rastro luminoso da espada
  lastro(dt, on) {
    if (!this.lamina) return; const N = 44
    if (!this.ras) { const g = new T.BufferGeometry(), ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 8), 4)); for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); g.setIndex(ix); this.ras = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); this.ras.frustumCulled = false; this.raiz.add(this.ras); this.rp = [] }
    const o = this.lamina.obj; o.updateMatrixWorld(true); if (on) { const n = { h: V3(0, 0, 0).applyMatrix4(o.matrixWorld), a: V3(0, .35, 0).applyMatrix4(o.matrixWorld), b: V3(0, 1.32, 0).applyMatrix4(o.matrixWorld), t: 0 }, u = this.rp[0]; if (u && u.t < .06) for (const k of [.25, .5, .75]) { const m = { h: u.h.clone().lerp(n.h, k), t: u.t * (1 - k) }; for (const q of ['a', 'b']) { const d0 = u[q].clone().sub(u.h), d1 = n[q].clone().sub(n.h), L = d1.length(); m[q] = m.h.clone().addScaledVector(d0.normalize().lerp(d1.normalize(), k).normalize(), L) } this.rp.unshift(m) } this.rp.unshift(n) } this.rp.forEach(p => p.t += dt); this.rp = this.rp.filter(p => p.t < .17).slice(0, N); this.ras.visible = this.rp.length > 1; if (!this.ras.visible) return
    const P = this.ras.geometry.attributes.position, C = this.ras.geometry.attributes.color, q = this.corR || [1, .85, .5]
    for (let i = 0; i < N; i++) { const p = this.rp[Math.min(i, this.rp.length - 1)], k = i < this.rp.length ? (1 - p.t / .17) * .6 : 0; tv.copy(p.a).applyMatrix4(tm); P.setXYZ(i * 2, tv.x, tv.y, tv.z); tv.copy(p.b).applyMatrix4(tm); P.setXYZ(i * 2 + 1, tv.x, tv.y, tv.z); C.setXYZW(i * 2, ...q, k * .15); C.setXYZW(i * 2 + 1, ...q, k) } P.needsUpdate = C.needsUpdate = true
  }
  // bits: 2 barreira, 4 furia/grito. q = raridade da arma
  estado(fl, q) { this.fl2 = fl | 0; if (q !== this.qa) { this.qa = q; this.corR = q ? new T.Color(RARIDADES[q].cor).toArray().map(v => Math.min(1, v * 1.5 + .2)) : null } }
  estadoFx(dt) {
    const b = this.fl2 & 2, f = this.fl2 & 4; if (b && !this.bolha) { this.bolha = new T.Mesh(new T.IcosahedronGeometry(1.3, 3), matBolha()); this.bolha.position.y = 1.05; this.raiz.add(this.bolha) } if (this.bolha) { this.bolha.visible = !!b; this.bolha.material.uniforms.t.value = this.t }
    this.aura.visible = !!f; if (f) { this.aura.material.color.set('#ff7a2a'); this.aura.material.opacity = .4 + Math.sin(this.t * 9) * .1; if (P.on && Math.random() < dt * 26) { const a = Math.random() * 6.28; P.solta(this.x + Math.sin(a) * .6, .1, this.z + Math.cos(a) * .6, { vy: 2.2, cor: '#ff9a3a', t: .7, s0: .28, s1: 0 }) } }
    if (this.qa > 1 && this.armas[0].obj.visible && P.on && Math.random() < dt * 7) { this.armas[0].obj.getWorldPosition(tv); tv2.set(0, .3 + Math.random() * .9, 0).applyQuaternion(this.armas[0].obj.getWorldQuaternion(tq)); P.solta(tv.x + tv2.x, tv.y + tv2.y, tv.z + tv2.z, { vy: .4, cor: RARIDADES[this.qa].cor, t: .7, s0: .2, s1: 0, tp: 1 }) }
  }
}
const matBolha = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec3 n;varying vec3 p;void main(){float f=pow(1.-abs(n.z),2.2);float o=.5+.5*sin(p.y*7.-t*5.);gl_FragColor=vec4(vec3(.42,.5,1.)*(f*1.15+o*.09),1.);}' })

// ---------------------------------------------------------------- Monstros
const PARTES = ['corpo', 'braco_e', 'braco_d', 'pe_e', 'pe_d'], FLUTUA = { fantasma: 1, ceifador: 1 }, PULA = { gosma: 1, rei: 1 }, PESO = { golem: 1, colosso: 1, matriarca: 1 }
const mBarra = [new T.SpriteMaterial({ color: '#2c1a10', depthTest: false }), new T.SpriteMaterial({ color: '#e84c3d', depthTest: false }), new T.SpriteMaterial({ color: '#c06bff', depthTest: false })]
export class Monstro {
  constructor(id, tipo, nivel, elite) {
    this.id = id; this.tipo = tipo; const b = MONSTROS[tipo]; this.tam = b.tam * (elite ? 1.45 : 1); this.raiz = new T.Group(); this.corpo = new T.Group(); this.mat = mats.cor.clone(); this.pt = {}; for (const p of PARTES) if (feitos[tipo + '/' + p]) this.corpo.add(this.pt[p] = feito(tipo + '/' + p, this.mat)); this.corpo.scale.setScalar(this.tam); this.raiz.add(this.corpo)
    this.alt = ({ gosma: 1.1, rei: 1.05, cogumelo: 1.35, fantasma: 1.8, golem: 1.95 }[tipo] || b.alt) * this.tam + .25; this.w = b.chefe ? 2.6 : 1.15; this.st = 0; this.canta = 0
    this.f = new T.Sprite(mBarra[0]); this.b = new T.Sprite(mBarra[elite || b.chefe ? 2 : 1]); this.f.scale.set(this.w + .1, .2, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b); this.t = Math.random() * 9; this.x = null
    const cl = { colosso: ['#ff7a20', 5.5], ceifador: ['#3fd8ff', 5], golem: ['#ffb01f', 2.2], fantasma: ['#6fd8ff', 2.4], rei: ['#a85cff', 5], matriarca: ['#ff6a50', 4.5] }[tipo]; if (cl) { const s = this.luz = chaoBrilho(cl[0], cl[1] * (elite ? 1.4 : 1), .5); this.raiz.add(s) }
  }
  estado(x, z, r, v, m, anda, st = 0) { if (this.x != null && Math.hypot(x - this.x, z - this.z) > 6 && !this.hop) { this.x = x; this.z = z } this.ax = x; this.az = z; this.ar = r; this.anda = anda; this.st = st; this.pct = Math.max(0, v / m); if (this.x == null) { this.x = x; this.z = z; this.r = r } }
  bater() { this.bt = .72 } ferir() { this.fl = .12 } prepara() { this.canta = 1 } pular(t) { this.hop = { t: 0, d: t } }
  passo(dt) {
    const gel = this.st & 1, ton = this.st & 2, chefe = MONSTROS[this.tipo].chefe; if (gel && !chefe) dt *= .0001; else if (gel) dt *= .5
    this.t += dt; const k = 1 - Math.exp(-12 * dt); this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    // Animacao rigida: so gira e move as partes, nunca estica o modelo.
    // bt: 0.72 -> 0.34 recua preparando, depois bate.
    const c = this.corpo, s = this.tam, p = this.pt, tt = this.t, an = this.anda; this.bt = Math.max(0, (this.bt || 0) - dt); const u = this.bt, bt = u > .3 ? -.55 * Math.sin(Math.min(1, (.72 - u) / .36) * Math.PI / 2) : Math.sin(u / .3 * Math.PI) * 1.15; this.am = (this.am || 0) + ((an ? 1 : 0) - (this.am || 0)) * k; const m = this.am
    this.canta = Math.max(0, this.canta - dt); const ca = Math.sin(Math.min(1, this.canta / .8) * Math.PI); let py = 0; if (this.hop) { const h = this.hop; h.t += dt; const q = Math.min(1, h.t / h.d); py = Math.sin(q * Math.PI) * 5; if (q >= 1) this.hop = null }
    c.rotation.set(bt * (PESO[this.tipo] ? .14 : .3), 0, ton ? Math.sin(tt * 14) * .08 : 0); c.position.set(0, py, bt * .45)
    if (PULA[this.tipo]) { const f = this.tipo === 'rei' ? 4.2 : 6, h = Math.abs(Math.sin(tt * f)); c.position.y += h * (this.tipo === 'rei' ? .28 : .34) * m; c.rotation.x += Math.cos(tt * f * 2) * .1 * m - ca * .25; c.rotation.z += Math.sin(tt * 2) * .035 }
    else if (FLUTUA[this.tipo]) { c.position.y += .1 * s + Math.sin(tt * 2.6) * .1; c.rotation.x += .16 * m; c.rotation.z += Math.sin(tt * 1.7) * .05; for (const [q, l] of [[p.braco_e, -1], [p.braco_d, 1]]) q.rotation.set(Math.sin(tt * 2.6 + l) * .1 - bt * 1.1 - ca * 1.3, 0, 0) }
    else { const f = PESO[this.tipo] ? 5 : 9, w = Math.sin(tt * f) * m; c.position.y += Math.abs(Math.cos(tt * f)) * .05 * m * s; c.rotation.z += w * .07; const pa = PESO[this.tipo] ? .32 : .6; p.pe_e.rotation.x = w * pa; p.pe_d.rotation.x = -w * pa; const r = Math.sin(tt * 1.8) * .05; p.braco_e.rotation.set(-w * .5 - bt * 1.5 - ca * 2.1, 0, -r); p.braco_d.rotation.set(w * .5 - bt * 1.5 - ca * 2.1, 0, r) }
    this.raiz.position.set(this.x, 0, this.z); this.raiz.rotation.y = this.r
    const v = this.pct < .999 && !chefe; this.f.visible = this.b.visible = v; if (v) { this.b.scale.set(Math.max(.01, this.w * this.pct), .12, 1); this.b.center.set(.5 / Math.max(.01, this.pct), .5) }
    if (this.fl != null) { this.fl -= Math.max(dt, .016); if (this.fl <= 0) this.fl = null } const em = this.fl != null ? 0x888888 : gel ? 0x2a78c8 : this.st & 4 ? 0x501800 : 0; if (em !== this.em) this.mat.emissive.setHex(this.em = em)
    if (P.on) { if (this.st & 4 && Math.random() < .35) P.solta(this.x + (Math.random() - .5) * this.tam * .7, Math.random() * this.alt * .7, this.z + (Math.random() - .5) * this.tam * .7, { vy: 1.8, cor: Math.random() < .4 ? '#ffd04a' : '#ff6a1f', t: .5, s0: .42 * Math.min(1.8, this.tam), s1: 0 }); if (gel && Math.random() < .12) P.solta(this.x + (Math.random() - .5) * this.tam, Math.random() * this.alt * .8, this.z + (Math.random() - .5) * this.tam, { vy: -.3, cor: '#bff1ff', t: .8, s0: .22, s1: 0, tp: 1 }); if (ton && Math.random() < .25) { const a = tt * 7; P.solta(this.x + Math.sin(a) * .5 * this.tam, this.alt, this.z + Math.cos(a) * .5 * this.tam, { cor: '#ffe15a', t: .35, s0: .32, s1: .1, tp: 1 }) }
      if (this.tipo === 'colosso' && Math.random() < .5) P.solta(this.x + (Math.random() - .5) * .7, 1.75 * s, this.z + (Math.random() - .5) * .7, { vy: 2.4, cor: Math.random() < .5 ? '#ffb52a' : '#ff5a1a', t: .7, s0: .55, s1: 0 }); if (this.tipo === 'ceifador' && Math.random() < .3) P.solta(this.x + (Math.random() - .5) * .8, .5, this.z + (Math.random() - .5) * .8, { vy: .5, cor: '#46dcff', t: .9, s0: .6, s1: 0, a: .5 }) }
  }
}

// ---------------------------------------------------------------- Particulas (um unico desenho para todas)
export const P = {
  on: false, N: 0, i: 0,
  iniciar(cena, n) {
    this.N = n; const g = this.g = new T.BufferGeometry(); this.pos = new Float32Array(n * 3); this.cor = new Float32Array(n * 4); this.dat = new Float32Array(n * 2); this.d = Array.from({ length: n }, () => ({ v: 0 }))
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('cor', new T.BufferAttribute(this.cor, 4)); g.setAttribute('dat', new T.BufferAttribute(this.dat, 2))
    this.mat = new T.ShaderMaterial({ uniforms: { px: { value: 40 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 cor;attribute vec2 dat;varying vec4 c;varying float k;uniform float px;void main(){c=cor;k=dat.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=dat.x*px;}', fragmentShader: `varying vec4 c;varying float k;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;
      if(k<.5){a=smoothstep(1.,0.,r);a*=a;}else if(k<1.5){float s=1.-smoothstep(0.,.16,abs(p.x*p.y)*4.);a=s*smoothstep(1.,.1,r);}else{a=smoothstep(1.,.55,r);}
      vec3 q=c.rgb;if(k<1.5)q+=vec3(.55)*a*a;gl_FragColor=vec4(q*a*c.a,k>1.5?a*c.a:0.);}` })
    this.pts = new T.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 6; cena.add(this.pts); this.on = true
  },
  solta(x, y, z, o) { if (!this.on) return; const i = this.i = (this.i + 1) % this.N, d = this.d[i]; d.v = d.t = o.t || .6; d.vx = o.vx || 0; d.vy = o.vy || 0; d.vz = o.vz || 0; d.g = o.g || 0; d.a = o.a ?? 1; d.s0 = o.s0 ?? .4; d.s1 = o.s1 ?? 0; d.fr = o.fr || 0; this.pos.set([x, y, z], i * 3); K.set(o.cor || '#fff').convertLinearToSRGB(); this.cor.set([K.r, K.g, K.b, d.a], i * 4); this.dat.set([d.s0, o.tp || 0], i * 2) },
  jorro(x, y, z, n, f, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = f * (.35 + Math.random() * .75), e = (o.el ?? .5) * Math.random(); this.solta(x + (o.esp || 0) * (Math.random() - .5), y, z + (o.esp || 0) * (Math.random() - .5), { ...o, cor: Array.isArray(o.cor) ? o.cor[i % o.cor.length] : o.cor, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: f * e + (o.vy || 0), t: (o.t || .6) * (.6 + Math.random() * .6) }) } },
  passo(dt, px) {
    if (!this.on) return; this.mat.uniforms.px.value = px; const q = this.pos, c = this.cor, s = this.dat
    for (let i = 0; i < this.N; i++) { const d = this.d[i]; if (d.v <= 0) continue; d.v -= dt; if (d.v <= 0) { s[i * 2] = 0; c[i * 4 + 3] = 0; continue } const k = 1 - d.v / d.t; d.vy -= d.g * dt; if (d.fr) { const f = Math.exp(-d.fr * dt); d.vx *= f; d.vy *= f; d.vz *= f } q[i * 3] += d.vx * dt; q[i * 3 + 1] = Math.max(.03, q[i * 3 + 1] + d.vy * dt); q[i * 3 + 2] += d.vz * dt; s[i * 2] = d.s0 + (d.s1 - d.s0) * k; c[i * 4 + 3] = d.a * Math.min(1, (1 - k) * 2.2) }
    this.g.attributes.position.needsUpdate = this.g.attributes.cor.needsUpdate = this.g.attributes.dat.needsUpdate = true
  },
}
const K = new T.Color()
// ---------------------------------------------------------------- Luzes: poucas luzes reais, reaproveitadas
export const Luz = {
  l: [], to: [],
  iniciar(cena, n, tochas) { for (let i = 0; i < n; i++) { const p = new T.PointLight('#fff', 0, 9, 1.4); cena.add(p); this.l.push({ p, t: 1, d: 1, f: 0 }) } for (let i = 0; i < tochas; i++) { const p = new T.PointLight('#ff9440', 0, 11, 1.3); cena.add(p); this.to.push({ p }) } },
  clarao(x, y, z, cor, f = 40, d = .4, alc = 9) { const o = this.l.reduce((a, b) => b.t / b.d > a.t / a.d ? b : a, this.l[0]); if (!o) return { p: { position: new T.Vector3() } }; o.p.color.set(cor); o.p.distance = alc; o.p.position.set(x, y, z); o.t = 0; o.d = d; o.f = f; return o },
  passo(dt, t, luzes, x, z) {
    for (const o of this.l) { o.t += dt; const k = Math.min(1, o.t / o.d); o.p.intensity = o.f * (1 - k) * (1 - k) }
    const pr = luzes?.length ? luzes.map(l => [Math.hypot(l[0] - x, l[2] - z), l]).sort((a, b) => a[0] - b[0]) : []
    this.to.forEach((o, i) => { const a = pr[i]?.[0] < 17 ? pr[i][1] : null; if (o.a !== a) { o.k = (o.k ?? 0) - dt * 5; if (o.k <= 0) { o.a = a; o.k = 0; if (a) o.p.position.set(a[0], a[1] - .1, a[2]) } } else o.k = Math.min(1, (o.k || 0) + dt * 4); o.p.intensity = o.a ? 30 * o.k * (.86 + Math.sin(t * 11 + i * 2) * .08 + Math.sin(t * 27 + i) * .06) : 0 })
  },
}

// ---------------------------------------------------------------- Texturas desenhadas dos efeitos
const TX = {}
function tex(n) {
  if (TX[n]) return TX[n]; const c = document.createElement('canvas'), S = 256, h = S / 2; c.width = c.height = S; const x = c.getContext('2d'); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = 'round'
  if (n === 'onda') { const g = x.createRadialGradient(h, h, h * .55, h, h, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.72, 'rgba(255,255,255,.55)'); g.addColorStop(.9, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S) }
  if (n === 'luz') { const g = x.createRadialGradient(h, h, 0, h, h, h); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.4, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, S, S) }
  if (n === 'runa') { x.shadowColor = '#fff'; x.shadowBlur = 10; const C = (r, w) => { x.lineWidth = w; x.beginPath(); x.arc(h, h, r, 0, 7); x.stroke() }; C(116, 6); C(98, 3); C(46, 4); x.lineWidth = 4; for (const o of [0, Math.PI]) { x.beginPath(); for (let i = 0; i < 4; i++) { const a = o + i * 2.0944; x.lineTo(h + Math.sin(a) * 98, h + Math.cos(a) * 98) } x.stroke() } for (let i = 0; i < 12; i++) { x.save(); x.translate(h, h); x.rotate(i * .5236); x.fillRect(-3, -112, 6, 10); if (i % 2) { x.beginPath(); x.arc(0, -72, 7, 0, 7); x.stroke() } x.restore() } }
  if (n === 'racha') { const r = rng(9); for (let i = 0; i < 9; i++) { let a = i * .698 + r() * .3, px = h, py = h; x.lineWidth = 9; for (let k = 0; k < 6; k++) { a += (r() - .5) * .8; const nx = px + Math.sin(a) * 20, ny = py + Math.cos(a) * 20; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; x.lineWidth *= .75 } } }
  return TX[n] = new T.CanvasTexture(c)
}
const PL = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2)
function chao2(n, cor, r, op = 1, norm) { const m = new T.Mesh(PL, new T.MeshBasicMaterial({ map: tex(n), color: cor, transparent: true, opacity: op, depthWrite: false, blending: norm ? T.NormalBlending : T.AdditiveBlending })); m.scale.setScalar(r); m.renderOrder = 3; return m }
const chaoBrilho = (cor, r, op) => { const m = chao2('luz', cor, r / 2, op); m.position.y = .06; return m }
export { chaoBrilho }
function flechaMesh(cor) { const o = new T.Group(), m = L('#8a5a30'); o.add(caixa(.05, .05, .8, m), caixa(.1, .1, .16, L(cor || '#dfe6ee', cor ? { emissive: cor } : {}), 0, 0, .45), caixa(.16, .03, .16, L('#f2f2f2'), 0, 0, -.38)); return o }

// ---------------------------------------------------------------- Loot
let folhaItens
const icone3d = (n, tam) => { const c = folhaItens.clone(); c.repeat.set(1 / 9, 1 / 3); c.offset.set((n % 9) / 9, 1 - (Math.floor(n / 9) + 1) / 3); const s = new T.Sprite(new T.SpriteMaterial({ map: c, transparent: true, alphaTest: .3 })); s.scale.setScalar(tam); return s }
export const ICONE = { gosma: 0, esporo: 1, essencia: 2, runa: 3, ferro: 4, madeira: 5, couro: 6, cristal: 7, estrela: 8, coroa: 9, coracao: 10, nucleo: 11, foice: 12 }
export const iconeItem = i => i.tipo === 'arma' ? 18 + i.classe : i.tipo === 'armadura' ? 21 + i.classe : { anel: 24, amuleto: 25, botas: 26 }[i.tipo]
export function lootMesh(l) {
  const g = new T.Group(); let o; const feixe = (c, a = 5) => { const f = new T.Mesh(new T.CylinderGeometry(.05, .13, a, 6, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending })); f.position.y = a / 2; g.add(f) }
  if (l.ouro) o = peca('dungeon/coin_stack_large', l.ouro > 40 ? .42 : .26); else if (l.pocao) o = feito('item/pocao')
  else if (l.mat) { const tr = ICONE[l.mat] > 8, c = tr ? '#ffb52a' : l.mat === 'cristal' ? '#b76bff' : l.mat === 'estrela' ? '#ffe066' : '#fff0c8'; o = new T.Group(); const s = icone3d(ICONE[l.mat], tr ? 1.15 : .72); s.position.y = tr ? .75 : .5; o.add(s); g.add(chaoBrilho(c, tr ? 3 : 1.5, tr ? .9 : .5)); if (tr) feixe(c, 7) }
  else {
    const c = RARIDADES[l.item.q].cor; o = new T.Group(); let a; if (l.item.tipo === 'arma') { a = l.item.classe === 1 ? feito('item/arco') : peca(l.item.classe ? 'armas/staff' : 'armas/sword_1handed'); a.scale.setScalar(.55); a.position.y = .55; a.rotation.z = .5 } else { a = icone3d(iconeItem(l.item), .95); a.position.y = .62 } o.add(a)
    g.add(chaoBrilho(c, 1.8 + l.item.q * .7, .9)); if (l.item.q > 1) feixe(c, l.item.q > 2 ? 8 : 5)
  }
  g.add(o); g.position.set(l.x, 0, l.z); g.userData.o = o; return g
}

// ---------------------------------------------------------------- Efeitos
const FOGO = ['#ffd24a', '#ff8a1f', '#ff4a12'], GELO = ['#e6fbff', '#8fe0ff', '#4fb4ff'], ARC = ['#cfe4ff', '#6fa8ff', '#9a6bff']
export class Efeitos {
  constructor(cena) { this.c = cena; this.l = []; this.treme = 0 }
  add(o, dur, f, fim) { this.c.add(o); this.l.push({ o, t: 0, dur, f, fim }); return o }
  espera(t, f) { this.l.push({ o: null, t: 0, dur: t, f() {}, fim: f }) }
  limpar() { for (const e of this.l) if (e.o) this.c.remove(e.o); this.l = [] }
  passo(dt) { this.treme = Math.max(0, this.treme - dt * 2.6); const ant = this.l; this.l = []; const fica = ant.filter(e => { e.t += dt; const k = Math.min(1, e.t / e.dur); e.f(k, e.o, dt); if (k < 1) return true; if (e.o) this.c.remove(e.o); e.fim?.(); return false }); this.l = fica.concat(this.l) }
  estilhaco(x, y, z, cor, n = 8, f = 3) { const m = L(cor); for (let i = 0; i < n; i++) { const o = new T.Mesh(gTet, m), a = Math.random() * 6.28, v = f * (.5 + Math.random() * .7); let vy = 2 + Math.random() * 3; o.position.set(x, y, z); this.add(o, .55, (k, o, dt) => { vy -= 12 * dt; o.position.x += Math.sin(a) * v * dt; o.position.z += Math.cos(a) * v * dt; o.position.y = Math.max(.05, o.position.y + vy * dt); o.rotation.x += dt * 9; o.scale.setScalar(1 - k * k) }) } }
  onda(x, z, raio, cor, d = .45, y = .1) { const m = chao2('onda', cor, .1); m.position.set(x, y, z); this.add(m, d, k => { const e = 1 - (1 - k) ** 3; m.scale.setScalar(raio * (.15 + .95 * e)); m.material.opacity = 1 - k * k }) }
  marca(n, x, z, raio, cor, d, gira = 0, norm) { const m = chao2(n, cor, raio, 0, norm); m.position.set(x, .08, z); m.rotation.y = Math.random() * 6; this.add(m, d, (k, o, dt) => { m.material.opacity = Math.min(1, k * 8) * Math.min(1, (1 - k) * 2.5); m.rotation.y += gira * dt }); return m }
  clarao(x, y, z, cor, r = 2, d = .25) { const s = brilho(cor, r); s.position.set(x, y, z); this.add(s, d, k => { s.scale.setScalar(r * (.6 + k * .7)); s.material.opacity = 1 - k }) }
  corte(x, z, r, raio, volta, cor = '#ffe9a8') { // arco com ponta que some
    const n = 26, arco = volta ? 6.28 : 2.5, g = new T.BufferGeometry(), p = [], c = [], ix = [], q = new T.Color(cor); for (let i = 0; i <= n; i++) { const t = i / n, a = -arco / 2 + arco * t, al = volta ? .85 : Math.sin(t * Math.PI) ** .7 * (.35 + .65 * t), w = volta ? .5 : .55 * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .6; p.push(Math.sin(a) * raio * (1 - w), 0, Math.cos(a) * raio * (1 - w), Math.sin(a) * raio, 0, Math.cos(a) * raio); c.push(q.r, q.g, q.b, 0, q.r, q.g, q.b, al); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), o = new T.Mesh(g, m); o.position.set(x, .85, z); this.add(o, volta ? .42 : .22, k => { m.opacity = 1 - k * k; o.rotation.y = r + (volta ? -k * 5 : (k - .5) * -.9); o.scale.setScalar(.82 + k * .22) }, () => g.dispose())
  }
  tiro(o, a, b, v, h0, h1, rastro, fim, arco = 0) { const A = V3(a[0], h0, a[1]), B = V3(b[0], h1, b[1]), d = Math.max(.07, A.distanceTo(B) / v); o.position.copy(A); const ant = A.clone(); return this.add(o, d, (k, _, dt) => { ant.copy(o.position); o.position.lerpVectors(A, B, k); o.position.y += Math.sin(k * Math.PI) * arco; if (ant.distanceToSquared(o.position) > 1e-4) o.lookAt(tv.copy(o.position).multiplyScalar(2).sub(ant)); rastro?.(o.position, ant, k) }, fim) }
  flecha(a, b, fim, cor) { const o = flechaMesh(cor); this.tiro(o, a, b, 30, 1.15, .7, (p, q) => { for (let i = 0; i < 2; i++) P.solta(q.x + (p.x - q.x) * i / 2, p.y, q.z + (p.z - q.z) * i / 2, { cor: cor || '#fff3c8', t: .22, s0: cor ? .5 : .26, s1: 0, a: cor ? .9 : .5 }) }, () => { P.jorro(b[0], .7, b[1], 5, 3, { cor: cor || '#ffe9b0', t: .3, s0: .3, tp: 1 }); fim?.() }) }
  magia(a, b, raio, grande, fogo) { const cs = fogo ? FOGO : ARC, cor = fogo ? '#ff8a2a' : '#6f9cff', g = new T.Group(), n = new T.Mesh(new T.IcosahedronGeometry(grande ? .34 : .2, 0), new T.MeshBasicMaterial({ color: fogo ? '#fff0c0' : '#e6f0ff' })); g.add(brilho(cor, grande ? 2.6 : 1.6), n); const lz = Luz.clarao(a[0], 1.5, a[1], cor, 26, .8, 8); this.tiro(g, a, b, 24, 1.5, .6, p => { n.rotation.x += .4; lz.p.position.copy(p); for (let i = 0; i < 3; i++) P.solta(p.x + (Math.random() - .5) * .3, p.y + (Math.random() - .5) * .3, p.z + (Math.random() - .5) * .3, { cor: cs[i % 3], t: .4, s0: grande ? .6 : .4, s1: 0, vy: .3 }) }, () => this.explosao(b[0], b[1], raio, cor, cs)) }
  explosao(x, z, raio, cor, cs) { this.onda(x, z, raio * 1.1, cor, .45); this.clarao(x, .8, z, cor, raio * 1.7, .28); const l = chaoBrilho(cor, raio * 2.4, 1); l.position.set(x, .07, z); this.add(l, .5, k => l.material.opacity = 1 - k); P.jorro(x, .5, z, Math.round(10 + raio * 6), raio * 2.6, { cor: cs || [cor, '#ffffff'], t: .55, s0: .5, s1: 0, fr: 3, vy: 1 }); P.jorro(x, .4, z, 8, raio * 2.2, { cor: '#ffffff', t: .5, s0: .35, tp: 1, g: 5, vy: 2 }); Luz.clarao(x, 1.4, z, cor, 40 + raio * 14, .45, raio * 2.6 + 3); if (raio > 3) this.treme = Math.max(this.treme, .35) }
  subir(x, z, cor) { const m = new T.MeshBasicMaterial({ color: cor, transparent: true, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending, map: grad() }), o = new T.Mesh(new T.CylinderGeometry(1, 1, 3.2, 18, 1, true), m); o.position.set(x, 1.6, z); this.add(o, .9, k => { m.opacity = 1 - k; o.rotation.y = k * 2 }); this.onda(x, z, 2, cor, .6); for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, r = .3 + Math.random() * .8; P.solta(x + Math.sin(a) * r, Math.random() * .6, z + Math.cos(a) * r, { vy: 2 + Math.random() * 2, cor, t: .9, s0: .34, s1: 0, tp: i % 2 }) } Luz.clarao(x, 1.4, z, cor, 40, .7) }
  raio(a, b, cor = '#9fd0ff') { // relampago em zigue-zague
    const A = V3(a[0], a[2] ?? 1.1, a[1]), B = V3(b[0], b[2] ?? .9, b[1]), n = 9, la = V3(1, 0, -1).normalize(), g = new T.BufferGeometry(); const faz = () => { const p = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, q = A.clone().lerp(B, t), j = i && i < n ? .34 : 0; q.x += (Math.random() - .5) * j * 2; q.y += (Math.random() - .5) * j * 2; q.z += (Math.random() - .5) * j * 2; const w = .1 * (1 - Math.abs(t - .5)); p.push(q.x + la.x * w, q.y + w, q.z + la.z * w, q.x - la.x * w, q.y - w, q.z - la.z * w); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix) }; faz()
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#f2f8ff', transparent: true, side: T.DoubleSide, depthWrite: false })); o.frustumCulled = false; let u = 0; this.add(o, .26, (k, _, dt) => { if ((u += dt) > .05) { u = 0; faz() } o.material.opacity = 1 - k * k }, () => g.dispose()); for (let i = 0; i < 12; i++) { const t = i / 12; tv.lerpVectors(A, B, t); P.solta(tv.x, tv.y, tv.z, { cor, t: .3, s0: .75, s1: .2, a: .7 }) } this.clarao(b[0], 1, b[1], cor, 2.4, .25); Luz.clarao(b[0], 1.5, b[1], cor, 40, .3); P.jorro(b[0], .9, b[1], 7, 5, { cor: '#dcebff', t: .3, s0: .3, tp: 1 })
  }
  espinhos(x, z, raio, n) { const m = L('#a9e8ff', { emissive: '#2a7fc0', transparent: true, opacity: .92 }); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .4, r = raio * (.35 + .65 * Math.random()), h = .7 + Math.random() * .9, o = new T.Mesh(new T.ConeGeometry(.2, h, 5), m); o.position.set(x + Math.sin(a) * r, -h, z + Math.cos(a) * r); o.rotation.set(Math.cos(a) * .35, 0, -Math.sin(a) * .35); const at = r * .04; this.add(o, 1.5 + Math.random() * .4, k => { const t = k * 1.6; o.position.y = h * .42 - h * Math.max(0, 1 - Math.max(0, t - at) * 9) - (k > .8 ? (k - .8) * 5 * h : 0) }) } }
  chuva(x, z, r, n, cor) { for (let i = 0; i < n; i++) this.espera(Math.random() * .3 + .02, () => { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r; this.cai(x + Math.sin(a) * d, z + Math.cos(a) * d, cor) }) }
  cai(x, z, cor) { const o = flechaMesh(cor), A = V3(x + 1.5, 9, z + 1.5), B = V3(x, .35, z); o.position.copy(A); o.lookAt(B); this.add(o, .2, k => { o.position.lerpVectors(A, B, k); P.solta(o.position.x, o.position.y, o.position.z, { cor: cor || '#d8ff9a', t: .2, s0: .35, a: .6 }) }, () => { const f = flechaMesh(cor); f.position.copy(B); f.quaternion.copy(o.quaternion); this.add(f, .6, k => { if (k > .7) f.position.y = .35 - (k - .7) * 2 }); P.jorro(x, .2, z, 4, 3, { cor: '#e6ffb0', t: .3, s0: .28 }) }) }
  // ------------------------------------------------ habilidades por classe
  hab(k, i, r, al, n, x, z) {
    const fx = Math.sin(r), fz = Math.cos(r), a = al[0]
    if (k === 0) {
      if (i === 0) { this.corte(x, z, r, 4.1, 1, '#ffb44a'); this.espera(.12, () => this.corte(x, z, r + 2, 3.5, 1, '#fff0b0')); this.onda(x, z, 4.3, '#ff9a3a', .5); P.jorro(x, .8, z, 26, 9, { cor: FOGO, t: .45, s0: .45, fr: 3, el: .15 }); Luz.clarao(x, 1.5, z, '#ff9a3a', 60, .45) }
      if (i === 1 && a) this.espera(.22, () => { this.marca('racha', a[0], a[1], 3.6, '#ff8a2a', 1.6); this.onda(a[0], a[1], 4, '#ffc060', .5); this.estilhaco(a[0], .3, a[1], '#7d7468', 16, 5); P.jorro(a[0], .2, a[1], 20, 7, { cor: '#c9b08a', tp: 2, t: .7, s0: .7, s1: 1.2, a: .45, fr: 4, el: .3 }); P.jorro(a[0], .3, a[1], 14, 6, { cor: FOGO, t: .6, s0: .45, g: 6, vy: 3 }); Luz.clarao(a[0], 1.2, a[1], '#ff8a2a', 90, .5); this.treme = .7 })
      if (i === 2) { this.subir(x, z, '#ff5a2a'); P.jorro(x, .6, z, 24, 5, { cor: FOGO, t: .7, s0: .6, vy: 2 }) }
      if (i === 4) { for (let q = 0; q < 3; q++) this.espera(q * .13, () => this.onda(x, z, 6 + q * 2, '#ffd24a', .6, .5)); this.clarao(x, 1.4, z, '#ffd24a', 4, .4); Luz.clarao(x, 2, z, '#ffd24a', 70, .6, 13) }
      if (i === 7) { const g = new T.Group(), c = this.meiaLua('#8fe8ff'); g.add(c); this.tiro(g, [x, z], [x + fx * 12, z + fz * 12], 12 / .45, .9, .9, p => { for (let q = 0; q < 4; q++) { const s = (Math.random() - .5) * 2.8; P.solta(p.x + fz * s, .3 + Math.random() * 1.2, p.z - fx * s, { cor: GELO[q % 3], t: .4, s0: .4, s1: 0 }) } }, () => this.clarao(x + fx * 12, .9, z + fz * 12, '#8fe8ff', 2.5)); Luz.clarao(x + fx * 5, 1.4, z + fz * 5, '#7fdcff', 50, .5, 12) }
    } else if (k === 1) {
      if (i === 0) { this.marca('runa', x, z, 1.5, '#b8ff6a', .5, 4); al.forEach((q, j) => this.espera(.06 + (j % 5) * .03, () => this.cai(q[0], q[1], '#9dff5a'))) }
      if (i === 1) this.flecha([x, z], a, () => { this.explosao(a[0], a[1], 3.3, '#ff8a2a', FOGO); this.marca('racha', a[0], a[1], 2.4, '#ff6a1a', 1) }, '#ff9a2a')
      if (i === 2) { const m = this.marca('runa', a[0], a[1], 4.3, '#a6ff5a', 4.4, .6); for (let t = 0; t < 10; t++) this.espera(.15 + t * .4, () => { this.chuva(a[0], a[1], 3.9, 7, '#9dff5a'); Luz.clarao(a[0], 2, a[1], '#9dff5a', 22, .4) }) }
      if (i === 4) { al.forEach(q => this.flecha([x, z], q, null, '#aaff6a')); P.jorro(x, .2, z, 14, 5, { cor: '#d8e8b8', tp: 2, t: .5, s0: .5, s1: .9, a: .4, fr: 4, el: .1 }) }
      if (i === 7) { const b = [x + fx * 13, z + fz * 13]; this.flecha([x, z], b, () => this.espinhos(b[0], b[1], .8, 4), '#8fe8ff'); for (let q = 1; q < 6; q++) this.espera(q * .07, () => { this.espinhos(x + fx * q * 2.2, z + fz * q * 2.2, .7, 3); P.jorro(x + fx * q * 2.2, .4, z + fz * q * 2.2, 5, 2, { cor: GELO, t: .6, s0: .4 }) }); Luz.clarao(x + fx * 6, 1.4, z + fz * 6, '#7fd8ff', 50, .6, 13) }
    } else {
      if (i !== 5) this.marca('runa', x, z, 1.7, i === 1 ? '#ff9a3a' : i === 3 ? '#8fe0ff' : '#8a8aff', .7, 5)
      if (i === 0) this.magia([x, z], a, 4.8, 1)
      if (i === 1) { this.marca('runa', a[0], a[1], 3.9, '#ff6a2a', 1.1, 2); const g = new T.Group(), p = new T.Mesh(new T.IcosahedronGeometry(.75, 0), L('#5a3a34', { emissive: '#a02a08' })); g.add(p, brilho('#ff7a1f', 4.4)); const A = V3(a[0] - 5, 15, a[1] + 2), B = V3(a[0], .3, a[1]); g.position.copy(A); this.espera(.3, () => this.add(g, .55, q => { g.position.lerpVectors(A, B, q * q); p.rotation.x += .2; for (let j = 0; j < 5; j++) P.solta(g.position.x + (Math.random() - .5), g.position.y + (Math.random() - .5), g.position.z + (Math.random() - .5), { cor: FOGO[j % 3], t: .5, s0: 1.1, s1: 0, vy: 1 }) }, () => { this.explosao(a[0], a[1], 4.4, '#ff7a1f', FOGO); this.marca('racha', a[0], a[1], 3.6, '#ff7a1f', 2.4); this.estilhaco(a[0], .5, a[1], '#4a3230', 18, 6); P.jorro(a[0], .4, a[1], 26, 5, { cor: FOGO, t: 1, s0: .8, vy: 3, g: 3 }); P.jorro(a[0], .5, a[1], 12, 4, { cor: '#4a3c3a', tp: 2, t: 1.1, s0: 1, s1: 2, a: .35, fr: 2, vy: 1.4 }); this.treme = 1 })) }
      if (i === 3) { this.onda(x, z, 5.8, '#8fe0ff', .55); this.espinhos(x, z, 5, 26); P.jorro(x, .6, z, 40, 11, { cor: GELO, t: .7, s0: .5, fr: 3, el: .2 }); P.jorro(x, 1, z, 20, 7, { cor: '#ffffff', t: .9, s0: .3, tp: 1, fr: 2 }); Luz.clarao(x, 1.6, z, '#7fd0ff', 90, .6, 12); this.treme = .3 }
      if (i === 4) this.onda(x, z, 5, '#7a7aff', .6)
      if (i === 5) { this.marca('runa', x, z, 2.6, '#7dff8a', 1, 2); this.onda(x, z, 6, '#7dff8a', .7) }
      if (i === 7) { let q = [x + fx * .6, z + fz * .6, 1.6]; al.forEach((b, j) => { const de = q; this.espera(j * .07, () => this.raio(de, [b[0], b[1], .9])); q = [b[0], b[1], .9] }) }
    }
  }
  meiaLua(cor) { const s = new T.Shape(); s.absarc(0, -.6, 1.9, .35, Math.PI - .35, false); s.absarc(0, -1.15, 1.95, Math.PI - .62, .62, true); const m = new T.Mesh(new T.ShapeGeometry(s, 14).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending })), b = brilho(cor, 3); b.material.opacity = .5; const g = new T.Group(); g.add(m, b); return g }
  // ------------------------------------------------ golpes de chefe: area marcada no chao, depois o impacto
  aviso(f, x, z, a, b, r, t, cor) {
    const G = f === 'c' ? new T.CircleGeometry(a, 32) : f === 'a' ? new T.RingGeometry(b, a, 40) : f === 'k' ? new T.CircleGeometry(a, 28, Math.PI / 2 - b, b * 2) : new T.PlaneGeometry(b * 2, a).translate(0, a / 2, 0), g = new T.Group(), mk = o => new T.MeshBasicMaterial({ color: '#ff2f22', transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide }), fundo = new T.Mesh(G, mk(.22)), cheio = new T.Mesh(G, mk(.34)), bd = new T.LineLoop(borda(f, a, b), new T.LineBasicMaterial({ color: '#ffd0a0', transparent: true })); g.add(fundo, cheio, bd); fundo.renderOrder = cheio.renderOrder = 2; bd.renderOrder = 3; cheio.position.z = .01; g.rotation.set(Math.PI / 2, 0, 0, 'YXZ'); g.rotation.order = 'YXZ'; g.rotation.y = r; g.rotation.x = Math.PI / 2; g.position.set(x, .09, z)
    this.add(g, t, k => { if (f === 'l') cheio.scale.set(1, Math.max(.01, k), 1); else if (f !== 'a') cheio.scale.setScalar(Math.max(.01, k)); else cheio.material.opacity = .4 * k; bd.material.opacity = .6 + Math.sin(k * 30) * .3 }, () => { G.dispose(); this.impacto(f, x, z, a, b, r, cor) })
  }
  impacto(f, x, z, a, b, r, cor) {
    const cs = [cor, '#ffffff', cor], fx = Math.sin(r), fz = Math.cos(r)
    if (f === 'c') { this.onda(x, z, a * 1.15, cor, .4); P.jorro(x, .2, z, 8 + a * 4, a * 2.4, { cor: cs, t: .55, s0: .5, fr: 3, vy: 2 }); this.clarao(x, .6, z, cor, a * 1.4); if (a > 2.5) { this.marca('racha', x, z, a, cor, 1.2); this.estilhaco(x, .3, z, '#7d7468', 8, 5) } }
    if (f === 'a') { this.onda(x, z, a, cor, .5); for (let i = 0; i < 40; i++) { const w = i / 40 * 6.28, d = b + (a - b) * Math.random(); P.solta(x + Math.sin(w) * d, .1, z + Math.cos(w) * d, { vy: 4, cor: cs[i % 3], t: .5, s0: .6 }) } }
    if (f === 'k') { this.corteLargo(x, z, r, a, b, cor); for (let i = 0; i < 26; i++) { const w = r + (Math.random() * 2 - 1) * b, d = a * Math.sqrt(Math.random()); P.solta(x + Math.sin(w) * d, .15, z + Math.cos(w) * d, { vy: 2.5, vx: Math.sin(w) * 3, vz: Math.cos(w) * 3, cor: cs[i % 3], t: .5, s0: .55 }) } }
    if (f === 'l') { for (let i = 0; i < 26; i++) { const d = a * i / 26, s = (Math.random() * 2 - 1) * b; P.solta(x + fx * d + fz * s, .1, z + fz * d - fx * s, { vy: 3 + Math.random() * 3, cor: cs[i % 3], t: .55, s0: .7 }) } const m = new T.Mesh(new T.PlaneGeometry(b * 2, a).translate(0, a / 2, 0), new T.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.rotation.order = 'YXZ'; m.rotation.y = r; m.rotation.x = Math.PI / 2; m.position.set(x, .12, z); this.add(m, .3, k => m.material.opacity = .85 * (1 - k)) }
    Luz.clarao(x + (f === 'l' ? fx * 5 : 0), 1.3, z + (f === 'l' ? fz * 5 : 0), cor, 55, .45, 11); this.treme = Math.max(this.treme, f === 'c' && a < 2.5 ? .2 : .55)
  }
  corteLargo(x, z, r, a, b, cor) { const m = new T.Mesh(new T.RingGeometry(a * .35, a, 30, 1, Math.PI / 2 - b, b * 2), new T.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.rotation.order = 'YXZ'; m.rotation.y = r; m.rotation.x = Math.PI / 2; m.position.set(x, .5, z); this.add(m, .32, k => m.material.opacity = .8 * (1 - k)) }
  poca(x, z, r, d, cor) { const m = chao2('luz', cor, r * 1.25, 0), n = chao2('onda', cor, r); m.position.set(x, .07, z); n.position.set(x, .08, z); this.c.add(n); this.add(m, d, k => { const a = Math.min(1, k * 12) * Math.min(1, (1 - k) * 5); m.material.opacity = .95 * a; n.material.opacity = .55 * a; if (Math.random() < .3) { const w = Math.random() * 6.28, q = Math.random() * r; P.solta(x + Math.sin(w) * q, .1, z + Math.cos(w) * q, { vy: 1.4, cor, t: .7, s0: .4, s1: 0 }) } }, () => this.c.remove(n)) }
  surge(x, z, cor) { this.onda(x, z, 2, cor, .5); P.jorro(x, .6, z, 22, 4, { cor: [cor, '#ffffff', '#5a3a7a'], t: .7, s0: .7, fr: 2, vy: 1.5 }); Luz.clarao(x, 1.2, z, cor, 40, .5) }
}
function borda(f, a, b) { const p = []; if (f === 'l') p.push(-b, 0, 0, b, 0, 0, b, a, 0, -b, a, 0); else if (f === 'k') { p.push(0, 0, 0); for (let i = 0; i <= 24; i++) { const w = -b + b * 2 * i / 24; p.push(Math.sin(w) * a, Math.cos(w) * a, 0) } } else for (let i = 0; i < 48; i++) p.push(Math.sin(i / 48 * 6.283) * a, Math.cos(i / 48 * 6.283) * a, 0); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)) }
const gTet = new T.TetrahedronGeometry(.13)
let tGrad; const grad = () => { if (!tGrad) { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#000'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); tGrad = new T.CanvasTexture(c) } return tGrad }
