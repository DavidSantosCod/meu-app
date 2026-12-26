// Mapas em dados puros (sem 3D): o anfitriao simula e todos desenham a partir daqui.
// Camera olha de (+x,+z) para (-x,-z): "fundo" da tela = -x e -z.
import { rng, chefeDo } from './dados.js'

export function mapaVila() {
  const pecas = [], blocos = []
  const R90 = Math.PI / 2
  const P = (m, x, z, rot, esc, raio = 0, y = 0) => { pecas.push([m, x, y, z, rot, esc]); if (raio) blocos.push([x, z, raio]) }
  // vila
  P('vila/building_tavern_red', -12, 9, R90, 4.4, 2.9); P('vila/building_home_A_red', -9.5, 15.5, R90, 4.4, 2.2)
  P('vila/building_home_B_red', -14.5, 1.5, R90, 4.2, 2.5); P('vila/building_blacksmith_blue', -2, 20.5, Math.PI, 4.2, 2.9)
  P('vila/building_market_red', 4.5, 13, .75, 3.7, 3); P('vila/building_church_blue', -16.5, 21, 2.2, 4.6, 3)
  P('vila/building_home_A_blue', -20.5, 12, R90, 4.4, 2.2); P('vila/building_well_red', -5.8, 6.8, .5, 2.8, 1.2)
  P('vila/barrel', -13.6, 5.4, 0, 5, .6); P('vila/crate_A_big', -8.9, 12.2, .4, 5, .7); P('vila/sack', 1.6, 10.6, 0, 6)
  P('vila/wheelbarrow', 1.2, 16.8, 1, 5); P('vila/weaponrack', -5, 17.6, 2.4, 5); P('vila/target', 5.5, 21.5, -2.3, 5, .6)
  P('vila/tent', 9.5, 19, .8, 6, 1.6)
  // fazenda
  P('vila/building_windmill_red', 5, -20.5, .7, 5, 2.8); P('vila/building_home_B_blue', -.5, -14, .3, 4, 2.4)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P('vila/building_grain', 11.5 + j * 4.7, -13 - i * 5.1, 0, 2.3)
  P('vila/bucket_water', 7.6, -11.4, 0, 6); P('vila/sack', 8, -16.6, .7, 6)
  // ruinas (entrada da dungeon), no fundo da tela
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i + j < 6) P((i * 3 + j * 5) % 7 === 3 ? 'dungeon/floor_tile_large_rocks' : 'dungeon/floor_tile_large', -25 + i * 4, -25 + j * 4, 0, 1, 0, .03)
  const tras = ['wall', 'wall_doorway', 'wall_cracked', 'wall_archedwindow_gated']
  tras.forEach((m, i) => { P('dungeon/' + m, -25 + i * 4, -27.4, 0, 1); P('dungeon/' + tras[(i + 2) % 4], -27.4, -25 + i * 4, R90, 1) })
  P('dungeon/pillar_decorated', -27.2, -27.2, .78, 1.05, 1.2); P('dungeon/pillar', -27.2, -11, 0, 1, 1); P('dungeon/pillar', -11, -27.2, 0, 1, 1)
  P('dungeon/column', -18.6, -18.6, 0, 1.4, .6); P('dungeon/column', -12.4, -18.4, 0, 1.2, .6); P('dungeon/column', -18.4, -12.4, 0, 1.2, .6)
  P('dungeon/torch_lit', -23.4, -25.6, 0, 1.5, .3); P('dungeon/torch_lit', -18.6, -25.6, 0, 1.5, .3)
  P('dungeon/crates_stacked', -25, -13.4, R90, .9, 1.2); P('dungeon/barrel_large', -13.4, -25.2, 0, .8, .9)
  // natureza
  const r = rng(11), arv = ['tree_single_A', 'tree_single_B', 'tree_single_A', 'trees_A_medium', 'tree_single_B'], ped = ['rock_single_A', 'rock_single_C', 'rock_single_E']
  let n = 0
  for (let i = 0; i < 1500 && n < 175; i++) {
    const x = r() * 96 - 48, z = r() * 96 - 48, dentro = Math.abs(x) < 29 && Math.abs(z) < 29
    if (dentro) {
      if (r() > .2 || x * x + z * z < 121) continue
      if (x < -5 && z < -5) continue
      if (z < -6 && x > -5 && x < 20) continue
      if (z > 0 && x < 10 && x > -24) continue
    } else if (x + z > 58) continue
    const e = 3 + r() * 1.3, rot = r() * 6.28
    if (n % 6 === 5) P('vila/' + ped[n % 3], x, z, rot, e * 1.6, dentro ? .7 : 0)
    else P('vila/' + arv[n % 5], x, z, rot, e, dentro ? (n % 5 === 3 ? 2.2 : .55) : 0, .3)
    n++
  }
  const dentroMapa = (x, z) => Math.abs(x) < 29 && Math.abs(z) < 29 && !(x < -26.6 && z < -9.5) && !(z < -26.6 && x < -9.5)
  return {
    zona: 0, pecas, blocos, dentro: dentroMapa, inicio: [0, 0],
    acoes: [{ t: 'descer', x: -21, z: -25.4, raio: 2.1, texto: 'Entrar na dungeon' }, { t: 'loja', x: 2.6, z: 11, raio: 2.8, texto: 'Mercado' }, { t: 'forja', x: -1.6, z: 16.6, raio: 2.7, texto: 'Ferraria' }],
    baus: [], chefes: [],
    ninhos: Array.from({ length: 11 }, (_, i) => { const a = [[18, 6], [22, 1], [17, 14], [24, 11], [19, -5], [25, -4], [25, 20], [18, 23], [23, -10], [25, 26], [21, 17]][i]; return { x: a[0], z: a[1], tipo: i % 3 === 2 ? 'cogumelo' : 'gosma', nivel: 1 + (i > 3 ? 1 : 0) } }),
  }
}

const C = 4, N = 26 // celula de 4m, grade NxN
export function mapaDungeon(semente, andar) {
  const r = rng(semente * 7919 + andar * 104729), g = new Uint8Array(N * N), at = (i, j) => i >= 0 && j >= 0 && i < N && j < N ? g[j * N + i] : 0
  const salas = [], caixa = []
  const ordem = []
  // caminho em blocos 3x3 comecando perto da camera e subindo
  let bi = 2, bj = 2; const visto = new Set(['2,2']); ordem.push([2, 2])
  const total = Math.min(9, 5 + Math.floor(andar / 2))
  for (let t = 0; t < 200 && ordem.length < total; t++) {
    const base = ordem[r() < .75 ? ordem.length - 1 : Math.floor(r() * ordem.length)], d = [[-1, 0], [0, -1], [1, 0], [0, 1]][Math.floor(r() * 4)]
    const a = base[0] + d[0], b = base[1] + d[1]
    if (a < 0 || b < 0 || a > 2 || b > 2 || visto.has(a + ',' + b)) continue
    visto.add(a + ',' + b); ordem.push([a, b, ordem.indexOf(base)])
  }
  ordem.forEach(([a, b, pai], k) => {
    const arena = chefeDo(andar) && k === ordem.length - 1; let w = 3 + Math.floor(r() * 3), h = 3 + Math.floor(r() * 3); if (arena) w = h = 6; const x = 1 + a * 8 + Math.floor(r() * (7 - w)), y = 1 + b * 8 + Math.floor(r() * (7 - h))
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) g[(y + j) * N + x + i] = 1
    const s = { x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1), pai, k }; salas.push(s)
    if (k) {
      const o = salas[pai]; let i = s.cx, j = s.cy
      const horiz = Math.abs(ordem[pai][0] - a) > 0
      const passo = () => { if (!at(i, j)) g[j * N + i] = 2 }
      if (horiz) { while (i !== o.cx) { i += Math.sign(o.cx - i); passo() } while (j !== o.cy) { j += Math.sign(o.cy - j); passo() } }
      else { while (j !== o.cy) { j += Math.sign(o.cy - j); passo() } while (i !== o.cx) { i += Math.sign(o.cx - i); passo() } }
    }
  })
  const X = i => (i - N / 2) * C + C / 2, pecas = [], blocos = [], luzes = [], P = (m, x, z, rot, esc, raio = 0, y = 0, ey) => { pecas.push([m, x, y, z, rot, esc, ey]); if (raio) blocos.push([x, z, raio]) }
  const muros = ['wall', 'wall', 'wall', 'wall_cracked', 'wall_archedwindow_gated', 'wall']
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (at(i, j)) {
    const x = X(i), z = X(j), q = r()
    P(q < .14 ? 'dungeon/floor_tile_large_rocks' : 'dungeon/floor_tile_large', x, z, Math.floor(r() * 4) * Math.PI / 2, 1)
    if (!at(i, j - 1)) { P('dungeon/' + muros[Math.floor(r() * 6)], x, z - C / 2 - .45, 0, 1); if (r() < .3) { P('dungeon/torch_mounted', x, z - C / 2 + .05, 0, 1.2, 0, 1.9); luzes.push([x, 2.8, z - C / 2 + .5]) } else if (r() < .2) P('dungeon/' + (r() < .5 ? 'banner_red' : 'banner_patternA_blue'), x, z - C / 2 + .06, 0, .8, 0, .5) }
    if (!at(i - 1, j)) { P('dungeon/' + muros[Math.floor(r() * 6)], x - C / 2 - .45, z, Math.PI / 2, 1); if (r() < .3) { P('dungeon/torch_mounted', x - C / 2 + .05, z, Math.PI / 2, 1.2, 0, 1.9); luzes.push([x - C / 2 + .5, 2.8, z]) } }
    if (!at(i, j + 1)) P('item/mureta', x, z + C / 2 + .4, 0, 1)
    if (!at(i + 1, j)) P('item/mureta', x + C / 2 + .4, z, Math.PI / 2, 1)
  }
  const ninhos = [], baus = [], ini = salas[0], fim = salas[salas.length - 1]
  const tab = andar < 2 ? ['gosma', 'fantasma', 'gosma'] : andar < 4 ? ['fantasma', 'gosma', 'golem', 'fantasma'] : ['fantasma', 'golem', 'golem', 'cogumelo']
  salas.forEach((s, k) => {
    const canto = (a, b) => [X(s.x + a * (s.w - 1)) + (a ? 1 : -1) * .9, X(s.y + b * (s.h - 1)) + (b ? 1 : -1) * .9]
    const dec = ['barrel_large', 'barrel_small_stack', 'crates_stacked', 'keg']
    if (r() < .8) { const [x, z] = canto(0, 0); P('dungeon/' + dec[Math.floor(r() * 4)], x + .2, z + .2, 0, .75, 1) }
    if (k !== salas.length - 1 && r() < .6) { const [x, z] = canto(1, 0); P('dungeon/' + dec[Math.floor(r() * 4)], x - .2, z + .2, 0, .75, 1) }
    if (s.w > 3 && s.h > 3 && r() < .6 && s.w < 6) P('dungeon/pillar', X(s.cx) + 2, X(s.cy) + 2, 0, .7, .75)
    if (!k) return
    const qt = 2 + Math.floor(r() * 2) + Math.min(3, Math.floor(andar / 3)) + (k === salas.length - 1 ? (chefeDo(andar) ? -9 : 0) : 1)
    for (let e = 0; e < qt; e++) ninhos.push({ x: X(s.x) + r() * (s.w - 1) * C, z: X(s.y) + r() * (s.h - 1) * C, tipo: tab[Math.floor(r() * tab.length)], nivel: andar + 1 })
    if (k === salas.length - 1 || r() < .45) { const [x, z] = canto(0, 1); baus.push({ x: x + .4, z: z - .6, bom: k === salas.length - 1, rot: Math.PI / 4 }) }
  })
  const chefe = chefeDo(andar)
  ninhos.push({ x: X(fim.cx), z: X(fim.cy), tipo: chefe || 'golem', nivel: andar + (chefe ? 1 : 2), elite: !chefe })
  baus.forEach(b => blocos.push([b.x, b.z, .9]))
  const px = X(fim.x + fim.w - 1), pz = X(fim.y), sx = X(ini.cx), sz = X(ini.cy)
  return {
    zona: andar, pecas, blocos, luzes, baus, ninhos, inicio: [sx, sz + 1.2],
    dentro: (x, z) => at(Math.floor(x / C + N / 2), Math.floor(z / C + N / 2)) > 0,
    acoes: [{ t: 'vila', x: X(ini.x), z: X(ini.y + ini.h - 1), raio: 1.9, texto: 'Voltar para a vila', portal: 0x5ad0ff }, { t: 'descer', x: px, z: pz, raio: 1.9, texto: 'Descer para o andar ' + (andar + 1), portal: 0xffa53a }],
  }
}
// Move um circulo respeitando paredes e blocos.
export function mover(m, x, z, dx, dz, r = .45) {
  const livre = (a, b) => m.dentro(a - r, b - r) && m.dentro(a + r, b - r) && m.dentro(a - r, b + r) && m.dentro(a + r, b + r)
  let nx = x + dx, nz = z + dz
  if (!livre(nx, z)) nx = x
  if (!livre(nx, nz)) nz = z
  for (const [bx, bz, br] of m.blocos) {
    const ex = nx - bx, ez = nz - bz, d2 = ex * ex + ez * ez, R = br + r
    if (d2 < R * R) { const d = Math.sqrt(d2) || .01, tx = bx + ex / d * R, tz = bz + ez / d * R; if (livre(tx, tz)) { nx = tx; nz = tz } else { nx = x; nz = z } }
  }
  return [nx, nz]
}
export const cacheMapas = () => { const c = new Map(); return (sem, z) => { const k = sem + ':' + z; if (!c.has(k)) c.set(k, z ? mapaDungeon(sem, z) : mapaVila()); return c.get(k) } }
