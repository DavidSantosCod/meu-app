// Clicar no monstro: o heroi vai ate ele e bate ate cair. Acha caminho em volta de paredes, pedras e pontes.
import { mover } from './mapa.js'
import { chao2 } from './mundo3d.js'
import { cfg } from './cfg.js'
const G = .7, W = 34, V8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]
// anda em linha reta de a ate b? (para quando ja esta a "alc" do fim)
export function reto(m, x, z, tx, tz, alc = 0) { const L = Math.hypot(tx - x, tz - z), n = Math.ceil((L - alc) / .35), sx = (tx - x) / L * .35, sz = (tz - z) / L * .35; for (let i = 0; i < n; i++) { const [a, b] = mover(m, x, z, sx, sz); if (Math.hypot(a - x - sx, b - z - sz) > .06) return false; x = a; z = b } return true }
// pontos ate chegar a "alc" do alvo, ou null
export function rota(mapa, x, z, tx, tz, alc) {
  const R = W * G, m = { ...mapa, blocos: mapa.blocos.filter(b => Math.abs(b[0] - x) < R + b[2] && Math.abs(b[1] - z) < R + b[2]) }; if (reto(m, x, z, tx, tz, alc)) return [[tx, tz]]
  const N = W * 2 + 1, k0 = W * N + W, cu = new Float32Array(N * N).fill(1e9), de = new Int32Array(N * N).fill(-1), feito = new Uint8Array(N * N), fila = [[0, k0]], px = k => x + (k % N - W) * G, pz = k => z + (Math.floor(k / N) - W) * G; cu[k0] = 0
  const poe = q => { let i = fila.push(q) - 1; while (i) { const p = (i - 1) >> 1; if (fila[p][0] <= q[0]) break; fila[i] = fila[p]; i = p } fila[i] = q }, tira = () => { const r = fila[0], q = fila.pop(); if (fila.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= fila.length) break; if (c + 1 < fila.length && fila[c + 1][0] < fila[c][0]) c++; if (fila[c][0] >= q[0]) break; fila[i] = fila[c]; i = c } fila[i] = q } return r }
  let fim = -1; while (fila.length) {
    const k = tira()[1]; if (feito[k]) continue; feito[k] = 1; const a = px(k), b = pz(k); if (Math.hypot(tx - a, tz - b) <= alc) { fim = k; break } const i = k % N, j = Math.floor(k / N)
    for (const [u, v, c] of V8) { const s = i + u, t = j + v, q = t * N + s; if (s < 0 || t < 0 || s >= N || t >= N || feito[q] || cu[k] + c >= cu[q]) continue; const [nx, nz] = mover(m, a, b, u * G, v * G, .4); if (Math.hypot(nx - a - u * G, nz - b - v * G) > .08) continue; cu[q] = cu[k] + c; de[q] = k; poe([cu[q] + Math.max(0, Math.hypot(tx - px(q), tz - pz(q)) - alc) / G, q]) }
  }
  if (fim < 0) return null; const l = []; for (let k = fim; k !== k0 && k >= 0; k = de[k]) l.unshift([px(k), pz(k)]); return l
}
export function criarCacada(X) { // X: { J, mapa, cena, alcance, atacar, aviso }
  const S = { id: null, marca: null, r: null, t: 0, preso: 0 }
  const monstro = () => { const j = X.J; return j && S.id != null ? j.mon.get(S.id) : null }
  function larga() { S.id = S.r = null; S.anda = 0; if (S.marca) { X.cena.remove(S.marca); S.marca.material.dispose(); S.marca = null } }
  function alvo(o) { if (!cfg.segue || !o) return larga(); if (S.id === o.id) return; larga(); S.id = o.id; S.t = S.preso = 0; S.marca = chao2('onda', '#ff5030', 1, .9); X.cena.add(S.marca) }
  // devolve a direcao [x, z] para andar, ou null (parado, batendo ou sem alvo)
  function passo(dt, livre, manual) {
    if (S.id == null) return null; const j = X.J, o = monstro(); if (!o || manual || j.morto || o.st & 128) { larga(); return null }
    S.marca.position.set(o.x, .09, o.z); S.marca.scale.setScalar((.95 + .35 * o.tam) * (1 + Math.sin(j.t * 6) * .07)); if (!livre || j.rol) return null
    const d = Math.hypot(o.x - j.x, o.z - j.z), R = X.alcance() + o.tam * .4; if (d > 42) { larga(); return null }
    if (d <= R + (S.anda ? 0 : .5)) { S.anda = 0; S.r = null; S.preso = 0; X.atacar(); return null } S.anda = 1; if (j.trava > 0) return null
    if ((S.t -= dt) <= 0 || !S.r?.length) { S.t = .4; S.r = rota(X.mapa, j.x, j.z, o.x, o.z, R - .1); if (!S.r?.length) { X.aviso('Não há caminho até ele.'); larga(); return null } }
    while (S.r.length > 1 && (Math.hypot(S.r[0][0] - j.x, S.r[0][1] - j.z) < .35 || reto(X.mapa, j.x, j.z, S.r[1][0], S.r[1][1]))) S.r.shift()
    const [a, b] = S.r[0], L = Math.hypot(a - j.x, b - j.z) || 1; S.preso = j.v < .4 ? S.preso + dt : 0; if (S.preso > 2.5) { larga(); return null } return [(a - j.x) / L, (b - j.z) / L]
  }
  return { alvo, larga, passo, monstro, get longe() { return S.id != null && !!S.anda } }
}
