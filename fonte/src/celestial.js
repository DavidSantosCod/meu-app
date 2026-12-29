// Brilho celestial (+16 em diante): lamina de luz, aureolas, estrelas em volta. +18 acende um circulo no chao; +20 abre asas de luz.
import * as T from 'three'
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }, G = {}, uma = (k, f) => G[k] ||= f()
const estrela = (x, cx, cy, r, r2, n, g = 0) => { x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = g + k * Math.PI / n, q = k % 2 ? r2 : r; x.lineTo(cx + Math.sin(a) * q, cy - Math.cos(a) * q) } x.closePath() }
const texEstrela = () => uma('est', () => cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,236,170,.75)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); estrela(x, 32, 32, 29, 5, 4); x.fillStyle = '#fff'; x.fill() }))
const texCirculo = () => uma('cir', () => cv(512, 512, x => {
  x.translate(256, 256); const g = x.createRadialGradient(0, 0, 60, 0, 0, 250); g.addColorStop(0, 'rgba(255,240,180,.0)'); g.addColorStop(.75, 'rgba(255,228,140,.38)'); g.addColorStop(1, 'rgba(255,228,140,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fill()
  const traco = (f, w = 7) => { for (const [c, l] of [['rgba(150,96,20,.75)', w + 6], ['#fff3bf', w]]) { x.strokeStyle = c; x.lineWidth = l; f(); x.stroke() } }; x.lineJoin = 'round'
  traco(() => { x.beginPath(); x.arc(0, 0, 226, 0, 7) }); traco(() => { x.beginPath(); x.arc(0, 0, 176, 0, 7) }, 4); traco(() => estrela(x, 0, 0, 176, 78, 4), 5); traco(() => estrela(x, 0, 0, 120, 60, 4, Math.PI / 4), 4)
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.save(); x.translate(Math.sin(a) * 201, -Math.cos(a) * 201); x.rotate(a); estrela(x, 0, 0, k % 3 ? 11 : 19, k % 3 ? 4 : 6, 4); x.fillStyle = k % 3 ? '#bfeeff' : '#fff'; x.strokeStyle = 'rgba(150,96,20,.7)'; x.lineWidth = 3; x.stroke(); x.fill(); x.restore() }
}))
// asa direita: tres camadas de penas abrindo em leque a partir do ombro
const texAsa = () => uma('asa', () => cv(512, 512, x => {
  x.translate(46, 300); x.scale(.92, .92); const pena = (a, L, w, c0, c1) => { x.save(); x.rotate(a); const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, c0); g.addColorStop(.55, c0); g.addColorStop(1, c1); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .3, -w, L * .8, -w * 1.05, L, -w * .1); x.bezierCurveTo(L * .9, w * .75, L * .4, w * .7, 0, 0); x.fillStyle = g; x.shadowColor = '#8fdcff'; x.shadowBlur = 18; x.fill(); x.shadowBlur = 0; x.strokeStyle = 'rgba(190,130,40,.85)'; x.lineWidth = 3.4; x.stroke(); x.beginPath(); x.moveTo(L * .12, 0); x.lineTo(L * .86, -w * .16); x.strokeStyle = 'rgba(255,214,120,.9)'; x.lineWidth = 2.4; x.stroke(); x.restore() }
  for (let k = 0; k < 9; k++) pena(.62 - k * .205, 250 + 170 * Math.sin((k + 1.5) / 10.5 * 2.6), 34, '#ffffff', '#8fdcff')
  for (let k = 0; k < 7; k++) pena(.5 - k * .22, 165 + 95 * Math.sin((k + 1) / 8 * 2.6), 27, '#fffdf2', '#d8f3ff'); for (let k = 0; k < 6; k++) pena(.36 - k * .22, 92 + 58 * Math.sin((k + 1) / 7 * 2.6), 21, '#fff2c0', '#ffffff')
}))
export const matCeleste = (k, el) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, k: { value: k }, e: { value: new T.Color(el || '#ffffff').convertLinearToSRGB() }, m: { value: el ? .45 : 0 } }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,k,m;uniform vec3 e;varying vec3 p,n;void main(){
  float w=sin(p.y*5.-t*2.2+p.x*3.)*.5+.5,v=sin(p.y*3.1+t*1.3)*.5+.5;vec3 c=mix(vec3(1.,.84,.42),vec3(.52,.88,1.),w);c=mix(c,vec3(.86,.74,1.),v*.35);c=mix(c,e,m*w);
  float f=pow(1.-abs(n.z),1.5),s=pow(max(0.,sin(p.y*2.6-t*3.4)),14.);c=mix(c,vec3(1.,.99,.93),clamp(f*.55+s,0.,1.));gl_FragColor=vec4(c,clamp((.46+.14*sin(t*2.4))*k+f*.45+s*.6,0.,.96));}` })
// h: Heroi. halo: funcao do mundo3d que cria um clarao com cor de verdade. Devolve a funcao que anima
export function vestirCeu(h, n, el, halo) {
  const k = .8 + (n - 16) * .09, a = h.arma, nu = a.children[0], mt = matCeleste(k, el), pt = h.pontas(), orbe = h.forma === 'orbe', topo = pt.at(-1), meio = (pt[0] + topo) / 2, cur = pt.length < 2, R = orbe ? .34 : /arco|besta/.test(h.forma) ? .3 : .2, bs = [], bri = []
  nu.children.slice().forEach(o => { if (!o.isMesh) return; const c = new T.Mesh(o.geometry, mt); c.renderOrder = 5; nu.add(c) })
  pt.forEach((y, i) => { const s = halo(i % 2 ? '#ffe9a0' : '#b4ecff', 1 + k * .5); s.position.y = y; s.material.opacity = .5; a.add(s); bri.push(s) })
  // aureolas em volta da arma
  for (let i = 0; i < (n > 17 && !cur ? 2 : 1); i++) { const g = new T.Group(), w = new T.TorusGeometry(R * (i ? .8 : 1), .017, 6, 34); g.add(new T.Mesh(w, new T.MeshBasicMaterial({ color: '#ffe48a' })), new T.Mesh(new T.TorusGeometry(R * (i ? .8 : 1), .036, 6, 34), new T.MeshBasicMaterial({ color: '#c98a1e', side: T.BackSide }))); g.position.y = cur ? 0 : i ? topo - .1 : pt[0]; a.add(g); bs.push(g) }
  // estrelas que sobem em espiral
  const es = Array.from({ length: Math.min(6, 3 + n - 16) }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: texEstrela(), transparent: true, depthWrite: false, color: i % 3 === 1 ? '#c8f1ff' : '#ffffff' })); a.add(s); return s })
  let ch = null, asas = null
  if (n >= 18) { ch = new T.Mesh(new T.PlaneGeometry(2.9, 2.9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texCirculo(), transparent: true, depthWrite: false, opacity: .8 })); ch.position.y = .055; ch.renderOrder = 1; h.raiz.add(ch) }
  if (n >= 20) { const b = h.o.Spine2 || h.o.Spine1, g = new T.Group(), q = b.getWorldPosition(new T.Vector3()), geo = new T.PlaneGeometry(1.5, 1.5).translate(.75 - 46 / 512 * 1.5, .75 - (1 - 300 / 512) * 1.5, 0), m = new T.MeshBasicMaterial({ map: texAsa(), transparent: true, side: T.DoubleSide, depthWrite: false, opacity: .93, alphaTest: .02 }); asas = [1, -1].map(s => { const w = new T.Mesh(geo, m), e = new T.Group(); w.renderOrder = 4; w.scale.x = s; e.add(w); e.position.x = s * .06; g.add(e); return e }); g.position.set(q.x, q.y + .1, q.z - .24); h.prender(g, b) }
  return t => {
    mt.uniforms.t.value = t; bri.forEach((s, i) => s.material.opacity = .42 + .2 * Math.sin(t * 2.6 + i * 1.7)); bs.forEach((g, i) => { g.rotation.set(Math.PI / 2 + Math.sin(t * 1.4 + i * 2) * .35, Math.cos(t * 1.1 + i) * .35, 0) })
    es.forEach((s, i) => { const u = (t * .32 + i / es.length) % 1, g = t * 2.2 + i * 2.4, r = R * 1.35; s.position.set(Math.sin(g) * r, cur ? Math.sin(g * .7 + i) * r : pt[0] - .25 + u * (topo - pt[0] + .55), Math.cos(g) * r); s.scale.setScalar(.27 * (cur ? .8 : Math.sin(u * Math.PI)) + .02) })
    if (ch) { ch.rotation.y = t * .35; ch.material.opacity = .66 + .16 * Math.sin(t * 2) } if (asas) asas.forEach((e, i) => e.rotation.y = (i ? -1 : 1) * (.42 + Math.min(.35, h.vel * .04) + Math.sin(t * 2.1) * .15))
  }
}
