// Arrastar habilidades e itens para a barra de atalhos. Quem pode ser arrastado tem data-arr; os espacos tem data-slot.
// Mouse: clicar e puxar. Toque: segurar um instante e puxar. Durante o arraste aparece a barra (#dock) por cima da janela.
import { ATALHOS, BARRAS, arrumaBarras, mudaBarra, icoAtalho } from './atalhos.js'
import { $, el, aviso, barraMudou } from './ui.js'
import { tocar } from './som.js'
export function criarArrasta(X) { // X: { J, toque, sujou }
  let s = null, dock = null, fim = 0, tab = 0; const N = X.toque ? 6 : ATALHOS, val = t => /^\d+$/.test(t) ? +t : t
  const dentro = (e, r) => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom
  function pintaDock() {
    const h = X.J.h; arrumaBarras(h); if (!dock) { dock = el('<div id="dock"></div>'); document.body.append(dock) }
    dock.innerHTML = `<div class="dkb">${Array.from({ length: BARRAS }, (_, k) => `<button data-barra="${k}" class="${k === h.barra ? 'on' : ''}">${k + 1}</button>`).join('')}</div><div class="dks">${h.atalhos.slice(0, N).map((v, k) => `<button data-slot="${k}">${v == null ? '' : icoAtalho(h, v)}<b>${k + 1}</b></button>`).join('')}</div><p>${s?.v != null ? s.de ? 'Solte fora da barra para tirar' : 'Solte em um espaço' : 'Toque em um espaço da barra'}</p>`
  }
  const some = () => { dock?.remove(); dock = null; document.body.classList.remove('arrasta') }
  function poe(k, v, de) {
    const h = X.J.h; arrumaBarras(h); const b = h.atalhos, ant = b[k]; if (de) { if (de.b === h.barra && de.k === k) return; h.barras[de.b][de.k] = ant } else { const o = b.indexOf(v); if (o >= 0) b[o] = ant } b[k] = v; muda()
  }
  const muda = () => { tocar('clique'); X.sujou(); barraMudou() }
  // botao "Por na barra": escolhe o espaco com um toque
  function escolher(v) { s = null; pintaDock(); document.body.classList.add('arrasta'); dock.classList.add('esc'); dock.onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.barra) { mudaBarra(X.J.h, +t.dataset.barra); X.sujou(); return pintaDock() } poe(+t.dataset.slot, v); some(); aviso('Pronto, está na barra.') } }
  function comeca(e) {
    s.on = 1; document.body.classList.add('arrasta'); pintaDock(); s.g = el(`<div id="fant">${icoAtalho(X.J.h, s.v)}</div>`); document.body.append(s.g); segue(e); if (X.toque) navigator.vibrate?.(18)
  }
  function segue(e) {
    s.g.style.transform = `translate(${e.clientX}px,${e.clientY}px) translate(-50%,${X.toque ? '-85%' : '-50%'})`; let a = null; for (const b of dock.querySelectorAll('button')) { const on = dentro(e, b.getBoundingClientRect()); b.classList.toggle('alvo', on); if (on) a = b }
    if (a?.dataset.barra && +a.dataset.barra !== X.J.h.barra) { if (tab?.b !== a.dataset.barra) tab = { b: a.dataset.barra, t: performance.now() }; else if (performance.now() - tab.t > 260) { mudaBarra(X.J.h, +a.dataset.barra); X.sujou(); pintaDock(); tab = 0 } } else tab = 0
  }
  addEventListener('pointerdown', e => {
    if (!X.J || e.button || document.body.classList.contains('editando')) return; if (dock?.classList.contains('esc') && !dock.contains(e.target)) { some(); e.stopPropagation(); e.preventDefault(); fim = performance.now() + 250; return }
    let a = e.target.closest?.('[data-arr]'), de = null, v = a?.dataset.arr; if (a?.dataset.slot) de = { b: X.J.h.barra, k: +a.dataset.slot }
    if (!a && !X.toque && e.target.id === 'janela') for (let k = 0; k < ATALHOS; k++) if (dentro(e, $('#a-h' + k).getBoundingClientRect())) { e.stopPropagation(); v = X.J.h.atalhos[k]; if (v == null) return; de = { b: X.J.h.barra, k }; a = e.target } // a barra continua visivel atras da janela
    if (!a) return; s = { v: val(v), de, x: e.clientX, y: e.clientY, id: e.pointerId, m: e.pointerType === 'mouse' }; if (!s.m) { const q = s; s.t = setTimeout(() => { if (s === q && !s.on) comeca(e) }, 260) }
  }, true)
  addEventListener('pointermove', e => { if (!s || e.pointerId !== s.id) return; if (!s.on) { const d = Math.hypot(e.clientX - s.x, e.clientY - s.y); if (s.m ? d > 6 : d > 10) { if (s.m) comeca(e); else { clearTimeout(s.t); s = null } } return } e.preventDefault(); segue(e) }, true)
  const solta = (e, sem) => {
    if (!s || e.pointerId !== s.id) return; clearTimeout(s.t); const q = s; if (!q.on) { s = null; return } let k = null; if (!sem) for (const b of dock.querySelectorAll('[data-slot]')) if (dentro(e, b.getBoundingClientRect())) k = +b.dataset.slot
    const fora = !sem && !dentro(e, dock.getBoundingClientRect()); s = null; q.g.remove(); some(); fim = performance.now() + 120; if (!X.J) return; if (k != null) poe(k, q.v, q.de); else if (fora && q.de) { X.J.h.barras[q.de.b][q.de.k] = null; muda() }
  }
  addEventListener('pointerup', e => solta(e), true); addEventListener('pointercancel', e => solta(e, 1), true); addEventListener('dragstart', e => { if (e.target.closest?.('[data-arr]')) e.preventDefault() })
  addEventListener('click', e => { if (performance.now() < fim) { e.stopPropagation(); e.preventDefault() } }, true); addEventListener('touchmove', e => { if (s?.on) e.preventDefault() }, { passive: false })
  return { escolher }
}
