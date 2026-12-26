// Regras do jogo: classes, monstros, itens. Mexa aqui para balancear.
export const CLASSES = [
  { nome: 'Guerreiro', icone: 'icone_guerreiro', vida: 120, porNivel: 24, dano: 18, danoNivel: 5, espera: .5, raio: 2.3, alcance: 1.4,
    hab: { nome: 'Giro', espera: 5, raio: 3.8, mult: 1.8 }, anim: 'espada', durAnim: .45 },
  { nome: 'Arqueiro', icone: 'icone_arqueiro', vida: 90, porNivel: 18, dano: 16, danoNivel: 4.6, espera: .55, alcance: 11,
    hab: { nome: 'Chuva de flechas', espera: 6, alcance: 11, mult: 1.3, alvos: 5 }, anim: 'arco', durAnim: .5 },
  { nome: 'Mago', icone: 'icone_mago', vida: 80, porNivel: 16, dano: 17, danoNivel: 5, espera: .85, raio: 2.4, alcance: 9.5,
    hab: { nome: 'Explosão arcana', espera: 7, raio: 4.6, alcance: 9.5, mult: 2.1 }, anim: 'magia', durAnim: .7 },
]
export const MONSTROS = {
  gosma:    { nome: 'Gosma', vida: 34, dano: 7, xp: 12, ouro: [2, 6], vel: 2.7, tam: 1, alcance: 1.35, visao: 10, item: .1 },
  cogumelo: { nome: 'Cogumelo', vida: 58, dano: 11, xp: 20, ouro: [4, 9], vel: 2.2, tam: 1, alcance: 1.4, visao: 9, item: .14 },
  fantasma: { nome: 'Fantasma', vida: 46, dano: 12, xp: 24, ouro: [4, 11], vel: 3.5, tam: 1, alcance: 1.4, visao: 13, item: .14 },
  golem:    { nome: 'Golem', vida: 120, dano: 19, xp: 44, ouro: [9, 18], vel: 1.8, tam: 1.25, alcance: 1.9, visao: 11, item: .24 },
  rei:      { nome: 'Rei Gosma', vida: 520, dano: 26, xp: 240, ouro: [60, 110], vel: 2.3, tam: 2.7, alcance: 3, visao: 15, item: 1, chefe: true },
}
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
}
const SUF = ['do Bosque', 'da Raposa', 'da Aurora', 'do Moinho', 'da Montanha', 'da Lua', 'do Trovão', 'da Vila', 'do Rei Gosma', 'das Ruínas']
let _n = 0
export const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) + (_n++).toString(36)
export function rolarItem(nivel, sorte = 0, classe = null) {
  let r = Math.random() * 100 / (1 + sorte), q = 0
  const ordem = [[3, 2], [2, 11], [1, 38], [0, 101]]
  for (const [i, lim] of ordem) if (r < lim) { q = i; break }
  const tipo = ['arma', 'arma', 'armadura', 'armadura', 'anel'][Math.floor(Math.random() * 5)]
  const t = TIPOS[tipo], c = tipo === 'anel' ? 0 : (classe != null && Math.random() < .6 ? classe : Math.floor(Math.random() * 3))
  const valor = Math.max(1, Math.round((t.base + t.porNivel * nivel) * RARIDADES[q].mult * (.88 + Math.random() * .24)))
  return { id: uid(), tipo, classe: tipo === 'anel' ? -1 : c, q, nivel, valor, nome: t.nome[c] + ' ' + SUF[Math.floor(Math.random() * SUF.length)] }
}
export const precoVenda = i => Math.round((4 + i.nivel * 3) * RARIDADES[i.q].mult ** 1.6)
export const PRECO_POCAO = 25
export const xpPara = n => Math.round(40 + n * 32 + n * n * 3.2)
export const novoHeroi = (nome, genero, classe) => ({ id: uid(), nome, genero, classe, nivel: 1, xp: 0, total: 0, ouro: 20, pocoes: 3, andar: 1, itens: [], equip: {} })
export function atributos(h) {
  const c = CLASSES[h.classe], e = h.equip
  return {
    vida: Math.round(c.vida + c.porNivel * (h.nivel - 1) + (e.anel?.valor || 0)),
    dano: Math.round(c.dano + c.danoNivel * (h.nivel - 1) + (e.arma?.valor || 0)),
    defesa: e.armadura?.valor || 0,
  }
}
export const danoRecebido = (d, def) => Math.max(1, Math.round(d * 30 / (30 + def)))
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
