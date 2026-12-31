// Lugares de uma sala so: a casa, os andares da Torre sem Fim, a arena do chefe da semana e o Trono sem Sol.
import { PROVA, TEMA_PROVA, eProva, rng, TEMAS, CASA, SEMANA, FINAL, DESAFIO, desafioSemana, TORRE, semente, chefeSemana, nivelTorre, VASOS } from './dados.js'
const C = 4, N = 26, X = i => (i - N / 2) * C + C / 2, R90 = Math.PI / 2
const SOMBRA = { ...TEMAS[4], id: 'templo', escuro: 1, nome: 'Trono sem Sol', el: 'sombra', fraco: 'luz', ceu: '#0c0720', hemi: ['#9a80ff', '#1c1244', .62], sol: ['#a898ff', .42], tab: ['sombra'], forte: 'sombrona' }
const CASAT = { id: 'casa', nome: 'Casa', est: 'base', el: 'luz', fraco: 'fogo', tab: [], ceu: '#8fc46a', hemi: ['#fff4e0', '#b08a5a', 1.35], sol: ['#fff0cf', 1.9] }
function salao(T, L, A, r) { // sala L x A celulas no centro da grade, com paredes, luzes e enfeite nos cantos
  const g = new Uint8Array(N * N), at = (i, j) => i >= 0 && j >= 0 && i < N && j < N ? g[j * N + i] : 0, i0 = Math.floor((N - L) / 2), j0 = Math.floor((N - A) / 2), pecas = [], blocos = [], luzes = [], P = (m, x, z, rot, esc, raio = 0, y = 0) => { pecas.push([m, x, y, z, rot, esc]); if (raio) blocos.push([x, z, raio]) }
  for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) g[(j0 + j) * N + i0 + i] = 1
  const id = T.id, dg = id === 'masmorra', muros = ['wall', 'wall', 'wall_cracked', 'wall_archedwindow_gated']
  for (let j = j0; j < j0 + A; j++) for (let i = i0; i < i0 + L; i++) {
    const x = X(i), z = X(j), q = r(); P(dg ? q < .14 ? 'dungeon/floor_tile_large_rocks' : 'dungeon/floor_tile_large' : `${id}/piso_${q < .62 ? 0 : q < .84 ? 1 : 2}`, x, z, Math.floor(r() * 4) * R90, 1)
    const muro = () => dg ? 'dungeon/' + muros[Math.floor(r() * 4)] : `${id}/muro_${Math.floor(r() * 3)}`
    if (!at(i, j - 1)) { P(muro(), x, z - 2.45, 0, 1); if ((i - i0) % 2) { if (dg) P('dungeon/torch_mounted', x, z - 1.95, 0, 1.2, 0, 1.9); luzes.push([x, dg ? 2.8 : 2.4, z - 1.4]) } } if (!at(i - 1, j)) { P(muro(), x - 2.45, z, R90, 1); if ((j - j0) % 2) { if (dg) P('dungeon/torch_mounted', x - 1.95, z, R90, 1.2, 0, 1.9); luzes.push([x - 1.4, dg ? 2.8 : 2.4, z]) } }
    if (!at(i, j + 1)) P(dg ? 'item/mureta' : id + '/mureta', x, z + 2.4, 0, 1); if (!at(i + 1, j)) P(dg ? 'item/mureta' : id + '/mureta', x + 2.4, z, R90, 1)
  }
  const x0 = X(i0) - 2, x1 = X(i0 + L - 1) + 2, z0 = X(j0) - 2, z1 = X(j0 + A - 1) + 2
  for (const [x, z] of [[x0 + 1.4, z0 + 1.4], [x1 - 1.4, z0 + 1.4], [x0 + 1.4, z1 - 1.4]]) P(dg ? 'dungeon/pillar' : `${id}/prop_${Math.floor(r() * 3)}`, x, z, .8, .9, 1.05)
  return { tema: T, pecas, blocos, luzes, baus: [], ninhos: [], coletas: [], armadilhas: [], npc: null, acoes: [], grade: g, N, C, x0, x1, z0, z1, P, semVolta: 1, dentro: (x, z) => at(Math.floor(x / C + N / 2), Math.floor(z / C + N / 2)) > 0 }
}
const saida = m => m.acoes.push({ t: 'vila', x: m.x0 + 2.4, z: m.z1 - 4.6, raio: 1.9, texto: 'Voltar para a vila', portal: 0x5ad0ff })
export function mapaTorre(sem, z) {
  const n = z - TORRE, r = rng(sem * 31 + n * 7907), T = TEMAS[Math.floor((n - 1) / 5) % 5], chefe = n % 5 === 0, L = chefe ? 8 : 6 + (n % 3 === 0 ? 1 : 0), m = salao(T, L, L, r), nv = nivelTorre(n); m.zona = z; m.torre = n; m.nivel = nv; saida(m)
  m.acoes.push({ t: 'subir', x: m.x1 - 2.4, z: m.z0 + 2.8, raio: 1.9, texto: 'Subir para o andar ' + (n + 1), portal: 0xffa53a }); m.inicio = [m.x0 + 4.6, m.z1 - 3.4]
  const onde = () => { for (;;) { const x = m.x0 + 2 + r() * (m.x1 - m.x0 - 4), y = m.z0 + 2 + r() * (m.z1 - m.z0 - 4); if (Math.hypot(x - m.inicio[0], y - m.inicio[1]) > 8) return [x, y] } }
  if (chefe) { m.ninhos.push({ x: 0, z: -2, tipo: T.chefe, nivel: Math.round(nv * .8) }); m.forte = [0, -2, 1]; m.baus.push({ x: m.x1 - 5.6, z: m.z0 + 2, bom: true, chefe: 1, nv, rot: Math.PI / 4, limpa: 1 }); m.blocos.push([m.x1 - 5.6, m.z0 + 2, 1.5]) }
  else { const q = 7 + Math.min(9, Math.floor(n / 2.5)); for (let k = 0; k < q; k++) { const [x, y] = onde(); m.ninhos.push({ x, z: y, tipo: T.tab[Math.floor(r() * T.tab.length)], nivel: nv }) } for (let k = 0; k < (n > 12 ? 2 : 1); k++) { const [x, y] = onde(); m.ninhos.push({ x, z: y, tipo: T.forte, nivel: nv, elite: 1 }) } }
  if (n > 6 && !chefe) for (let k = 0; k < Math.min(5, 1 + Math.floor(n / 8)); k++) { const [x, y] = onde(); m.armadilhas.push({ x, z: y, r: 1.35, fase: r() * 4 }) }
  return m
}
export function mapaSemana(sem) {
  const S = chefeSemana(), r = rng(semente(S.s)), m = salao(TEMAS[S.tema], 8, 8, r); m.zona = SEMANA; m.semana = S; m.inicio = [m.x0 + 4.6, m.z1 - 3.4]; saida(m); m.forte = [0, -1, 1]
  m.ninhos.push({ x: 0, z: -1, tipo: S.tipo, nivel: 14, porNivel: 1, vk: 1.5 * (S.vida || 1), dk: S.dano || 1, ritmo: S.ritmo, vel: S.vel, gig: S.tam ? 1 : 0, escolta: S.escolta }); return m
}
export function mapaFinal() {
  const r = rng(99), m = salao(SOMBRA, 9, 8, r); m.zona = FINAL; m.final = 1; m.inicio = [0, m.z1 - 3.4]; saida(m); m.forte = [0, -3, 1]; m.P('luz/trono', 0, m.z0 + 2.4, 0, 1.15, 2.4); m.blocos.push([-1.8, m.z0 + 2, 1.6], [1.8, m.z0 + 2, 1.6])
  m.ninhos.push({ x: 0, z: -3, tipo: 'vesper', nivel: 15, porNivel: 1, vk: 1.25 }); return m
}
// A casa: por dentro no fundo da tela, quintal com horta na frente
export function mapaCasa() {
  const g = new Uint8Array(N * N), pecas = [], blocos = [], P = (n, x, z, rot, esc = 1, raio = 0, y = 0) => { pecas.push([n, x, y, z, rot, esc]); if (raio) blocos.push([x, z, raio]) }, at = (x, z) => x > -11.7 && x < 11.7 && z > -11.5 && z < 11.7
  for (let j = 10; j < 16; j++) for (let i = 10; i < 16; i++) { g[j * N + i] = 1; P(j < 13 ? 'casa/piso' : 'casa/grama', X(i), X(j), 0) }
  ;['parede_janela', 'parede', 'parede', 'parede_quadro', 'parede', 'parede_janela'].forEach((n, k) => P('casa/' + n, X(10 + k), -12, 0)); ['parede_quadro', 'parede_janela', 'parede'].forEach((n, k) => P('casa/' + n, -12, X(10 + k), R90))
  for (let k = 0; k < 6; k++) { P('casa/cerca', X(10 + k), 12, 0); if (k < 3) { P('casa/cerca', -12, X(13 + k), R90); P('casa/cerca', 12, X(13 + k), R90) } }
  for (const z of [3, 7]) P('casa/pedras', 0, z, 0, 1, 0, .03)
  P('casa/lareira', 0, -11.1, 0, 1.05, 1.1); P('casa/tapete', 0, -5.6, 0, 1.25); P('casa/mesa', 0, -5.6, .5, 1.05, .95); P('casa/cama', -9.4, -9.7, 0, 1, 1.35); blocos.push([-9.4, -8.6, 1.2]); P('casa/estante', -5.1, -11.4, 0, 1.1, .9); blocos.push([-4.5, -11.4, .8], [-2.7, -10.7, .8])
  const manq = [[4, -10.6, 0], [7, -10.6, 0], [10, -10.6, 0], [-10.7, -5.6, R90], [-10.7, -2.6, R90]], trof = ['rei', 'matriarca', 'colosso', 'ceifador', 'guardiao', 'vesper', 'torre'].map((t, k) => [t, [-8, -5.4, -2.8, 2.8, 5.4, 8, 10.6][k], -.9]), vasos = []
  for (const [x, z, r] of manq) P('casa/base', x, z, r, 1.05, .75); for (const [, x, z] of trof) P('casa/pedestal', x, z, 0, 1, .62)
  for (let d = 0; d < 2; d++) for (let k = 0; k < VASOS; k++) { const x = (d ? 1 : -1) * (k % 2 ? 9.4 : 6.6), z = k < 2 ? 4.2 : 7.6; vasos.push([x, z, d, k]); P('casa/canteiro', x, z, 0, 1, .85) }
  P('vila/bucket_water', 3.2, 9.6, 0, 6, .4); P('vila/barrel', -11, 1.4, 0, 5, .6); P('mundo/placa', 3.6, 1.6, .5, .8, .35)
  return { zona: CASA, casa: 1, tema: CASAT, pecas, blocos, luzes: [[0, .9, -10.7]], baus: [], ninhos: [], coletas: [], armadilhas: [], npc: null, grade: g, N, C, semVolta: 1, inicio: [0, 7.6], manq, trof, vasos, dentro: at,
    acoes: [{ t: 'vila', x: 0, z: 10.2, raio: 1.7, texto: 'Sair para a vila', portal: 0x5ad0ff }, { t: 'cama', x: -7.6, z: -9, raio: 2.1, texto: 'Descansar' }, { t: 'cofre', x: -2.7, z: -10.3, raio: 2.2, texto: 'Abrir o meu baú' }, { t: 'pets', x: 3.6, z: 1.6, raio: 2.2, texto: 'Ver os pets' }, ...manq.map(([x, z, r], k) => ({ t: 'manq', k, x: x + Math.sin(r) * 1.2, z: z + Math.cos(r) * 1.2, raio: 1.9, texto: 'Escolher conjunto para expor' }))] }
}
// Provacao: ondas de monstros do tema e o chefe no fim. Quem cai recomeca.
export function mapaProva(z) {
  const c = Math.floor((z - PROVA) / 3), T = TEMAS[TEMA_PROVA[c][(z - PROVA) % 3]], r = rng(z * 77), m = salao(T, 7, 7, r); m.zona = z; m.prova = 1; m.inicio = [m.x0 + 4.6, m.z1 - 3.4]; saida(m)
  const o = (n, el) => [...Array(n)].map((_, k) => ({ tipo: k < el ? T.forte : T.tab[k % T.tab.length], elite: k < el ? 1 : 0 })); m.ondas = [o(7, 0), o(8, 1), o(9, 2), o(10, 3)]; m.chefe = { tipo: T.chefe, escolta: 1 }; m.forte = [0, -2, 1]; return m
}
// Desafio da semana: 5 ondas e o chefe, com a regra da semana
export function mapaDesafio() {
  const D = desafioSemana(), T = TEMAS[D.tema], r = rng(semente('d' + D.s)), m = salao(T, 8, 7, r), g = D.id === 'gigantes'; m.zona = DESAFIO; m.prova = 1; m.desafio = D; m.inicio = [m.x0 + 4.6, m.z1 - 3.4]; saida(m); const tab = T.tab.filter(t => !/^planta/.test(t))
  const o = (n, el) => [...Array(g ? Math.ceil(n / 2) : D.id === 'gemeos' ? Math.ceil(n * .7) : n)].map((_, k) => ({ tipo: k < el ? T.forte : tab[k % tab.length], elite: k < el ? 1 : 0, ...(g ? { gig: 1, vk: 2.1, dk: 1.35 } : {}) })); m.ondas = [o(7, 0), o(8, 1), o(9, 1), o(10, 2), o(11, 3)]; m.chefe = { tipo: T.chefe, escolta: 1, ...(g ? { gig: 1 } : {}) }; m.forte = [0, -2, 1]; return m
}
export const mapaEspecial = (sem, z) => z === DESAFIO ? mapaDesafio() : eProva(z) ? mapaProva(z) : z > TORRE ? mapaTorre(sem, z) : z === CASA ? mapaCasa() : z === SEMANA ? mapaSemana(sem) : mapaFinal()
