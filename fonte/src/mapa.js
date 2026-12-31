// Mapas em dados puros (sem 3D): o anfitriao simula e todos desenham a partir daqui.
// Camera olha de (+x,+z) para (-x,-z): "fundo" da tela = -x e -z.
import { rng, chefeDo, temaDe, npcDoAndar, REGIOES, ORDEM_MENIR, SECRETAS, CASA, SETORES } from './dados.js'
import { mapaEspecial } from './arenas.js'

// ---------------- mundo de fora: ilhas do mar do sul, lagoas do pantano e passarelas. LIM = metade do tamanho do mundo
export const LIM = 122, FORA = ['pantano', 'ilhas', 'cristal', 'ossos']
const ILHAS = [[0, 78, 7], [18, 84, 8], [-19, 82, 8], [22, 102, 9], [-21, 101, 9], [0, 100, 8], [44, 88, 8], [-46, 90, 9]]
// Pontes: o modelo (escala 1.35) e um arco com corrimao dos dois lados. l = ao longo, w = de lado, a partir do meio.
const BAIXA = .25, MEIO = 2.85, CORR = 1.48, POR_FORA = 1.7
// altura do piso: rampa curta na ponta e o arco das tabuas
export function pisoDe(m, x, z) { for (const [a, b, h] of m.pontes || []) { const l = Math.abs(h ? x - a : z - b), w = Math.abs(h ? z - b : x - a); if (l < MEIO + .5 && w < POR_FORA) return l > MEIO ? .17 * (1 - (l - MEIO) / .5) : .17 + .245 * (1 - (l / MEIO) ** 2.4) } return 0 }
// corrimao: quem esta em cima nao sai pelos lados, quem esta fora nao entra por eles
function corrimao(m, x, z, nx, nz, r) {
  for (const [a, b, h] of m.pontes || []) {
    if (Math.abs(nx - a) > 5 || Math.abs(nz - b) > 5) continue; const l = h ? nx - a : nz - b; if (Math.abs(l) > MEIO + .12) continue
    const w0 = h ? z - b : x - a, w = h ? nz - b : nx - a, q = Math.min(r, .4), s = Math.sign(w0) || 1; let v = w
    if (Math.abs(w0) < 1.58) v = Math.max(q - CORR, Math.min(CORR - q, w)); else if (w * s < POR_FORA + q * .7) v = s * (POR_FORA + q * .7); if (v !== w) { if (h) nz = b + v; else nx = a + v }
  } return [nx, nz]
}
const PASSA = [[0, 68.6, 0], [8.5, 81, 1], [-9, 80, 1], [20, 92.5, 0], [-20, 91, 0], [10.5, 101, 1], [-10, 101, 1]]
const PEDRAS = [[27.9, 86], [31, 86.3], [34.1, 86.7], [-30.8, 95.2], [-33.4, 94.8], [-36, 94.3], [92.6, 17.4], [94.6, 19.6]]
const LAGOAS = [[92, -14, 6], [99, 21, 7.4], [80, 44, 5.4], [112, 42, 6], [84, -58, 6.4], [108, -46, 5]] // a segunda tem uma ilhota com bau
// caminhos de terra: [x1, z1, x2, z2, meia largura]
export const trilhas = [[0, 0, -20, -20, 1.9], [-13.51, 12.66, 12.66, -13.51, 1.5], [0, 0, 7.07, 7.07, 2], [7.07, 7.07, 11.95, 7.14, 1.6], [7.07, 7.07, 7.14, 11.95, 1.6], [11.95, 7.14, 33, 5, 1.4], [7.14, 11.95, 2, 33, 1.4], [12.66, -13.51, 8.6, -33, 1.3], [-13.51, 12.66, -33, 4, 1.3], [19.8, -4.81, 11.74, 6.93, 1.1], [-21.71, -0.35, -21.92, 9.19, 1.1], [33, 5, 46, 3, 1.3], [2, 33, 8, 48, 1.2], [8.6, -33, 0, -50, 1.2], [-33, 4, -48, -2, 1.2],
  [46, 3, 62, 0, 1.3], [62, 0, 82, 4, 1.4], [82, 4, 106, 2, 1.3], [82, 4, 90, 34, 1.2], [90, 34, 98, 54, 1.2], [82, 4, 88, -30, 1.2], [8, 48, 0, 64, 1.3], [0, -50, -4, -78, 1.4], [-4, -78, 10, -104, 1.3], [-4, -78, -36, -92, 1.2], [10, -92, 48, -96, 1.2], [-48, -2, -80, -5, 1.4], [-80, -5, -96, 4, 1.3], [-96, 4, -96, 48, 1.2], [-86, -8, -100, -50, 1.2], [-100, -50, -98, -76, 1.2]]

// A praca em setores. Roda no fim, para o sorteio do resto do mundo continuar igual ao de sempre.
const U_ = (u, v) => [+((u + v) * Math.SQRT1_2).toFixed(2), +((v - u) * Math.SQRT1_2).toFixed(2)]
function arrumaVila(pecas, blocos, seg, moedas, ninhos) {
  const perto = (a, b, x, z) => Math.abs(a - x) < .02 && Math.abs(b - z) < .02
  const move = (x, z, n) => { for (const p of pecas) if (perto(p[1], p[3], x, z)) { p[1] = n[0]; p[3] = n[1]; if (n[2] != null) p[4] = n[2] } for (const b of blocos) if (perto(b[0], b[1], x, z)) { b[0] = n[0]; b[1] = n[1] } for (const s of seg) if (perto(s.x, s.z, x, z)) { s.x = n[0]; s.z = n[1] } for (const m of moedas) if (perto(m[0], m[1], x, z)) { m[0] = n[0]; m[1] = n[1] } }
  const tira = (x, z) => { for (const [l, i, k] of [[pecas, 1, 3], [blocos, 0, 1]]) for (let q = l.length - 1; q >= 0; q--) if (perto(l[q][i], l[q][k], x, z)) l.splice(q, 1) }
  tira(-11, 2.2) // o mercado antigo repetia a barraca do Seu Bento
  move(-12, 9, U_(-12, 24)); move(-20.5, 12, U_(-24.4, -5.4)); move(-5.8, 6.8, [...U_(0, 13.6), .785]) // taverna (longe da casa do heroi, para nao tapar a porta), casa azul, poco
  move(-4.6, .4, U_(0, 0)); move(-3.4, -3.4, U_(-3.2, -9)); move(1.8, 4.2, U_(10, 8)); move(4.8, 1.4, U_(12.4, 8)) // pedra de viagem, placa das pedras, mural e rumores
  move(-5.6, 12.4, U_(-15.6, 8.6)); move(12.6, -8.4, U_(14.4, 1.8)); move(-13.6, 5.4, U_(-20.6, 1.4)); move(1.6, 10.6, U_(-14.8, 12)); move(7.6, -11.4, U_(14.6, -9.4)); move(-15.6, 11.6, U_(21.6, 15.6)); move(-14.6, 5, U_(-13.7, -8.2)); move(-3.8, -11.8, U_(4.4, -11)) // menires, barris e a moeda
  // o trigo e as cercas dao lugar a rua do moinho
  const d = U_(4.5, 1.5); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) move(11.5 + j * 4.7, -13 - i * 5.1, [11.5 + j * 4.7 + d[0], -13 - i * 5.1 + d[1]]); for (let i = 1; i < 4; i++) tira(9.4 + i * 2.6, -10.2); move(13.8, -18.2, [13.8 + d[0], -18.2 + d[1]])
  for (const n of ninhos) if (n.x === 22 && n.z === 1) { n.x = 27.5; n.z = -1 } else if (n.x === 19 && n.z === -5) { n.x = 27; n.z = -8 } else if (n.x === 18 && n.z === 6) { n.x = 23; n.z = 7 }
  // tira arvores e pedras de cima dos setores, das ruas e das casas que mudaram
  const casas = [[18, 18.6, 4.2], [-24.4, -5.4, 3.6], [0, 13.6, 2.6]].map(([u, v, r]) => [...U_(u, v), r]).concat(pecas.filter(p => p[0] === 'vila/building_grain').map(p => [p[1], p[3], 3.3]))
  for (let i = pecas.length - 1; i >= 0; i--) { const [m, x, , z] = pecas[i]; if (!/^vila\/(tree|rock)/.test(m) || Math.hypot(x, z) > 32) continue; const u = (x - z) * Math.SQRT1_2, v = (x + z) * Math.SQRT1_2
    if (SETORES.some(s => Math.abs(u - s.u) < s.w / 2 + 1.6 && v > s.v - s.h / 2 - 1.5 && v < s.v + s.h / 2 + 4) || casas.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]) || trilhas.some(([a, b, p, q, w]) => { const dx = p - a, dz = q - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) < w + 1.3 })) tira(x, z) }
}
export function mapaVila() {
  const pecas = [], blocos = []
  const R90 = Math.PI / 2
  const P = (m, x, z, rot, esc, raio = 0, y = 0) => { pecas.push([m, x, y, z, rot, esc]); if (raio) blocos.push([x, z, raio]) }
  // vila
  P('vila/building_tavern_red', -12, 9, R90, 4.4, 2.9); P('vila/building_home_A_red', -9.5, 15.5, R90, 4.4, 2.2)
  P('vila/building_home_B_red', -16.5, -.2, R90, 4.2, 2.5); P('vila/building_blacksmith_blue', -2, 20.5, Math.PI, 4.2, 2.9)
  P('vila/building_market_red', -11, 2.2, .85, 3.7, 2.3); P('vila/building_church_blue', -16.5, 21, 2.2, 4.6, 3)
  P('vila/building_home_A_blue', -20.5, 12, R90, 4.4, 2.2); P('vila/building_well_red', -5.8, 6.8, .5, 2.8, 1.2)
  P('vila/barrel', -13.6, 5.4, 0, 5, .6); P('vila/crate_A_big', -8.9, 12.2, .4, 5, .7); P('vila/sack', 1.6, 10.6, 0, 6)
  P('vila/wheelbarrow', 1.2, 16.8, 1, 5); P('vila/weaponrack', -5, 17.6, 2.4, 5); P('vila/target', 5.5, 21.5, -2.3, 5, .6)
  P('vila/tent', 9.5, 19, .8, 6, 1.6)
  // fazenda
  P('vila/building_windmill_red', 5, -20.5, .7, 5, 2.8); P('vila/building_home_B_blue', -.5, -14, .3, 4, 2.4)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) P('vila/building_grain', 11.5 + j * 4.7, -13 - i * 5.1, 0, 2.3)
  P('vila/bucket_water', 7.6, -11.4, 0, 6); P('vila/sack', 8, -16.6, .7, 6)
  // ruinas (entrada da dungeon), no fundo da tela
  // praca de pedra aberta: nada no meio, portao no centro do muro do fundo, caminho de pedra ate a vila
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) if (!(j === 3 && (i === 0 || i === 4))) P('dungeon/floor_tile_large', -25 + i * 4, -25 + j * 4, 0, 1, 0, .03)
  P('dungeon/floor_tile_large', -17, -9, 0, 1, 0, .03); P('dungeon/floor_tile_small', -17, -6, 0, 1, 0, .03); P('dungeon/floor_tile_small', -17, -4, 0, 1, 0, .03)
  ;['wall_archedwindow_gated', 'wall', 'wall_doorway', 'wall', 'wall_archedwindow_gated'].forEach((m, i) => P('dungeon/' + m, -25 + i * 4, -27.4, 0, 1))
  ;['wall', 'wall_archedwindow_gated', 'wall', 'wall_half'].forEach((m, i) => P('dungeon/' + m, -27.4, -25 + i * 4, R90, 1))
  P('dungeon/pillar_decorated', -27.2, -27.2, .78, 1.05, 1.2); P('dungeon/pillar', -27.2, -11, 0, 1, 1); P('dungeon/pillar_decorated', -6.9, -27.2, .78, 1.05, 1.2)
  P('dungeon/pillar_decorated', -19.7, -26.5, 0, .95, .7); P('dungeon/pillar_decorated', -14.3, -26.5, 0, .95, .7)
  P('dungeon/torch_lit', -20.9, -25.3, 0, 1.6, .3); P('dungeon/torch_lit', -13.1, -25.3, 0, 1.6, .3)
  P('dungeon/banner_red', -23, -27.1, 0, 1.25); P('dungeon/banner_patternA_blue', -11, -27.1, 0, 1.25); P('dungeon/sword_shield', -17, -27.05, 0, 1.3, 0, 3.55)
  P('dungeon/column', -26, -10.4, 0, 1.2, .6); P('dungeon/column', -8, -10.4, 0, 1.2, .6)
  P('dungeon/crates_stacked', -25.4, -13.6, R90, .9, 1.2); P('dungeon/barrel_large', -8.6, -25.2, 0, .8, .9)
  const brilhos = [[-20.9, -25.3, 0xff9a3d, 3, 1.8], [-13.1, -25.3, 0xff9a3d, 3, 1.8], [-17, -27.1, 0x9a4dff, 5.5, 1.5, 1], [-17, -26.6, 0xd9a8ff, 2.2, 1.3, 1]]
  // segredos da vila
  const seg = [], S = (id, x, z, raio, texto, o = {}) => seg.push({ id, x, z, raio, texto, ...o })
  ;[[12.6, -8.4], [-5.6, 12.4], [12.4, 15.6], [-1.6, -17.6]].forEach(([x, z], k) => { const el = ['raio', 'fogo', 'gelo', 'agua'][k]; P('mundo/menir_' + el, x, z, .8, 1, .55); S('menir', x, z, 2.1, 'Tocar o menir', { el }) })
  P('mundo/placa', -3.4, -3.4, .8, 1, .35); S('placa', -3.4, -3.4, 2, 'Ler a placa', { fala: 'O fogo derrete o gelo. O gelo vira água. A água chama o raio. Quem ouvir as pedras nessa ordem será ouvido.' })
  S('poco', -5.8, 6.8, 2.5, 'Jogar 50 de ouro'); P('mundo/arco', -23.4, 22.6, 2.3, 1, 0); blocos.push([-24.3, 21.6, .5], [-22.5, 23.6, .5]); S('arco', -23.4, 22.6, 2.4, 'Olhar o arco')
  // o rio em volta da vila, com quatro pontes; pulando da para atravessar em qualquer lugar
  const pontes = [[33, 5, 1], [2, 33, 0], [8.6, -33, 0], [-33, 4, 1]], anel = (x, z) => Math.max(Math.abs(x), Math.abs(z)) + 1.2 * Math.sin(x * .21) + 1.0 * Math.sin(z * .27), LAGO = [53, -13, 7.6], pedras = [[47.6, -11.4, 1], [50.2, -15, .95]]
  for (const [x, z, h] of pontes) P('mundo/ponte', x, z, h ? Math.PI / 2 : 0, 1.35, 0, -BAIXA)
  for (const [x, z, h] of PASSA) P('mundo/ponte', x, z, h ? Math.PI / 2 : 0, 1.35, 0, -BAIXA)
  for (const [x, z] of PEDRAS) P('mundo/pedra', x, z, x, 1.75)
  for (const [x, z, q] of pedras) P('mundo/pedra', x, z, x, 1.7 * q); P('mundo/palmeira', 54.2, -14.2, 1, 1, .3)
  const estrelas = [], clareiras = [], naPonte = (x, z) => [...pontes, ...PASSA].some(([a, b, h]) => h ? Math.abs(z - b) < 1.55 && Math.abs(x - a) < 3.4 : Math.abs(x - a) < 1.55 && Math.abs(z - b) < 3.4)
  const agua = (x, z) => { const d = anel(x, z); if (d > 31.8 && d < 34.4) return !naPonte(x, z); const l = Math.hypot(x - LAGO[0], z - LAGO[1]); if (l < LAGO[2] && l > 2.7) return !pedras.some(p => Math.hypot(x - p[0], z - p[1]) < .95); return fundo2(x, z) && !PEDRAS.some(p => Math.hypot(x - p[0], z - p[1]) < 1) && !naPonte(x, z) }, fundo2 = (x, z) => { if (Math.max(Math.abs(x), Math.abs(z)) > 84 && (Math.abs(x) ** 5 + Math.abs(z) ** 5) ** .2 > LIM - 3 + 2.2 * Math.sin((x - z) * .09) + 1.4 * Math.sin((x + z) * .16 + 1) + .8 * Math.sin((x - z) * .31)) return true; if (x > 72) { for (let k = 0; k < LAGOAS.length; k++) { const q = LAGOAS[k], l = Math.hypot(x - q[0], z - q[1]) + Math.sin(x * .9) * .35 + Math.cos(z * .8) * .35; if (l < q[2] && !(k === 1 && l < 2.6)) return true } } return z > 66 + Math.sin(x * .17) * 2 && z > Math.abs(x) - 3 + 2.6 * Math.sin(x * .19) + 1.7 * Math.sin(z * .37 + 1) && !ILHAS.some(i => Math.hypot(x - i[0], z - i[1]) + Math.sin(x * .8 + z * .5) * .4 < i[2]) },
    // onde o chao afunda (rio, lago, mar), sem descontar pontes e pedras
    fundo = (x, z) => { const d = anel(x, z), l = Math.hypot(x - LAGO[0], z - LAGO[1]); return d > 31.8 && d < 34.4 || l < LAGO[2] - .4 && l > 2.9 || fundo2(x, z) }
  const longe = (x, z) => Math.max(Math.abs(x), Math.abs(z)) + 1.6 * Math.sin(x * .13 + z * .09) + 1.2 * Math.sin(z * .21 - x * .07) > 73, regiao = (x, z) => anel(x, z) < 33 ? 'vila' : Math.abs(x) > Math.abs(z) ? x > 0 ? longe(x, z) ? 'pantano' : 'bosque' : longe(x, z) ? 'ossos' : 'queimada' : z > 0 ? z > 66 && longe(x, z + 7) ? 'ilhas' : 'praia' : longe(x, z) ? 'cristal' : 'picos'
  // natureza
  const r = rng(11), arv = ['tree_single_A', 'tree_single_B', 'tree_single_A', 'trees_A_medium', 'tree_single_B'], ped = ['rock_single_A', 'rock_single_C', 'rock_single_E']
  for (let i = 0, n = 0; i < 700 && n < 34; i++) {
    const x = r() * 58 - 29, z = r() * 58 - 29; if (x * x + z * z < 150 || (x < -5 && z < -5) || (z < -6 && x > -5 && x < 20) || (z > 0 && x < 10 && x > -26) || naPonte(x * 1.08, z * 1.08) || blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 1.8)) continue
    const e = 3 + r() * 1.3; if (n % 6 === 5) P('vila/' + ped[n % 3], x, z, r() * 6, e * 1.6, .7); else P('vila/' + arv[n % 5], x, z, r() * 6, e, n % 5 === 3 ? 2 : .55, .3); n++
  }
  // nada de arvore na frente da praca dos oficios
  for (let i = pecas.length - 1; i >= 0; i--) { const [m, x, , z] = pecas[i]; if (/tree|rock/.test(m) && x > 4 && z > -9 && Math.hypot(x, z) < 18.5) { const k = blocos.findIndex(b => b[0] === x && b[1] === z); if (k >= 0) blocos.splice(k, 1); pecas.splice(i, 1) } }
  const altares = [[60, 22], [-20, 57], [-24, -60], [-60, -22]], baus = [{ x: 53, z: -12.4, bom: true, nv: 8, est: 'bosque', rot: .8, ilha: 1 }], ninhos = [], livre = (x, z, d) => !blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + d) && !agua(x, z)
  altares.forEach(([x, z], k) => { const g = regiao(x, z); P('mundo/altar', x, z, .8, 1.25, .8); S('altar', x, z, 2.5, 'Tocar o altar', { reg: g }) })
  P('mundo/xis', 24, 58, .5, 1); S('xis', 24, 58, 2, 'Cavar'); P('mundo/placa', 6, 39, .8, 1, .35); S('placa', 6, 39, 2, 'Ler a placa', { fala: 'Da placa, vinte passos para o nascer do sol e vinte para o mar. Assinado: um pirata que esqueceu a pá.' }); P('mundo/placa', 39, 6, .8, 1, .35); S('placa', 39, 6, 2, 'Ler a placa', { fala: 'No meio do lago há uma ilha. O barco afundou. As pedras, não.' })
  const FL = { bosque: ['vila/tree_single_A', 'vila/tree_single_B', 'vila/trees_A_medium', 'bosque/prop_0', 'bosque/prop_1', 'bosque/prop_2', 'vila/tree_single_A', 'vila/tree_single_B'], praia: ['mundo/palmeira', 'mundo/palmeira', 'vila/rock_single_C', 'templo/prop_1', 'mundo/palmeira', 'templo/prop_0'], picos: ['gelo/prop_0', 'gelo/prop_2', 'vila/rock_single_A', 'gelo/prop_0', 'vila/rock_single_E'], queimada: ['vulcao/prop_0', 'vulcao/prop_1', 'vila/rock_single_C', 'vulcao/prop_1', 'vulcao/prop_2'] }
  const p0 = pecas.length; let n = 0; for (let i = 0; i < 4200 && n < 330; i++) {
    const x = r() * 160 - 80, z = r() * 160 - 80, g = anel(x, z) < 33 ? 'vila' : Math.abs(x) > Math.abs(z) ? x > 0 ? 'bosque' : 'queimada' : z > 0 ? 'praia' : 'picos', fora = Math.abs(x) > 70 || z < -70 || z > 74; if (g === 'vila' || anel(x, z) < 36 || naPonte(x, z) || (z > 60 && !fora) || (z > 70)) continue; if (!fora && (r() > .62 || !livre(x, z, 1.9) || pontes.some(p => Math.hypot(p[0] * 1.12 - x, p[1] * 1.12 - z) < 6) || Math.hypot(x - LAGO[0], z - LAGO[1]) < 9.4 || Math.hypot(x - 24, z - 58) < 3.5)) continue
    const m = FL[g][Math.floor(r() * FL[g].length)], v = m.startsWith('vila/'), e = v ? /rock/.test(m) ? 5 + r() * 3 : 3.1 + r() * 1.6 : .9 + r() * .5; P(m, x, z, r() * 6.28, e, fora ? 0 : /medium/.test(m) ? 2 : /palm|tree/.test(m) ? .5 : .95 * (v ? .9 : e), /tree/.test(m) ? .3 : 0); n++
  }
  for (let i = pecas.length - 1; i >= p0; i--) if (Math.abs(pecas[i][1]) > 70 || pecas[i][3] < -70 || pecas[i][3] > 64) pecas.splice(i, 1) // a borda antiga virou caminho
  ninhos.push(...[[18, 6], [22, 1], [17, 14], [24, 11], [19, -5], [25, -4], [25, 20], [18, 23]].map((a, i) => ({ x: a[0], z: a[1], tipo: i % 3 === 2 ? 'cogumelo' : 'gosma', nivel: 1 + (i > 3 ? 1 : 0) })))
  for (const g of ['bosque', 'praia', 'picos', 'queimada']) { const q = REGIOES[g]; let k = 0, c = 0; for (let i = 0; i < 900 && k < 11; i++) { const x = r() * 130 - 65, z = r() * 128 - 65; if (regiao(x, z) !== g || anel(x, z) < 38 || !livre(x, z, 1.4) || z > 63 || ninhos.some(o => Math.hypot(o.x - x, o.z - z) < 5)) continue; if (c < 2) { baus.push({ x, z, bom: c === 1, nv: q.nivel + 1, est: q.est, rot: .8 }); blocos.push([x, z, .9]); c++; continue } ninhos.push({ x, z, tipo: k ? q.tab[k % 3] : q.forte, nivel: q.nivel + (k % 3 === 0 ? 1 : 0), elite: !k }); k++ } }
  const coletas = []; for (let i = 0; i < 900 && coletas.length < 16; i++) { const x = r() * 130 - 65, z = r() * 120 - 62, g = regiao(x, z); if (g === 'vila' || anel(x, z) < 37 || !livre(x, z, 1.6)) continue; const t = { bosque: ['erva', 'erva', 'ferro'], praia: ['erva_sol', 'ouro'], picos: ['erva_fria', 'cristal', 'ferro'], queimada: ['ouro', 'ferro', 'cristal'] }[g]; coletas.push({ x, z, tipo: t[coletas.length % t.length], rot: r() * 6 }); blocos.push([x, z, .5]) }
  blocos.push([53, -12.4, .8])
  // exploracao da vila: coisas para vasculhar, moedas antigas escondidas, sino, tochas das ruinas, alvo de treino e baus escondidos
  const novos = [['dungeon/keg', -15.6, 11.6, .4, 1.1], ['dungeon/barrel_small_stack', -5.6, 22.8, 1, 1], ['vila/crate_A_big', -20.4, 24.6, .7, 5], ['vila/barrel', 8.6, -23.6, 0, 5], ['vila/sack', -3.8, -11.8, 1.2, 6], ['vila/crate_A_big', 12.4, 21.6, .2, 5]]
  for (const [m, x, z, rot, e] of novos) P(m, x, z, rot, e, .6)
  ;[[-13.6, 5.4], [-8.9, 12.2], [1.6, 10.6], [8, -16.6], [-25.4, -13.6], [-8.6, -25.2], ...novos.map(n => [n[1], n[2]])].forEach(([x, z], k) => S('vasc', x, z, k === 4 || k === 5 ? 2.4 : 1.9, 'Vasculhar', { k }))
  const moedas = [[-14.6, 5], [-17.6, 17.2], [5.6, -24.4], [-20.7, 9], [-9.4, -13.2], [13.8, -18.2], [51.7, -13.9], [33.1, 5.5], [27, -27.2], [-28.4, 27]]
  S('sino', -14.6, 23.6, 2.2, 'Tocar o sino'); S('alvo', 5.5, 21.5, 2.3, 'Treinar no alvo')
  ;[[-25.3, -19.5], [-8.7, -19.5], [-25.3, -24.4]].forEach(([x, z], k) => { P('dungeon/torch_mounted', x, z, .8, 1.5, .3); S('tocha', x, z, 1.9, 'Acender a tocha', { k }) })
  P('mundo/placa', -12.6, 24.4, .8, 1, .35); S('placa', -12.6, 24.4, 1.8, 'Ler a placa', { fala: 'Três badaladas acordam quem dorme debaixo da igreja. Nem duas, nem quatro. Depois, silêncio.' })
  P('mundo/placa', -13.4, -9.6, .8, 1, .35); S('placa', -13.4, -9.6, 1.8, 'Ler a placa', { fala: 'Três tochas apagadas guardam as ruínas. Quem acender todas antes da primeira esfriar verá o que a sombra esconde.' })
  P('mundo/placa', 1.8, 4.2, .8, 1, .35); S('placa', 1.8, 4.2, 1.8, 'Ler o mural', { fala: 'PROCURA-SE: dez moedas antigas perdidas pela vila e arredores. Dizem que gostam de se esconder atrás das casas, nas ruínas, no trigo, na ponte e até na ilha. E quem vasculha barris e caixotes sempre acha alguma coisa.' })
  baus.push({ x: 9.4, z: -25.6, bom: false, nv: 2, est: 'bosque', rot: .3 }, { x: -24.8, z: 16.4, bom: false, nv: 3, est: 'bosque', rot: 1.2 }); blocos.push([9.4, -25.6, .8], [-24.8, 16.4, .8])
  for (let i = 1; i < 4; i++) P('vila/fence_wood_straight', 9.4 + i * 2.6, -10.2, 0, 4.4); P('vila/tent', 13.6, 18.4, -.4, 5.4, 1.5); P('dungeon/keg', 11.2, 17, 2, 1, .5);
  // ---- mundo secreto: enigmas, moradores escondidos e entradas de dungeons secretas. vaga(): acha um lugar livre perto do ponto pedido
  const vaga = (x, z, d = 1.6) => { for (let R = 0; R < 14; R += .7) for (let a = 0; a < 6.3; a += .5) { const u = x + Math.sin(a) * R, v = z + Math.cos(a) * R; if (base0(u, v) && livre(u, v, d) && regiao(u, v) === regiao(x, z)) return [+u.toFixed(1), +v.toFixed(1)] } return [x, z] }, base0 = (x, z) => Math.abs(x) < 66 && z > -66 && z < 62
  const ocultos = [], entradas = {}, por = (m, q, rot, e, raio) => P(m, q[0], q[1], rot, e, raio)
  { const q = vaga(49, 22, 3); por('dungeon/pillar_decorated', q, .4, 1.25, .8); P('dungeon/candle_triple', q[0] + 1.1, q[1] + .6, 0, 1.4); S('oferta', q[0], q[1], 2.4, 'Olhar a estátua'); P('mundo/placa', q[0] - 1.8, q[1] + 1.2, .8, 1, .35); S('placa', q[0] - 1.8, q[1] + 1.2, 1.7, 'Ler a pedra', { fala: 'Tenho fome de três coisas: do que escorre das gosmas, do que voa dos cogumelos e do que dorme na pedra à espera do ferreiro. Traga uma de cada e eu abro a mão.' }) }
  { const c = vaga(-50, -6, 4.5), E = ['fogo', 'gelo', 'raio', 'agua']; por('dungeon/pillar_decorated', c, .78, 1.1, .8); S('memIni', c[0], c[1], 2.3, 'Tocar o guardião'); E.forEach((el, k) => { const x = c[0] + [3.4, 0, -3.4, 0][k], z = c[1] + [0, 3.4, 0, -3.4][k]; P('dungeon/column', x, z, 0, 1.15, .55); S('memCol', x, z, 1.7, 'Tocar a coluna', { k, el }) }); entradas[903] = vaga(c[0] - 6, c[1] - 5, 2.2); P('mundo/placa', c[0] + 2.4, c[1] + 2.6, .8, 1, .35); S('placa', c[0] + 2.4, c[1] + 2.6, 1.6, 'Ler a placa', { fala: 'O guardião mostra, você repete. Cinco luzes, sem errar. Quem tem boa memória encontra a porta do forno.' }) }
  { const c = vaga(-6, 50, 3.5); [-2.6, 0, 2.6].forEach((dx, k) => { P('vila/barrel', c[0] + dx, c[1], 0, 5.4, .6); S('tambor', c[0] + dx, c[1], 1.25, 'Bater no tambor', { k }) }); P('mundo/placa', c[0] + 5, c[1] + .6, .8, 1, .35); S('placa', c[0] + 5, c[1] + .6, 1.6, 'Ler a placa', { fala: 'O primeiro tambor conta as pontes do rio. O do meio conta os baús que a vila esconde. O último conta as tochas apagadas das ruínas. Depois, peça para a concha ouvir.' }); P('mundo/menir_agua', c[0], c[1] + 3, .8, .8, .5); S('mare', c[0], c[1] + 3, 1.9, 'Chamar a maré') }
  { const a = vaga(22, -50, 2), b = vaga(-48, -30, 2); P('mundo/placa', a[0], a[1], .8, 1.3, .4); S('corrIni', a[0], a[1], 2, 'Tocar o marco dos Picos'); P('mundo/placa', b[0], b[1], .8, 1.3, .4); S('corrFim', b[0], b[1], 2.2, 'Tocar o marco da Terra Queimada') }
  { const q = vaga(-30, 55, 2); ocultos.push({ id: 'pescador', x: q[0], z: q[1], rot: 2.6 }); blocos.push([q[0], q[1], .6]); P('vila/bucket_water', q[0] + 1.2, q[1] + .4, 0, 6) }
  { const q = vaga(32, -57, 2.5); ocultos.push({ id: 'eremita', x: q[0], z: q[1], rot: .6 }); blocos.push([q[0], q[1], .6]); P('vila/tent', q[0] + 2.6, q[1] - 1.6, .5, 5, 1.5); entradas[902] = vaga(q[0] - 6, q[1] + 3, 2.2) }
  { const q = vaga(-60, 24, 2.5); ocultos.push({ id: 'mascarado', x: q[0], z: q[1], rot: 1.4 }); blocos.push([q[0], q[1], .6]); P('vila/rock_single_E', q[0] + 2.6, q[1] + 1.6, 1, 7, 1.3); P('vila/rock_single_A', q[0] + .4, q[1] + 3, 2, 7, 1.3); P('dungeon/crates_stacked', q[0] - 1.6, q[1] - 1.2, .4, .8, .9) }
  entradas[901] = [-21.8, 18]
  // sem ninhos de monstros em cima dos enigmas e dos moradores escondidos
  { const calmos = [...seg.filter(s => /oferta|memIni|mare|corr/.test(s.id)), ...ocultos, ...Object.values(entradas).map(([x, z]) => ({ x, z }))]; for (let i = ninhos.length - 1; i >= 0; i--) if (calmos.some(c => Math.hypot(c.x - ninhos[i].x, c.z - ninhos[i].z) < 9)) ninhos.splice(i, 1) }
  // ================ MUNDO DE FORA: quatro regioes novas em volta das antigas. Sorteio proprio (r2), para nao mudar o que ja existia
  { const r2 = rng(77), FL2 = { pantano: ['reg/arvmorta', 'reg/arvmorta', 'reg/cogluz', 'reg/taboa', 'bosque/prop_1', 'reg/arvmorta', 'vila/tree_single_A'], cristal: ['reg/cristalA', 'reg/arvcristal', 'reg/arvcristal', 'reg/cristalB', 'vila/rock_single_A', 'reg/arvcristal'], ossos: ['reg/cacto', 'reg/cacto', 'vila/rock_single_C', 'reg/costela', 'vila/rock_single_E', 'templo/prop_1'], ilhas: ['mundo/palmeira', 'mundo/palmeira', 'reg/coral', 'vila/rock_single_C', 'mundo/palmeira'] }
    const sorte = l => l[Math.floor(r2() * l.length)], naTrilha = (x, z, f = .8) => trilhas.some(([a, b, u, v, w]) => { const dx = u - a, dz = v - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) < w + f })
    const chao = (x, z, d) => FORA.includes(regiao(x, z)) && Math.abs(x) < LIM - 4 && Math.abs(z) < LIM - 4 && livre(x, z, d) && [[d, 0], [-d, 0], [0, d], [0, -d]].every(([a, b]) => !agua(x + a, z + b)), vaga2 = (x, z, d = 1.8, g = regiao(x, z)) => { for (let R = 0; R < 20; R += .8) for (let a = 0; a < 6.3; a += .45) { const u = x + Math.sin(a) * R, v = z + Math.cos(a) * R; if (chao(u, v, d) && regiao(u, v) === g && !naTrilha(u, v, d * .6)) return [+u.toFixed(1), +v.toFixed(1)] } return [x, z] }
    const sinal = (q, fala, raio = 1.7) => { P('mundo/placa', q[0], q[1], .8, 1, .35); S('placa', q[0], q[1], raio, 'Ler a placa', { fala }) }
    // pedras de viagem: uma na praca e uma em cada regiao
    for (const [g, x, z] of [['vila', -4.6, .4], ['bosque', 46, 9], ['praia', 12, 47], ['picos', 6, -47], ['queimada', -45, 12], ['pantano', 82, 9], ['ilhas', 0, 79], ['cristal', -1, -82], ['ossos', -84, -2]]) { const q = FORA.includes(g) ? vaga2(x, z, 1.5) : g === 'vila' ? [x, z] : vaga(x, z, 1.5); P('reg/viagem', q[0], q[1], .8, 1, .9); S('viagem', q[0], q[1], 2.5, 'Tocar a pedra de viagem', { reg: g }) }
    entradas[904] = vaga(-24, 6, 1.8)
    // pantano: fogos-fatuos que fogem, a bruxa e a raiz oca
    ;[[88, 24], [98, 34], [106, 20], [100, 4], [110, -12]].forEach(([x, z], k) => { const q = vaga2(x, z, 1.4); S('fatuo', q[0], q[1], 1.8, 'Tocar o fogo-fátuo', { k }) })
    { const q = vaga2(84, 28, 1.2); sinal(q, 'Cinco luzes dançam no brejo. Toque a primeira e corra: cada uma só espera quinze segundos pela próxima. Elas vão para o leste e depois para o fundo.') }
    { const q = vaga2(104, 58, 2.6); ocultos.push({ id: 'bruxa', x: q[0], z: q[1], rot: .8 }); blocos.push([q[0], q[1], .6]); P('vila/tent', q[0] + 2.4, q[1] - 2, .4, 5.4, 1.6); P('reg/cogluz', q[0] - 1.8, q[1] - 1, 0, 1, .7); entradas[906] = vaga2(q[0] - 7, q[1] + 2, 2) }
    // floresta de cristal: cinco cristais, do menor ao maior
    { const c = vaga2(34, -96, 5); [.95, 1.7, .6, 1.3, 2.1].forEach((e, k) => { const a = k * 1.257, x = c[0] + Math.sin(a) * 4, z = c[1] + Math.cos(a) * 4; P(k % 2 ? 'reg/cristalA' : 'reg/cristalB', x, z, a, e * .8, .55 * Math.max(.8, e * .8)); S('nota', x, z, 1.4 + e * .35, 'Tocar o cristal', { k, ordem: [1, 3, 0, 2, 4][k] }) }); sinal([c[0], c[1]], 'Cinco cristais, cinco vozes. O pequeno canta primeiro e o maior fecha a canção.', 1.6) }
    // deserto dos ossos: relogio de sol e dunas
    { const c = vaga2(-98, 26, 5.5); [['Oeste', -4.6, 0], ['Norte', 0, -4.6], ['Leste', 4.6, 0], ['Sul', 0, 4.6]].forEach(([n, dx, dz], k) => { P('reg/pilar', c[0] + dx, c[1] + dz, .8, 1, .6); S('relogio', c[0] + dx, c[1] + dz, 2, 'Tocar o pilar do ' + n, { k }) }); sinal([c[0], c[1]], 'Comece onde o sol morre. Depois, de onde vem o frio. Então, onde o sol nasce. Termine para o lado do mar.') }
    ;[[-84, -30], [-92, -44], [-106, -34], [-112, -14], [-100, -58], [-88, 40], [-110, 44], [-96, 64]].forEach(([x, z], k) => { const q = vaga2(x, z, 1.4); P('reg/duna', q[0], q[1], k, 1.15, .7); S('duna', q[0], q[1], 1.9, 'Cavar a duna', { k }) })
    { const q = vaga2(-104, -2, 3.4); P('reg/caveira', q[0], q[1], .7, 1.7, 1.9); P('reg/costela', q[0] - 3.4, q[1] - 3, .8, 1.5, 1.4); sinal([q[0] + 2.8, q[1] + 2.2], 'Oito dunas escondem o que o dragão engoliu. Procure as que têm um osso espetado.') }
    // ilhas dos naufragos: garrafas, o naufrago, o navio e o xis do pirata
    ;[[-3.5, 81], [21, 88], [-23, 86], [27, 105], [-25, 105]].forEach(([x, z], k) => { const q = vaga2(x, z, 1); P('reg/garrafa', q[0], q[1], k, 1.1); S('garrafa', q[0], q[1], 1.7, 'Abrir a garrafa', { k }) })
    P('mundo/xis', 1, 101, .5, 1); S('xis2', 1, 101, 2, 'Cavar'); sinal([3.4, 76], 'Aqui o mar levou tudo: navio, tesouro e juízo. Cinco garrafas boiaram até as ilhas. Juntas, contam onde cavar. Onde não há ponte, há pedra; onde não há pedra, pule.')
    { const q = vaga2(-19, 80, 1.6); ocultos.push({ id: 'naufrago', x: q[0], z: q[1], rot: .8 }); blocos.push([q[0], q[1], .6]) }
    P('reg/navio', -47, 90.5, 2.2, 1.25, 2.6); entradas[905] = [-42.6, 93.4]
    // estrelas caidas: doze, espalhadas
    ;[[76, 62], [116, 30], [90, -48], [114, -60], [58, -112], [14, -112], [-40, -106], [-62, -84], [-114, -70], [-112, 16], [44, 90], [-21, 101]].forEach(([x, z]) => estrelas.push(vaga2(x, z, 1)))
    // baus: dois por regiao, mais um nas ilhas de pedra
    const bau = (x, z, bom, nv, est, o = {}) => { baus.push({ x, z, bom, nv, est, rot: .8, ...o }); blocos.push([x, z, .85]) }
    for (const [g, x, z, bom] of [['pantano', 112, 6, 0], ['pantano', 80, -36, 1], ['pantano', 116, 60, 1], ['cristal', -26, -90, 0], ['cristal', 60, -84, 1], ['cristal', -52, -114, 1], ['ossos', -80, 58, 0], ['ossos', -114, -46, 1], ['ossos', -90, -72, 1], ['ilhas', 24, 100, 0], ['ilhas', -16, 104, 1]]) { const q = vaga2(x, z, 1.5); bau(q[0], q[1], !!bom, REGIOES[g].nivel + 2, REGIOES[g].est) } bau(44.6, 87, true, 20, 'solar'); bau(LAGOAS[1][0], LAGOAS[1][1], true, 17, 'bosque')
    // titas: um por regiao, com clareira
    for (const [g, x, z] of [['pantano', 98, -34], ['cristal', -30, -104], ['ossos', -104, -86], ['ilhas', 23, 104]]) { const q = g === 'ilhas' ? [x, z] : vaga2(x, z, 4), R = REGIOES[g]; ninhos.push({ x: q[0], z: q[1], tipo: R.forte, nivel: R.nivel + 4, elite: true, tita: g }); clareiras.push([...q, g === 'ilhas' ? 4 : 7]) }
    // natureza e bandos
    const naClareira = (x, z, d = 0) => clareiras.some(c => Math.hypot(c[0] - x, c[1] - z) < c[2] + d), calmo2 = (x, z, d) => d > 6 && seg.some(s => s.id === 'viagem' && Math.hypot(s.x - x, s.z - z) < 14) || seg.some(s => /fatuo|nota|relogio|viagem|xis2/.test(s.id) && Math.hypot(s.x - x, s.z - z) < d) || ocultos.some(s => Math.hypot(s.x - x, s.z - z) < d) || Object.values(entradas).some(s => Math.hypot(s[0] - x, s[1] - z) < d)
    let c2 = 0; for (let i = 0; i < 9000 && c2 < 560; i++) { const x = (r2() * 2 - 1) * (LIM + 6), z = (r2() * 2 - 1) * (LIM + 6), g = regiao(x, z), borda = Math.max(Math.abs(x), Math.abs(z)) > LIM - 2; if (!FORA.includes(g) || agua(x, z) || (borda && g === 'ilhas')) continue; if (!borda && (r2() > (g === 'ilhas' ? .9 : g === 'ossos' ? .5 : .72) || !chao(x, z, 1.7) || naTrilha(x, z) || naClareira(x, z) || calmo2(x, z, 3.4))) continue
      const m = sorte(FL2[g]), v = m.startsWith('vila/'), e = v ? /rock/.test(m) ? 5 + r2() * 3 : 3.2 + r2() * 1.4 : m === 'reg/costela' ? 1 + r2() * .5 : .95 + r2() * .55; P(m, x, z, r2() * 6.28, e, borda ? 0 : /taboa/.test(m) ? 0 : /palm|tree|arv/.test(m) ? .5 : /costela/.test(m) ? 1.1 * e : /coral/.test(m) ? .45 : .7 * (v ? 1 : e), /tree/.test(m) ? .3 : 0); c2++ }
    for (const [x, z, R] of LAGOAS) for (let k = 0; k < 3; k++) { const a = r2() * 6.28, d = R * (.62 + r2() * .2); pecas.push(['reg/vitoria', x + Math.sin(a) * d, -.26, z + Math.cos(a) * d, a, 1 + r2() * .5]) }
    // bandos: tres a cinco monstros juntos. nas regioes novas e tambem nas antigas
    const bando = (g, n, larg, nivel, min, lim) => { const q = REGIOES[g]; let k = 0; for (let i = 0; i < 2600 && k < n; i++) { const x = (r2() * 2 - 1) * lim, z = (r2() * 2 - 1) * lim; if (regiao(x, z) !== g || anel(x, z) < min || !livre(x, z, 1.4) || naClareira(x, z, 4) || calmo2(x, z, 9) || seg.some(s => /oferta|memIni|mare|corr/.test(s.id) && Math.hypot(s.x - x, s.z - z) < 9) || ninhos.some(o => Math.hypot(o.x - x, o.z - z) < larg)) continue
      const t = g === 'vila' ? 2 : 3 + Math.floor(r2() * 3), base = sorte(q.tab || ['gosma', 'gosma', 'cogumelo']); for (let j = 0; j < t; j++) { const a = j * 6.28 / t + r2(), d = 1.5 + r2() * 1.4, u = x + Math.sin(a) * d, v = z + Math.cos(a) * d; if (!livre(u, v, .8) || g === 'vila' && u < -5 && v < -5 || agua(+u.toFixed(1), +v.toFixed(1))) continue; const chefinho = j === 0 && k % 4 === 0 && q.forte; ninhos.push({ x: +u.toFixed(1), z: +v.toFixed(1), tipo: chefinho ? q.forte : r2() < .7 ? base : sorte(q.tab || ['gosma']), nivel: nivel + (k % 3 === 0 ? 1 : 0), elite: !!chefinho && k % 8 === 0 }) } k++ } }
    bando('vila', 4, 7, 2, 17, 30); for (const g of ['bosque', 'praia', 'picos', 'queimada']) bando(g, 6, 7.5, REGIOES[g].nivel + 1, 38, 72); for (const g of ['pantano', 'cristal', 'ossos']) bando(g, 15, 10.5, REGIOES[g].nivel, 0, LIM - 6); bando('ilhas', 11, 6, REGIOES.ilhas.nivel, 0, LIM - 6)
    let c3 = 0; const CO = { pantano: ['erva', 'erva', 'ferro'], cristal: ['cristal', 'cristal', 'erva_fria'], ossos: ['ouro', 'ferro', 'cristal'], ilhas: ['erva_sol', 'ouro'] }; for (let i = 0; i < 2000 && c3 < 26; i++) { const x = (r2() * 2 - 1) * (LIM - 6), z = (r2() * 2 - 1) * (LIM - 6); if (!chao(x, z, 1.4) || naTrilha(x, z) || seg.some(s => Math.hypot(s.x - x, s.z - z) < 4)) continue; coletas.push({ x, z, tipo: sorte(CO[regiao(x, z)]), rot: r2() * 6 }); blocos.push([x, z, .5]); c3++ }
  }
  { // fronteiras: plantas e pedras de um bioma entram um pouco no vizinho
    const r3 = rng(91), F = { ...FL, pantano: ['reg/arvmorta', 'reg/taboa', 'reg/cogluz'], cristal: ['reg/cristalB', 'reg/arvcristal', 'reg/cristalA'], ossos: ['reg/cacto', 'vila/rock_single_C'], ilhas: ['mundo/palmeira'] }; let n = 0
    for (let i = 0; i < 9000 && n < 190; i++) { const x = (r3() * 2 - 1) * (LIM - 4), z = (r3() * 2 - 1) * (LIM - 4), a = r3() * 6.28, d = 3 + r3() * 9, g = regiao(x, z), v = regiao(x + Math.sin(a) * d, z + Math.cos(a) * d); if (g === v || g === 'vila' || v === 'vila' || anel(x, z) < 38 || !livre(x, z, 1.6) || agua(x + 1, z) || agua(x - 1, z) || agua(x, z + 1) || agua(x, z - 1) || ninhos.some(o => Math.hypot(o.x - x, o.z - z) < (o.tita ? 7 : 1.6)) || [...seg, ...ocultos, ...baus].some(o => Math.hypot(o.x - x, o.z - z) < 3.2) || [...estrelas, ...Object.values(entradas)].some(o => Math.hypot(o[0] - x, o[1] - z) < 2.6) || trilhas.some(([a, b, u, w, l]) => { const dx = u - a, dz = w - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a - dx * t, z - b - dz * t) < l + .9 })) continue
      const m = F[v][Math.floor(r3() * F[v].length)], V = m.startsWith('vila/'), e = (V ? /rock/.test(m) ? 5 : 3.2 : .95) * (.75 + r3() * .4); P(m, x, z, r3() * 6.28, e, /taboa/.test(m) ? 0 : /medium/.test(m) ? 1.6 : .55, /tree/.test(m) ? .3 : 0); n++ } }
  P('mundo/placa', 4.8, 1.4, .8, 1, .35); S('placa', 4.8, 1.4, 1.8, 'Ler os rumores', { fala: 'RUMORES DA VILA. Um velho pesca sozinho na Praia do Sol e resmunga de uma chave. Um eremita nos Picos Gelados só responde charadas. Na Terra Queimada, quatro colunas piscam para quem toca o guardião. No Bosque, uma estátua de pedra tem fome. Na praia, três tambores esperam a conta certa. E dizem que quem junta quatro pedaços de coração fica mais forte para sempre. Quem passa das quatro regiões acha outras quatro: brejo, cristal, ossos e mar. E em cada uma dorme um titã.' })
  const base = (x, z) => Math.abs(x) < LIM && Math.abs(z) < LIM && !(x < -26.6 && z < -9.5 && x > -28.4 && z > -28.4) && !(z < -26.6 && x < -5.5 && z > -28.4 && x > -28.4)
  // a casa, a torre, a porta do fim e as oito lanternas da aurora
  P('casa/lar', 17.4, -7, .72, 1.05); { const q = (l, f, r) => blocos.push([17.4 + Math.cos(.72) * l + Math.sin(.72) * f, -7 - Math.sin(.72) * l + Math.cos(.72) * f, r]); q(-1.2, -.2, 1.45); q(1.2, -.2, 1.45); q(0, -.5, 1.6) }
  P('torre/torre', -25, -3.6, .78, .95, 2.55); entradas[952] = [-27.6, 16.8]
  { const tira = (x, z, r, f) => { for (let i = pecas.length - 1; i >= 0; i--) if (/^vila\/(tree|rock|hill|mount)/.test(pecas[i][0])) { const u = pecas[i][1] - x, v = pecas[i][3] - z; if (Math.hypot(u, v) < r || (u + v > 0 && Math.abs(u - v) < r * 1.5 && u + v < f)) { for (let k = blocos.length - 1; k >= 0; k--) if (blocos[k][0] === pecas[i][1] && blocos[k][1] === pecas[i][3]) blocos.splice(k, 1); pecas.splice(i, 1) } } }; tira(17.4, -7, 4.5, 15); tira(-25, -3.6, 4, 9); tira(-27.6, 16.8, 3, 8) }
  const lugares = [{ t: 'casa', x: 17.4 + Math.sin(.72) * 2.6, z: -7 + Math.cos(.72) * 2.6, raio: 2, texto: 'Entrar em casa' }, { t: 'torre', x: -25 + Math.sin(.78) * 3.7, z: -3.6 + Math.cos(.78) * 3.7, raio: 2.2, texto: 'Torre sem Fim' }, { t: 'cofre', x: U_(3, -.4)[0], z: U_(3, -.4)[1], raio: 2.1, texto: 'Abrir o meu baú' }]; blocos.push([...U_(3, -.4), .85])
  for (const [g, cx, cz] of [['bosque', 47, -5], ['praia', -8, 48], ['picos', -9, -50], ['queimada', -50, 12], ['pantano', 90, 6], ['ilhas', 18, 84], ['cristal', 8, -92], ['ossos', -98, -30]]) {
    let ac = null; for (let k = 0; k < 900 && !ac; k++) { const a = k * 2.4, d = Math.sqrt(k) * .8, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (regiao(x, z) === g && [0, 1, 2, 3, 4, 5, 6, 7].every(i => [1.6, 3.4].every(R => { const u = x + Math.sin(i * .785) * R, v = z + Math.cos(i * .785) * R; return base(u, v) && !agua(u, v) })) && !blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 1.9) && !seg.some(s => Math.hypot(s.x - x, s.z - z) < 7) && !ocultos.some(s => Math.hypot(s.x - x, s.z - z) < 8) && !baus.some(s => Math.hypot(s.x - x, s.z - z) < 4) && !Object.values(entradas).some(s => Math.hypot(s[0] - x, s[1] - z) < 6)) ac = [x, z] }
    if (!ac) { console.warn('sem lugar para a lanterna', g); continue } P('luz/lanterna', ac[0], ac[1], .8, 1.15, .75); S('lanterna', ac[0], ac[1], 2.8, 'Acender a lanterna', { reg: g }); for (let i = ninhos.length - 1; i >= 0; i--) if (Math.hypot(ninhos[i].x - ac[0], ninhos[i].z - ac[1]) < 8) ninhos.splice(i, 1)
  }
  arrumaVila(pecas, blocos, seg, moedas, ninhos)
  // nenhum enfeite em cima das pontes
  const tapa = (x, z, r) => [...pontes, ...PASSA].some(([a, b, h]) => Math.abs(h ? x - a : z - b) < 3.6 + r && Math.abs(h ? z - b : x - a) < 1.2 + r); for (let i = blocos.length; i--;) { const [x, z, r] = blocos[i]; if (!tapa(x, z, r)) continue; blocos.splice(i, 1); for (let k = pecas.length; k--;) if (pecas[k][1] === x && pecas[k][3] === z && pecas[k][0] !== 'mundo/ponte') pecas.splice(k, 1) }
  return {
    zona: 0, setores: SETORES, pecas, blocos, dentro: (x, z) => base(x, z) && !agua(x, z), dentroAr: base, lim: LIM, agua, fundo, regiao, anel, pontes: [...pontes, ...PASSA], estrelas, lago: LAGO, inicio: [2.4, 2.4], segredos: seg, moedas, ocultos, entradas, coletas, armadilhas: [],
    brilhos, acoes: [{ t: 'descer', x: -17, z: -25.2, raio: 2.4, texto: 'Entrar na dungeon' }, ...lugares], baus, chefes: [], ninhos,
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
  const T = temaDe(andar), KK = T.id === 'masmorra', deco = KK ? null : T.id
  const muros = ['wall', 'wall', 'wall', 'wall_cracked', 'wall_archedwindow_gated', 'wall']
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (at(i, j)) {
    const x = X(i), z = X(j), q = r()
    P(deco ? `${deco}/piso_${q < .62 ? 0 : q < .84 ? 1 : 2}` : q < .14 ? 'dungeon/floor_tile_large_rocks' : 'dungeon/floor_tile_large', x, z, Math.floor(r() * 4) * Math.PI / 2, 1)
    const muro = () => deco ? `${deco}/muro_${Math.floor(r() * 3)}` : 'dungeon/' + muros[Math.floor(r() * 6)]
    if (!at(i, j - 1)) { P(muro(), x, z - C / 2 - .45, 0, 1); if (deco) { if (r() < .3) luzes.push([x, 2.4, z - C / 2 + .6]) } else if (r() < .3) { P('dungeon/torch_mounted', x, z - C / 2 + .05, 0, 1.2, 0, 1.9); luzes.push([x, 2.8, z - C / 2 + .5]) } else if (r() < .2) P('dungeon/' + (r() < .5 ? 'banner_red' : 'banner_patternA_blue'), x, z - C / 2 + .06, 0, .8, 0, .5) }
    if (!at(i - 1, j)) { P(muro(), x - C / 2 - .45, z, Math.PI / 2, 1); if (deco) { if (r() < .3) luzes.push([x - C / 2 + .6, 2.4, z]) } else if (r() < .3) { P('dungeon/torch_mounted', x - C / 2 + .05, z, Math.PI / 2, 1.2, 0, 1.9); luzes.push([x - C / 2 + .5, 2.8, z]) } }
    if (!at(i, j + 1)) P(deco ? deco + '/mureta' : 'item/mureta', x, z + C / 2 + .4, 0, 1)
    if (!at(i + 1, j)) P(deco ? deco + '/mureta' : 'item/mureta', x + C / 2 + .4, z, Math.PI / 2, 1)
  }
  const ninhos = [], baus = [], ini = salas[0], fim = salas[salas.length - 1]
  const tab = T.tab, coletas = [], armadilhas = []; let npc = null; const quem = npcDoAndar(andar)
  salas.forEach((s, k) => {
    const canto = (a, b) => [X(s.x + a * (s.w - 1)) + (a ? 1 : -1) * .9, X(s.y + b * (s.h - 1)) + (b ? 1 : -1) * .9]
    const dec = deco ? null : ['barrel_large', 'barrel_small_stack', 'crates_stacked', 'keg'], D = () => deco ? `${deco}/prop_${Math.floor(r() * 3)}` : 'dungeon/' + dec[Math.floor(r() * 4)], de = deco ? .85 : .75
    if (r() < .8) { const [x, z] = canto(0, 0); P(D(), x + .2, z + .2, deco ? .8 : 0, de, 1) }
    if (k !== salas.length - 1 && r() < .6) { const [x, z] = canto(1, 0); P(D(), x - .2, z + .2, deco ? .8 : 0, de, 1) }
    if (s.w > 3 && s.h > 3 && r() < .6 && s.w < 6) P(deco ? D() : 'dungeon/pillar', X(s.cx) + 2, X(s.cy) + 2, 0, deco ? .8 : .7, .85)
    const livre = () => { for (let t = 0; t < 12; t++) { const x = X(s.x) + (r() * (s.w - 1)) * C + r() * 1.6 - .8, z = X(s.y) + (r() * (s.h - 1)) * C + r() * 1.6 - .8; if (!blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 1.3) && Math.hypot(x - X(ini.cx), z - X(ini.cy)) > 3) return [x, z] } return null }
    const ult = k === salas.length - 1, arena = ult && chefeDo(andar)
    if (!arena && r() < .75) { const q = livre(); if (q) { coletas.push({ x: q[0], z: q[1], tipo: T.coleta[Math.floor(r() * T.coleta.length)], rot: r() * 6 }); blocos.push([...q, .5]) } }
    if (quem && k === Math.max(1, Math.floor(salas.length / 2)) && !npc) { const [x, z] = canto(1, 0); npc = { id: quem.id, x: x - 1, z: z + 1 }; blocos.push([npc.x, npc.z, 1.15]) }
    if (!k) return
    if (!arena) for (let t = 0; t < 1 + (andar > 3 ? 1 : 0); t++) if (r() < .55) { const q = livre(); if (q) armadilhas.push({ x: q[0], z: q[1], r: 1.35, fase: r() * 4 }) }
    const qt = arena ? 0 : 3 + (andar > 2 ? 1 : 0) + Math.floor(r() * 3) + Math.min(4, Math.floor(andar / 3)) + (ult ? 0 : 1) + (s.w * s.h > 15 ? 1 : 0)
    for (let e = 0; e < qt; e++) ninhos.push({ x: X(s.x) + r() * (s.w - 1) * C, z: X(s.y) + r() * (s.h - 1) * C, tipo: tab[Math.floor(r() * tab.length)], nivel: andar + 1 })
    if (k === salas.length - 1 || r() < .45) { const [x, z] = canto(0, 1); if (!arena) baus.push({ x: x + .4, z: z - .6, bom: k === salas.length - 1, rot: Math.PI / 4 }) }
  })
  // sala selada: so abre com duas pessoas, uma em cada placa. A porta fica no corredor de uma sala sem saida.
  let porta = null
  if (andar > 1 && r() < .7) for (const s of salas) {
    if (porta || !s.k || s.k === salas.length - 1 || salas.some(q => q.pai === s.k) || (quem && s.k === Math.max(1, Math.floor(salas.length / 2)))) continue
    const o = salas[s.pai], fora = (i, j) => i < s.x || j < s.y || i >= s.x + s.w || j >= s.y + s.h, hz = Math.abs(ordem[s.pai][0] - ordem[s.k][0]) > 0; let i = s.cx, j = s.cy, ei = 0
    for (let t = 0; t < 40 && !fora(i, j); t++) { if (hz ? i !== o.cx : j === o.cy) { i += Math.sign(o.cx - i); ei = 1 } else { j += Math.sign(o.cy - j); ei = 0 } }
    if (!fora(i, j) || (i >= o.x && j >= o.y && i < o.x + o.w && j < o.y + o.h)) continue
    const vi = new Uint8Array(N * N), pil = [[ini.cx, ini.cy]]; vi[ini.cy * N + ini.cx] = 1; while (pil.length) { const [a, b] = pil.pop(); for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = a + c, v = b + d; if (at(u, v) && !vi[v * N + u] && !(u === i && v === j)) { vi[v * N + u] = 1; pil.push([u, v]) } } }
    if (vi[s.cy * N + s.cx] || salas.some(q => q !== s && !vi[q.cy * N + q.cx])) continue
    const pls = []; for (const lado of [0, 1]) for (let q = 0; q < o.h && pls.length === lado; q++) { const x = X(o.x + lado * (o.w - 1)), z = X(o.y + (q + (o.h >> 1)) % o.h); if (!blocos.some(b => Math.hypot(b[0] - x, b[1] - z) < b[2] + 1.2) && !armadilhas.some(a => Math.hypot(a.x - x, a.z - z) < 2.8) && Math.hypot(x - X(ini.x), z - X(ini.y + ini.h - 1)) > 3) pls.push([x, z]) }
    if (pls.length < 2) continue
    for (let q = baus.length - 1; q >= 0; q--) if (!fora(Math.floor(baus[q].x / C + N / 2), Math.floor(baus[q].z / C + N / 2))) baus.splice(q, 1)
    baus.push({ x: X(s.cx) - 1.3, z: X(s.cy), bom: true, dupla: 1, nv: andar + 3, rot: Math.PI / 4 }, { x: X(s.cx) + 1.3, z: X(s.cy), bom: true, dupla: 1, nv: andar + 3, rot: Math.PI / 4 })
    for (let q = blocos.length - 1; q >= 0; q--) if (Math.hypot(blocos[q][0] - X(s.cx), blocos[q][1] - X(s.cy)) < 2.6) { const b = blocos[q], w = pecas.findIndex(c => c[1] === b[0] && c[3] === b[1] && c[0] !== 'x'); if (w >= 0 && /prop|pillar|barrel|keg|crate/.test(pecas[w][0])) pecas.splice(w, 1); for (let c = coletas.length - 1; c >= 0; c--) if (coletas[c].x === b[0] && coletas[c].z === b[1]) coletas.splice(c, 1); blocos.splice(q, 1) }
    porta = { x: X(i), z: X(j), rot: ei ? Math.PI / 2 : 0, placas: pls, b: [X(i), X(j), 2.05] }; blocos.push(porta.b); for (const p of pecas) if (p[0] === 'dungeon/torch_mounted' && Math.hypot(p[1] - porta.x, p[3] - porta.z) < 2.4) p[2] = -9
  }
  const chefe = chefeDo(andar)
  ninhos.push({ x: X(fim.cx), z: X(fim.cy), tipo: chefe || T.forte, nivel: andar + (chefe ? 1 : 2), elite: !chefe })
  if (chefe) baus.push({ x: X(fim.cx) - (fim.w < 4 ? C * .6 : 0), z: X(fim.y) + .5, bom: true, chefe: 1, rot: 0 }) // bau do chefe: so abre quando ele cai
  baus.forEach(b => blocos.push([b.x, b.z, b.chefe ? 1.5 : .9]))
  const px = X(fim.x + fim.w - 1), pz = X(fim.y), sx = X(ini.cx), sz = X(ini.cy)
  return {
    zona: andar, porta, tema: T, pecas, blocos, luzes, baus, ninhos, coletas, armadilhas, npc, inicio: [sx, sz + 1.2], grade: g, N, C, forte: [X(fim.cx), X(fim.cy), chefe ? 1 : 0],
    dentro: (x, z) => at(Math.floor(x / C + N / 2), Math.floor(z / C + N / 2)) > 0,
    acoes: [{ t: 'vila', x: X(ini.x), z: X(ini.y + ini.h - 1), raio: 1.9, texto: 'Voltar para a vila', portal: 0x5ad0ff }, { t: 'descer', x: px, z: pz, raio: 1.9, texto: 'Descer para o andar ' + (andar + 1), portal: 0xffa53a }],
  }
}
// Move um circulo respeitando paredes e blocos.
export function mover(m, x, z, dx, dz, r = .45, ar) {
  const D = ar && m.dentroAr || m.dentro, livre = (a, b) => D(a - r, b - r) && D(a + r, b - r) && D(a - r, b + r) && D(a + r, b + r)
  let nx = x + dx, nz = z + dz
  if (!livre(nx, z)) nx = x
  if (!livre(nx, nz)) nz = z
  for (const [bx, bz, br] of m.blocos) {
    if (ar && br < 1.05) continue
    const ex = nx - bx, ez = nz - bz, d2 = ex * ex + ez * ez, R = br + r
    if (d2 < R * R) { const d = Math.sqrt(d2) || .01, tx = bx + ex / d * R, tz = bz + ez / d * R; if (livre(tx, tz)) { nx = tx; nz = tz } else { nx = x; nz = z } }
  }
  return !ar && m.pontes ? corrimao(m, x, z, nx, nz, r) : [nx, nz]
}
// Dungeon secreta: um andar pequeno sem descida, com um bau de tesouro no fim
export function mapaSecreta(sem, z) { const S = SECRETAS[z], m = mapaDungeon(sem * 13 + z, S.eq), d = m.acoes[1]; if (m.npc) { m.blocos = m.blocos.filter(b => !(b[0] === m.npc.x && b[1] === m.npc.z)); m.npc = null } m.zona = z; m.secreta = z; m.nivel = S.eq; m.acoes = [{ ...m.acoes[0], texto: 'Sair para o mundo' }]; m.baus.forEach(b => { b.nv = S.eq + 1 }); m.baus.push({ x: d.x - .6, z: d.z + .8, bom: true, nv: S.eq + 3, tesouro: 1, rot: Math.PI / 4 }); m.blocos.push([d.x - .6, d.z + .8, .8]); return m }
export const cacheMapas = () => { const c = new Map(); return (sem, z) => { const k = sem + ':' + z; if (!c.has(k)) c.set(k, z >= CASA ? mapaEspecial(sem, z) : z >= 900 ? mapaSecreta(sem, z) : z ? mapaDungeon(sem, z) : mapaVila()); return c.get(k) } }
