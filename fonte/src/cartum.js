// AMOSTRA: personagem com cara de ilustracao. Textura alisada em manchas de cor (como pincel), sombra recortada e quente, brilho de borda, realce no metal e traco de tinta.
import * as T from 'three'
const uSol = { value: new T.Vector3(-.45, .62, .64).normalize() } // luz fixa em relacao a camera: o desenho fica igual de todo lado
const PINTA = `
vec3 kv(sampler2D t, vec2 u, vec2 p) { // Kuwahara: de quatro vizinhancas fica a mais lisa. Vira pincelada e preserva a borda.
  vec3 mb = vec3(0.); float vb = 1e9;
  for (int k = 0; k < 4; k++) { vec2 s = vec2(k == 0 || k == 2 ? -1. : 1., k < 2 ? -1. : 1.); vec3 m = vec3(0.), q = vec3(0.);
    for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = texture2D(t, u + s * vec2(float(i), float(j)) * p).rgb; m += c; q += c * c; }
    m /= 16.; q = abs(q / 16. - m * m); float v = q.r + q.g + q.b; if (v < vb) { vb = v; mb = m; } }
  return mb; }`
const linhas = new Map()
export function cartum(raiz, { esp = .017, cor = '#2c1710', raio = 1.5 } = {}) {
  const lista = []; raiz.updateWorldMatrix(true, true); raiz.traverse(o => { if (o.isMesh && !o.userData.casca && o.material && !o.material.isMeshBasicMaterial && !o.material.isShaderMaterial && !o.material.transparent) lista.push(o) })
  for (const o of lista) {
    const m = o.material, im = m.map?.image, W = im?.width || 1024, antes = m.onBeforeCompile, tinta = m.customProgramCacheKey?.() === 'tinta', t = new T.MeshLambertMaterial({ map: m.map || null, vertexColors: m.vertexColors, color: m.vertexColors ? m.color.clone() : '#fff', flatShading: !!m.flatShading })
    t.onBeforeCompile = s => {
      if (tinta) antes(s); Object.assign(s.uniforms, { uSol, uPx: { value: new T.Vector2(raio / W, raio / W) } })
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSol; uniform vec2 uPx;' + PINTA)
      if (m.map) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= kv(map, vMapUv, uPx);')
      s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 n = normalize(normal), b = pow(max(diffuseColor.rgb, vec3(0.)), vec3(.4545)); float l = dot(b, vec3(.3, .59, .11));
        b = clamp(mix(vec3(l), b, 1.32), 0., 1.); b = pow(b, vec3(.86)); // cor mais viva e mais clara
        float d = dot(n, uSol), luz = smoothstep(.02, .09, d), forte = smoothstep(.74, .8, d), mx = max(b.r, max(b.g, b.b)), mn = min(b.r, min(b.g, b.b));
        float pele = smoothstep(.1, .2, b.r - b.b) * (1. - smoothstep(.42, .55, b.r - b.b)) * smoothstep(.55, .68, l) * smoothstep(.02, .07, b.r - b.g); luz = max(luz, pele * .8); forte *= 1. - pele * .6; // rosto quase sem sombra dura
        vec3 som = b * mix(vec3(.60, .47, .60), vec3(.66, .60, .86), smoothstep(.1, .5, b.b - b.r + .25)); // sombra puxa para vinho; no azul, para anil
        vec3 c = mix(som, b, luz); c = mix(c, min(b * 1.1 + .05, vec3(1.)), forte * .75);
        float borda = smoothstep(.52, .6, (1. - max(n.z, 0.)) * smoothstep(-.1, .5, dot(n, normalize(vec3(.75, .5, .1))))); c = mix(c, min(b * 1.25 + vec3(.2, .14, .05), vec3(1.)), borda * (.6 - pele * .35));
        outgoingLight = pow(c, vec3(2.2)) + totalEmissiveRadiance;
        #include <opaque_fragment>`) }
    t.customProgramCacheKey = () => 'cartum' + (tinta ? 't' : '') + (m.map ? 'm' : ''); if (m.emissive) { t.emissive.copy(m.emissive) } o.material = t
    // casca do traco: normais lisas para a linha nao abrir nas quinas
    let g = linhas.get(o.geometry); if (!g) { g = o.geometry.clone(); const p = g.attributes.position, N = g.attributes.normal ? g.attributes.normal : (g.computeVertexNormals(), g.attributes.normal), h = new Map(), v = new T.Vector3(), out = new Float32Array(p.count * 3), ch = i => `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`; for (let i = 0; i < p.count; i++) { const k = ch(i), e = h.get(k) || h.set(k, new T.Vector3()).get(k); e.add(v.fromBufferAttribute(N, i)) } for (let i = 0; i < p.count; i++) { v.copy(h.get(ch(i))).normalize(); v.toArray(out, i * 3) } g.setAttribute('normal', new T.BufferAttribute(out, 3)); linhas.set(o.geometry, g) }
    const e = esp / (o.isSkinnedMesh ? Math.cbrt(Math.abs(o.skeleton.bones[0].matrixWorld.determinant())) || 1 : o.getWorldScale(new T.Vector3()).x), c = new T.MeshBasicMaterial({ color: cor, side: T.BackSide }); c.onBeforeCompile = s => { s.uniforms.uE = { value: e }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uE;').replace('#include <begin_vertex>', 'vec3 transformed = position + normal * uE;').replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z -= projectionMatrix[2][2] * .09;') }; c.customProgramCacheKey = () => 'traco'
    const h = o.isSkinnedMesh ? new T.SkinnedMesh(g, c) : new T.Mesh(g, c); if (o.isSkinnedMesh) h.bind(o.skeleton, o.bindMatrix); h.userData.casca = 1; h.frustumCulled = false; if (o.isSkinnedMesh) { h.position.copy(o.position); h.quaternion.copy(o.quaternion); h.scale.copy(o.scale); o.parent.add(h) } else o.add(h)
  }
}
