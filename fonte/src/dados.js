// Regras do jogo: classes, habilidades, monstros, itens, sets, encantamento, moradores e missoes. Mexa aqui para balancear.
import { PASSOS, PETS, semente as _sem, diaDe } from './aventura.js'
export const CLASSES = [
  { nome: 'Guerreiro', icone: 'icone_guerreiro', vida: 120, porNivel: 24, dano: 18, danoNivel: 5, espera: .5, raio: 2.3, alcance: 1.4 },
  { nome: 'Arqueiro', icone: 'icone_arqueiro', vida: 90, porNivel: 18, dano: 16, danoNivel: 4.6, espera: .55, alcance: 11, crit: 12, critD: .3 },
  { nome: 'Mago', icone: 'icone_mago', vida: 80, porNivel: 16, dano: 21, danoNivel: 6.2, espera: .7, raio: 2.4, alcance: 9.5 },
  { nome: 'Evocador', icone: 'icone_evocador', vida: 88, porNivel: 17.5, dano: 18, danoNivel: 5.4, espera: .7, raio: 2.4, alcance: 9.5 },
]
// o evocador e um mago de apoio: usa as mesmas armas, pecas e conjuntos do mago
export const veste = c => c === 3 ? 2 : c
// Formas de arma: cada uma muda ritmo, alcance e area do ataque.
export const FORMAS = {
  espada: { c: 0, nome: 'Espada', dano: 1, vel: 1, raio: 1, alc: 1, d: 'Equilibrada, com escudo' }, machado: { c: 0, nome: 'Machado', dano: 1.3, vel: .8, raio: 1.1, alc: 1.1, d: 'Forte e mais lento' }, martelo: { c: 0, nome: 'Martelo', dano: 1.5, vel: .66, raio: 1.4, alc: 1.1, d: 'Lento, com área grande' }, espadao: { c: 0, nome: 'Espadão', dano: 1.36, vel: .76, raio: 1.3, alc: 1.32, d: 'Duas mãos, golpe largo e longo' },
  arco: { c: 1, nome: 'Arco', dano: 1, vel: 1, raio: 1, alc: 1, d: 'Equilibrado' }, arcolongo: { c: 1, nome: 'Arco longo', dano: 1.42, vel: .7, raio: 1, alc: 1.3, d: 'Longe e forte' }, besta: { c: 1, nome: 'Besta', dano: .72, vel: 1.5, raio: 1, alc: .8, d: 'Rápida e curta' },
  cajado: { c: 2, nome: 'Cajado', dano: 1, vel: 1, raio: 1, alc: 1, d: 'Equilibrado' }, varinha: { c: 2, nome: 'Varinha', dano: .7, vel: 1.55, raio: .8, alc: 1, d: 'Muito rápida' }, orbe: { c: 2, nome: 'Orbe', dano: 1.25, vel: .8, raio: 1.4, alc: .95, d: 'Explosões maiores' },
}
const FC = [['espada', 'machado', 'martelo', 'espadao'], ['arco', 'arcolongo', 'besta'], ['cajado', 'varinha', 'orbe'], ['cajado', 'varinha', 'orbe']]
export const formaDe = i => i?.forma || FC[Math.max(0, i?.classe ?? 0)][0]
export const ELEM = {
  fogo: { nome: 'Fogo', cor: '#ff7a1f', cs: ['#ffd24a', '#ff8a1f', '#ff4a12'], d: 'queima por 3 s' }, gelo: { nome: 'Gelo', cor: '#8fe0ff', cs: ['#e6fbff', '#8fe0ff', '#4fb4ff'], d: 'deixa lento' }, raio: { nome: 'Raio', cor: '#ffe54a', cs: ['#ffffff', '#ffe54a', '#8fb8ff'], d: 'salta para outro monstro' },
  agua: { nome: 'Água', cor: '#3f8ff0', cs: ['#d6f0ff', '#5fb4ff', '#2f6fe0'], d: 'empurra e enfraquece o golpe' }, luz: { nome: 'Luz', cor: '#fff0a0', cs: ['#ffffff', '#fff0a0', '#ffd24a'], d: 'cura você um pouco' },
  arcano: { nome: 'Arcano', cor: '#9a7bff', cs: ['#cfe4ff', '#6fa8ff', '#9a6bff'] }, natureza: { nome: 'Natureza', cor: '#8fe05a', cs: ['#e6ffb0', '#9dff5a', '#4fb42a'] }, sombra: { nome: 'Sombra', cor: '#a45cff', cs: ['#e0c8ff', '#a45cff', '#5a2ab0'] }, fisico: { nome: 'Físico', cor: '#ffd89a', cs: ['#fff4cf', '#ffd08a', '#ff9a3a'] }, vento: { nome: 'Vento', cor: '#9ff0e6', cs: ['#ffffff', '#9ff0e6', '#4fc8c0'] },
}
export const ELEMS = ['fogo', 'gelo', 'raio', 'agua', 'luz']
// ---------------- lugares. A cada 3 andares muda o tema; o terceiro tem o chefe.
export const TEMAS = [
  { id: 'masmorra', nome: 'Masmorra Real', est: 'gosma', el: 'agua', fraco: 'raio', chefe: 'rei', tab: ['gosma', 'fantasma', 'gosma', 'morcego'], forte: 'golem', arm: 'espinhos', coleta: ['ferro', 'erva'], ceu: '#17131f', hemi: ['#c9b6ff', '#5a4050', .95], sol: ['#ffd9b0', .8] },
  { id: 'bosque', nome: 'Bosque dos Esporos', est: 'bosque', el: 'raio', fraco: 'fogo', chefe: 'matriarca', tab: ['cogumelo', 'planta', 'gosmaverde', 'cogumeloraio'], forte: 'golem', arm: 'esporo', coleta: ['erva', 'erva', 'ferro'], ceu: '#12261c', hemi: ['#c8ffc4', '#3a6a3a', 1.15], sol: ['#fff0b8', 1.25] },
  { id: 'vulcao', nome: 'Forja Vulcânica', est: 'magma', el: 'fogo', fraco: 'agua', chefe: 'colosso', tab: ['gosmalava', 'morcegofogo', 'plantafogo', 'gosmalava'], forte: 'golemlava', arm: 'geiser', coleta: ['ouro', 'ferro', 'cristal'], ceu: '#1c0d0c', hemi: ['#ffc0a0', '#7a2a14', .95], sol: ['#ffb080', .8] },
  { id: 'gelo', nome: 'Cripta Gelada', est: 'espectro', el: 'gelo', fraco: 'fogo', chefe: 'ceifador', tab: ['gosmagelo', 'fantasmagelo', 'morcego', 'fantasmagelo'], forte: 'golemgelo', arm: 'gelo', coleta: ['erva_fria', 'cristal', 'ferro'], ceu: '#0e1a2c', hemi: ['#d0ecff', '#4a6a9a', 1.05], sol: ['#cfe4ff', .95] },
  { id: 'templo', nome: 'Templo do Sol', est: 'solar', el: 'luz', fraco: 'gelo', chefe: 'guardiao', tab: ['escaravelho', 'fantasmasol', 'escaravelho', 'morcegofogo'], forte: 'golemsol', arm: 'luz', coleta: ['erva_sol', 'ouro', 'cristal'], ceu: '#2a1c10', hemi: ['#fff0c8', '#8a6a3a', 1.15], sol: ['#ffe2a0', 1.2] },
]
export const temaDe = andar => TEMAS[Math.floor((Math.max(1, andar) - 1) / 3) % TEMAS.length]
export const chefeDo = andar => andar % 3 ? null : temaDe(andar).chefe
// ---------------- monstros. mod: modelo; mat: material que larga; tiro: ataca de longe; fixo: nao anda.
const m0 = (nome, vida, dano, xp, ouro, vel, tam, alcance, visao, mat, o) => ({ nome, vida, dano, xp, ouro, vel, tam, alcance, visao, mat, item: .13, ...o })
export const MONSTROS = {
  gosma: m0('Gosma', 34, 7, 12, [2, 6], 2.7, 1, 1.35, 10, 'gosma', { alt: 1.1, jeito: 'pula' }), gosmaverde: m0('Gosma Tóxica', 40, 8, 14, [2, 7], 2.8, 1, 1.35, 10, 'gosma', { alt: 1.1, jeito: 'pula' }), gosmalava: m0('Gosma de Lava', 48, 10, 18, [3, 8], 2.9, 1.05, 1.4, 11, 'gosma', { alt: 1.1, jeito: 'pula', luz: '#ff7a20' }), gosmagelo: m0('Gosma Gelada', 50, 9, 18, [3, 8], 2.4, 1.05, 1.4, 11, 'gosma', { alt: 1.1, jeito: 'pula', luz: '#8fe0ff' }),
  cogumelo: m0('Cogumelo', 58, 11, 20, [4, 9], 2.2, 1, 1.4, 9, 'esporo', { alt: 1.35 }), cogumeloraio: m0('Cogumelo Elétrico', 52, 13, 24, [4, 10], 2.6, 1, 1.4, 11, 'esporo', { alt: 1.35, luz: '#ffe54a', tiro: 7 }),
  fantasma: m0('Fantasma', 46, 12, 24, [4, 11], 3.5, 1, 1.4, 13, 'essencia', { alt: 1.8, jeito: 'flutua', luz: '#6fd8ff' }), fantasmagelo: m0('Alma Gelada', 54, 13, 28, [5, 12], 3.3, 1, 1.4, 13, 'essencia', { alt: 1.8, jeito: 'flutua', luz: '#8fe8ff', tiro: 8 }), fantasmasol: m0('Sentinela', 60, 14, 32, [6, 13], 3.4, 1, 1.4, 13, 'essencia', { alt: 1.8, jeito: 'flutua', luz: '#ffe28a', tiro: 8 }),
  golem: m0('Golem', 120, 19, 44, [9, 18], 1.8, 1.25, 1.9, 11, 'runa', { alt: 1.95, peso: 1, luz: '#ffb01f', item: .24 }), golemlava: m0('Golem de Lava', 135, 21, 50, [10, 20], 1.8, 1.25, 1.9, 11, 'runa', { alt: 1.95, peso: 1, luz: '#ff7a10', item: .24 }), golemgelo: m0('Golem de Gelo', 140, 20, 52, [10, 20], 1.7, 1.25, 1.9, 11, 'runa', { alt: 1.95, peso: 1, luz: '#6fe0ff', item: .24 }), golemsol: m0('Golem Dourado', 150, 22, 58, [14, 26], 1.8, 1.25, 1.9, 11, 'runa', { alt: 1.95, peso: 1, luz: '#ffcf4a', item: .26 }),
  morcego: m0('Morcego', 26, 8, 14, [2, 6], 4.6, .85, 1.2, 13, 'couro', { alt: 1.8, jeito: 'voa' }), morcegofogo: m0('Morcego de Fogo', 34, 11, 20, [3, 8], 4.7, .9, 1.2, 13, 'couro', { alt: 1.8, jeito: 'voa', luz: '#ff7a2a' }),
  planta: m0('Planta Carnívora', 66, 12, 24, [4, 10], 0, 1.05, 1.9, 11, 'esporo', { alt: 1.5, jeito: 'planta', tiro: 10, fixo: 1 }), plantafogo: m0('Planta de Brasa', 74, 14, 28, [5, 12], 0, 1.05, 1.9, 11, 'esporo', { alt: 1.5, jeito: 'planta', tiro: 10, fixo: 1, luz: '#ff7a1f' }),
  escaravelho: m0('Escaravelho', 78, 15, 32, [6, 14], 2.6, 1.05, 1.6, 12, 'runa', { alt: .95, jeito: 'rasteja', carga: 1 }),
  // regioes de fora: mod = modelo aproveitado, tinta = cor por cima
  gosmabrejo: m0('Gosma do Brejo', 56, 11, 24, [4, 9], 2.7, 1.1, 1.45, 11, 'gosma', { mod: 'gosmaverde', tinta: '#8fb08a', alt: 1.1, jeito: 'pula' }), plantabrejo: m0('Dentada do Brejo', 82, 14, 32, [5, 12], 0, 1.15, 1.9, 12, 'esporo', { mod: 'planta', tinta: '#b9a0ff', alt: 1.6, jeito: 'planta', tiro: 11, fixo: 1, luz: '#b98aff' }), fatuo: m0('Fogo-fátuo', 50, 13, 30, [5, 12], 3.7, .95, 1.4, 13, 'essencia', { mod: 'fantasmagelo', tinta: '#90ff90', alt: 1.8, jeito: 'flutua', luz: '#7dffa0', tiro: 7 }), golembrejo: m0('Golem Musgoso', 150, 21, 56, [10, 20], 1.8, 1.3, 1.9, 12, 'runa', { mod: 'golem', tinta: '#8fd07a', alt: 1.95, peso: 1, luz: '#9aff5a', item: .24 }),
  caranguejo: m0('Caranguejo', 88, 15, 34, [6, 14], 2.8, 1.05, 1.6, 12, 'runa', { mod: 'escaravelho', tf: [25, .7, .4], alt: .95, jeito: 'rasteja', carga: 1 }), gosmamar: m0('Água-viva', 58, 12, 28, [5, 11], 2.9, 1, 1.4, 11, 'gosma', { mod: 'gosmagelo', tinta: '#ff9ad8', alt: 1.1, jeito: 'pula', luz: '#ff9ad8' }), marujo: m0('Marujo Afogado', 66, 15, 36, [7, 15], 3.2, 1.05, 1.4, 13, 'essencia', { mod: 'fantasmagelo', tinta: '#8ab8e0', alt: 1.8, jeito: 'flutua', luz: '#6fb0ff', tiro: 8 }), golemcoral: m0('Golem de Coral', 160, 23, 62, [12, 24], 1.8, 1.3, 1.9, 12, 'runa', { mod: 'golemsol', tinta: '#ff9a8a', alt: 1.95, peso: 1, luz: '#ff8a7a', item: .24 }),
  gosmacristal: m0('Gosma de Cristal', 66, 13, 32, [6, 13], 2.7, 1.1, 1.45, 11, 'gosma', { mod: 'gosmagelo', tinta: '#d0a0ff', alt: 1.1, jeito: 'pula', luz: '#c06bff' }), prisma: m0('Prisma Vivo', 62, 16, 38, [7, 15], 3.4, 1, 1.4, 14, 'essencia', { mod: 'fantasmasol', tinta: '#e0a8ff', alt: 1.8, jeito: 'flutua', luz: '#e08aff', tiro: 9 }), morcegocristal: m0('Morcego Estelar', 50, 14, 30, [5, 12], 4.7, .95, 1.2, 14, 'couro', { mod: 'morcego', tinta: '#a8b8ff', alt: 1.8, jeito: 'voa', luz: '#8aa0ff' }), golemcristal: m0('Golem de Cristal', 170, 24, 68, [13, 26], 1.8, 1.3, 1.9, 12, 'runa', { mod: 'golemgelo', tinta: '#d8a0ff', alt: 1.95, peso: 1, luz: '#c06bff', item: .24 }),
  escorpiao: m0('Escorpião', 98, 17, 42, [8, 17], 3, 1.1, 1.6, 13, 'runa', { mod: 'escaravelho', tf: [12, 1.2, .5], alt: .95, jeito: 'rasteja', carga: 1 }), gosmaareia: m0('Gosma de Areia', 74, 15, 36, [7, 15], 2.8, 1.1, 1.45, 11, 'gosma', { mod: 'gosmaverde', tf: [3.4, .85, 4], alt: 1.1, jeito: 'pula' }), mumia: m0('Espírito Seco', 72, 18, 44, [8, 18], 3.5, 1.05, 1.4, 14, 'essencia', { mod: 'fantasmasol', tinta: '#e8c08a', alt: 1.8, jeito: 'flutua', luz: '#ffb85a', tiro: 9 }), golemosso: m0('Golem de Osso', 185, 26, 78, [15, 30], 1.9, 1.35, 1.9, 13, 'runa', { mod: 'golem', tinta: '#fff0d0', alt: 1.95, peso: 1, luz: '#ff9a3a', item: .24 }),
  rei: { nome: 'Rei Gosma', vida: 2300, dano: 26, xp: 240, ouro: [60, 110], vel: 2.3, tam: 2.7, alcance: 3, visao: 15, item: 1, chefe: true, trofeu: 'coroa', capanga: 'gosma', golpes: ['salto', 'pocas', 'salto', 'ondas'], corGolpe: '#b45cff', alt: 1.05, jeito: 'pula', luz: '#a85cff', dica: 'Ele se escondeu na gosma! Derrote as gosmas da guarda.' },
  matriarca: { nome: 'Matriarca dos Esporos', vida: 3300, dano: 29, xp: 420, ouro: [90, 160], vel: 2, tam: 2.5, alcance: 2.9, visao: 15, item: 1, chefe: true, trofeu: 'coracao', capanga: 'cogumelo', golpes: ['esporos', 'investida', 'anel'], corGolpe: '#ff5a48', alt: 1.75, peso: 1, luz: '#ff6a50', dica: 'Os cogumelos roxos protegem a Matriarca. Destrua os três!' },
  colosso: { nome: 'Colosso de Magma', vida: 5200, dano: 34, xp: 640, ouro: [130, 220], vel: 1.7, tam: 2.2, alcance: 3.1, visao: 17, item: 1, chefe: true, trofeu: 'nucleo', capanga: 'golemlava', golpes: ['fissuras', 'investida', 'magma', 'investida', 'tremor'], corGolpe: '#ff8a1f', alt: 2, peso: 1, luz: '#ff7a20', dica: 'A rocha segura os golpes. Faça ele investir contra um pilar!' },
  ceifador: { nome: 'Ceifador Espectral', vida: 5200, dano: 38, xp: 820, ouro: [170, 280], vel: 3, tam: 1.9, alcance: 3.2, visao: 17, item: 1, chefe: true, trofeu: 'foice', capanga: 'fantasmagelo', golpes: ['foice', 'sumir', 'estrela', 'orbes'], corGolpe: '#4fe3ff', alt: 2.05, jeito: 'flutua', luz: '#3fd8ff', dica: 'Ele só vira carne na luz. Acenda os 4 braseiros!' },
  guardiao: { nome: 'Guardião Solar', vida: 5600, dano: 42, xp: 1100, ouro: [220, 360], vel: 2.2, tam: 2.1, alcance: 3.2, visao: 18, item: 1, chefe: true, trofeu: 'mascara', capanga: 'escaravelho', golpes: ['orbe', 'raios', 'orbe', 'sois', 'orbe', 'estrela'], corGolpe: '#ffd24a', alt: 2.2, jeito: 'flutua', luz: '#ffd24a', dica: 'O halo protege tudo. Bata no orbe de luz e devolva para ele!' },
  // sombras das lanternas da aurora e a rainha
  sombra: m0('Sombra', 54, 13, 30, [4, 9], 3.6, 1, 1.4, 30, 'essencia', { mod: 'fantasma', tf: [.42, .3, .62], alt: 1.8, jeito: 'flutua', luz: '#a45cff', tiro: 7 }), sombrona: m0('Sombra Antiga', 170, 21, 64, [10, 20], 2.4, 1.5, 2, 30, 'runa', { mod: 'golem', tf: [.4, .3, .7], alt: 1.95, peso: 1, luz: '#a45cff' }),
  vesper: { nome: 'Vésper, a Rainha sem Aurora', vida: 7400, dano: 42, xp: 2600, ouro: [600, 900], vel: 2.8, tam: 1.9, alcance: 3.2, visao: 22, item: 1, chefe: true, trofeu: 'coroa_v', capanga: 'sombra', golpes: ['estrela', 'sumir', 'sois', 'foice', 'raios', 'invoca', 'orbes'], corGolpe: '#b07aff', alt: 2.2, jeito: 'flutua', luz: '#a97aff', dica: 'A noite dela engole os golpes. Acenda as 4 lanternas!' },
  // objetos das lutas de chefe
  broto: { nome: 'Cogumelo-guarda', vida: 90, dano: 0, xp: 5, ouro: [1, 2], vel: 0, tam: 1.1, alcance: 0, visao: 0, item: 0, fixo: 1, obj: 1, alt: 1.2 }, pilar: { nome: 'Pilar', vida: 1e9, dano: 0, xp: 0, ouro: [0, 0], vel: 0, tam: 1.2, alcance: 0, visao: 0, item: 0, fixo: 1, obj: 1, imune: 1, alt: 2.9 }, braseiro: { nome: 'Braseiro', vida: 1e9, dano: 0, xp: 0, ouro: [0, 0], vel: 0, tam: 1.1, alcance: 0, visao: 0, item: 0, fixo: 1, obj: 1, alt: 1.6 }, orbe: { nome: 'Orbe de Luz', vida: 1e9, dano: 0, xp: 0, ouro: [0, 0], vel: 6, tam: 1.2, alcance: 0, visao: 0, item: 0, obj: 1, alt: 1.6, luz: '#ffe28a' },
}
// ---------------- materiais e consumiveis. f/i: folha e posicao do icone
export const MATERIAIS = {
  gosma: { nome: 'Gosma', f: 'itens', i: 0, de: 'gosmas' }, esporo: { nome: 'Esporo', f: 'itens', i: 1, de: 'cogumelos e plantas' }, essencia: { nome: 'Essência', f: 'itens', i: 2, de: 'fantasmas' }, runa: { nome: 'Pedra rúnica', f: 'itens', i: 3, de: 'golens e escaravelhos' },
  ferro: { nome: 'Ferro', f: 'itens', i: 4, de: 'veios de minério' }, ouro_b: { nome: 'Ouro bruto', f: 'itens2', i: 13, de: 'veios dourados' }, madeira: { nome: 'Madeira', f: 'itens', i: 5, de: 'baús' }, couro: { nome: 'Couro', f: 'itens', i: 6, de: 'morcegos e baús' }, cristal: { nome: 'Cristal arcano', f: 'itens', i: 7, de: 'veios de cristal e elites' }, estrela: { nome: 'Pó de estrela', f: 'itens', i: 8, de: 'chefes' },
  erva: { nome: 'Erva rosa', f: 'itens2', i: 10, de: 'plantas do caminho' }, erva_fria: { nome: 'Erva fria', f: 'itens2', i: 11, de: 'Cripta Gelada' }, erva_sol: { nome: 'Erva do sol', f: 'itens2', i: 12, de: 'Templo do Sol' },
  p_fogo: { nome: 'Pedra de fogo', f: 'itens2', i: 5, de: 'Forja Vulcânica' }, p_gelo: { nome: 'Pedra de gelo', f: 'itens2', i: 6, de: 'Cripta Gelada' }, p_raio: { nome: 'Pedra de raio', f: 'itens2', i: 7, de: 'Bosque dos Esporos' }, p_agua: { nome: 'Pedra de água', f: 'itens2', i: 8, de: 'Masmorra Real' }, p_luz: { nome: 'Pedra de luz', f: 'itens2', i: 9, de: 'Templo do Sol' },
  e_arma: { nome: 'Encantar arma', f: 'itens2', i: 0, de: 'escriba e monstros' }, b_arma: { nome: 'Bênção de arma', f: 'itens2', i: 1, de: 'chefes' }, e_armadura: { nome: 'Encantar armadura', f: 'itens2', i: 2, de: 'escriba e monstros' }, b_armadura: { nome: 'Bênção de armadura', f: 'itens2', i: 3, de: 'chefes' },
  d_arma: { nome: 'Encanto divino de arma', f: 'itens2', i: 1, de: 'chefes, elites e baús dourados' }, d_armadura: { nome: 'Encanto divino de armadura', f: 'itens2', i: 3, de: 'chefes, elites e baús dourados' },
  e_ceu: { nome: 'Encanto celestial', f: 'itens4', i: 0, de: 'raríssimo: chefes fortes, titãs, Vésper e prêmios da semana' },
  x_veloz: { nome: 'Poção de velocidade', f: 'itens2', i: 14, de: 'Doutor Ático' }, x_pedra: { nome: 'Poção de defesa', f: 'itens2', i: 15, de: 'Doutor Ático' }, x_elixir: { nome: 'Elixir de força', f: 'itens2', i: 17, de: 'Doutor Ático' }, x_solar: { nome: 'Elixir do sol', f: 'itens2', i: 25, de: 'Doutor Ático' },
  mapa: { nome: 'Mapa da dungeon', f: 'itens2', i: 4, de: 'Seu Bento, baús e segredos' },
  coroa: { nome: 'Coroa quebrada', f: 'itens', i: 9, de: 'Rei Gosma' }, coracao: { nome: 'Coração ancião', f: 'itens', i: 10, de: 'Matriarca' }, nucleo: { nome: 'Núcleo de magma', f: 'itens', i: 11, de: 'Colosso' }, foice: { nome: 'Foice partida', f: 'itens', i: 12, de: 'Ceifador' }, mascara: { nome: 'Máscara solar', f: 'itens2', i: 24, de: 'Guardião Solar' },
  coroa_v: { nome: 'Coroa de Vésper', f: 'itens3', i: 3, de: 'Vésper' }, carga: { nome: 'Carga de alma', f: 'itens3', i: 0, de: 'Seu Bento, torre e monstros' }, carga_b: { nome: 'Carga abençoada', f: 'itens3', i: 1, de: 'Doutor Ático, torre e missões do dia' },
}
// pocoes de efeito: ficam guardadas e sao bebidas pelo botao proprio (auto.js). s = o que mudam, t = segundos
export const ELIXIRES = { x_veloz: { s: { vel: 25, velAtq: 10 }, t: 300, d: '+25% de velocidade' }, x_pedra: { s: { dureza: .2 }, t: 300, d: '20% menos dano recebido' }, x_elixir: { s: { danoP: .25 }, t: 300, d: '+25% de dano' }, x_solar: { s: { danoP: .2, recarga: 20 }, t: 480, d: '+20% de dano e recarga' } }
export const TROFEUS = ['coroa', 'coracao', 'nucleo', 'foice', 'mascara']
export const matBase = () => ['ferro', 'madeira', 'couro'][Math.floor(Math.random() * 3)]
// ---------------- itens
export const RARIDADES = [
  { nome: 'Comum', cor: '#8a6a4a', mult: 1 }, { nome: 'Raro', cor: '#2f7fd6', mult: 1.45 }, { nome: 'Épico', cor: '#8b45c9', mult: 2 }, { nome: 'Lendário', cor: '#e08a12', mult: 2.8 }, { nome: 'De conjunto', cor: '#2fa85a', mult: 3.2 }, { nome: 'Mítico', cor: '#e0357a', mult: 3.9 },
]
export const TIPOS = {
  arma: { nome: 'Arma', attr: 'dano', base: 4, porNivel: 2.1, rotulo: 'dano' }, elmo: { nome: 'Elmo', n: ['Elmo', 'Capuz', 'Chapéu'], attr: 'defesa', base: 1.2, porNivel: .6, rotulo: 'defesa' }, armadura: { nome: 'Peito', n: ['Peitoral', 'Gibão', 'Manto'], attr: 'defesa', base: 2, porNivel: 1.1, rotulo: 'defesa' }, luvas: { nome: 'Luvas', n: ['Manoplas', 'Luvas', 'Punhos'], attr: 'crit', base: 1.4, porNivel: .12, rotulo: '% de crítico' }, botas: { nome: 'Botas', attr: 'vel', base: 3, porNivel: .2, rotulo: '% de velocidade' }, capa: { nome: 'Capa', attr: 'vida', base: 9, porNivel: 4, rotulo: 'vida' }, anel: { nome: 'Anel', attr: 'vida', base: 12, porNivel: 6, rotulo: 'vida' }, amuleto: { nome: 'Amuleto', attr: 'crit', base: 2, porNivel: .22, rotulo: '% de crítico' },
}
export const ESPACOS = ['arma', 'elmo', 'armadura', 'luvas', 'botas', 'capa', 'anel', 'amuleto']
const DE_CLASSE = { arma: 1, elmo: 1, armadura: 1, luvas: 1, botas: 1 }
// Linhas de equipamento: cada linha (visual/conjunto) tem UMA grade, sempre a mesma, e um sobrenome so. A raridade e que varia.
export const LINHAS = { base: [0, 'da Vila'], gosma: [0, 'Gosmento'], bosque: [1, 'do Bosque'], magma: [1, 'de Magma'], espectro: [2, 'do Além'], fera: [2, 'da Fera'], corsario: [2, 'do Corsário'], solar: [3, 'do Sol'], geada: [3, 'da Geada'], abismo: [3, 'do Abismo'], engrenagem: [3, 'da Engrenagem'], dragao: [4, 'do Dragão'], trovao: [4, 'do Trovão'], sombra: [4, 'da Sombra'], xogum: [4, 'do Xogum'], farao: [4, 'do Faraó'], astral: [5, 'das Estrelas'], fenix: [5, 'da Fênix'], arcano: [5, 'Arcano'] }
export const EST_ARMA = ['base', 'gosma', 'bosque', 'magma', 'espectro', 'solar', 'dragao', 'astral', 'geada', 'trovao', 'abismo', 'sombra', 'fenix', 'engrenagem', 'fera', 'xogum', 'farao', 'corsario', 'arcano'] // linhas que tem modelo de arma
export const BANDA = [[1, 5], [6, 10], [11, 13], [14, 20], [21, 28], [29, 99]], NIVEL_GRADE = [1, 10, 22, 35, 50, 65] // nivel das pecas de cada grade; nivel do heroi para forjar mitica
export const gradeDoNivel = n => { const k = BANDA.findIndex(b => n <= b[1]); return k < 0 ? 5 : k }, gradeEst = est => LINHAS[est || 'base']?.[0] ?? 0
export const sorteiaLinha = (g, tipo) => um(Object.keys(LINHAS).filter(e => LINHAS[e][0] === g && e !== 'base' && (tipo !== 'arma' || EST_ARMA.includes(e))))
const naBanda = (n, est) => { const [a, b] = BANDA[gradeEst(est)]; return Math.max(a, Math.min(b, n)) }
// Conjuntos: caem so do chefe de cada lugar. Com as 5 pecas de roupa, o visual do heroi muda inteiro.
export const SETS = {
  gosma: { nome: 'Corte do Rei Gosma', chefe: 'rei', b: { 2: { vidaP: .12 }, 3: { danoP: .1, regen: .6 }, 5: { vidaP: .2, dureza: .1, area: 12 } } }, bosque: { nome: 'Ancião do Bosque', chefe: 'matriarca', b: { 2: { regen: 1 }, 3: { crit: 8, vel: 6 }, 5: { roubo: 4, danoP: .15, regen: 1.2 } } }, magma: { nome: 'Coração de Magma', chefe: 'colosso', b: { 2: { danoP: .12 }, 3: { queima: 3, dureza: .08 }, 5: { danoP: .22, area: 18, queima: 2 } } }, espectro: { nome: 'Vestes do Ceifador', chefe: 'ceifador', b: { 2: { crit: 8 }, 3: { evasao: .08, vel: 6 }, 5: { critD: .5, roubo: 4, recarga: 10 } } }, dragao: { nome: 'Dragão Rubro', receita: 1, b: { 2: { danoP: .14, vidaP: .1 }, 3: { roubo: 3, critD: .25 }, 5: { danoP: .3, dureza: .12, area: 20, velAtq: 12 } } }, astral: { nome: 'Constelação', receita: 1, b: { 2: { recarga: 10, crit: 5 }, 3: { danoP: .16, regen: 1 }, 5: { danoP: .28, recarga: 15, vel: 10, area: 25 } } }, solar: { nome: 'Guardião do Sol', chefe: 'guardiao', b: { 2: { recarga: 8 }, 3: { danoP: .12, vidaP: .12 }, 5: { danoP: .2, recarga: 12, velAtq: 15, regen: 1 } } },
  // conjuntos novos: so na ferraria, por pergaminho. tr = trofeu de chefe, pd = pedra, capa = modelo de capa usado
  geada: { nome: 'Guarda da Geada', receita: 1, tr: 'foice', pd: 'p_gelo', capa: 'espectro', b: { 2: { dureza: .08 }, 3: { vidaP: .14, recarga: 8 }, 5: { vidaP: .22, dureza: .14, area: 15, regen: 1 } } },
  trovao: { nome: 'Arauto do Trovão', receita: 1, tr: 'coracao', pd: 'p_raio', capa: 'astral', b: { 2: { velAtq: 10 }, 3: { crit: 8, vel: 6 }, 5: { danoP: .24, velAtq: 18, critD: .3 } } },
  abismo: { nome: 'Maré do Abismo', receita: 1, tr: 'coroa', pd: 'p_agua', capa: 'gosma', b: { 2: { regen: 1 }, 3: { roubo: 3, vidaP: .12 }, 5: { vidaP: .2, roubo: 5, area: 20, recarga: 10 } } },
  sombra: { nome: 'Manto da Sombra', receita: 1, tr: 'mascara', pd: 'p_raio', capa: 'espectro', b: { 2: { crit: 8 }, 3: { evasao: .1, vel: 8 }, 5: { critD: .6, crit: 10, velAtq: 12 } } },
  fenix: { nome: 'Asas da Fênix', receita: 1, tr: 'nucleo', pd: 'p_fogo', capa: 'dragao', b: { 2: { queima: 2 }, 3: { danoP: .14, regen: 1.2 }, 5: { danoP: .26, queima: 4, area: 20, vidaP: .1 } } },
  engrenagem: { nome: 'Engrenagem Dourada', receita: 1, tr: 'nucleo', pd: 'p_raio', capa: 'magma', b: { 2: { recarga: 10 }, 3: { velAtq: 12, dureza: .06 }, 5: { recarga: 18, danoP: .2, velAtq: 15 } } },
  fera: { nome: 'Caçador de Feras', receita: 1, tr: 'coracao', pd: 'p_agua', capa: 'bosque', b: { 2: { vidaP: .1 }, 3: { roubo: 4, velAtq: 8 }, 5: { danoP: .22, roubo: 5, vel: 10, critD: .25 } } },
  xogum: { nome: 'Xogum Escarlate', receita: 1, tr: 'coroa', pd: 'p_fogo', capa: 'dragao', b: { 2: { danoP: .12 }, 3: { crit: 8, dureza: .08 }, 5: { danoP: .26, critD: .4, velAtq: 10 } } },
  farao: { nome: 'Faraó das Areias', receita: 1, tr: 'mascara', pd: 'p_luz', capa: 'solar', b: { 2: { regen: .8 }, 3: { recarga: 10, vidaP: .12 }, 5: { danoP: .2, recarga: 14, dureza: .1, area: 15 } } },
  corsario: { nome: 'Corsário das Marés', receita: 1, tr: 'coroa', pd: 'p_agua', capa: 'gosma', b: { 2: { vel: 6 }, 3: { crit: 6, roubo: 3 }, 5: { danoP: .2, vel: 12, crit: 10, velAtq: 12 } } },
  arcano: { nome: 'Tecelão Arcano', receita: 1, tr: 'mascara', pd: 'p_luz', capa: 'astral', b: { 2: { recarga: 10 }, 3: { area: 15, danoP: .12 }, 5: { danoP: .26, recarga: 16, area: 25 } } },
}
export const SETS_NOVOS = Object.keys(SETS).filter(k => SETS[k].capa)
// so entram no jogo os conjuntos novos que ja tem modelo e icones prontos
export const SETS_PRONTOS = 'geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split(' ')
for (const k of SETS_NOVOS) if (!SETS_PRONTOS.includes(k)) delete SETS[k]
export const PECAS_SET = ['elmo', 'armadura', 'luvas', 'botas', 'capa']
let _n = 0
export const uid = () => Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36) + (_n++).toString(36)
const um = l => l[Math.floor(Math.random() * l.length)]
export const EXTRAS = { vida: ['de vida', n => 8 + n * 4], dano: ['de dano', n => 2 + n * .9], defesa: ['de defesa', n => 1 + n * .6], crit: ['% de crítico', () => 3 + Math.random() * 4], recarga: ['% menos recarga', () => 3 + Math.random() * 5], roubo: ['% de roubo de vida', () => 1 + Math.random() * 2], vel: ['% de velocidade', () => 2 + Math.random() * 3], velAtq: ['% de velocidade de ataque', () => 3 + Math.random() * 4], area: ['% de área', () => 4 + Math.random() * 6] }
const rolarExtras = (q, nivel, tipo) => { const l = Object.keys(EXTRAS).filter(k => k !== TIPOS[tipo].attr), o = []; for (let i = 0; i < q; i++) { const k = l.splice(Math.floor(Math.random() * l.length), 1)[0]; o.push([k, Math.max(1, Math.round(EXTRAS[k][1](nivel) * (.85 + q * .12)))]) } return o }
export const valorItem = i => { const n = i.mais || 0; return Math.round(i.valor * (1 + n * .08 + Math.max(0, n - 6) * .05) + (n ? n * .35 : 0)) }
export const nomeItem = i => (i.mais ? '+' + i.mais + ' ' : '') + i.nome + (i.el ? ` (${ELEM[i.el.t].nome} ${i.el.n})` : '')
export function rolarItem(nivel, sorte = 0, classe = null, est = 'base') { sorte += Math.min(1, nivel * .03) // mais fundo, itens melhores
  let r = Math.random() * 100 / (1 + sorte), q = 0; for (const [i, lim] of [[3, 3.5], [2, 17], [1, 58], [0, 101]]) if (r < lim) { q = i; break }
  const tipo = um(['arma', 'arma', 'arma', 'elmo', 'elmo', 'armadura', 'armadura', 'luvas', 'botas', 'botas', 'capa', 'anel', 'amuleto'])
  return fazerItem(tipo, classe != null && Math.random() < .88 ? classe : Math.floor(Math.random() * 3), q, nivel, { est: gradeEst(est) === gradeDoNivel(nivel) && est !== 'base' && Math.random() < .75 ? est : 'base' })
}
export function fazerItem(tipo, c, q, nivel, o = {}) {
  let est = o.est || 'base'; if (est === 'base' && (nivel > BANDA[0][1] || Math.random() < .35)) est = sorteiaLinha(gradeDoNivel(nivel), tipo); if (tipo === 'arma' && !EST_ARMA.includes(est)) est = sorteiaLinha(gradeEst(est), tipo); nivel = naBanda(nivel, est)
  const t = TIPOS[tipo], cl = DE_CLASSE[tipo] ? veste(Math.max(0, c)) : -1, i = { id: uid(), tipo, classe: cl, q, nivel, est, extra: [] }
  if (tipo === 'arma') i.forma = o.forma || um(FC[cl])
  i.valor = Math.max(1, Math.round((t.base + t.porNivel * nivel) * RARIDADES[q].mult * ((o.forjado ? .98 : .88) + Math.random() * (o.forjado ? .17 : .24)))); i.extra = rolarExtras(q === 4 ? 3 : Math.min(3, q), nivel, tipo)
  if (q === 5) i.extra = rolarExtras(3, nivel, tipo).map(([k, v]) => [k, Math.round(v * 1.4)]); const base = tipo === 'arma' ? FORMAS[i.forma].nome : t.n ? t.n[cl] : t.nome; if (o.set) { i.set = est; i.nome = base + ' · ' + SETS[est].nome } else i.nome = base + ' ' + LINHAS[est][1]; return i
}
export const pecaDeSet = (est, classe, nivel) => fazerItem(um([...(EST_ARMA.includes(est) ? ['arma'] : []), 'elmo', 'elmo', 'armadura', 'armadura', 'luvas', 'luvas', 'botas', 'botas', 'capa', 'capa']), classe, 4, nivel, { est, set: 1 })
// bau do chefe: sempre lendario ou melhor, da classe de quem abre. Metade lendario, 38% de conjunto, 12% mitico
export function itemDoChefe(classe, nivel) { const g = gradeDoNivel(nivel), k = Math.random(), est = sorteiaLinha(g), nv = Math.max(4, nivel)
  if (k < .12) return fazerItem(um(['arma', ...PECAS_SET]), classe, 5, nv, { est, set: SETS[est] ? 1 : 0, forjado: 1 })
  return k < .5 && SETS[est] ? pecaDeSet(est, classe, nv) : fazerItem(um(['arma', 'arma', 'elmo', 'armadura', 'luvas', 'botas', 'capa', 'anel', 'amuleto']), classe, 3, nv, { est })
}
export const precoVenda = i => Math.round((4 + i.nivel * 3 + (i.mais || 0) * 8) * RARIDADES[i.q].mult ** 1.6)
// ---------------- pecas miticas: so se fabricam na ferraria, depois de achar o pergaminho da receita. Custam caro.
const MIT = (id, nome, forma, est, d, pod, mat, ouro) => ({ id, nome, tipo: 'arma', forma, classe: FORMAS[forma].c, est, q: 5, d, pod, mat, ouro })
export const RECEITAS = [
  MIT('presa', 'Presa do Dragão Rubro', 'espada', 'dragao', 'Rouba vida e queima.', { roubo: 3, queima: 3, danoP: .1 }, { ouro_b: 14, cristal: 18, estrela: 6, nucleo: 2, p_fogo: 20 }, 6500), MIT('parteceu', 'Parte-Céu', 'machado', 'astral', 'Área enorme e críticos pesados.', { area: 30, critD: .5 }, { ouro_b: 16, cristal: 20, estrela: 7, foice: 2, p_raio: 20 }, 7000), MIT('trovao', 'Trovão Adormecido', 'martelo', 'astral', 'Ataca muito mais rápido que um martelo.', { velAtq: 40, area: 15 }, { ouro_b: 18, cristal: 20, estrela: 7, mascara: 1, p_raio: 24 }, 7500),
  MIT('sussurro', 'Sussurro das Estrelas', 'arco', 'astral', 'Atravessa inimigos e acerta crítico.', { perfura: 3, crit: 12 }, { ouro_b: 14, cristal: 18, estrela: 6, coracao: 2, p_luz: 16 }, 6500), MIT('espinha', 'Espinha de Wyrm', 'arcolongo', 'dragao', 'O tiro mais forte do reino.', { danoP: .22, critD: .4 }, { ouro_b: 16, cristal: 20, estrela: 7, nucleo: 2, p_fogo: 24 }, 7000), MIT('chuvisco', 'Chuva de Vaga-lumes', 'besta', 'astral', 'Rajada sem fim.', { velAtq: 35, roubo: 2 }, { ouro_b: 14, cristal: 18, estrela: 6, coroa: 3, p_agua: 24 }, 6500),
  MIT('eclipse', 'Eclipse', 'cajado', 'astral', 'Recarga curta e área maior.', { recarga: 15, area: 25 }, { ouro_b: 14, cristal: 24, estrela: 7, mascara: 1, p_luz: 20 }, 7500), MIT('fagulha', 'Fagulha do Dragão', 'varinha', 'dragao', 'Cada faísca queima.', { queima: 4, velAtq: 20 }, { ouro_b: 12, cristal: 20, estrela: 6, nucleo: 2, p_fogo: 20 }, 6500), MIT('cosmos', 'Olho do Cosmos', 'orbe', 'astral', 'Magia pura.', { danoP: .25, recarga: 8 }, { ouro_b: 16, cristal: 24, estrela: 8, foice: 2, p_gelo: 24 }, 8000),
  ...Object.keys(SETS).filter(k => SETS[k].receita).flatMap(est => [['elmo', 5], ['armadura', 7], ['luvas', 4], ['botas', 4], ['capa', 5]].map(([tipo, k]) => ({ id: est + '_' + tipo, nome: `${TIPOS[tipo].nome} · ${SETS[est].nome}`, tipo, est, set: 1, q: 5, d: 'Peça de conjunto feita para a sua classe.', mat: { ouro_b: 4 + k * 2, cristal: 6 + k * 2, estrela: k, [SETS[est].tr || (est === 'dragao' ? 'nucleo' : 'mascara')]: 1, [SETS[est].pd || (est === 'dragao' ? 'p_fogo' : 'p_luz')]: 6 + k * 2, runa: 10 }, ouro: 1800 + k * 700 }))),
]
export const receitasDe = classe => RECEITAS.filter(x => x.classe == null || x.classe === veste(classe))
export const sortearReceita = classe => um(receitasDe(classe)).id
export function fabricar(h, rc) { const nv = Math.max(4, (h.andar || 1) + 2), i = fazerItem(rc.tipo, h.classe, 5, nv, { est: rc.est, set: rc.set, forma: rc.forma, forjado: 1 }); if (!rc.set) { i.nome = rc.nome; i.pod = rc.pod; i.d = rc.d } return i }
// ---------------- grade do item (como no Lineage): vem da linha da peca (LINHAS)
export const GRADES = [{ n: 'NG', nome: 'Sem grade', cor: '#7d7468' }, { n: 'D', nome: 'Grade D', cor: '#4f8f3a' }, { n: 'C', nome: 'Grade C', cor: '#2a86b8' }, { n: 'B', nome: 'Grade B', cor: '#6a4fd0' }, { n: 'A', nome: 'Grade A', cor: '#d0561c' }, { n: 'S', nome: 'Grade S', cor: '#c01f3c' }]
export const potencia = (q, nivel) => RARIDADES[q].mult * nivel + (RARIDADES[q].mult - 1) * 2
export const gradeDe = i => gradeEst(i.est)
export const nomeBase = i => i.tipo === 'arma' ? FORMAS[formaDe(i)].nome : TIPOS[i.tipo].n ? TIPOS[i.tipo].n[Math.max(0, i.classe)] : TIPOS[i.tipo].nome
// pecas antigas: a grade vinha do nivel. Agora vem da linha: cada peca vai para uma linha da sua forca; conjuntos ficam como estao
function arrumaGrade(i) {
  if (!i?.tipo) return; if (i.set || i.pod) { const a = BANDA[gradeEst(i.est)][0]; if (i.nivel < a) { const k = nominal({ ...i, nivel: a }) / nominal(i); i.nivel = a; i.valor = Math.round(i.valor * k) } return }
  const g = gradeDoNivel(i.nivel); if (gradeEst(i.est) !== g || !LINHAS[i.est] || i.tipo === 'arma' && !EST_ARMA.includes(i.est)) i.est = g ? sorteiaLinha(g, i.tipo) : 'base'; i.nome = nomeBase(i) + ' ' + LINHAS[i.est][1]
}
// ---------------- colecao: manequins (h.mq[conjunto][tipo]) e parede de armas (h.arm['forma_linha'])
export const chaveArma = i => formaDe(i) + '_' + (i.est || 'base')
const melhorDe = (h, f) => [...h.itens, ...h.bau].filter(f).sort((a, b) => poder(b) - poder(a))[0]
const sai = (h, i) => { h.itens = h.itens.filter(x => x !== i); h.bau = h.bau.filter(x => x !== i) }
// poe no manequim a melhor peca de cada parte; a que estava la volta para a mochila
export function montarSet(h, s) { const m = h.mq[s] ||= {}; let n = 0; for (const t of PECAS_SET) { const i = melhorDe(h, x => x.set === s && x.tipo === t && serve(h, x)); if (!i || m[t] && poder(m[t]) >= poder(i)) continue; sai(h, i); if (m[t]) h.itens.push(m[t]); m[t] = i; n++ } if (PECAS_SET.every(t => m[t])) h.setv[s] = 1; return n }
export const podeMontar = (h, s) => PECAS_SET.filter(t => { const i = melhorDe(h, x => x.set === s && x.tipo === t && serve(h, x)), a = h.mq[s]?.[t]; return i && (!a || poder(i) > poder(a)) }).length
export function vestirSet(h, s) { const m = h.mq[s] || {}; for (const t of PECAS_SET) { const i = m[t], a = h.equip[t]; if (!i || !serve(h, i)) continue; delete m[t]; h.equip[t] = i; if (a) a.set && !h.mq[a.set]?.[t] ? (h.mq[a.set] ||= {})[t] = a : h.itens.push(a) } }
export function guardarVestido(h, s) { const m = h.mq[s] ||= {}; for (const t of PECAS_SET) { const a = h.equip[t]; if (a?.set !== s || m[t]) continue; m[t] = a; delete h.equip[t] } if (PECAS_SET.every(t => m[t])) h.setv[s] = 1 }
export function pendurar(h, k) { const i = melhorDe(h, x => x.tipo === 'arma' && chaveArma(x) === k), a = h.arm[k]; if (!i || a && poder(a) >= poder(i)) return null; sai(h, i); if (a) h.itens.push(a); h.arm[k] = i; return i }
const nominal = i => (TIPOS[i.tipo].base + TIPOS[i.tipo].porNivel * i.nivel) * RARIDADES[i.q].mult, sorteio = i => Math.max(.88, Math.min(1.15, i.valor / nominal(i)))
// poder: um numero so para comparar qualquer peca. Conta grade, sorteio, encanto, bonus e elemento
export const poder = i => { const n = i.mais || 0; return Math.round(potencia(i.q, i.nivel) * 10 * sorteio(i) * (1 + n * .08 + Math.max(0, n - 6) * .05) * (1 + (i.extra || []).length * .04 + (i.el ? .05 * i.el.n : 0) + (i.pod ? .15 : 0))) }
// ---------------- fusao: 3 da mesma peca, do mesmo conjunto (linha) e raridade. A mais forte evolui e gasta duas iguais; nome, visual, nivel, bonus e encanto dela ficam
export const LIMITE_BAU = 1000, PECAS_BAU = 3500 // 1000 pilhas; e no maximo 3500 pecas no total, para o heroi caber no salvamento online (1 MB)
// Pilhas: pecas iguais (tipo, conjunto, classe, raridade, encanto e elemento) dividem um espaco so. A mais forte fica em cima
export const MAX_PILHA = 50, chavePilha = i => [i.tipo, i.est || 'base', i.classe, i.q, i.set || '', i.tipo === 'arma' ? formaDe(i) : '', i.mais || 0, i.el ? i.el.t + i.el.n : ''].join()
export function pilhas(l) { const m = new Map(), o = []; for (const i of l) { const k = chavePilha(i); let p = m.get(k); if (!p || p.length >= MAX_PILHA) { m.set(k, p = []); o.push(p) } p.push(i) } for (const p of o) if (p.length > 1) p.sort((a, b) => poder(b) - poder(a)); return o }
export function espacos(l) { const m = {}; let n = 0; for (const i of l) { const k = chavePilha(i); m[k] = (m[k] || 0) + 1; if (m[k] % MAX_PILHA === 1) n++ } return n }
export const temVaga = (l, novos, lim) => l.length + novos.length <= lim || espacos([...l, ...novos]) <= lim
// manda a mochila para o bau; o que esta nas barras de atalho fica com o heroi. Devolve quantas pecas foram
export function tudoNoBau(h) { const barra = new Set((h.barras || [h.atalhos]).flat().filter(v => typeof v === 'string' && v.startsWith('eq:')).map(v => v.slice(3))), v = queCabem(h.bau, h.itens.filter(i => !barra.has(i.id)), LIMITE_BAU).slice(0, Math.max(0, PECAS_BAU - h.bau.length)), s = new Set(v); h.itens = h.itens.filter(i => !s.has(i)); h.bau.push(...v); return v.length }
export function queCabem(l, novos, lim) { if (temVaga(l, novos, lim)) return novos; const o = []; for (const i of novos) if (espacos([...l, ...o, i]) <= lim) o.push(i); return o }
export const proxQ = i => i.q >= 5 ? null : i.q === 3 && /anel|amuleto/.test(i.tipo) ? 5 : i.q + 1
export const custoFusao = i => ({ ouro: Math.round([40, 120, 350, 900, 2400][i.q] * (1 + i.nivel * .05) / 5) * 5, mat: i.q === 3 ? { estrela: proxQ(i) === 5 ? 3 : 1 } : i.q === 4 ? { estrela: 3 } : {} })
export function gruposFusao(h, q) {
  const m = new Map(), eq = Object.values(h.equip).filter(Boolean); for (const i of [...eq, ...h.itens, ...(h.bau || [])]) if (i.q === q) { const k = [i.est, i.set || '', i.tipo, i.classe, i.tipo === 'arma' ? formaDe(i) : ''].join(); m.has(k) || m.set(k, []); m.get(k).push(i) }
  return [...m.values()].map(l => { l.sort((a, b) => poder(b) - poder(a)); const base = l[0], gasta = l.slice(1).filter(i => !i.mais && !i.el && !eq.includes(i)).reverse().slice(0, 2); return { l, base, gasta, veste: eq.includes(base), pronto: gasta.length === 2 && proxQ(base) != null } }).sort((a, b) => b.pronto - a.pronto || b.l.length - a.l.length)
}
export function evoluida(i, h) { // como a peca fica; o bonus novo so e sorteado na hora
  const q = proxQ(i), o = { ...i, q, extra: (i.extra || []).map(x => [...x]) }; o.valor = Math.max(i.valor + 1, Math.round(nominal(o) * sorteio(i))); if (q === 5) o.extra = o.extra.map(([k, v]) => [k, Math.round(v * 1.4)])
  if (q === 4 && !o.set) { o.set = o.est = SETS[i.est] ? i.est : 'gosma'; const t = TIPOS[i.tipo]; o.nome = (i.tipo === 'arma' ? FORMAS[formaDe(i)].nome : t.n ? t.n[i.classe] : t.nome) + ' · ' + SETS[o.set].nome } return o
}
export function fundir(h, g) {
  const i = g.base, c = custoFusao(i); if (!g.pronto || !g.gasta.every(x => h.itens.includes(x) || h.bau.includes(x)) || !temMat(h, c)) return null; gastar(h, c); h.itens = h.itens.filter(x => !g.gasta.includes(x)); h.bau = h.bau.filter(x => !g.gasta.includes(x)); Object.assign(i, evoluida(i, h))
  while (i.extra.length < Math.min(3, i.q)) { const n = rolarExtras(1, i.nivel, i.tipo)[0]; if (!i.extra.some(x => x[0] === n[0])) i.extra.push(n) } return i
}
// ---------------- encantamento no estilo Lineage: seguro ate +3, depois e risco.
export const MAX_MAIS = 16, MAX_CEU = 20, SEGURO = 3 // do +16 ao +20 so com o encanto celestial (bento 3): se falhar, a peca fica como esta
// bento: 0 comum, 1 abencoado (se falhar volta para +3), 2 divino (nunca falha)
export const chance = (n, bento) => bento === 3 ? [80, 65, 50, 40][n - MAX_MAIS - 1] || 0 : n <= SEGURO || bento === 2 ? 100 : Math.min(100, [66, 60, 54, 48, 42, 37, 33, 30, 27, 24, 21, 19, 17][n - SEGURO - 1] + (bento ? 8 : 0))
export const pergaminho = (i, bento) => bento === 3 ? 'e_ceu' : ['e_', 'b_', 'd_'][+bento || 0] + (i.tipo === 'arma' ? 'arma' : 'armadura')
export function encantar(h, i, bento) { // devolve 'ok', 'volta' ou 'quebra'
  const k = pergaminho(i, bento); if (!(h.mat[k] > 0) || (bento === 3 ? (i.mais || 0) < MAX_MAIS || i.mais >= MAX_CEU : (i.mais || 0) >= MAX_MAIS)) return null; h.mat[k]--; const alvo = (i.mais || 0) + 1
  if (Math.random() * 100 < chance(alvo, bento)) { i.mais = alvo; return 'ok' } if (bento === 3) return 'firme'; if (bento) { i.mais = SEGURO; return 'volta' }
  sai(h, i); if (h.equip[i.tipo] === i) delete h.equip[i.tipo]; somaMat(h, { cristal: 2 + i.q * 2 + alvo, estrela: i.q > 1 ? 1 : 0 }); return 'quebra'
}
// fundir pergaminhos: 3 de um viram 1 do proximo (comum, abencoado, divino)
export const FUNDE_PERG = { e_arma: 'b_arma', b_arma: 'd_arma', e_armadura: 'b_armadura', b_armadura: 'd_armadura' }
export function fundirPerg(h, k, n = 1) { n = Math.min(n, Math.floor((h.mat[k] || 0) / 3)); if (n < 1 || !FUNDE_PERG[k]) return 0; h.mat[k] -= n * 3; somaMat(h, { [FUNDE_PERG[k]]: n }); return n }
export const custoElem = i => { const n = i.el?.n || 0; return { pedras: [2, 4, 7, 11, 16][n], ouro: 60 * (n + 1) * (n + 1), chance: [100, 90, 75, 60, 45][n] } }
export function porElem(h, i, t) { const novo = i.el?.t !== t, c = custoElem(novo ? {} : i); if (!novo && i.el.n >= 5 || (h.mat['p_' + t] || 0) < c.pedras || h.ouro < c.ouro) return null; h.mat['p_' + t] -= c.pedras; h.ouro -= c.ouro; if (Math.random() * 100 >= c.chance) return 'falha'; i.el = { t, n: novo ? 1 : i.el.n + 1 }; return 'ok' }
// ---------------- ferraria
const CUSTO_TIPO = { arma: ['ferro', 'madeira'], elmo: ['ferro', 'couro'], armadura: ['couro', 'ferro'], luvas: ['couro', 'essencia'], botas: ['couro', 'gosma'], capa: ['couro', 'esporo'], anel: ['ferro', 'essencia'], amuleto: ['couro', 'runa'] }
export function receita(tipo, q, nivel) { const [a, b] = CUSTO_TIPO[tipo], c = { [a]: 3 + q * 2, [b]: 2 + q * 2 }; if (q >= 2) { c.cristal = q === 2 ? 2 : 4; c.ouro_b = q === 2 ? 2 : 5 } if (q === 3) { c.estrela = 2; c.trofeu = 1 } return { mat: c, ouro: Math.round([0, 60, 180, 500][q] * (1 + nivel * .12)) } }
export const qtdTrofeu = h => TROFEUS.reduce((s, t) => s + (h.mat?.[t] || 0), 0)
export const temMat = (h, c) => h.ouro >= c.ouro && Object.entries(c.mat).every(([k, n]) => (k === 'trofeu' ? qtdTrofeu(h) : h.mat?.[k] || 0) >= n)
export function gastar(h, c) { h.ouro -= c.ouro; for (let [k, n] of Object.entries(c.mat)) { if (k === 'trofeu') k = TROFEUS.reduce((a, b) => (h.mat[b] || 0) > (h.mat[a] || 0) ? b : a); h.mat[k] -= n } }
export function desmontar(i) { const m = {}, [a, b] = CUSTO_TIPO[i.tipo]; m[a] = 1 + (i.q > 0 ? 1 : 0); if (i.q > 0 || Math.random() < .5) m[b] = (m[b] || 0) + 1; if (i.q > 1) { m.cristal = i.q - 1; m.estrela = i.q > 2 ? 2 : 1 } if (i.mais) m.cristal = (m.cristal || 0) + i.mais; return m }
export const somaMat = (h, m) => { h.mat ||= {}; for (const k in m) if (m[k]) h.mat[k] = (h.mat[k] || 0) + m[k] }
// ---------------- lojas dos moradores: [o que recebe, custo]
export const PRECO_POCAO = 25
export const LOJAS = {
  mercador: [{ n: 'Poção de vida', f: 'itens', i: 16, d: 'Cura 35% da vida. Espera de 12 segundos.', ouro: 25, da: { pocao: 1 } }, { n: '5 poções de vida', f: 'itens2', i: 16, d: 'Pacote com 5.', ouro: 115, da: { pocao: 5 } }, { n: 'Mapa da dungeon', f: 'itens2', i: 4, d: 'Revela um andar inteiro: salas, baús, saída e chefe. Use na aba Dungeon do mapa.', ouro: 120, da: { mapa: 1 } }, { n: '100 cargas de alma', f: 'itens3', i: 0, d: 'Cada ataque gasta uma e bate 50% mais forte. Ligue no botão da carga.', ouro: 90, da: { carga: 100 } }],
  herborista: [{ n: 'Erva rosa', f: 'itens2', i: 10, d: 'Base das poções.', ouro: 30, da: { erva: 1 } }, { n: 'Erva fria', f: 'itens2', i: 11, d: 'Para poções de defesa.', ouro: 70, da: { erva_fria: 1 } }, { n: 'Erva do sol', f: 'itens2', i: 12, d: 'Para o elixir maior.', ouro: 110, da: { erva_sol: 1 } }, { n: 'Esporos', f: 'itens', i: 1, d: 'Dois esporos.', ouro: 40, da: { esporo: 2 } }],
  alquimista: [{ n: '3 poções de vida', f: 'itens2', i: 16, d: 'Curam 35% da vida.', ouro: 10, mat: { erva: 2 }, da: { pocao: 3 } }, { n: 'Poção de velocidade', f: 'itens2', i: 14, d: 'Mais 25% de velocidade por 5 min.', ouro: 40, mat: { erva: 2, gosma: 3 }, da: { x_veloz: 1 } }, { n: 'Poção de defesa', f: 'itens2', i: 15, d: 'Recebe 20% menos dano por 5 min.', ouro: 60, mat: { erva_fria: 2, runa: 2 }, da: { x_pedra: 1 } }, { n: 'Elixir de força', f: 'itens2', i: 17, d: 'Mais 25% de dano por 5 min.', ouro: 60, mat: { erva: 2, esporo: 3, cristal: 1 }, da: { x_elixir: 1 } }, { n: 'Elixir do sol', f: 'itens2', i: 25, d: 'Mais 20% de dano e recarga por 8 min.', ouro: 150, mat: { erva_sol: 2, cristal: 2 }, da: { x_solar: 1 } }, { n: '100 cargas abençoadas', f: 'itens3', i: 1, d: 'Cada ataque gasta uma e bate com o dobro da força.', ouro: 160, mat: { cristal: 2, essencia: 4 }, da: { carga_b: 100 } }],
  mineradora: [{ n: 'Ferro', f: 'itens', i: 4, d: 'Duas barras.', ouro: 45, da: { ferro: 2 } }, { n: 'Ouro bruto', f: 'itens2', i: 13, d: 'Para peças épicas.', ouro: 95, da: { ouro_b: 1 } }, { n: 'Cristal arcano', f: 'itens', i: 7, d: 'Para peças épicas e lendárias.', ouro: 160, da: { cristal: 1 } }, { n: 'Pedra rúnica', f: 'itens', i: 3, d: 'Duas pedras.', ouro: 70, da: { runa: 2 } }],
  escriba: [{ n: 'Encantar arma', f: 'itens2', i: 0, d: 'Sobe a arma em +1.', ouro: 220, da: { e_arma: 1 } }, { n: 'Encantar armadura', f: 'itens2', i: 2, d: 'Sobe qualquer outra peça em +1.', ouro: 150, da: { e_armadura: 1 } }, { n: 'Bênção de arma', f: 'itens2', i: 1, d: 'Se falhar, volta para +3 em vez de quebrar.', ouro: 900, mat: { estrela: 2 }, da: { b_arma: 1 } }, { n: 'Bênção de armadura', f: 'itens2', i: 3, d: 'Se falhar, volta para +3 em vez de quebrar.', ouro: 700, mat: { estrela: 2 }, da: { b_armadura: 1 } }],
}
// ---------------- setores da praca. u = direita da tela, v = para baixo da tela (x = (u+v)/raiz2, z = (v-u)/raiz2); w e h = tamanho do piso
export const SETORES = [
  { nome: 'Ferreiros', simb: 'ferro', u: -11.5, v: -4.3, w: 15.4, h: 6.6, cor: '#c98a6a', forte: '#8a2f2f', alto: 4.7 }, { nome: 'Poções', simb: 'frasco', dentro: 4, u: 11.5, v: -4.3, w: 15.4, h: 6.6, cor: '#a9c98a', forte: '#2f7a42', alto: 4.7 },
  { nome: 'Encantos', simb: 'livro', u: -8.9, v: 9, w: 10.4, h: 6.6, cor: '#b3a0d8', forte: '#4a2f9a', alto: 4.7 }, { nome: 'Missões', simb: 'rolo', u: 8.9, v: 9, w: 10.4, h: 6.6, cor: '#e0c070', forte: '#a8741a', alto: 4.1 },
]
// ---------------- moradores. pe: onde ele fica na barraca [lado, frente]; bl: circulos que bloqueiam [lado, frente, raio]. andar: onde estao presos; 0 = ja mora na vila
export const NPCS = [
  { id: 'capita', nome: 'Capitã Helena', gen: 1, cor: '#8a2f2f', cor2: '#6a6f7a', ret: 6, x: 10.47, z: 1.13, rot: .785, faz: 'Pegar e entregar missões', banca: 'quadro', pe: [2.3, .3], bl: [[-1.2, 0, .5], [-.4, 0, .5], [.4, 0, .5], [1.2, 0, .5]], andar: 0, texto: 'Missões', fala: 'A vila perdeu gente boa para as dungeons. Traga eles de volta e eu garanto a recompensa.' },
  { id: 'mercador', nome: 'Seu Bento', gen: 0, cor: '#f2e6c8', cor2: '#8a5a32', ret: 7, x: 1.13, z: -8.49, rot: .785, faz: 'Poções prontas, mapas e cargas', banca: 'mercado', pe: [1.1, .1], bl: [[-.7, -.2, .55], [.35, -.2, .45]], andar: 0, texto: 'Mercado de poções', fala: 'Poção fresquinha! Quem volta vivo ganha desconto. Mentira, mas volte vivo.' },
  { id: 'armeira', modelo: 'mineradora', nome: 'Dona Clara, a armeira', gen: 1, cor: '#b0452f', cor2: '#5b3820', ret: 3, x: -14.99, z: 7.64, rot: .785, faz: 'Comprar e vender peças', banca: 'armas', pe: [.95, -.42], bl: [[-1.1, -.2, 1], [0, -.4, 1], [1.1, -.2, 1]], andar: 0, texto: 'Armas e armaduras', fala: 'Espada, elmo, bota, anel. Tudo novo, tudo do seu tamanho. O estoque muda todo dia.' },
  { id: 'ferreiro', nome: 'Bruno, o ferreiro', gen: 0, cor: '#c9a27a', cor2: '#5b3820', ret: 0, x: -11.74, z: 4.38, rot: .785, faz: 'Fabricar peças', banca: 'forja', pe: [.05, .85], bl: [[-1, -.5, 1], [0, -.7, .9], [1, -.2, .95]], andar: 1, texto: 'Ferraria', fala: 'Fiquei três dias naquela gaiola pensando na minha bigorna. Vamos forjar!' },
  { id: 'herborista', nome: 'Flora, a herborista', gen: 1, cor: '#7dc04a', cor2: '#7a5226', ret: 1, x: 4.38, z: -11.74, rot: .785, faz: 'Ingredientes das poções', banca: 'ervas', pe: [.85, .75], bl: [[-.9, .1, .95], [0, -.5, .9], [1, -.5, .9]], andar: 2, texto: 'Ervas', fala: 'As flores da dungeon são lindas e só algumas mordem.' },
  { id: 'escriba', nome: 'Mestre Aurélio', gen: 0, cor: '#6a2fb0', cor2: '#4a2470', ret: 4, x: -2.12, z: 13.72, rot: .785, faz: 'Subir as peças para +1, +2...', banca: 'escriba', pe: [-.1, -.4], bl: [[-1, -.2, .95], [0, -.2, .95], [1, -.2, .95]], andar: 4, texto: 'Pergaminhos', fala: 'Até +3 é seguro. Depois disso, meu jovem, é entre você e a sorte.' },
  { id: 'alquimista', nome: 'Doutor Ático', gen: 0, cor: '#4a9a58', cor2: '#3a3a44', ret: 2, x: 7.64, z: -14.99, rot: .785, faz: 'Preparar poções e elixires', banca: 'pocoes', pe: [.28, .7], bl: [[-.8, .1, .95], [.2, -.6, .9], [1.1, -.1, .95]], andar: 5, texto: 'Alquimia', fala: 'Traga ervas e eu trago explosões. Digo, poções.' },
  { id: 'mineradora', nome: 'Rita, a mineradora', gen: 1, cor: '#5a6a80', cor2: '#7a4a28', ret: 3, x: -8.49, z: 1.13, rot: .785, faz: 'Comprar ferro, ouro e cristal', banca: 'minerios', pe: [1.75, .85], bl: [[-1, -.9, 1], [1, -.9, 1], [0, .3, .75]], andar: 7, texto: 'Minérios', fala: 'Achei um veio de ouro e um Colosso. Fiquei com o ouro.' },
  { id: 'encantadora', nome: 'Lúmina, a encantadora', gen: 1, cor: '#2a4fb0', cor2: '#1a2a5a', ret: 5, x: 1.27, z: 10.32, rot: .785, faz: 'Pôr fogo, gelo ou raio na arma', banca: 'encantos', pe: [1.25, 1.75], bl: [[0, 0, 1.6]], andar: 8, texto: 'Elementos', fala: 'Fogo, gelo, raio, água e luz. Qual deles combina com você?' },
]
// Loja da armeira: preco de compra pelo nivel e raridade; na venda vale o mesmo preco do inventario (precoVenda). O estoque e do heroi e muda a cada dia ou nivel.
export const precoItem = i => Math.round((40 + (i.nivel || 1) * 16) * [1, 2, 4, 8, 12, 16][i.q || 0] * (i.tipo === 'arma' ? 1.3 : 1) * (1 + (i.mais || 0) * .15) / 5) * 5
export function estoqueLoja(h, novo) { const dia = new Date().toISOString().slice(0, 10); if (novo || !h.loja || h.loja.dia !== dia || h.loja.nv !== h.nivel) { const q = () => { const r = Math.random(); return r < .4 ? 0 : r < .8 ? 1 : r < .97 ? 2 : 3 }; h.loja = { dia, nv: h.nivel, itens: [...Object.keys(TIPOS), 'arma', 'arma'].map(t => fazerItem(t, h.classe, q(), Math.max(1, h.andar || 1))) } } return h.loja.itens }
export const npcDoAndar = a => NPCS.find(n => n.andar === a && a > 0)
export const resgatado = (h, id) => { const n = NPCS.find(n => n.id === id); return !n.andar || !!h.npcs?.[id] }
// ---------------- missoes. A historia vem em ordem; as avulsas sao sorteadas pela Capita.
export const HISTORIA = [
  { t: 'npc', a: 'ferreiro', n: 1, nome: 'O martelo calado', d: 'O ferreiro Bruno sumiu no andar 1 da Masmorra Real. Encontre a gaiola e solte ele.', r: { ouro: 80, xp: 60 } },
  { t: 'mata', a: 'gosma', n: 12, nome: 'Limpeza na horta', d: 'Derrote 12 gosmas.', r: { ouro: 90, xp: 90, mat: { e_armadura: 1 } } },
  { t: 'npc', a: 'herborista', n: 1, nome: 'Flores no escuro', d: 'Flora entrou no andar 2 atrás de uma planta rara.', r: { ouro: 120, xp: 120 } },
  { t: 'mata', a: 'rei', n: 1, nome: 'A coroa grudenta', d: 'Derrote o Rei Gosma no andar 3.', r: { ouro: 260, xp: 260, mat: { e_arma: 2, estrela: 1 } } },
  { t: 'npc', a: 'escriba', n: 1, nome: 'Tinta e esporos', d: 'Mestre Aurélio está preso no Bosque dos Esporos, andar 4.', r: { ouro: 180, xp: 220, mat: { e_arma: 1, e_armadura: 2 } } },
  { t: 'npc', a: 'alquimista', n: 1, nome: 'Receita perdida', d: 'Doutor Ático foi visto no andar 5.', r: { ouro: 220, xp: 300, mat: { erva: 4 } } },
  { t: 'mata', a: 'matriarca', n: 1, nome: 'Raiz do problema', d: 'Derrote a Matriarca dos Esporos no andar 6.', r: { ouro: 420, xp: 480, mat: { b_armadura: 1, p_raio: 4 } } },
  { t: 'npc', a: 'mineradora', n: 1, nome: 'Calor demais', d: 'Rita minerou fundo demais: andar 7, na Forja Vulcânica.', r: { ouro: 320, xp: 520, mat: { ouro_b: 3 } } },
  { t: 'npc', a: 'encantadora', n: 1, nome: 'A luz azul', d: 'Lúmina está no andar 8 e sabe usar as pedras elementais.', r: { ouro: 360, xp: 620, mat: { p_fogo: 4, p_agua: 4 } } },
  { t: 'mata', a: 'colosso', n: 1, nome: 'Coração de pedra', d: 'Derrote o Colosso de Magma no andar 9.', r: { ouro: 700, xp: 900, mat: { b_arma: 1, estrela: 2 } } },
  { t: 'mata', a: 'ceifador', n: 1, nome: 'O último inverno', d: 'Derrote o Ceifador Espectral no andar 12.', r: { ouro: 1000, xp: 1500, mat: { b_arma: 1, b_armadura: 2 } } },
  { t: 'mata', a: 'guardiao', n: 1, nome: 'Quando o sol acorda', d: 'Derrote o Guardião Solar no andar 15 e veja o que ele guardava.', r: { ouro: 2500, xp: 3000, mat: { b_arma: 3, b_armadura: 3, estrela: 5 } } },
  ...PASSOS,
]
export const historiaDe = h => HISTORIA[h.hist || 0]
export function sortearMissao(h) {
  const a = Math.max(1, h.andar || 1), tm = temaDe(Math.max(1, a - Math.floor(Math.random() * 3))), k = Math.floor(Math.random() * 4), g = (n, x) => ({ ouro: Math.round(n * (1 + a * .25)), xp: Math.round(n * .9 * (1 + a * .3)), mat: x })
  if (k === 0) { const m = um(tm.tab), n = 8 + Math.floor(Math.random() * 8); return { t: 'mata', a: m, n, p: 0, nome: 'Caçada', d: `Derrote ${n}: ${MONSTROS[m].nome} (${tm.nome}).`, r: g(70, { [Math.random() < .5 ? 'e_arma' : 'e_armadura']: 1 }) } }
  if (k === 1) { const m = um([...tm.coleta.map(c => COLETAS[c].da), 'cristal']), n = 4 + Math.floor(Math.random() * 4); return { t: 'junta', a: m, n, p: 0, nome: 'Coleta', d: `Junte ${n} de ${MATERIAIS[m].nome.toLowerCase()}. Dica: ${MATERIAIS[m].de}.`, r: g(65, { ['p_' + tm.el]: 2 }) } }
  if (k === 2) { const n = 3 + Math.floor(Math.random() * 3); return { t: 'bau', a: '*', n, p: 0, nome: 'Caça ao tesouro', d: `Abra ${n} baús.`, r: g(60, { cristal: 2 }) } }
  return { t: 'elite', a: '*', n: 2, p: 0, nome: 'Os mais fortes', d: 'Derrote 2 monstros de elite. Eles são maiores e guardam o fim dos andares.', r: g(110, { [Math.random() < .5 ? 'e_arma' : 'e_armadura']: 2 }) }
}
// Missoes do dia: tres por dia, iguais para quem joga junto (a data sorteia; o andar de cada um ajusta o tamanho)
export function missoesDoDia(h) {
  const d = diaDe(); if (h.dia?.d === d) return h.dia
  const r = rng(_sem(d)), a = Math.max(1, h.andar || 1), k = 1 + a * .25 + h.nivel * .04, g = (o, m) => ({ ouro: Math.round(o * k), xp: Math.round(o * 1.6 * k * (1 + h.nivel * .03)), mat: m })
  const L = [
    () => { const n = 25 + Math.floor(r() * 4) * 5; return { t: 'mata', a: '*', n, nome: 'Faxina', d: `Derrote ${n} monstros, em qualquer lugar.`, r: g(90, { carga: 80 }) } },
    () => ({ t: 'elite', a: '*', n: 3, nome: 'Peixe grande', d: 'Derrote 3 monstros de elite.', r: g(120, { carga_b: 40, e_armadura: 1 }) }),
    () => ({ t: 'bau', a: '*', n: 5, nome: 'Chaveiro', d: 'Abra 5 baús.', r: g(90, { cristal: 2 }) }),
    () => ({ t: 'chefe', a: '*', n: 1, nome: 'Cabeça de chefe', d: 'Derrote um chefe de dungeon, da torre ou da semana.', r: g(150, { estrela: 1, carga_b: 40 }) }),
    () => ({ t: 'torre', a: '*', n: 3, nome: 'Degraus', d: 'Limpe 3 andares da Torre sem Fim.', r: g(130, { e_arma: 1, carga: 60 }) }),
    () => ({ t: 'colhe', a: '*', n: 6, nome: 'Mãos na terra', d: 'Colha ou minere 6 vezes. A horta de casa conta.', r: g(80, { ouro_b: 2, carga: 40 }) }),
    () => ({ t: 'evento', a: '*', n: 1, nome: 'Na hora certa', d: 'Vença um evento do mapa: invasão, caravana ou portal.', r: g(160, { estrela: 1, carga: 50 }) }),
    () => ({ t: 'carga', a: '*', n: 60, nome: 'Alma no golpe', d: 'Gaste 60 cargas de alma.', r: g(90, { carga: 100 }) }),
  ], m = []; while (m.length < 3) m.push({ ...L.splice(Math.floor(r() * L.length), 1)[0](), p: 0 })
  return h.dia = { d, m }
}
export const COLETAS = { ferro: { da: 'ferro', texto: 'Minerar ferro' }, ouro: { da: 'ouro_b', texto: 'Minerar ouro' }, cristal: { da: 'cristal', texto: 'Minerar cristal' }, erva: { da: 'erva', texto: 'Colher erva' }, erva_fria: { da: 'erva_fria', texto: 'Colher erva fria' }, erva_sol: { da: 'erva_sol', texto: 'Colher erva do sol' } }
// ---------------- heroi
export const xpPara = n => Math.round(40 + n * 32 + n * n * 3.2)
export const NIVEL_MAX = 100, ATALHOS = 8, BARRAS = 3
export const novoHeroi = (nome, genero, classe) => ({ v: 3, id: uid(), nome, genero, classe, nivel: 1, xp: 0, total: 0, ouro: 20, pocoes: 3, andar: 1, itens: [], equip: {}, mat: {}, hab: {}, atalhos: Array(ATALHOS).fill(null), cls: [classe], esp: {}, pt: 1, npcs: {}, hist: 0, mis: [], rec: {}, seg: {}, reg: {} })
// Ate a v35 a tela de criar deixava todo heroi registrado como guerreiro por dentro. Aqui ele volta a ser da classe escolhida:
// os pontos voltam, e as pecas de guerreiro que ele juntou por causa do erro viram pecas da classe dele, com a mesma forca
function consertaClasse(h) {
  const c = h.classe; h.cls = [c]; h.hab = {}; h.esp = {}; h.atalhos = Array(ATALHOS).fill(null); delete h.barras; if (h.prova) delete h.prova; h.bau ||= []; h.mudou36 = 1
  h.itens.push(...Object.values(h.arm || {})); h.arm = {}; const troca = i => { if (!i || !DE_CLASSE[i.tipo] || i.classe === veste(c)) return; const antes = nomeBase(i), de = i.classe; if (i.tipo === 'arma') i.forma = FC[c][Math.max(0, FC[Math.max(0, de)].indexOf(formaDe(i))) % FC[c].length]; i.classe = veste(c); if (i.nome && !i.pod) i.nome = i.nome.replace(antes, nomeBase(i)) }
  for (const i of [...h.itens, ...h.bau, ...Object.values(h.equip), ...Object.values(h.mq || {}).flatMap(m => Object.values(m))]) troca(i)
}
// Herois antigos ganham os campos novos sem perder nada: pontos de habilidade voltam para redistribuir.
export function atualizar(h) {
  h.mat ||= {}; h.npcs ||= {}; h.hist ||= 0; h.mis ||= []; h.rec ||= {}; h.seg ||= {}; h.reg ||= {}; h.itens ||= []; h.equip ||= {}
  if (h.v !== 3) { h.hab = { 0: 1 }; h.atalhos = [0]; h.v = 3; if ((h.andar || 1) > 1) { h.npcs.ferreiro = 1; h.hist = 1 } h.mudou3 = 1 }
  h.hab ||= {}; h.cls ||= [h.classe]
  if (!h.esp) { // v4: habilidades passam a ter numero unico (classe * 27 + posicao) e as arvores abrem uma de cada vez
    const b = h.classe * 27, n = {}; for (const k in h.hab) n[b + +k] = h.hab[k]; h.hab = n; h.atalhos = (h.atalhos || []).map(i => i == null ? null : b + i)
    h.esp = { [h.classe]: [0, 1, 2].filter(e => naArvore(h, h.classe, e) > 0).sort((x, y) => naArvore(h, h.classe, y) - naArvore(h, h.classe, x)) }
  }
  if (!h.leg && (h.cls.length !== 1 || h.cls[0] !== h.classe)) consertaClasse(h)
  h.bau ||= []; h.mq ||= {}; h.arm ||= {}; h.setv ||= {}; if (h.grade32 !== 1) { h.grade32 = 1; for (const i of [...h.itens, ...h.bau, ...Object.values(h.equip)]) arrumaGrade(i); delete h.loja }
  h.luz ||= {}; h.pets ||= {}; if (!h.pets.raposa) { if (!Object.keys(h.pets).length) h.pet = 'raposa'; h.pets.raposa = 1; h.petNovo = 1 } /* a primeira companheira ja vem junto */; h.torre ||= { s: 0, d: 0 }; h.trof ||= {}; h.horta ||= []; h.ss ??= 1
  if (!h.trofOk) { h.trofOk = 1; for (const [k, m] of Object.entries({ rei: 'coroa', matriarca: 'coracao', colosso: 'nucleo', ceifador: 'foice', guardiao: 'mascara' })) if (h.mat[m] || (h.hist || 0) > HISTORIA.findIndex(s => s.a === k)) h.trof[k] = 1; for (const e of Object.keys(SETS)) if (setInteiro(h) === e) h.setv[e] = 1 }
  h.pt ??= Math.max(h.nivel, gastos(h)); if (h.custo30 !== 1) { h.custo30 = 1; if (gastos(h) > h.pt) { refazer(h); h.mudou30 = 1 } } // habilidades ficaram mais caras: quem passou da conta recebe tudo de volta
  if (h.provaV !== 1) { h.provaV = 1; if (h.prova && !h.prova.sub) delete h.prova; for (const c in h.esp) if (h.esp[c].length > 1) { h.esp[c] = [h.esp[c].slice().sort((x, y) => naArvore(h, c, y) - naArvore(h, c, x))[0]]; h.mudou31 = 1 } } // missoes novas: arvores extras pedem a missao; o que ja foi aprendido continua valendo
  h.aut = { ...autPadrao(h.ss === 0 ? 0 : 1), ...h.aut }; h.ss ||= 1; arrumaBarras(h) // carga desligada antes vira "manual"
  if (!h.espN) { h.espN = {}; for (const i in h.hab) if (h.hab[i] && habDe(+i)?.k === 'summon') h.espN[i] = { n: Math.max(1, Math.floor(tetoEsp(h) / 2)), x: 0 } } // quem ja invocava comeca com o espirito na metade do seu nivel
  if (!h.espN.g) h.espN = { g: Object.values(h.espN).reduce((a, b) => b.n > a.n || b.n === a.n && b.x > a.x ? b : a, { n: 1, x: 0 }) } // um nivel so para todos: vale o do mais forte
  if (!h.barras44) { h.barras44 = 1; for (const b of h.barras) b.forEach((i, k) => { if (eBuff(i)) b[k] = null }) } return h
}
// ---- habilidades: numero unico = classe * 27 + arvore * 9 + posicao
export const habDe = i => HAB[Math.floor(i / 27)]?.[i % 27]
// Tres barras de habilidades. h.atalhos e sempre a que esta na tela; h.barras guarda as tres e h.barra diz qual e.
export const itemDe = (h, v) => { const id = String(v).slice(3); return [...(h.itens || []), ...Object.values(h.equip || {}), ...(h.bau || [])].find(i => i?.id === id) }
const cabe = (h, v) => typeof v === 'number' ? habDe(v)?.a && h.hab[v] : typeof v === 'string' && ((/^(poc|ss1|ss2|mapa)$/.test(v) || ELIXIRES[v]) || v.startsWith('eq:') && itemDe(h, v))
const limpaBarra = (h, b) => Array.from({ length: ATALHOS }, (_, k) => cabe(h, b?.[k]) ? b[k] : null)
export function arrumaBarras(h) { h.barra = Math.min(BARRAS - 1, Math.max(0, h.barra | 0)); const v = h.barras || []; h.barras = Array.from({ length: BARRAS }, (_, n) => limpaBarra(h, n === h.barra ? h.atalhos : v[n])); h.atalhos = h.barras[h.barra]; return h }
export function mudaBarra(h, n) { arrumaBarras(h); h.barra = (n + BARRAS) % BARRAS; h.atalhos = h.barras[h.barra]; return h.barra }
// Buffs ficam no botao proprio, fora das barras
export const eBuff = i => i != null && /^(buff|benc|barreira|uivo)$/.test(habDe(i)?.k), buffsDe = h => Object.keys(h.hab || {}).map(Number).filter(i => h.hab[i] && habDe(i)?.a && eBuff(i)).sort((a, b) => a - b), autPadrao = ss => ({ po: 0, pct: 50, ss, bu: 0, fora: {}, el: 0, foraE: {} })
// subir custa cada vez mais e pede nivel do heroi: linha 1, 2, 3 e suprema
export const custoRank = (i, n) => [1, 1, 2, 2, 3][n] * (i % 9 === 8 ? 2 : 1)
export const nivelPede = (i, n) => (i % 9 === 8 ? 30 : [1, 8, 18][LUGAR[i % 9][1]]) + n * 4
export const gastos = h => { let s = 0; for (const i in h.hab || {}) for (let n = 0; n < h.hab[i]; n++) s += custoRank(+i, n); return s }
export const classeAtiva = h => FORMAS[formaDe(h.equip?.arma || { classe: h.classe })].c
export const serve = (h, i) => i.classe < 0 || (h.cls || [h.classe]).some(c => veste(c) === i.classe)
export const completa = (h, c, e) => { for (let k = 0; k < 9; k++) if (!rank(h, c * 27 + e * 9 + k)) return false; return true }
// Estado de uma arvore: 'aberta'; 'livre' (a primeira da classe, a escolha); 'prova' (ja pode pegar a missao); 'trancada'
export const PEDE_PROVA = [[20, 12], [40, 28]] // 2a e 3a arvore: nivel do heroi e niveis de habilidade ja aprendidos na classe
export const faltaProva = (h, c) => { const [nv, n] = PEDE_PROVA[Math.min(1, (h.esp[c] || []).length - 1)] || [0, 0], t = [0, 1, 2].reduce((s, e) => s + naArvore(h, c, e), 0), f = []; if (h.nivel + (h.leg || 0) * 100 < nv) f.push(`Chegar ao nível ${nv} (está no ${h.nivel})`); if (t < n) f.push(`Ter ${n} níveis de habilidade em ${CLASSES[c].nome} (tem ${t})`); return f }
export function estadoArvore(h, c, e) { const ab = h.esp[c] || []; return ab.includes(e) ? 'aberta' : !ab.length ? 'livre' : faltaProva(h, c).length ? 'trancada' : 'prova' }
const CHEFE_ANDAR = { rei: 3, matriarca: 6, colosso: 9, ceifador: 12, guardiao: 15 }
// arena da provacao: uma por especializacao, com o tema dela. zona = PROVA + classe * 3 + especializacao
export const PROVA = 960, eProva = z => z >= PROVA && z < PROVA + 12, TEMA_PROVA = [[2, 4, 0], [0, 1, 3], [2, 3, 4], [1, 4, 0]]
export const nomeProva = z => 'Provação: ' + ESPEC[Math.floor((z - PROVA) / 3)][(z - PROVA) % 3].titulo
// Missao que abre a 2a e a 3a arvore: tres etapas, a ultima e a arena
export function novaProva(h, c, e) {
  const seg = (h.esp[c] || []).length < 2, ch = seg ? 'matriarca' : 'ceifador', E = ESPEC[c][e]
  return h.prova = { c, e, seg: seg ? 1 : 0, nome: `O caminho: ${E.titulo}`, o: [{ t: 'elite', a: '*', n: seg ? 8 : 15, p: 0, d: `Prove a sua força: derrote ${seg ? 8 : 15} monstros de elite` }, { t: 'mata', a: ch, n: 1, p: 0, d: `Traga o selo do mestre: derrote ${MONSTROS[ch].nome} (andar ${CHEFE_ANDAR[ch]})` }, { t: 'arena', a: PROVA + c * 3 + e, n: 1, p: 0, d: `Vença a arena: ${seg ? 3 : 4} ondas e um chefe, sem cair` }] }
}
export const arenaAberta = h => !!h.prova?.o[2] && h.prova.o[2].t === 'arena' && h.prova.o[0].p >= h.prova.o[0].n && h.prova.o[1].p >= h.prova.o[1].n
export const provaPronta = h => !!h.prova && h.prova.o.every(o => o.p >= o.n)
export function concluirProva(h) { const p = h.prova; if (!provaPronta(h)) return false; if (p.sub) h.subOk = 1; else (h.esp[p.c] ||= []).push(p.e); delete h.prova; return true }
export const MAX_SUB = 2
export const mestre = h => h.cls.every(c => [0, 1, 2].every(e => completa(h, c, e)))
// subclasse: nivel 100 com todas as arvores completas. Faltas listadas para a tela.
export function faltaRenascer(h) { const f = []; if (h.cls.length > MAX_SUB) return ['Você já domina três classes.']; if (h.nivel < NIVEL_MAX) f.push(`Chegar ao nível ${NIVEL_MAX} (está no ${h.nivel})`); for (const c of h.cls) for (const e of [0, 1, 2]) if (!completa(h, c, e)) f.push(`Aprender todas as habilidades de ${ESPEC[c][e].nome}`); return f }
export function provaSub(h) { return h.prova = { sub: 1, nome: 'Prova do Renascimento', o: [{ t: 'mata', a: 'guardiao', n: 3, p: 0, d: 'Derrote 3 vezes o Guardião Solar (andar 15)' }, { t: 'elite', a: '*', n: 30, p: 0, d: 'Derrote 30 monstros de elite' }] } }
export function renascer(h, c) { if (faltaRenascer(h).length || !h.subOk || h.cls.includes(c)) return false; delete h.subOk; h.cls.push(c); h.esp[c] = []; h.leg = (h.leg || 0) + 1; h.nivel = 1; h.xp = 0; return true }
// conjunto em destaque no desafio da semana: da grade certa para o nivel do heroi
export const nivelPeca = h => Math.max(1, Math.round((h.nivel + (h.leg || 0) * 100 - 2) / 2.9) + 1)
export const setDaSemana = (h, n) => { const g = Math.min(5, gradeDoNivel(nivelPeca(h))), l = Object.keys(SETS).filter(k => gradeEst(k) === g); return l[n % l.length] }
export const COMBOS = [
  { nome: 'Estilhaço', a: 'Congelado', b: 'golpe de guerreiro ou de arqueiro', d: 'O gelo explode e fere todos em volta.', cor: '#9fe8ff', q: ['Criomante, Sombra', 'qualquer golpe físico'] },
  { nome: 'Explosão tóxica', a: 'Envenenado', b: 'fogo', d: 'O veneno pega fogo numa explosão grande.', cor: '#b8ff5a', q: ['Guardião, Névoa pestilenta', 'Piromante, Berserker, arma de fogo'] },
  { nome: 'Choque térmico', a: 'Queimando', b: 'gelo', d: 'O vapor fere em área e deixa fracos e lentos.', cor: '#ffc8a0', q: ['Piromante, Flecha explosiva', 'Criomante, Flecha de gelo, arma de gelo'] },
  { nome: 'Condução', a: 'Molhado ou congelado', b: 'raio', d: 'O raio salta entre vários e atordoa.', cor: '#ffe54a', q: ['Onda gigante, arma de água, gelo', 'Arcanista, Mestre de Armas, arma de raio'] },
  { nome: 'Golpe letal', a: 'Atordoado', b: 'flecha ou sombra', d: 'Muito mais dano num alvo só.', cor: '#ff6a8a', q: ['Marreta, Paladino, Correntes', 'Arqueiro, Sombra, Bruxo'] },
  { nome: 'Purificação', a: 'Amaldiçoado', b: 'luz', d: 'A maldição vira cura para a dupla.', cor: '#ffe9a0', q: ['Bruxo, aves do Evocador', 'Paladino, Abençoador, arma de luz'] },
]
export const LEGADO = 30 // cada renascimento vale esses niveis de vida e dano
export const rank = (h, i) => h.hab?.[i] || 0
export const pontos = h => (h.pt ?? h.nivel) - gastos(h)
export const naArvore = (h, c, e) => { let s = 0; for (let i = 0; i < 9; i++) s += rank(h, c * 27 + e * 9 + i); return s }
export const especDe = (h, c = h.classe) => { const l = [0, 1, 2].map(e => naArvore(h, c, e)), m = Math.max(...l); return m > 1 ? l.indexOf(m) : -1 }
export const titulo = h => { const e = especDe(h), t = e < 0 ? CLASSES[h.classe].nome : ESPEC[h.classe][e].titulo; return h.cls?.length > 1 ? t + ' · ' + h.cls.slice(1).map(c => CLASSES[c].nome).join(' · ') : t }
export function conjunto(h) { const c = {}; for (const i of Object.values(h.equip)) if (i?.set) c[i.set] = (c[i.set] || 0) + 1; return c }
export const setInteiro = h => { const s = h.equip.elmo?.set; return s && PECAS_SET.every(p => h.equip[p]?.set === s) ? s : null }
// Resumo do visual, enviado aos outros aparelhos
// o visual vem da linha: as 5 roupas iguais bastam, em qualquer raridade. Os bonus continuam so das pecas de conjunto e miticas (i.set)
export const linhaInteira = h => { const e = h.equip.elmo?.est; return e && SETS[e] && PECAS_SET.every(p => h.equip[p]?.est === e) ? e : null }
// menor encanto das 5 roupas, quando todas passaram de +16: acende o campo celestial em volta do heroi
export const setCeu = h => { const m = Math.min(...PECAS_SET.map(p => h.equip[p]?.mais || 0)); return m >= MAX_MAIS ? m : 0 }
// campo celestial em combate: por pulso (1 s), parte do seu dano em quem encosta. A dupla ganha o laco celestial perto um do outro
export const RAIO_CEU = 3.2, danoCeu = n => .2 + (n - MAX_MAIS) * .05, lacoCeu = (eu, par) => { const n = (eu ? 1 : 0) + (par ? 1 : 0); return n > 1 ? { danoP: .15, dureza: .1 } : n ? { danoP: .08, dureza: .06 } : null }
export const visual = h => { const a = h.equip.arma; return { k: h.classe === 3 ? 3 : 0, p: h.pet || 0, f: formaDe(a || { classe: h.classe }), e: a?.est || 'base', q: a?.q || 0, m: a?.mais || 0, a: setCeu(h), l: a?.el ? [a.el.t, a.el.n] : 0, s: h.semSkin ? 0 : linhaInteira(h) || 0, c: h.equip.capa ? h.equip.capa.est || 'base' : 0 } }
export function atributos(h, bs = []) {
  const c = CLASSES[h.classe], nb = h.nivel - 1 + (h.leg || 0) * LEGADO, s = { vida: c.vida + c.porNivel * nb, dano: c.dano + c.danoNivel * nb, defesa: 0, crit: 8 + (c.crit || 0), critD: 1.8 + (c.critD || 0), vel: 0, velAtq: 0, recarga: 0, roubo: 0, evasao: 0, queima: 0, perfura: 0, dureza: 0, regen: 0, area: 0, folego: 0, congela: 0, elem: 0, danoP: 0, vidaP: 0, esqP: 0, inv: 0, invT: 0, benT: 0 }
  const soma = (o, k = 1) => { for (const e in o) s[e] = (s[e] || 0) + o[e] * k }
  for (const i of Object.values(h.equip)) if (i) { s[TIPOS[i.tipo].attr] += valorItem(i); for (const [e, v] of i.extra || []) s[e] += v; if (i.pod) soma(i.pod) }
  for (const [e, n] of Object.entries(conjunto(h))) for (const k in SETS[e].b) if (n >= +k) soma(SETS[e].b[k])
  for (const i in h.hab) { const x = habDe(+i); if (x && !x.a && h.hab[i]) soma(x.p, passivaDe(h.hab[i])) } for (const b of bs) soma(b); if (PETS[h.pet]) soma(PETS[h.pet].b)
  { const nc = Math.floor(Object.keys(h.cor || {}).length / 4); s.vida += nc * 40; s.danoP += nc * .03 }
  const f = FORMAS[formaDe(h.equip.arma || { classe: h.classe })]; s.forma = f; s.vida = Math.round(s.vida * (1 + s.vidaP)); s.dano = Math.round(s.dano * (1 + s.danoP) * f.dano); s.defesa = Math.round(s.defesa)
  s.esquiva = Math.max(.45, 1.1 - s.esqP); s.recarga = Math.min(55, s.recarga); s.vel = Math.min(60, s.vel); s.crit = Math.min(75, Math.round(s.crit)); s.roubo = Math.min(15, s.roubo); s.dureza = Math.min(.6, s.dureza); s.evasao = Math.min(.45, s.evasao); s.ritmo = f.vel * (1 + Math.min(80, s.velAtq) / 100); s.el = h.equip.arma?.el || null; return s
}
// ================ HABILIDADES: 3 especializacoes de 9 por classe. indice = especializacao * 9 + posicao
export const ESPEC = [
  [{ nome: 'Berserker', titulo: 'Berserker', d: 'Dano bruto, fogo e roubo de vida.', el: 'fogo' }, { nome: 'Paladino', titulo: 'Paladino', d: 'Luz, cura e proteção para a dupla.', el: 'luz' }, { nome: 'Mestre de Armas', titulo: 'Mestre de Armas', d: 'Vento, raio e pedra, com muita mobilidade.', el: 'vento' }],
  [{ nome: 'Atirador', titulo: 'Atirador', d: 'Tiros fortes de longe e explosões.', el: 'fisico' }, { nome: 'Guardião', titulo: 'Guardião do Bosque', d: 'Veneno, raízes, cura e espíritos.', el: 'natureza' }, { nome: 'Sombra', titulo: 'Sombra', d: 'Gelo, adagas e golpes críticos.', el: 'sombra' }],
  [{ nome: 'Piromante', titulo: 'Piromante', d: 'Fogo em área que continua queimando.', el: 'fogo' }, { nome: 'Criomante', titulo: 'Criomante', d: 'Gelo e água que controlam o campo.', el: 'gelo' }, { nome: 'Arcanista', titulo: 'Arcanista', d: 'Raios, teleporte e magia pura.', el: 'arcano' }],
  [{ nome: 'Invocação', titulo: 'Invocador', d: 'Um espírito ao seu lado. Escolha pelo momento: lobo, fogo-fátuo, golem ou aves.', el: 'natureza' }, { nome: 'Bênçãos', titulo: 'Abençoador', d: 'Força, velocidade, proteção e cura para toda a dupla.', el: 'luz' }, { nome: 'Maldições', titulo: 'Bruxo', d: 'Deixa os monstros fracos, lentos e mais fáceis de ferir.', el: 'sombra' }],
]
export const MAX_RANK = 5, LINHA_PTS = [0, 4, 9], ULT_PTS = 14
// posicao na arvore e habilidade anterior, iguais para todas
export const LUGAR = [[0, 0, null], [1, 0, null], [2, 0, null], [0, 1, 0], [1, 1, 1], [2, 1, 2], [0, 2, 3], [2, 2, 5], [1, 2, 4]]
const pc = v => Math.round(v * 100) + '%', S = v => v.toFixed(1).replace('.0', '') + ' s'
// Forca dos monstros por nivel. Cresce junto com o que o heroi ganha de nivel, equipamento e habilidade (sim/luta.mjs confere). dif: 0 tranquilo, 1 normal, 2 dificil
export const DIFS = [{ livre: 1, nome: 'Tranquilo', vida: .5, dano: .55, premio: .85 }, { nome: 'Normal', vida: 1, dano: 1, premio: 1 }, { nome: 'Difícil', vida: 1.5, dano: 1.35, premio: 1.35 }]
// experiencia: monstro fraco demais para o seu nivel quase nao ensina; mais forte ensina mais
export const nivelEsperado = nivelMon => 2 + 2.9 * nivelMon
// andares baixos acompanham o heroi forte (menos no Tranquilo)
export const nivelMinimo = nh => Math.round((nh - 2) / 2.9 * .85)
export const aprende = (meu, nivelMon) => Math.max(.1, Math.min(1.3, (nivelEsperado(nivelMon) / Math.max(1, meu)) ** 1.6))
export function forcaMonstro(b, nivel, tipo) {
  const n = Math.max(0, nivel - 1), ch = b.chefe
  return { vida: (ch ? 1.15 + .18 * n + .165 * n ** 2 : 2.3 + .55 * n + .47 * n ** 1.95) * (tipo === 'tita' ? 9 : tipo ? 2.6 : 1), dano: (ch ? 1.5 + .1 * n + .11 * n ** 2 : 1.7 + .25 * n + .165 * n ** 2) * (tipo === 'tita' ? 1.7 : tipo ? 1.5 : 1) }
}
const TX_ST = o => [o.fogo && 'queima', o.gelo && `congela por ${S(o.gelo)}`, o.tonto && `atordoa por ${S(o.tonto)}`, o.veneno && 'envenena', o.puxa && 'puxa os monstros', o.fraco && `enfraquece por ${S(o.fraco)} (menos 30% de dano)`, o.lento && `deixa lento por ${S(o.lento)}`].filter(Boolean).join(' e ')
const DESC = {
  giro: 'em volta', area: 'em área no alvo', cone: 'na frente', linha: 'e atravessa tudo', leque: 'em cada disparo', cadeia: 'saltando entre monstros', alvos: 'em vários alvos', zona: 'a cada golpe, por', recuo: 'em cada disparo', inv: 'em tudo no caminho', tele: 'onde você surge',
}
// ---- Espiritos que evoluem: todos dividem o mesmo nivel (h.espN.g = { n, x }), que sobe com os monstros que caem com qualquer um deles em campo e nunca passa do nivel do heroi
export const NIV_FORMA = [1, 10, 30, 60], formaEsp = n => NIV_FORMA.findLastIndex(k => n >= k), forcaEsp = n => (1 + .003 * (n - 1)) * (1 + .08 * formaEsp(n))
export const ESPIRITOS = {
  lobo: { f: ['Lobo espectral', 'Lobo da Névoa', 'Lobo Alfa', 'Lobo da Aurora'], dom: 'as mordidas acertam muito mais críticos' },
  fatuo: { f: ['Fogo-fátuo', 'Chama Errante', 'Chama Rubra', 'Pequeno Sol'], dom: 'a explosão alcança bem mais longe' },
  golem: { f: ['Golem guardião', 'Golem de Safira', 'Golem de Ametista', 'Golem Ancestral'], dom: 'as pancadas atordoam por um instante' },
  ave: { f: ['Bando de espíritos', 'Falcões do Vento', 'Águias Reais', 'Fênix da Alvorada'], dom: 'as bicadas deixam o alvo lento' },
  dragao: { f: ['Dragão ancestral', 'Dragão da Tormenta', 'Dragão Imperial', 'Dragão Celeste'], dom: 'o sopro alcança uma área 25% maior' },
}
export const tetoEsp = h => Math.min(NIVEL_MAX, h.nivel + (h.leg || 0) * LEGADO), espDe = h => h.espN?.g || { n: 1, x: 0 }
export const donsEsp = (t, n) => [[30, ESPIRITOS[t].dom], [60, 'ataca 25% mais rápido']].map(([k, d]) => [k, d, n >= k])
export function ganhaEsp(h, v) { // devolve quantos niveis subiu
  const e = (h.espN ||= {}).g ||= { n: 1, x: 0 }, T = tetoEsp(h); let up = 0; if (e.n >= T) { e.x = 0; return 0 } e.x += v; while (e.n < T && e.x >= xpPara(e.n)) { e.x -= xpPara(e.n); e.n++; up++ } if (e.n >= T) e.x = 0; return up
}
// corpo de luta do espirito no nivel n: os dons mudam alcance, efeito e ritmo
// todos batem em area: o alvo leva o golpe cheio e quem esta em volta, a parte de AREA_ESP
export const AREA_ESP = { lobo: [2.4, .6], fatuo: [2, .6], golem: [2.8, 1], ave: [1.9, .5], dragao: [0, 1] }
export function lutaEsp(u, n) { const f = formaEsp(n), [ra, sp] = AREA_ESP[u.t], o = { ...u, r: Math.max(u.r || 0, ra), sp, st: { ...u.st } }; if (f > 1) { if (u.t === 'lobo') o.crit = .2; if (u.t === 'fatuo') o.r = 2.8; if (u.t === 'golem') o.st.tonto = .6; if (u.t === 'ave') o.st.lento = 1.5; if (u.t === 'dragao') o.r = u.r * 1.25 } if (f > 2) o.ritmo = u.ritmo * .8; return o }
// Habilidade ativa: o nivel 1 ja bate bem mais que o ataque comum e cada ponto pesa. mm = [base, por nivel] ja reequilibrado.
const A = (nome, k, el, espera, m, o = {}) => { const mm = [m[0] * .9, m[0] * .28]; m = mm; return { nome, a: true, k, el, espera, m, ...o, d: n => o.txt ? o.txt(n, pc(m[0] + m[1] * n)) : `Causa ${pc(m[0] + m[1] * n)} do dano ${DESC[k]}${k === 'zona' ? ' ' + S(o.t) : ''}.${TX_ST(o.st || {}) ? ' ' + TX_ST(o.st).replace(/^./, c => c.toUpperCase()) + '.' : ''}` } }
const P = (nome, p, txt) => ({ nome, p, d: n => txt(n) })
const B = (nome, el, espera, chave, t, f, txt, o = {}) => ({ nome, a: true, k: 'buff', el, espera, chave, t, f, d: txt, ...o })
// bencao para a dupla (N) e invocacao de espirito (E)
const N = (nome, el, espera, chave, t, f, txt, o = {}) => ({ nome, a: true, k: 'benc', el, espera, chave, t, f, d: txt, ...o })
const E = (nome, el, espera, m, t, u, txt, o = {}) => { const mm = [m[0] * .9, m[0] * .28]; return { nome, a: true, k: 'summon', el, espera, m: mm, t, u, ...o, d: n => txt(pc(mm[0] + mm[1] * n)) } }
// marcos: nivel 3 recarrega mais rapido; nivel 5 alcanca mais (ou dura mais); passiva no nivel 5 vale por 6
const DURA = /^(buff|benc|summon)$/
export const recargaDe = (s, n) => s.espera * (n >= 5 && !s.m && !DURA.test(s.k) ? .7 : n >= 3 ? .85 : 1), areaDe = n => n >= 5 ? 20 : 0, passivaDe = n => n >= 5 ? 6 : n
export const marcos = s => s.a ? ['Nível 3: recarga 15% menor', s.k === 'summon' && !s.t ? 'Nível 5: espírito com 30% mais vida' : DURA.test(s.k) ? 'Nível 5: dura 30% mais' : s.m ? 'Nível 5: área 20% maior' : 'Nível 5: recarga 30% menor'] : ['Nível 5: vale por 6 níveis']
export const HAB = [[
  // Berserker
  A('Giro de fogo', 'giro', 'fogo', 5, [1.8, .2], { r: 3.8 }), A('Salto esmagador', 'salto', 'fisico', 9, [2.2, .35], { r: 3.6, st: { tonto: 1.2 }, txt: (n, v) => `Salta no alvo e causa ${v} do dano em área. Atordoa por 1,2 s.` }), B('Fúria', 'fogo', 18, 'furia', 8, n => ({ danoP: .22 + n * .06, velAtq: 10 + n * 3 }), n => `Por 8 s, mais ${pc(.22 + n * .06)} de dano e ${10 + n * 3}% de velocidade de ataque.`),
  P('Força', { danoP: .05 }, n => `Mais ${n * 5}% de dano.`), A('Golpe sangrento', 'cone', 'fogo', 6, [2, .3], { r: 4.6, ang: 1.1, cura: .06, txt: (n, v) => `Corte largo na frente: ${v} do dano e cura 6% da vida ao acertar.` }), P('Sede de sangue', { roubo: 1.2 }, n => `Rouba ${(n * 1.2).toFixed(1)}% do dano como vida.`),
  A('Tornado de lâminas', 'zona', 'fogo', 15, [.7, .1], { r: 3.4, t: 5, tick: .35, segue: 1, txt: (n, v) => `Lâminas giram com você por 5 s: ${v} do dano a cada golpe.` }), P('Olho vermelho', { crit: 3, critD: .06 }, n => `Mais ${n * 3}% de crítico, que bate mais forte.`), B('Avatar da fúria', 'fogo', 45, 'avatar', 12, n => ({ danoP: .4 + n * .1, dureza: .2, area: 25, roubo: 3 }), n => `Por 12 s vira um demônio: mais ${pc(.4 + n * .1)} de dano, área maior, resistência e roubo de vida.`, { ult: 1 }),
  // Paladino
  A('Golpe sagrado', 'cone', 'luz', 4.5, [1.7, .25], { r: 4.2, ang: 1 }), P('Pele de ferro', { dureza: .035 }, n => `Recebe ${(n * 3.5).toFixed(1)}% menos dano.`), { nome: 'Bênção', a: true, k: 'cura', el: 'luz', espera: 14, q: n => .18 + n * .05, d: n => `Cura ${pc(.18 + n * .05)} da vida de toda a dupla.` },
  A('Martelo dos céus', 'area', 'luz', 9, [2.6, .4], { r: 3.4, atraso: .55, st: { tonto: 1 } }), { nome: 'Escudo sagrado', a: true, k: 'barreira', el: 'luz', espera: 18, q: n => .2 + n * .06, d: n => `Escudo que absorve ${pc(.2 + n * .06)} da vida, na dupla.` }, P('Vitalidade', { vidaP: .06 }, n => `Mais ${n * 6}% de vida.`),
  A('Julgamento', 'chuva', 'luz', 14, [1.5, .25], { r: 6, n: 7, t: 1.6, rr: 2, txt: (n, v) => `Pilares de luz caem em volta: ${v} do dano cada.` }), P('Aura de luz', { regen: .5, defesa: 3 }, n => `Recupera ${(n * .5).toFixed(1)}% da vida por segundo e ganha defesa.`), A('Espada celestial', 'area', 'luz', 40, [7, 1.2], { r: 6.5, atraso: 1, st: { tonto: 2.5 }, ult: 1 }),
  // Mestre de Armas
  A('Golpe sísmico', 'frente', 'fisico', 7, [2, .3], { r: 3.5, dist: 2.4, st: { tonto: 1.2 }, txt: (n, v) => `Racha o chão à frente: ${v} do dano e atordoa.` }), A('Lâmina de vento', 'linha', 'vento', 6, [1.7, .3], { c: 12, l: 1.5, dur: .45 }), P('Mãos rápidas', { velAtq: 5 }, n => `Ataca ${n * 5}% mais rápido.`),
  A('Investida', 'inv', 'vento', 7, [1.6, .3], { c: 7, l: 1.4, st: { tonto: .6 }, txt: (n, v) => `Avança 7 m causando ${v} do dano. Nada te acerta no caminho.` }), A('Corrente de raios', 'cadeia', 'raio', 8, [1.5, .25], { n: 4 }), P('Fôlego', { folego: 12, vel: 2, esqP: .06 }, n => `Corre por mais tempo e esquiva mais vezes (nível ${n}).`),
  A('Muralha de pedra', 'linha', 'fisico', 11, [2.1, .35], { c: 11, l: 1.8, dur: .5, st: { tonto: 1.5 }, fx: 'pedra' }), P('Lâmina elemental', { elem: .12, danoP: .02 }, n => `O elemento da sua arma causa mais ${n * 12}% de dano.`), A('Tempestade de espadas', 'chuva', 'vento', 38, [1.8, .3], { r: 7, n: 16, t: 3, rr: 2.2, ult: 1, txt: (n, v) => `Chovem espadas por 3 s: ${v} do dano cada.` }),
], [
  // Atirador
  A('Chuva de flechas', 'alvos', 'fisico', 6, [1.3, .18], { n: 5, r: 12 }), A('Tiro perfurante', 'linha', 'fisico', 5, [1.7, .28], { c: 14, l: 1, dur: .35 }), P('Mira certeira', { crit: 3.5 }, n => `Mais ${n * 3.5}% de crítico.`),
  A('Flecha explosiva', 'area', 'fogo', 8, [2, .35], { r: 3.2, tiro: 26, st: { fogo: 2 } }), A('Disparo em leque', 'leque', 'fisico', 6, [1.1, .18], { n: 5, abre: .2, c: 10 }), P('Cordas firmes', { danoP: .05 }, n => `Mais ${n * 5}% de dano.`),
  A('Tiro carregado', 'linha', 'raio', 13, [3.6, .6], { c: 17, l: 1.8, dur: .3, st: { tonto: 1 } }), P('Perfuração', { perfura: 1, danoP: .02 }, n => `A flecha comum atravessa e causa ${pc(.4 + n * .1)} em quem está atrás.`), A('Flecha do dragão', 'linha', 'fogo', 40, [7, 1.1], { c: 20, l: 3, dur: .8, st: { fogo: 5 }, ult: 1, fx: 'dragao' }),
  // Guardiao do Bosque
  A('Flecha venenosa', 'zona', 'natureza', 9, [.45, .08], { r: 3.4, t: 5, tick: .5, tiro: 26, st: { veneno: 1 } }), P('Pés ligeiros', { vel: 4, folego: 6 }, n => `Mais ${n * 4}% de velocidade.`), { nome: 'Cura da floresta', a: true, k: 'cura', el: 'natureza', espera: 15, q: n => .16 + n * .05, d: n => `Cura ${pc(.16 + n * .05)} da vida de toda a dupla.` },
  A('Raízes', 'area', 'natureza', 10, [1.4, .2], { r: 4, atraso: .3, st: { gelo: 2.4 }, fx: 'raiz', txt: (n, v) => `Raízes prendem os monstros por 2,4 s e causam ${v} do dano.` }), A('Lobo espiritual', 'linha', 'natureza', 7, [2.1, .32], { c: 14, l: 1.6, dur: .55, fx: 'lobo' }), P('Pele de casca', { dureza: .03, vidaP: .04 }, n => `Recebe ${n * 3}% menos dano e tem mais ${n * 4}% de vida.`),
  A('Enxame', 'alvos', 'natureza', 9, [1.4, .22], { n: 7, r: 12, st: { veneno: 1 }, fx: 'enxame' }), P('Harmonia', { regen: .5, recarga: 2 }, n => `Recupera ${(n * .5).toFixed(1)}% da vida por segundo e recarrega ${n * 2}% mais rápido.`), A('Árvore anciã', 'zona', 'natureza', 42, [1, .16], { r: 6.5, t: 8, tick: .5, curaZ: .02, ult: 1, fx: 'arvore', st: { gelo: .3 }, txt: (n, v) => `Uma árvore sagrada nasce por 8 s: ${v} do dano a cada golpe e cura a dupla.` }),
  // Sombra
  A('Salto e tiro', 'recuo', 'sombra', 6, [1.1, .2], { n: 3, abre: .3, c: 10, txt: (n, v) => `Salta para trás e dispara 3 flechas de ${v} do dano.` }), A('Flecha de gelo', 'linha', 'gelo', 7, [1.5, .25], { c: 13, l: 1.2, dur: .4, st: { gelo: 2 } }), P('Manto sombrio', { evasao: .035, esqP: .05 }, n => `${(n * 3.5).toFixed(1)}% de chance de escapar de um golpe.`),
  A('Bomba de fumaça', 'giro', 'sombra', 12, [1.2, .2], { r: 5, st: { tonto: 2 }, fx: 'fumaca', some: 2, txt: (n, v) => `Atordoa por 2 s com ${v} do dano. Você fica intocável por 2 s.` }), A('Leque de adagas', 'cone', 'sombra', 5, [1.6, .25], { r: 6.5, ang: .9, fx: 'adagas' }), P('Golpe fatal', { critD: .14 }, n => `O crítico causa mais ${n * 14}% de dano.`),
  A('Tempestade de flechas', 'zona', 'sombra', 15, [.55, .1], { r: 4.3, t: 4.5, tick: .35, fx: 'flechas' }), P('Passo veloz', { recarga: 4, vel: 2 }, n => `Habilidades recarregam ${n * 4}% mais rápido.`), A('Chuva sombria', 'chuva', 'sombra', 38, [2, .35], { r: 7, n: 18, t: 2.6, rr: 2, ult: 1, txt: (n, v) => `Lâminas de sombra caem por toda parte: ${v} do dano cada.` }),
], [
  // Piromante
  A('Bola de fogo', 'area', 'fogo', 4, [1.9, .25], { r: 3.4, tiro: 24, st: { fogo: 2 } }), A('Onda de chamas', 'cone', 'fogo', 7, [1.8, .28], { r: 7, ang: .85, st: { fogo: 3 } }), P('Chama viva', { queima: 1 }, n => `Seus ataques queimam por 3 s, somando ${n * 12}% do dano.`),
  A('Meteoro', 'area', 'fogo', 12, [3.2, .5], { r: 4.2, atraso: .85, st: { fogo: 4 }, fx: 'meteoro' }), A('Muralha de fogo', 'muro', 'fogo', 13, [.6, .1], { c: 9, l: 1.5, t: 6, tick: .4, st: { fogo: 2 }, txt: (n, v) => `Uma parede de fogo por 6 s que os monstros não atravessam: ${v} do dano a cada golpe.` }), P('Mente ardente', { danoP: .05 }, n => `Mais ${n * 5}% de dano.`),
  A('Pilar de fogo', 'zona', 'fogo', 14, [.8, .12], { r: 3, t: 4, tick: .3, st: { fogo: 2, puxa: 1 }, fx: 'pilar' }), P('Combustão', { crit: 3, area: 3 }, n => `Mais ${n * 3}% de crítico e de área.`), A('Chuva de meteoros', 'chuva', 'fogo', 42, [2.8, .45], { r: 8, n: 12, t: 3.6, rr: 3, ult: 1, fx: 'meteoro', st: { fogo: 3 }, txt: (n, v) => `Doze meteoros caem em volta: ${v} do dano cada.` }),
  // Criomante
  A('Estaca de gelo', 'linha', 'gelo', 4, [1.6, .25], { c: 12, l: 1.1, dur: .35, st: { gelo: .8 } }), A('Nova de gelo', 'giro', 'gelo', 10, [1.4, .22], { r: 5.4, st: { gelo: 2.4 } }), P('Toque gélido', { congela: 1, danoP: .02 }, n => `Ataques comuns têm ${n * 7}% de chance de congelar.`),
  A('Onda gigante', 'linha', 'agua', 10, [2.2, .35], { c: 13, l: 3.4, dur: .8, emp: 2.4, fx: 'onda' }), { nome: 'Escudo de cristal', a: true, k: 'barreira', el: 'gelo', espera: 17, q: n => .22 + n * .06, d: n => `Escudo que absorve ${pc(.22 + n * .06)} da vida, na dupla.` }, P('Fluxo', { recarga: 4 }, n => `Habilidades recarregam ${n * 4}% mais rápido.`),
  A('Nevasca', 'zona', 'gelo', 15, [.55, .09], { r: 5.6, t: 6, tick: .4, st: { gelo: .35 }, fx: 'nevasca' }), { nome: 'Cura das águas', p: { regen: .5, vidaP: .04 }, d: n => `Recupera ${(n * .5).toFixed(1)}% da vida por segundo e tem mais ${n * 4}% de vida.` }, A('Zero absoluto', 'giro', 'gelo', 42, [6, 1], { r: 10, atraso: .7, st: { gelo: 5 }, ult: 1, fx: 'zero' }),
  // Arcanista
  A('Explosão arcana', 'area', 'arcano', 5, [2.1, .28], { r: 4.4, tiro: 24 }), A('Raio em cadeia', 'cadeia', 'raio', 6, [1.6, .25], { n: 5 }), P('Mente arcana', { danoP: .05 }, n => `Mais ${n * 5}% de dano.`),
  A('Orbe elétrica', 'orbe', 'raio', 13, [.7, .11], { r: 5, t: 6, tick: .4, txt: (n, v) => `Uma orbe dispara raios por 6 s: ${v} do dano cada.` }), A('Teleporte', 'tele', 'arcano', 8, [1.5, .25], { c: 7, r: 3.2, st: { tonto: .7 }, txt: (n, v) => `Salta 7 m no espaço e explode ao surgir: ${v} do dano.` }), P('Tempo acelerado', { recarga: 4, velAtq: 3 }, n => `Recarrega ${n * 4}% e ataca ${n * 3}% mais rápido.`),
  A('Trovoada', 'chuva', 'raio', 15, [1.6, .25], { r: 7, n: 12, t: 3.4, rr: 1.9, st: { tonto: .4 }, fx: 'trovao', txt: (n, v) => `Doze raios caem em volta: ${v} do dano cada.` }), { nome: 'Luz restauradora', a: true, k: 'cura', el: 'luz', espera: 15, q: n => .18 + n * .05, d: n => `Cura ${pc(.18 + n * .05)} da vida de toda a dupla.` }, A('Buraco negro', 'zona', 'arcano', 45, [1, .17], { r: 7, t: 5, tick: .3, ult: 1, fx: 'buraco', st: { puxa: 1 }, fim: 4 }),
], [
  // Invocacao: um espirito por vez, fica ate morrer, ser trocado ou dispensado (usar de novo). m = dano por golpe. u = o espirito
  // (q: quantos; vida: vezes a sua vida; alc: alcance; tiro: de longe; prov: chama os golpes; r: golpe em area; st: efeito)
  E('Lobo espectral', 'natureza', 10, [.85], 0, { t: 'lobo', q: 1, vida: 2, ritmo: .95, alc: 1.5, vel: 8.5 }, v => `Para caçar um alvo forte. O lobo persegue e morde: ${v} do dano, e 60% disso em quem está em volta.`), E('Fogo-fátuo', 'fogo', 10, [.7], 0, { t: 'fatuo', q: 1, vida: 1.2, ritmo: 1.1, alc: 9, vel: 6.5, tiro: 1, st: { fogo: 3 } }, v => `Para lutar de longe. A chama viva atira, e o tiro explode e queima: ${v} do dano no alvo e 60% disso em volta.`), P('Laço espiritual', { inv: 8 }, n => `Seu espírito causa ${n * 8}% mais dano e tem ${n * 8}% mais vida.`),
  E('Golem guardião', 'natureza', 10, [.6], 0, { t: 'golem', q: 1, vida: 4, ritmo: 1.6, alc: 1.7, vel: 5.4, prov: 1, r: 2.3 }, v => `Para aguentar. O golem chama os monstros e apanha no seu lugar: ${v} do dano em área.`), { nome: 'Uivo de guerra', a: true, k: 'uivo', el: 'natureza', espera: 20, t: 8, q: n => .3 + n * .08, d: n => `Por 8 s, seu espírito causa ${pc(.3 + n * .08)} mais dano e ataca 40% mais rápido. Também cura ele por inteiro.` }, P('Grimório antigo', { recarga: 4 }, n => `Habilidades recarregam ${n * 4}% mais rápido.`),
  E('Bando de espíritos', 'natureza', 10, [.27], 0, { t: 'ave', q: 3, vida: 1, ritmo: .8, alc: 1.4, vel: 9, st: { fraco: 2.5 } }, v => `Para grupos e chefes. Três aves se espalham: ${v} do dano por bicada e metade disso em volta. Quem é atingido bate 30% mais fraco.`), P('Vínculo vital', { vidaP: .04, invT: 10 }, n => `Mais ${n * 4}% de vida para você e ${n * 10}% para o seu espírito.`), E('Dragão ancestral', 'fogo', 60, [1.5], 25, { t: 'dragao', q: 1, vida: 5, ritmo: 1.2, alc: 7, vel: 7, tiro: 1, r: 3.2 }, v => `Um dragão toma o lugar do seu espírito por 25 s e cospe fogo em área: ${v} do dano por sopro. Depois o espírito volta.`, { ult: 1 }),
  // Bencaos: valem para toda a dupla
  A('Centelha de luz', 'area', 'luz', 4, [1.6, .22], { r: 3.2, tiro: 24, curaA: .03, txt: (n, v) => `Explosão de luz: ${v} do dano. Se acertar, cura 3% da vida da dupla.` }), N('Bênção da força', 'luz', 26, 'forca', 20, n => ({ danoP: .1 + n * .035 }), n => `Toda a dupla causa ${pc(.1 + n * .035)} mais dano por 20 s.`), P('Voz sagrada', { benT: 8, regen: .3 }, n => `Suas bênçãos duram ${n * 8}% mais. Recupera ${(n * .3).toFixed(1)}% da vida por segundo.`),
  N('Passos do vento', 'vento', 26, 'passos', 18, n => ({ vel: 8 + n * 2, velAtq: 8 + n * 4, folego: 30 }), n => `Toda a dupla anda ${8 + n * 2}% e ataca ${8 + n * 4}% mais rápido por 18 s.`), N('Domo dourado', 'luz', 28, 'domo', 12, n => ({ dureza: .12 + n * .03, regen: 1 }), n => `Por 12 s, toda a dupla recebe ${pc(.12 + n * .03)} menos dano e recupera 1% da vida por segundo.`), P('Mente clara', { recarga: 4 }, n => `Habilidades recarregam ${n * 4}% mais rápido.`),
  A('Círculo de cura', 'zona', 'luz', 18, [.35, .06], { r: 4.5, t: 6, tick: .5, curaZ: .022, aqui: 1, fx: 'circulo', txt: (n, v) => `Um círculo de luz por 6 s: cura a dupla dentro dele e queima monstros com ${v} do dano a cada golpe.` }), P('Aura solar', { vidaP: .05, defesa: 3 }, n => `Mais ${n * 5}% de vida e ${n * 3} de defesa.`), N('Hino dos heróis', 'luz', 48, 'hino', 15, n => ({ danoP: .2 + n * .05, velAtq: 20, crit: 10, dureza: .1, roubo: 2 }), n => `Cura 40% da vida da dupla. Por 15 s, todos causam ${pc(.2 + n * .05)} mais dano, atacam mais rápido, acertam mais críticos e resistem mais.`, { ult: 1, cura: .4 }),
  // Maldicoes
  A('Seta das trevas', 'area', 'sombra', 4, [1.7, .24], { r: 3, tiro: 26, st: { fraco: 3 } }), A('Fraqueza', 'area', 'sombra', 12, [.9, .15], { r: 5, atraso: .3, st: { fraco: 9, lento: 3 }, fx: 'praga' }), P('Mau-olhado', { danoP: .05 }, n => `Mais ${n * 5}% de dano.`),
  A('Marca da ruína', 'area', 'sombra', 14, [1, .16], { r: 4.5, atraso: .35, st: { marca: 8 }, fx: 'marca', txt: (n, v) => `Marca os monstros por 8 s: eles recebem ${15 + n * 3}% mais dano de todos. Causa ${v} do dano.` }), A('Correntes sombrias', 'area', 'sombra', 13, [1.3, .2], { r: 4.2, atraso: .3, st: { preso: 2.6, lento: 5 }, fx: 'corrente', txt: (n, v) => `Correntes prendem os monstros por 2,6 s e depois os deixam lentos. Causam ${v} do dano.` }), P('Presságio', { crit: 3, critD: .05 }, n => `Mais ${n * 3}% de crítico, que bate mais forte.`),
  A('Névoa pestilenta', 'zona', 'sombra', 15, [.45, .08], { r: 4.8, t: 6, tick: .5, fx: 'nevoa', st: { veneno: 1, fraco: 2, lento: 1.5 } }), P('Colheita de almas', { roubo: 1, inv: 4 }, n => `Rouba ${n}% do dano como vida. Seu espírito causa ${n * 4}% mais dano.`), A('Sol negro', 'giro', 'sombra', 44, [4.6, .8], { r: 9.5, atraso: .8, st: { marca: 10, fraco: 10, preso: 3 }, ult: 1, fx: 'solnegro', txt: (n, v) => `Um eclipse cobre tudo em volta: ${v} do dano, prende por 3 s e deixa os monstros fracos e marcados por 10 s.` }),
]]
export function podeSubir(h, i) { const c = Math.floor(i / 27), e = Math.floor(i % 27 / 9), k = i % 9, [, lin, req] = LUGAR[k], st = estadoArvore(h, c, e); return h.cls.includes(c) && (st === 'aberta' || st === 'livre') && rank(h, i) < MAX_RANK && pontos(h) >= custoRank(i, rank(h, i)) && h.nivel + (h.leg || 0) * 100 >= nivelPede(i, rank(h, i)) && naArvore(h, c, e) >= (k === 8 ? ULT_PTS : LINHA_PTS[lin]) && (req == null || rank(h, i - k + req) > 0) }
export function faltaPara(h, i) { const c = Math.floor(i / 27), e = Math.floor(i % 27 / 9), k = i % 9, [, lin, req] = LUGAR[k], g = k === 8 ? ULT_PTS : LINHA_PTS[lin], st = estadoArvore(h, c, e); if (st === 'trancada' || st === 'prova') return 'Cumpra a missão desta árvore para continuar.'; if (rank(h, i) >= MAX_RANK) return 'No máximo.'; if (naArvore(h, c, e) < g) return `Precisa de ${g} níveis de habilidade em ${ESPEC[c][e].nome}.`; if (h.nivel + (h.leg || 0) * 100 < nivelPede(i, rank(h, i))) return `Só no nível ${nivelPede(i, rank(h, i))} do herói.`; if (req != null && !rank(h, i - k + req)) return `Precisa de ${habDe(i - k + req).nome}.`; return pontos(h) < custoRank(i, rank(h, i)) ? `Custa ${custoRank(i, rank(h, i))} ${custoRank(i, rank(h, i)) > 1 ? 'pontos' : 'ponto'} e você tem ${Math.max(0, pontos(h))}. Cada nível do herói dá um.` : '' }
export function subirHab(h, i) { if (!podeSubir(h, i)) return false; const c = Math.floor(i / 27), e = Math.floor(i % 27 / 9); if (!(h.esp[c] || []).length) h.esp[c] = [e]; h.hab[i] = rank(h, i) + 1; if (habDe(i).a && h.hab[i] === 1 && !eBuff(i)) { arrumaBarras(h); l: for (const f of [6, ATALHOS]) for (const b of [h.atalhos, ...h.barras]) { const v = b.indexOf(null); if (v >= 0 && v < f) { b[v] = i; break l } } } return true }
export const PRECO_REFAZER = h => 30 + gastos(h) * 25
export const refazer = h => { h.hab = {}; h.atalhos = Array(ATALHOS).fill(null); delete h.barras; arrumaBarras(h) }
export const danoRecebido = (d, def) => Math.max(1, Math.round(d * 60 / (60 + def)))
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

// ================ MUNDO DE CIMA: regioes em volta do rio e segredos
export const REGIOES = { vila: { nome: 'Vila do Rio', el: null }, bosque: { nome: 'Bosque Sussurrante', nivel: 3, tab: ['planta', 'cogumelo', 'gosmaverde'], forte: 'golem', est: 'bosque', d: 'Um lago escuro e uma ilha pequena no meio.' }, praia: { nome: 'Praia do Sol', nivel: 5, tab: ['escaravelho', 'gosma', 'morcegofogo'], forte: 'golemsol', est: 'solar', d: 'Dizem que há um X enterrado na areia.' }, picos: { nome: 'Picos Gelados', nivel: 8, tab: ['gosmagelo', 'fantasmagelo', 'morcego'], forte: 'golemgelo', est: 'espectro', d: 'O vento assobia em volta de um altar.' }, queimada: { nome: 'Terra Queimada', nivel: 10, tab: ['gosmalava', 'plantafogo', 'morcegofogo'], forte: 'golemlava', est: 'magma', d: 'A lava ainda corre por baixo.' },
  pantano: { nome: 'Pântano dos Sussurros', nivel: 13, tab: ['gosmabrejo', 'plantabrejo', 'fatuo'], forte: 'golembrejo', est: 'bosque', tita: 'Raiz Velha', d: 'Além do bosque. Lagoas, luzes que fogem e uma bruxa.' }, ilhas: { nome: 'Ilhas dos Náufragos', nivel: 16, tab: ['caranguejo', 'gosmamar', 'marujo'], forte: 'golemcoral', est: 'solar', tita: 'Punho de Coral', d: 'Oito ilhas no mar do sul, ligadas por pontes e pedras.' }, cristal: { nome: 'Floresta de Cristal', nivel: 20, tab: ['gosmacristal', 'prisma', 'morcegocristal'], forte: 'golemcristal', est: 'espectro', tita: 'Coração de Prisma', d: 'Depois dos Picos, as árvores cantam.' }, ossos: { nome: 'Deserto dos Ossos', nivel: 25, tab: ['escorpiao', 'gosmaareia', 'mumia'], forte: 'golemosso', est: 'magma', tita: 'O Esquecido', d: 'Um dragão morreu aqui. O sol nunca perdoou.' } }
export const SEGREDOS = { menires: { nome: 'As pedras que cantam', d: 'Toque os quatro menires da vila na ordem da placa.' }, poco: { nome: 'O poço dos desejos', d: 'O poço aceita moedas. Quem insiste, recebe.' }, galinha: { nome: 'A galinha dourada', d: 'Ela corre muito. Encurrale.' }, xis: { nome: 'O X na areia', d: 'Algo está enterrado na Praia do Sol.' }, altares: { nome: 'Os quatro altares', d: 'Há um altar em cada região. O arco perto da igreja espera por eles.' }, ilha: { nome: 'A ilha do lago', d: 'Só se chega pulando de pedra em pedra.' }, moedas: { nome: 'As dez moedas antigas', d: 'Estão escondidas pela vila e arredores. O mural da praça dá as pistas.' }, curioso: { nome: 'Mão leve', d: 'Vasculhe todos os barris, sacos e caixotes da vila.' }, sino: { nome: 'Três badaladas', d: 'O sino da igreja acorda alguém, se tocado do jeito certo.' }, tochas: { nome: 'As tochas das ruínas', d: 'Acenda as três antes que a primeira esfrie.' }, alvo: { nome: 'Braço treinado', d: 'O alvo perto da ferraria aguenta muito treino.' },
  pescador: { nome: 'O velho do mar', d: 'Um pescador na Praia do Sol perdeu a paciência e uma chave.' }, eremita: { nome: 'A charada do eremita', d: 'Nos Picos Gelados mora alguém que só fala por enigmas.' }, mascarado: { nome: 'O mercador mascarado', d: 'Na Terra Queimada, atrás das pedras, alguém vende o que ninguém mais tem.' },
  oferta: { nome: 'A estátua faminta', d: 'No Bosque, uma estátua pede três coisas. A pedra ao lado diz quais.' }, memoria: { nome: 'O guardião da memória', d: 'Quatro colunas na Terra Queimada acendem numa ordem. Repita.' }, tambores: { nome: 'Os três tambores', d: 'Na Praia, a maré só responde ao número certo de batidas.' }, corrida: { nome: 'Pés de vento', d: 'Do marco dos Picos ao marco da Terra Queimada, sem parar.' },
  cripta: { nome: 'A Cripta do Sino', d: 'O alçapão atrás da igreja só aparece para quem acordou o sino. E tem fechadura.' }, caverna: { nome: 'A Caverna do Eremita', d: 'Quem resolve a charada ganha passagem.' }, forno: { nome: 'O Forno Esquecido', d: 'O guardião da memória vigia uma porta.' }, coracao: { nome: 'Coração de herói', d: 'Junte 8 pedaços de coração. Cada 4 viram um coração inteiro.' },
  viajante: { nome: 'Pés no mundo', d: 'Há uma pedra de viagem na praça e uma em cada região. Desperte as nove.' }, titas: { nome: 'Os quatro titãs', d: 'Um dorme em cada região de fora. Vá acompanhado, ou vá forte.' }, fatuos: { nome: 'Dança dos fogos-fátuos', d: 'No Pântano, cinco luzes fogem. Alcance todas sem parar.' }, bruxa: { nome: 'A bruxa do brejo', d: 'Ela mora no canto de baixo do Pântano e cozinha sem parar.' }, cancao: { nome: 'A canção dos cristais', d: 'Na Floresta de Cristal, o tamanho diz a ordem.' }, relogio: { nome: 'O relógio de sol', d: 'Quatro pilares no Deserto dos Ossos. A placa fala de vento, sol e mar.' }, dunas: { nome: 'O que o dragão engoliu', d: 'Cave as oito dunas do Deserto dos Ossos.' }, garrafas: { nome: 'Cinco garrafas ao mar', d: 'Cada ilha com ponte guarda uma. Juntas, elas dizem onde cavar.' }, naufrago: { nome: 'O último marujo', d: 'Nas Ilhas, alguém quer consertar uma jangada.' }, estrelas: { nome: 'As doze estrelas caídas', d: 'Caíram longe da vila, nas regiões de fora. Brilham no chão.' },
  raiz: { nome: 'A Raiz Oca', d: 'A bruxa sabe onde fica. Ela cobra.' }, porao: { nome: 'O Porão do Navio', d: 'O navio encalhou numa ilha sem ponte.' }, santuario: { nome: 'O Santuário Esquecido', d: 'Só abre para quem despertou todas as pedras de viagem.' }, coracao2: { nome: 'Coração de lenda', d: 'Junte os 16 pedaços de coração.' } }
// Dungeons secretas: zonas 901 a 903, com a forca de um andar comum (eq)
export const SECRETAS = { 901: { nome: 'Cripta do Sino', eq: 2, seg: 'cripta' }, 902: { nome: 'Caverna do Eremita', eq: 10, seg: 'caverna' }, 903: { nome: 'Forno Esquecido', eq: 8, seg: 'forno' }, 904: { nome: 'Santuário Esquecido', eq: 28, seg: 'santuario' }, 905: { nome: 'Porão do Navio', eq: 16, seg: 'porao' }, 906: { nome: 'Raiz Oca', eq: 20, seg: 'raiz' } }
export const OCULTOS = { vesper: { id: 'vesper', modelo: 'herborista', nome: 'Vésper', gen: 1, cor: '#8a6ad0', cor2: '#3a2470', ret: 5 }, pescador: { id: 'pescador', modelo: 'alquimista', nome: 'Velho Tobias', gen: 0, cor: '#3f7fb0', cor2: '#7a5a32', ret: 2 }, eremita: { id: 'eremita', modelo: 'escriba', nome: 'Eremita Anselmo', gen: 0, cor: '#c9d6e6', cor2: '#5a6a80', ret: 4 }, mascarado: { id: 'mascarado', modelo: 'mercador', nome: 'Mercador Mascarado', gen: 0, cor: '#3a2a3a', cor2: '#a02a2a', ret: 7 }, bruxa: { id: 'bruxa', modelo: 'encantadora', nome: 'Bruxa Morgana', gen: 1, cor: '#4a2f6a', cor2: '#3f7d2c', ret: 6 }, naufrago: { id: 'naufrago', modelo: 'mineradora', nome: 'Marujo Simão', gen: 0, cor: '#d8d0b8', cor2: '#3f6fb0', ret: 2 } }
export const ORDEM_MENIR = ['fogo', 'gelo', 'agua', 'raio']

export * from './aventura.js'
