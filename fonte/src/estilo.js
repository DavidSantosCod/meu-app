// Estilos visuais (Ajustes > Estilo visual): luz em degraus nos materiais e um passe de tela cheia (contorno, cores, pontos, pixels).
import * as T from 'three'
// toon: luz em degraus; out: forca do contorno; cor: cor do contorno; sat/cont: cores; poster: niveis de cor (0 = livre); sepia, vin (escurece os cantos), pontos (reticula de gibi), papel (lavado de aquarela), pixel (tamanho do pixel)
export const ESTILOS = [
  { nome: 'Normal' },
  { nome: 'Desenho', toon: 1, out: .8, cor: '#3b2313', sat: 1.08, cont: 1.04 },
  { nome: 'Gibi', toon: 1, out: 1.3, cor: '#140c08', sat: 1.2, cont: 1.12, pontos: 1 },
  { nome: 'Contorno', out: .8, cor: '#3b2313' },
  { nome: 'Aquarela', toon: 1, out: .7, cor: '#6b4a3a', sat: .86, cont: .94, papel: 1 },
  { nome: 'Cores vivas', sat: 1.3, cont: 1.1 },
  { nome: 'Pixel', toon: 1, pixel: 3, poster: 7, sat: 1.12 },
  { nome: 'Livro antigo', toon: 1, out: 1, cor: '#3a2a1a', sepia: .75, vin: .55, cont: 1.05 },
]
// Luz em degraus: troca o calculo da luz direta nos materiais comuns. Precisa rodar antes do primeiro quadro.
export function luzDesenho() {
  const de = /float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);/, para = 'float dotNL = saturate( dot( geometryNormal, directLight.direction ) ); dotNL = dotNL > .5 ? 1. : dotNL > .1 ? .62 : .32;'
  for (const k of ['lights_lambert_pars_fragment', 'lights_physical_pars_fragment']) { if (!de.test(T.ShaderChunk[k])) console.warn('luz em degraus: trecho nao achado em', k); T.ShaderChunk[k] = T.ShaderChunk[k].replace(de, para) }
}
const FRAG = `
uniform sampler2D tC, tD; uniform vec2 px; uniform float uOut, uSat, uCont, uPoster, uSepia, uVin, uPontos, uPapel, uT; uniform vec3 uCor; varying vec2 vUv;
float pd(vec2 o) { return texture2D(tD, vUv + o * px).x; }
float bd(vec2 o) { float d = pd(o); return abs(pd(o + vec2(1., 0.)) + pd(o + vec2(-1., 0.)) - 2. * d) + abs(pd(o + vec2(0., 1.)) + pd(o + vec2(0., -1.)) - 2. * d); }
vec3 cor(vec2 u) { return pow(texture2D(tC, u).rgb, vec3(.4545)); }
float rnd(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = cor(vUv); float l = dot(c, vec3(.299, .587, .114));
  if (uPapel > 0.) { vec3 b = (cor(vUv + px * vec2(2., 1.)) + cor(vUv - px * vec2(2., 1.)) + cor(vUv + px * vec2(-1., 2.)) + cor(vUv - px * vec2(-1., 2.))) * .25; c = mix(c, b, .6); float g = rnd(floor(gl_FragCoord.xy / 2.)) * .05; c = mix(c, vec3(.98, .95, .88), .16 + g); }
  c = mix(vec3(l), c, uSat); c = (c - .5) * uCont + .5;
  if (uPoster > 0.) c = floor(c * uPoster + .5) / uPoster;
  if (uPontos > 0.) { vec2 q = gl_FragCoord.xy * mat2(.707, -.707, .707, .707) / 5.; float d = length(fract(q) - .5); c *= mix(1., smoothstep(.18, .34, d + l * .55), .55 * (1. - smoothstep(.25, .6, l))); }
  if (uOut > 0.) {
    // contorno pela profundidade. Um degrau so conta se o vizinho tambem acusar borda: linha continua fica, ponto solto (relevo miudo, folha de capim) some.
    float e = bd(vec2(0.)), d = pd(vec2(0.)); float e2 = abs(pd(vec2(1., 1.)) + pd(vec2(-1., -1.)) - 2. * d) + abs(pd(vec2(1., -1.)) + pd(vec2(-1., 1.)) - 2. * d); e = max(e, e2 * .7);
    float viz = max(max(bd(vec2(1., 0.)), bd(vec2(-1., 0.))), max(bd(vec2(0., 1.)), bd(vec2(0., -1.)))); e = min(e, viz * 1.6);
    c = mix(c, uCor, clamp(smoothstep(.00034, .0012, e) * uOut, 0., 1.)); }
  if (uSepia > 0.) { float g = dot(c, vec3(.299, .587, .114)); c = mix(c, vec3(g * 1.12, g * .96, g * .72), uSepia); }
  if (uVin > 0.) { vec2 v = vUv - .5; c *= 1. - uVin * smoothstep(.25, .85, length(v) * 1.25); }
  gl_FragColor = vec4(c, 1.);
}`
export class Estilo {
  constructor(R) { this.R = R; this.i = 0; this.alvo = null; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.mat = new T.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FRAG, uniforms: { tC: { value: null }, tD: { value: null }, px: { value: new T.Vector2() }, uOut: { value: 0 }, uSat: { value: 1 }, uCont: { value: 1 }, uPoster: { value: 0 }, uSepia: { value: 0 }, uVin: { value: 0 }, uPontos: { value: 0 }, uPapel: { value: 0 }, uT: { value: 0 }, uCor: { value: new T.Color() } } }); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false; this.cena = new T.Scene(); this.cena.add(this.quad) }
  usar(i) { this.i = ESTILOS[i] ? i : 0; const e = ESTILOS[this.i], u = this.mat.uniforms; u.uOut.value = e.out || 0; u.uSat.value = e.sat ?? 1; u.uCont.value = e.cont ?? 1; u.uPoster.value = e.poster || 0; u.uSepia.value = e.sepia || 0; u.uVin.value = e.vin || 0; u.uPontos.value = e.pontos || 0; u.uPapel.value = e.papel || 0; u.uCor.value.set(e.cor || '#000'); this.w = 0 }
  render(cena, cam) {
    const R = this.R; if (!this.i) { R.setRenderTarget(null); R.render(cena, cam); return }
    const e = ESTILOS[this.i], s = R.getDrawingBufferSize(new T.Vector2()), k = e.pixel || 1, w = Math.max(2, Math.round(s.x / k)), h = Math.max(2, Math.round(s.y / k))
    if (w !== this.w || h !== this.h) { this.alvo?.dispose(); const a = this.alvo = new T.WebGLRenderTarget(w, h, { samples: k > 1 ? 0 : 4, depthBuffer: true }); a.texture.colorSpace = T.SRGBColorSpace; a.texture.minFilter = a.texture.magFilter = k > 1 ? T.NearestFilter : T.LinearFilter; a.depthTexture = new T.DepthTexture(w, h); a.depthTexture.type = T.UnsignedIntType; this.w = w; this.h = h; const u = this.mat.uniforms; u.tC.value = a.texture; u.tD.value = a.depthTexture; u.px.value.set(1.15 / w * (e.out > 1.2 ? 1.5 : 1), 1.15 / h * (e.out > 1.2 ? 1.5 : 1)) }
    R.setRenderTarget(this.alvo); R.render(cena, cam); R.setRenderTarget(null); R.render(this.cena, this.cam)
  }
}
