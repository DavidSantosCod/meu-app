// Regras do jogo: classes, monstros, itens. Mexa aqui para balancear.
export const CLASSES = [
  { nome: 'Guerreiro', icone: 'icone_guerreiro', vida: 120, porNivel: 24, dano: 18, danoNivel: 5, espera: .5, raio: 2.3, alcance: 1.4,
    anim: 'espada', durAnim: .45 },
  { nome: 'Arqueiro', icone: 'icone_arqueiro', vida: 90, porNivel: 18, dano: 16, danoNivel: 4.6, espera: .55, alcance: 11,
    anim: 'arco', durAnim: .5 },
  { nome: 'Mago', icone: 'icone_mago', vida: 80, porNivel: 16, dano: 17, danoNivel: 5, espera: .85, raio: 2.4, alcance: 9.5,
    anim: 'magia', durAnim: .7 },
]
export const MONSTROS = {
  gosma:    { nome: 'Gosma', vida: 34, dano: 7, xp: 12, ouro: [2, 6], vel: 2.7, tam: 1, alcance: 1.35, visao: 10, item: .1 },
  cogumelo: { nome: 'Cogumelo', vida: 58, dano: 11, xp: 20, ouro: [4, 9], vel: 2.2, tam: 1, alcance: 1.4, visao: 9, item: .14 },
  fantasma: { nome: 'Fantasma', vida: 46, dano: 12, xp: 24, ouro: [4, 11], vel: 3.5, tam: 1, alcance: 1.4, visao: 13, item: .14 },
  golem:    { nome: 'Golem', vida: 120, dano: 19, xp: 44, ouro: [9, 18], vel: 1.8, tam: 1.25, alcance: 1.9, visao: 11, item: .24 },
  rei:      { nome: 'Rei Gosma', vida: 1000, dano: 26, xp: 240, ouro: [60, 110], vel: 2.3, tam: 2.7, alcance: 3, visao: 15, item: 1, chefe: true, trofeu: 'coroa', capanga: 'gosma', golpes: ['salto', 'pocas', 'invoca'], corGolpe: '#b45cff', alt: 1.05 },
  matriarca:{ nome: 'Matriarca dos Esporos', vida: 1400, dano: 29, xp: 420, ouro: [90, 160], vel: 2, tam: 2.5, alcance: 2.9, visao: 15, item: 1, chefe: true, trofeu: 'coracao', capanga: 'cogumelo', golpes: ['esporos', 'investida', 'anel', 'invoca'], corGolpe: '#ff5a48', alt: 1.75 },
  colosso:  { nome: 'Colosso de Magma', vida: 2000, dano: 34, xp: 640, ouro: [130, 220], vel: 1.7, tam: 2.2, alcance: 3.1, visao: 15, item: 1, chefe: true, trofeu: 'nucleo', capanga: 'golem', golpes: ['fissuras', 'tremor', 'magma', 'salto'], corGolpe: '#ff8a1f', alt: 2 },
  ceifador: { nome: 'Ceifador Espectral', vida: 1950, dano: 38, xp: 820, ouro: [170, 280], vel: 3.2, tam: 1.9, alcance: 3.2, visao: 17, item: 1, chefe: true, trofeu: 'foice', capanga: 'fantasma', golpes: ['foice', 'sumir', 'estrela', 'orbes', 'invoca'], corGolpe: '#4fe3ff', alt: 2.05 },
}
export const CHEFES = ['rei', 'matriarca', 'colosso', 'ceifador']
export const chefeDo = andar => andar % 3 ? null : CHEFES[(andar / 3 - 1) % CHEFES.length]
// Materiais de craft. O numero e a posicao do icone na folha.
export const MATERIAIS = {
  gosma: { nome: 'Gosma', de: 'gosmas' }, esporo: { nome: 'Esporo', de: 'cogumelos' }, essencia: { nome: 'Essência', de: 'fantasmas' }, runa: { nome: 'Pedra rúnica', de: 'golens' },
  ferro: { nome: 'Ferro', de: 'baús e itens desmontados' }, madeira: { nome: 'Madeira', de: 'baús e itens desmontados' }, couro: { nome: 'Couro', de: 'baús e itens desmontados' },
  cristal: { nome: 'Cristal arcano', de: 'baús dourados e monstros de elite' }, estrela: { nome: 'Pó de estrela', de: 'chefes e itens épicos desmontados' },
  coroa: { nome: 'Coroa quebrada', de: 'Rei Gosma' }, coracao: { nome: 'Coração ancião', de: 'Matriarca dos Esporos' }, nucleo: { nome: 'Núcleo de magma', de: 'Colosso de Magma' }, foice: { nome: 'Foice partida', de: 'Ceifador Espectral' },
}
export const TROFEUS = ['coroa', 'coracao', 'nucleo', 'foice']
export const MAT_DE = { gosma: 'gosma', cogumelo: 'esporo', fantasma: 'essencia', golem: 'runa' }
export const matBase = () => ['ferro', 'madeira', 'couro'][Math.floor(Math.random() * 3)]
export const RARIDADES = [
  { nome: 'Comum', cor: '#8a6a4a', mult: 1, peso: 62 },
  { nome: 'Raro', cor: '#2f7fd6', mult: 1.45, peso: 27 },
  { nome: 'Épico', cor: '#8b45c9', mult: 2, peso: 9 },
  { nome: 'Lendário', cor: '#e08a12', mult: 2.8, peso: 2 },
]
export const TIPOS = {
  arma: { nome: ['Espada', 'Arco', 'Cajado'], attr: 'dano', base: 4, porNivel: 2.1, rotulo: 'dano' },
  armadura: { nome: ['Peitoral', 'Gibão', 'Manto'], attr: 'defesa', base: 2, porNivel: 1.1, rotulo: 'defesa' },
  anel: { nome: ['Anel', 'Anel', 'Anel'], attr: 'vida', base: 12, porNivel: 6, rotulo: 'vida' },
  amuleto: { nome: ['Amuleto', 'Amuleto', 'Amuleto'], attr: 'crit', base: 2, porNivel: .22, rotulo: '% de crítico' },
  botas: { nome: ['Botas', 'Botas', 'Botas'], attr: 'vel', base: 3, porNivel: .2, rotulo: '% de velocidade' },
}
export const ESPACOS = ['arma', 'armadura', 'anel', 'amuleto', 'botas']
const semClasse = t => t !== 'arma' && t !== 'armadura'
// Bonus extras: raro ganha 1, epico 2, lendario 3.
export const EXTRAS = { vida: ['de vida', n => 8 + n * 4], dano: ['de dano', n => 2 + n * .9], defesa: ['de defesa', n => 1 + n * .6], crit: ['% de crítico', () => 3 + Math.random() * 4], recarga: ['% menos recarga', () => 3 + Math.random() * 5], roubo: ['% de roubo de vida', () => 1 + Math.random() * 2], vel: ['% de velocidade', () => 2 + Math.random() * 3] }
const rolarExtras = (q, nivel, tipo) => { const l = Object.keys(EXTRAS).filter(k => k !== TIPOS[tipo].attr), o = []; for (let i = 0; i < q; i++) { const k = l.splice(Math.floor(Math.random() * l.length), 1)[0]; o.push([k, Math.max(1, Math.round(EXTRAS[k][1](nivel) * (.85 + q * .12)))]) } return o }
export const valorItem = i => { const v = i.valor * (1 + (i.mais || 0) * .09); return Math.round(v + (i.mais ? .4 : 0)) }
export const nomeItem = i => i.nome + (i.mais ? ' +' + i.mais : '')
const SUF = ['do Bosque', 'da Raposa', 'da Aurora', 'do Moinho', 'da Montanha', 'da Lua', 'do Trovão', 'da Vila', 'do Rei Gosma', 'das Ruínas']
let _n = 0
export const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) + (_n++).toString(36)
export function rolarItem(nivel, sorte = 0, classe = null) {
  let r = Math.random() * 100 / (1 + sorte), q = 0
  const ordem = [[3, 2], [2, 11], [1, 38], [0, 101]]
  for (const [i, lim] of ordem) if (r < lim) { q = i; break }
  const tipo = ['arma', 'arma', 'arma', 'armadura', 'armadura', 'armadura', 'anel', 'amuleto', 'botas'][Math.floor(Math.random() * 9)]
  return fazerItem(tipo, semClasse(tipo) ? -1 : classe != null && Math.random() < .6 ? classe : Math.floor(Math.random() * 3), q, nivel)
}
export function fazerItem(tipo, c, q, nivel, forjado) {
  const t = TIPOS[tipo], valor = Math.max(1, Math.round((t.base + t.porNivel * nivel) * RARIDADES[q].mult * ((forjado ? .98 : .88) + Math.random() * (forjado ? .17 : .24))))
  return { id: uid(), tipo, classe: semClasse(tipo) ? -1 : c, q, nivel, valor, extra: rolarExtras(q, nivel, tipo), nome: t.nome[Math.max(0, c)] + ' ' + (forjado ? ['', 'da Forja', 'do Mestre Ferreiro', 'da Lenda'][q] : SUF[Math.floor(Math.random() * SUF.length)]) }
}
// ---------------- ferraria
const CUSTO_TIPO = { arma: ['ferro', 'madeira'], armadura: ['couro', 'ferro'], anel: ['ferro', 'essencia'], amuleto: ['couro', 'runa'], botas: ['couro', 'gosma'] }
export function receita(tipo, q, nivel) {
  const [a, b] = CUSTO_TIPO[tipo], c = { [a]: 3 + q * 2, [b]: 2 + q * 2 }
  if (q === 1) c[a === 'couro' ? 'esporo' : 'gosma'] = (c[a === 'couro' ? 'esporo' : 'gosma'] || 0) + 3
  if (q >= 2) { c.cristal = q === 2 ? 2 : 4; c.runa = (c.runa || 0) + 3 }
  if (q === 3) { c.estrela = 2; c.trofeu = 1 }
  return { mat: c, ouro: Math.round([0, 60, 180, 500][q] * (1 + nivel * .12)) }
}
export const custoMais = i => { const n = i.mais || 0, m = { ferro: 1 + Math.ceil(n * .8) }; if (n > 2) m.runa = n - 1; if (n > 5) m.cristal = n - 4; if (n > 8) m.estrela = 1; return { mat: m, ouro: Math.round((20 + i.nivel * 5) * (1 + n * .6) * (1 + i.q * .4)) } }
export const MAX_MAIS = 10
export const qtdTrofeu = h => TROFEUS.reduce((s, t) => s + (h.mat?.[t] || 0), 0)
export const temMat = (h, c) => h.ouro >= c.ouro && Object.entries(c.mat).every(([k, n]) => (k === 'trofeu' ? qtdTrofeu(h) : h.mat?.[k] || 0) >= n)
export function gastar(h, c) { h.ouro -= c.ouro; for (let [k, n] of Object.entries(c.mat)) { if (k === 'trofeu') k = TROFEUS.reduce((a, b) => (h.mat[b] || 0) > (h.mat[a] || 0) ? b : a); h.mat[k] -= n } }
export function desmontar(i) { const m = {}, [a, b] = CUSTO_TIPO[i.tipo]; m[a] = 1 + (i.q > 0 ? 1 : 0); if (i.q > 0 || Math.random() < .5) m[b] = (m[b] || 0) + 1; if (i.q > 1) { m.cristal = i.q - 1; m.estrela = i.q - 1 } if (i.mais) m.ferro = (m.ferro || 0) + i.mais; return m }
export const somaMat = (h, m) => { h.mat ||= {}; for (const k in m) h.mat[k] = (h.mat[k] || 0) + m[k] }
export const precoVenda = i => Math.round((4 + i.nivel * 3 + (i.mais || 0) * 6) * RARIDADES[i.q].mult ** 1.6)
export const PRECO_POCAO = 25
export const xpPara = n => Math.round(40 + n * 32 + n * n * 3.2)
export const novoHeroi = (nome, genero, classe) => ({ id: uid(), nome, genero, classe, nivel: 1, xp: 0, total: 0, ouro: 20, pocoes: 3, andar: 1, itens: [], equip: {}, mat: {}, hab: { 0: 1 }, atalhos: [0, null, null] })
// Herois antigos ganham os campos novos sem perder nada.
export function atualizar(h) { h.mat ||= {}; h.hab ||= { 0: 1 }; if (!h.hab[0]) h.hab[0] = 1; h.atalhos = [0, 1, 2].map(k => { const i = h.atalhos ? h.atalhos[k] : k ? null : 0; return HAB[h.classe]?.[i]?.a && h.hab[i] ? i : null }); return h }
export const rank = (h, i) => h.hab?.[i] || 0
export const pontos = h => h.nivel - Object.values(h.hab || { 0: 1 }).reduce((a, b) => a + b, 0)
export function atributos(h, b = {}) {
  const c = CLASSES[h.classe], s = { vida: c.vida + c.porNivel * (h.nivel - 1), dano: c.dano + c.danoNivel * (h.nivel - 1), defesa: 0, crit: 8, vel: 0, recarga: 0, roubo: 0 }, k = h.classe
  for (const i of Object.values(h.equip)) if (i) { s[TIPOS[i.tipo].attr] += valorItem(i); for (const [e, v] of i.extra || []) s[e] += v }
  const p = i => rank(h, i); s.esquiva = 1.1; s.evasao = 0; s.queima = 0; s.perfura = 0; s.dureza = 0
  if (k === 0) { s.dureza = p(3) * .05; s.vida *= 1 + p(5) * .07; s.dano *= 1 + p(6) * .06; s.crit += p(8) * 4 }
  if (k === 1) { s.vel += p(3) * 4; s.evasao = p(5) * .05; s.esquiva -= p(5) * .1; s.crit += p(6) * 5; s.perfura = p(8) }
  if (k === 2) { s.queima = p(2); s.dano *= 1 + p(6) * .07; s.recarga += p(8) * 5 }
  if (b.furia) s.dano *= 1.25 + b.furia * .07
  if (b.grito) { s.dano *= 1.1 + b.grito * .03; s.dureza += .1 }
  if (b.elixir) s.dano *= 1.25
  s.recarga = Math.min(50, s.recarga); s.vel = Math.min(45, s.vel); s.crit = Math.min(70, s.crit); s.roubo = Math.min(12, s.roubo); s.vida = Math.round(s.vida); s.dano = Math.round(s.dano); s.defesa = Math.round(s.defesa); return s
}
// ---------------- arvore de habilidades. Indice = posicao do icone na folha (linha da classe).
// a: ativa (vai para um atalho). col/lin: lugar na arvore. req: habilidade anterior.
const A = (nome, col, lin, req, espera, d) => ({ nome, col, lin, req, espera, a: true, d }), P = (nome, col, lin, req, d) => ({ nome, col, lin, req, d }), pc = v => Math.round(v * 100) + '%'
export const NIVEL_LINHA = [1, 4, 8], MAX_RANK = 5
export const HAB = [[
  A('Giro', 0, 0, null, 5, n => `Gira a espada e causa ${pc(1.8 + n * .2)} do dano em volta.`),
  A('Golpe sísmico', 0, 1, 0, 8, n => `Racha o chão à frente: ${pc(2 + n * .35)} do dano e atordoa por ${(1.2 + n * .2).toFixed(1)} s.`),
  A('Fúria', 1, 1, 6, 18, n => `Por 8 s você causa mais ${pc(.25 + n * .07)} de dano.`),
  P('Pele de ferro', 2, 0, null, n => `Recebe ${pc(n * .05)} menos dano.`),
  A('Grito de guerra', 2, 2, 5, 22, n => `Você e quem estiver perto causam mais ${pc(.1 + n * .03)} de dano por 10 s e recebem 10% menos.`),
  P('Vitalidade', 2, 1, 3, n => `Mais ${pc(n * .07)} de vida.`),
  P('Força', 1, 0, null, n => `Mais ${pc(n * .06)} de dano.`),
  A('Lâmina de vento', 0, 2, 1, 7, n => `Lança um corte que atravessa tudo: ${pc(1.7 + n * .3)} do dano.`),
  P('Olho crítico', 1, 2, 2, n => `Mais ${n * 4}% de chance de crítico.`),
], [
  A('Chuva de flechas', 0, 0, null, 6, n => `Acerta até ${4 + n} monstros com ${pc(1.3 + n * .15)} do dano.`),
  A('Flecha explosiva', 0, 1, 0, 8, n => `Explode onde acerta: ${pc(1.9 + n * .35)} do dano em área.`),
  A('Tempestade', 0, 2, 1, 16, n => `Flechas caem numa área por 4 s, com ${pc(.5 + n * .1)} do dano a cada golpe.`),
  P('Pés ligeiros', 2, 0, null, n => `Mais ${n * 4}% de velocidade.`),
  A('Salto e tiro', 2, 1, 3, 7, n => `Salta para trás e dispara 3 flechas com ${pc(1.1 + n * .2)} do dano.`),
  P('Manto sombrio', 2, 2, 4, n => `${pc(n * .05)} de chance de escapar de um golpe e esquiva mais rápida.`),
  P('Mira certeira', 1, 0, null, n => `Mais ${n * 5}% de chance de crítico.`),
  A('Flecha de gelo', 1, 1, 6, 8, n => `Atravessa e congela por ${(1.5 + n * .3).toFixed(1)} s: ${pc(1.5 + n * .25)} do dano.`),
  P('Perfuração', 1, 2, 7, n => `A flecha comum atravessa e causa ${pc(.4 + n * .1)} do dano em quem está atrás.`),
], [
  A('Explosão arcana', 0, 0, null, 7, n => `Explode em área grande: ${pc(2.1 + n * .25)} do dano.`),
  A('Meteoro', 1, 1, 2, 13, n => `Um meteoro cai no alvo: ${pc(3 + n * .5)} do dano e deixa queimando.`),
  P('Chama viva', 1, 0, null, n => `Suas magias queimam por 3 s, somando ${pc(n * .12)} do dano.`),
  A('Nova de gelo', 1, 2, 1, 12, n => `Congela tudo em volta por ${(2 + n * .3).toFixed(1)} s: ${pc(1.2 + n * .2)} do dano.`),
  A('Barreira', 2, 1, 5, 18, n => `Escudo que absorve ${pc(.2 + n * .06)} da vida, em você e em quem estiver perto.`),
  A('Cura', 2, 0, null, 14, n => `Cura ${pc(.2 + n * .06)} da vida, sua e de quem estiver perto.`),
  P('Mente arcana', 0, 2, 7, n => `Mais ${pc(n * .07)} de dano.`),
  A('Raio em cadeia', 0, 1, 0, 7, n => `O raio salta entre ${3 + n} monstros: ${pc(1.6 + n * .25)} do dano.`),
  P('Tempo acelerado', 2, 2, 4, n => `Habilidades recarregam ${n * 5}% mais rápido.`),
]]
export const podeSubir = (h, i) => { const s = HAB[h.classe][i]; return pontos(h) > 0 && rank(h, i) < MAX_RANK && h.nivel >= NIVEL_LINHA[s.lin] && (s.req == null || rank(h, s.req) > 0) }
export function subirHab(h, i) { if (!podeSubir(h, i)) return false; h.hab[i] = rank(h, i) + 1; if (HAB[h.classe][i].a && h.hab[i] === 1) { const v = h.atalhos.indexOf(null); if (v >= 0) h.atalhos[v] = i } return true }
export const PRECO_REFAZER = h => 30 + h.nivel * 20
export const refazer = h => { h.hab = { 0: 1 }; h.atalhos = [0, null, null] }
export const danoRecebido = (d, def) => Math.max(1, Math.round(d * 30 / (30 + def)))
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
