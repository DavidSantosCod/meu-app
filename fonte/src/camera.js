// Camera livre: arrastar gira em volta do heroi e inclina. PC: botao direito ou do meio. Celular: dedo no lado direito.
import { cfg, mudar, toque } from './cfg.js'
const Q = Math.PI / 4, E0 = Math.asin(.99 / Math.hypot(1, .99, 1)), MIN = .42, MAX = 1.35
let a = 0, e = E0, va = 0, ve = E0, seg = null, b
export const giro = {
  get a() { return cfg.livre ? a : 0 },
  // direcao da tela (direita, baixo) -> direcao no chao
  mundo(x, y) { const w = Q + this.a, c = Math.cos(w), s = Math.sin(w); return [x * c + y * s, -x * s + y * c] },
  dir(v, dt) { if (!cfg.livre) { va = a = 0; ve = e = E0 } const k = 1 - Math.exp(-16 * dt); a += (va - a) * k; e += (ve - e) * k; const w = Q + a, c = Math.cos(e); return v.set(c * Math.sin(w), Math.sin(e), c * Math.cos(w)) },
  pega(ev, clique) { if (!cfg.livre) return clique?.(); if (seg) return; seg = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, t: performance.now(), clique } },
  solta() { seg = null }, volta() { const n = Math.round(a / (2 * Math.PI)) * 2 * Math.PI; a -= n; va = 0; ve = E0 }, vira(q) { if (cfg.livre) va += q },
  get torta() { return !!cfg.livre && (Math.abs(va) > .04 || Math.abs(ve - E0) > .04) }, poe(x, y) { va = a = x; ve = e = y },
}
export function iniciarCamera(botao) {
  b = botao; addEventListener('pointermove', ev => { if (!seg || seg.id !== ev.pointerId) return; const dx = ev.clientX - seg.x, dy = ev.clientY - seg.y; if (!seg.mexe && Math.hypot(ev.clientX - seg.x0, ev.clientY - seg.y0) < 7) return; seg.mexe = 1; seg.x = ev.clientX; seg.y = ev.clientY; const s = (toque ? 3.4 : 4.2) / Math.min(innerWidth, 1400); va -= dx * s; ve = Math.max(MIN, Math.min(MAX, ve + dy * s * .8)) })
  const fim = ev => { if (!seg || seg.id !== ev.pointerId) return; const s = seg; seg = null; if (!s.mexe && ev.type === 'pointerup') s.clique?.() }; addEventListener('pointerup', fim); addEventListener('pointercancel', fim); addEventListener('blur', () => seg = null)
  b.onclick = () => giro.volta(); setInterval(() => { const h = !giro.torta; if (b.hidden !== h) b.hidden = h; if (!h) b.firstElementChild.style.transform = `rotate(${giro.a}rad)` }, 120)
}
export const pedeCamera = v => mudar('livre', v)

// Com a camera virada, o que fica entre ela e o heroi abre um buraco pontilhado em volta dele
const U = { heroi: { value: [0, 0, 0] }, liga: { value: 0 }, vista: { value: [0, 0, 1] } }
export function furo(x, z, d) { U.liga.value = giro.torta ? 1 : 0; U.heroi.value = [x, 1, z]; U.vista.value = [d.x, d.y, d.z] }
export function furar(raiz) {
  const ja = new Set(); raiz.traverse(o => { for (const m of [].concat(o.isMesh && o.material || [])) { if (ja.has(m) || m.userData.furo || !m.isMeshLambertMaterial && !m.isMeshStandardMaterial) continue; ja.add(m); m.userData.furo = 1; const a = m.onBeforeCompile, k = m.customProgramCacheKey?.bind(m)
    m.onBeforeCompile = (s, r) => { a?.call(m, s, r); s.uniforms.fHeroi = U.heroi; s.uniforms.fLiga = U.liga; s.uniforms.fVista = U.vista
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFuro;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 fw=vec4(transformed,1.);\n#ifdef USE_BATCHING\nfw=batchingMatrix*fw;\n#endif\n#ifdef USE_INSTANCING\nfw=instanceMatrix*fw;\n#endif\nvFuro=(modelMatrix*fw).xyz;')
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFuro;uniform vec3 fHeroi;uniform vec3 fVista;uniform float fLiga;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fLiga>.5&&vFuro.y>.45){vec3 q=vFuro-fHeroi;float f=dot(q,fVista);if(f>.9){float r=length(q-fVista*f);if(r<2.1){float g=mod(gl_FragCoord.x+gl_FragCoord.y*2.,4.)/4.;if(g+.12>smoothstep(1.3,2.1,r))discard;}}}') }
    m.customProgramCacheKey = () => (k ? k() : '') + 'furo'; m.needsUpdate = true } })
}
