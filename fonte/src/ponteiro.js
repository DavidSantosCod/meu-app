// Ponteiro do mouse: uma espada (cursor de verdade do navegador, sem atraso); a ponta da lamina e onde clica.
// Solta po dourado ao mover, fica em brasa em cima de monstro e da um corte com faiscas no clique. Nada disso existe no toque nem no controle.
import { cfg, toque, quandoCfg } from './cfg.js'
const uri = (s, k, f) => `url("data:image/svg+xml,${encodeURIComponent(s)}") ${k} ${k}, ${f}`
const COR = { aco: ['#f4f8fc', '#a9bccb', '#dbe6ee', '#6d8191', '#3aa0f0', '#1b5fae'], ouro: ['#fffbe0', '#f0b63a', '#ffe58a', '#b87416', '#5fe07a', '#1f8a44'], brasa: ['#fff0a0', '#ff6a28', '#ffc04a', '#b81e12', '#ff5a3a', '#9c1410'] }
export const espada = (t, k = 'aco') => { const [a, b, c, d, g, h] = COR[k], lam = 'M0 0-5.200 10-4.400 36H4.400L5.200 10z', gua = 'M-14.500 33.500C-11 38-6 36.500 0 36.500S11 38 14.500 33.500C16.500 38.500 13 42.500 8 42.200L0 43-8 42.200C-13 42.500-16.500 38.500-14.500 33.500z', cabo = 'M-3 42H3L2.600 53H-2.600z'
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${t}" viewBox="0 0 48 48"><defs><linearGradient id="o" x2="0" y2="1"><stop stop-color="#ffe07a"/><stop offset="1" stop-color="#c07a18"/></linearGradient><radialGradient id="g" cx=".35" cy=".3"><stop stop-color="#fff"/><stop offset=".35" stop-color="${g}"/><stop offset="1" stop-color="${h}"/></radialGradient></defs><g transform="translate(3 3) rotate(-45) scale(.95)" stroke-linejoin="round" stroke-linecap="round"><g fill="none" stroke="#fff4d0" stroke-width="5.400" opacity=".9"><path d="${lam}"/><path d="${gua}"/><path d="${cabo}"/><circle cy="55.500" r="4"/></g><g fill="#2a170b" stroke="#2a170b" stroke-width="3.200"><path d="${lam}"/><path d="${gua}"/><path d="${cabo}"/><circle cy="55.500" r="4"/></g><path d="M0 0-5.200 10-4.400 36H0z" fill="${a}"/><path d="M0 0 5.200 10 4.400 36H0z" fill="${b}"/><path d="M0 11-1.500 13V34H1.500V13z" fill="${d}"/><path d="M0 11-1.500 13V34H0z" fill="${c}"/><path d="${cabo}" fill="#8a4a22"/><path d="M-2.900 45.500 2.800 43.600M-2.800 49 2.700 47.100M-2.600 52.300 2.600 50.500" stroke="#4a2410" stroke-width="1.300"/><path d="${gua}" fill="url(#o)"/><path d="M-13 37C-9 39.500-5 38.300 0 38.300" fill="none" stroke="#fff6c8" stroke-width="1.200"/><circle cy="39.700" r="2.300" fill="url(#g)" stroke="#6b3a10" stroke-width=".9"/><circle cy="55.500" r="4" fill="url(#o)"/><circle cy="55.500" r="2.100" fill="url(#g)" stroke="#6b3a10" stroke-width=".7"/></g></svg>` }
const EST = 'M0-10 2.200-2.200 10 0 2.200 2.200 0 10-2.200 2.200-10 0-2.200-2.200z', rn = (a, b) => a + Math.random() * (b - a)
export function criarPonteiro(X) { // X: { emJogo(), pad(), monstro(x, y) }
  if (toque) return { passo() {} }
  const st = document.documentElement, o = document.createElement('div'); o.id = 'ptr'; document.body.append(o); const calmo = matchMedia('(prefers-reduced-motion:reduce)')
  let x = -99, y = -99, ux = 0, uy = 0, dentro = 0, ui = 0, mon = 0, tk = 0, br = 0, tb = 0
  const E = () => cfg.ponteiro === 2 ? 1.35 : 1
  let feito = -1; const aplica = () => { if (feito === cfg.ponteiro) return; feito = cfg.ponteiro; const n = cfg.ponteiro, t = n === 2 ? 68 : 50, k = Math.round(3 * t / 48); st.classList.toggle('ptr', !!n); if (n) for (const [v, c, f] of [['--pn', 'aco', 'auto'], ['--pb', 'ouro', 'pointer'], ['--pm', 'brasa', 'crosshair']]) st.style.setProperty(v, uri(espada(t, c), k, f)) }
  aplica(); quandoCfg(aplica)
  // uma faisca: nasce em (a, b), anda (dx, dy) e some
  function faisca(a, b, dx, dy, tam, cor, ms) { if (o.childElementCount > 40 || calmo.matches) return; const s = document.createElement('i'); s.innerHTML = `<svg viewBox="-11 -11 22 22"><path d="${EST}" fill="${cor}" stroke="#5a2c08" stroke-width="1.7"/></svg>`; s.style.cssText = `left:${a}px;top:${b}px;width:${tam}px;height:${tam}px;margin:${-tam / 2}px`; o.append(s); const g = rn(-80, 80); s.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx * .35}px,${dy * .35}px) scale(1) rotate(${g / 2}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${dx}px,${dy}px) scale(.2) rotate(${g}deg)`, opacity: 0 }], { duration: ms, easing: 'ease-out' }).onfinish = () => s.remove() }
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; dentro = 1; ui = e.target.id !== 'tela' }, { passive: true, capture: true })
  document.addEventListener('mouseleave', () => dentro = 0)
  addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || !cfg.ponteiro) return; const v = mon && !ui, cs = v ? ['#ff8a3a', '#ffd24a'] : ['#ffc53a', '#fff0b0'], a = e.clientX, b = e.clientY, k = E()
    if (!ui && !calmo.matches) { const w = document.createElement('b'); w.innerHTML = `<svg viewBox="-40 -40 80 80"><path d="M-30 14C-24-16 2-32 30-24 8-22-14-8-30 14z" fill="${v ? '#ffb070' : '#fff0b0'}" stroke="${v ? '#a8200f' : '#a8620f'}" stroke-width="2.6" stroke-linejoin="round"/></svg>`; w.style.cssText = `left:${a}px;top:${b}px;scale:${k}`; o.append(w); const g = rn(-25, 25); w.animate([{ transform: `rotate(${g - 70}deg) scale(.5)`, opacity: 0 }, { transform: `rotate(${g}deg) scale(1)`, opacity: 1, offset: .45 }, { transform: `rotate(${g + 35}deg) scale(1.1)`, opacity: 0 }], { duration: 260, easing: 'ease-out' }).onfinish = () => w.remove() }
    for (let i = 0; i < (ui ? 4 : 6); i++) { const q = rn(0, 6.28), r = rn(14, 34) * k; faisca(a, b, Math.cos(q) * r, Math.sin(q) * r, rn(8, 14) * k, cs[i % 2], rn(260, 420)) }
  }, true)
  function passo(dt) {
    const v = cfg.ponteiro && dentro && X.emJogo() && !ui && !X.pad(); if ((tk -= dt) <= 0) { tk = .06; const m = v && X.monstro(x, y) ? 1 : 0; if (m !== mon) { mon = m; st.classList.toggle('ptm', !!m) } } if (!v) { ux = x; uy = y; return }
    const k = E(), L = Math.hypot(x - ux, y - uy), lam = () => { const q = rn(2, 26) * k; return [x + q + rn(-3, 3), y + q + rn(-3, 3)] } // um ponto qualquer da lamina
    if (mon) { if ((tb -= dt) <= 0) { tb = .09; const [a, b] = lam(); faisca(a, b, rn(-6, 6), rn(-26, -14) * k, rn(7, 12) * k, Math.random() < .5 ? '#ff7a2a' : '#ffd24a', rn(420, 640)) } }
    else if (L > 16) { const [a, b] = lam(); faisca(a, b, rn(-6, 6), rn(8, 20), rn(6, 11) * k, Math.random() < .3 ? '#bfeaff' : '#ffe07a', rn(380, 620)) } else if ((br -= dt) <= 0) { br = rn(.7, 1.4); const [a, b] = lam(); faisca(a, b, 0, 0, rn(12, 16) * k, '#fffbe6', 620) } // parado: um brilho corre na lamina
    if (L > 16) { ux = x; uy = y }
  }
  return { passo }
}
