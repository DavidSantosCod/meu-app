import { vestirCeu, campoCeu, paleta } from './celestial.js'
import { CAPAS, capaDoSet } from './capas.js'
import { tabuleta, flamula, calcamento } from './tabuletas.js'
import { escudoDe, TEM_ESCUDO } from './escudos.js'
import { armaDe, EST_NOVAS, FORMAS_N } from './armas.js'
import { chapeuDoSet, TEM_CHAPEU, COBRE } from './chapeus.js'
import { cartum } from './cartum.js'
import { COREO, poses } from './coreo.js'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { trilhas, LIM, pisoDe } from './mapa.js'
import { PETS, rng, MONSTROS, CLASSES, RARIDADES, HAB, ELEM, MATERIAIS, REGIOES, formaDe, visual , habDe, FORMAS, SETS_NOVOS } from './dados.js'

export const M = {} // modelos carregados
const simples = g => { if (g.index) g = g.toNonIndexed(); const n = new T.BufferGeometry(), p = g.attributes.position, c = g.attributes.color, P = new Float32Array(p.count * 3), C = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { P.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3); C.set([c.getX(i), c.getY(i), c.getZ(i)], i * 3) } n.setAttribute('position', new T.BufferAttribute(P, 3)); n.setAttribute('color', new T.BufferAttribute(C, 3)); return n }
const LIN = Float32Array.from({ length: 256 }, (_, i) => { const v = i / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 })
// Le o pacote compactado dos modelos da v3 (empacotar_v3.mjs)
async function lerPacote(u) { let b = await (await fetch(u)).arrayBuffer(); const h = new Uint8Array(b, 0, 2); if (h[0] === 0x1f && h[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const n = new DataView(b).getUint32(0, true), idx = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), base = Math.ceil((n + 4) / 4) * 4
  for (const [nome, p, gs] of idx) feitos[nome] = { p: new T.Vector3(...p), g: gs.map(([off, N, br]) => { const q = new Int16Array(b, base + off, N * 3), c = new Uint8Array(b, base + off + N * 6, N * 3), P = new Float32Array(N * 3), C = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) { P[i] = q[i] / 4096; C[i] = LIN[c[i]] } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); return [g, br ? 'brilho' : 'cor'] }) } }
const PIVO_TAMPA = [0, .5, -.5649]
const geos = {}, mats = {}, feitos = {}
// Pecas modeladas no Blender (blender/monstros.py)
export function feito(nome, mt = mats.cor) { const f = feitos[nome], g = new T.Group(); if (!f) { const [, a, e] = nome.match(/^arma\/([a-z]+)_([a-z]+)$/) || []; if (EST_NOVAS.includes(e) && FORMAS_N.includes(a)) return armaDe(a, e); console.warn('sem modelo', nome); return g } for (const [geo, m] of f.g) { const o = new T.Mesh(geo, m === 'brilho' ? mats.brilho : mt); o.castShadow = true; g.add(o) } g.position.copy(f.p); return g }
const solto = g => { const n = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k], s = a.itemSize, o = new Float32Array(a.count * s); for (let i = 0; i < a.count; i++) for (let j = 0; j < s; j++) o[i * s + j] = a.getComponent(i, j); n.setAttribute(k, new T.BufferAttribute(o, s)) } if (g.index) { n.setIndex(g.index.clone()); return n.toNonIndexed() } return n }
export async function carregar(progresso) {
  const L = new GLTFLoader(), p = [0, 0, 0, 0], pesos = [1.56, .57, .52, .25]
  const um = (u, i) => L.loadAsync(u, e => { p[i] = e.total ? e.loaded / e.total : .5; progresso(p.reduce((s, v, k) => s + v * pesos[k], 0) / 2.9) })
for (const [f, g] of [['itens', [9, 3]], ['itens2', [9, 3]], ['equip', [22, 8]], ['conj', [10, 9]], ['chap', [9, 2]], ['armas', [9, 11]], ['itens3', [4, 3]], ['itens4', [1, 1]]]) { const t = await new T.TextureLoader().loadAsync('ui/' + f + '.webp').catch(() => null); if (t) { t.colorSpace = T.SRGBColorSpace; folhas[f] = { t, g } } }
  const [cen, h, m, mo] = await Promise.all([um('m/cenario.glb?v=' + VER, 0), um('m/homem.glb?v=' + VER, 1), um('m/mulher.glb?v=' + VER, 2), um('m/monstros.glb?v=' + VER, 3), lerPacote('m/v3.bin?v=' + VER)])
  mats.cor = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }); mats.brilho = new T.MeshBasicMaterial({ vertexColors: true }); mo.scene.updateMatrixWorld(true)
  mo.scene.traverse(o => { if (o.isMesh) { const no = o.parent.userData?.name?.includes('/') ? o.parent : o; (feitos[no.userData.name] ||= { p: no.position.clone(), g: [] }).g.push([o.geometry, o.material.name]) } })
  cen.scene.updateMatrixWorld(true)
  cen.scene.traverse(o => { if (!o.isMesh) return; const nome = nomeReal(o), g = solto(o.geometry); g.applyMatrix4(o.matrixWorld); const mt = o.material; if (!mats[mt.name]) { mt.map.colorSpace = T.SRGBColorSpace; mats[mt.name] = new T.MeshLambertMaterial({ map: mt.map, name: mt.name }) } geos[nome] = { g, m: mats[mt.name] } })
  M.herois = [h, m].map(g => { g.scene.traverse(o => { if (o.isMesh) o.material = new T.MeshLambertMaterial({ map: o.material.map }) }); const cx = new T.Box3().setFromObject(g.scene, true); prepararClipes(g); return { cena: g.scene, clipes: g.animations, esc: 2.1 / (cx.max.y - cx.min.y), y: cx.min.y } })
}
// ---- Skins de corpo inteiro (skin/): set completo troca o modelo todo. Chave: set_classe_genero
export const SKINS = Object.fromEntries('dragao gosma bosque magma espectro solar astral geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split(' ').flatMap(s => [[s + '_0', 1], [s + '_1', 1]]))
const skins = {}; let aoSkin = () => {}; export const quandoSkin = f => { aoSkin = f }
// textura mais nitida de longe e um pouco mais clara
const nitido = m => {
  m.map.anisotropy = 8; const pbr = m.isMeshStandardMaterial; m.color.setScalar(pbr ? 1.22 : 1.18)
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', T.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -1.4 )')); if (pbr) s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n{ float lu = dot(diffuseColor.rgb, vec3(.3, .59, .11)); diffuseColor.rgb = max(vec3(0.), mix(vec3(lu), diffuseColor.rgb, 1.18 + .12 * metalnessFactor)) * (1. + .25 * metalnessFactor); metalnessFactor *= .8; }').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular = min(reflectedLight.directSpecular * mix(.05, .16, metalnessFactor), vec3(mix(.1, .3, metalnessFactor))); reflectedLight.indirectSpecular = min(mix(max(reflectedLight.indirectSpecular * .8 - .06, vec3(0.)), reflectedLight.indirectSpecular * 1.1, metalnessFactor), vec3(1.1));').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * texture2D( roughnessMap, vRoughnessMapUv ).r * .9;') } // o vermelho do mapa de materiais e a luz propria: joias, lava, runas
  m.customProgramCacheKey = () => pbr ? 'pele-pbr' : 'pele'
}
// O que o metal reflete: ceu claro, janelas de luz e chao escuro. So os materiais fisicos (skins) usam.
let ceuRef; export function ambiente() {
  if (ceuRef) return ceuRef; const W = 128, H = 64, d = new Uint16Array(W * H * 4), f = T.DataUtils.toHalfFloat, sv = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  const G = [[-1, [.1, .085, .07]], [-.25, [.2, .165, .12]], [-.03, [.42, .36, .26]], [.06, [.95, .84, .66]], [.35, [.5, .56, .66]], [1, [.42, .52, .7]]] // do chao ao alto
  const L = [[2.75, .5, .15, 6], [-.4, .4, .14, 6], [-2, .7, .16, 5], [1.1, 1.2, .1, 7]] // janelas de luz: direcao, altura, tamanho, forca. longe da camera (0.8), senao vira nevoa
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = Math.sin((y + .5) / H * Math.PI - Math.PI / 2), a = (x + .5) / W * Math.PI * 2 - Math.PI; let k = 0; while (k < G.length - 2 && h > G[k + 1][0]) k++; const t = sv(G[k][0], G[k + 1][0], h), c = [0, 1, 2].map(i => G[k][1][i] * (1 - t) + G[k + 1][1][i] * t)
    for (const [la, lh, r, p] of L) { const da = Math.atan2(Math.sin(a - la), Math.cos(a - la)) * Math.cos(lh), q = p * (1 - sv(r * .6, r * 1.5, Math.hypot(da, Math.asin(h) - lh))); c[0] += q; c[1] += q * .95; c[2] += q * .84 }
    const o = (y * W + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = f(c[i]); d[o + 3] = f(1)
  }
  ceuRef = new T.DataTexture(d, W, H, T.RGBAFormat, T.HalfFloatType); ceuRef.minFilter = ceuRef.magFilter = T.LinearFilter; ceuRef.mapping = T.EquirectangularReflectionMapping; ceuRef.needsUpdate = true; return ceuRef
}
const chaveSkin = (s, c, g) => `${s}_${g}`
export function skinDe(s, c, g) { // devolve o corpo se ja carregou; senao comeca a carregar e avisa quando chegar
  const k = chaveSkin(s, c, g); if (!SKINS[k]) return null; if (skins[k]) return skins[k].cena ? skins[k] : null; const b = M.herois[g]; skins[k] = {}
  new GLTFLoader().loadAsync(`m/skin_${k}.glb?v=${VER}`).then(m => { m.scene.traverse(o => { if (o.isMesh) { const mt = o.material, r = mt.roughnessMap; o.material = r ? new T.MeshStandardMaterial({ map: mt.map, roughnessMap: r, metalnessMap: r, roughness: 1, metalness: 1 }) : new T.MeshLambertMaterial({ map: mt.map }) } }); skins[k] = { cena: m.scene, clipes: b.clipes, esc: b.esc, y: b.y }; aoSkin(k) }).catch(() => { delete skins[k] }); return null
}
// Mago com conjunto completo: corpo do conjunto, mas com o rosto e o cabelo do heroi e o chapeu de mago do conjunto.
const pesoCabeca = (m, re) => { const g = m.geometry, J = g.attributes.skinIndex, W = g.attributes.skinWeight, ok = m.skeleton.bones.map(b => re.test(b.name)); return i => { let s = 0, t = 0; for (let k = 0; k < 4; k++) { const w = W.getComponent(i, k); t += w; if (ok[J.getComponent(i, k)]) s += w } return s / (t || 1) } }
const malhaDe = c => { let m; c.traverse(o => { if (o.isSkinnedMesh) m ||= o }); return m }
function recorta(m, re, dentro) { const g = m.geometry, p = pesoCabeca(m, re), ix = g.index.array, o = []; for (let i = 0; i < ix.length; i += 3) if ((p(ix[i]) + p(ix[i + 1]) + p(ix[i + 2]) > 1.5) === dentro) o.push(ix[i], ix[i + 1], ix[i + 2]); return o }
const rostos = []
export function rostoDe(g) { // a cabeca do heroi vira uma peca solta, nas medidas do jogo, para prender no osso
  if (rostos[g]) return rostos[g]; const H = M.herois[g], c = clone(H.cena), m = malhaDe(c), r = new T.Group(); c.scale.multiplyScalar(H.esc); c.position.y = -H.y * H.esc; r.add(c); r.updateMatrixWorld(true); m.skeleton.update(); const ix = recorta(m, /(Head|Neck)/, true), mapa = new Map(), pos = [], uv = [], nx = [], v = new T.Vector3(), U = m.geometry.attributes.uv
  for (const i of ix) { let k = mapa.get(i); if (k == null) { k = mapa.size; mapa.set(i, k); m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z); uv.push(U.getX(i), U.getY(i)) } nx.push(k) }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(nx); q.computeVertexNormals(); q.computeBoundingBox(); const topo = q.boundingBox.max.y; let sx = 0, sz = 0, n = 0, l0 = 9, l1 = -9; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] > topo - .32) { sx += pos[i]; sz += pos[i + 2]; n++; l0 = Math.min(l0, pos[i]); l1 = Math.max(l1, pos[i]) }
  return rostos[g] = { q, mat: m.material, topo, x: sx / n, z: sz / n, larg: l1 - l0 }
}
// O chapeu assenta na linha da testa (alta na frente, baixa na nuca), e o cabelo que ficaria por cima dela e recolhido para dentro da copa
export const TILT = -.2, encaixaChapeu = (ch, r) => { ch.position.set(-.005, r.topo - .315, .004); ch.rotation.x = TILT }, sobs = {}
export function sobChapeu(g, modo) {
  const k = g + (modo || ''); if (sobs[k]) return sobs[k]; const r = rostoDe(g), q = r.q.clone(), p = q.attributes.position, c = Math.cos(TILT), s = Math.sin(TILT), sv = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  for (let i = 0; i < p.count; i++) { let x = p.getX(i) + .005, Y = p.getY(i) - r.topo + .315, Z = p.getZ(i) - .004, y = Y * c + Z * s, z = -Y * s + Z * c; const d = Math.hypot(x / .325, z / .345), tr = modo ? sv(.12, -.02, z) : 0, lim = Math.max(sv(-.09, -.02, y), tr); if (d > 1 && lim) { const e = 1 - lim + lim / d; x *= e; z *= e } if (y > .05) y = .05 + (y - .05) * .25; Y = y * c - z * s; Z = y * s + z * c; p.setXYZ(i, x - .005, Y + r.topo - .315, Z + .004) }
  q.computeVertexNormals(); return sobs[k] = q
}
const nomeReal = o => (o.userData?.name || o.name).replace(/^(vila|dungeon|armas)_?\/?/, '$1/')
function prepararClipes(g) { // mantem o corpo no lugar: quem anda e o jogo
  let hip; g.scene.traverse(o => { if (o.isBone && /Hips$/.test(o.name)) hip = o })
  for (const c of g.animations) for (const t of c.tracks) if (/Hips\.position$/.test(t.name)) for (let i = 0; i < t.values.length; i += 3) { t.values[i] = hip.position.x; t.values[i + 2] = hip.position.z }
}
export const peca = (nome, esc = 1) => { const p = geos[nome]; if (!p) { console.warn('sem modelo', nome); return new T.Group() } const m = new T.Mesh(p.g, p.m); m.scale.setScalar(esc); m.castShadow = true; return m }
export const temPeca = n => !!geos[n]

let texBrilho
const halo = (cor, tam) => { const s = brilho(cor, tam); s.material.blending = T.NormalBlending; return s } // cor de verdade mesmo em chao claro
function brilho(cor, tam) {
  if (!texBrilho) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); texBrilho = new T.CanvasTexture(c) }
  const s = new T.Sprite(new T.SpriteMaterial({ map: texBrilho, color: cor, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.setScalar(tam); return s
}
const L = (cor, o = {}) => new T.MeshLambertMaterial({ color: cor, flatShading: true, ...o })
const caixa = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; return b }

let mundoFixo // a vila e as regioes nao mudam: monta uma vez e reaproveita ao voltar das dungeons
export const piso = { y: () => 0 } // altura do piso (pontes); todo boneco pergunta aqui
export function montarZona(mapa) {
  piso.y = mapa.pontes ? (x, z) => pisoDe(mapa, x, z) : () => 0
  const pronto = !mapa.zona && mundoFixo, fixo = pronto ? mundoFixo : new T.Group(), raiz = new T.Group(), lotes = {}, mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler()
  if (!pronto) for (const [n, x, y, z, rot, esc, ey] of mapa.pecas) {
    const p = geos[n]; if (!p) { const F = feitos[n]; if (!F) { console.warn('sem modelo', n); continue } mx.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(0, rot, 0)), new T.Vector3(esc || 1, esc || 1, esc || 1)); for (const [gg, m] of F.g) { const k = m + Math.floor((x + 200) / 26) + '_' + Math.floor((z + 200) / 26); (lotes[k] ||= { m: mats[m], g: [], b: m === 'brilho' }).g.push(simples(gg).translate(F.p.x, F.p.y, F.p.z).applyMatrix4(mx)) } continue }
    const g = p.g.clone().applyMatrix4(mx.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(0, rot, 0)), new T.Vector3(esc, esc * (ey || 1), esc)))
    const k = p.m.name + Math.floor((x + 200) / 26) + '_' + Math.floor((z + 200) / 26); (lotes[k] ||= { m: p.m, g: [] }).g.push(g)
  }
  for (const l of Object.values(lotes)) { const m = new T.Mesh(mergeGeometries(l.g), l.m); m.castShadow = m.receiveShadow = !l.b; fixo.add(m) } raiz.add(fixo)
  const vivos = []
  if (!mapa.zona) { if (!pronto) { chao(fixo, mapa); setores(fixo, mapa); mundoFixo = fixo } raiz.userData.agua = fixo.userData.agua; galinhas(raiz, vivos); nuvens(raiz, vivos) }
  for (const [x, y, z] of mapa.luzes || []) { const cl = { bosque: '#b8ff7a', gelo: '#6fd0ff', templo: '#ffd98a' }[mapa.tema?.id] || '#ff8a34', cb = chaoBrilho(cl, 7.5, .42); cb.position.set(x, .07, z); raiz.add(cb); const s = brilho(cl, 3.4); s.position.set(x, y, z); raiz.add(s); vivos.push(t => s.scale.setScalar(3.2 + Math.sin(t * 9 + x) * .25 + Math.sin(t * 23 + z) * .15)) }
  for (const [x, z, cor, tam, y, pulsa] of mapa.brilhos || []) { const s = brilho(cor, tam); s.position.set(x, y, z); raiz.add(s); if (pulsa) { const e = s.scale.x; vivos.push(t => s.scale.setScalar(e * (1 + .12 * Math.sin(t * 2.3 + tam)))) } }
  for (const a of mapa.acoes) if (a.portal || a.t === 'descer') {
    const cor = a.portal || 0xffa53a, y = .12, anel = new T.Mesh(new T.TorusGeometry(1.15, .13, 5, 14), new T.MeshBasicMaterial({ color: cor })); anel.rotation.x = -Math.PI / 2; anel.position.set(a.x, y + .06, a.z); raiz.add(anel)
    const d = new T.Mesh(new T.CircleGeometry(1.1, 14), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .4 })); d.rotation.x = -Math.PI / 2; d.position.set(a.x, y + .03, a.z); raiz.add(d)
    const s = brilho(cor, 4.5); s.position.set(a.x, 1, a.z); raiz.add(s); vivos.push(t => { anel.rotation.z = t; s.material.opacity = .65 + Math.sin(t * 2.4) * .2 })
  }
  if (!mapa.zona) vivos.push(...(fixo.userData.vento || []))
  raiz.userData.agua && vivos.push(t => raiz.userData.agua.uniforms.t.value = t)
  const baus = mapa.baus.map(b => { const nm = b.bom ? 'dungeon/chest_gold' : 'dungeon/chest', m = new T.Group(), tp = peca(nm + '_tampa'); m.add(peca(nm), tp); tp.position.set(...PIVO_TAMPA); m.userData.tampa = tp; m.scale.setScalar(.95); m.position.set(b.x, .05, b.z); m.rotation.y = b.rot; raiz.add(m); return m })
  return { raiz, vivos, baus, limpar() { if (!mapa.zona) raiz.remove(fixo); raiz.traverse(o => { if (o.isMesh && !Object.values(geos).some(p => p.g === o.geometry) && o.geometry !== PL) o.geometry.dispose() }) } }
}
const CH = { vila: [.275, .5, .43], bosque: [.31, .48, .32], praia: [.115, .62, .72], picos: [.57, .45, .9], queimada: [.03, .16, .24], pantano: [.24, .26, .25], ilhas: [.12, .62, .74], cristal: [.74, .34, .7], ossos: [.09, .52, .58] }
// piso de pedra, tabuleta de guilda no canto de dentro (perto da praca) e flamula no de fora
function setores(raiz, mapa) {
  const SQ = Math.SQRT1_2, r = rng(3), ld = (raiz.userData.vento = []); const em = (o, u, v) => { o.position.set((u + v) * SQ, 0, (v - u) * SQ); o.rotation.y = Math.PI / 4; raiz.add(o) }
  for (const [i, s] of (mapa.setores || []).entries()) {
    const m = calcamento(s.w + 1.6, s.h + 1.6, r, s.cor); em(m, s.u, s.v); m.position.y = .035; m.receiveShadow = true
    const d = Math.sign(s.u), cima = s.v < 0, ui = d * (s.dentro || 2.95), vi = cima ? s.v + s.h / 2 - .2 : s.v - s.h / 2 + .4, t = tabuleta(s.simb, s.nome, d); em(t.o, ui, vi); t.o.scale.setScalar(1.08); mapa.blocos.push([(ui + vi) * SQ, (vi - ui) * SQ, .3]); ld.push(q => { t.b.rotation.z = Math.sin(q * 1.3 + i * 1.7) * .035; t.b.rotation.x = Math.sin(q * .9 + i) * .03 - .3 })
    for (const [u, v] of [[s.u + d * (s.w / 2 - .1), s.v - s.h / 2 + .3], [s.u - d * (s.w / 2 - 1.2), s.v - s.h / 2 + .1]].slice(0, cima ? 2 : 1)) { const f = flamula(s.forte); em(f.o, u, v); mapa.blocos.push([(u + v) * SQ, (v - u) * SQ, .2]); ld.push(q => f.vento(q, i * 2 + u)) }
  }
}
function chao(raiz, mapa) {
  const TAM = LIM * 2 + 8, N = Math.round(TAM * .73), g = new T.PlaneGeometry(TAM, TAM, N, N).rotateX(-Math.PI / 2).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 3), r = rng(5), k = new T.Color()
  const cam = trilhas
  const dist = (x, z, [a, b, u, v]) => { const dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) }
  // os biomas se misturam: a fronteira e torta e a cor de cada pedaco e a media das regioes em volta (ate uns 14 m)
  const TR = { picos: [.57, .25, .78], queimada: [.04, .2, .34], pantano: [.09, .24, .36], cristal: [.78, .3, .84], ossos: [.1, .55, .72] }, cr = {}, ct = {}, areia = new T.Color('#c9a86a'), lama = new T.Color('#5f5238'), q = new T.Color(); for (const g in CH) { cr[g] = new T.Color().setHSL(...CH[g]); ct[g] = new T.Color().setHSL(...(TR[g] || [.1, .5, .6])) }
  const torto = (x, z) => [x + 5 * Math.sin(z * .11 + x * .04) + 2.6 * Math.sin(z * .33 + 1), z + 5 * Math.sin(x * .1 - z * .05 + 2) + 2.6 * Math.sin(x * .29)], aneis = [[4, .8], [8, .55], [13, .3]].flatMap(([d, w], k) => Array.from({ length: 8 }, (_, i) => [Math.sin(i * .785 + k * .4) * d, Math.cos(i * .785 + k * .4) * d, w]))
  const peso = (x, z, rg) => { if (rg === 'vila') return null; const [u, w] = torto(x, z), v = (a, b) => { const g = mapa.regiao(a, b); return g === 'vila' ? rg : g }, g0 = v(u, w); if (g0 === rg && [[13, 0], [-13, 0], [0, 13], [0, -13], [9, 9], [-9, 9], [9, -9], [-9, -9]].every(([a, b]) => v(u + a, w + b) === g0)) return null; const P = { [g0]: 1 }; let t = 1; for (const [a, b, k] of aneis) { const g = v(u + a, w + b); P[g] = (P[g] || 0) + k; t += k } for (const g in P) P[g] /= t; return P }
  const media = (T0, P, rg) => { if (!P) return k.copy(T0[rg]); k.setRGB(0, 0, 0); for (const g in P) { k.r += T0[g].r * P[g]; k.g += T0[g].g * P[g]; k.b += T0[g].b * P[g] } return k }
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3, o = Math.sin(x * .16) * Math.cos(z * .13) * .5 + .5, v = r() * .035, rg = mapa.regiao(x, z), P = peso(x, z, rg)
    let dt = 9; for (const l of cam) dt = Math.min(dt, dist(x, z, l) - l[4]); const pr = Math.hypot(x, z), an = mapa.anel(x, z), tr = Math.max(0, Math.min(1, 1 - Math.max(dt, 0) / 1.5)); dt = pr < 10 ? 1 : tr
    if (pr < 10.6 && pr > 9.7 && tr < .5) k.setHSL(.09, .36, .5 + v)
    else { q.copy(media(ct, P, rg)); media(cr, P, rg); k.offsetHSL(-o * .02, 0, o * .05 + v); if (dt > 0) k.lerp(q.offsetHSL(0, 0, v), dt) }
    if (an > 30.8 && an < 35.4 && rg !== 'picos') k.lerp(areia, .55)
    else if (an > 36 && [[2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]].some(([a, b]) => mapa.fundo(x + a, z + b))) k.lerp(x > 72 && z < Math.abs(x) - 6 ? lama : areia, .5)
    for (let j = 0; j < 3; j++) { k.toArray(c, (i + j) * 3); if (mapa.fundo(p.getX(i + j), p.getZ(i + j)) || Math.max(Math.abs(p.getX(i + j)), Math.abs(p.getZ(i + j))) > LIM + 1) p.setY(i + j, -.85) }
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals()
  { // em 36 pedacos, para desenhar so o que aparece
    const mt = new T.MeshLambertMaterial({ vertexColors: true }), Q = Array.from({ length: 36 }, () => []); for (let i = 0; i < p.count; i += 3) Q[Math.min(5, Math.floor((p.getX(i) / TAM + .5) * 6)) + 6 * Math.min(5, Math.floor((p.getZ(i) / TAM + .5) * 6))].push(i)
    for (const l of Q) { const h = new T.BufferGeometry(); for (const n of ['position', 'normal', 'color']) { const s = g.attributes[n].array, o = new Float32Array(l.length * 9); l.forEach((i, a) => o.set(s.subarray(i * 3, i * 3 + 9), a * 9)); h.setAttribute(n, new T.BufferAttribute(o, 3)) } const m = new T.Mesh(h, mt); m.receiveShadow = true; raiz.add(m) } g.dispose() }
  // agua com brilho andando
  const mw = new T.ShaderMaterial({ uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;varying vec3 p;float o(vec2 q){return sin(q.x*1.3+t)+sin(q.y*1.7-t*1.2)+sin((q.x+q.y)*.9+t*.7);}void main(){float a=o(p.xz),b=o(p.xz*2.3+7.);float e=smoothstep(2.1,2.5,a)+smoothstep(2.2,2.6,b)*.6;vec3 c=mix(vec3(.16,.52,.78),vec3(.24,.68,.86),a*.16+.5);gl_FragColor=vec4(c+vec3(.75,.85,.8)*e*.5,1.);}' }), w = new T.Mesh(new T.PlaneGeometry(TAM + 60, TAM + 60).rotateX(-Math.PI / 2), mw); w.position.y = -.32; raiz.add(w); raiz.userData.agua = mw
  const livre = (x, z) => Math.hypot(x, z) > 11 && !(mapa.setores || []).some(q => Math.abs((x - z) * Math.SQRT1_2 - q.u) < q.w / 2 + .3 && Math.abs((x + z) * Math.SQRT1_2 - q.v) < q.h / 2 + .3) && !cam.some(l => dist(x, z, l) < l[4] + .4) && !(x < -10 && z < -10 && x > -29 && z > -29) && !mapa.agua(x, z) && !mapa.fundo(x, z) && (mapa.anel(x, z) < 31 || mapa.anel(x, z) > 35)
  const inst = (geo, mat, n, esc, cores, onde, W = 71) => { const o = new T.Object3D(), L4 = {}; let q = 0; for (let i = 0; i < n * 9 && q < n; i++) { const x = (r() * 2 - 1) * W, z = (r() * 2 - 1) * W; const e1 = (r() + r() - 1) * 13, e2 = (r() + r() - 1) * 13; if (!livre(x, z) || !onde.includes(mapa.regiao(x + e1, z + e2)) || mapa.anel(x, z) < 33 && !onde.includes('vila')) continue; o.position.set(x, 0, z); o.rotation.y = r() * 6; o.scale.setScalar(esc * (.7 + r() * .7)); o.updateMatrix(); (L4[Math.floor((x + 200) / 36) + '_' + Math.floor((z + 200) / 36)] ||= []).push([o.matrix.clone(), cores && cores[Math.floor(r() * cores.length)]]); q++ } for (const l of Object.values(L4)) { const I = new T.InstancedMesh(geo, mat, l.length); l.forEach(([m, c], i) => { I.setMatrixAt(i, m); if (c) I.setColorAt(i, k.set(c)) }); I.computeBoundingSphere(); raiz.add(I) } }
  const tufo = mergeGeometries([[-.12, .2], [.1, -.25], [0, .1]].map(([x, a], i) => new T.ConeGeometry(.07, .42, 3).rotateZ(a).translate(x, .2, i * .06)))
  inst(tufo, L('#4c9a3a'), 1100, 1, null, ['vila', 'bosque']); inst(new T.IcosahedronGeometry(.1, 0).translate(0, .26, 0), L('#ffffff'), 420, 1, ['#fff4cf', '#ff9ec0', '#ffd95a', '#ffffff', '#b9a7e8'], ['vila', 'bosque']); inst(new T.IcosahedronGeometry(.2, 0), L('#5a4a4c'), 260, 1, null, ['queimada']); inst(new T.IcosahedronGeometry(.34, 0).scale(1, .5, 1), L('#ffffff'), 260, 1, null, ['picos']); inst(new T.IcosahedronGeometry(.12, 0), L('#f0e0c0'), 200, 1, ['#fff4e0', '#ffc0a8', '#ffe0c8'], ['praia', 'ilhas'], 118)
  inst(tufo, L('#5a7a3a'), 900, 1.25, null, ['pantano'], 118); inst(new T.IcosahedronGeometry(.11, 0).translate(0, .16, 0), new T.MeshBasicMaterial({ color: '#ffffff' }), 160, 1, ['#8affd8', '#b8ff8a'], ['pantano'], 118); inst(new T.ConeGeometry(.13, .5, 4).translate(0, .2, 0), L('#ffffff'), 700, 1, ['#d08aff', '#8ab0ff', '#ff9ae0', '#a88aff'], ['cristal'], 118); inst(new T.IcosahedronGeometry(.2, 0).scale(1, .6, 1), L('#ffffff'), 420, 1, ['#d8b070', '#c99a5a', '#f0e6d0'], ['ossos'], 118); inst(new T.ConeGeometry(.05, .5, 3).translate(0, .2, 0), L('#b8a050'), 380, 1, null, ['ossos'], 118)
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
const EIXO = .8, V3 = (x, y, z) => new T.Vector3(x, y, z), tq = new T.Quaternion(), tq2 = new T.Quaternion(), tq3 = new T.Quaternion(), tm = new T.Matrix4(), tv = V3(), tv2 = V3(), tv3 = V3(), tv4 = V3(), tv5 = V3()
// Orientacao da arma no espaco do heroi (frente = +Z, direita dele = -X). w = para onde aponta, z = lado chato
const orienta = (y, z) => { const Y = V3(...y).normalize(), Z = V3(...z), X = V3().crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(X, Y, Z)) }
// POSES: R/L = onde ficam as maos; w/z = arma; Lw = mao esquerda segura o cabo nessa distancia; g/i = giro e inclinacao do tronco.
const K_ = (R, w, z, o = {}) => ({ R: V3(...R), q: orienta(w, z), g: 0, i: 0, ...o, L: o.L ? V3(...o.L) : null })
const ESC = { L: [.4, 1.02, .27] }
const POSES = {
  espada: {
    parado: K_([-.42, .9, .14], [-.18, -.3, .93], [1, 0, .2], ESC), correr: K_([-.42, .98, .17], [-.16, .5, .85], [1, 0, .15], { L: [.38, 1.08, .26], i: .1, osc: .13 }), giro: K_([-.46, 1.08, .06], [-1, .02, .1], [0, 1, 0], { L: [.44, 1.1, .06] }),
    atq: [[[0, K_([-.46, 1.3, -.16], [-.72, .42, -.55], [0, -1, 0], { ...ESC, g: -.55 })], [.36, K_([-.12, 1.12, .44], [-.35, .06, .93], [0, -1, 0], { L: [.42, 1.0, .1], g: .1, i: .12 })], [.55, K_([.2, 1.02, .36], [.96, -.08, .28], [0, -1, 0], { L: [.44, 1.0, -.05], g: .6, i: .12 })], [.75, K_([.2, 1.0, .32], [.96, -.12, .1], [0, -1, 0], { L: [.44, 1.0, 0], g: .55 })]],
      [[0, K_([.2, 1.12, .3], [.9, .25, -.3], [0, 1, 0], { L: [.44, 1.02, -.05], g: .5 })], [.36, K_([-.1, 1.14, .46], [.2, .08, .97], [0, 1, 0], { ...ESC, g: 0, i: .1 })], [.55, K_([-.46, 1.14, .16], [-.96, .05, .2], [0, 1, 0], { ...ESC, g: -.55 })], [.75, K_([-.46, 1.1, .1], [-.95, 0, -.1], [0, 1, 0], { ...ESC, g: -.5 })]],
      [[0, K_([-.22, 1.66, -.12], [-.1, .55, -.83], [-1, 0, 0], { ...ESC, i: -.2 })], [.34, K_([-.16, 1.5, .28], [0, .75, .65], [-1, 0, 0], { ...ESC })], [.5, K_([-.14, .95, .44], [0, -.36, .93], [-1, 0, 0], { ...ESC, i: .4 })], [.78, K_([-.14, .92, .42], [0, -.42, .9], [-1, 0, 0], { ...ESC, i: .36 })]]],
  },
  pesada: {
    parado: K_([-.26, .98, .26], [-.42, .86, -.3], [-1, 0, .3], { Lw: -.24 }), correr: K_([-.28, 1.04, .22], [-.45, .8, -.42], [-1, 0, .3], { Lw: -.24, i: .1 }), giro: K_([-.4, 1.08, .2], [-.95, .02, .3], [0, 1, 0], { Lw: -.2 }),
    atq: [[[0, K_([-.14, 1.58, -.1], [-.05, .5, -.86], [-1, 0, 0], { Lw: -.2, i: -.28 })], [.4, K_([-.12, 1.5, .3], [0, .8, .6], [-1, 0, 0], { Lw: -.2, i: 0 })], [.54, K_([-.08, .86, .42], [0, -.18, .98], [-1, 0, 0], { Lw: -.2, i: .5 })], [.82, K_([-.08, .84, .4], [0, -.24, .97], [-1, 0, 0], { Lw: -.2, i: .46 })]],
      [[0, K_([-.44, 1.16, .02], [-.85, .2, -.5], [0, -1, 0], { Lw: -.2, g: -.7 })], [.42, K_([-.1, 1.02, .42], [-.2, 0, .98], [0, -1, 0], { Lw: -.2, g: .1, i: .15 })], [.6, K_([.2, 1.0, .32], [.95, .02, .3], [0, -1, 0], { Lw: -.2, g: .75, i: .1 })], [.8, K_([.2, 1.0, .28], [.95, .05, .1], [0, -1, 0], { Lw: -.2, g: .7 })]]],
  },
  arco: { // arco na mao esquerda; a direita puxa a corda
    mao: 'L', parado: K_([-.36, .9, .1], [.16, .72, .67], [.1, -.6, .72], { L: [.42, .9, .16] }), correr: K_([-.4, 1.0, .0], [.2, .55, .8], [.2, -.8, .5], { L: [.42, .98, .1], i: .1, osc: .12 }),
    atq: [[[0, K_([.02, 1.28, .34], [.1, .99, .05], [0, 0, 1], { L: [.1, 1.3, .44], g: -.5 })], [.42, K_([-.24, 1.36, -.06], [.06, 1, 0], [0, 0, 1], { L: [.04, 1.36, .48], g: -.85, puxa: 1 })], [.56, K_([-.25, 1.37, -.08], [.06, 1, 0], [0, 0, 1], { L: [.04, 1.36, .48], g: -.85, puxa: 1 })], [.6, K_([-.36, 1.36, -.2], [.06, .99, .1], [0, 0, 1], { L: [.04, 1.34, .47], g: -.9 })], [.85, K_([-.34, 1.3, -.14], [.08, .97, .2], [0, 0, 1], { L: [.08, 1.28, .46], g: -.75 })]]],
  },
  besta: {
    parado: K_([-.16, 1.0, .24], [.1, .95, .3], [.25, -.35, .9], { L: [.12, 1.02, .4] }), correr: K_([-.18, 1.04, .22], [.1, .9, .4], [.3, -.4, .86], { L: [.1, 1.06, .38], i: .1 }),
    atq: [[[0, K_([-.13, 1.28, .2], [0, 1, 0], [0, 0, 1], { L: [.04, 1.27, .42], g: -.25 })], [.3, K_([-.13, 1.3, .22], [0, 1, 0], [0, 0, 1], { L: [.04, 1.29, .43], g: -.25 })], [.38, K_([-.14, 1.36, .08], [0, .96, -.26], [0, .26, .96], { L: [.04, 1.35, .3], g: -.35, i: -.08 })], [.8, K_([-.13, 1.28, .2], [0, 1, 0], [0, 0, 1], { L: [.04, 1.27, .42], g: -.25 })]]],
  },
  cajado: {
    parado: K_([-.44, 1.02, .2], [-.03, 1, .06], [0, 0, 1], { L: [.38, .9, .14] }), correr: K_([-.42, 1.05, .14], [-.12, .8, .58], [0, -.5, .8], { L: [.36, 1.05, .16], i: .1 }),
    atq: [[[0, K_([-.32, 1.42, -.06], [-.12, .9, -.4], [0, 0, 1], { L: [.3, 1.2, .3], g: -.35, i: -.1 })], [.38, K_([-.16, 1.3, .45], [0, .52, .85], [0, -.85, .52], { L: [.38, 1.1, -.05], g: .25, i: .14 })], [.75, K_([-.16, 1.28, .44], [0, .56, .83], [0, -.83, .56], { L: [.38, 1.1, 0], g: .22, i: .1 })]],
      [[0, K_([-.44, 1.2, .1], [-.7, .7, -.1], [0, 0, 1], { L: [.3, 1.2, .3], g: -.45 })], [.4, K_([-.02, 1.24, .45], [.35, .55, .76], [0, -.8, .5], { L: [.4, 1.1, -.05], g: .4, i: .1 })], [.75, K_([0, 1.2, .42], [.45, .55, .7], [0, -.8, .5], { L: [.4, 1.1, 0], g: .35 })]]],
    ergue: [[0, K_([-.32, 1.2, .2], [0, 1, 0], [0, 0, 1], { L: [.3, 1.2, .25] })], [.3, K_([-.24, 1.72, .1], [0, 1, .02], [0, 0, 1], { L: [.32, 1.68, .1], i: -.14 })], [.65, K_([-.24, 1.74, .1], [0, 1, .02], [0, 0, 1], { L: [.32, 1.7, .1], i: -.14 })], [.85, K_([-.2, 1.2, .42], [0, .7, .7], [0, -.7, .7], { L: [.3, 1.15, .36], i: .15 })]],
  },
  orbe: {
    flutua: 1, parado: K_([-.34, 1.08, .32], [0, 1, 0], [0, 0, 1], { L: [.38, .9, .14] }), correr: K_([-.36, 1.12, .28], [0, 1, 0], [0, 0, 1], { L: [.36, 1.05, .16], i: .1 }),
    atq: [[[0, K_([-.22, 1.25, .1], [0, 1, 0], [0, 0, 1], { L: [.22, 1.25, .1], i: -.12 })], [.38, K_([-.12, 1.26, .47], [0, 1, 0], [0, 0, 1], { L: [.12, 1.26, .47], i: .16 })], [.75, K_([-.12, 1.24, .46], [0, 1, 0], [0, 0, 1], { L: [.12, 1.24, .46], i: .12 })]]],
  },
}
// Pegada: m = eixo do cabo na arma que a mao principal fecha (sai pelo lado do polegar); o = ponto do cabo na arma; k2 = quanto a outra mao fecha;
// ap = a outra mao apoia a palma nesse ponto da arma; 'palma' = mao aberta virada para cima
const PEGA = { espada: { m: [0, 1, 0], k2: 1 }, pesada: { m: [0, 1, 0], k2: 1 }, arco: { m: [0, 1, 0], k2: .8 }, besta: { m: [0, .94, .34], o: [0, -.085, -.03], ap: [0, -.075, .25], k2: .45 }, cajado: { m: [0, 1, 0], k2: .3 }, orbe: { m: 'palma', k2: .3 } }
for (const k in PEGA) POSES[k].pega = PEGA[k]
POSES.espada.ergue = [[0, K_([-.36, 1.2, .2], [-.1, .9, .4], [0, 0, 1], ESC)], [.3, K_([-.24, 1.72, .06], [0, 1, .05], [0, 0, 1], { L: [.4, 1.2, .24], i: -.14 })], [.8, K_([-.24, 1.72, .06], [0, 1, .05], [0, 0, 1], { L: [.4, 1.2, .24], i: -.12 })]]; POSES.pesada.ergue = [[0, K_([-.2, 1.2, .3], [0, 1, 0], [-1, 0, 0], { Lw: -.2 })], [.3, K_([-.1, 1.62, .1], [0, 1, 0], [-1, 0, 0], { Lw: -.2, i: -.14 })], [.8, K_([-.1, 1.62, .1], [0, 1, 0], [-1, 0, 0], { Lw: -.2, i: -.14 })]]
POSES.arco.ergue = [[0, K_([-.3, 1.2, .2], [0, 1, 0], [0, 0, 1], { L: [.3, 1.2, .3] })], [.3, K_([-.26, 1.66, .1], [0, 1, 0], [0, 0, 1], { L: [.28, 1.7, .1], i: -.14 })], [.8, K_([-.26, 1.66, .1], [0, 1, 0], [0, 0, 1], { L: [.28, 1.7, .1], i: -.14 })]]; POSES.besta.ergue = [[0, K_([-.2, 1.2, .3], [0, 1, 0], [0, 0, 1], { L: [.1, 1.2, .4] })], [.3, K_([-.18, 1.62, .15], [0, .3, -.95], [0, .95, .3], { L: [.12, 1.66, .2], i: -.14 })], [.8, K_([-.18, 1.62, .15], [0, .3, -.95], [0, .95, .3], { L: [.12, 1.66, .2], i: -.14 })]]
POSES.orbe.ergue = [[0, K_([-.3, 1.2, .2], [0, 1, 0], [0, 0, 1], { L: [.3, 1.2, .2] })], [.3, K_([-.26, 1.72, .1], [0, 1, 0], [0, 0, 1], { L: [.26, 1.72, .1], i: -.16 })], [.8, K_([-.26, 1.72, .1], [0, 1, 0], [0, 0, 1], { L: [.26, 1.72, .1], i: -.16 })]]
const ESTILO = { espada: 'espada', machado: 'pesada', martelo: 'pesada', espadao: 'pesada', arco: 'arco', arcolongo: 'arco', besta: 'besta', cajado: 'cajado', varinha: 'cajado', orbe: 'orbe' }
const TINTA = { gosma: '#7a3cc4', bosque: '#4a8c34', magma: '#7a2418', espectro: '#40288a', solar: '#e8d8b0', dragao: '#7a1f1a', astral: '#4a2f8c', geada: '#4f86b8', trovao: '#26315e', abismo: '#17565c', sombra: '#2a2238', fenix: '#b8321a', engrenagem: '#5a3320', fera: '#6a4426', xogum: '#7a1c1c', farao: '#1f3f8a', corsario: '#1c2648', arcano: '#4a2488' }
const suave = k => k * k * (3 - 2 * k)
// Troca a cor da roupa sem mexer na textura: so onde o pano e verde ou azul.
function tingir(m, cor) { const u = { value: new T.Color(cor) }; m.onBeforeCompile = s => { s.uniforms.tinta = u; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 tinta;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat kt=smoothstep(.008,.03,max(diffuseColor.g,diffuseColor.b)-diffuseColor.r);float lt=dot(diffuseColor.rgb,vec3(.3,.55,.35));diffuseColor.rgb=mix(diffuseColor.rgb,tinta*clamp(lt*9.,.25,1.5),kt);') }; m.customProgramCacheKey = () => 'tinta'; m.needsUpdate = true }
export const modeloArma = f => f === 'espadao' ? 'espada' : f
// chapeu do mago na cor da roupa: troca so o pano azul, guardando claro e escuro
const chapeus = {}, semElmo = {}
function chapeuDe(cor) { const ch = feito('item/chapeu'); if (!cor) return ch; ch.children.forEach((o, k) => { const ck = cor + k; if (!chapeus[ck]) { const g = o.geometry.clone(), c = g.attributes.color.clone(), t = new T.Color(cor); for (let i = 0; i < c.count; i++) { const r = c.getX(i), gg = c.getY(i), b = c.getZ(i); if (b > r * 1.04 && b > gg * .8) { const l = Math.max(.6, Math.min(1.7, (r * .3 + gg * .4 + b * .3) / .17)); c.setXYZ(i, t.r * l, t.g * l, t.b * l) } } g.setAttribute('color', c); chapeus[ck] = g } o.geometry = chapeus[ck] }); return ch }
export class Heroi {
  constructor(genero, classe, vis = {}, npc) {
    if (!npc && FORMAS[vis.f]) classe = FORMAS[vis.f].c // o jeito de lutar vem da arma na mao
    const pele = !npc && vis.s ? skinDe(vis.s, classe, genero) : null, M0 = pele || M.herois[genero], g = this.corpo = clone(M0.cena); this.raiz = new T.Group(); this.eixo = new T.Group(); this.classe = classe; g.scale.multiplyScalar(M0.esc); g.position.y = -M0.y * M0.esc - EIXO; this.eixo.position.y = EIXO; this.eixo.add(g); this.raiz.add(this.eixo)
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; o.material = o.material.clone(); if (pele) nitido(o.material); this.malha = o; const c = npc?.cor || (pele ? 0 : TINTA[vis.s] || (vis.k === 3 && '#5b34a8')); if (c) tingir(o.material, c) } }); this.raiz.updateMatrixWorld(true)
    const O = this.o = {}; for (const n of ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg', 'LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftFoot', 'RightFoot']) O[n] = osso(g, n)
    const pos = b => b.getWorldPosition(V3()), prender = this.prender = (obj, b) => { this.raiz.add(obj); this.raiz.updateMatrixWorld(true); b.attach(obj) }
    this.br = {}; for (const s of ['Left', 'Right']) this.br[s] = [pos(O[s + 'Arm']).distanceTo(pos(O[s + 'ForeArm'])), pos(O[s + 'ForeArm']).distanceTo(pos(O[s + 'Hand']))]
    // Maos: eixo da pegada (do mindinho ao indicador), palma e dedos, medidos no modelo parado
    this.mao = {}; if (!npc) for (const s of ['Left', 'Right']) {
      const H = O[s + 'Hand'], ded = ['Index', 'Middle', 'Ring', 'Pinky'].map(n => [1, 2, 3].map(k => osso(g, s + 'Hand' + n + k)).filter(Boolean)), pol = [1, 2, 3].map(k => osso(g, s + 'HandThumb' + k)).filter(Boolean); if (ded.some(d => !d.length)) continue
      const pH = pos(H), pM = pos(ded[1][0]), a = pos(ded[0][0]).sub(pos(ded[3][0])).normalize(), f = pM.clone().sub(pH).normalize(), n = V3().crossVectors(f, a).normalize(); if (s === 'Right') n.negate()
      const inv = b => b.getWorldQuaternion(new T.Quaternion()).invert(), iq = inv(H), m = this.mao[s] = { H, h0: H.quaternion.clone(), a: a.clone().applyQuaternion(iq), n: n.clone().applyQuaternion(iq), c: H.worldToLocal(pH.clone().lerp(pM, .8).addScaledVector(n, .04)), d: [] }
      const junta = (b, eixo, ang) => m.d.push({ b, q0: b.quaternion.clone(), e: eixo.clone().applyQuaternion(inv(b)).normalize(), a: ang }), sg = Math.sign(V3().crossVectors(a, f).dot(n)) || 1
      for (const d of ded) d.forEach((b, k) => junta(b, a, sg * (d.length > 2 ? [1.3, 1.5, .9][k] : [1.45, 1.8][k])))
      if (pol.length > 1) { const t = pos(pol[pol.length - 1]).sub(pos(pol[0])).normalize(), sp = Math.sign(V3().crossVectors(f, t).dot(n)) || 1; pol.forEach((b, k) => junta(b, f, sp * (k ? .3 : .55))) }
    }
    this.mix = new T.AnimationMixer(g); this.ac = {}; for (const c of M0.clipes) this.ac[c.name] = this.mix.clipAction(c)
    this.atual = 'parado'; this.ac.parado.play(); this.ate = 0; this.ini = 0; this.t = Math.random() * 3; this.giro = 0; this.x = this.z = this.r = 0; this.vel = 0; this.pulo = 0; this.pulod = .3; this.fl2 = 0; this.combo = 0; this.cur = null; this.capaA = .1
    if (npc) { const a = feito('npc/' + (npc.modelo || npc.id)); prender(a, O.Spine2 || O.Spine1); return }
    this.vis = vis; const f = vis.f || ['espada', 'arco', 'cajado'][classe], e = vis.e || 'base'; this.forma = f; this.pose = POSES[ESTILO[f]]; const w = this.arma = new T.Group(); w.add(feito(`arma/${modeloArma(f)}_${e}`)); w.scale.setScalar({ espadao: 1.42, varinha: .85, orbe: 1, besta: .82, cajado: .84, arcolongo: .95 }[f] || .9); this.raiz.add(w)
    if (f === 'espada') { const q = TEM_ESCUDO.includes(vis.s) ? vis.s : e; this.escudo = TEM_ESCUDO.includes(q) ? escudoDe(q) : feito('arma/escudo_' + e); if (TEM_ESCUDO.includes(q)) this.escudo.scale.setScalar(1.08); this.raiz.add(this.escudo) } // conjunto completo: escudo do conjunto; senao, combina com a espada
    if (/^arco/.test(f)) { this.flecha = flechaMesh(); this.flecha.visible = false; this.raiz.add(this.flecha) }
    this.pele = !!pele; if (pele && classe === 2 && TEM_CHAPEU.includes(vis.s)) {
      const m = malhaDe(g), k = vis.s + '_' + genero; if (!semElmo[k]) { const q = m.geometry.clone(); q.setIndex(recorta(m, /Head/, false)); semElmo[k] = q } m.geometry = semElmo[k]
      const r = rostoDe(genero), c = new T.Mesh(sobChapeu(genero, COBRE[vis.s]), r.mat); c.castShadow = true; prender(c, O.Head); const ch = chapeuDoSet(vis.s); encaixaChapeu(ch, r); prender(ch, O.Head)
    } else if (pele) {} else if (vis.s) for (const [p, b] of [['elmo', 'Head'], ['ombro_e', 'LeftArm'], ['ombro_d', 'RightArm'], ['peito', 'Spine2'], ['saia', 'Hips'], ['luva_e', 'LeftForeArm'], ['luva_d', 'RightForeArm'], ['bota_e', 'LeftLeg'], ['bota_d', 'RightLeg']]) prender(feito(`set/${p}_${vis.s}_${classe}`), O[b] || O.Spine1)
    else { if (classe === 2) { const ch = chapeuDe(vis.k === 3 ? '#7a3fd0' : genero ? null : '#4f8a34'); ch.scale.setScalar(.98); ch.position.set(pos(O.Head).x, 1.79, pos(O.Head).z - .02); ch.rotation.x = -.3; prender(ch, O.Head) } if (classe === 1 && !vis.c) { const q = peca('armas/quiver'), b = O.Spine2 || O.Spine1; q.scale.setScalar(.95); q.position.copy(pos(b)).add(V3(-.05, .08, -.3)); q.rotation.set(.1, 0, .5); prender(q, b) } }
    if (vis.c) { const c = this.capa = new T.Group(), m0 = feito('set/capa_' + (CAPAS[vis.c] ? 'gosma' : vis.c)), m = capaDoSet(vis.c) || m0; c.position.copy(m0.position); m.position.set(0, 0, 0); c.add(m); prender(c, O.Spine2 || O.Spine1); this.capaQ = c.quaternion.clone() }
    if (globalThis.__cartum) cartum(this.raiz)
    this.encanto(vis); if (vis.a > 15) this.campo = campoCeu(this, vis.a, vis.l ? ELEM[vis.l[0]]?.cor : null)
    const A = this.aura = brilho(0xffffff, 3); A.position.y = .5; A.visible = false; this.raiz.add(A); if (vis.s) { this.cs = feitosCor[vis.s]; const c = chaoBrilho(this.cs, 3.2, .38); this.raiz.add(c); this.halo = c }
  }
  // Brilho do encantamento: +4 azul fraco, +7 azul forte, +10 violeta, +13 dourado. Com pedra, a cor e a do elemento.
  encanto(v) {
    const n = v.m || 0, el = v.l ? ELEM[v.l[0]] : null; if (n < 4 && !el) return
    if (n > 15) { const C = paleta(el?.cor); this.enc = { cor: el ? C.c : '#ffe9a8', cs: ['#ffffff', C.c, C.s, C.f], f: .55 + (n - 16) * .1, el: 'ceu', pt: this.pontas() }; this.ceu = vestirCeu(this, n, el?.cor, halo, v.a > 15); return }
    const cor = el ? el.cor : n > 12 ? '#ffb03a' : n > 9 ? '#c06bff' : '#4fa8ff', f = Math.min(1, (n >= 4 ? .3 + (n - 4) * .08 : 0) + (el ? .28 + v.l[1] * .07 : 0)); this.enc = { cor, cs: el?.cs || [cor, '#ffffff'], f, el: v.l?.[0] }
    const mt = matEncanto(cor, f); this.matE = mt; this.arma.children[0].children.slice().forEach(o => { const c = new T.Mesh(o.geometry, mt); c.renderOrder = 5; this.arma.children[0].add(c) });
    const pt = /arco/.test(this.forma) ? [-.6, -.2, .2, .6] : this.forma === 'orbe' ? [0] : this.forma === 'besta' ? [0] : this.forma === 'espada' ? [.35, .65, .95] : this.forma === 'varinha' ? [.55] : [.75, 1]; this.enc.pt = pt; for (const y of pt) { const s = halo(cor, .6 + f * .6); s.position.y = y; s.material.opacity = .3 + f * .4; this.arma.add(s) }
  }
  // Carga de alma: a arma acende por inteiro, a energia corre para a ponta e estoura num clarao. n: 1 azul, 2 dourada
  carga(n = 1) {
    if (!this.arma) return; const cor = n > 1 ? '#ffd66a' : '#59c4ff'
    if (!this.cg || this.cg.n !== n) { if (this.cg) { this.cg.ms.forEach(m => m.removeFromParent()); this.cg.br.forEach(b => b.removeFromParent()) } const mt = matEncanto(cor, 1.5), ms = this.arma.children[0].children.filter(o => o.isMesh && !(o.material instanceof T.ShaderMaterial)).map(o => { const m = new T.Mesh(o.geometry, mt); m.renderOrder = 6; this.arma.children[0].add(m); return m }), pt = this.pontas(), br = [...pt, pt.at(-1)].map((y, i) => { const b = i === pt.length ? brilho('#ffffff', 1.2) : halo(cor, 1.2); b.position.y = y; this.arma.add(b); return b }); this.cg = { n, mt, ms, br, cor } }
    this.cgT = .5; for (const m of this.cg.ms) m.visible = true; const w = this.arma.getWorldPosition(V3()), q = this.arma.getWorldQuaternion(new T.Quaternion()), ys = this.pontas()
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28, y = ys[i % ys.length], v = V3(Math.sin(a) * .75, y, Math.cos(a) * .75).applyQuaternion(q).add(w), d = V3(0, y, 0).applyQuaternion(q).add(w).sub(v).multiplyScalar(3.6); P.solta(v.x, v.y, v.z, { vx: d.x, vy: d.y, vz: d.z, cor: i % 3 ? this.cg.cor : '#ffffff', t: .24, s0: .34, s1: .06, tp: 1 }) }
    const p = V3(0, ys.at(-1), 0).applyQuaternion(q).add(w); P.jorro(p.x, p.y, p.z, 10, 3.4, { cor: ['#ffffff', this.cg.cor], t: .4, s0: .4, tp: 1, fr: 3 }); Luz.clarao(p.x, p.y, p.z, this.cg.cor, 7, .26, 5)
  }
  pontas() { return /arco/.test(this.forma) ? [-.6, -.2, .2, .6] : /orbe|besta/.test(this.forma) ? [0] : this.forma === 'espada' ? [.35, .65, .95] : this.forma === 'varinha' ? [.55] : [.75, 1] }
  carregar(dt) { this.cgT -= dt; const k = Math.max(0, this.cgT / .5), c = this.cg; c.mt.uniforms.t.value = this.t * 2; c.mt.uniforms.f.value = 1.9 * k; const u = 1 - k; c.br.forEach((b, i) => { const ult = i === c.br.length - 1; b.scale.setScalar(ult ? .2 + Math.sin(Math.min(1, u * 1.6) * Math.PI) * .75 : .7 + k * .9); b.material.opacity = ult ? Math.sin(Math.min(1, u * 1.6) * Math.PI) * .85 : k * .95 }); if (this.cgT <= 0) { for (const m of c.ms) m.visible = false; for (const b of c.br) b.material.opacity = 0 } }
  get ativo() { return this.t < this.ate }
  // tipo: 'atq' (combo), 'ergue', 'giro', 'salto', 'tiro'
  gesto(tipo, d) { if (this.rola || !this.arma) return; this.ini = this.t; this.ate = this.t + d; this.seq = tipo === 'ergue' ? this.pose.ergue || this.pose.atq[0] : tipo === 'baixo' ? this.pose.atq.at(-1) : this.pose.atq[this.combo++ % this.pose.atq.length]; if (tipo === 'giro') this.giro = this.girod = d; if (tipo === 'salto') { this.pular(d * .8, 1.7); this.seq = this.pose.atq.at(-1) } }
  // movimento proprio de cada habilidade (coreo.js)
  coreo(C) {
    if (this.rola || !this.arma) return; const E = Object.keys(POSES).find(k => POSES[k] === this.pose), S = POSES[E].hab ||= poses(E, this.pose, K_); this.ini = this.t; this.ate = this.t + C.d; this.giro = 0; this.mv = { ...C, t: 0 }
    this.seq = C.s === 'ergue' ? this.pose.ergue || this.pose.atq[0] : S[C.s] || this.pose.atq[0]; if (C.rep > 1) { const s = this.seq, n = C.rep; this.seq = [...Array(n)].flatMap((_, i) => s.map(([t, p]) => [(i + t) / n * .9, p])) }
    if (C.giro) this.giro = this.girod = C.d; if (C.s === 'salto') { this.mv = null; this.pular(C.d * .8, 1.7); this.seq = this.pose.atq.at(-1) } if (C.mortal) { this.rola = { t: 0, d: C.d, s: -1, alto: 1 }; this.mv = null }
  }
  atacar(hab = -1, ritmo = 1) {
    if (hab >= 0 && COREO[hab]) return this.coreo(COREO[hab])

    if (hab < 0) return this.gesto('atq', CLASSES[this.classe].espera * 1.02 / ritmo); const s = habDe(hab), k = s.k, guerreiro = hab < 27; if (!s) return
    if (k === 'giro' || (s.segue && guerreiro)) guerreiro ? this.gesto('giro', .5) : this.gesto('ergue', .6); else if (k === 'salto') this.gesto('salto', .55); else if (k === 'frente') this.gesto('baixo', .5); else if (['buff', 'benc', 'summon', 'uivo', 'cura', 'barreira', 'chuva', 'zona', 'orbe', 'muro'].includes(k) || s.ult || (guerreiro && k === 'area')) this.gesto('ergue', s.ult ? .9 : .65); else this.gesto('atq', .5)
  }
  rolar(d = .42) { this.rola = { t: 0, d }; this.ate = 0; this.giro = 0 }
  flash() { this.fl = .14 }
  pular(d, h) { this.pulo = this.pulod = d; this.pulah = h }
  mundoDe(v, o) { return v.applyMatrix4(o.matrixWorld) }
  // gira um osso em torno de um eixo do heroi
  // inclinacao para a frente (rad) de um osso, medida no eixo do heroi
  caida(b) { b.updateWorldMatrix(true, false); this.eixo.getWorldQuaternion(tq2).invert(); tv.set(0, 1, 0).applyQuaternion(b.getWorldQuaternion(tq)).applyQuaternion(tq2); return Math.atan2(tv.z, tv.y) }
  ergue() { const o = this.o; if (!o.Neck || !o.Head) return; const pn = this.caida(o.Neck); if (pn > .2) this.dobra(o.Neck, .2 - pn); const ph = this.caida(o.Head); if (ph > .07) this.dobra(o.Head, .07 - ph); else if (ph < -.1) this.dobra(o.Head, -.1 - ph) }
  dobra(b, ang, eixo = 0) { if (!b || !ang) return; b.parent.updateWorldMatrix(true, false); b.parent.getWorldQuaternion(tq); this.eixo.getWorldQuaternion(tq2); tv.set(eixo === 0 ? 1 : 0, eixo === 1 ? 1 : 0, eixo === 2 ? 1 : 0).applyQuaternion(tq2); tq2.setFromAxisAngle(tv, ang); b.quaternion.premultiply(tq.clone().invert().multiply(tq2).multiply(tq)); b.updateMatrixWorld(true) }
  // aponta um osso para um ponto do mundo
  mirar(b, filho, alvo) { b.getWorldPosition(tv); filho.getWorldPosition(tv2).sub(tv).normalize(); tv3.copy(alvo).sub(tv).normalize(); tq2.setFromUnitVectors(tv2, tv3); b.parent.getWorldQuaternion(tq); b.quaternion.premultiply(tq.clone().invert().multiply(tq2).multiply(tq)); b.updateMatrixWorld(true) }
  // Braco com cotovelo dobrando para tras e para fora: leva a mao ate o ponto sem esticar nada.
  braco(s, alvoH) {
    const O = this.o, [a, b] = this.br[s], A = O[s + 'Arm'], F = O[s + 'ForeArm'], H = O[s + 'Hand'], alvo = tv4.copy(alvoH).applyMatrix4(this.raiz.matrixWorld); A.updateWorldMatrix(true, true); A.getWorldPosition(tv); const D = V3().subVectors(alvo, tv), L = Math.min(D.length(), (a + b) * .992), d = D.normalize(), S = tv.clone()
    const ca = Math.max(-1, Math.min(1, (a * a + L * L - b * b) / (2 * a * L))), polo = tv5.set(s === 'Left' ? .55 : -.55, -.8, -.45).applyQuaternion(this.raiz.getWorldQuaternion(tq3)), pp = polo.addScaledVector(d, -polo.dot(d)).normalize(), E = S.clone().addScaledVector(d, a * ca).addScaledVector(pp, a * Math.sqrt(1 - ca * ca)), fim = S.addScaledVector(d, L)
    this.mirar(A, F, E); this.mirar(F, H, fim)
  }
  // fecha os dedos: 0 = solta, 1 = punho fechado
  dedos(s, k) { const m = this.mao[s]; if (m) for (const d of m.d) d.b.quaternion.copy(d.q0).multiply(tq.setFromAxisAngle(d.e, d.a * k)) }
  // gira o punho ate o eixo da pegada (ou a palma) apontar para dir, sem torcer alem do que um punho aguenta
  pegar(s, dir, palma) {
    const m = this.mao[s]; if (!m) return; const H = m.H; H.quaternion.copy(m.h0); H.updateWorldMatrix(true, false); H.getWorldQuaternion(tq); tv.copy(palma ? m.n : m.a).applyQuaternion(tq).normalize(); tq2.setFromUnitVectors(tv, dir)
    const ang = 2 * Math.acos(Math.min(1, Math.abs(tq2.w))); if (ang > 1.45) tq2.slerp(tq3.identity(), 1 - 1.45 / ang); H.parent.getWorldQuaternion(tq3); H.quaternion.premultiply(tq.copy(tq3).invert().multiply(tq2).multiply(tq3)); H.updateMatrixWorld(true)
  }
  palma(s, v) { const m = this.mao[s]; return m ? m.H.localToWorld(v.copy(m.c)) : this.o[s + 'Hand'].getWorldPosition(v) }
  // leva a palma (nao o punho) ate um ponto do mundo e alinha a mao; duas voltas bastam
  segurar(s, alvo, dir, palma) { const P = V3(), Wp = V3(), t = V3(); tm.copy(this.raiz.matrixWorld).invert(); for (let i = 0; i < 3; i++) { this.palma(s, P); this.o[s + 'Hand'].getWorldPosition(Wp); t.copy(alvo).sub(P).add(Wp).applyMatrix4(tm); this.braco(s, t, 1); this.pegar(s, dir, palma) } }
  tocar(n, f = .15) { if (n === this.atual) return; const a = this.ac[n]; a.reset().fadeIn(f).play(); this.ac[this.atual].fadeOut(f); this.atual = n }
  alvoPose() {
    const p = this.pose; if (this.giro && p.giro) return p.giro
    if (this.t < this.ate) { const k = (this.t - this.ini) / (this.ate - this.ini), s = this.seq; if (k > .86) return null; let i = 0; while (i < s.length - 1 && s[i + 1][0] <= k) i++; const a = s[i], b = s[Math.min(i + 1, s.length - 1)], u = b[0] > a[0] ? suave(Math.min(1, (k - a[0]) / (b[0] - a[0]))) : 0; return { mix: [a[1], b[1], u], seco: 1 } }
    return this.vel > .6 ? p.correr : p.parado
  }
  passo(dt) {
    this.t += dt; const rl = this.rola; this.tocar(this.vel > .6 && !rl ? 'correr' : 'parado'); if (this.atual === 'correr') this.ac.correr.timeScale = Math.max(.7, this.vel / 5.4)
    this.mix.update(dt); this.giro = Math.max(0, this.giro - dt); this.pulo = Math.max(0, this.pulo - dt)
    this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z); this.raiz.rotation.y = this.r + (this.giro ? (this.giro / this.girod) * Math.PI * 4 : 0); this.eixo.rotation.x = 0; this.eixo.position.y = EIXO + Math.sin(this.pulo / this.pulod * Math.PI) * (this.pulah || 1.1)
    const mv = this.mv; let agacha = 0; if (mv) { mv.t += dt; const k = Math.min(1, mv.t / mv.d), e = Math.sin(k * Math.PI), pl = Math.min(1, e * 1.7); if (rl || k >= 1) this.mv = null; else { agacha = (mv.ag || 0) * (mv.y ? Math.max(0, k < .3 ? 1 - k / .3 : k > .7 ? (k - .7) / .15 * (1 - k) / .15 : 0) : pl) + (mv.sobe ? Math.max(0, 1 - k * 3.4) : 0); if (mv.gir) this.raiz.rotation.y += suave(k) * Math.PI * 2 * mv.gir; if (mv.y) this.eixo.position.y += mv.y * (mv.d > .85 ? pl : e); if (mv.inc) this.eixo.rotation.x = mv.inc * pl; if (mv.recuo) this.eixo.rotation.x -= Math.max(0, 1 - Math.abs(k - .62) * 7) * .3; if (mv.treme) this.eixo.position.x = Math.sin(this.t * 70) * .02 * pl; else this.eixo.position.x = 0 } } else this.eixo.position.x = 0
    if (!this.arma) { this.raiz.updateMatrixWorld(true); return }
    { const cd = !!(this.fl2 & 64); if (cd !== !!this.noChao) { this.noChao = cd; this.arma.visible = !cd; if (this.escudo) this.escudo.visible = !cd; this.rola = null; this.caiu = 0 } if (cd) { this.caiu = Math.min(1, (this.caiu || 0) + dt * 2.6); const k = suave(this.caiu); this.eixo.rotation.x = -k * 1.5; this.eixo.position.y = EIXO + (.3 - EIXO) * k; this.raiz.updateMatrixWorld(true); for (const q of ['Left', 'Right']) { this.dobra(this.o[q + 'Arm'], (q === 'Left' ? -.5 : .5) * k, 2); this.dobra(this.o[q + 'UpLeg'], (q === 'Left' ? -.35 : -.1) * k) } if (this.flecha) this.flecha.visible = false; if (this.fl != null) { this.fl = null; this.malha.material.emissive.setHex(0) } return } }
    if (rl) {
      rl.t += dt; const k = Math.min(1, rl.t / rl.d), c = Math.min(1, Math.sin(k * Math.PI) * 1.7), o = this.o; this.raiz.updateMatrixWorld(true)
      for (const n of ['Spine', 'Spine1', 'Spine2']) this.dobra(o[n], .42 * c); this.dobra(o.Neck, .45 * c); for (const s of ['Left', 'Right']) { this.dobra(o[s + 'UpLeg'], -1.95 * c); this.dobra(o[s + 'Leg'], 2.15 * c); this.dobra(o[s + 'Arm'], -.75 * c); this.dobra(o[s + 'ForeArm'], -1.1 * c) }
      this.eixo.rotation.x = suave(k) * Math.PI * 2 * (rl.s || 1); this.eixo.position.y = EIXO - .3 * c * (rl.alto ? 0 : 1) + Math.sin(k * Math.PI) * (rl.alto ? 1.3 : .12); if (k >= 1) { this.rola = null; this.eixo.rotation.x = 0; this.eixo.position.y = EIXO }
    }
    this.raiz.updateMatrixWorld(true)
    // mistura suave entre poses
    let P_ = this.alvoPose(); const c = this.cur ||= { R: this.pose.parado.R.clone(), L: this.pose.parado.L?.clone() || V3(.3, 1, .2), q: this.pose.parado.q.clone(), g: 0, i: 0, w: 1, lw: this.pose.parado.Lw != null ? 1 : 0, puxa: 0 }; P_ ||= this.vel > .6 ? this.pose.correr : this.pose.parado
    let R, L, q, g, i, lw, pu, k; if (P_.mix) { const [a, b, u] = P_.mix; R = tv.copy(a.R).lerp(b.R, u); q = tq.copy(a.q).slerp(b.q, u); g = a.g + (b.g - a.g) * u; i = a.i + (b.i - a.i) * u; L = a.L && b.L ? tv2.copy(a.L).lerp(b.L, u) : a.L || b.L; lw = a.Lw != null ? a.Lw : b.Lw; pu = u > .5 ? b.puxa : a.puxa; k = Math.min(1, dt * 34) } else { R = tv.copy(P_.R); q = tq.copy(P_.q); g = P_.g; i = P_.i; L = P_.L; lw = P_.Lw; k = Math.min(1, dt * 13); if (this.vel > .6 && P_.osc) { // braco da arma acompanha o passo: mao direita vai com a perna esquerda
      this.o.LeftFoot.getWorldPosition(tv4); this.o.RightFoot.getWorldPosition(tv5); tv4.sub(tv5); const fz = tv4.x * Math.sin(this.raiz.rotation.y) + tv4.z * Math.cos(this.raiz.rotation.y), b = Math.max(-1, Math.min(1, fz / .7)); R.z += b * P_.osc; R.y += Math.abs(b) * .05 - .02; g += b * .1; q.premultiply(tq2.setFromAxisAngle(tv5.set(1, 0, 0), -b * .16))
    } else if (this.vel > .6) { const f = Math.sin(this.ac.correr.time / this.ac.correr.getClip().duration * 12.566); R.y += f * .025; R.z += Math.sin(this.ac.correr.time / this.ac.correr.getClip().duration * 6.283) * .05 } else R.y += Math.sin(this.t * 2.2) * .012 }
    c.R.lerp(R, k); if (L) c.L.lerp(L, k); c.q.slerp(q, k); c.g += (g - c.g) * k; c.i += (i - c.i) * k; c.puxa = pu
    if (!rl) {
      if (agacha > .02) { const A = Math.min(1, agacha) * .95; this.eixo.position.y -= .84 * (1 - Math.cos(A)); this.raiz.updateMatrixWorld(true); for (const s of ['Left', 'Right']) { const v = s === 'Left' ? 1.12 : .88; this.dobra(this.o[s + 'UpLeg'], -A * v); this.dobra(this.o[s + 'Leg'], A * 2 * v); this.dobra(this.o[s + 'Foot'], -A * v) } }
      this.dobra(this.o.Spine, c.g * .45, 1); this.dobra(this.o.Spine1, c.g * .35, 1); this.dobra(this.o.Spine2, c.g * .2, 1); this.dobra(this.o.Spine1, c.i * .6); this.dobra(this.o.Spine2, c.i * .4); this.dobra(this.o.Neck, -c.g * .75, 1); this.dobra(this.o.Neck, -c.i * .5)
      this.ergue() // postura: pescoco e cabeca erguidos, sem olhar para o chao
      // o alvo da mao acompanha pulo e altura do corpo
      const ALT = this.eixo.position.y - EIXO, rR = V3().copy(c.R); rR.y += ALT; this.braco('Right', rR)
      if (lw != null) { const lp = V3(0, lw, 0).applyQuaternion(c.q).add(rR).add(V3(.02, -.02, -.06)); this.braco('Left', lp) } else { const l = V3().copy(c.L); l.y += ALT; this.braco('Left', l) }
    }
    // A arma fica onde a mao fecha: primeiro a mao principal gira ate o cabo, depois a arma vai para a palma e a outra mao acompanha.
    const PG = this.pose.pega, S = this.pose.mao === 'L' ? 'Left' : 'Right', S2 = S === 'Left' ? 'Right' : 'Left', esc = this.arma.scale.x, wq = this.raiz.getWorldQuaternion(new T.Quaternion()), P = V3()
    if (rl) this.arma.quaternion.copy(this.eixo.quaternion).multiply(c.q); else this.arma.quaternion.copy(c.q); wq.multiply(this.arma.quaternion); const noMundo = v => V3(...v).applyQuaternion(wq)
    if (!rl && this.mao[S]) { if (PG.m === 'palma') this.pegar(S, V3(0, 1, 0), 1); else this.pegar(S, noMundo(PG.m).normalize()) } this.dedos(S, PG.m === 'palma' ? .12 : 1)
    tm.copy(this.raiz.matrixWorld).invert(); this.palma(S, P); if (!this.mao[S]) { const F = this.o[S + 'ForeArm'].getWorldPosition(V3()); P.addScaledVector(P.clone().sub(F).normalize(), .1) }
    this.arma.position.copy(P).applyMatrix4(tm); if (PG.o) this.arma.position.sub(V3(...PG.o).multiplyScalar(esc).applyQuaternion(this.arma.quaternion)); if (this.pose.flutua) { this.arma.position.y += .2 + Math.sin(this.t * 3) * .03; this.arma.rotation.set(0, this.t * 1.6, 0) }
    if (!rl && this.mao[S2]) { const base = V3().copy(this.arma.position).applyMatrix4(this.raiz.matrixWorld); if (lw != null) this.segurar(S2, base.add(noMundo([0, lw, 0])), noMundo(PG.m).normalize()); else if (PG.ap) this.segurar(S2, base.add(noMundo(PG.ap).multiplyScalar(esc)).addScaledVector(noMundo([0, -1, 0]), .035), noMundo([0, 1, 0]), 1); else this.o[S2 + 'Hand'].quaternion.copy(this.mao[S2].h0) }
    this.dedos(S2, lw != null ? 1 : PG.k2 ?? .3)
    if (this.escudo) { // preso ao antebraco, de pe e virado para fora
      const h = this.o.LeftHand.getWorldPosition(V3()).applyMatrix4(tm), f = this.o.LeftForeArm.getWorldPosition(V3()).applyMatrix4(tm), d = h.clone().sub(f).normalize(), n = V3(.62, .05, .78); if (rl) n.set(0, 0, 1).applyQuaternion(this.eixo.quaternion); n.addScaledVector(d, -n.dot(d)).normalize()
      const X = V3(0, 1, 0).cross(n).normalize(), Y = V3().crossVectors(n, X); this.escudo.quaternion.setFromRotationMatrix(tm.makeBasis(X, Y, n)); this.escudo.position.copy(f).lerp(h, .7).addScaledVector(n, .075); tm.copy(this.raiz.matrixWorld).invert()
    }
    if (this.flecha) { const v = this.ativo && !rl && c.puxa; this.flecha.visible = !!v; if (v) { this.o.RightHand.getWorldPosition(tv).applyMatrix4(tm); tv2.copy(this.arma.position).sub(tv).normalize(); this.flecha.position.copy(tv).addScaledVector(tv2, .42); this.flecha.quaternion.setFromUnitVectors(tv3.set(0, 0, 1), tv2) } }
    if (this.capa) { const al = rl ? 0 : .06 + Math.min(1.05, this.vel * .13) + Math.sin(this.t * (this.vel > .6 ? 11 : 1.7)) * (this.vel > .6 ? .06 : .025); this.capaA += (al - this.capaA) * Math.min(1, dt * 7); this.capa.quaternion.copy(this.capaQ); this.capa.rotateX(this.capaA) }
    if (this.matE) this.matE.uniforms.t.value = this.t
    this.ceu?.(this.t); this.campo?.(this.t)
    if (this.cgT > 0) this.carregar(dt)
    if (this.classe === 0 || this.giro) this.lastro(dt, this.ativo || this.giro > 0)
    if (this.fl != null) { this.fl -= dt; const v = this.fl > 0; this.malha.material.emissive.setHex(v ? 0xaa2211 : 0); if (!v) this.fl = null }
    this.estadoFx(dt)
  }
  // Rastro luminoso da lamina
  lastro(dt, on) {
    const N = 44
    if (!this.ras) { const g = new T.BufferGeometry(), ix = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 8), 4)); for (let i = 0; i < N - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); g.setIndex(ix); this.ras = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); this.ras.frustumCulled = false; this.raiz.add(this.ras); this.rp = [] }
    const o = this.arma, y0 = this.forma === 'espada' ? .35 : .6, y1 = this.forma === 'espada' ? 1.15 : 1; o.updateMatrixWorld(true); if (on) { const n = { h: V3(0, 0, 0).applyMatrix4(o.matrixWorld), a: V3(0, y0, 0).applyMatrix4(o.matrixWorld), b: V3(0, y1, 0).applyMatrix4(o.matrixWorld), t: 0 }, u = this.rp[0]; if (u && u.t < .06) for (const k of [.25, .5, .75]) { const m = { h: u.h.clone().lerp(n.h, k), t: u.t * (1 - k) }; for (const q of ['a', 'b']) { const d0 = u[q].clone().sub(u.h), d1 = n[q].clone().sub(n.h), L = d1.length(); m[q] = m.h.clone().addScaledVector(d0.normalize().lerp(d1.normalize(), k).normalize(), L) } this.rp.unshift(m) } this.rp.unshift(n) } this.rp.forEach(p => p.t += dt); this.rp = this.rp.filter(p => p.t < .17).slice(0, N); this.ras.visible = this.rp.length > 1; if (!this.ras.visible) return
    tm.copy(this.raiz.matrixWorld).invert(); const Q = this.ras.geometry.attributes.position, C = this.ras.geometry.attributes.color, q = this.enc ? new T.Color(this.enc.cor).toArray() : [1, .85, .5]
    for (let i = 0; i < N; i++) { const p = this.rp[Math.min(i, this.rp.length - 1)], k = i < this.rp.length ? (1 - p.t / .17) * .65 : 0; tv.copy(p.a).applyMatrix4(tm); Q.setXYZ(i * 2, tv.x, tv.y, tv.z); tv.copy(p.b).applyMatrix4(tm); Q.setXYZ(i * 2 + 1, tv.x, tv.y, tv.z); C.setXYZW(i * 2, ...q, k * .15); C.setXYZW(i * 2 + 1, ...q, k) } Q.needsUpdate = C.needsUpdate = true
  }
  estado(fl) { this.fl2 = fl | 0 } // bits: 2 barreira, 4 furia, 8 correndo, 16 oculto
  estadoFx(dt) {
    const b = this.fl2 & 2, f = this.fl2 & 4; if (b && !this.bolha) { this.bolha = new T.Mesh(new T.IcosahedronGeometry(1.3, 3), matBolha()); this.bolha.position.y = 1.05; this.raiz.add(this.bolha) } if (this.bolha) { this.bolha.visible = !!b; this.bolha.material.uniforms.t.value = this.t }
    this.aura.visible = !!f; if (f) { this.aura.material.color.set('#ff7a2a'); this.aura.material.opacity = .4 + Math.sin(this.t * 9) * .1 } if (!P.on || !this.raiz.visible || this.mudo) return
    if (f && Math.random() < dt * 26) { const a = Math.random() * 6.28; P.solta(this.x + Math.sin(a) * .6, .1, this.z + Math.cos(a) * .6, { vy: 2.2, cor: '#ff9a3a', t: .7, s0: .28, s1: 0 }) }
    if (this.fl2 & 8 && Math.random() < dt * 18) P.solta(this.x, .1, this.z, { vy: .5, vx: Math.random() - .5, vz: Math.random() - .5, cor: '#e6dcc0', tp: 2, t: .5, s0: .3, s1: .6, a: .35 }); if (this.fl2 & 16 && Math.random() < dt * 30) P.solta(this.x + Math.random() - .5, Math.random() * 1.8, this.z + Math.random() - .5, { vy: .4, cor: '#5a3a8a', tp: 2, t: .7, s0: .5, s1: .9, a: .35 })
    if (this.cs && Math.random() < dt * 9) { const a = Math.random() * 6.28; P.solta(this.x + Math.sin(a) * .7, .1 + Math.random(), this.z + Math.cos(a) * .7, { vy: .8, cor: this.cs, t: 1, s0: .22, s1: 0, tp: 1 }) }
    if (this.enc) { const e = this.enc; if (Math.random() < dt * (5 + e.f * 26)) { this.arma.getWorldQuaternion(tq); this.arma.getWorldPosition(tv); tv2.set((Math.random() - .5) * .12, e.pt[Math.floor(Math.random() * e.pt.length)] + Math.random() * .3 - .15, 0).applyQuaternion(tq); const c = e.cs[Math.floor(Math.random() * e.cs.length)], F = { fogo: { vy: 1.5, t: .45, s0: .32 }, gelo: { vy: -.4, t: .8, s0: .2, tp: 1 }, raio: { vy: 0, vx: Math.random() * 3 - 1.5, vz: Math.random() * 3 - 1.5, t: .16, s0: .4, tp: 1 }, agua: { vy: .5, g: 4, t: .5, s0: .22 }, luz: { vy: .7, t: .8, s0: .28, tp: 1 }, ceu: { vy: -.35, vx: Math.random() * .5 - .25, vz: Math.random() * .5 - .25, t: 1.1, s0: .26, tp: 1 } }[e.el] || { vy: .5, t: .6, s0: .22, tp: 1 }; P.solta(tv.x + tv2.x, tv.y + tv2.y, tv.z + tv2.z, { cor: c, s1: 0, ...F }) } }
  }
}
const feitosCor = { gosma: '#59d4ff', bosque: '#c9ff5a', magma: '#ff8a1f', espectro: '#3fe6ff', solar: '#ffe28a', dragao: '#ff5a3a', astral: '#ff9ae8', geada: '#8fe6ff', trovao: '#ffe04a', abismo: '#3fe0c8', sombra: '#b070ff', fenix: '#ffa028', engrenagem: '#58d8e8', fera: '#30e0d0', xogum: '#ff5a4a', farao: '#ffd24a', corsario: '#ffc860', arcano: '#6fd8ff' }
const matEncanto = (cor, f) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, c: { value: new T.Color(cor).convertLinearToSRGB() }, f: { value: f } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,f;uniform vec3 c;varying vec3 p;void main(){float n=sin(p.y*11.-t*5.)*.5+.5;n*=sin(p.x*17.+p.y*7.+t*3.)*.5+.5;float b=.35+.65*n+.25*sin(t*3.);float a=clamp(b*f*1.25,0.,.92);gl_FragColor=vec4(mix(c*1.08,vec3(1.),n*n*.55),a);}' })
const matBolha = (cor = '#6b80ff') => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, c: { value: new T.Color(cor).convertLinearToSRGB() } }, vertexShader: 'varying vec3 n;varying vec3 p;void main(){n=normalize(normalMatrix*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t;uniform vec3 c;varying vec3 n;varying vec3 p;void main(){float f=pow(1.-abs(n.z),2.2);float o=.5+.5*sin(p.y*7.-t*5.);gl_FragColor=vec4(c*(f*1.15+o*.09),1.);}' })

// ---------------------------------------------------------------- Monstros
const PARTES = ['corpo', 'braco_e', 'braco_d', 'pe_e', 'pe_d']
const mBarra = [new T.SpriteMaterial({ color: '#2c1a10', depthTest: false }), new T.SpriteMaterial({ color: '#e84c3d', depthTest: false }), new T.SpriteMaterial({ color: '#c06bff', depthTest: false })]
export class Monstro {
  constructor(id, tipo, nivel, elite) {
    this.id = id; this.tipo = tipo; const b = this.b0 = MONSTROS[tipo]; this.tam = b.tam * (elite === 2 ? 2.7 : elite === 3 ? 1.3 : elite ? 1.45 : 1); this.raiz = new T.Group(); this.corpo = new T.Group(); this.mat = mats.cor.clone(); if (b.tf) this.mat.color.setRGB(...b.tf); else if (b.tinta) this.mat.color.set(b.tinta); this.pt = {}; const mod = b.mod || tipo; for (const p of PARTES) if (feitos[mod + '/' + p]) this.corpo.add(this.pt[p] = feito(mod + '/' + p, this.mat)); this.corpo.scale.setScalar(this.tam); this.raiz.add(this.corpo)
    this.alt = b.alt * this.tam + .25; this.w = b.chefe || elite === 2 ? 2.6 : 1.15; this.st = 0; this.canta = 0; this.jeito = b.jeito; this.cor = b.luz
    this.f = new T.Sprite(mBarra[0]); this.b = new T.Sprite(mBarra[elite || b.chefe ? 2 : 1]); this.f.scale.set(this.w + .1, .2, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.alt; this.raiz.add(this.f, this.b); this.t = Math.random() * 9; this.x = null
    if (b.luz) { const s = this.luz = chaoBrilho(b.luz, (b.chefe ? 5.2 : 2.3) * (elite ? 1.4 : 1), .5); this.raiz.add(s) } if (tipo === 'braseiro') { this.ch = feito('braseiro/chama'); this.ch.scale.setScalar(this.tam); this.ch.visible = false; this.raiz.add(this.ch); this.raiz.add(this.brl = chaoBrilho('#59e6ff', 7, .8)); this.brl.visible = false } if (elite) this.raiz.add(this.eli = chaoBrilho('#c06bff', 3.6, .6))
    if (tipo === 'orbe') { const s = brilho('#ffe28a', 4.5); s.position.y = .95; this.raiz.add(s) }
  }
  estado(x, z, r, v, m, anda, st = 0) { if (this.x != null && Math.hypot(x - this.x, z - this.z) > 6 && !this.hop) { this.x = x; this.z = z } this.ax = x; this.az = z; this.ar = r; this.anda = anda; this.st = st; this.pct = Math.max(0, v / m); if (this.x == null) { this.x = x; this.z = z; this.r = r } }
  bater() { this.bt = .72 } ferir() { this.fl = .12 } prepara() { this.canta = 1 } pular(t) { this.hop = { t: 0, d: t } }
  passo(dt) {
    const gel = this.st & 1, ton = this.st & 2, esc = this.st & 8, exp = this.st & 16, chefe = this.b0.chefe, obj = this.b0.obj; if (gel && !chefe) dt *= .0001; else if (gel) dt *= .5
    this.t += dt; const k = 1 - Math.exp(-12 * dt); this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k
    // Animacao rigida: so gira e move as partes, nunca estica o modelo.
    const c = this.corpo, s = this.tam, p = this.pt, tt = this.t, an = this.anda, je = this.jeito, peso = this.b0.peso; this.bt = Math.max(0, (this.bt || 0) - dt); const u = this.bt, bt = u > .3 ? -.55 * Math.sin(Math.min(1, (.72 - u) / .36) * Math.PI / 2) : Math.sin(u / .3 * Math.PI) * 1.15; this.am = (this.am || 0) + ((an ? 1 : 0) - (this.am || 0)) * k; const m = this.am
    this.canta = Math.max(0, this.canta - dt); const ca = Math.sin(Math.min(1, this.canta / .8) * Math.PI); let py = 0; if (this.hop) { const h = this.hop; h.t += dt; const q = Math.min(1, h.t / h.d); py = Math.sin(q * Math.PI) * 5; if (q >= 1) this.hop = null }
    c.rotation.set(bt * (peso ? .14 : .3), 0, ton || exp ? Math.sin(tt * (exp ? 5 : 14)) * .08 : 0); c.position.set(0, py, bt * .45); if (exp) c.rotation.x += .18
    if (obj) { if (this.tipo === 'orbe') { c.rotation.set(tt * 3, tt * 4, 0); c.position.set(0, .95 * (1 - Math.cos(tt * 3)) * 0, 0) } if (this.tipo === 'broto') c.rotation.z = Math.sin(tt * 3) * .05; if (this.ch) { this.ch.visible = this.brl.visible = !!(this.st & 32); this.ch.rotation.y = tt * 2 } }
    else if (je === 'pula') { const f = this.tipo === 'rei' ? 4.2 : 6, h = Math.abs(Math.sin(tt * f)); c.position.y += h * (this.tipo === 'rei' ? .28 : .34) * m; c.rotation.x += Math.cos(tt * f * 2) * .1 * m - ca * .25; c.rotation.z += Math.sin(tt * 2) * .035 }
    else if (je === 'flutua') { c.position.y += .1 * s + Math.sin(tt * 2.6) * .1; c.rotation.x += .16 * m; c.rotation.z += Math.sin(tt * 1.7) * .05; for (const [q, l] of [[p.braco_e, -1], [p.braco_d, 1]]) q?.rotation.set(Math.sin(tt * 2.6 + l) * .1 - bt * 1.1 - ca * 1.3, 0, 0) }
    else if (je === 'voa') { c.position.y += Math.sin(tt * 5) * .16; c.rotation.x += .2 * m; const f = Math.sin(tt * 17) * .75; p.braco_e.rotation.z = f; p.braco_d.rotation.z = -f }
    else if (je === 'planta') { c.rotation.x += Math.sin(tt * 2.2) * .07 + ca * -.2; c.rotation.z += Math.sin(tt * 1.6) * .08 }
    else if (je === 'rasteja') { const w = Math.sin(tt * 15) * m; c.position.y += Math.abs(w) * .03; c.rotation.z += w * .03; p.pe_e.rotation.y = w * .3; p.pe_d.rotation.y = w * .3 }
    else { const f = peso ? 5 : 9, w = Math.sin(tt * f) * m; c.position.y += Math.abs(Math.cos(tt * f)) * .05 * m * s; c.rotation.z += w * .07; const pa = peso ? .32 : .6; if (p.pe_e) { p.pe_e.rotation.x = w * pa; p.pe_d.rotation.x = -w * pa } const r = Math.sin(tt * 1.8) * .05; if (p.braco_e) { p.braco_e.rotation.set(-w * .5 - bt * 1.5 - ca * 2.1 + (exp ? .5 : 0), 0, -r); p.braco_d.rotation.set(w * .5 - bt * 1.5 - ca * 2.1 + (exp ? .5 : 0), 0, r) } }
    if (this.st & 512 && !this.alvo) { this.alvo = chao2('onda', '#ff3a6a', .75 * Math.min(2.2, this.tam) + .3, .95); this.alvo.position.y = .1; this.raiz.add(this.alvo) } if (this.alvo) { this.alvo.visible = !!(this.st & 512); this.alvo.material.opacity = .7 + Math.sin(tt * 6) * .25 }
    this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z); this.raiz.rotation.y = obj && this.tipo !== 'orbe' ? 0 : this.r
    if (chefe) { const v = esc && this.tipo !== 'colosso'; if (v && !this.bolha) { this.bolha = new T.Mesh(new T.IcosahedronGeometry(this.alt * .62, 3), matBolha(this.cor)); this.bolha.position.y = this.alt * .5; this.raiz.add(this.bolha) } if (this.bolha) { this.bolha.visible = !!v; this.bolha.material.uniforms.t.value = tt } }
    const v = this.pct < .999 && !chefe && this.tipo !== 'pilar' && this.tipo !== 'braseiro' && this.tipo !== 'orbe'; this.f.visible = this.b.visible = v; if (v) { this.b.scale.set(Math.max(.01, this.w * this.pct), .12, 1); this.b.center.set(.5 / Math.max(.01, this.pct), .5) }
    if (this.fl != null) { this.fl -= Math.max(dt, .016); if (this.fl <= 0) this.fl = null } const em = this.fl != null ? 0x888888 : gel ? 0x2a78c8 : exp ? 0x5a4a10 : this.st & 4 ? 0x501800 : this.st & 64 ? 0x1a4a10 : 0; if (em !== this.em) this.mat.emissive.setHex(this.em = em)
    if (P.on) {
      const al = (q, o) => P.solta(this.x + (Math.random() - .5) * this.tam * q, Math.random() * this.alt * .75, this.z + (Math.random() - .5) * this.tam * q, o)
      if (this.st & 4 && Math.random() < .35) al(.7, { vy: 1.8, cor: Math.random() < .4 ? '#ffd04a' : '#ff6a1f', t: .5, s0: .42 * Math.min(1.8, this.tam), s1: 0 }); if (this.st & 64 && Math.random() < .2) al(.8, { vy: .8, cor: '#8fe05a', t: .7, s0: .3, s1: 0 }); if (gel && Math.random() < .12) al(1, { vy: -.3, cor: '#bff1ff', t: .8, s0: .22, s1: 0, tp: 1 }); if ((ton || exp) && Math.random() < .35) { const a = tt * 7; P.solta(this.x + Math.sin(a) * .5 * this.tam, this.alt, this.z + Math.cos(a) * .5 * this.tam, { cor: '#ffe15a', t: .4, s0: .32 * Math.min(2, this.tam), s1: .1, tp: 1 }) }
      if (this.st & 256 && Math.random() < .22) al(.9, { vy: -1.3, cor: '#b04dff', t: .7, s0: .32, s1: .1 }); if (this.st & 1024 && Math.random() < .12) P.solta(this.x + (Math.random() - .5) * this.tam, .12, this.z + (Math.random() - .5) * this.tam, { cor: '#5a2a80', tp: 2, t: .8, s0: .5, s1: .9, a: .4 })
      if (this.tipo === 'colosso' && Math.random() < .5) P.solta(this.x + (Math.random() - .5) * .7, 1.75 * s, this.z + (Math.random() - .5) * .7, { vy: 2.4, cor: Math.random() < .5 ? '#ffb52a' : '#ff5a1a', t: .7, s0: .55, s1: 0 }); else if ((this.tipo === 'ceifador' || this.tipo === 'vesper' || this.tipo === 'guardiao' || this.tipo === 'orbe') && Math.random() < .35) P.solta(this.x + (Math.random() - .5) * .8, .5 + Math.random(), this.z + (Math.random() - .5) * .8, { vy: .5, cor: this.st & 128 ? '#59d4ff' : this.cor, t: .9, s0: .6, s1: 0, a: .6 }); else if (this.cor && !chefe && Math.random() < .06) al(.8, { vy: .7, cor: this.cor, t: .8, s0: .22, s1: 0 }); if (this.st & 32 && Math.random() < .5) P.solta(this.x + (Math.random() - .5) * .3, 1.5, this.z + (Math.random() - .5) * .3, { vy: 2, cor: '#8ff4ff', t: .6, s0: .45, s1: 0 })
    }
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
      vec3 q=c.rgb;if(k<1.5)q+=vec3(.4)*a*a;gl_FragColor=vec4(q*a*c.a,k>1.5?a*c.a:a*c.a*.72);}` })
    this.pts = new T.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 6; cena.add(this.pts); this.on = true
  },
  cota: 1,
  solta(x, y, z, o) { if (!this.on || (this.cota < 1 && Math.random() > this.cota)) return; const i = this.i = (this.i + 1) % this.N, d = this.d[i]; d.v = d.t = o.t || .6; d.vx = o.vx || 0; d.vy = o.vy || 0; d.vz = o.vz || 0; d.g = o.g || 0; d.a = o.a ?? 1; d.s0 = o.s0 ?? .4; d.s1 = o.s1 ?? 0; d.fr = o.fr || 0; this.pos.set([x, y, z], i * 3); K.set(o.cor || '#fff').convertLinearToSRGB(); this.cor.set([K.r, K.g, K.b, d.a], i * 4); this.dat.set([d.s0, o.tp || 0], i * 2) },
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
  dia: 1, l: [], to: [],
  iniciar(cena, n, tochas) { for (let i = 0; i < n; i++) { const p = new T.PointLight('#fff', 0, 9, 1.4); cena.add(p); this.l.push({ p, t: 1, d: 1, f: 0 }) } for (let i = 0; i < tochas; i++) { const p = new T.PointLight('#ff9440', 0, 11, 1.3); cena.add(p); this.to.push({ p }) } },
  clarao(x, y, z, cor, f = 40, d = .4, alc = 9) { const o = this.l.reduce((a, b) => b.t / b.d > a.t / a.d ? b : a, this.l[0]); if (!o) return { p: { position: new T.Vector3() } }; o.p.color.set(cor); o.p.distance = alc; o.p.position.set(x, y, z); o.t = 0; o.d = d; o.f = f * this.dia; return o },
  passo(dt, t, luzes, x, z) {
    for (const o of this.l) { o.t += dt; const k = Math.min(1, o.t / o.d); o.p.intensity = o.f * (1 - k) * (1 - k) }
    const pr = luzes?.length ? luzes.map(l => [Math.hypot(l[0] - x, l[2] - z), l]).sort((a, b) => a[0] - b[0]) : []
    this.to.forEach((o, i) => { const a = pr[i]?.[0] < 17 ? pr[i][1] : null; if (o.a !== a) { o.k = (o.k ?? 0) - dt * 5; if (o.k <= 0) { o.a = a; o.k = 0; if (a) o.p.position.set(a[0], a[1] - .1, a[2]) } } else o.k = Math.min(1, (o.k || 0) + dt * 4); o.p.intensity = o.a ? (this.fator || 30) * o.k * (.86 + Math.sin(t * 11 + i * 2) * .08 + Math.sin(t * 27 + i) * .06) : 0 })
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
function chao2(n, cor, r, op = 1, norm) { const m = new T.Mesh(PL, new T.MeshBasicMaterial({ map: tex(n), color: cor, transparent: true, opacity: op, depthWrite: false, blending: n === 'luz' && !norm ? T.AdditiveBlending : T.NormalBlending })); m.scale.setScalar(r); m.renderOrder = 3; return m }
const chaoBrilho = (cor, r, op) => { const m = chao2('luz', cor, r / 2, op); m.position.y = .06; return m }
export { chaoBrilho }
function flechaMesh(cor) { const o = new T.Group(), m = L('#8a5a30'); o.add(caixa(.05, .05, .8, m), caixa(.1, .1, .16, L(cor || '#dfe6ee', cor ? { emissive: cor } : {}), 0, 0, .45), caixa(.16, .03, .16, L('#f2f2f2'), 0, 0, -.38)); return o }

// ---------------------------------------------------------------- Loot
const folhas = {}
export const icone3d = (f, n, tam) => { const F = folhas[f], [c, l] = F.g, t = F.t.clone(); t.repeat.set(1 / c, 1 / l); t.offset.set((n % c) / c, 1 - (Math.floor(n / c) + 1) / l); const s = new T.Sprite(new T.SpriteMaterial({ map: t, transparent: true, alphaTest: .3 })); s.scale.setScalar(tam); return s }
// Posicao do icone de cada equipamento: [folha, indice]. Pecas de estilo proprio vem dos modelos 3D (ui/equip.webp).
export const FORMAS_L = ['espada', 'machado', 'martelo', 'arco', 'arcolongo', 'besta', 'cajado', 'varinha', 'orbe'], EST_L = ['base', 'gosma', 'bosque', 'magma', 'espectro', 'solar', 'dragao', 'astral']
// ordem dos sets em ui/conj.webp (skin/icones/recorta.py): 5 pecas de cada
const ICO_SETS = 'gosma bosque magma espectro solar dragao astral geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split(' ')
export function iconeItem(i) {
  const e = Math.max(0, EST_L.indexOf(i.est || 'base')), c = Math.max(0, i.classe), nv = ICO_SETS.indexOf(i.est)
  if (nv >= 0 && c === 2 && i.tipo === 'elmo') return ['chap', nv]
  if (nv >= 0 && i.tipo !== 'arma') { const k = ['elmo', 'armadura', 'luvas', 'botas', 'capa'].indexOf(i.tipo); if (k >= 0) return ['conj', nv * 5 + k] }
  if (i.tipo === 'arma' && EST_NOVAS.includes(i.est)) return ['armas', EST_NOVAS.indexOf(i.est) * 9 + FORMAS_L.indexOf(modeloArma(formaDe(i)))]
  if (i.tipo === 'arma') return ['equip', e * 22 + FORMAS_L.indexOf(modeloArma(formaDe(i)))]; if (i.tipo === 'anel') return ['itens', 24]; if (i.tipo === 'amuleto') return ['itens', 25]; if (i.tipo === 'capa') return e ? ['equip', e * 22 + 21] : ['itens2', 23]
  if (e) return ['equip', e * 22 + { elmo: 9, armadura: 12, luvas: 15, botas: 18 }[i.tipo] + c]; return i.tipo === 'elmo' ? ['itens2', 18 + c] : i.tipo === 'armadura' ? ['itens', 21 + c] : i.tipo === 'luvas' ? ['itens2', c ? 22 : 21] : ['itens', 26]
}
// ---------------------------------------------------------------- Pets: seguem o dono e correm atras do que caiu no chao
export class Pet {
  constructor(tipo) {
    this.tipo = tipo; const D = PETS[tipo]; this.d = D; this.raiz = new T.Group(); this.corpo = new T.Group(); this.pt = {}; for (const p of ['corpo', 'cabeca', 'rabo', 'pata_a', 'pata_b', 'asa_e', 'asa_d']) if (feitos[`pet/${tipo}_${p}`]) this.corpo.add(this.pt[p] = feito(`pet/${tipo}_${p}`)); this.corpo.scale.setScalar(1.25); this.raiz.add(this.corpo); this.x = null; this.r = 0; this.t = Math.random() * 9; this.v = 0; this.fest = 0
  }
  // alvo: [x, z, perto]; entra andando ate la
  passo(dt, alvo, m) {
    this.t += dt; const [tx, tz, perto = 1.5, fx, fz] = alvo; if (this.x == null || Math.hypot(tx - this.x, tz - this.z) > 26) { this.x = tx + 1; this.z = tz + .6 }
    const dx = tx - this.x, dz = tz - this.z, L = Math.hypot(dx, dz), quer = L > perto ? Math.min(this.d.vel * (L > 7 ? 1.5 : 1), (L - perto) * 6 + 1.2) : 0; this.v += (quer - this.v) * Math.min(1, dt * 9)
    if (this.v > .15 && L > .05) { const px = dx / L * this.v * dt, pz = dz / L * this.v * dt; if (this.d.jeito === 'voa' || !m) { this.x += px; this.z += pz } else { const [a, b] = m(this.x, this.z, px, pz); if (Math.hypot(a - this.x, b - this.z) < this.v * dt * .25) this.preso = (this.preso || 0) + dt; else this.preso = 0; this.x = a; this.z = b; if (this.preso > .8) { this.x = tx; this.z = tz; this.preso = 0 } } }
    const olha = this.v > .3 ? Math.atan2(dx, dz) : fx != null ? Math.atan2(fx - this.x, fz - this.z) : this.r; let d = (olha - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * Math.min(1, dt * 9)
    const an = Math.min(1, this.v / 3), t = this.t, c = this.corpo, p = this.pt, je = this.d.jeito; this.fest = Math.max(0, this.fest - dt); c.position.y = this.fest ? Math.abs(Math.sin(t * 11)) * .3 : 0; c.rotation.set(0, 0, 0)
    if (je === 'pata') { const w = Math.sin(t * 15) * .75 * an; if (p.pata_a) { p.pata_a.rotation.x = w; p.pata_b.rotation.x = -w } c.position.y += Math.abs(Math.cos(t * 15)) * .06 * an; if (p.rabo) { p.rabo.rotation.y = Math.sin(t * (this.fest ? 18 : 4)) * .35; p.rabo.rotation.x = an * .5 } p.cabeca.rotation.set(Math.sin(t * 2) * .05 - an * .08, Math.sin(t * .9) * .25 * (1 - an), 0) }
    else if (je === 'pula') { const h = Math.abs(Math.sin(t * 7)); c.position.y += h * .4 * an + Math.abs(Math.sin(t * 2.4)) * .04; c.rotation.x = Math.cos(t * 14) * .12 * an }
    else { c.position.y += .85 + Math.sin(t * 2.6) * .1; c.rotation.x = an * .3; const f = Math.sin(t * (an > .4 ? 16 : 11)) * .7; if (p.asa_e) { p.asa_e.rotation.z = f; p.asa_d.rotation.z = -f } if (p.rabo) p.rabo.rotation.y = Math.sin(t * 3) * .3; if (this.tipo === 'dragao' && Math.random() < dt * 5) P.solta(this.x - Math.sin(this.r) * .6, 1.4, this.z - Math.cos(this.r) * .6, { vy: .9, cor: '#ffb52a', t: .5, s0: .2, s1: 0 }) }
    this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z); this.raiz.rotation.y = this.r
  }
}
// miniatura de chefe para o pedestal da casa
export function trofeu(tipo) { const g = new T.Group(), b = MONSTROS[tipo], mt = mats.cor.clone(); if (tipo === 'torre') { const o = feito('torre/torre', mt); o.scale.setScalar(.1); g.add(o); return g } const c = new T.Group(); for (const p of PARTES) if (feitos[tipo + '/' + p]) c.add(feito(tipo + '/' + p, mt)); c.scale.setScalar(.95 / b.alt); g.add(c); return g }
export function lootMesh(l) {
  const g = new T.Group(); let o; const feixe = (c, a = 5) => { const f = new T.Mesh(new T.CylinderGeometry(.05, .13, a, 6, 1, true), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .45, depthWrite: false, blending: T.AdditiveBlending })); f.position.y = a / 2; g.add(f) }
  if (l.ouro) o = peca('dungeon/coin_stack_large', l.ouro > 40 ? .42 : .26); else if (l.pocao) o = feito('item/pocao')
  else if (l.rec) { o = new T.Group(); const s = feito('item/pergaminho'); s.scale.setScalar(1.6); s.position.y = .3; o.add(s); g.add(chaoBrilho('#e0357a', 3.6, 1)); feixe('#ff6aa8', 9) }
  else if (l.mat) { const m = MATERIAIS[l.mat], raro = /^[bd]_|estrela|e_ceu/.test(l.mat) || m.i === 24 || (m.f === 'itens' && m.i > 8), c = l.mat === 'e_ceu' ? '#a8ecff' : /^d_/.test(l.mat) ? '#6dffcb' : raro ? '#ffb52a' : m.nome.startsWith('Pedra de') ? ELEM[l.mat.slice(2)].cor : l.mat === 'cristal' ? '#b76bff' : /^e_/.test(l.mat) ? '#8fd0ff' : '#fff0c8'; o = new T.Group(); const s = icone3d(m.f, m.i, raro ? 1.05 : .72); s.position.y = raro ? .7 : .5; o.add(s); g.add(chaoBrilho(c, raro ? 3 : 1.5, raro ? .9 : .5)); if (raro) feixe(c, 6) }
  else {
    const c = RARIDADES[l.item.q].cor; o = new T.Group(); let a; if (l.item.tipo === 'arma') { a = feito(`arma/${modeloArma(formaDe(l.item))}_${l.item.est || 'base'}`); a.scale.setScalar(formaDe(l.item) === 'espadao' ? .9 : .62); a.position.y = .5; a.rotation.z = .5 } else { a = icone3d(...iconeItem(l.item), .95); a.position.y = .62 } o.add(a)
    g.add(chaoBrilho(c, 1.8 + l.item.q * .7, .9)); if (l.item.q > 1) feixe(c, l.item.q > 2 ? 8 : 5)
  }
  g.add(o); g.position.set(l.x, 0, l.z); g.userData.o = o; return g
}
// Modelo de uma peca do inventario, para gerar os icones
export const pecaIcone = (tipo, c, e) => { const g = new T.Group(); for (const n of { elmo: ['elmo'], armadura: ['peito', 'ombro_e', 'ombro_d'], luvas: ['luva_e', 'luva_d'], botas: ['bota_e', 'bota_d'], capa: ['capa'] }[tipo]) { const o = feito(tipo === 'capa' ? `set/capa_${e}` : `set/${n}_${e}_${c}`); if (tipo === 'luvas') { o.position.set(0, 0, 0); const m = new T.Box3().setFromObject(o).getCenter(V3()), q = new T.Group(); o.position.sub(m); q.add(o); q.rotation.z = n === 'luva_e' ? 1.2 : -1.2; q.position.x = n === 'luva_e' ? .17 : -.17; g.add(q) } else g.add(o) } return g }

// ---------------------------------------------------------------- Efeitos
const cs = el => (ELEM[el] || ELEM.fisico).cs, VIVA = { luz: '#ffc52e', raio: '#ffd400', gelo: '#5cc6ff', vento: '#35cfc0', fisico: '#ff9a3a', natureza: '#6fd036' }, corEl = el => VIVA[el] || (ELEM[el] || ELEM.fisico).cor // cores que aparecem em chao claro
export { L, chao2, halo as brilho, grad, matBolha, flechaMesh, cs as coresEl, corEl }
export class Efeitos {
  constructor(cena) { this.c = cena; this.l = []; this.treme = 0; this.forca = 1 }
  add(o, dur, f, fim) { this.c.add(o); this.l.push({ o, t: 0, dur, f, fim }); return o }
  espera(t, f) { this.l.push({ o: null, t: 0, dur: Math.max(.001, t), f() {}, fim: f }) }
  dura(d, f) { this.l.push({ o: null, t: 0, dur: d, f: (k, _, dt) => f(k, dt) }) }
  limpar() { for (const e of this.l) if (e.o) this.c.remove(e.o); this.l = [] }
  passo(dt) { this.treme = Math.max(0, this.treme - dt * 2.6); const ant = this.l; this.l = []; const fica = ant.filter(e => { e.t += dt; const k = Math.min(1, e.t / e.dur); e.f(k, e.o, dt); if (k < 1) return true; if (e.o) this.c.remove(e.o); e.fim?.(); return false }); this.l = fica.concat(this.l) }
  estilhaco(x, y, z, cor, n = 8, f = 3) { const m = L(cor); for (let i = 0; i < n; i++) { const o = new T.Mesh(gTet, m), a = Math.random() * 6.28, v = f * (.5 + Math.random() * .7); let vy = 2 + Math.random() * 3; o.position.set(x, y, z); this.add(o, .55, (k, o, dt) => { vy -= 12 * dt; o.position.x += Math.sin(a) * v * dt; o.position.z += Math.cos(a) * v * dt; o.position.y = Math.max(.05, o.position.y + vy * dt); o.rotation.x += dt * 9; o.scale.setScalar(1 - k * k) }) } }
  onda(x, z, raio, cor, d = .45, y = .1, op = 1) { const m = chao2('onda', cor, .1); m.position.set(x, y, z); this.add(m, d, k => { const e = 1 - (1 - k) ** 3; m.scale.setScalar(raio * (.15 + .95 * e)); m.material.opacity = (1 - k * k) * op }) }
  marca(n, x, z, raio, cor, d, gira = 0, norm) { const m = chao2(n, cor, raio, 0, norm); m.position.set(x, .08, z); m.rotation.y = Math.random() * 6; this.add(m, d, (k, o, dt) => { m.material.opacity = (n === 'runa' && raio > 2.7 ? .5 : 1) * Math.min(1, k * d * 6) * Math.min(1, (1 - k) * 4); m.rotation.y += gira * dt }); return m }
  clarao(x, y, z, cor, r = 2, d = .25) { const s = halo(cor, r); s.position.set(x, y, z); this.add(s, d, k => { s.scale.setScalar(r * (.6 + k * .7)); s.material.opacity = .7 * (1 - k) }) }
  corte(x, z, r, raio, volta, cor = '#ffe9a8') { const n = 26, arco = volta ? 6.28 : 2.5, g = new T.BufferGeometry(), p = [], c = [], ix = [], q = new T.Color(cor); for (let i = 0; i <= n; i++) { const t = i / n, a = -arco / 2 + arco * t, al = volta ? .85 : Math.sin(t * Math.PI) ** .7 * (.35 + .65 * t), w = volta ? .5 : .55 * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** .6; p.push(Math.sin(a) * raio * (1 - w), 0, Math.cos(a) * raio * (1 - w), Math.sin(a) * raio, 0, Math.cos(a) * raio); c.push(q.r, q.g, q.b, 0, q.r, q.g, q.b, al); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) }
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, side: T.DoubleSide, depthWrite: false }), o = new T.Mesh(g, m); o.position.set(x, .95, z); this.add(o, volta ? .42 : .22, k => { m.opacity = 1 - k * k; o.rotation.y = r + (volta ? -k * 5 : (k - .5) * -.9); o.scale.setScalar(.82 + k * .22) }, () => g.dispose()) }
  tiro(o, a, b, v, h0, h1, rastro, fim, arco = 0) { const A = V3(a[0], h0, a[1]), B = V3(b[0], h1, b[1]), d = Math.max(.05, A.distanceTo(B) / v); o.position.copy(A); const ant = A.clone(); return this.add(o, d, (k, _, dt) => { ant.copy(o.position); o.position.lerpVectors(A, B, k); o.position.y += Math.sin(k * Math.PI) * arco; if (ant.distanceToSquared(o.position) > 1e-4) o.lookAt(tv.copy(o.position).multiplyScalar(2).sub(ant)); rastro?.(o.position, ant, k) }, fim) }
  flecha(a, b, fim, cor, grande = 1) { const o = flechaMesh(cor); o.scale.setScalar(grande); this.tiro(o, a, b, 34, 1.25, .7, (p, q) => { for (let i = 0; i < 2; i++) P.solta(q.x + (p.x - q.x) * i / 2, p.y, q.z + (p.z - q.z) * i / 2, { cor: cor || '#fff3c8', t: .24, s0: (cor ? .5 : .26) * grande, s1: 0, a: cor ? .9 : .5 }) }, () => { P.jorro(b[0], .7, b[1], 5, 3, { cor: cor || '#ffe9b0', t: .3, s0: .3, tp: 1 }); fim?.() }) }
  magia(a, b, raio, grande, el = 'arcano', v = 26) { const c = cs(el), cor = corEl(el), g = new T.Group(), n = new T.Mesh(new T.IcosahedronGeometry(grande ? .34 : .2, 0), new T.MeshBasicMaterial({ color: c[0] })); g.add(halo(cor, grande ? 2.6 : 1.6), n); const lz = Luz.clarao(a[0], 1.5, a[1], cor, 26, .8, 8); this.tiro(g, a, b, v, 1.5, .6, p => { n.rotation.x += .4; lz.p.position.copy(p); for (let i = 0; i < 3; i++) P.solta(p.x + (Math.random() - .5) * .3, p.y + (Math.random() - .5) * .3, p.z + (Math.random() - .5) * .3, { cor: c[i % 3], t: .4, s0: grande ? .6 : .4, s1: 0, vy: .3 }) }, () => this.explosao(b[0], b[1], raio, cor, c)) }
  explosao(x, z, raio, cor, c) { this.onda(x, z, raio * 1.1, cor, .45); this.clarao(x, .8, z, cor, raio * 1.7, .28); const l = chaoBrilho(cor, raio * 2.4, 1); l.position.set(x, .07, z); this.add(l, .5, k => l.material.opacity = 1 - k); P.jorro(x, .5, z, Math.round(10 + raio * 7), raio * 2.6, { cor: c || [cor, '#ffffff'], t: .55, s0: .5, s1: 0, fr: 3, vy: 1 }); P.jorro(x, .4, z, 8, raio * 2.2, { cor: '#ffffff', t: .5, s0: .35, tp: 1, g: 5, vy: 2 }); Luz.clarao(x, 1.4, z, cor, 40 + raio * 14, .45, raio * 2.6 + 3); if (raio > 3) this.treme = Math.max(this.treme, .35) }
  // estouro da carga de alma no monstro atingido
  alma(x, y, z, tam = 1, n = 1, leve = 0) { const cor = n > 1 ? '#ffc83a' : '#4fbcff', r = .9 + tam * .5, T0 = performance.now(); if (T0 - (this.almaT || 0) > 120) { this.almaT = T0; this.almaN = 0 } // muitos de uma vez: os de sobra saem leves, para nao pesar no celular
    if (leve || ++this.almaN > 7) { if (++this.almaN > 26) return; P.jorro(x, y, z, 6, 5, { cor: ['#ffffff', cor, cor], t: .28, s0: .42, tp: 1, fr: 3 }); this.onda(x, z, r * .8, cor, .24, .12); const a = Math.random() * 6.28; return this.raio([x, z, y], [x + Math.sin(a) * r, z + Math.cos(a) * r, y + Math.random() - .3], n > 1 ? '#ffe28a' : '#9fe0ff', .4) }
    P.jorro(x, y, z, 11, 6.5, { cor: ['#ffffff', cor, cor], t: .34, s0: .5, tp: 1, fr: 3 }); this.onda(x, z, r * 1.15, cor, .32, .14); for (let i = 0; i < 3; i++) { const a = Math.random() * 6.28, d = r * 1.3; this.raio([x, z, y], [x + Math.sin(a) * d, z + Math.cos(a) * d, y + Math.random() * 1.2 - .4], n > 1 ? '#ffe28a' : '#9fe0ff', .5) } const t = performance.now(); if (t - (this.ultA || 0) > 90) { this.ultA = t; Luz.clarao(x, y + .4, z, cor, 4.5, .2, 4) } }
  subir(x, z, cor) { const m = new T.MeshBasicMaterial({ color: cor, transparent: true, side: T.DoubleSide, depthWrite: false, map: grad() }), o = new T.Mesh(new T.CylinderGeometry(1, 1, 3.2, 18, 1, true), m); o.position.set(x, 1.6, z); this.add(o, .9, k => { m.opacity = (1 - k) * .55; o.rotation.y = k * 2 }); this.onda(x, z, 2, cor, .6); for (let i = 0; i < 22; i++) { const a = Math.random() * 6.28, r = .3 + Math.random() * .8; P.solta(x + Math.sin(a) * r, Math.random() * .6, z + Math.cos(a) * r, { vy: 2 + Math.random() * 2, cor, t: .9, s0: .34, s1: 0, tp: i % 2 }) } Luz.clarao(x, 1.4, z, cor, 18, .7) }
  raio(a, b, cor = '#9fd0ff', gr = 1) { const A = V3(a[0], a[2] ?? 1.1, a[1]), B = V3(b[0], b[2] ?? .9, b[1]), n = 10, la = V3(1, 0, -1).normalize(), g = new T.BufferGeometry(), g2 = new T.BufferGeometry(); const faz = () => { const p = [], p2 = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, q = A.clone().lerp(B, t), j = i && i < n ? .34 * gr : 0; q.x += (Math.random() - .5) * j * 2; q.y += (Math.random() - .5) * j; q.z += (Math.random() - .5) * j * 2; const w = .1 * gr * (1 - Math.abs(t - .5)); p.push(q.x + la.x * w, q.y + w * .5, q.z + la.z * w, q.x - la.x * w, q.y - w * .5, q.z - la.z * w); const W = w * 2.7; p2.push(q.x + la.x * W, q.y + W * .5, q.z + la.z * W, q.x - la.x * W, q.y - W * .5, q.z - la.z * W); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2) } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g2.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); g2.setIndex(ix) }; faz()
    const o = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#f2f8ff', transparent: true, side: T.DoubleSide, depthWrite: false })); o.frustumCulled = false; const o2 = new T.Mesh(g2, new T.MeshBasicMaterial({ color: cor === VIVA.raio || cor === '#ffe54a' ? '#3f7dff' : cor, transparent: true, side: T.DoubleSide, depthWrite: false })); o2.frustumCulled = false; o2.renderOrder = 4; o.renderOrder = 5; o.add(o2); let u = 0; this.add(o, .3, (k, _, dt) => { if ((u += dt) > .05) { u = 0; faz() } o.material.opacity = 1 - k * k; o2.material.opacity = .85 * (1 - k * k) }, () => { g.dispose(); g2.dispose() }); for (let i = 0; i < 12; i++) { const t = i / 12; tv.lerpVectors(A, B, t); P.solta(tv.x, tv.y, tv.z, { cor, t: .3, s0: .75 * gr, s1: .2, a: .7 }) } this.clarao(b[0], 1, b[1], cor, 2.4 * gr, .25); Luz.clarao(b[0], 1.5, b[1], cor, 40, .3); P.jorro(b[0], .9, b[1], 7, 5, { cor: '#dcebff', t: .3, s0: .3, tp: 1 }) }
  // modelo que brota do chao, fica e volta
  brota(nome, x, z, e, d, r = Math.random() * 6) { const o = feito(nome); o.scale.setScalar(e); o.rotation.y = r; o.position.set(x, -2 * e, z); this.add(o, d, k => { const t = k * d; o.position.y = t < .12 ? -2 * e * (1 - t / .12) : k > .8 ? -(k - .8) * 10 * e : 0 }) }
  espinhos(x, z, raio, n, cor = '#a9e8ff', em = '#2a7fc0') { const m = L(cor, { emissive: em, transparent: true, opacity: .94 }); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random() * .4, r = raio * (.35 + .65 * Math.random()), h = .7 + Math.random() * .9, o = new T.Mesh(new T.ConeGeometry(.2, h, 5), m); o.position.set(x + Math.sin(a) * r, -h, z + Math.cos(a) * r); o.rotation.set(Math.cos(a) * .35, 0, -Math.sin(a) * .35); const at = r * .04; this.add(o, 1.5 + Math.random() * .4, k => { const t = k * 1.6; o.position.y = h * .42 - h * Math.max(0, 1 - Math.max(0, t - at) * 9) - (k > .8 ? (k - .8) * 5 * h : 0) }) } }
  cai(x, z, cor, modelo, e = 1) { const o = modelo ? new T.Group() : flechaMesh(cor), A = V3(x + (modelo ? .6 : 1.5), 9, z + (modelo ? .6 : 1.5)), B = V3(x, .35, z); if (modelo) { const q = feito(modelo); q.scale.setScalar(e); q.rotation.x = Math.PI / 2; q.position.z = -.7 * e; o.add(q) } o.position.copy(A); o.lookAt(B); this.add(o, .2, k => { o.position.lerpVectors(A, B, k); P.solta(o.position.x, o.position.y, o.position.z, { cor: cor || '#d8ff9a', t: .2, s0: .4 * e, a: .7 }) }, () => { const f = o; this.add(f, .55, k => { if (k > .7) f.position.y = .35 - (k - .7) * 3 }); P.jorro(x, .2, z, 6, 4, { cor: [cor || '#e6ffb0', '#ffffff'], t: .35, s0: .32 }); if (modelo) this.onda(x, z, 1.5 * e, cor, .3) }) }
  meteoro(a, e, atraso, el = 'fogo') { const g = new T.Group(), p = new T.Mesh(new T.IcosahedronGeometry(.75 * e, 0), L('#5a3a34', { emissive: '#a02a08' })); g.add(p, halo('#ff7a1f', 4.4 * e)); const A = V3(a[0] - 5, 15, a[1] + 2), B = V3(a[0], .3, a[1]); g.position.copy(A); this.espera(Math.max(0, atraso - .55), () => this.add(g, .55, q => { g.position.lerpVectors(A, B, q * q); p.rotation.x += .2; for (let j = 0; j < 4; j++) P.solta(g.position.x + (Math.random() - .5) * e, g.position.y + (Math.random() - .5) * e, g.position.z + (Math.random() - .5) * e, { cor: cs(el)[j % 3], t: .5, s0: 1.1 * e, s1: 0, vy: 1 }) }, () => { this.explosao(a[0], a[1], 4.2 * e, '#ff7a1f', cs(el)); this.marca('racha', a[0], a[1], 3.4 * e, '#ff7a1f', 2); this.estilhaco(a[0], .5, a[1], '#4a3230', Math.round(14 * e), 6); P.jorro(a[0], .5, a[1], 9, 4, { cor: '#4a3c3a', tp: 2, t: 1.1, s0: 1, s1: 2, a: .35, fr: 2, vy: 1.4 }); this.treme = Math.max(this.treme, .5 + e * .4) })) }
  pilarLuz(x, z, r, el, d = .5) { const c = corEl(el), m = new T.MeshBasicMaterial({ color: c, transparent: true, side: T.DoubleSide, depthWrite: false, map: grad() }), o = new T.Mesh(new T.CylinderGeometry(r * .7, r * .7, 9, 16, 1, true), m), n = new T.Mesh(o.geometry, m.clone()); n.material.color.set('#ffffff'); n.scale.set(.5, 1, .5); const g = new T.Group(); g.add(o, n); g.position.set(x, 4.5, z); this.add(g, d, k => { const s = k < .15 ? k / .15 : 1 - (k - .15) * .6; g.scale.set(s, 1, s); m.opacity = n.material.opacity = 1 - k * k }); this.explosao(x, z, r, c, cs(el)) }
  chamas(x, z, r, n, c, e = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * r; P.solta(x + Math.sin(a) * d, .1, z + Math.cos(a) * d, { vy: 1.6 + Math.random() * 1.8, cor: c[Math.floor(Math.random() * c.length)], t: .6, s0: .75 * e, s1: 0 }) } }
  // ------------------------------------------------ habilidades: forma (k) + elemento (el) + enfeite (fx)
  hab(k, i, r, al, n, x, z, ar = 1, quem) {
    const proprio = this.hx?.[k * 27 + i];
    if (!al?.length) al = [[x + Math.sin(r) * 4, z + Math.cos(r) * 4]]; const s = HAB[k][i], el = s.el, c = cs(el), cor = corEl(el), fx = Math.sin(r), fz = Math.cos(r), a = al[0], R = (s.r || 3) * ar, em = (d, f) => this.espera(d, f), ex = s.fx
    if (s.ult) { this.clarao(x, 1.4, z, cor, 7, .5); this.onda(x, z, 9, cor, .7, .5); Luz.clarao(x, 2.4, z, cor, 120, .9, 16); this.treme = Math.max(this.treme, .5) }
    if (k >= 2 || ['chuva', 'cura', 'zona'].includes(s.k)) this.marca('runa', x, z, s.ult ? 2.6 : 1.7, cor, s.ult ? 1.2 : .7, 5)
    if (proprio && proprio(this, { x, z, r, al, a, R, s, el, c, cor, fx, fz, ar, n, quem }) !== 0) return
    if (s.k === 'giro') {
      if (ex === 'fumaca') { P.jorro(x, .5, z, 60, 5, { cor: ['#6a5a8a', '#3a2a5a', '#8a7aaa'], tp: 2, t: 1.6, s0: 1.2, s1: 2.6, a: .5, fr: 3, el: .4 }); this.onda(x, z, R, cor, .5) }
      else if (ex === 'zero') { this.marca('runa', x, z, R, cor, 1.6, 1.4); this.dura(.7, k => { for (let q = 0; q < 6; q++) { const w = Math.random() * 6.28; P.solta(x + Math.sin(w) * R * (1 - k), .4 + Math.random() * 2, z + Math.cos(w) * R * (1 - k), { cor: c[q % 3], t: .4, s0: .5, tp: q % 2 }) } }); em(.7, () => { this.clarao(x, 1.5, z, '#dff6ff', 16, .5); this.onda(x, z, R * 1.1, cor, .7); this.onda(x, z, R * .7, '#ffffff', .5); this.espinhos(x, z, R * .95, 54); P.jorro(x, .8, z, 90, 16, { cor: c, t: 1, s0: .6, fr: 2.4, el: .35 }); P.jorro(x, 1.4, z, 40, 9, { cor: '#ffffff', t: 1.4, s0: .35, tp: 1, fr: 1.6 }); Luz.clarao(x, 2, z, cor, 160, .9, 18); this.treme = 1.1 }) }
      else if (el === 'gelo') { this.onda(x, z, R * 1.08, cor, .55); this.espinhos(x, z, R * .92, 28); P.jorro(x, .6, z, 46, 11, { cor: c, t: .7, s0: .5, fr: 3, el: .2 }); P.jorro(x, 1, z, 20, 7, { cor: '#ffffff', t: .9, s0: .3, tp: 1, fr: 2 }); Luz.clarao(x, 1.6, z, cor, 90, .6, 12) }
      else { this.corte(x, z, r, R * 1.08, 1, cor); em(.12, () => this.corte(x, z, r + 2, R * .9, 1, c[0])); em(.22, () => this.corte(x, z, r + 4, R, 1, c[1])); this.onda(x, z, R * 1.12, cor, .5); P.jorro(x, .8, z, 40, 10, { cor: c, t: .5, s0: .5, fr: 3, el: .15 }); Luz.clarao(x, 1.5, z, cor, 60, .45) }
    } else if (s.k === 'frente' || s.k === 'salto') em(s.k === 'salto' ? .42 : .22, () => { this.marca('racha', a[0], a[1], R, '#ff8a2a', 1.6); this.onda(a[0], a[1], R * 1.12, '#ffc060', .5); this.estilhaco(a[0], .3, a[1], '#7d7468', 18, 5); for (let q = 0; q < 5; q++) { const w = q * 1.257; this.brota('fx/rocha', a[0] + Math.sin(w) * R * .6, a[1] + Math.cos(w) * R * .6, .45, 1.1) } P.jorro(a[0], .2, a[1], 24, 7, { cor: '#c9b08a', tp: 2, t: .7, s0: .7, s1: 1.2, a: .45, fr: 4, el: .3 }); Luz.clarao(a[0], 1.2, a[1], '#ff8a2a', 90, .5); this.treme = .7 })
    else if (s.k === 'cone') {
      if (ex === 'adagas') { for (let q = 0; q < 9; q++) { const w = r + (q - 4) * s.ang / 4.5, o = new T.Group(), m = feito('fx/adaga'); m.rotation.x = Math.PI / 2; o.add(m, halo(cor, .8)); this.tiro(o, [x, z], [x + Math.sin(w) * R, z + Math.cos(w) * R], 26, 1.1, .8, p => P.solta(p.x, p.y, p.z, { cor: c[q % 3], t: .25, s0: .4 })) } }
      else if (k >= 2) { this.dura(.45, q => { for (let j = 0; j < 9; j++) { const w = r + (Math.random() * 2 - 1) * s.ang * .8, v = 13 + Math.random() * 6; P.solta(x + fx * .7, 1.1, z + fz * .7, { vx: Math.sin(w) * v, vz: Math.cos(w) * v, vy: Math.random() * 1.2 - .5, cor: c[j % 3], t: R / v * 1.1, s0: .45, s1: 1.3, a: .85 }) } }); this.corteLargo(x, z, r, R, s.ang, cor); Luz.clarao(x + fx * 3, 1.4, z + fz * 3, cor, 80, .6, 12) }
      else { this.corte(x, z, r, R, 0, cor); em(.05, () => this.corte(x, z, r, R * .8, 0, c[0])); this.corteLargo(x, z, r, R, s.ang, cor); for (let q = 0; q < 26; q++) { const w = r + (Math.random() * 2 - 1) * s.ang; P.solta(x + Math.sin(w), .9, z + Math.cos(w), { vx: Math.sin(w) * 9, vz: Math.cos(w) * 9, cor: c[q % 3], t: .4, s0: .5, fr: 2 }) } Luz.clarao(x + fx * 2, 1.4, z + fz * 2, cor, 60, .4, 10) }
    } else if (s.k === 'area') {
      if (ex === 'meteoro') { this.marca('runa', a[0], a[1], R, cor, 1.1, 2); this.meteoro(a, 1.05 * ar, s.atraso) }
      else if (ex === 'raiz') { this.marca('runa', a[0], a[1], R, cor, 1.6, 1); em(.25, () => { this.espinhos(a[0], a[1], R * .9, 26, '#7a5a34', '#2a3a10'); P.jorro(a[0], .3, a[1], 26, 5, { cor: c, t: .8, s0: .4, vy: 2 }); this.onda(a[0], a[1], R, cor, .5) }) }
      else if (s.atraso) { const gr = s.ult ? 5 : 2.6, nm = s.ult ? 'arma/espada_solar' : 'arma/martelo_solar', o = new T.Group(), m = feito(nm); m.scale.setScalar(gr); m.rotation.x = Math.PI; m.position.y = s.ult ? 1.2 * gr : .95 * gr; o.add(m); const hl = halo(cor, gr * 2.6); hl.position.y = gr * .6; o.add(hl); this.marca('runa', a[0], a[1], R, cor, s.atraso + .7, 2.4); this.marca('onda', a[0], a[1], R, cor, s.atraso + .2); o.position.set(a[0], 16, a[1]); o.visible = false; em(Math.max(0, s.atraso - .3), () => { o.visible = true; this.add(o, .3, q => { o.position.y = 16 * (1 - q * q) }, () => { this.add(o, .8, q => { if (q > .6) o.position.y = -(q - .6) * 8 * gr / 2 }); this.explosao(a[0], a[1], R, cor, c); this.pilarLuz(a[0], a[1], R * .5, el, .7); this.marca('racha', a[0], a[1], R, cor, 1.8); this.estilhaco(a[0], .4, a[1], '#c9b08a', 16, 6); this.treme = s.ult ? 1.4 : .8 }) }) }
      else if (k === 1) this.flecha([x, z], a, () => { this.explosao(a[0], a[1], R, cor, c); this.marca('racha', a[0], a[1], R * .75, cor, 1) }, cor, 1.3); else this.magia([x, z], a, R, 1, el, s.tiro || 24)
    } else if (s.k === 'linha') {
      const C = s.c, D = s.dur, fimx = x + fx * C, fimz = z + fz * C, corre = (nome, e, h = 0) => { const o = new T.Group(), m = feito(nome); m.scale.setScalar(e); o.add(m); const b = halo(cor, e * 3.4); b.position.y = e * .8; b.material.opacity = .5; o.add(b); this.tiro(o, [x, z], [fimx, fimz], C / D, h, h, p => { for (let q = 0; q < 6; q++) { const w = (Math.random() - .5) * s.l * 2 * ar; P.solta(p.x + fz * w, .1 + Math.random() * 1.6 * e, p.z - fx * w, { cor: c[q % 3], t: .5, s0: .6, vy: .6 }) } }, () => { this.clarao(fimx, 1, fimz, cor, 4 * e, .3); P.jorro(fimx, .8, fimz, 20, 5, { cor: c, t: .6, s0: .5 }) }) }
      if (ex === 'lobo') corre('fx/lobo', 1.15); else if (ex === 'dragao') { corre('fx/dragao', 1.9, .3); this.dura(D, q => this.chamas(x + fx * C * q, z + fz * C * q, s.l, 8, c, 1.4)) } else if (ex === 'onda') corre('fx/onda', 1.25)
      else if (ex === 'pedra') for (let q = 1; q < 8; q++) em(q * D / 8, () => { this.brota('fx/rocha', x + fx * q * C / 8, z + fz * q * C / 8, .75 + q * .06, 1.5); P.jorro(x + fx * q * C / 8, .2, z + fz * q * C / 8, 7, 4, { cor: '#c9b08a', tp: 2, t: .6, s0: .6, s1: 1.1, a: .4 }); this.treme = Math.max(this.treme, .3) })
      else if (el === 'gelo') { if (k === 1) this.flecha([x, z], [fimx, fimz], null, cor, 1.2); else { const o = new T.Group(), m = new T.Mesh(new T.ConeGeometry(.24, 1.5, 6).rotateX(Math.PI / 2), L('#c9f4ff', { emissive: '#2a7fc0' })); o.add(m, halo(cor, 2)); this.tiro(o, [x, z], [fimx, fimz], C / D, 1.1, .8, p => { for (let q = 0; q < 3; q++) P.solta(p.x, p.y, p.z, { cor: c[q], t: .4, s0: .5, vx: Math.random() - .5, vz: Math.random() - .5 }) }) } for (let q = 1; q < 6; q++) em(q * D / 6, () => this.espinhos(x + fx * q * C / 6, z + fz * q * C / 6, .7, 3)) }
      else if (el === 'vento') { const g = new T.Group(); g.add(this.meiaLua(cor)); this.tiro(g, [x, z], [fimx, fimz], C / D, .9, .9, p => { for (let q = 0; q < 4; q++) { const w = (Math.random() - .5) * 2.8; P.solta(p.x + fz * w, .3 + Math.random() * 1.2, p.z - fx * w, { cor: c[q % 3], t: .4, s0: .4, s1: 0 }) } }, () => this.clarao(fimx, .9, fimz, cor, 2.5)) }
      else { this.flecha([x, z], [fimx, fimz], null, cor, s.m[0] > 3 ? 2.6 : 1.4); if (s.m[0] > 3) { this.raio([x, z, 1.2], [fimx, fimz, 1], cor, 1.6); this.treme = .5 } } Luz.clarao(x + fx * C / 2, 1.4, z + fz * C / 2, cor, 55, .6, 14)
    } else if (s.k === 'leque' || s.k === 'recuo') al.forEach(q => this.flecha([x, z], q, null, cor))
    else if (s.k === 'cadeia') { let q = [x + fx * .6, z + fz * .6, 1.6]; al.forEach((b, j) => { const de = q; em(j * .07, () => this.raio(de, [b[0], b[1], .9], cor)); q = [b[0], b[1], .9] }) }
    else if (s.k === 'alvos') { if (ex === 'enxame') al.forEach((q, j) => em(j * .025, () => { for (let w = 0; w < 2; w++) { const o = halo(c[w], .7); this.tiro(o, [x, z], [q[0] + Math.random() - .5, q[1] + Math.random() - .5], 26 - w * 6, 1.4, .7, p => P.solta(p.x, p.y, p.z, { cor: c[j % 3], t: .3, s0: .35 }), () => P.jorro(q[0], .8, q[1], 5, 3, { cor: c, t: .4, s0: .35 }), 1.2 + Math.random()) } })); else al.forEach((q, j) => em(.06 + (j % 5) * .03, () => this.cai(q[0], q[1], cor))) }
    else if (s.k === 'chuva') { const cc = al.reduce((m, q) => [m[0] + q[0] / al.length, m[1] + q[1] / al.length], [0, 0]); this.marca('runa', s.ult ? cc[0] : x, s.ult ? cc[1] : z, R, cor, s.t + .6, .7); al.forEach((q, j) => { const t = .45 + s.t * j / s.n; if (ex === 'meteoro') this.meteoro(q, .7, t); else if (ex === 'trovao') em(t, () => { this.raio([q[0] + .6, q[1] - .6, 11], [q[0], q[1], .2], cor, 1.8); this.onda(q[0], q[1], s.rr * ar, cor, .3); this.marca('racha', q[0], q[1], 1.3, cor, .6); this.treme = Math.max(this.treme, .3) }); else if (el === 'luz') em(t, () => this.pilarLuz(q[0], q[1], s.rr * ar, el)); else em(t - .2, () => { this.cai(q[0], q[1], cor, k === 0 ? 'arma/espada_solar' : 'fx/adaga', k === 0 ? 1.3 : 2.6); Luz.clarao(q[0], 1.4, q[1], cor, 30, .3) }) }) }
    else if (s.k === 'zona' || s.k === 'orbe' || s.k === 'muro') this.campo(s, k, a, R, r, el, c, cor, ex, x, z, quem, ar)
    else if (s.k === 'inv') { this.dura(.28, q => { const px = x + fx * s.c * q, pz = z + fz * s.c * q; for (let j = 0; j < 7; j++) P.solta(px + Math.random() - .5, .3 + Math.random() * 1.4, pz + Math.random() - .5, { cor: c[j % 3], t: .45, s0: .6, vx: -fx * 2, vz: -fz * 2 }) }); em(.26, () => { this.corte(x + fx * s.c, z + fz * s.c, r, 3, 0, cor); this.onda(x + fx * s.c, z + fz * s.c, 2.4, cor, .4) }) }
    else if (s.k === 'tele') { for (const q of [[x, z], a]) { this.marca('runa', q[0], q[1], 1.8, cor, .8, 6); P.jorro(q[0], 1, q[1], 30, 4, { cor: c, t: .7, s0: .5, tp: 1, vy: 1.5 }); this.clarao(q[0], 1, q[1], cor, 4, .35) } this.explosao(a[0], a[1], R, cor, c) }
    else if (s.k === 'cura') { this.marca('runa', x, z, 2.8, cor, 1.2, 2); this.onda(x, z, 7, cor, .8) } else if (s.k === 'barreira') this.onda(x, z, 6, cor, .6)
    else if (s.k === 'buff' || s.k === 'benc') { this.subir(x, z, cor); P.jorro(x, .6, z, 30, 5, { cor: c, t: .8, s0: .6, vy: 2 }); if (s.ult) for (let q = 0; q < 4; q++) em(q * .12, () => this.onda(x, z, 4 + q * 1.5, cor, .5, .3 + q * .4)) }
  }
  campo(s, k, a, R, r, el, c, cor, ex, x, z, quem, ar) { // magias que ficam no chao
    const T0 = s.tiro ? Math.hypot(a[0] - x, a[1] - z) / s.tiro : .3, em = (d, f) => this.espera(d, f), vai = f => em(T0, f)
    if (s.tiro) k === 1 ? this.flecha([x, z], a, null, cor, 1.2) : this.magia([x, z], a, 1.5, 1, el)
    vai(() => {
      const t = s.t, luz = () => Luz.clarao(a[0], 2, a[1], cor, 34, .5, R * 2 + 3); for (let q = 0; q < t; q += .45) em(q, luz)
      if (s.segue) { const g = new T.Group(); for (let i = 0; i < 4; i++) { const m = feito('arma/espada_' + (i % 2 ? 'magma' : 'base')), w = i * Math.PI / 2; m.scale.setScalar(1.75); m.position.set(Math.sin(w) * R * .72, .9, Math.cos(w) * R * .72); m.rotation.set(Math.PI / 2, 0, -w + 1.57, 'YXZ'); g.add(m) } const an = chao2('onda', cor, R, .5); g.add(an); an.position.y = .1; this.add(g, t, (q, o, dt) => { const p = quem?.() || a; g.position.set(p[0], 0, p[1]); g.rotation.y += dt * 11; for (let j = 0; j < 3; j++) { const w = Math.random() * 6.28; P.solta(p[0] + Math.sin(w) * R * .8, .2 + Math.random() * 1.5, p[1] + Math.cos(w) * R * .8, { vx: Math.cos(w) * 5, vz: -Math.sin(w) * 5, cor: c[j], t: .4, s0: .5 }) } }); return }
      if (s.k === 'muro') { const px = Math.cos(r), pz = -Math.sin(r), C = s.c; this.dura(t, q => { const f = q < .9 ? 1 : (1 - q) * 10; for (let j = 0; j < 9 * f; j++) { const w = (Math.random() - .5) * C; P.solta(a[0] + px * w, .05, a[1] + pz * w, { vy: 3 + Math.random() * 2.6, cor: c[j % 3], t: .65, s0: 1, s1: .1 }) } if (Math.random() < .3) { const w = (Math.random() - .5) * C; P.solta(a[0] + px * w, 2, a[1] + pz * w, { vy: 1.4, cor: '#4a3c3a', tp: 2, t: 1.1, s0: .7, s1: 1.5, a: .3 }) } }); for (let i = -1; i < 2; i++) this.marca('racha', a[0] + px * i * C / 3, a[1] + pz * i * C / 3, C / 4.4, cor, t); return }
      if (s.k === 'orbe') { const g = new T.Group(), m = feito('arma/orbe_astral'); m.scale.setScalar(2.4); g.add(m, halo(cor, 5)); g.position.set(a[0], 2, a[1]); this.marca('runa', a[0], a[1], R, cor, t, 1); this.add(g, t, (q, o, dt) => { m.rotation.y += dt * 4; m.rotation.x += dt * 2; g.position.y = 2 + Math.sin(q * 30) * .15; g.scale.setScalar(Math.min(1, q * 14) * Math.min(1, (1 - q) * 9)); if (Math.random() < .6) P.solta(a[0] + (Math.random() - .5), 2 + (Math.random() - .5), a[1] + (Math.random() - .5), { cor: c[Math.floor(Math.random() * 3)], t: .4, s0: .45, tp: 1 }) }); return }
      if (ex === 'buraco') { const g = new T.Group(), b = new T.Mesh(new T.IcosahedronGeometry(1.15, 3), new T.MeshBasicMaterial({ color: '#05020f' })), h = new T.Mesh(new T.IcosahedronGeometry(1.5, 3), matBolha('#a86bff')); g.add(b, h, halo('#7a4aff', 8)); g.position.set(a[0], 1.7, a[1]); const d1 = this.marca('onda', a[0], a[1], R, '#7a4aff', t, 3), d2 = this.marca('runa', a[0], a[1], R * .8, '#a86bff', t, -2.5); this.add(g, t, q => { h.material.uniforms.t.value = q * 20; g.scale.setScalar(Math.min(1, q * 9) * (q > .92 ? (1 - q) * 12 : 1)); this.treme = Math.max(this.treme, .22); for (let j = 0; j < 7; j++) { const w = Math.random() * 6.28, d = R * (.5 + Math.random() * .5); P.solta(a[0] + Math.sin(w) * d, .3 + Math.random() * 2, a[1] + Math.cos(w) * d, { vx: -Math.sin(w) * d * 1.7 + Math.cos(w) * 4, vz: -Math.cos(w) * d * 1.7 - Math.sin(w) * 4, cor: c[j % 3], t: .55, s0: .55, s1: .1 }) } }, () => { this.explosao(a[0], a[1], R, '#9a6bff', c); this.clarao(a[0], 1.6, a[1], '#ffffff', 12, .5); this.treme = 1.3 }); return }
      this.marca('runa', a[0], a[1], R, cor, t, .6)
      if (ex === 'arvore') { const o = feito('fx/arvore'); o.position.set(a[0], 0, a[1]); this.add(o, t, q => { const e = Math.min(1, q * 9); o.scale.setScalar(1.15 * (e < 1 ? e * (1.6 - .6 * e) : q > .94 ? (1 - q) * 16 : 1)); o.rotation.y = Math.sin(q * 9) * .04; for (let j = 0; j < 2; j++) { const w = Math.random() * 6.28, d = Math.random() * R; P.solta(a[0] + Math.sin(w) * d, 3.4 * Math.random(), a[1] + Math.cos(w) * d, { vy: -.5, vx: Math.random() - .5, cor: c[j], t: 1.2, s0: .3, tp: j }) } }) }
      else if (ex === 'pilar') { const m = new T.MeshBasicMaterial({ color: cor, transparent: true, side: T.DoubleSide, depthWrite: false, map: grad() }), o = new T.Mesh(new T.CylinderGeometry(R * .55, R * .8, 8, 14, 1, true), m); o.position.set(a[0], 4, a[1]); this.add(o, t, (q, _, dt) => { o.rotation.y += dt * 5; m.opacity = Math.min(1, q * 12) * Math.min(1, (1 - q) * 6) * (.7 + Math.random() * .2); for (let j = 0; j < 8; j++) { const w = Math.random() * 6.28; P.solta(a[0] + Math.sin(w) * R * .6, Math.random() * 2, a[1] + Math.cos(w) * R * .6, { vy: 7, vx: Math.cos(w) * 3, vz: -Math.sin(w) * 3, cor: c[j % 3], t: .6, s0: .9, s1: .1 }) } }) }
      else if (ex === 'nevasca') this.dura(t, q => { for (let j = 0; j < 9; j++) { const w = Math.random() * 6.28, d = Math.sqrt(Math.random()) * R; P.solta(a[0] + Math.sin(w) * d, 1 + Math.random() * 4, a[1] + Math.cos(w) * d, { vx: Math.cos(w) * 7, vz: -Math.sin(w) * 7, vy: -3, cor: c[j % 3], t: .6, s0: j % 3 ? .28 : .16, tp: j % 2 }) } if (Math.random() < .16) { const w = Math.random() * 6.28, d = Math.random() * R; this.espinhos(a[0] + Math.sin(w) * d, a[1] + Math.cos(w) * d, .4, 2) } })
      else if (ex === 'flechas') this.dura(t, () => { if (Math.random() < .5) { const w = Math.random() * 6.28, d = Math.sqrt(Math.random()) * R; this.cai(a[0] + Math.sin(w) * d, a[1] + Math.cos(w) * d, cor) } })
      else if (el === 'natureza') this.dura(t, () => { for (let j = 0; j < 3; j++) { const w = Math.random() * 6.28, d = Math.sqrt(Math.random()) * R; P.solta(a[0] + Math.sin(w) * d, .2, a[1] + Math.cos(w) * d, { vy: .8, cor: j ? '#5fae3a' : '#a6ff5a', tp: j ? 2 : 0, t: 1, s0: .5, s1: j ? 1.4 : 0, a: j ? .35 : .9 }) } })
      else this.dura(t, () => this.chamas(a[0], a[1], R, 6, c))
    })
  }
  meiaLua(cor) { const s = new T.Shape(); s.absarc(0, -.6, 1.9, .35, Math.PI - .35, false); s.absarc(0, -1.15, 1.95, Math.PI - .62, .62, true); const m = new T.Mesh(new T.ShapeGeometry(s, 14).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: cor, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false })), b = halo(cor, 3); b.material.opacity = .5; const g = new T.Group(); g.add(m, b); return g }
  // ------------------------------------------------ golpes de chefe: area marcada no chao, depois o impacto
  aviso(f, x, z, a, b, r, t, cor) {
    const G = f === 'c' ? new T.CircleGeometry(a, 32) : f === 'a' ? new T.RingGeometry(b, a, 40) : f === 'k' ? new T.CircleGeometry(a, 28, Math.PI / 2 - b, b * 2) : new T.PlaneGeometry(b * 2, a).translate(0, a / 2, 0), g = new T.Group(), mk = o => new T.MeshBasicMaterial({ color: '#ff2f22', transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide }), fundo = new T.Mesh(G, mk(.22)), cheio = new T.Mesh(G, mk(.34)), bd = new T.LineLoop(borda(f, a, b), new T.LineBasicMaterial({ color: '#ffd0a0', transparent: true })); g.add(fundo, cheio, bd); fundo.renderOrder = cheio.renderOrder = 2; bd.renderOrder = 3; cheio.position.z = .01; g.rotation.order = 'YXZ'; g.rotation.y = r; g.rotation.x = Math.PI / 2; g.position.set(x, .09, z)
    this.add(g, t, k => { if (f === 'l') cheio.scale.set(1, Math.max(.01, k), 1); else if (f !== 'a') cheio.scale.setScalar(Math.max(.01, k)); else cheio.material.opacity = .4 * k; bd.material.opacity = .6 + Math.sin(k * 30) * .3 }, () => { G.dispose(); this.impacto(f, x, z, a, b, r, cor) })
  }
  impacto(f, x, z, a, b, r, cor) {
    const cs = [cor, '#ffffff', cor], fx = Math.sin(r), fz = Math.cos(r)
    if (f === 'c') { this.onda(x, z, a * 1.15, cor, .4); P.jorro(x, .2, z, 8 + a * 4, a * 2.4, { cor: cs, t: .55, s0: .5, fr: 3, vy: 2 }); this.clarao(x, .6, z, cor, a * 1.4); if (a > 2.5) { this.marca('racha', x, z, a, cor, 1.2); this.estilhaco(x, .3, z, '#7d7468', 8, 5) } }
    if (f === 'a') { this.onda(x, z, a, cor, .5); for (let i = 0; i < 40; i++) { const w = i / 40 * 6.28, d = b + (a - b) * Math.random(); P.solta(x + Math.sin(w) * d, .1, z + Math.cos(w) * d, { vy: 4, cor: cs[i % 3], t: .5, s0: .6 }) } }
    if (f === 'k') { this.corteLargo(x, z, r, a, b, cor); for (let i = 0; i < 26; i++) { const w = r + (Math.random() * 2 - 1) * b, d = a * Math.sqrt(Math.random()); P.solta(x + Math.sin(w) * d, .15, z + Math.cos(w) * d, { vy: 2.5, vx: Math.sin(w) * 3, vz: Math.cos(w) * 3, cor: cs[i % 3], t: .5, s0: .55 }) } }
    if (f === 'l') { for (let i = 0; i < 26; i++) { const d = a * i / 26, s = (Math.random() * 2 - 1) * b; P.solta(x + fx * d + fz * s, .1, z + fz * d - fx * s, { vy: 3 + Math.random() * 3, cor: cs[i % 3], t: .55, s0: .7 }) } const m = new T.Mesh(new T.PlaneGeometry(b * 2, a).translate(0, a / 2, 0), new T.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, side: T.DoubleSide })); m.rotation.order = 'YXZ'; m.rotation.y = r; m.rotation.x = Math.PI / 2; m.position.set(x, .12, z); this.add(m, .3, k => m.material.opacity = .85 * (1 - k)) }
    Luz.clarao(x + (f === 'l' ? fx * 5 : 0), 1.3, z + (f === 'l' ? fz * 5 : 0), cor, 55, .45, 11); this.treme = Math.max(this.treme, f === 'c' && a < 2.5 ? .2 : .55)
  }
  corteLargo(x, z, r, a, b, cor) { const m = new T.Mesh(new T.RingGeometry(a * .35, a, 30, 1, Math.PI / 2 - b, b * 2), new T.MeshBasicMaterial({ color: cor, transparent: true, depthWrite: false, side: T.DoubleSide })); m.rotation.order = 'YXZ'; m.rotation.y = r; m.rotation.x = Math.PI / 2; m.position.set(x, .5, z); this.add(m, .32, k => m.material.opacity = .8 * (1 - k)) }
  poca(x, z, r, d, cor) { const m = chao2('luz', cor, r * 1.25, 0), n = chao2('onda', cor, r); m.position.set(x, .07, z); n.position.set(x, .08, z); this.c.add(n); this.add(m, d, k => { const a = Math.min(1, k * 12) * Math.min(1, (1 - k) * 5); m.material.opacity = .95 * a; n.material.opacity = .55 * a; if (Math.random() < .3) { const w = Math.random() * 6.28, q = Math.random() * r; P.solta(x + Math.sin(w) * q, .1, z + Math.cos(w) * q, { vy: 1.4, cor, t: .7, s0: .4, s1: 0 }) } }, () => this.c.remove(n)) }
  surge(x, z, cor) { this.onda(x, z, 2, cor, .5); P.jorro(x, .6, z, 22, 4, { cor: [cor, '#ffffff', '#5a3a7a'], t: .7, s0: .7, fr: 2, vy: 1.5 }); Luz.clarao(x, 1.2, z, cor, 40, .5) }
}
function borda(f, a, b) { const p = []; if (f === 'l') p.push(-b, 0, 0, b, 0, 0, b, a, 0, -b, a, 0); else if (f === 'k') { p.push(0, 0, 0); for (let i = 0; i <= 24; i++) { const w = -b + b * 2 * i / 24; p.push(Math.sin(w) * a, Math.cos(w) * a, 0) } } else for (let i = 0; i < 48; i++) p.push(Math.sin(i / 48 * 6.283) * a, Math.cos(i / 48 * 6.283) * a, 0); return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)) }
const gTet = new T.TetrahedronGeometry(.13)
let tGrad; const grad = () => { if (!tGrad) { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, '#fff'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); tGrad = new T.CanvasTexture(c) } return tGrad }
// ---------------------------------------------------------------- Boneco do inventario: o heroi com tudo que esta usando
export function boneco(tela, h) {
  const R = new T.WebGLRenderer({ canvas: tela, alpha: true, antialias: true }), c = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 40), sol = new T.DirectionalLight('#fff', 2.2); sol.position.set(3, 5, 5); c.add(new T.HemisphereLight('#fff8e6', '#8a7a5a', 1.8), sol); c.environment = ambiente(); c.environmentIntensity = .7; cam.position.set(0, 2.6, 9); cam.lookAt(0, 1.2, 0)
  let hAt, hv, vivo = true, giro = .35, ant = performance.now(), arr = null; const trocar = h => { if (hv) c.remove(hv.raiz); hAt = h; hv = new Heroi(h.genero, h.classe, visual(h)); hv.mudo = true; c.add(hv.raiz) }; trocar(h)
  const laco = a => { if (!vivo) return; requestAnimationFrame(laco); const dt = Math.max(0, Math.min(.05, (a - ant) / 1000)); ant = a; const w = tela.clientWidth, H = tela.clientHeight; if (!w || !H) return; const p = Math.min(2, devicePixelRatio); if (tela.width !== Math.round(w * p) || tela.height !== Math.round(H * p)) { R.setPixelRatio(p); R.setSize(w, H, false); const z = 1.5, as = w / H; cam.left = -z * as; cam.right = z * as; cam.top = z; cam.bottom = -z; cam.updateProjectionMatrix() } if (hv.vis.s && !hv.pele && skins[chaveSkin(hv.vis.s, hAt.classe, hAt.genero)]?.cena) trocar(hAt); if (arr == null) giro += dt * .35; hv.r = giro; hv.passo(dt); R.render(c, cam) }; requestAnimationFrame(laco)
  tela.onpointerdown = e => { arr = e.clientX; tela.setPointerCapture(e.pointerId) }; tela.onpointermove = e => { if (arr != null) { giro += (e.clientX - arr) * .012; arr = e.clientX } }; tela.onpointerup = () => { arr = null }
  return { trocar, fim() { vivo = false; R.dispose(); R.forceContextLoss() } }
}
// ---- estilo desenho (cel shading): sombra em degraus e contorno escuro. Troca os materiais do objeto e acrescenta a casca do contorno.
let rampa; const contornos = new Map(), cascas = new Map()
export function desenho(raiz, esp = .013, cor = '#3b2313') {
  rampa ||= (() => { const t = new T.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t })()
  const lista = []; raiz.updateWorldMatrix(true, true); raiz.traverse(o => { if (o.isMesh && !o.userData.casca && o.material && !o.material.isMeshBasicMaterial && !o.material.transparent) lista.push(o) })
  for (const o of lista) {
    const m = o.material, t = new T.MeshToonMaterial({ map: m.map || null, vertexColors: m.vertexColors, color: m.color?.clone() || new T.Color('#fff'), gradientMap: rampa }); if (m.map && m.onBeforeCompile) { t.onBeforeCompile = m.onBeforeCompile; t.customProgramCacheKey = () => 'toon-nitido' } o.material = t
    let geo = o.geometry; if (!geo.attributes.normal) { geo = cascas.get(o.geometry); if (!geo) { geo = o.geometry.clone(); geo.computeVertexNormals(); cascas.set(o.geometry, geo) } o.geometry = geo } const e = esp / (o.isSkinnedMesh ? Math.cbrt(Math.abs(o.skeleton.bones[0].matrixWorld.determinant())) || 1 : o.getWorldScale(new T.Vector3()).x), k = e.toFixed(4) + cor
    let c = contornos.get(k); if (!c) { c = new T.MeshBasicMaterial({ color: cor, side: T.BackSide }); c.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${e.toFixed(5)};`) }; c.customProgramCacheKey = () => 'casca' + k; contornos.set(k, c) }
    const h = o.isSkinnedMesh ? new T.SkinnedMesh(geo, c) : new T.Mesh(geo, c); if (o.isSkinnedMesh) h.bind(o.skeleton, o.bindMatrix); h.userData.casca = 1; h.frustumCulled = false; o.isSkinnedMesh ? o.parent.add(h) : o.add(h)
  }
}
