// Apoio: pocao, carga de alma (soulshot) e buffs ficam fora das barras, cada um com o seu modo automatico.
// O que o jogador escolhe fica no heroi, em h.aut: { po, pct, ss, bu, fora: { hab: 1 } }
import { ELIXIRES, habDe, rank, buffsDe, MATERIAIS, eBuff } from './dados.js'
import { CARGAS } from './aventura.js'
import { $, el, janela, aviso, spr, sprMat, semJanela } from './ui.js'
import { tocar } from './som.js'
export function criarAuto(X) { // X: { J, beber, seca, usarHab, vidaMax, perto, sujou, pintaCarga, toque }
  const J = () => X.J; let tick = 0, semP = 0
  const querBuff = (h, i) => !h.aut.fora[i], ativos = j => buffsDe(j.h).filter(i => querBuff(j.h, i))
  const temEspirito = j => [...(j.ali?.values() || [])].some(o => o.meu)
  const ligado = (j, i) => { const s = habDe(i); return s.k === 'barreira' ? !!j.bar : s.chave ? j.b[s.chave]?.ate > j.t + .3 : (j.buT?.[i] || 0) > j.t }
  const pode = (j, i) => (j.rec[i] || 0) <= j.t && !(habDe(i).k === 'uivo' && !temEspirito(j))
  // clique no icone: solta em sequencia tudo que estiver pronto
  function buffs() {
    const j = J(); if (!j || j.morto || !semJanela()) return; if (!buffsDe(j.h).length) return aviso('Você ainda não aprendeu nenhum buff.'); const l = ativos(j); if (!l.length) return painel()
    j.fila = l.filter(i => pode(j, i)); if (!j.fila.length) aviso('Seus buffs ainda estão recarregando.')
  }
  // pocoes de efeito (velocidade, defesa, forca, sol)
  const EX = Object.keys(ELIXIRES), querEx = (h, k) => !h.aut.foraE[k], tem = (h, k) => h.mat[k] || 0, falta = (j, k) => Math.max(0, (j.b[k]?.ate || 0) - j.t), tempo = s => s > 90 ? Math.ceil(s / 60) + ' min' : Math.ceil(s) + ' s'
  function bebe(j, k) { const e = ELIXIRES[k]; if (!(j.h.mat[k] > 0)) return 0; if (!--j.h.mat[k]) delete j.h.mat[k]; j.b[k] = { s: e.s, ate: j.t + e.t, mat: k }; X.bebeu(k); if (!j.h.mat[k]) aviso(`Era a última: ${MATERIAIS[k].nome}.`); X.sujou(); return 1 }
  function elixir(k) { const j = J(); if (!j || j.morto) return; if (falta(j, k) > 5) return aviso(`${MATERIAIS[k].nome}: ainda dura ${tempo(falta(j, k))}.`); if (!bebe(j, k)) aviso(`Sem ${MATERIAIS[k].nome}. Doutor Ático prepara na vila.`) }
  function elixires() { // bebe de uma vez todas as escolhidas que nao estao fazendo efeito
    const j = J(); if (!j || j.morto || !semJanela()) return; const l = EX.filter(k => querEx(j.h, k)); if (!l.length) return painel(); if (!l.some(k => tem(j.h, k) || falta(j, k))) return aviso('Você não tem poções de efeito. Doutor Ático prepara na vila.')
    let n = 0; for (const k of l) if (falta(j, k) < 5) n += bebe(j, k); if (!n) { const f = l.filter(k => falta(j, k)); aviso(`Já fazendo efeito: ${tempo(Math.min(...f.map(k => falta(j, k))))}.`) }
  }
  function carga() { // um golpe carregado, quando o automatico esta desligado
    const j = J(); if (!j) return; const h = j.h, m = CARGAS[h.ss].mat; if (!(h.mat[m] > 0)) return aviso(`Sem ${MATERIAIS[m].nome}. Seu Bento vende na praça.`); if (h.aut.ss) return aviso('Automático: todo golpe já sai carregado.')
    if (j.ssM) return; j.ssM = 1; j.hv?.carga(h.ss); tocar('clique'); X.pintaCarga()
  }
  function passo(dt) {
    const j = J(); if (!j || j.morto || !j.hv) return; const h = j.h, A = h.aut
    if (j.fila?.length && j.esp <= 0 && !j.rol && !j.pulo) { const i = j.fila.shift(); if (pode(j, i)) solta(j, i) }
    if ((tick -= dt) > 0) return; tick = .2
    if (A.po && !X.seca() && j.vida > 0 && j.vida / X.vidaMax() * 100 <= A.pct && !(j.espP > j.t) && (j.zona || j.t - j.ultimoDano < 10)) { if (h.pocoes > 0) X.beber(); else if (j.t > semP) { semP = j.t + 60; aviso('Acabaram as poções. Seu Bento vende na vila.') } }
    if (A.el && semJanela() && X.perto(12)) { const k = EX.find(k => querEx(h, k) && falta(j, k) < .5 && tem(h, k)); if (k) bebe(j, k) }
    if (A.bu && !j.fila?.length && !j.rol && semJanela() && X.perto(12)) { const i = ativos(j).find(i => !ligado(j, i) && pode(j, i)); if (i != null) j.fila = [i] }
  }
  function solta(j, i) { if (X.usarHab(i)) { const s = habDe(i); if (!s.chave) (j.buT ||= {})[i] = j.t + (s.t || 8) } }
  // desenho dos quatro icones
  function pinta() {
    const j = J(); if (!j) return; const h = j.h, A = h.aut, l = ativos(j), b = $('#a-buff'), nx = EX.reduce((n, k) => n + (querEx(h, k) ? tem(h, k) : 0), 0), lx = EX.filter(k => querEx(h, k) && falta(j, k)).length, k = [A.po, A.pct, A.ss, A.bu, l.length, A.el, nx, lx].join(); if (pinta.k !== k) { pinta.k = k; $('#a-pocao').classList.toggle('auto', !!A.po); $('#a-carga').classList.toggle('auto', !!A.ss); b.classList.toggle('auto', !!A.bu); b.classList.toggle('apaga', !l.length); b.querySelector('b').textContent = l.length || ''; { const x = $('#a-elix'); x.classList.toggle('auto', !!A.el); x.classList.toggle('apaga', !nx && !lx); x.classList.toggle('uso', !!lx); x.querySelector('b').textContent = nx } $('#a-pocao').dataset.a = A.po ? A.pct + '%' : ''; for (const q of ['#a-carga', '#a-buff', '#a-elix']) $(q).dataset.a = $(q).classList.contains('auto') ? 'auto' : '' }
    const e = (q, v, t) => $(q).style.setProperty('--e', Math.max(0, Math.min(1, v / t)) * 100 + '%'); e('#a-pocao', (j.espP || 0) - j.t, 12)
    let r = 0, T = 1; if (l.length && !l.some(i => pode(j, i))) for (const i of l) { const v = (j.rec[i] || 0) - j.t; if (v > 0 && (!r || v < r)) { r = v; T = j.recT?.[i] || 1 } } e('#a-buff', r, T)
  }
  function alterna(k) { const j = J(); if (!j) return; j.h.aut[k] = j.h.aut[k] ? 0 : 1; if (k === 'ss') j.ssM = 0; tocar('clique'); X.pintaCarga(); X.sujou() }
  function painel() {
    const j = J(); if (!j) return; const h = j.h, A = h.aut, d = janela('<div class="corpo rol autp"></div>', 'Automático', 'media')
    const pintaP = () => {
      const c = d.querySelector('.corpo'), y = c.scrollTop, on = k => `<div class="ops"><button class="${A[k] ? 'on' : ''}" data-k="${k}" data-v="1">Automático</button><button class="${A[k] ? '' : 'on'}" data-k="${k}" data-v="0">Manual</button></div>`, l = buffsDe(h), tc = n => X.toque ? '' : ` <kbd>Alt+${n}</kbd>`
      c.innerHTML = `<section><h3>${spr('botoes', 4)}Poção${tc(1)}</h3>${on('po')}<label class="aj"><span>Beber com a vida em</span><input type="range" min="10" max="90" step="5" value="${A.pct}"><b>${A.pct}%</b></label><p class="nota l">Você tem ${h.pocoes}. Cada poção cura 35% da vida e leva 12 s para usar outra.</p></section>
<section><h3>${spr('itens3', h.ss === 2 ? 1 : 0)}Soulshot${tc(2)}</h3>${on('ss')}<div class="ops tss">${[1, 2].map(n => `<button class="${h.ss === n ? 'on' : ''}" data-s="${n}">${MATERIAIS[CARGAS[n].mat].nome} (${h.mat[CARGAS[n].mat] || 0})</button>`).join('')}</div><p class="nota l">${A.ss ? 'Todo golpe gasta uma carga e bate mais forte.' : 'Só o próximo golpe sai carregado, quando você usar o botão.'}</p></section>
<section><h3>${ICONE}Buffs${tc(3)}</h3>${on('bu')}${l.length ? `<div class="bfs">${l.map(i => `<button class="${querBuff(h, i) ? 'on' : ''}" data-b="${i}">${spr('hab' + Math.floor(i / 27), i % 27)}<span>${habDe(i).nome}</span></button>`).join('')}</div><p class="nota l">Toque para tirar ou pôr no botão de buffs. No automático, eles são renovados sozinhos quando há monstro por perto.</p>` : '<p class="nota l">Você ainda não aprendeu nenhum buff. Quando aprender, ele entra aqui sozinho.</p>'}</section>
<section><h3>${spr('itens2', 17)}Poções de efeito${tc(4)}</h3>${on('el')}<div class="bfs">${EX.map(k => `<button class="${querEx(h, k) ? 'on' : ''} ${tem(h, k) ? '' : 'sem'}" data-x="${k}">${sprMat(k)}<span>${MATERIAIS[k].nome} (${tem(h, k)})<small>${falta(j, k) ? 'ativa por ' + tempo(falta(j, k)) : ELIXIRES[k].d}</small></span></button>`).join('')}</div><p class="nota l">Toque para escolher quais entram no botão. No automático, elas são bebidas de novo quando o efeito acaba e há monstro por perto. Doutor Ático prepara.</p></section>`
      const muda = () => { tocar('clique'); j.ssM = 0; X.pintaCarga(); X.sujou(); pintaP() }
      c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { A[b.dataset.k] = +b.dataset.v; muda() }); c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { h.ss = +b.dataset.s; muda() }); c.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const i = b.dataset.b; A.fora[i] ? delete A.fora[i] : A.fora[i] = 1; muda() })
      c.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const k = b.dataset.x; A.foraE[k] ? delete A.foraE[k] : A.foraE[k] = 1; muda() })
      const r = c.querySelector('input'); r.oninput = () => { A.pct = +r.value; r.nextElementSibling.textContent = r.value + '%' }; r.onchange = X.sujou; c.scrollTop = y
    }; pintaP()
  }
  // toque curto usa; segurar (ou botao direito) abre as opcoes
  const liga = (q, usa, k) => { const b = $(q); let t = 0; b.addEventListener('pointerdown', e => { if (e.button === 2) return alterna(k); if (e.pointerType === 'mouse') return e.button ? 0 : usa(); clearTimeout(t); t = setTimeout(() => { t = 0; painel() }, 480) }); b.addEventListener('pointerup', e => { if (t && e.pointerType !== 'mouse') { clearTimeout(t); t = 0; usa() } }); for (const n of ['pointercancel', 'pointerleave']) b.addEventListener(n, () => { clearTimeout(t); t = 0 }) }
  $('#a-buff').firstElementChild.outerHTML = ICONE; liga('#a-pocao', () => X.beber(), 'po'); liga('#a-carga', carga, 'ss'); liga('#a-buff', buffs, 'bu'); liga('#a-elix', elixires, 'el'); $('#a-aj').onclick = painel
  return { passo, pinta, painel, buffs, carga, elixires, elixir }
}
const ICONE = '<svg class="ibf" viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="ibf" cy=".35"><stop offset="0" stop-color="#8be06a"/><stop offset="1" stop-color="#1f7a4a"/></radialGradient></defs><circle cx="24" cy="24" r="22" fill="url(#ibf)" stroke="#2a170b" stroke-width="3.4"/><circle cx="24" cy="24" r="20.6" fill="none" stroke="#ffc53a" stroke-width="2.4"/><path d="M24 8.5 36.5 21h-7v6.5h-11V21h-7z" fill="#fff3c4" stroke="#2a170b" stroke-width="2.2" stroke-linejoin="round"/><path d="M18.5 31h11v3h-11zM18.5 36.6h11v3h-11z" fill="#ffd24a" stroke="#2a170b" stroke-width="1.6" stroke-linejoin="round"/></svg>'
