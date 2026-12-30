// O que cabe na barra: numero = habilidade; 'poc', 'ss1', 'ss2', 'mapa', 'x_...' (elixires) = consumiveis; 'eq:id' = equipamento da mochila
import { ELIXIRES, habDe, itemDe, nomeItem, MATERIAIS } from './dados.js'
import { spr, sprMat, figura } from './ui.js'
export { ATALHOS, BARRAS, arrumaBarras, mudaBarra } from './dados.js'
const MAT = { ss1: 'carga', ss2: 'carga_b', mapa: 'mapa', ...Object.fromEntries(Object.keys(ELIXIRES).map(k => [k, k])) }
export function icoAtalho(h, v) { if (typeof v === 'number') return spr('hab' + Math.floor(v / 27), v % 27); if (v === 'poc') return spr('botoes', 4); if (MAT[v]) return sprMat(MAT[v]); const i = itemDe(h, v); return i ? figura(i).outerHTML : '' }
export const qtdAtalho = (h, v) => v === 'poc' ? h.pocoes : MAT[v] ? h.mat[MAT[v]] || 0 : null
export const nomeAtalho = (h, v) => typeof v === 'number' ? habDe(v).nome : v === 'poc' ? 'Poção' : MAT[v] ? MATERIAIS[MAT[v]].nome : nomeItem(itemDe(h, v))
