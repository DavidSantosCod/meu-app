import * as T from 'three'
import { CLASSES, MONSTROS, HAB, MATERIAIS, TROFEUS, atributos as calc, atualizar, danoRecebido, xpPara, RARIDADES, pontos, rank, chefeDo } from './dados.js'
import { cacheMapas, mover } from './mapa.js'
import { Sala } from './sala.js'
import { abrirSala, entrarSala } from './rede.js'
import { carregar, montarZona, Heroi, Monstro, lootMesh, Efeitos, P, Luz } from './mundo3d.js'
import { $, el, aviso, save, guardar, menu, mochila, loja, arvore, forja, sprH, janela, fecharJanela, rosto, esc } from './ui.js'
import { toque, alternar } from './tela.js'

document.body.classList.add(toque ? 'toque' : 'teclado')
const atributos = (h, j = J) => calc(h, j && h === j.h ? ativos(j) : {})
const ativos = j => { const o = {}; for (const k in j.b) if (j.b[k].ate > j.t) o[k] = j.b[k].n; return o }
const R = new T.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' }); let pr = Math.min(devicePixelRatio, toque ? 1.6 : 2)
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping
const cena = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 220), DIR = new T.Vector3(1, .99, 1).normalize(), foco = new T.Vector3(), DIRM = new T.Vector3(1, .42, 1).normalize(); let alt = 3
const hemi = new T.HemisphereLight('#fff8e6', '#7fae6a', 2), sol = new T.DirectionalLight('#fff0cf', 2.4), lamp = new T.PointLight('#ffb35c', 0, 17, 1.1)
sol.castShadow = true; sol.shadow.mapSize.set(toque ? 1024 : 2048, toque ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .04; cena.add(hemi, sol, sol.target, lamp)
P.iniciar(cena, toque ? 520 : 1000); Luz.iniciar(cena, toque ? 2 : 4, toque ? 2 : 3)
const fx = new Efeitos(cena), tam = () => { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false) }; addEventListener('resize', tam); tam()

let J = null // partida em andamento
let zona3d, mapaAtual, previa, mapaDe = cacheMapas()
function irZona(z, sem) {
  if (zona3d) { cena.remove(zona3d.raiz); zona3d.limpar() } fx.limpar(); mapaAtual = mapaDe(sem, z); zona3d = montarZona(mapaAtual); cena.add(zona3d.raiz)
  const v = !z; cena.background = new T.Color(v ? '#a9dcc0' : '#17131f'); cena.fog = null
  hemi.color.set(v ? '#fff8e6' : '#c9b6ff'); hemi.groundColor.set(v ? '#7fae6a' : '#5a4050'); hemi.intensity = v ? 1.55 : .95; sol.intensity = v ? 2.3 : .8; sol.color.set(v ? '#fff0cf' : '#ffd9b0'); lamp.intensity = v ? 0 : 20
}

// ------------------------------------------------ menu
function mostrarPrevia(h = save.h) { if (previa) cena.remove(previa.raiz); previa = null; if (!h) return; previa = new Heroi(h.genero, h.classe); previa.r = .62; previa.x = -10; previa.z = 5.6; cena.add(previa.raiz) }
function abrirMenu(erro) { $('#hud').hidden = true; fecharJanela(); irZona(0, 1); mostrarPrevia(); foco.set(0, 1, 0); alt = 3; menu({ jogar: criarPartida, entrar: entrarPartida, mudou: mostrarPrevia, erro, sala: abrirMenu.usou ? null : new URLSearchParams(location.search).get('sala') }); abrirMenu.usou = true }

// ------------------------------------------------ partida
let relogio
function base() { const h = atualizar(save.h), at = calc(h); return { h, vida: at.vida, zona: 0, x: 0, z: 0, r: .7, v: 0, esp: 0, rec: {}, b: {}, bar: null, golpes: [], pocas: [], inv: 0, espE: 0, jog: new Map(), mon: new Map(), loot: new Map(), baus: [], t: 0, regen: 0, ultimoDano: -9, id: 'eu' } }
function comecar(j) { J = j; if (previa) cena.remove(previa.raiz); previa = null; $('#menu').hidden = true; $('#hud').hidden = false; $('#eu-ret .rosto').src = rosto(j.h.genero); try { navigator.wakeLock?.request('screen').catch(() => {}) } catch {} hud() }
function criarPartida() {
  const j = base(), s = j.sala = new Sala(1 + Math.floor(Math.random() * 1e6)); let n = 1; comecar(j); j.enviar = m => s.receber('eu', m); s.entrar('eu', j.h, m => receber(m))
  const conv = new Map()
  j.rede = abrirSala(c => {
    const id = 'c' + n++
    c.on('data', m => {
      if (!m || J !== j) return
      if (m.t === 'heroi' && m.h?.id && !conv.has(id)) {
        if (s.jog.size >= 4) { c.send({ t: 'cheia' }); return setTimeout(() => c.close(), 500) }
        conv.set(id, c); const meu = save.herois.find(o => o.id === m.h.id); if (meu && (meu.total || 0) > (m.h.total || 0)) c.send({ t: 'versao', h: { ...meu, visita: undefined } }); else guardar(m.h, true)
        s.entrar(id, m.h, x => c.open && c.send(x)); aviso(`${String(m.h.nome).slice(0, 14)} entrou na partida!`)
      } else if (m.t === 'copia' && m.h?.id) { if (m.h.id !== j.h.id) guardar(m.h, true); const p = s.jog.get(id); if (p) p.h = s.resumo(m.h) } else if (conv.has(id)) s.receber(id, m)
    })
    c.on('close', () => { const p = s.jog.get(id); if (p) { aviso(`${p.h.nome} saiu da partida.`); s.sair(id) } conv.delete(id) })
  }, e => { if (J !== j) return; if (e.codigo) j.codigo = e.codigo; j.semRede = e.erro; hud() })
  // O relogio roda fora da tela principal para a partida nao parar se a aba perder o foco.
  relogio = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)']))); let u = performance.now(); relogio.onmessage = () => { const a = performance.now(), d = Math.min(.25, (a - u) / 1000); u = a; for (let k = d; k > .001; k -= .05) s.passo(Math.min(.05, k)) }
  j.fechar = () => { relogio.terminate(); j.rede.fechar() }
}
function entrarPartida(cod) {
  const h = save.h; let j; const r = entrarSala(cod, {
    aberto: env => { j = base(); j.convidado = true; j.codigo = cod.toUpperCase().trim(); j.enviar = env; j.rede = r; j.fechar = () => r.fechar(); comecar(j); env({ t: 'heroi', h }) },
    msg: m => { if (j && J === j) receber(m) }, fim: t => { if (j) { if (J === j) sair(t) } else abrirMenu(t) },
  })
}
function sair(t) { const j = J; J = null; gravar(j); j.fechar(); for (const c of [j.jog, j.mon, j.loot]) for (const o of c.values()) cena.remove(o.raiz || o.m || o); $('#rotulos').innerHTML = ''; $('#grupo').innerHTML = ''; mapaDe = cacheMapas(); abrirMenu(t) }
function gravar(j = J) { if (!j) return; save.gravar(); if (j.convidado) j.enviar({ t: 'copia', h: j.h }) }
let gravarEm = 0; const sujou = () => { gravarEm ||= performance.now() + 1200; hud() }

function receber(m) {
  const j = J; if (!j) return
  if (m.t === 'oi') { j.id = m.id; j.sem = m.semente; mudarZona(0); return }
  if (m.t === 'cheia') return sair('Essa partida já tem 4 jogadores.')
  if (m.t === 'versao') { const d = janela(`<h2>Seu herói evoluiu!</h2><p>${esc(m.h.nome)} jogou no outro aparelho e chegou ao nível ${m.h.nivel | 0}. Aqui está no nível ${j.h.nivel}.</p><div class="pilha"><button class="bt s">Usar a versão nível ${m.h.nivel | 0}</button><button class="bt amarelo n">Continuar com a minha</button></div>`); d.querySelector('.n').onclick = fecharJanela; d.querySelector('.s').onclick = () => { const v = j.h.visita; Object.assign(j.h, atualizar(m.h)); if (!v) delete j.h.visita; j.vida = atributos(j.h).vida; fecharJanela(); gravar(); hud(); aviso('Herói atualizado!') }; return }
  if (m.t !== 's' || !j.sem) return
  const vj = new Set()
  for (const [id, h, x, z, r, v, vida, max, zn, morto, fl] of m.j) {
    if (id === j.id) continue; vj.add(id); let p = j.jog.get(id); if (!p) j.jog.set(id, p = { id }); const novo = p.zona !== zn; Object.assign(p, { h, ax: x, az: z, ar: r, v, vida, max, zona: zn, morto })
    if (zn !== j.zona) { if (p.hv) { cena.remove(p.hv.raiz); p.hv = null } } else if (!p.hv || p.g !== h.genero + '' + h.classe) { if (p.hv) cena.remove(p.hv.raiz); p.hv = new Heroi(h.genero, h.classe); p.g = h.genero + '' + h.classe; p.hv.x = x; p.hv.z = z; cena.add(p.hv.raiz) } else if (novo) { p.hv.x = x; p.hv.z = z }
    if (p.hv) { if (fl & 1 && !(p.fl & 1)) p.hv.rolar(); p.hv.estado(fl, h.aq) } p.fl = fl
  }
  for (const [id, p] of j.jog) if (!vj.has(id)) { if (p.hv) cena.remove(p.hv.raiz); p.rot?.remove(); j.jog.delete(id) }
  if (m.zona !== j.zona) return
  for (const e of m.e) evento(e)
  const vm = new Set(); for (const [id, tp, x, z, r, v, mx, an, nv, el, st] of m.m) { vm.add(id); let o = j.mon.get(id); if (!o) { o = new Monstro(id, tp, nv, el); j.mon.set(id, o); cena.add(o.raiz) } o.estado(x, z, r, v, mx, an, st) }
  for (const [id, o] of j.mon) if (!vm.has(id)) { cena.remove(o.raiz); j.mon.delete(id) }
  const vl = new Set(); for (const l of m.l) { vl.add(l.id); if (!j.loot.has(l.id)) { const g = lootMesh(l); cena.add(g); j.loot.set(l.id, { ...l, m: g, t: 0 }) } } for (const [id, l] of j.loot) if (!vl.has(id)) { cena.remove(l.m); j.loot.delete(id) }
  m.b.forEach((a, i) => { if (a && !j.baus[i]) { j.baus[i] = 1; const b = zona3d.baus[i]; if (b) zona3d.vivos.push((t, dt) => { const r = b.userData.tampa.rotation; r.x += (-1.9 - r.x) * Math.min(1, dt * 9) }) } })
}
const NUM = []
function numero(x, y, z, t, c) { const s = document.createElement('span'); s.className = c; s.textContent = t; $('#rotulos').append(s); NUM.push({ s, x: x + Math.random() * .5 - .25, y, z, t: 0 }); if (NUM.length > 40) NUM.shift().s.remove() }
const CORES = { gosma: '#45b4ea', rei: '#a06be0', cogumelo: '#e2574a', fantasma: '#b9e6f5', golem: '#8d93a3', matriarca: '#ff5a48', colosso: '#ff8a1f', ceifador: '#4fe3ff' }
const lugar = id => { const j = J, eu = id === j.id, p = eu ? j : j.jog.get(id); return p && { eu, p, x: eu ? j.x : p.hv?.x, z: eu ? j.z : p.hv?.z, hv: p.hv } }
function evento(ev) {
  const [t, a, b, c, d, e, f, g] = ev, j = J, o = j.mon.get(a)
  if (t === 'dano' && o) {
    if (!e) o.ferir(); numero(o.x, o.alt + .2, o.z, b, e ? 'q' : c ? 'c' : 'd'); if (!e) { P.jorro(o.x, o.alt * .55, o.z, c ? 12 : 6, c ? 7 : 4.5, { cor: c ? ['#ffe15a', '#ffffff'] : ['#fff4cf', '#ffd08a'], t: .3, s0: c ? .55 : .36, tp: 1, fr: 3 }); if (c && d === j.id) fx.treme = Math.max(fx.treme, .2) }
    if (d === j.id && !j.morto) { const rb = j.at?.roubo; if (rb) curar(b * rb / 100, true) }
  } else if (t === 'morreu') {
    const ch = MONSTROS[c].chefe; if (o) { fx.estilhaco(o.x, .7, o.z, CORES[c], ch ? 30 : 9, ch ? 7 : 3); P.jorro(o.x, .8, o.z, ch ? 60 : 12, ch ? 8 : 3.5, { cor: [CORES[c], '#ffffff'], t: ch ? 1.1 : .5, s0: ch ? .8 : .45, fr: 2, vy: 1.5 }); if (ch) { for (let i = 0; i < 4; i++) fx.espera(i * .16, () => fx.explosao(o.x + Math.random() * 3 - 1.5, o.z + Math.random() * 3 - 1.5, 3, CORES[c])); fx.subir(o.x, o.z, '#ffe07a'); fx.treme = 1.2 } }
    if (!j.morto) ganharXp(b); if (ch) { aviso(`${MONSTROS[c].nome} caiu!`, 1); j.golpes = []; j.pocas = [] }
  } else if (t === 'atq') { const q = lugar(a); if (!q || q.x == null) return; if (!q.eu) q.hv?.atacar(-1); const k = q.p.h.classe; if (k === 0) { if (!q.eu) corteFx(q.x, q.z, c) } else if (k === 1) d.forEach(w => fx.flecha([q.x, q.z], w)); else fx.magia([q.x, q.z], d[0], CLASSES[2].raio, 0, 0) }
  else if (t === 'hab') { const q = lugar(a); if (!q) return; if (!q.eu) q.hv?.atacar(b); fx.hab(q.p.h.classe, b, c, d, e, q.x ?? f, q.z ?? g) }
  else if (t === 'efeito') {
    const q = lugar(a); if (!q || q.x == null) return; fx.subir(q.x, q.z, { cura: '#7dff8a', barreira: '#8a8aff', grito: '#ffd24a' }[b])
    if (q.eu && !j.morto) { const m = atributos(j.h).vida; if (b === 'cura') curar(m * (.2 + c * .06)); if (b === 'barreira') j.bar = { v: Math.round(m * (.2 + c * .06)), ate: j.t + 10 }; if (b === 'grito') j.b.grito = { n: c, ate: j.t + 10 } }
  } else if (t === 'bate') { o?.bater(); if (b === j.id) j.golpes.push({ em: j.t + .4, m: a, d: c, alc: d }); else fx.espera(.4, () => { const q = j.jog.get(b); if (q && !(q.fl & 1)) q.hv?.flash() }) }
  else if (t === 'aviso') { const [, f, x, z, A, B, R, T, D, cor, id] = ev; fx.aviso(f, x, z, A, B, R, T, cor); j.golpes.push({ em: j.t + T, f, x, z, a: A, b: B, r: R, d: D, id }) }
  else if (t === 'poca') { const [, x, z, R, T, D, cor] = ev; fx.poca(x, z, R, T, cor); j.pocas.push({ x, z, r: R, ate: j.t + T, d: D, px: j.t + .3 }) }
  else if (t === 'canta') o?.prepara(); else if (t === 'pula') o?.pular(b); else if (t === 'surge') fx.surge(a, b, c)
  else if (t === 'pego') { if (a === j.id || b.ouro || b.mat) recebi(b) }
  else if (t === 'bau') { const q = mapaAtual.baus[a]; if (q) { P.jorro(q.x, 1, q.z, 34, 4, { cor: ['#ffd24a', '#fff2b0'], t: 1, s0: .4, tp: 1, g: 5, vy: 4 }); fx.clarao(q.x, 1, q.z, '#ffd24a', 4, .5); Luz.clarao(q.x, 1.6, q.z, '#ffd24a', 60, .9) } }
}
// Cada aparelho confere se o proprio heroi estava na area do golpe.
function dentro(g) { const j = J, dx = j.x - g.x, dz = j.z - g.z, L = Math.hypot(dx, dz); if (g.f === 'c') return L < g.a + .2; if (g.f === 'a') return L < g.a + .1 && L > g.b - .1; const fx = Math.sin(g.r), fz = Math.cos(g.r), f = dx * fx + dz * fz; if (g.f === 'l') return f > -.3 && f < g.a && Math.abs(dx * fz - dz * fx) < g.b + .25; return L < g.a + .2 && (L < .6 || Math.acos(Math.max(-1, Math.min(1, f / L))) < g.b + .06) }
function golpes() {
  const j = J; if (j.golpes.length) { const ja = j.golpes.filter(g => g.em <= j.t); if (ja.length) { j.golpes = j.golpes.filter(g => g.em > j.t); for (const g of ja) if (g.f) { if (dentro(g)) levarDano(g.d) } else { const o = j.mon.get(g.m); if (o && !(o.st & 3 && !MONSTROS[o.tipo].chefe) && Math.hypot(o.x - j.x, o.z - j.z) < g.alc + .3) levarDano(g.d) } } }
  j.pocas = j.pocas.filter(p => p.ate > j.t); for (const p of j.pocas) if (p.px < j.t && Math.hypot(p.x - j.x, p.z - j.z) < p.r) { p.px = j.t + .5; levarDano(p.d, 1) }
}
const corteFx = (x, z, r) => { fx.corte(x, z, r, 3); Luz.clarao(x + Math.sin(r), 1.2, z + Math.cos(r), '#ffd89a', 12, .16, 6) }
function curar(v, quieto) { const j = J, m = atributos(j.h).vida; if (j.morto || j.vida >= m) return; j.vida = Math.min(m, j.vida + v); if (!quieto) numero(j.x, 2.4, j.z, '+' + Math.round(v), 'v'); hud() }
function ganharXp(v) { const h = J.h; h.xp += v; h.total = (h.total || 0) + v; let up = 0; while (h.nivel < 60 && h.xp >= xpPara(h.nivel)) { h.xp -= xpPara(h.nivel); h.nivel++; up = 1 } if (up) { J.vida = atributos(h).vida; aviso(`Nível ${h.nivel}!`, 1); aviso(`Você tem ${pontos(h)} ${pontos(h) === 1 ? 'ponto' : 'pontos'} de habilidade.`); fx.subir(J.x, J.z, '#ffe07a') } sujou() }
function levarDano(d, poca) {
  const j = J; if (j.morto || j.protegido > j.t) return; const at = atributos(j.h); if (j.inv > j.t || (!poca && Math.random() < at.evasao)) { if (!poca) numero(j.x, 2.5, j.z, 'Esquivou!', 'z'); return }
  d = Math.max(1, Math.round(danoRecebido(d, at.defesa) * (1 - at.dureza))); if (j.bar) { const q = Math.min(j.bar.v, d); j.bar.v -= q; d -= q; P.jorro(j.x, 1.2, j.z, 12, 4, { cor: '#9a9aff', t: .4, s0: .5 }); if (j.bar.v <= 0) j.bar = null; if (d <= 0) return numero(j.x, 2.5, j.z, 'Bloqueou', 'z') }
  j.vida -= d; j.ultimoDano = j.t; j.hv.flash(); numero(j.x, 2.4, j.z, '-' + d, 'h'); if (!poca) fx.treme = Math.max(fx.treme, .3); $('#dor').style.opacity = .55; setTimeout(() => $('#dor').style.opacity = 0, 120); if (j.vida <= 0) morrer(); hud()
}
function morrer() { const j = J, p = Math.round(j.h.ouro * .1); j.vida = 0; j.morto = true; j.bar = null; j.rol = null; j.golpes = []; j.pocas = []; j.h.ouro -= p; aviso('Você caiu!', 1); if (p) aviso(`Perdeu ${p} de ouro e acordou na vila.`); fx.estilhaco(j.x, 1, j.z, '#ffffff', 12); setTimeout(() => { if (J !== j) return; j.morto = false; j.vida = atributos(j.h).vida; j.protegido = j.t + 3; mudarZona(0); sujou() }, 2200); sujou() }
function recebi(l) { const h = J.h; if (l.ouro) { h.ouro += l.ouro; numero(J.x, 2.3, J.z, '+' + l.ouro, 'g') } else if (l.pocao) { h.pocoes++; aviso('+1 poção') } else if (l.mat) { h.mat[l.mat] = (h.mat[l.mat] || 0) + (l.n || 1); aviso(`+${l.n || 1} ${MATERIAIS[l.mat].nome.toLowerCase()}`, TROFEUS.includes(l.mat)) } else if (l.item) { h.itens.push(l.item); aviso(`${l.item.nome} (${RARIDADES[l.item.q].nome.toLowerCase()})`) } sujou() }
function mudarZona(z) {
  const j = J, volta = j.zona && !z; j.golpes = []; j.pocas = []; j.rol = null; j.vistoChefe = 0; for (const c of [j.mon, j.loot]) { for (const o of c.values()) cena.remove(o.raiz || o.m); c.clear() } for (const p of j.jog.values()) if (p.hv) { cena.remove(p.hv.raiz); p.hv = null }
  irZona(z, j.sem); j.zona = z; j.baus = []; const i = mapaAtual.inicio; j.x = volta && !j.voltou ? -20 : i[0]; j.z = volta ? -21 : i[1]; if (volta && j.morto === false && j.protegido > j.t) { j.x = i[0]; j.z = i[1] } j.alvo = null
  if (!j.hv) { j.hv = new Heroi(j.h.genero, j.h.classe); cena.add(j.hv.raiz) } foco.set(j.x, .8, j.z); if (z > (j.h.andar || 1)) { j.h.andar = z; sujou() } if (z) aviso('Andar ' + z, 1); pos(true); hud()
}

// ------------------------------------------------ comandos
const T0 = new Set(), mouse = { x: 0, y: 0, b: false }; let joy = null, atqBt = false
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || !J) return; if (e.repeat) return T0.has(e.code) && e.preventDefault(); T0.add(e.code); if (e.code === 'Escape') { $('#janela').hidden ? menuJogo() : fecharJanela() } if (!$('#janela').hidden && !/Key[IK]/.test(e.code)) return; const sk = ['KeyE', 'KeyR', 'KeyT'].indexOf(e.code); if (sk >= 0) usar(sk); if (/Shift/.test(e.code)) esquivar(); if (e.code === 'KeyK') $('#janela').hidden ? abrirArvore() : fecharJanela(); if (e.code === 'KeyQ') beber(); if (e.code === 'KeyF') agir(); if (e.code === 'KeyI') $('#janela').hidden ? abrirMochila() : fecharJanela(); if (/Space|Arrow/.test(e.code)) e.preventDefault() })
addEventListener('keyup', e => T0.delete(e.code)); addEventListener('blur', () => { T0.clear(); mouse.b = false; atqBt = false })
const tela = $('#tela')
tela.addEventListener('pointerdown', e => { if (!J) return; if (e.pointerType === 'mouse') { if (e.button === 2) return esquivar(); mouse.b = e.button === 0; mouse.x = e.clientX; mouse.y = e.clientY; return } if (e.clientX < innerWidth * .55 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const q = $('#joy'), w = q.offsetWidth; q.style.cssText = `left:${e.clientX - w / 2}px;top:${e.clientY - w / 2}px;bottom:auto;opacity:.95` } })
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now() } if (joy?.id === e.pointerId) { const r = $('#joy').offsetWidth * .36; let dx = (e.clientX - joy.x) / r, dy = (e.clientY - joy.y) / r; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d } joy.dx = dx; joy.dy = dy; $('#joy-b').style.transform = `translate(${dx * r}px,${dy * r}px)` } })
const solta = e => { mouse.b = false; if (joy?.id === e.pointerId) { joy = null; $('#joy').style.cssText = ''; $('#joy-b').style.transform = '' } }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta)
$('#a-atq').addEventListener('pointerdown', e => { atqBt = true; e.preventDefault() }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#a-atq').addEventListener(n, () => atqBt = false)
for (let i = 0; i < 3; i++) $('#a-h' + i).addEventListener('pointerdown', () => usar(i)); $('#a-esq').addEventListener('pointerdown', () => esquivar()); $('#b-hab').onclick = () => abrirArvore(); $('#b-tela').onclick = alternar; $('#a-pocao').addEventListener('pointerdown', () => beber()); $('#b-acao').onclick = () => agir(); $('#b-mochila').onclick = () => abrirMochila(); $('#b-sair').onclick = () => menuJogo(); document.addEventListener('contextmenu', e => e.preventDefault())
const abrirArvore = () => { if (J) arvore(J.h, { teclas: !toque, mudou: () => { J.vida = Math.min(J.vida, atributos(J.h).vida); sujou() } }) }
const abrirMochila = () => { if (J) mochila(J.h, { mudou: () => { J.vida = Math.min(J.vida, atributos(J.h).vida); sujou() }, soltar: i => J.enviar({ t: 'soltar', item: i }) }) }
$('#b-sala').onclick = async () => { const j = J; if (!j?.codigo) return; const u = location.origin + location.pathname + '?sala=' + j.codigo; try { if (toque && navigator.share) await navigator.share({ title: 'RPG Coop', text: 'Entra na minha partida! Código ' + j.codigo, url: u }); else { await navigator.clipboard.writeText(u); aviso('Link da partida copiado.') } } catch { aviso('Código da partida: ' + j.codigo) } }
function menuJogo() { const d = janela(`<h2>Pausa</h2><p>${toque ? 'Arraste do lado esquerdo para andar. Segure a espada para atacar. A bota esquiva: no meio do rolamento nenhum golpe acerta.' : 'WASD anda. Clique ou Espaço ataca. E, R e T usam habilidades na direção do mouse. Shift ou botão direito esquiva. Q bebe poção, F interage, I abre a mochila e K as habilidades.'}</p><p>Mais fundo na dungeon, monstros mais fortes e itens melhores. A cada 3 andares há um chefe: saia das áreas vermelhas antes que ele bata.</p><div class="pilha"><button class="bt c">Continuar</button><button class="bt vermelho s">${J.convidado ? 'Sair da partida' : 'Encerrar partida'}</button></div>`); d.querySelector('.c').onclick = fecharJanela; d.querySelector('.s').onclick = () => sair() }
function beber() { const j = J; if (!j || j.morto) return; const m = atributos(j.h).vida; if (!j.h.pocoes) return aviso('Sem poções. O mercado da vila vende.'); if (j.vida >= m) return; j.h.pocoes--; const c = Math.round(m * .5); j.vida = Math.min(m, j.vida + c); numero(j.x, 2.4, j.z, '+' + c, 'v'); fx.subir(j.x, j.z, '#8df07a'); sujou() }
const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), -.6), pt = new T.Vector3()
function mira(alc, hab) { // toque e teclado miram sozinhos no monstro mais perto; mouse mira no cursor
  const j = J; if (mouse.b || (hab && !toque && performance.now() - (mouse.t || -1e9) < 4000)) { raio.setFromCamera(new T.Vector2(mouse.x / innerWidth * 2 - 1, 1 - mouse.y / innerHeight * 2), cam); if (raio.ray.intersectPlane(plano, pt)) return Math.atan2(pt.x - j.x, pt.z - j.z) }
  let m, md = alc + 1; for (const o of j.mon.values()) { const d = Math.hypot(o.x - j.x, o.z - j.z) - o.tam * .4; if (d < md) { md = d; m = o } } return m ? Math.atan2(m.x - j.x, m.z - j.z) : j.r
}
const golpe = (at, hab, n) => ({ t: 'atq', x: +J.x.toFixed(2), z: +J.z.toFixed(2), r: +J.r.toFixed(3), hab, n, dano: at.dano, crit: at.crit, q: at.queima, pf: at.perfura })
function atacar() {
  const j = J; if (!j || j.morto || !j.hv || j.rol || j.esp > 0) return; const c = CLASSES[j.h.classe], at = atributos(j.h)
  j.esp = c.espera; j.r = mira(j.h.classe ? c.alcance : 3.4); j.trava = c.durAnim * .7; j.hv.r = j.r; j.hv.atacar(-1); if (!j.h.classe) corteFx(j.x, j.z, j.r); pos(true); j.enviar(golpe(at, -1))
}
function usar(k) {
  const j = J; if (!j || j.morto || !j.hv || j.rol) return; const i = j.h.atalhos[k]; if (i == null) { if (toque || pontos(j.h)) abrirArvore(); return } if ((j.rec[i] || 0) > j.t) return
  const s = HAB[j.h.classe][i], n = rank(j.h, i), at = atributos(j.h), c = CLASSES[j.h.classe]; if (!n) return
  j.rec[i] = j.t + s.espera * (1 - at.recarga / 100); j.r = mira(j.h.classe ? 12 : i === 7 ? 11 : 4, true); j.trava = c.durAnim * .8; j.esp = Math.max(j.esp, c.durAnim * .8); j.hv.r = j.r; j.hv.atacar(i)
  if (j.h.classe === 0 && i === 2) j.b.furia = { n, ate: j.t + 8 }
  pos(true); j.enviar(golpe(at, i, n)); if (j.h.classe === 1 && i === 4) { j.rol = { t: 0, d: .34, x: -Math.sin(j.r), z: -Math.cos(j.r), v: 14, salto: 1 }; j.hv.pulo = .3; j.inv = j.t + .4 } hud()
}
let dirX = 0, dirZ = 0
function esquivar() {
  const j = J; if (!j || j.morto || !j.hv || j.rol || j.espE > j.t || !$('#janela').hidden) return; const at = atributos(j.h), d = .42; let x = dirX, z = dirZ; if (!x && !z) { x = Math.sin(j.r); z = Math.cos(j.r) } const L = Math.hypot(x, z); x /= L; z /= L
  j.espE = j.t + at.esquiva; j.dE = at.esquiva; j.rol = { t: 0, d, x, z, v: 12.5 }; j.inv = j.t + .38; j.trava = 0; j.esp = Math.max(j.esp, .3); j.r = Math.atan2(x, z); j.hv.r = j.r; j.hv.rolar(d); P.jorro(j.x, .15, j.z, 10, 3, { cor: '#e6dcc0', tp: 2, t: .5, s0: .45, s1: .9, a: .4, fr: 3, el: .1 }); pos(true)
}
const chefeVivo = () => { if (!J.zona) return null; for (const o of J.mon.values()) if (MONSTROS[o.tipo].chefe) return o; return null }
let acao = null
function verAcao() {
  const j = J; let a = null; if (!j.morto) { mapaAtual.baus.forEach((b, i) => { if (!j.baus[i] && Math.hypot(b.x - j.x, b.z - j.z) < 2.7) a = { t: 'bau', i, texto: 'Abrir baú' } }); if (!a) for (const q of mapaAtual.acoes) if (Math.hypot(q.x - j.x, q.z - j.z) < q.raio) a = q; if (a?.t === 'descer' && chefeVivo()) a = { t: 'preso', texto: 'Derrote o chefe para descer' } }
  if (a?.texto !== acao?.texto) { const b = $('#b-acao'); b.hidden = !a; if (a) b.textContent = a.texto + (toque ? '' : ' (F)') } acao = a
}
function agir() { const j = J, a = acao; if (!a || j.morto) return; if (a.t === 'bau') j.enviar({ t: 'bau', i: a.i }); else if (a.t === 'loja') loja(j.h, { mudou: sujou }); else if (a.t === 'forja') forja(j.h, { mudou: () => { j.vida = Math.min(j.vida, atributos(j.h).vida); sujou() }, elixir: () => { j.b.elixir = { n: 1, ate: j.t + 300 } }, feito: () => { fx.subir(j.x, j.z, '#ffb52a'); P.jorro(j.x, 1, j.z, 30, 5, { cor: ['#ffd24a', '#ff8a1f'], t: .8, s0: .4, tp: 1, g: 6, vy: 3 }) } }); else if (a.t === 'vila') mudarZona(0); else if (a.t === 'descer') { if (!j.zona && (j.h.andar || 1) > 1) escolherAndar(); else mudarZona(j.zona + 1) } }
function escolherAndar() { const mx = J.h.andar, l = [...new Set([1, ...[...J.jog.values()].map(p => p.zona).filter(Boolean), ...Array.from({ length: 5 }, (_, i) => mx - i).filter(n => n > 1)])].sort((a, b) => a - b), d = janela(`<h2>Para qual andar?</h2><p>Você já chegou até o andar ${mx}.</p><div class="dois">${l.map(n => { const c = [...J.jog.values()].find(p => p.zona === n); return `<button class="bt ${c ? '' : 'amarelo'}" data-n="${n}">Andar ${n}${c ? ' · ' + esc(c.h.nome) : ''}</button>` }).join('')}</div>`); d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { fecharJanela(); mudarZona(+b.dataset.n) }) }

// ------------------------------------------------ HUD
const barra = (b, p, a, z, t) => { b.style.setProperty('--p', (p >= .999 ? 100 : a + (z - a) * Math.max(0, p)) + '%'); b.querySelector('em').textContent = t }
function hud() {
  const j = J; if (!j) return; const h = j.h, a = atributos(h); $('#eu-nome').textContent = h.nome; $('#eu-ret b').textContent = h.nivel; barra($('#b-vida'), j.vida / a.vida, 26, 96.5, `${Math.max(0, Math.ceil(j.vida))} / ${a.vida}`); barra($('#b-xp'), h.xp / xpPara(h.nivel), 22, 96.5, `XP ${Math.floor(h.xp / xpPara(h.nivel) * 100)}%`); $('#ouro').textContent = h.ouro; $('#a-pocao b').textContent = h.pocoes
  const ch = h.classe + ':' + h.atalhos; if (hud.k !== ch) { hud.k = ch; h.atalhos.forEach((i, k) => { const b = $('#a-h' + k); b.classList.toggle('vazio', i == null); b.firstChild.innerHTML = i == null ? '' : sprH(h.classe, i) }) } const pt = $('#b-hab b'), np = pontos(h); pt.hidden = np < 1; pt.textContent = np
  const s = $('#b-sala'); s.textContent = j.codigo ? (j.convidado ? 'Partida ' : 'Código ') + j.codigo : j.semRede ? 'Jogando sem conexão' : 'Criando código...'; $('#local').textContent = j.zona ? 'Dungeon, andar ' + j.zona : 'Vila'
}
function hudGrupo() { const g = $('#grupo'), j = J; for (const p of j.jog.values()) { if (!p.rot) { p.rot = el(`<div><div class="retrato"><img class="rosto" alt=""><b></b></div><div class="barras"><span></span><div class="barra vida"><i></i><em></em></div></div></div>`); g.append(p.rot) } const r = p.rot; r.querySelector('.rosto').src !== new URL(rosto(p.h.genero), location).href && (r.querySelector('.rosto').src = rosto(p.h.genero)); r.querySelector('.retrato b').textContent = p.h.nivel; r.querySelector('span').textContent = p.h.nome + (p.zona !== j.zona ? (p.zona ? ` (andar ${p.zona})` : ' (vila)') : ''); barra(r.querySelector('.barra'), p.vida / p.max, 26, 96.5, '') }
  let ch = chefeVivo(); if (ch && Math.hypot(ch.x - j.x, ch.z - j.z) > 17 && ch.pct >= 1) ch = null; if (ch && !j.vistoChefe) { j.vistoChefe = 1; aviso(MONSTROS[ch.tipo].nome, 1); fx.treme = .8 } $('#chefe').hidden = !ch; j.luta = !!ch; $('#local').hidden = !!ch; if (ch) { $('#chefe span').textContent = MONSTROS[ch.tipo].nome; $('#chefe i').style.width = ch.pct * 100 + '%' } }
const v3 = new T.Vector3(), tela2 = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] }
const nomes = new Map()
function rotulos(dt) {
  for (let i = NUM.length; i--;) { const n = NUM[i]; n.t += dt; if (n.t > .85) { n.s.remove(); NUM.splice(i, 1); continue } const [x, y] = tela2(n.x, n.y + n.t * 1.3, n.z); n.s.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${n.t < .1 ? .6 + n.t * 6 : 1})`; n.s.style.opacity = n.t > .55 ? 1 - (n.t - .55) / .3 : 1 }
  const vis = new Set(); if (J) for (const p of J.jog.values()) if (p.hv) { vis.add(p.id); let s = nomes.get(p.id); if (!s) { s = document.createElement('span'); s.className = 'n'; $('#rotulos').append(s); nomes.set(p.id, s) } if (!s.isConnected) $('#rotulos').append(s); s.textContent = p.h.nome; const [x, y] = tela2(p.hv.x, 2.75, p.hv.z); s.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)` } for (const [k, s] of nomes) if (!vis.has(k)) { s.remove(); nomes.delete(k) }
}

// ------------------------------------------------ laco principal
let ultPos = 0
const bits = () => (J.rol && !J.rol.salto ? 1 : 0) | (J.bar ? 2 : 0) | (J.b.furia?.ate > J.t || J.b.grito?.ate > J.t ? 4 : 0)
function pos(ja) { const j = J, a = performance.now(); if (!ja && a - ultPos < 70) return; ultPos = a; j.enviar({ t: 'p', x: +j.x.toFixed(2), z: +j.z.toFixed(2), r: +j.r.toFixed(2), v: +j.v.toFixed(1), vida: Math.ceil(j.vida), max: atributos(j.h).vida, zona: j.zona, morto: j.morto ? 1 : 0, nivel: j.h.nivel, aq: j.h.equip.arma?.q || 0, fl: bits() }) }
function jogo(dt) {
  const j = J; j.t += dt; j.esp -= dt; if (j.bar && j.bar.ate < j.t) j.bar = null; j.at = atributos(j.h); j.trava = (j.trava || 0) - dt; if (!j.hv) return
  const livre = $('#janela').hidden && !j.morto; let ix = 0, iy = 0
  if (livre) { if (T0.has('KeyA') || T0.has('ArrowLeft')) ix--; if (T0.has('KeyD') || T0.has('ArrowRight')) ix++; if (T0.has('KeyW') || T0.has('ArrowUp')) iy--; if (T0.has('KeyS') || T0.has('ArrowDown')) iy++; const d = Math.hypot(ix, iy); if (d > 1) { ix /= d; iy /= d } if (joy) { ix = joy.dx; iy = joy.dy } if (T0.has('Space') || mouse.b || atqBt) atacar() }
  const f = Math.hypot(ix, iy), vel = (j.trava > 0 ? 2.6 : 5.6) * (1 + j.at.vel / 100), px = j.x, pz = j.z; dirX = dirZ = 0; if (f > .12) { dirX = (ix + iy) * Math.SQRT1_2; dirZ = (iy - ix) * Math.SQRT1_2 } if (j.rol) { const q = j.rol, k = q.t / q.d; q.t += dt; [j.x, j.z] = mover(mapaAtual, j.x, j.z, q.x * q.v * (1.25 - k * .7) * dt, q.z * q.v * (1.25 - k * .7) * dt); if (q.t >= q.d) j.rol = null } else if (f > .12) { const wx = (ix + iy) * Math.SQRT1_2, wz = (iy - ix) * Math.SQRT1_2; if (j.trava <= 0) j.r = Math.atan2(wx, wz);[j.x, j.z] = mover(mapaAtual, j.x, j.z, wx * vel * dt, wz * vel * dt) }
  j.v = Math.hypot(j.x - px, j.z - pz) / Math.max(dt, .001); const h = j.hv; h.x = j.x; h.z = j.z; h.vel += (j.v - h.vel) * .4; let dr = (j.r - h.r) % 6.2832; if (dr > Math.PI) dr -= 6.2832; if (dr < -Math.PI) dr += 6.2832; h.r += dr * (1 - Math.exp(-18 * dt)); h.raiz.visible = !j.morto; h.estado(bits(), j.h.equip.arma?.q || 0); h.passo(dt); golpes(); if (J !== j) return
  const mx = atributos(j.h).vida; if (!j.morto && j.vida < mx) { const ant = Math.ceil(j.vida); j.vida = Math.min(mx, j.vida + dt * mx * (j.zona ? (j.t - j.ultimoDano > 6 ? .025 : .004) : .08)); if (Math.ceil(j.vida) !== ant) hud() }
  for (const p of j.jog.values()) if (p.hv) { const k = 1 - Math.exp(-11 * dt), q = p.hv; q.x += (p.ax - q.x) * k; q.z += (p.az - q.z) * k; q.vel = p.v; let d = (p.ar - q.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; q.r += d * k; q.raiz.visible = !p.morto; q.passo(dt) }
  for (const o of j.mon.values()) o.passo(dt)
  for (const l of j.loot.values()) { l.t += dt; const o = l.m.userData.o; o.rotation.y += dt * 1.8; o.position.y = l.ouro ? .02 : .1 + Math.sin(l.t * 3) * .08; const d = Math.hypot(l.x - j.x, l.z - j.z); if (!j.morto && l.t > .45 && d < (l.item ? 1.3 : 2) && !(l.ped > j.t)) { if (l.item && j.h.itens.length >= 24) { l.ped = j.t + 4; aviso('Mochila cheia! Venda ou largue algum item.') } else { l.ped = j.t + 1; j.enviar({ t: 'pegar', id: l.id }) } } }
  for (let k = 0; k < 3; k++) { const i = j.h.atalhos[k], b = $('#a-h' + k), v = i == null ? 0 : Math.max(0, (j.rec[i] || 0) - j.t) / HAB[j.h.classe][i].espera / (1 - j.at.recarga / 100); b.style.setProperty('--e', v * 100 + '%') } $('#a-esq').style.setProperty('--e', Math.max(0, j.espE - j.t) / (j.dE || 1) * 100 + '%'); verAcao(); hudGrupo(); pos()
  if (gravarEm && performance.now() > gravarEm) { gravarEm = 0; gravar() }
}
// Poeira, brasas das tochas e vaga-lumes
function ambiente(dt) {
  if (!J || Math.random() > dt * 14) return; const a = Math.random() * 20 - 10, b = Math.random() * 20 - 10
  if (J.zona) { P.solta(foco.x + a, .3 + Math.random() * 2, foco.z + b, { vy: .18, vx: .1, cor: '#b7a4ff', t: 3, s0: .13, s1: .1, a: .45 }); for (const l of mapaAtual.luzes) if (Math.hypot(l[0] - foco.x, l[2] - foco.z) < 13 && Math.random() < .4) P.solta(l[0], l[1], l[2], { vy: 1.4, vx: Math.random() - .5, cor: '#ffa63a', t: .9, s0: .2, s1: 0 }) }
  else P.solta(foco.x + a, .4 + Math.random() * 2.5, foco.z + b, { vx: .35, vy: .1, cor: '#fff6c0', t: 3.5, s0: .15, s1: .12, a: .7 })
}
let ant = performance.now(), media = 16, tq = 0
function laco(a) {
  requestAnimationFrame(laco); const bruto = a - ant, dt = Math.min(.05, bruto / 1000); ant = a; const t = a / 1000
  if (J) jogo(dt); else if (previa) previa.passo(dt)
  zona3d?.vivos.forEach(f => f(t, dt)); fx.passo(dt); ambiente(dt); P.passo(dt, innerHeight * pr / (2 * alt)); Luz.passo(dt, t, J?.zona ? mapaAtual.luzes : null, foco.x, foco.z)
  const as = innerWidth / innerHeight, alvo = J ? Math.max(7.2, 6.4 / as) * (J.luta ? 1.28 : 1) : as < 1 ? 3.6 : 2.7, k = 1 - Math.exp(-7 * dt); alt += (alvo - alt) * k
  if (J?.hv) { foco.x += (J.x - foco.x) * k; foco.z += (J.z - foco.z) * k; foco.y = .8 } else if (as >= 1) { const d = -alt * as * .36; foco.set(-10 + d * Math.SQRT1_2, 1.55, 5.6 - d * Math.SQRT1_2) } else foco.set(-10, -.7, 5.6)
  cam.left = -alt * as; cam.right = alt * as; cam.top = alt; cam.bottom = -alt; cam.position.copy(foco).addScaledVector(J ? DIR : DIRM, J ? 90 : 13); cam.lookAt(foco); if (fx.treme > 0) { const q = fx.treme * fx.treme * .3; cam.position.x += (Math.random() - .5) * q; cam.position.y += (Math.random() - .5) * q; cam.position.z -= (Math.random() - .5) * q } cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  sol.target.position.set(Math.round(foco.x), 0, Math.round(foco.z)); sol.position.copy(sol.target.position).add(v3.set(20, 38, -6)); if (J) lamp.position.set(J.x + .8, 3.2, J.z + .8)
  if (bruto < 200) { media += (bruto - media) * .03; if ((tq += bruto) > 4000) { tq = 0; if (media > 26 && pr > .8) { pr = Math.max(.8, pr * .82); tam() } else if (media > 30 && sol.castShadow) { sol.castShadow = false } } }
  rotulos(dt); R.render(cena, cam) // ajusta a qualidade antes de desenhar: mudar o tamanho apaga a tela
}
addEventListener('pagehide', () => gravar()); document.addEventListener('visibilitychange', () => { if (document.hidden) gravar() })
const est = window.__jogo = { get J() { return J }, save, mudarZona, atacar, usar, esquivar, fx, P, abrirArvore, forja, sprH, R, cam, mapa: () => mapaAtual }
save.ler(); await carregar(p => $('#carga i').style.width = p * 100 + '%'); abrirMenu(); requestAnimationFrame(laco); $('#carga').style.opacity = 0; setTimeout(() => $('#carga').remove(), 500)
