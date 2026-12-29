// Tudo aqui segue a cor do elemento da arma; sem elemento, dourado com azul-claro.
// Brilho celestial (+16 em diante): lamina de luz, aureolas, estrelas em volta. +18 acende um circulo no chao; +20 abre asas de luz.
import * as T from 'three'
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }, G = {}, uma = (k, f) => G[k] ||= f()
const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})` }, mist = (a, b, k) => '#' + new T.Color().setRGB(...[0, 1, 2].map(i => { const v = c => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) / 255; return v(a) * (1 - k) + v(b) * k }), T.LinearSRGBColorSpace).getHexString(T.LinearSRGBColorSpace)
// paleta: k chave, p quase branco, c claro, f forte, e escuro, s segunda cor
export const paleta = el => el ? { k: el, p: mist(el, '#ffffff', .6), c: mist(el, '#ffffff', .28), f: el, e: mist(el, '#2a0a10', .42), s: mist(el, '#ffffff', .45) } : { k: '', p: '#fff3bf', c: '#ffe48a', f: '#ffc94a', e: '#966014', s: '#a8ecff' }
const estrela = (x, cx, cy, r, r2, n, g = 0) => { x.beginPath(); for (let k = 0; k < n * 2; k++) { const a = g + k * Math.PI / n, q = k % 2 ? r2 : r; x.lineTo(cx + Math.sin(a) * q, cy - Math.cos(a) * q) } x.closePath() }
const texEstrela = () => uma('est', () => cv(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,236,170,.75)'); g.addColorStop(1, 'rgba(255,214,110,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); estrela(x, 32, 32, 29, 5, 4); x.fillStyle = '#fff'; x.fill() }))
const texCirculo = C => uma('cir' + C.k, () => cv(512, 512, x => {
  x.translate(256, 256); const g = x.createRadialGradient(0, 0, 60, 0, 0, 250); g.addColorStop(0, rgba(C.c, 0)); g.addColorStop(.75, rgba(C.c, .5)); g.addColorStop(1, rgba(C.c, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 250, 0, 7); x.fill()
  const traco = (f, w = 7) => { for (const [c, l] of [[rgba(C.e, .75), w + 6], [C.p, w]]) { x.strokeStyle = c; x.lineWidth = l; f(); x.stroke() } }; x.lineJoin = 'round'
  traco(() => { x.beginPath(); x.arc(0, 0, 226, 0, 7) }); traco(() => { x.beginPath(); x.arc(0, 0, 176, 0, 7) }, 4); traco(() => estrela(x, 0, 0, 176, 78, 4), 5); traco(() => estrela(x, 0, 0, 120, 60, 4, Math.PI / 4), 4)
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.save(); x.translate(Math.sin(a) * 201, -Math.cos(a) * 201); x.rotate(a); estrela(x, 0, 0, k % 3 ? 11 : 19, k % 3 ? 4 : 6, 4); x.fillStyle = k % 3 ? C.s : '#fff'; x.strokeStyle = rgba(C.e, .7); x.lineWidth = 3; x.stroke(); x.fill(); x.restore() }
}))
// asa direita: tres camadas de penas abrindo em leque a partir do ombro
const texAsa = C => uma('asa' + C.k, () => cv(512, 512, x => {
  x.translate(46, 300); x.scale(.92, .92); const pena = (a, L, w, c0, c1) => { x.save(); x.rotate(a); const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, c0); g.addColorStop(.55, c0); g.addColorStop(1, c1); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * .3, -w, L * .8, -w * 1.05, L, -w * .1); x.bezierCurveTo(L * .9, w * .75, L * .4, w * .7, 0, 0); x.fillStyle = g; x.shadowColor = C.k ? C.c : '#8fdcff'; x.shadowBlur = 18; x.fill(); x.shadowBlur = 0; x.strokeStyle = rgba(C.e, .8); x.lineWidth = 3.4; x.stroke(); x.beginPath(); x.moveTo(L * .12, 0); x.lineTo(L * .86, -w * .16); x.strokeStyle = rgba(C.f, .8); x.lineWidth = 2.4; x.stroke(); x.restore() }
  for (let k = 0; k < 9; k++) pena(.62 - k * .205, 250 + 170 * Math.sin((k + 1.5) / 10.5 * 2.6), 34, '#ffffff', C.k ? C.f : '#8fdcff')
  for (let k = 0; k < 7; k++) pena(.5 - k * .22, 165 + 95 * Math.sin((k + 1) / 8 * 2.6), 27, '#fffdf8', C.k ? C.s : '#d8f3ff'); for (let k = 0; k < 6; k++) pena(.36 - k * .22, 92 + 58 * Math.sin((k + 1) / 7 * 2.6), 21, C.p, '#ffffff')
}))
export const matCeleste = (k, el) => new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: 0 }, k: { value: k }, e: { value: new T.Color(el || '#ffffff').convertLinearToSRGB() }, m: { value: el ? 1 : 0 } }, vertexShader: 'varying vec3 p,n;void main(){p=position;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t,k,m;uniform vec3 e;varying vec3 p,n;void main(){
  float w=sin(p.y*5.-t*2.2+p.x*3.)*.5+.5,v=sin(p.y*3.1+t*1.3)*.5+.5;vec3 c=mix(vec3(1.,.84,.42),vec3(.52,.88,1.),w);c=mix(c,vec3(.86,.74,1.),v*.35);c=mix(c,mix(mix(e,vec3(1.),.5),e,w),m);
  float f=pow(1.-abs(n.z),1.5),s=pow(max(0.,sin(p.y*2.6-t*3.4)),14.);c=mix(c,vec3(1.,.99,.93),clamp(f*.55+s,0.,1.));gl_FragColor=vec4(c,clamp((.46+.14*sin(t*2.4))*k+f*.45+s*.6,0.,.96));}` })
// h: Heroi. halo: funcao do mundo3d que cria um clarao com cor de verdade. Devolve a funcao que anima
export function vestirCeu(h, n, el, halo, semChao) {
  const C = paleta(el), k = .8 + (n - 16) * .09, a = h.arma, nu = a.children[0], mt = matCeleste(k, el), pt = h.pontas(), orbe = h.forma === 'orbe', topo = pt.at(-1), meio = (pt[0] + topo) / 2, cur = pt.length < 2, R = orbe ? .34 : /arco|besta/.test(h.forma) ? .3 : .2, bs = [], bri = []
  nu.children.slice().forEach(o => { if (!o.isMesh) return; const c = new T.Mesh(o.geometry, mt); c.renderOrder = 5; nu.add(c) })
  pt.forEach((y, i) => { const s = halo(i % 2 ? C.c : C.k ? C.f : '#b4ecff', 1 + k * .5); s.position.y = y; s.material.opacity = .5; a.add(s); bri.push(s) })
  // aureolas em volta da arma
  for (let i = 0; i < (n > 17 && !cur ? 2 : 1); i++) { const g = new T.Group(), w = new T.TorusGeometry(R * (i ? .8 : 1), .017, 6, 34); g.add(new T.Mesh(w, new T.MeshBasicMaterial({ color: C.c })), new T.Mesh(new T.TorusGeometry(R * (i ? .8 : 1), .036, 6, 34), new T.MeshBasicMaterial({ color: C.k ? C.f : '#c98a1e', side: T.BackSide }))); g.position.y = cur ? 0 : i ? topo - .1 : pt[0]; a.add(g); bs.push(g) }
  // estrelas que sobem em espiral
  const es = Array.from({ length: Math.min(6, 3 + n - 16) }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: texEstrela(), transparent: true, depthWrite: false, color: i % 3 === 1 ? C.s : C.k ? C.p : '#ffffff' })); a.add(s); return s })
  let ch = null, asas = null
  if (n >= 18 && !semChao) { ch = new T.Mesh(new T.PlaneGeometry(2.9, 2.9).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texCirculo(C), transparent: true, depthWrite: false, opacity: .8 })); ch.position.y = .055; ch.renderOrder = 1; h.raiz.add(ch) }
  if (n >= 20) { const b = h.o.Spine2 || h.o.Spine1, g = new T.Group(), q = b.getWorldPosition(new T.Vector3()), geo = new T.PlaneGeometry(1.5, 1.5).translate(.75 - 46 / 512 * 1.5, .75 - (1 - 300 / 512) * 1.5, 0), m = new T.MeshBasicMaterial({ map: texAsa(C), transparent: true, side: T.DoubleSide, depthWrite: false, opacity: .93, alphaTest: .02 }); asas = [1, -1].map(s => { const w = new T.Mesh(geo, m), e = new T.Group(); w.renderOrder = 4; w.scale.x = s; e.add(w); e.position.x = s * .06; g.add(e); return e }); g.position.set(q.x, q.y + .1, q.z - .24); h.prender(g, b) }
  return t => {
    mt.uniforms.t.value = t; bri.forEach((s, i) => s.material.opacity = .42 + .2 * Math.sin(t * 2.6 + i * 1.7)); bs.forEach((g, i) => { g.rotation.set(Math.PI / 2 + Math.sin(t * 1.4 + i * 2) * .35, Math.cos(t * 1.1 + i) * .35, 0) })
    es.forEach((s, i) => { const u = (t * .32 + i / es.length) % 1, g = t * 2.2 + i * 2.4, r = R * 1.35; s.position.set(Math.sin(g) * r, cur ? Math.sin(g * .7 + i) * r : pt[0] - .25 + u * (topo - pt[0] + .55), Math.cos(g) * r); s.scale.setScalar(.27 * (cur ? .8 : Math.sin(u * Math.PI)) + .02) })
    if (ch) { ch.rotation.y = t * .35; ch.material.opacity = .66 + .16 * Math.sin(t * 2) } if (asas) asas.forEach((e, i) => e.rotation.y = (i ? -1 : 1) * (.42 + Math.min(.35, h.vel * .04) + Math.sin(t * 2.1) * .15))
  }
}
// Campo celestial: as 5 roupas em +16 ou mais. Um circulo grande no chao, um veu de luz em volta e estrelas orbitando. n = menor encanto das cinco
export function campoCeu(h, n, el) {
  const C = paleta(el), g = new T.Group(), f = (n - 16) / 4, R = 1.75 + f * .25, H = 1.25 + f * .5, chao = (r, y, o) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2.27, r * 2.27).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texCirculo(C), transparent: true, depthWrite: false, opacity: o })); m.position.y = y; m.renderOrder = 1; g.add(m); return m }
  const a = chao(R, .05, .9), b = chao(R * .56, .06, .7), mv = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, c: { value: new T.Color(C.c).convertLinearToSRGB() }, d: { value: new T.Color(C.k ? C.f : C.s).convertLinearToSRGB() } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform float t;uniform vec3 c,d;varying vec2 u;void main(){float x=u.x*6.2832,h=.55+.2*sin(x*3.+t*1.3)+.16*sin(x*7.-t*2.1)+.09*sin(x*13.+t*3.);
  float a=smoothstep(h,0.,u.y),r=.55+.45*sin(x*22.+sin(u.y*5.+t)*1.5);vec3 k=mix(c,d,smoothstep(0.,.6,u.y)+.2*sin(x*2.+t));gl_FragColor=vec4(mix(k,vec3(1.),.25*r*a),a*(.42+.36*r));}` })
  const v = new T.Mesh(new T.CylinderGeometry(R, R * .97, H, 56, 1, true), mv); v.position.y = H / 2 + .04; v.renderOrder = 3; g.add(v)
  const es = Array.from({ length: 8 + (n - 16) }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: texEstrela(), transparent: true, depthWrite: false, color: i % 3 ? C.p : C.s })); g.add(s); return s }); h.raiz.add(g)
  return t => { mv.uniforms.t.value = t; a.rotation.y = -t * .22; b.rotation.y = t * .5; a.material.opacity = .78 + .14 * Math.sin(t * 1.8); es.forEach((s, i) => { const q = t * (.5 + i % 3 * .14) + i * 6.28 / es.length, u = (t * .16 + i * .37) % 1; s.position.set(Math.sin(q) * R * .96, .15 + u * (H + .7), Math.cos(q) * R * .96); s.scale.setScalar(.34 * Math.sin(u * Math.PI) + .02) }) }
}
