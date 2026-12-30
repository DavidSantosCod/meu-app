// Ajustes deste aparelho (tamanho da interface, camera, efeitos)
const CH = 'rpgcoop.cfg', toque = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque')
export const PADRAO = { ui: 100, botoes: 100, zoom: 100, tremor: 100, efeitos: 2, sombras: 1, estilo: 0, musica: 60, som: 80, voz: 100, feed: 1, mira: 1, alvo: 1, segue: 1, pausa: 1, ponteiro: 1, rastro: 1, livre: 1, dif: 1, lay: {} }
export const cfg = { ...PADRAO }; try { Object.assign(cfg, JSON.parse(localStorage.getItem(CH)) || {}) } catch {}
// o jogo sempre abre na imagem normal, sem filtro: o estilo escolhido vale so ate fechar
cfg.estilo = 0; try { cfg.estilo = +sessionStorage.getItem('eldoria_estilo') || 0 } catch {}
let ao = []; export const quandoCfg = f => ao.push(f)
export function aplicar() { const r = document.documentElement.style; r.setProperty('--ui', cfg.ui / 100); r.setProperty('--bt', cfg.botoes / 100); aperto(); ao.forEach(f => f()) }
export function mudar(k, v) { cfg[k] = v; if (k === 'estilo') try { sessionStorage.setItem('eldoria_estilo', v) } catch {}
  try { localStorage.setItem(CH, JSON.stringify(cfg)) } catch {} aplicar() }
export { toque }
// Janela estreita no PC: a barra de acao vai para o canto e nao cobre os menus
const aperto = () => document.body.classList.toggle('apertado', !toque && innerWidth < 84 * parseFloat(getComputedStyle(document.documentElement).fontSize)); addEventListener('resize', aperto)
