// Ponteiro do mouse: seta dourada (cursor de verdade do navegador, sem atraso) e um anel animado que acompanha.
// Em cima de monstro vira mira vermelha; ao clicar solta uma onda. Nada disso existe no toque nem no controle.
import { cfg, toque, quandoCfg } from './cfg.js'
const uri = (s, x, y, f) => `url("data:image/svg+xml,${encodeURIComponent(s)}") ${x} ${y}, ${f}`
export const seta = (t, a = 0) => `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 48 48"><g stroke-linejoin="round" stroke-linecap="round"><path d="M4 4 9 41 18.500 31 26 45 34 41 27 27.500 40 25z" fill="none" stroke="#fff" stroke-width="6.500" opacity=".9"/><path d="M4 4 9 41 18.500 31 26 45 34 41 27 27.500 40 25z" fill="#2a170b" stroke="#2a170b" stroke-width="4"/><path d="M4 4 9 41 21 25z" fill="${a ? '#fff3b0' : '#ffd84a'}"/><path d="M4 4 40 25 21 25z" fill="${a ? '#ffd84a' : '#f0a020'}"/><path d="M18.500 31 26 45 34 41 27 27.500 21 25z" fill="${a ? '#46d070' : '#3aa0f0'}"/><path d="M27 27.500 34 41 30 43 21 25z" fill="${a ? '#249a4a' : '#1f6fc0'}"/><path d="M6.500 8.500 10 33" stroke="#fff" stroke-width="1.800" opacity=".85" fill="none"/></g></svg>`
export const alvo = t => `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 48 48"><g fill="none" stroke-linecap="round">${[['#fff', 8, .9], ['#2a170b', 5.6, 1], ['#ff4a38', 3, 1]].map(([c, w, o]) => `<path d="M24 5v11M24 32v11M5 24h11M32 24h11" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`).join('')}</g><circle cx="24" cy="24" r="3" fill="#ffe07a" stroke="#2a170b" stroke-width="1.600"/></svg>`
export function criarPonteiro(X) { // X: { mouse, emJogo(), pad(), monstro(x, y) }
  if (toque) return { passo() {} }
  const st = document.documentElement, o = document.createElement('div'); o.id = 'ptr'; o.innerHTML = `<svg viewBox="-50 -50 100 100"><g class="pa"><circle r="34" class="e"/><circle r="34" class="c"/>${[0, 90, 180, 270].map(a => `<path d="M0-43 5-34 0-30-5-34z" transform="rotate(${a})"/>`).join('')}</g><g class="pm">${[45, 135, 225, 315].map(a => `<path d="M-9-40 0-28 9-40" transform="rotate(${a})"/>`).join('')}</g></svg>`; document.body.append(o)
  let x = -99, y = -99, dentro = 0, ui = 0, mon = 0, tk = 0
  const aplica = () => { const n = cfg.ponteiro, t = n === 2 ? 58 : 42, k = t / 48; st.classList.toggle('ptr', !!n); st.style.setProperty('--ps', n === 2 ? 1.35 : 1); if (n) { st.style.setProperty('--pn', uri(seta(t), Math.round(4 * k), Math.round(4 * k), 'auto')); st.style.setProperty('--pb', uri(seta(t, 1), Math.round(4 * k), Math.round(4 * k), 'pointer')); st.style.setProperty('--pm', uri(alvo(t), Math.round(t / 2), Math.round(t / 2), 'crosshair')) } }
  aplica(); quandoCfg(aplica)
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; dentro = 1; ui = e.target.id !== 'tela' }, { passive: true, capture: true })
  document.addEventListener('mouseleave', () => dentro = 0)
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || !cfg.ponteiro) return; const w = document.createElement('i'); w.className = 'onda' + (e.button === 2 ? ' dir' : mon && !ui ? ' ver' : ''); w.style.left = e.clientX + 'px'; w.style.top = e.clientY + 'px'; document.body.append(w); w.onanimationend = () => w.remove() }, true)
  function passo(dt) {
    const v = cfg.ponteiro && dentro && X.emJogo() && !ui && !X.pad(); if ((tk -= dt) <= 0) { tk = .06; const m = v && X.monstro(x, y) ? 1 : 0; if (m !== mon) { mon = m; st.classList.toggle('ptm', !!m); o.classList.toggle('mira', !!m) } }
    if (o.v !== v) { o.v = v; o.classList.toggle('on', !!v) } if (v) o.style.transform = `translate(${x}px,${y}px)`
  }
  return { passo }
}
