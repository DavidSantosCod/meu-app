// Troca de itens, materiais e ouro entre dois jogadores.
import { temVaga, MATERIAIS } from './dados.js'
import { $, el, esc, janela, fecharJanela, quandoFechar, abas, detalhe, figura, sprMat, rosto, aviso, LIMITE } from './ui.js'
let T = null, G = null, tm
const enviar = m => G.J()?.enviar({ t: 'troca', ...m }), nada = () => ({ itens: [], ouro: 0, mat: {} }), h = () => G.J().h
export const iniciarTroca = g => { G = g }
export const pedirTroca = (id, nome) => { enviar({ a: 'pede', para: id }); aviso(`Pedido de troca enviado para ${nome}.`) }
const tiraPedido = () => { clearTimeout(tm); $('#pedido')?.remove() }
export function trocaMsg(m) {
  if (m.a === 'pede') { tiraPedido(); const p = el(`<div id="pedido"><b>${esc(m.nome)} quer trocar itens</b><button class="bt p s">Aceitar</button><button class="bt p vermelho n">Agora não</button></div>`), nao = () => { tiraPedido(); enviar({ a: 'recusa', para: m.de }) }; p.querySelector('.s').onclick = () => { tiraPedido(); fecharJanela(); enviar({ a: 'aceita', para: m.de }) }; p.querySelector('.n').onclick = nao; document.body.append(p); tm = setTimeout(nao, 20000) }
  else if (m.a === 'recusou') aviso(`${m.nome} não quer trocar agora.`); else if (m.a === 'ocupado') aviso('Não deu para abrir a troca. Tente de novo.')
  else if (m.a === 'abre') abrir(m); else if (!T) return
  else if (m.a === 'oferta') { T.dele = m.o; T.vd = m.v; T.ok = T.okd = 0; T.sel = null; pinta() } else if (m.a === 'ok') { T.okd = 1; pinta() }
  else if (m.a === 'fim') { T = null; fecharJanela(); aviso('A troca foi cancelada.') }
  else if (m.a === 'fecha') { const a = T.meu, H = h(); T = null; H.itens = H.itens.filter(i => !a.itens.includes(i)).concat(m.o.itens); H.ouro = Math.max(0, H.ouro - a.ouro) + (m.o.ouro | 0); for (const k in a.mat) H.mat[k] = Math.max(0, (H.mat[k] || 0) - a.mat[k]); for (const k in m.o.mat) if (MATERIAIS[k]) H.mat[k] = (H.mat[k] || 0) + (m.o.mat[k] | 0); fecharJanela(); G.fechou(m.o) }
}
export function cancelarTroca() { tiraPedido(); if (T) fecharJanela() }
function abrir(m) { tiraPedido(); const d = janela('<div class="trc"></div>', 'Troca', 'larga'); T = { d, nome: m.nome, g: m.genero, meu: nada(), dele: nada(), v: 0, vd: 0, ok: 0, okd: 0, aba: 0, sel: null }; quandoFechar(() => { if (T?.d === d) { T = null; enviar({ a: 'fim' }) } }); pinta() }
function muda() { T.v++; T.ok = T.okd = 0; T.sel = null; enviar({ a: 'oferta', v: T.v, o: { itens: T.meu.itens, ouro: T.meu.ouro, mat: T.meu.mat } }); pinta() }
function lote(o, meu) {
  const g = el('<div class="tg rol"></div>'); for (const i of o.itens) { const s = el(`<button class="slot ${T.sel === i ? 'on' : ''}" aria-label="${esc(i.nome)}"></button>`); s.append(figura(i)); s.onclick = () => { if (meu) { T.meu.itens = T.meu.itens.filter(x => x !== i); muda() } else { T.sel = i; pinta() } }; g.append(s) }
  for (const k in o.mat) if (o.mat[k] && MATERIAIS[k]) { const s = el(`<button class="slot" aria-label="${MATERIAIS[k].nome}">${sprMat(k, 'g')}<small class="qt">${o.mat[k] | 0}</small></button>`); if (meu) s.onclick = () => { if (!--o.mat[k]) delete o.mat[k]; muda() }; g.append(s) }
  if (!g.children.length) g.append(el(`<p class="nota">${meu ? 'Toque nos seus itens para oferecer.' : 'Ainda não ofereceu nada.'}</p>`)); return g
}
function pinta() {
  const c = T.d.querySelector('.trc'), H = h(), M = T.meu, D = T.dele, rol = c.querySelector('.tm')?.scrollTop || 0; c.innerHTML = ''; const e = el('<div class="te"></div>'), r = el('<div class="tr"></div>'); c.append(e, r)
  const cab = (g, n, o, ok) => el(`<div class="tc ${ok ? 'ok' : ''}"><img src="${rosto(g)}" alt=""><b>${esc(n)}</b><span><img src="ui/icone_moeda.webp" alt="Ouro"> ${o.ouro | 0}</span>${ok ? '<em>Confirmou</em>' : ''}</div>`)
  const b1 = el('<div class="tb"></div>'), b2 = el('<div class="tb"></div>'); b1.append(cab(T.g, `${T.nome} oferece`, D, T.okd), lote(D, 0)); b2.append(cab(H.genero, 'Você oferece', M, T.ok), lote(M, 1)); e.append(b1, b2)
  const ou = el('<div class="to"><span>Ouro</span></div>'); for (const [t, n] of [['+10', 10], ['+100', 100], ['+1000', 1000], ['Zerar', 0]]) { const b = el(`<button>${t}</button>`); b.disabled = n ? H.ouro <= M.ouro : !M.ouro; b.onclick = () => { M.ouro = n ? Math.min(H.ouro, M.ouro + n) : 0; muda() }; ou.append(b) } e.append(ou)
  if (T.sel) { const v = el(`<div class="tv rol">${detalhe(H, T.sel, H.equip[T.sel.tipo])}</div>`), b = el('<button class="bt p amarelo">Voltar aos meus itens</button>'); b.onclick = () => { T.sel = null; pinta() }; r.append(v, b) }
  else { r.append(abas(['Meus itens', 'Meus materiais'], T.aba, k => { T.aba = k; pinta() })); const g = el('<div class="tm grade rol"></div>')
    if (!T.aba) for (const i of H.itens) { if (M.itens.includes(i)) continue; const s = el(`<button class="slot" aria-label="${esc(i.nome)}"></button>`); s.append(figura(i)); s.onclick = () => { if (M.itens.length >= 12) return aviso('No máximo 12 itens por troca.'); M.itens.push(i); muda() }; g.append(s) }
    else for (const k in MATERIAIS) { const n = (H.mat[k] || 0) - (M.mat[k] || 0); if (n < 1) continue; const s = el(`<button class="slot" aria-label="${MATERIAIS[k].nome}">${sprMat(k, 'g')}<small class="qt">${n}</small></button>`); s.onclick = () => { M.mat[k] = (M.mat[k] || 0) + 1; muda() }; g.append(s) }
    if (!g.children.length) g.append(el('<p class="nota">Nada aqui para oferecer.</p>')); r.append(g); g.scrollTop = rol }
  const cabe = temVaga(H.itens.filter(i => !M.itens.includes(i)), D.itens, LIMITE), vazio = !M.itens.length && !M.ouro && !Object.keys(M.mat).length && !D.itens.length && !D.ouro && !Object.keys(D.mat).length, b = el(`<button class="bt">${T.ok ? 'Esperando ' + esc(T.nome) : 'Confirmar troca'}</button>`); b.disabled = !cabe || vazio || T.ok; b.onclick = () => { T.ok = 1; pinta(); enviar({ a: 'ok', v: T.v, dele: T.vd }) }
  r.append(el(`<p class="nota">${cabe ? 'Se alguém mudar a oferta, os dois confirmam de novo.' : 'Sua mochila não tem espaço para receber tudo.'}</p>`), b)
}
