import { CLASSES, RARIDADES, TIPOS, ESPACOS, EXTRAS, MATERIAIS, HAB, NIVEL_LINHA, MAX_RANK, MAX_MAIS, TROFEUS, PRECO_REFAZER, atributos, atualizar, novoHeroi, precoVenda, PRECO_POCAO, valorItem, nomeItem, desmontar, somaMat, receita, fazerItem, custoMais, temMat, gastar, qtdTrofeu, rank, pontos, podeSubir, subirHab, refazer } from './dados.js'
import * as Tela from './tela.js'
export const $ = s => document.querySelector(s)
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`)
const ROSTO = ['ui/rosto_homem.webp', 'ui/rosto_mulher.webp']
export const aviso = (t, grande) => { const p = document.createElement('p'); p.textContent = t; if (grande) p.className = 'grande'; $('#avisos').append(p); while ($('#avisos').children.length > 4) $('#avisos').firstChild.remove(); setTimeout(() => p.remove(), 3200) }

// ---------------- personagens salvos neste aparelho
const CH = 'rpgcoop.v1'
export const save = { herois: [], atual: 0, ler() { try { Object.assign(this, JSON.parse(localStorage.getItem(CH)) || {}) } catch {} this.herois = (this.herois || []).filter(h => h && h.id).map(atualizar); this.atual = Math.min(this.atual | 0, Math.max(0, this.herois.length - 1)) }, gravar() { try { localStorage.setItem(CH, JSON.stringify({ herois: this.herois, atual: this.atual })) } catch {} }, get h() { return this.herois[this.atual] } }
const paraCodigo = h => 'RPG1.' + btoa(unescape(encodeURIComponent(JSON.stringify(h))))
function deCodigo(c) { const h = JSON.parse(decodeURIComponent(escape(atob(c.trim().replace(/^RPG1\./, ''))))); if (!h.id || !CLASSES[h.classe]) throw 0; const b = novoHeroi(h.nome, h.genero ? 1 : 0, h.classe); return atualizar({ ...b, ...h, itens: Array.isArray(h.itens) ? h.itens : [], equip: h.equip || {} }) }
// Guarda uma copia; se ja existir, fica a mais avancada.
export function guardar(h, visita) { atualizar(h); const i = save.herois.findIndex(o => o.id === h.id); if (i < 0) { save.herois.push({ ...h, visita }); save.gravar(); return true } if ((h.total || 0) >= (save.herois[i].total || 0)) { save.herois[i] = { ...h, visita: save.herois[i].visita }; save.gravar(); return true } return false }

// ---------------- menu
export function menu({ jogar, entrar, mudou, sala, erro }) {
  const m = $('#menu'); m.hidden = false; const tela = h => { m.innerHTML = ''; const p = el(`<div class="pm">${h}</div>`); m.append(p); return p }
  const inicio = e => {
    if (!save.herois.length) return criar(true)
    const h = save.h, p = tela(`<div class="pilha"><div class="ficha"><button aria-label="Anterior">‹</button><div><img src="${ROSTO[h.genero]}" alt=""><span><b>${esc(h.nome)}</b><small>${CLASSES[h.classe].nome} · Nível ${h.nivel}${h.visita ? '<br>cópia do outro jogador' : ''}</small></span></div><button aria-label="Próximo">›</button></div>
      <button class="bt j">Jogar</button><button class="bt amarelo e">Entrar com código</button><div class="dois"><button class="bt p amarelo n">Novo herói</button><button class="bt p amarelo b">Backup</button></div><div class="dois tl"><button class="bt p amarelo tc">${Tela.cheia() ? 'Sair da tela cheia' : 'Tela cheia'}</button>${Tela.podeInstalar() ? '<button class="bt p amarelo in">Instalar app</button>' : ''}</div><p class="nota ${e ? 'erro' : 'dica'}">${e ? esc(e) : 'Quem toca em Jogar cria a partida. O outro entra com o código.'}</p></div>`)
    const [a, b] = p.querySelectorAll('.ficha>button'); a.disabled = b.disabled = save.herois.length < 2; a.style.opacity = b.style.opacity = save.herois.length < 2 ? .25 : 1
    const ir = d => { save.atual = (save.atual + d + save.herois.length) % save.herois.length; save.gravar(); mudou(); inicio() }; a.onclick = () => ir(-1); b.onclick = () => ir(1)
    p.querySelector('.j').onclick = () => { Tela.aoJogar(); jogar() }; p.querySelector('.e').onclick = () => codigo(); p.querySelector('.n').onclick = () => criar(); p.querySelector('.b').onclick = backup; p.querySelector('.tc').onclick = Tela.alternar; p.querySelector('.in')?.addEventListener('click', Tela.instalar); Tela.quandoMudar(() => { const b = p.isConnected && p.querySelector('.tc'); if (b) b.textContent = Tela.cheia() ? 'Sair da tela cheia' : 'Tela cheia' })
  }
  const codigo = v => { const p = tela(`<div class="pilha"><h2>Código da partida</h2><input class="cod" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Código da partida"><button class="bt ok">Entrar</button><button class="bt amarelo v">Voltar</button><p class="nota">O código aparece no alto da tela de quem criou a partida.</p></div>`), i = p.querySelector('input'); i.value = v || ''; p.querySelector('.v').onclick = () => inicio(); const ok = () => { if (i.value.trim().length < 4) { p.querySelector('.nota').textContent = 'O código tem 4 letras ou números.'; p.querySelector('.nota').classList.add('erro'); return } p.querySelector('.ok').disabled = true; p.querySelector('.ok').textContent = 'Conectando...'; Tela.aoJogar(); entrar(i.value) }; p.querySelector('.ok').onclick = ok; i.onkeydown = e => e.key === 'Enter' && ok(); if (!v) i.focus() }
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
const IMG = {}; for (const n of ['itens', 'habs', 'painel', 'botao_vermelho', 'botao_amarelo']) { IMG[n] = new Image(); IMG[n].src = `ui/${n}.webp` }
export const sprH = (c, i, k = '') => `<i class="spr h ${k}" style="background-position:${i / 8 * 100}% ${c / 2 * 100}%"></i>`
export const sprI = (n, k = '') => `<i class="spr ${k}" style="background-position:${(n % 9) / 8 * 100}% ${Math.floor(n / 9) / 2 * 100}%"></i>`
const MATS = Object.keys(MATERIAIS), iconeDe = i => i.tipo === 'arma' ? 18 + i.classe : i.tipo === 'armadura' ? 21 + i.classe : { anel: 24, amuleto: 25, botas: 26 }[i.tipo]
const figura = i => el(`<span class="fig" style="--c:${RARIDADES[i.q].cor}">${sprI(iconeDe(i))}${i.mais ? `<em>+${i.mais}</em>` : ''}</span>`)
const un = (r, v) => r[0] === '%' ? `+${v}${r}` : `+${v} ${/^de /.test(r) ? r : 'de ' + r}`
const linha = i => un(TIPOS[i.tipo].rotulo, valorItem(i)), extras = i => (i.extra || []).map(([k, v]) => un(EXTRAS[k][0], v)).join(' · ')
const NOMES = { arma: 'Arma', armadura: 'Armadura', anel: 'Anel', amuleto: 'Amuleto', botas: 'Botas' }
export function mochila(h, { mudou, soltar }) {
  let sel = null, aba = 0
  const d = janela(`<div class="bolsa"><div class="eq"></div><div><h2><button class="aba">Itens</button><button class="aba">Materiais</button><small></small></h2><div class="grade"></div></div></div><div class="det"></div>`), abas = d.querySelectorAll('.aba'); abas.forEach((b, i) => b.onclick = () => { aba = i; sel = null; pinta() })
  const pinta = () => {
    const eq = d.querySelector('.eq'), g = d.querySelector('.grade'), dt = d.querySelector('.det'), a = atributos(h); eq.innerHTML = g.innerHTML = dt.innerHTML = ''; abas.forEach((b, i) => b.classList.toggle('on', i === aba)); d.querySelector('small').textContent = aba ? '' : `${h.itens.length}/24`
    for (const t of ESPACOS) { const i = h.equip[t], s = el(`<button class="slot" aria-label="${NOMES[t]}"></button>`); s.append(i ? figura(i) : el(`<small>${NOMES[t]}</small>`)); s.classList.toggle('on', !!i && sel === i); s.onclick = () => { sel = i || null; pinta() }; eq.append(s) }
    eq.append(el(`<p>Vida ${a.vida}<br>Dano ${a.dano}<br>Defesa ${a.defesa}<br>Crítico ${a.crit}%</p>`))
    if (aba) { g.classList.add('mt'); for (const [k, m] of Object.entries(MATERIAIS)) g.append(el(`<div class="mat ${h.mat[k] ? '' : 'zero'}">${sprI(MATS.indexOf(k))}<b>${h.mat[k] || 0}</b><span>${m.nome}<small>${m.de}</small></span></div>`)); dt.append(el('<p class="nota" style="margin:auto">Use na ferraria da vila para criar e melhorar equipamentos.</p>')); return } g.classList.remove('mt')
    for (let k = 0; k < 24; k++) { const i = h.itens[k], s = el(`<button class="slot" ${i ? `aria-label="${esc(i.nome)}"` : 'tabindex="-1"'}></button>`); if (i) { s.append(figura(i)); s.onclick = () => { sel = i; pinta() }; s.classList.toggle('on', sel === i); if (i.classe < 0 || i.classe === h.classe) { if (valorItem(i) > (h.equip[i.tipo] ? valorItem(h.equip[i.tipo]) : 0)) s.append(el('<u>▲</u>')) } else s.classList.add('nao') } g.append(s) }
    if (!sel) { dt.append(el(`<p class="nota" style="margin:auto">${h.itens.length ? 'Toque em um item para ver os detalhes. A seta mostra o que é melhor que o equipado.' : 'Derrote monstros e abra baús para achar equipamentos.'}</p>`)); return }
    const eqp = h.equip[sel.tipo] === sel, serve = sel.classe < 0 || sel.classe === h.classe, dif = eqp ? 0 : valorItem(sel) - (h.equip[sel.tipo] ? valorItem(h.equip[sel.tipo]) : 0)
    dt.append(el(`<div><b style="color:${RARIDADES[sel.q].cor}">${esc(nomeItem(sel))}</b> <small>${RARIDADES[sel.q].nome}</small><br>${linha(sel)}${eqp ? '' : serve ? ` (${dif >= 0 ? '+' : ''}${dif})` : ` · só para ${CLASSES[sel.classe].nome}`}${extras(sel) ? `<br><span class="ex">${extras(sel)}</span>` : ''}</div>`))
    const bs = el('<div class="bs"></div>'), bt = (t, c, f, off) => { const b = el(`<button class="bt p ${c}">${t}</button>`); b.disabled = off; b.onclick = () => { f(); mudou(); pinta() }; bs.append(b) }, tira = () => { h.itens = h.itens.filter(o => o !== sel) }
    if (eqp) bt('Tirar', 'amarelo', () => { delete h.equip[sel.tipo]; h.itens.push(sel) }, h.itens.length >= 24)
    else { bt('Equipar', '', () => { tira(); if (h.equip[sel.tipo]) h.itens.push(h.equip[sel.tipo]); h.equip[sel.tipo] = sel }, !serve); bt('Desmontar', 'amarelo', () => { tira(); const m = desmontar(sel); somaMat(h, m); aviso(Object.entries(m).map(([k, n]) => `+${n} ${MATERIAIS[k].nome.toLowerCase()}`).join(', ')); sel = null }); bt('Largar', 'amarelo', () => { tira(); soltar(sel); sel = null }); bt(`Vender ${precoVenda(sel)}`, 'vermelho', () => { tira(); h.ouro += precoVenda(sel); sel = null }) }
    dt.append(bs)
  }; pinta()
}
// ---------------- arvore de habilidades
export function arvore(h, { mudou, teclas }) {
  const l = HAB[h.classe]; let sel = h.atalhos.find(v => v != null) ?? 0
  const d = janela(`<div class="arv"><div class="ramos"></div><div class="lado"></div></div>`); d.classList.add('alta')
  const pinta = () => {
    const t = d.querySelector('.ramos'), q = d.querySelector('.lado'), p = pontos(h); t.innerHTML = q.innerHTML = ''
    t.append(el(`<svg viewBox="0 0 300 300" preserveAspectRatio="none">${l.map(s => s.req == null ? '' : (() => { const o = l[s.req], on = rank(h, s.req) > 0; return `<path d="M${o.col * 100 + 50} ${o.lin * 100 + 50}L${s.col * 100 + 50} ${s.lin * 100 + 50}" stroke="${on ? '#58ae46' : '#8a6a4a'}"/>` })()).join('')}</svg>`))
    l.forEach((s, i) => { const n = rank(h, i), sobe = podeSubir(h, i), b = el(`<button class="no ${n ? '' : 'off'} ${sobe ? 'sobe' : ''} ${sel === i ? 'on' : ''}" style="grid-area:${s.lin + 1}/${s.col + 1}" aria-label="${s.nome}">${sprH(h.classe, i)}<b>${n}/${MAX_RANK}</b></button>`); b.onclick = () => { sel = i; pinta() }; t.append(b) })
    const s = l[sel], n = rank(h, sel), falta = h.nivel < NIVEL_LINHA[s.lin] ? `Precisa do nível ${NIVEL_LINHA[s.lin]}.` : s.req != null && !rank(h, s.req) ? `Precisa de ${l[s.req].nome}.` : n >= MAX_RANK ? 'No máximo.' : p < 1 ? 'Sem pontos. Cada nível dá um.' : ''
    q.append(el(`<div><h2>${s.nome}</h2><p class="nota l">${s.a ? 'Habilidade · recarga ' + s.espera + ' s' : 'Sempre ativa'} · nível ${n}/${MAX_RANK}</p><p>${s.d(Math.max(1, n))}</p>${n && n < MAX_RANK ? `<p class="prox">Próximo: ${s.d(n + 1)}</p>` : ''}</div>`))
    const b = el(`<button class="bt p">${n ? 'Melhorar' : 'Aprender'} (${p} ${p === 1 ? 'ponto' : 'pontos'})</button>`); b.disabled = !podeSubir(h, sel); b.onclick = () => { subirHab(h, sel); mudou(); pinta() }; q.append(b); if (falta) q.append(el(`<p class="nota l">${falta}</p>`))
    if (s.a && n) { const at = el(`<div class="atl"><span>Usar no botão</span></div>`); h.atalhos.forEach((v, k) => { const c = el(`<button class="${v === sel ? 'on' : ''}">${v != null ? sprH(h.classe, v) : ''}<b>${teclas ? 'ERT'[k] : k + 1}</b></button>`); c.onclick = () => { const de = h.atalhos.indexOf(sel); if (de >= 0) h.atalhos[de] = h.atalhos[k]; h.atalhos[k] = sel; if (de === k) h.atalhos[k] = sel; mudou(); pinta() }; at.append(c) }); q.append(at) }
    const gasto = h.nivel - p; if (gasto > 1) { const z = el(`<button class="bt p vermelho rz">Refazer árvore (${PRECO_REFAZER(h)} de ouro)</button>`); z.disabled = h.ouro < PRECO_REFAZER(h); z.onclick = () => { h.ouro -= PRECO_REFAZER(h); refazer(h); sel = 0; mudou(); pinta() }; q.append(z) }
  }; pinta()
}
// ---------------- ferraria
const custo = (h, c) => `<div class="custo">${Object.entries(c.mat).map(([k, n]) => { const tem = k === 'trofeu' ? qtdTrofeu(h) : h.mat[k] || 0; return `<span class="${tem >= n ? '' : 'falta'}">${sprI(k === 'trofeu' ? MATS.indexOf(TROFEUS.find(t => h.mat[t]) || 'coroa') : MATS.indexOf(k))}<b>${tem}/${n}</b><small>${k === 'trofeu' ? 'Troféu de chefe' : MATERIAIS[k].nome}</small></span>` }).join('')}<span class="${h.ouro >= c.ouro ? '' : 'falta'}"><img src="ui/icone_moeda.webp" alt=""><b>${c.ouro}</b><small>Ouro</small></span></div>`
export const ELIXIR = { mat: { esporo: 3, cristal: 1 }, ouro: 60 }, POCOES = { mat: { esporo: 2, gosma: 2 }, ouro: 15 }
export function forja(h, { mudou, elixir, feito }) {
  let aba = 0, tipo = 'arma', q = 1, sel = null; const d = janela(`<div class="abas"><button class="aba">Criar</button><button class="aba">Melhorar</button><button class="aba">Alquimia</button><span class="ou"></span></div><div class="corpo"></div>`); d.classList.add('alta'); const abas = d.querySelectorAll('.aba'); abas.forEach((b, i) => b.onclick = () => { aba = i; pinta() })
  const nivel = () => Math.max(1, (h.andar || 1) + 1), fazer = (c, f) => { if (!temMat(h, c)) return; gastar(h, c); f(); mudou(); pinta() }
  const pinta = () => {
    abas.forEach((b, i) => b.classList.toggle('on', i === aba)); d.querySelector('.ou').textContent = h.ouro + ' de ouro'; const c = d.querySelector('.corpo'); c.innerHTML = ''
    if (!aba) {
      const l = el('<div class="fila"></div>'); for (const t of ESPACOS) { const b = el(`<button class="slot ${t === tipo ? 'on' : ''}" aria-label="${NOMES[t]}">${sprI(iconeDe({ tipo: t, classe: h.classe }))}</button>`); b.onclick = () => { tipo = t; pinta() }; l.append(b) } c.append(l)
      const r = el('<div class="fila"></div>'); for (const k of [1, 2, 3]) { const b = el(`<button class="rar ${k === q ? 'on' : ''}" style="--c:${RARIDADES[k].cor}">${RARIDADES[k].nome}</button>`); b.onclick = () => { q = k; pinta() }; r.append(b) } c.append(r)
      const cu = receita(tipo, q, nivel()), v = TIPOS[tipo], m = Math.round((v.base + v.porNivel * nivel()) * RARIDADES[q].mult); c.append(el(`<p class="desc"><b>${v.nome[Math.max(0, h.classe)]}</b>: cerca de ${un(v.rotulo, Math.max(1, Math.round(m * 1.07)))} e ${q} ${q > 1 ? 'bônus extras' : 'bônus extra'}.${q < 3 ? '<br><small>Fica mais forte a cada andar novo que você alcança.</small>' : ''}</p>`), el(custo(h, cu)))
      const b = el(`<button class="bt">Forjar</button>`); b.disabled = !temMat(h, cu) || h.itens.length >= 24; b.onclick = () => fazer(cu, () => { const i = fazerItem(tipo, h.classe, q, nivel(), true); h.itens.push(i); feito(); aviso(`Você forjou ${i.nome}: ${linha(i)}`) }); c.append(b); if (h.itens.length >= 24) c.append(el('<p class="nota">Mochila cheia.</p>'))
    } else if (aba === 1) {
      const eq = ESPACOS.map(t => h.equip[t]).filter(Boolean); if (!eq.includes(sel)) sel = eq[0]; if (!sel) return c.append(el('<p class="nota" style="margin-top:3rem">Equipe um item para poder melhorar.</p>'))
      const l = el('<div class="fila"></div>'); for (const i of eq) { const b = el(`<button class="slot ${i === sel ? 'on' : ''}" aria-label="${esc(i.nome)}"></button>`); b.append(figura(i)); b.onclick = () => { sel = i; pinta() }; l.append(b) } c.append(l)
      const n = sel.mais || 0; if (n >= MAX_MAIS) return c.append(el(`<p class="desc"><b>${esc(nomeItem(sel))}</b><br>Já está no máximo: ${linha(sel)}.</p>`)); const cu = custoMais(sel); c.append(el(`<p class="desc"><b style="color:${RARIDADES[sel.q].cor}">${esc(nomeItem(sel))}</b><br>${linha(sel)} vira ${linha({ ...sel, mais: n + 1 })}</p>`), el(custo(h, cu))); const b = el(`<button class="bt">Melhorar para +${n + 1}</button>`); b.disabled = !temMat(h, cu); b.onclick = () => fazer(cu, () => { sel.mais = n + 1; feito(); aviso(`${nomeItem(sel)}!`) }); c.append(b)
    } else for (const [ic, n, t, cu, f] of [[16, '3 poções de vida', 'Curam metade da vida.', POCOES, () => { h.pocoes += 3 }], [15, 'Elixir de força', 'Bebe na hora: mais 25% de dano por 5 minutos.', ELIXIR, elixir]]) { const x = el(`<div class="rec">${sprI(ic)}<div><b>${n}</b><small>${t}</small>${custo(h, cu)}</div><button class="bt p">Fazer</button></div>`), b = x.querySelector('.bt'); b.disabled = !temMat(h, cu); b.onclick = () => fazer(cu, () => { f(); feito(); aviso(n + '!') }); c.append(x) }
  }; pinta()
}
export function loja(h, { mudou }) {
  const d = janela(`<h2>Mercado</h2><p class="nota" style="text-align:left;font-size:1rem">Poções curam metade da vida. Itens você vende pela mochila.</p><div style="display:flex;align-items:center;gap:1.2rem;margin:.8rem 0"><img src="ui/icone_pocao.webp" alt="" style="width:6rem"><div class="pilha" style="flex:1"><b class="q"></b><button class="bt a"></button><button class="bt amarelo b"></button></div></div>`)
  const pinta = () => { d.querySelector('.q').textContent = `Você tem ${h.pocoes} poções e ${h.ouro} de ouro`; const f = (s, n) => { const b = d.querySelector(s); b.textContent = `Comprar ${n} por ${n * PRECO_POCAO}`; b.disabled = h.ouro < n * PRECO_POCAO; b.onclick = () => { h.ouro -= n * PRECO_POCAO; h.pocoes += n; mudou(); pinta() } }; f('.a', 1); f('.b', 5) }; pinta()
}
export const rosto = g => ROSTO[g ? 1 : 0]
export { esc }
