// Mapas em dados puros (sem 3D): o anfitriao simula e todos desenham a partir daqui.
// Camera olha de (+x,+z) para (-x,-z): "fundo" da tela = -x e -z.
import { rng, chefeDo, temaDe, npcDoAndar, REGIOES, ORDEM_MENIR, SECRETAS } from './dados.js'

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
  for (const [x, z, h] of pontes) P('mundo/ponte', x, z, h ? Math.PI / 2 : 0, 1.35)
  for (const [x, z, q] of pedras) P('mundo/pedra', x, z, x, 1.7 * q); P('mundo/palmeira', 54.2, -14.2, 1, 1, .3)
  const naPonte = (x, z) => pontes.some(([a, b, h]) => h ? Math.abs(z - b) < 1.35 && Math.abs(x - a) < 3.4 : Math.abs(x - a) < 1.35 && Math.abs(z - b) < 3.4)
  const agua = (x, z) => { const d = anel(x, z); if (d > 31.8 && d < 34.4) return !naPonte(x, z); const l = Math.hypot(x - LAGO[0], z - LAGO[1]); if (l < LAGO[2] && l > 2.7) return !pedras.some(p => Math.hypot(x - p[0], z - p[1]) < .95); return z > 66 + Math.sin(x * .17) * 2 }
  const regiao = (x, z) => anel(x, z) < 33 ? 'vila' : Math.abs(x) > Math.abs(z) ? x > 0 ? 'bosque' : 'queimada' : z > 0 ? 'praia' : 'picos'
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
  let n = 0; for (let i = 0; i < 4200 && n < 330; i++) {
    const x = r() * 160 - 80, z = r() * 160 - 80, g = regiao(x, z), fora = Math.abs(x) > 70 || z < -70 || z > 74; if (g === 'vila' || anel(x, z) < 36 || naPonte(x, z) || (z > 60 && !fora) || (z > 70)) continue; if (!fora && (r() > .62 || !livre(x, z, 1.9) || pontes.some(p => Math.hypot(p[0] * 1.12 - x, p[1] * 1.12 - z) < 6) || Math.hypot(x - LAGO[0], z - LAGO[1]) < 9.4 || Math.hypot(x - 24, z - 58) < 3.5)) continue
    const m = FL[g][Math.floor(r() * FL[g].length)], v = m.startsWith('vila/'), e = v ? /rock/.test(m) ? 5 + r() * 3 : 3.1 + r() * 1.6 : .9 + r() * .5; P(m, x, z, r() * 6.28, e, fora ? 0 : /medium/.test(m) ? 2 : /palm|tree/.test(m) ? .5 : .95 * (v ? .9 : e), /tree/.test(m) ? .3 : 0); n++
  }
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
  P('mundo/placa', 4.8, 1.4, .8, 1, .35); S('placa', 4.8, 1.4, 1.8, 'Ler os rumores', { fala: 'RUMORES DA VILA. Um velho pesca sozinho na Praia do Sol e resmunga de uma chave. Um eremita nos Picos Gelados só responde charadas. Na Terra Queimada, quatro colunas piscam para quem toca o guardião. No Bosque, uma estátua de pedra tem fome. Na praia, três tambores esperam a conta certa. E dizem que quem junta quatro pedaços de coração fica mais forte para sempre.' })
  const base = (x, z) => Math.abs(x) < 70 && z > -70 && z < 72 && !(x < -26.6 && z < -9.5 && x > -28.4 && z > -28.4) && !(z < -26.6 && x < -5.5 && z > -28.4 && x > -28.4)
  return {
    zona: 0, pecas, blocos, dentro: (x, z) => base(x, z) && !agua(x, z), dentroAr: base, agua, regiao, anel, pontes, lago: LAGO, inicio: [0, 0], segredos: seg, moedas, ocultos, entradas, coletas, armadilhas: [],
    brilhos, acoes: [{ t: 'descer', x: -17, z: -25.2, raio: 2.4, texto: 'Entrar na dungeon' }], baus, chefes: [], ninhos,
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
    const qt = 2 + Math.floor(r() * 2) + Math.min(3, Math.floor(andar / 3)) + (k === salas.length - 1 ? (chefeDo(andar) ? -9 : 0) : 1)
    for (let e = 0; e < qt; e++) ninhos.push({ x: X(s.x) + r() * (s.w - 1) * C, z: X(s.y) + r() * (s.h - 1) * C, tipo: tab[Math.floor(r() * tab.length)], nivel: andar + 1 })
    if (k === salas.length - 1 || r() < .45) { const [x, z] = canto(0, 1); baus.push({ x: x + .4, z: z - .6, bom: k === salas.length - 1, rot: Math.PI / 4 }) }
  })
  const chefe = chefeDo(andar)
  ninhos.push({ x: X(fim.cx), z: X(fim.cy), tipo: chefe || T.forte, nivel: andar + (chefe ? 1 : 2), elite: !chefe })
  baus.forEach(b => blocos.push([b.x, b.z, .9]))
  const px = X(fim.x + fim.w - 1), pz = X(fim.y), sx = X(ini.cx), sz = X(ini.cy)
  return {
    zona: andar, tema: T, pecas, blocos, luzes, baus, ninhos, coletas, armadilhas, npc, inicio: [sx, sz + 1.2], grade: g, N, C, forte: [X(fim.cx), X(fim.cy), chefe ? 1 : 0],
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
  return [nx, nz]
}
// Dungeon secreta: um andar pequeno sem descida, com um bau de tesouro no fim
export function mapaSecreta(sem, z) { const S = SECRETAS[z], m = mapaDungeon(sem * 13 + z, S.eq), d = m.acoes[1]; if (m.npc) { m.blocos = m.blocos.filter(b => !(b[0] === m.npc.x && b[1] === m.npc.z)); m.npc = null } m.zona = z; m.secreta = z; m.nivel = S.eq; m.acoes = [{ ...m.acoes[0], texto: 'Sair para o mundo' }]; m.baus.forEach(b => { b.nv = S.eq + 1 }); m.baus.push({ x: d.x - .6, z: d.z + .8, bom: true, nv: S.eq + 3, tesouro: 1, rot: Math.PI / 4 }); m.blocos.push([d.x - .6, d.z + .8, .8]); return m }
export const cacheMapas = () => { const c = new Map(); return (sem, z) => { const k = sem + ':' + z; if (!c.has(k)) c.set(k, z >= 900 ? mapaSecreta(sem, z) : z ? mapaDungeon(sem, z) : mapaVila()); return c.get(k) } }
