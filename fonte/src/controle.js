// Controle de videogame (Xbox, PlayStation ou generico, pela Gamepad API do navegador): joga e navega nos menus.
// No jogo: analogico anda, direito mira, A pula, B esquiva (segurado corre), X ataca, Y interage, LB RB LT RT habilidades,
// cruz: cima pocao (segurar: buffs), direita mochila, baixo troca a barra (segurar: habilidades), esquerda missoes. Start ajustes, Select mapa. Nos menus: cruz escolhe, A confirma, B volta.
const NOMES = { 1: 'LB', 2: 'RB', 3: 'LT', 4: 'RT', 'Alt+1': '✚↑', 'Alt+2': 'L3', 'Alt+3': '✚↑ …', 'Alt+4': '✚→ …', Tab: '✚↓', Q: '✚↑', F: 'LB', R: 'RB', T: 'LT', C: 'RT', Clique: 'X', Shift: 'B', 'Espaço': 'A', I: '✚→', K: '✚↓ …', J: '✚←', M: 'Sel', Esc: 'Start', E: 'Y', G: 'L3', X: 'R3' }, PS = { LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', X: '□', B: '○', A: '✕', Y: '△', Sel: 'Share' }
export const pad = { on: false, x: 0, y: 0, mx: 0, my: 0, atq: false, corre: false, nome: t => t }
const seg = {}; let ps = false, ant = [], bT = 0, rep = 0, foco = null, onde = null, trava = 0
const $ = s => document.querySelector(s), rotulo = t => { const n = NOMES[t] || t; return ps ? n.replace(/^(LB|RB|LT|RT|X|B|A|Y|Sel)$/, k => PS[k]) : n }
pad.nome = t => pad.on ? rotulo(t) : t
function modo(on) { if (pad.on === on) return; pad.on = on; document.body.classList.toggle('pad', on); for (const k of document.querySelectorAll('#hud kbd, #acoes kbd, #cantos kbd, #b-acao kbd')) { k.dataset.t ||= k.textContent; k.textContent = on ? rotulo(k.dataset.t) : k.dataset.t } if (!on) { limpa(); Object.assign(pad, { x: 0, y: 0, mx: 0, my: 0, atq: false, corre: false }) } }
const limpa = () => { foco?.classList.remove('padfoco'); foco = null }
addEventListener('keydown', e => { if (e.isTrusted) modo(false) }); addEventListener('pointerdown', e => { if (e.isTrusted) modo(false) })
export const vibra = (f = .5, ms = 120) => { if (!pad.on) return; for (const g of navigator.getGamepads?.() || []) g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f * .6 }).catch(() => {}) }
// ---- menus
const visivel = b => { const r = b.getBoundingClientRect(); return r.width > 4 && r.height > 4 && getComputedStyle(b).visibility !== 'hidden' }
const painel = () => { const j = $('#janela'); if (!j.hidden && !j.classList.contains('mini')) return j.querySelector('.jan') || j; const m = $('#menu'); return m.hidden ? null : m }
const alvos = p => [...p.querySelectorAll('button,input,select,a[href],[tabindex="0"]')].filter(b => !b.disabled && b.tabIndex >= 0 && !b.matches('.alca,.menos') && visivel(b))
const meio = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
function foca(b) { if (foco !== b) { foco?.classList.remove('padfoco'); foco = b; b?.classList.add('padfoco'); b?.scrollIntoView({ block: 'nearest', inline: 'nearest' }) } if (b) onde = meio(b) }
function perto(p) { const l = alvos(p); if (!l.length) return null; const c = onde || meio(l.find(b => !b.matches('.fechar')) || l[0]); return l.reduce((m, b) => { const [x, y] = meio(b), d = Math.hypot(x - c[0], y - c[1]) + (b.matches('.fechar') ? 60 : 0); return d < m[0] ? [d, b] : m }, [1e9, l[0]])[1] }
function anda(p, dx, dy) {
  if (foco?.matches?.('input[type=range]') && dx) { foco.value = +foco.value + dx * Math.max(+foco.step || 1, Math.round((foco.max - foco.min) / 20)); foco.dispatchEvent(new Event('input', { bubbles: true })); foco.dispatchEvent(new Event('change', { bubbles: true })); return }
  const [x, y] = meio(foco); let m = null, md = 1e9; for (const b of alvos(p)) { if (b === foco) continue; const [a, c] = meio(b), f = (a - x) * dx + (c - y) * dy, l = Math.abs((a - x) * dy) + Math.abs((c - y) * dx); if (f < 6) continue; const d = f + l * 2.6; if (d < md) { md = d; m = b } } if (m) foca(m)
}
function menu(p, ap, x, y, ry, dt) {
  if (foco && (!foco.isConnected || !p.contains(foco) || !visivel(foco))) limpa(); if (!foco) { if (!p.contains(document.elementFromPoint(...(onde || [-1, -1])))) onde = null; foca(perto(p)); if (!foco) return }
  const dx = ap(15, 1) || x > .55 ? 1 : ap(14, 1) || x < -.55 ? -1 : 0, dy = ap(13, 1) || y > .55 ? 1 : ap(12, 1) || y < -.55 ? -1 : 0
  if (dx || dy) { rep -= dt; if (rep <= 0) { rep = trava ? .13 : .36; trava = 1; Math.abs(dx) && !dy ? anda(p, dx, 0) : anda(p, 0, dy) } } else { rep = 0; trava = 0 }
  if (ap(0)) { const b = foco; b.matches('input:not([type=range]),select') ? b.focus() : b.click() } else if (ap(1)) (p.querySelector('.fechar') || p.querySelector('.volta'))?.click()
  if (ap(4) || ap(5)) { const l = [...(p.querySelector('.cats,.abas')?.children || [])], i = l.findIndex(b => b.classList.contains('on')); if (l.length) { const b = l[(i + (ap(5) ? 1 : -1) + l.length) % l.length]; onde = meio(b); b.click() } }
  if (Math.abs(ry) > .25) { let r = foco.closest('.rol,.cont') || p.querySelector('.rol'); if (r) r.scrollTop += ry * dt * 900 }
}
// ---- a cada quadro. a: acoes do jogo { emJogo, atacar... }
export function lerControle(dt, a) {
  const g = [...(navigator.getGamepads?.() || [])].find(g => g?.connected && g.buttons.length >= 10); if (!g) { if (pad.on) { modo(false); a.aviso('Controle desconectado.') } return }
  const B = g.buttons.map((b, i) => b.pressed || (i === 6 || i === 7) && b.value > .4), zona = v => Math.abs(v) < .2 ? 0 : (v - Math.sign(v) * .2) / .8, [x, y, rx, ry] = [0, 1, 2, 3].map(i => zona(g.axes[i] || 0))
  if (!pad.on) { if (!B.some(Boolean) && !x && !y && !rx && !ry) { ant = B; return } ps = /054c|playstation|dualshock|dualsense/i.test(g.id); modo(true); if (!pad.visto) { pad.visto = 1; a.aviso('Controle ligado. Start mostra os botões.') } }
  const ap = (i, segura) => B[i] && (segura || !ant[i]), solto = i => !B[i] && ant[i], p = painel()
  if (p) { Object.assign(pad, { x: 0, y: 0, mx: 0, my: 0, atq: false, corre: false }); menu(p, ap, x, y, ry, dt); if (ap(9) && !$('#janela').hidden) p.querySelector('.fechar')?.click(); bT = 0 }
  else { limpa(); onde = null
    if (a.emJogo()) { const d = Math.max(1, Math.hypot(x, y)); pad.x = x / d; pad.y = y / d; pad.mx = rx; pad.my = ry; pad.atq = B[2]
      if (ap(1)) bT = performance.now(); if (solto(1) && bT && !pad.corre) a.esquivar(); pad.corre = !!(B[1] && bT && performance.now() - bT > 190)
      if (ap(0)) a.pular(); if (ap(3)) a.agir(); [4, 5, 6, 7].forEach((b, k) => ap(b) && a.usar(k)); for (const [b, curto, longo] of [[12, a.beber, a.buffs], [13, a.barra, a.arvore], [15, a.mochila, a.elixires]]) { if (ap(b)) seg[b] = performance.now(); if (B[b] && seg[b] && performance.now() - seg[b] > 420) { seg[b] = 0; longo() } if (solto(b) && seg[b]) { seg[b] = 0; curto() } } if (ap(14)) a.missoes(); if (ap(8)) a.mapa(); if (ap(10)) a.carga(); if (ap(11)) a.dupla(); if (ap(9)) a.menu() } }
  ant = B
}
