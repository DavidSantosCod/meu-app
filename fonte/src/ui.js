import { CLASSES, RARIDADES, TIPOS, atributos, novoHeroi, precoVenda, PRECO_POCAO } from './dados.js'
export const $ = s => document.querySelector(s)
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const ROSTO = ['ui/rosto_homem.webp', 'ui/rosto_mulher.webp']
export const aviso = (t, grande) => { const p = document.createElement('p'); p.textContent = t; if (grande) p.className = 'grande'; $('#avisos').append(p); while ($('#avisos').children.length > 4) $('#avisos').firstChild.remove(); setTimeout(() => p.remove(), 3200) }

// ---------------- personagens salvos neste aparelho
const CH = 'rpgcoop.v1'
export const save = { herois: [], atual: 0, ler() { try { Object.assign(this, JSON.parse(localStorage.getItem(CH)) || {}) } catch {} this.herois = (this.herois || []).filter(h => h && h.id); this.atual = Math.min(this.atual | 0, Math.max(0, this.herois.length - 1)) }, gravar() { try { localStorage.setItem(CH, JSON.stringify({ herois: this.herois, atual: this.atual })) } catch {} }, get h() { return this.herois[this.atual] } }
const paraCodigo = h => 'RPG1.' + btoa(unescape(encodeURIComponent(JSON.stringify(h))))
function deCodigo(c) { const h = JSON.parse(decodeURIComponent(escape(atob(c.trim().replace(/^RPG1\./, ''))))); if (!h.id || !CLASSES[h.classe]) throw 0; const b = novoHeroi(h.nome, h.genero ? 1 : 0, h.classe); return { ...b, ...h, itens: Array.isArray(h.itens) ? h.itens : [], equip: h.equip || {} } }
// Guarda uma copia; se ja existir, fica a mais avancada.
export function guardar(h, visita) { const i = save.herois.findIndex(o => o.id === h.id); if (i < 0) { save.herois.push({ ...h, visita }); save.gravar(); return true } if ((h.total || 0) >= (save.herois[i].total || 0)) { save.herois[i] = { ...h, visita: save.herois[i].visita }; save.gravar(); return true } return false }

// ---------------- menu
export function menu({ jogar, entrar, mudou, sala, erro }) {
  const m = $('#menu'); m.hidden = false; const tela = h => { m.innerHTML = ''; const p = el(`<div class="pm">${h}</div>`); m.append(p); return p }
  const inicio = e => {
    if (!save.herois.length) return criar(true)
    const h = save.h, p = tela(`<div class="pilha"><div class="ficha"><button aria-label="Anterior">‹</button><div><img src="${ROSTO[h.genero]}" alt=""><span><b>${esc(h.nome)}</b><small>${CLASSES[h.classe].nome} · Nível ${h.nivel}${h.visita ? '<br>cópia do outro jogador' : ''}</small></span></div><button aria-label="Próximo">›</button></div>
      <button class="bt j">Jogar</button><button class="bt amarelo e">Entrar com código</button><div class="dois"><button class="bt p amarelo n">Novo herói</button><button class="bt p amarelo b">Backup</button></div><p class="nota ${e ? 'erro' : ''}">${e ? esc(e) : 'Quem toca em Jogar cria a partida. O outro entra com o código.'}</p></div>`)
    const [a, b] = p.querySelectorAll('.ficha>button'); a.disabled = b.disabled = save.herois.length < 2; a.style.opacity = b.style.opacity = save.herois.length < 2 ? .25 : 1
    const ir = d => { save.atual = (save.atual + d + save.herois.length) % save.herois.length; save.gravar(); mudou(); inicio() }; a.onclick = () => ir(-1); b.onclick = () => ir(1)
    p.querySelector('.j').onclick = () => jogar(); p.querySelector('.e').onclick = () => codigo(); p.querySelector('.n').onclick = () => criar(); p.querySelector('.b').onclick = backup
  }
  const codigo = v => { const p = tela(`<div class="pilha"><h2>Código da partida</h2><input class="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código da partida"><button class="bt ok">Entrar</button><button class="bt amarelo v">Voltar</button><p class="nota">O código aparece no alto da tela de quem criou a partida.</p></div>`), i = p.querySelector('input'); i.value = v || ''; p.querySelector('.v').onclick = () => inicio(); const ok = () => { if (i.value.trim().length < 4) { p.querySelector('.nota').textContent = 'O código tem 4 letras ou números.'; p.querySelector('.nota').classList.add('erro'); return } p.querySelector('.ok').disabled = true; p.querySelector('.ok').textContent = 'Conectando...'; entrar(i.value) }; p.querySelector('.ok').onclick = ok; i.onkeydown = e => e.key === 'Enter' && ok(); if (!v) i.focus() }
  const criar = primeiro => {
    const h = novoHeroi('', save.herois.length % 2, 0)
    const p = tela(`<div class="pilha"><input maxlength="12" placeholder="Nome do herói" aria-label="Nome do herói" autocomplete="off"><div class="dois"><button class="bt p g0">Homem</button><button class="bt p g1">Mulher</button></div><div class="classes">${CLASSES.map(c => `<button><img src="ui/${c.icone}.webp" alt="">${c.nome}</button>`).join('')}</div><button class="bt ok">Criar herói</button>${primeiro ? '<button class="bt p amarelo b">Tenho um código de backup</button>' : '<button class="bt p amarelo v">Voltar</button>'}</div>`)
    const pinta = () => { p.querySelector('.g0').classList.toggle('amarelo', h.genero !== 0); p.querySelector('.g1').classList.toggle('amarelo', h.genero !== 1); p.querySelectorAll('.classes button').forEach((b, i) => b.classList.toggle('on', i === h.classe)); mudou(h) }
    p.querySelector('.g0').onclick = () => { h.genero = 0; pinta() }; p.querySelector('.g1').onclick = () => { h.genero = 1; pinta() }; p.querySelectorAll('.classes button').forEach((b, i) => b.onclick = () => { h.classe = i; pinta() })
    p.querySelector('.v')?.addEventListener('click', () => { mudou(); inicio() }); p.querySelector('.b')?.addEventListener('click', backup)
    p.querySelector('.ok').onclick = () => { h.nome = p.querySelector('input').value.trim() || ['Herói', 'Heroína'][h.genero]; save.herois.push(h); save.atual = save.herois.length - 1; save.gravar(); mudou(); inicio() }; pinta()
  }
  const backup = () => {
    const h = save.h, p = tela(`<div class="pilha"><h2>Backup do herói</h2><textarea aria-label="Código de backup" spellcheck="false">${h ? paraCodigo(h) : ''}</textarea><div class="dois"><button class="bt p c">Copiar</button><button class="bt p amarelo i">Importar</button></div><button class="bt p amarelo v">Voltar</button><p class="nota">Copie e guarde o código. Para trazer um herói, cole o código dele e toque em Importar.</p></div>`), t = p.querySelector('textarea'), n = p.querySelector('.nota')
    p.querySelector('.v').onclick = () => inicio(); p.querySelector('.c').onclick = async () => { try { await navigator.clipboard.writeText(t.value) } catch { t.select(); document.execCommand('copy') } n.textContent = 'Código copiado.' }
    p.querySelector('.i').onclick = () => { try { const h = deCodigo(t.value), ok = guardar(h); save.atual = save.herois.findIndex(o => o.id === h.id); save.gravar(); mudou(); if (ok) inicio(); else n.textContent = 'Este aparelho já tem uma versão mais avançada desse herói.' } catch { n.textContent = 'Esse código não é válido.'; n.classList.add('erro') } }
  }
  inicio(erro); if (sala && save.herois.length) codigo(sala)
}

// ---------------- janelas
export function janela(html) { const j = $('#janela'); j.hidden = false; j.innerHTML = ''; const d = el(`<div class="jan"><button class="fechar" aria-label="Fechar">✕</button>${html}</div>`); j.append(d); d.querySelector('.fechar').onclick = fecharJanela; j.onpointerdown = e => { if (e.target === j) fecharJanela() }; return d }
export const fecharJanela = () => { $('#janela').hidden = true; $('#janela').innerHTML = '' }
const IMG = {}; for (const n of ['icone_guerreiro', 'icone_arqueiro', 'icone_mago', 'painel', 'botao_vermelho', 'botao_amarelo']) { IMG[n] = new Image(); IMG[n].src = `ui/${n}.webp` }
function figura(i) {
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), cor = RARIDADES[i.q].cor; x.fillStyle = cor; x.beginPath(); x.roundRect(4, 4, 88, 88, 18); x.fill(); x.fillStyle = '#fff3d6'; x.beginPath(); x.roundRect(11, 11, 74, 74, 13); x.fill(); x.lineWidth = 5; x.strokeStyle = '#3a2212'; x.lineJoin = 'round'
  if (i.tipo === 'arma') { const d = () => x.drawImage(IMG[CLASSES[i.classe].icone], 24, 27, 130, 143, 13, 13, 70, 70); IMG[CLASSES[i.classe].icone].complete ? d() : IMG[CLASSES[i.classe].icone].addEventListener('load', d) }
  else if (i.tipo === 'armadura') { x.fillStyle = ['#aeb9cc', '#9a6a3c', '#5a78d8'][i.classe]; x.beginPath(); x.moveTo(34, 20); x.quadraticCurveTo(48, 32, 62, 20); x.lineTo(80, 32); x.lineTo(70, 48); x.lineTo(66, 45); x.lineTo(66, 76); x.lineTo(30, 76); x.lineTo(30, 45); x.lineTo(26, 48); x.lineTo(16, 32); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#f2c46d'; x.fillRect(30, 58, 36, 7) }
  else { x.lineWidth = 17; x.beginPath(); x.arc(48, 55, 18, 0, 7); x.stroke(); x.strokeStyle = '#f2b83d'; x.lineWidth = 9; x.stroke(); x.fillStyle = cor; x.strokeStyle = '#3a2212'; x.lineWidth = 4; x.beginPath(); x.moveTo(48, 16); x.lineTo(60, 28); x.lineTo(48, 42); x.lineTo(36, 28); x.closePath(); x.fill(); x.stroke() }
  return c
}
const linha = i => `+${i.valor} de ${TIPOS[i.tipo].rotulo}`
export function mochila(h, { mudou, soltar }) {
  let sel = null
  const d = janela(`<div class="bolsa"><div class="eq"></div><div><h2>Mochila <small></small><span class="atr"></span></h2><div class="grade"></div></div></div><div class="det"></div>`)
  const pinta = () => {
    const eq = d.querySelector('.eq'), g = d.querySelector('.grade'), dt = d.querySelector('.det'), a = atributos(h); eq.innerHTML = g.innerHTML = dt.innerHTML = ''; d.querySelector('small').textContent = `${h.itens.length}/24`
    for (const t of ['arma', 'armadura', 'anel']) { const i = h.equip[t], l = el(`<div><button class="slot" aria-label="${t}"></button><span>${i ? linha(i) : { arma: 'Sem arma', armadura: 'Sem armadura', anel: 'Sem anel' }[t]}</span></div>`), s = l.firstChild; if (i) s.append(figura(i)); s.classList.toggle('on', !!i && sel === i); s.onclick = () => { sel = i; pinta() }; eq.append(l) }
    d.querySelector('.atr').textContent = `Vida ${a.vida} · Dano ${a.dano} · Defesa ${a.defesa}`
    for (let k = 0; k < 24; k++) { const i = h.itens[k], s = el(`<button class="slot" ${i ? `aria-label="${esc(i.nome)}"` : 'tabindex="-1"'}></button>`); if (i) { s.append(figura(i)); s.onclick = () => { sel = i; pinta() }; s.classList.toggle('on', sel === i) } g.append(s) }
    if (!sel) { dt.append(el(`<p class="nota" style="margin:auto">${h.itens.length ? 'Toque em um item para ver os detalhes.' : 'Derrote monstros e abra baús para achar equipamentos.'}</p>`)); return }
    const eqp = h.equip[sel.tipo] === sel, serve = sel.classe < 0 || sel.classe === h.classe, dif = eqp ? 0 : sel.valor - (h.equip[sel.tipo]?.valor || 0)
    dt.append(el(`<div><b style="color:${RARIDADES[sel.q].cor}">${esc(sel.nome)}</b><br>${RARIDADES[sel.q].nome} · ${linha(sel)}${eqp ? '' : serve ? ` (${dif >= 0 ? '+' : ''}${dif})` : `<br>Só para ${CLASSES[sel.classe].nome}`}</div>`))
    const bs = el('<div class="bs"></div>'), bt = (t, c, f, off) => { const b = el(`<button class="bt p ${c}">${t}</button>`); b.disabled = off; b.onclick = () => { f(); mudou(); pinta() }; bs.append(b) }, tira = () => { h.itens = h.itens.filter(o => o !== sel) }
    if (eqp) bt('Tirar', 'amarelo', () => { delete h.equip[sel.tipo]; h.itens.push(sel) }, h.itens.length >= 24)
    else { bt('Equipar', '', () => { tira(); if (h.equip[sel.tipo]) h.itens.push(h.equip[sel.tipo]); h.equip[sel.tipo] = sel }, !serve); bt('Largar', 'amarelo', () => { tira(); soltar(sel); sel = null }); bt(`Vender ${precoVenda(sel)}`, 'vermelho', () => { tira(); h.ouro += precoVenda(sel); sel = null }) }
    dt.append(bs)
  }; pinta()
}
export function loja(h, { mudou }) {
  const d = janela(`<h2>Mercado</h2><p class="nota" style="text-align:left;font-size:1rem">Poções curam metade da vida. Itens você vende pela mochila.</p><div style="display:flex;align-items:center;gap:1.2rem;margin:.8rem 0"><img src="ui/icone_pocao.webp" alt="" style="width:6rem"><div class="pilha" style="flex:1"><b class="q"></b><button class="bt a"></button><button class="bt amarelo b"></button></div></div>`)
  const pinta = () => { d.querySelector('.q').textContent = `Você tem ${h.pocoes} poções e ${h.ouro} de ouro`; const f = (s, n) => { const b = d.querySelector(s); b.textContent = `Comprar ${n} por ${n * PRECO_POCAO}`; b.disabled = h.ouro < n * PRECO_POCAO; b.onclick = () => { h.ouro -= n * PRECO_POCAO; h.pocoes += n; mudou(); pinta() } }; f('.a', 1); f('.b', 5) }; pinta()
}
export const rosto = g => ROSTO[g ? 1 : 0]
export { esc }
