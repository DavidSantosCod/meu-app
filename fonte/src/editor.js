// Editor de tela: arrastar, redimensionar, deixar transparente ou esconder cada parte do HUD e dos menus.
// Cada formato de tela guarda o seu arranjo: pc, cel (deitado) e pe (em pe).
import { cfg, mudar, toque, quandoCfg } from './cfg.js'
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }
export const perfil = () => !toque ? 'pc' : innerHeight > innerWidth ? 'pe' : 'cel'
const NP = { pc: 'PC', cel: 'celular deitado', pe: 'celular em pé' }
const HUD = [['.eu', 'Vida e nível'], ['.ouro', 'Ouro'], ['#grupo', 'Parceiro'], ['#cantos', 'Botões de menu'], ['#mini', 'Minimapa'], ['#local', 'Nome do lugar'], ['#b-sala', 'Código da partida'], ['#mis', 'Missões'], ['#feed', 'Itens pegos'], ['#chefe', 'Vida do chefe'], ['#avisos', 'Avisos'], ['#b-acao', 'Botão de interagir'],
  ...(toque ? [['#joy', 'Direcional'], ['#a-atq', 'Atacar'], ['#a-h0', 'Habilidade 1'], ['#a-h1', 'Habilidade 2'], ['#a-h2', 'Habilidade 3'], ['#a-h3', 'Habilidade 4'], ['#a-h4', 'Habilidade 5'], ['#a-h5', 'Habilidade 6'], ['#a-esq', 'Esquivar'], ['#a-pulo', 'Pular'], ['#a-pocao', 'Poção'], ['#a-carga', 'Soulshot'], ['#a-buff', 'Buffs'], ['#a-elix', 'Poções de efeito'], ['#a-aj', 'Opções do automático'], ['#a-barra', 'Trocar barra']] : [['#acoes', 'Barra de ações'], ['#apoio', 'Poções, soulshot e buffs']]), ['#b-dupla', 'Golpe em dupla']]
const PARTES = { 'Inventário': [['.ivp', 'Personagem'], ['.ivc', 'Itens'], ['.ivd', 'Detalhes'], ['.ivr', 'Rodapé']], Habilidades: [['.ramos', 'Árvore'], ['.lado', 'Descrição']], Mapa: [['.mapa canvas', 'Desenho do mapa'], ['.leg', 'Legenda']] }
const FALA = [['.fala', 'Morador e fala'], ['.corpo', 'Conteúdo']]
const slug = t => t.normalize('NFD').replace(/[^a-zA-Z]/g, '').toLowerCase()
const arranjo = () => (cfg.lay ||= {})[perfil()] ||= {}
const folha = document.head.appendChild(document.createElement('style'))
const regra = (s, v) => `${s}{${v.x || v.y ? `translate:${v.x || 0}vw ${v.y || 0}vh!important;` : ''}${v.e && v.e !== 1 ? `scale:${v.e}!important;` : ''}${v.o != null && v.o < 1 ? `opacity:${v.o}!important;` : ''}}${v.h ? `body:not(.editando) ${s}{visibility:hidden!important;pointer-events:none!important}body.editando ${s}{opacity:.25!important}` : ''}`
export const aplicarLayout = () => { folha.textContent = Object.entries(arranjo()).map(([s, v]) => regra(s, v)).join('') }
quandoCfg(aplicarLayout); addEventListener('resize', aplicarLayout)

let E = null
export const editando = () => !!E
// telas: [[nome, funcao que abre]]; fechar: fecha a janela aberta; amostra: preenche o HUD com exemplos e devolve como desfazer
export function editar({ telas, fechar, amostra, temHud }) {
  if (E) return; const antes = JSON.stringify(cfg.lay || {}), p = perfil(), desfaz = temHud ? amostra() : () => {}
  document.body.classList.add('editando'); const cam = el('<div id="editor"></div>'), bar = el(`<div class="edb"><div class="edt"><select aria-label="O que editar"></select><b></b><button class="vira" aria-label="Mover painel">⇅</button></div><div class="edc"><label>Tamanho<input type="range" min="40" max="220" step="5" class="t"><i></i></label><label>Opacidade<input type="range" min="15" max="100" step="5" class="o"><i></i></label></div><div class="edr"><button class="es">Esconder</button><button class="um">Desfazer este</button><button class="td">Tudo ao padrão</button><button class="nao">Cancelar</button><button class="sim">Salvar</button></div></div>`), q = s => bar.querySelector(s)
  document.body.append(cam, bar); E = { cam, bar }; let lista = [], sel = null, tela = temHud ? 'hud' : telas[0][0], laco
  const op = q('select'); if (temHud) op.append(new Option('Tela de jogo', 'hud')); telas.forEach(([n]) => op.append(new Option('Menu: ' + n, n))); op.value = tela
  const val = () => sel ? arranjo()[sel.s] || {} : {}, poe = o => { const a = arranjo(), v = { ...a[sel.s], ...o }; for (const k of ['x', 'y']) if (v[k] != null) v[k] = Math.round(v[k] * 100) / 100; a[sel.s] = v; aplicarLayout() }
  const painel = () => { const v = val(), f = sel && !sel.fixo; q('b').textContent = sel ? sel.n : 'Toque em uma parte para editar'; q('.t').value = (v.e || 1) * 100; q('.o').value = (v.o ?? 1) * 100; bar.querySelectorAll('.edc i').forEach((i, k) => i.textContent = Math.round((k ? v.o ?? 1 : v.e || 1) * 100) + '%'); q('.es').textContent = v.h ? 'Mostrar' : 'Esconder'; bar.classList.toggle('vazio', !sel); q('.es').disabled = !sel || sel.jan; lista.forEach(l => l.f.classList.toggle('on', l === sel)) }
  const abrir = n => {
    tela = n; cam.innerHTML = ''; lista = []; sel = null; fechar(); let alvos
    if (n === 'hud') alvos = HUD.map(([s, t]) => ({ s, n: t })); else { telas.find(t => t[0] === n)[1](); const j = document.querySelector('#janela .jan'); if (j) { const b = `.jan[data-j="${j.dataset.j}"]`; alvos = [{ s: b, n: 'Janela inteira', jan: 1 }, ...(PARTES[n] || (j.querySelector('.fala') ? FALA : [])).map(([s, t]) => ({ s: `${b} ${s}`, n: t }))] } else alvos = [{ s: '.pm', n: 'Menu inicial', jan: 1 }] }
    for (const a of alvos) { a.f = el(`<div class="edf"><span>${a.n}</span><u></u></div>`); a.f.onpointerdown = e => pega(e, a); cam.append(a.f); lista.push(a) } painel()
  }
  const caixas = () => { laco = requestAnimationFrame(caixas); for (const a of lista) { const r = document.querySelector(a.s)?.getBoundingClientRect(); a.f.style.display = r && r.width > 2 ? '' : 'none'; if (r) a.f.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${Math.max(18, r.width)}px;height:${Math.max(16, r.height)}px` } }
  const pega = (e, a) => {
    e.preventDefault(); e.stopPropagation(); sel = a; painel(); const v = { x: 0, y: 0, e: 1, ...val() }, x0 = e.clientX, y0 = e.clientY, r = a.f.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d0 = Math.max(12, Math.hypot(x0 - cx, y0 - cy)), estica = e.target.tagName === 'U'; a.f.setPointerCapture(e.pointerId)
    a.f.onpointermove = m => { if (estica) poe({ e: Math.round(Math.max(.4, Math.min(2.2, v.e * Math.hypot(m.clientX - cx, m.clientY - cy) / d0)) * 20) / 20 }); else { const nx = Math.max(8, Math.min(innerWidth - 8, cx + m.clientX - x0)) - cx, ny = Math.max(8, Math.min(innerHeight - 8, cy + m.clientY - y0)) - cy; poe({ x: v.x + nx / innerWidth * 100, y: v.y + ny / innerHeight * 100 }) } painel() }
    a.f.onpointerup = a.f.onpointercancel = () => { a.f.onpointermove = null }
  }
  q('.t').oninput = e => { if (sel) { poe({ e: e.target.value / 100 }); painel() } }; q('.o').oninput = e => { if (sel) { poe({ o: e.target.value / 100 }); painel() } }; q('.es').onclick = () => { poe({ h: val().h ? 0 : 1 }); painel() }
  q('.um').onclick = () => { if (sel) { delete arranjo()[sel.s]; aplicarLayout(); painel() } }; q('.td').onclick = () => { cfg.lay[p] = {}; aplicarLayout(); painel() }; q('.vira').onclick = () => bar.classList.toggle('alto'); op.onchange = () => abrir(op.value)
  const tecla = e => { const d = { ArrowLeft: [-.25, 0], ArrowRight: [.25, 0], ArrowUp: [0, -.4], ArrowDown: [0, .4] }[e.code]; e.stopPropagation(); if (e.code === 'Escape') return sai(0); if (d && sel && e.target.tagName !== 'INPUT') { e.preventDefault(); const v = val(); poe({ x: (v.x || 0) + d[0], y: (v.y || 0) + d[1] }) } }; addEventListener('keydown', tecla, true)
  const sai = ok => { cancelAnimationFrame(laco); removeEventListener('keydown', tecla, true); removeEventListener('resize', gira); if (!ok) cfg.lay = JSON.parse(antes); mudar('lay', cfg.lay); aplicarLayout(); cam.remove(); bar.remove(); document.body.classList.remove('editando'); E = null; fechar(); desfaz() }, gira = () => { if (perfil() !== p) sai(1) }
  addEventListener('resize', gira); q('.nao').onclick = () => sai(0); q('.sim').onclick = () => sai(1); bar.dataset.p = NP[p]; abrir(tela); caixas()
}
export const jSlug = slug

// Mexer na janela sem abrir o editor: arrastar pela faixa do titulo, puxar o canto para diminuir ou aumentar e minimizar.
// Guarda no mesmo arranjo do editor. Dois toques no titulo voltam ao tamanho e lugar normais.
export function movel(d, j, tit) {
  const s = `.jan[data-j="${d.dataset.j}"]`, v = () => arranjo()[s] || {}, estado = () => { const a = v(); j.classList.toggle('solta', !!(Math.abs(a.x || 0) > .5 || Math.abs(a.y || 0) > .5 || (a.e || 1) < .97)) }
  const poe = o => { const n = { ...v(), ...o }; for (const k of ['x', 'y', 'e']) if (n[k] != null) n[k] = Math.round(n[k] * 1000) / 1000; arranjo()[s] = n; aplicarLayout(); estado() }, guarda = () => mudar('lay', cfg.lay)
  const t = d.querySelector('.tit'), alca = el('<button class="alca" aria-label="Diminuir ou aumentar a janela" title="Puxe para mudar o tamanho"></button>'), men = el('<button class="menos" aria-label="Minimizar" title="Minimizar">–</button>'), ficha = el('<button class="jfic"></button>')
  ficha.textContent = tit; d.append(alca, men); j.append(ficha); t.title = 'Arraste para mover. Dois cliques voltam ao normal.'
  men.onclick = () => j.classList.add('mini'); ficha.onclick = () => j.classList.remove('mini')
  // uma janela que ficou fora da tela (mudou de aparelho ou de tamanho) volta
  requestAnimationFrame(() => { if (!d.isConnected || E) return; const r = d.getBoundingClientRect(); if (r.width && (r.right < 70 || r.left > innerWidth - 70 || r.top < -30 || r.top > innerHeight - 50)) { delete arranjo()[s]; aplicarLayout(); guarda() } estado() }); estado()
  const puxa = (alvo, ini) => { alvo.addEventListener('pointerdown', e => { if (E || e.button) return; e.preventDefault(); e.stopPropagation(); alvo.setPointerCapture(e.pointerId); const f = ini(e); let mexeu = 0; const mv = o => { if (mexeu || Math.hypot(o.clientX - e.clientX, o.clientY - e.clientY) > 4) { mexeu = 1; d.style.animation = 'none'; d.classList.add('mexe'); f(o) } }, fim = () => { alvo.removeEventListener('pointermove', mv); alvo.removeEventListener('pointerup', fim); alvo.removeEventListener('pointercancel', fim); d.classList.remove('mexe'); if (mexeu) guarda() }; alvo.addEventListener('pointermove', mv); alvo.addEventListener('pointerup', fim); alvo.addEventListener('pointercancel', fim) }) }
  const lim = (x, a, b) => Math.max(a, Math.min(b, x))
  puxa(t, e => { const r = d.getBoundingClientRect(), a = v(), q = t.getBoundingClientRect(); return o => { const dx = lim(o.clientX - e.clientX, 60 - q.right, innerWidth - 60 - q.left), dy = lim(o.clientY - e.clientY, 4 - q.top, innerHeight - 40 - q.top); poe({ x: (a.x || 0) + dx / innerWidth * 100, y: (a.y || 0) + dy / innerHeight * 100 }) } })
  puxa(alca, () => { const r = d.getBoundingClientRect(), a = v(), e0 = a.e || 1, w = d.offsetWidth, h = d.offsetHeight; return o => { const n = lim(Math.max((o.clientX - r.left) / w, (o.clientY - r.top) / h), .4, 1.4); poe({ e: n, x: (a.x || 0) + w * (n - e0) / 2 / innerWidth * 100, y: (a.y || 0) + h * (n - e0) / 2 / innerHeight * 100 }) } })
  t.addEventListener('dblclick', () => { if (E) return; delete arranjo()[s]; aplicarLayout(); guarda(); estado() })
}
