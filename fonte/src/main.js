import { abertura } from './intro.js'; import { conta } from './conta.js'; import { notaNova } from './notas.js'; import { tocar, musica, iniciar as iniciarSom, __som } from './som.js'
import { Estilo, ESTILOS, luzDesenho } from './estilo.js'
import * as T from 'three'
import { CLASSES, MONSTROS, HAB, MATERIAIS, RECEITAS, TROFEUS, RARIDADES, NPCS, HISTORIA, REGIOES, SEGREDOS, SECRETAS, OCULTOS, COLETAS, ELEM, ORDEM_MENIR, NIVEL_MAX, ATALHOS, atributos as calc, atualizar, danoRecebido, xpPara, pontos, rank, visual, somaMat, resgatado, historiaDe, sortearMissao, sortearReceita, titulo, temaDe, nomeItem, formaDe, habDe, classeAtiva, FORMAS, provaPronta, SETS, PECAS_SET, novoHeroi, fabricar, receitasDe, fazerItem } from './dados.js'
import { cacheMapas, mover } from './mapa.js'
import { Sala } from './sala.js'
import { abrirSala, entrarSala } from './rede.js'; import { voz, alternarMic, aoMudarVoz, vozGente } from './voz.js'; import { amigos } from './amigos.js'
import { quandoSkin, carregar, montarZona, Heroi, Monstro, lootMesh, Efeitos, P, Luz, feito, peca } from './mundo3d.js'
import { $, el, aviso, feed, save, guardar, menu, mochila, arvore, conversar, missoes, mapaMundo, ajustes, convidar, novidades, spr, sprMat, janela, fecharJanela, quandoEditar, rosto, esc, LIMITE } from './ui.js'
import { toque, alternar, podeInstalar, instalar } from './tela.js'
import { iniciarTroca, pedirTroca, trocaMsg, cancelarTroca } from './troca.js'
import { editar, editando } from './editor.js'
import { cfg, mudar, quandoCfg, aplicar } from './cfg.js'

document.body.classList.add(toque ? 'toque' : 'pc')
const ativos = j => Object.values(j.b).filter(b => b.ate > j.t).map(b => b.s), atributos = (h, j = J) => calc(h, j && h === j.h ? ativos(j) : [])
const R = new T.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' }); let pr = Math.min(devicePixelRatio, toque ? 1.6 : 2)
const estilo = new Estilo(R), luzE = !!ESTILOS[cfg.estilo]?.toon; if (luzE) luzDesenho(); estilo.usar(cfg.estilo) // a luz em degraus so entra ao abrir o jogo
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping
const cena = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 220), DIR = new T.Vector3(1, .99, 1).normalize(), foco = new T.Vector3(), DIRM = new T.Vector3(1, .42, 1).normalize(); let alt = 3
const hemi = new T.HemisphereLight('#fff8e6', '#7fae6a', 2), sol = new T.DirectionalLight('#fff0cf', 2.4), lamp = new T.PointLight('#ffb35c', 0, 17, 1.1)
sol.castShadow = true; sol.shadow.mapSize.set(toque ? 1024 : 2048, toque ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 95 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .04; cena.add(hemi, sol, sol.target, lamp)
P.iniciar(cena, toque ? 700 : 1600); Luz.iniciar(cena, toque ? 2 : 4, toque ? 2 : 3)
const fx = new Efeitos(cena), tam = () => { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false) }; addEventListener('resize', tam); tam()
quandoCfg(() => { if (estilo.i !== (ESTILOS[cfg.estilo] ? cfg.estilo : 0)) { estilo.usar(cfg.estilo); if (!!ESTILOS[cfg.estilo]?.toon !== luzE) aviso('A luz deste estilo entra quando o jogo for aberto de novo.') } })
quandoCfg(() => { P.cota = [.35, .7, 1][cfg.efeitos] ?? 1; sol.castShadow = !!cfg.sombras })
let J = null, zona3d, mapaAtual, previa, mapaDe = cacheMapas()

function irZona(z, sem) {
  if (zona3d) { cena.remove(zona3d.raiz); zona3d.limpar() } fx.limpar(); mapaAtual = mapaDe(sem, z); zona3d = montarZona(mapaAtual); cena.add(zona3d.raiz)
  const v = !z, m = mapaAtual.tema; cena.background = new T.Color(v ? '#5aa8d8' : m.ceu); hemi.color.set(v ? '#fff8e6' : m.hemi[0]); hemi.groundColor.set(v ? '#7fae6a' : m.hemi[1]); hemi.intensity = v ? 1.55 : m.hemi[2]; sol.intensity = v ? 2.3 : m.sol[1]; sol.color.set(v ? '#fff0cf' : m.sol[0]); { const cl = !v && /gelo|templo/.test(m.id); lamp.intensity = v ? 0 : cl ? 5 : 15; Luz.fator = cl ? 13 : 30; if (cl) { hemi.intensity *= .85; sol.intensity *= .85 } } povoar()
}
// ------------------------------------------------ moradores, coletas e segredos desenhados neste aparelho
let gente = [], colh = [], extras = {}
function povoar() {
  gente = []; colh = []; extras = {}; const h = J?.h, raiz = zona3d.raiz; if (!h) return
  if (!mapaAtual.zona) {
    for (const n of NPCS) if (resgatado(h, n.id)) { const [px, pz] = naBanca(n, ...n.pe), b = feito('banca/' + n.banca); b.position.set(n.x, 0, n.z); b.rotation.y = n.rot; raiz.add(b); if (!mapaAtual.blocos.some(q => q[3] === n.id)) for (const [l, f, r] of n.bl) mapaAtual.blocos.push([...naBanca(n, l, f), r, n.id]); const q = morador(n, px, pz, n.rot); q.n = n; gente.push(q); oficio(n) }
    for (const o of mapaAtual.ocultos) { const n = OCULTOS[o.id], q = morador({ ...n, rot: o.rot, x: o.x, z: o.z }, o.x, o.z, o.rot); q.n = { ...n, rot: o.rot, x: o.x, z: o.z }; q.sec = o.id; gente.push(q) }
    extras.ent = {}; for (const z of [901, 902, 903]) if (entradaAberta(h, z)) porEntrada(z)
    extras.moe = {}; mapaAtual.moedas.forEach(([x, z], k) => { if (h.moe?.[k]) return; const m = peca('dungeon/coin_stack_large', .8); m.position.set(x, 0, z); raiz.add(m); extras.moe[k] = m })
    if (!h.seg.galinha) { const g = extras.gal = feito('mundo/galinha'); g.position.set(8, 0, 10); g.scale.setScalar(1.1); raiz.add(g); g.userData.r = 0 }
  } else if (mapaAtual.npc && !resgatado(h, mapaAtual.npc.id)) { const n = NPCS.find(q => q.id === mapaAtual.npc.id), q = morador(n, mapaAtual.npc.x, mapaAtual.npc.z, .8); q.n = n; q.preso = feito('npc/gaiola'); q.preso.position.set(q.x, 0, q.z); raiz.add(q.preso); gente.push(q) }
  mapaAtual.coletas.forEach((c, i) => { const k = mapaAtual.zona + ':' + i, m = feito('coleta/' + c.tipo); m.position.set(c.x, 0, c.z); m.rotation.y = c.rot; m.scale.setScalar(1.15); raiz.add(m); m.visible = !((J.colh[k] || 0) > J.t); colh.push({ ...c, k, m }) })
}
const entradaAberta = (h, z) => z === 901 ? !!h.seg.sino : !!h.ent?.[z]
function porEntrada(z, festa) { if (extras.ent[z] || mapaAtual.zona) return; const [x, y] = mapaAtual.entradas[z], g = feito('mundo/arco'); g.position.set(x, 0, y); g.rotation.y = .8; g.scale.setScalar(.72); zona3d.raiz.add(g); extras.ent[z] = { x, z: y, g }; if (festa) { fx.explosao(x, y, 3, '#b06bff', ['#ffffff', '#b06bff']); fx.pilarLuz(x, y, 1.6, 'arcano', 1.6); fx.treme = .6; tocar('portal') } }
function morador(n, x, z, r) { const q = new Heroi(n.gen, -1, {}, n); q.x = x; q.z = z; q.r = r; q.nome = n.nome; zona3d.raiz.add(q.raiz); q.passo(.01); return q }

// ------------------------------------------------ menu
function mostrarPrevia(h = save.h) { if (previa) cena.remove(previa.raiz); previa = null; if (!h) return; previa = new Heroi(h.genero, h.classe, visual(h)); previa.r = .62; previa.x = -10; previa.z = 5.6; cena.add(previa.raiz) }
function abrirMenu(erro) { $('#hud').hidden = true; fecharJanela(); irZona(0, 1); mostrarPrevia(); foco.set(0, 1, 0); alt = 3; menu({ jogar: criarPartida, entrar: entrarPartida, mudou: mostrarPrevia, erro, sala: abrirMenu.usou ? null : new URLSearchParams(location.search).get('sala') }); if (!abrirMenu.usou) { const q = new URLSearchParams(location.search), am = q.get('amigo'); if (am) { let n = 0; const t = setInterval(() => { if (conta.usuario) { clearInterval(t); novoAmigo(amigos.limpa(am)) } else if (++n > 20) clearInterval(t) }, 700) } if (q.has('sala') || am) { q.delete('sala'); q.delete('amigo'); try { history.replaceState(null, '', location.pathname + (q.size ? '?' + q : '')) } catch {} } } abrirMenu.usou = true }

// ------------------------------------------------ partida
let relogio
function base() { const h = atualizar(save.h), at = calc(h); return { h, vida: at.vida, at, zona: 0, x: 0, z: 0, r: .7, v: 0, esp: 0, rec: {}, b: {}, bar: null, golpes: [], pocas: [], colh: {}, inv: 0, espE: 0, fol: 100, chao: [0, 0], jog: new Map(), mon: new Map(), loot: new Map(), baus: [], t: 0, ultimoDano: -9, id: 'eu' } }
function comecar(j) {
  J = j; if (previa) cena.remove(previa.raiz); previa = null; $('#menu').hidden = true; $('#hud').hidden = false; $('#eu-ret .rosto').src = rosto(j.h.genero);  try { navigator.wakeLock?.request('screen').catch(() => {}) } catch {} hud.k = hud.ka = null; conferirHist(); hud()
  if (j.h.mudou3) { delete j.h.mudou3; setTimeout(() => { if (J === j) { const d = janela(`<p>Agora cada classe tem 3 especializações. Seus <b>${pontos(j.h)} pontos</b> voltaram para você distribuir de novo.</p><p>Novos vendedores estão presos nas dungeons. Resgate cada um para abrir a loja dele na vila.</p><button class="bt p c">Escolher habilidades</button>`, 'O mundo cresceu', 'media'); d.querySelector('.c').onclick = () => { fecharJanela(); abrirArvore() } } }, 1200) }
}
function criarPartida() {
  const j = base(), s = j.sala = new Sala(1 + Math.floor(Math.random() * 1e6)); let n = 1; comecar(j); j.enviar = m => s.receber('eu', m); s.entrar('eu', j.h, m => receber(m))
  const conv = new Map(), calado = new Map()
  j.rede = abrirSala(c => {
    const id = 'c' + n++, tirar = () => { const p = s.jog.get(id); if (p) { aviso(`${p.h.nome} saiu da partida.`); s.sair(id) } conv.delete(id); calado.delete(id) }
    c.on('data', m => {
      if (!m || J !== j) return; calado.set(id, 0); if (m.t === 'tchau') return tirar()
      if (m.t === 'heroi' && m.h?.id && !conv.has(id)) {
        if (s.jog.size >= 4) { c.send({ t: 'cheia' }); return setTimeout(() => c.close(), 500) }
        conv.set(id, c); const meu = save.herois.find(o => o.id === m.h.id); if (meu && (meu.total || 0) > (m.h.total || 0)) c.send({ t: 'versao', h: { ...meu, visita: undefined } }); else guardar(m.h, true)
        novoAmigo(m.am); if (amigos.cod) c.send({ t: 'amigo', cod: amigos.cod }); s.entrar(id, m.h, x => c.open && c.send(x)); aviso(`${String(m.h.nome).slice(0, 14)} entrou na partida!`)
      } else if (m.t === 'copia' && m.h?.id) { if (m.h.id !== j.h.id) guardar(m.h, true); const p = s.jog.get(id); if (p) p.h = s.resumo(m.h) } else if (conv.has(id)) s.receber(id, m)
    })
    c.on('close', tirar); c.tirar = tirar
  }, e => { if (J !== j) return; if (e.codigo) { j.codigo = e.codigo; pulso() } j.semRede = e.erro; hud() })
  // O relogio roda fora da tela principal para a partida nao parar se a aba perder o foco.
  relogio = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),40)']))); let u = performance.now(); relogio.onmessage = () => { const a = performance.now(), d = Math.min(.25, (a - u) / 1000); u = a; for (const [id, t] of calado) { calado.set(id, t + d); if (t > 40) { const c = conv.get(id); c?.tirar(); calado.delete(id); c?.close() } } for (let k = d; k > .001; k -= .05) s.passo(Math.min(.05, k)) }
  j.fechar = () => { relogio.terminate(); j.rede.fechar() }
}
function entrarPartida(cod) {
  const h = save.h; let j; const r = entrarSala(cod, {
    aberto: env => { j = base(); j.convidado = true; j.codigo = cod.toUpperCase().trim(); j.enviar = env; j.rede = r; j.fechar = () => r.fechar(); comecar(j); env({ t: 'heroi', h, am: amigos.cod || undefined }); setTimeout(() => pulso(), 1500) },
    msg: m => { if (m?.t === 'amigo') return novoAmigo(m.cod); if (j && J === j) { j.calado = 0; receber(m) } }, fim: t => { if (j) { if (J === j) sair(t) } else abrirMenu(t) },
  })
}
function sair(t) { pulso(1); cancelarTroca(); const j = J; J = null; gravar(j, 1); j.fechar(); if (j.hv) cena.remove(j.hv.raiz); for (const c of [j.jog, j.mon, j.loot]) for (const o of c.values()) cena.remove(o.hv?.raiz || o.raiz || o.m || o); $('#rotulos').innerHTML = $('#grupo').innerHTML = $('#feed').innerHTML = ''; nomes.clear(); mapaDe = cacheMapas(); abrirMenu(t) }
function gravar(j = J, ja) { if (!j) return; j.h.mod = Date.now(); save.gravar(); conta.salvar(j.h, ja); salvoHud(); if (j.convidado) j.enviar({ t: 'copia', h: j.h }) }
let salvoT = 0; function salvoHud() { const a = performance.now(); if (a - salvoT < 15000) return; salvoT = a; const s = $('#salvo'); s.textContent = conta.usuario ? 'Salvo na conta' : 'Jogo salvo'; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on') }
let gravarEm = 0; const sujou = () => { gravarEm ||= performance.now() + 1200; hud() }

function receber(m) {
  const j = J; if (!j) return
  if (m.t === 'oi') { j.id = m.id; j.sem = m.semente; mudarZona(0); return }
  if (m.t === 'troca') return trocaMsg(m)
  if (m.t === 'cheia') return sair('Essa partida já tem 4 jogadores.')
  if (m.t === 'versao') { const d = janela(`<p>${esc(m.h.nome)} jogou no outro aparelho e chegou ao nível ${m.h.nivel | 0}. Aqui está no nível ${j.h.nivel}.</p><div class="pilha"><button class="bt s">Usar a versão nível ${m.h.nivel | 0}</button><button class="bt amarelo n">Continuar com a minha</button></div>`, 'Seu herói evoluiu!', 'media'); d.querySelector('.n').onclick = fecharJanela; d.querySelector('.s').onclick = () => { const v = j.h.visita; Object.assign(j.h, atualizar(m.h)); if (!v) delete j.h.visita; j.vida = atributos(j.h).vida; fecharJanela(); vestir(); gravar(); hud(); aviso('Herói atualizado!') }; return }
  if (m.t !== 's' || !j.sem) return
  const vj = new Set()
  for (const [id, h, x, z, r, v, vida, max, zn, morto, fl] of m.j) {
    if (id === j.id) continue; vj.add(id); let p = j.jog.get(id); if (!p) j.jog.set(id, p = { id }); const novo = p.zona !== zn, g = h.genero + '' + h.classe + JSON.stringify(h.vis); Object.assign(p, { h, ax: x, az: z, ar: r, v, vida, max, zona: zn, morto })
    if (zn !== j.zona) { if (p.hv) { cena.remove(p.hv.raiz); p.hv = null } } else if (!p.hv || p.g !== g) { const a = p.hv; if (a) cena.remove(a.raiz); p.hv = new Heroi(h.genero, h.classe, h.vis || {}); p.g = g; p.hv.x = a ? a.x : x; p.hv.z = a ? a.z : z; cena.add(p.hv.raiz) } else if (novo) { p.hv.x = x; p.hv.z = z }
    if (p.hv) { if (fl & 1 && !(p.fl & 1)) p.hv.rolar(); if (fl & 32 && !(p.fl & 32)) p.hv.pular(DP, HP); p.hv.estado(fl) } p.fl = fl
  }
  for (const [id, p] of j.jog) if (!vj.has(id)) { if (p.hv) cena.remove(p.hv.raiz); p.rot?.remove(); j.jog.delete(id) }
  if (m.zona !== j.zona) return
  for (const e of m.e) try { evento(e) } catch (er) { console.error(er) }
  const vm = new Set(); for (const [id, tp, x, z, r, v, mx, an, nv, el, st] of m.m) { vm.add(id); let o = j.mon.get(id); if (!o) { o = new Monstro(id, tp, nv, el); j.mon.set(id, o); cena.add(o.raiz) } o.estado(x, z, r, v, mx, an, st) }
  for (const [id, o] of j.mon) if (!vm.has(id)) { cena.remove(o.raiz); j.mon.delete(id) }
  const vl = new Set(); for (const l of m.l) { vl.add(l.id); if (!j.loot.has(l.id)) { const g = lootMesh(l); cena.add(g); j.loot.set(l.id, { ...l, m: g, t: 0 }) } } for (const [id, l] of j.loot) if (!vl.has(id)) { cena.remove(l.m); j.loot.delete(id) }
  m.b.forEach((a, i) => { if (a && !j.baus[i]) { j.baus[i] = 1; const b = zona3d.baus[i]; if (b) zona3d.vivos.push((t, dt) => { const r = b.userData.tampa.rotation; r.x += (-1.9 - r.x) * Math.min(1, dt * 9) }) } })
}
const NUM = []
function numero(x, y, z, t, c) { const s = document.createElement('span'); s.className = c; s.textContent = t; $('#rotulos').append(s); NUM.push({ s, x: x + Math.random() * .5 - .25, y, z, t: 0 }); if (NUM.length > 40) NUM.shift().s.remove() }
const lugar = id => { const j = J, eu = id === j.id, p = eu ? j : j.jog.get(id); return p && { eu, p, x: eu ? j.x : p.hv?.x, z: eu ? j.z : p.hv?.z, hv: p.hv } }
let ultDica = -99; const dica = (o, ja) => { const d = MONSTROS[o?.tipo]?.dica; if (d && (ja || J.t - ultDica > 7)) { ultDica = J.t; aviso(d) } }
function evento(ev) {
  const [t, a, b, c, d, e, f, g, i8] = ev, j = J, o = j.mon.get(a)
  { const s = t === 'dano' ? (e ? null : c ? 'critico' : 'acerto') : t === 'morreu' ? (MONSTROS[c]?.chefe ? 'chefe' : 'morreu') : t === 'atq' ? (a === j.id ? null : 'golpe') : t === 'hab' ? (a === j.id ? null : 'hab') : t === 'bau' ? 'bau' : t === 'exposto' || t === 'surge' ? 'portal' : t === 'cuspe' ? 'flecha' : null; if (s) tocar(s) }
  if (t === 'dano' && o) {
    if (!e) o.ferir(); numero(o.x, o.alt + .2, o.z, b, e ? 'q' : c ? 'c' : f ? 'w' : 'd'); if (!e) { P.jorro(o.x, o.alt * .55, o.z, c ? 12 : 6, c ? 7 : 4.5, { cor: c ? ['#ffe15a', '#ffffff'] : ['#fff4cf', '#ffd08a'], t: .3, s0: c ? .55 : .36, tp: 1, fr: 3 }); if (c && d === j.id) fx.treme = Math.max(fx.treme, .2) }
    if (d === j.id && !j.morto && j.at?.roubo) curar(b * j.at.roubo / 100, true)
  } else if (t === 'morreu') {
    const B = MONSTROS[c], ch = B.chefe, cor = B.luz || { gosma: '#45b4ea', gosmaverde: '#8fd13a', cogumelo: '#e2574a', planta: '#d04a9a', morcego: '#8a5fc9', escaravelho: '#2e8fc9', broto: '#b54ae0', pilar: '#6a5fa0' }[c] || '#8d93a3'
    if (o) { fx.estilhaco(o.x, .7, o.z, cor, ch ? 30 : 9, ch ? 7 : 3); P.jorro(o.x, .8, o.z, ch ? 60 : 12, ch ? 8 : 3.5, { cor: [cor, '#ffffff'], t: ch ? 1.1 : .5, s0: ch ? .8 : .45, fr: 2, vy: 1.5 }); if (ch) { for (let i = 0; i < 5; i++) fx.espera(i * .16, () => fx.explosao(o.x + Math.random() * 3 - 1.5, o.z + Math.random() * 3 - 1.5, 3, cor)); fx.subir(o.x, o.z, '#ffe07a'); fx.treme = 1.2 } if (c === 'pilar') fx.treme = 1 }
    if (j.zona && (ch || d)) (j.fm ||= {})[j.zona] = 1
    if (!B.obj) { if (!j.morto) ganharXp(b); progresso('mata', c); if (d) progresso('elite', '*') } if (ch) { aviso(`${B.nome} caiu!`, 1); j.golpes = []; j.pocas = [] }
  } else if (t === 'atq') { const q = lugar(a); if (!q || q.x == null) return; if (!q.eu) q.hv?.atacar(-1); const k = FORMAS[(q.eu ? visual(j.h) : q.p.h.vis || {}).f]?.c ?? q.p.h.classe, cor = e ? ELEM[e].cor : null; if (k === 0) { if (!q.eu) corteFx(q.x, q.z, c, cor) } else if (k === 1) d.forEach(w => fx.flecha([q.x, q.z], w, null, cor)); else fx.magia([q.x, q.z], d[0], CLASSES[2].raio, 0, e || 'arcano') }
  else if (t === 'hab') { const q = lugar(a); if (!q) return; if (!q.eu) { q.hv?.atacar(b); if (habDe(b).k === 'tele' && q.hv) { const w = d[0]; q.hv.x = q.p.ax = w[0]; q.hv.z = q.p.az = w[1] } } fx.hab(Math.floor(b / 27), b % 27, c, d, e, q.eu ? f : q.x ?? f, q.eu ? g : q.z ?? g, i8, () => { const w = lugar(a); return w && w.x != null ? [w.x, w.z] : null }) }
  else if (t === 'efeito') {
    const q = lugar(a); if (!q || q.x == null) return; const cor = ELEM[d]?.cor || '#7dff8a'; if (b !== 'curaz') fx.subir(q.x, q.z, b === 'cura' && d !== 'fogo' ? '#7dff8a' : cor); else P.jorro(q.x, .6, q.z, 4, 1.5, { cor: '#9dff8a', t: .6, s0: .3, vy: 1.4 })
    if (q.eu && !j.morto) { const m = atributos(j.h).vida; if (b === 'cura' || b === 'curaz') curar(m * c, b === 'curaz'); if (b === 'barreira') j.bar = { v: Math.round(m * c), ate: j.t + 10 } }
  } else if (t === 'bate') { o?.bater(); if (b === j.id) j.golpes.push({ em: j.t + .4, m: a, d: c, alc: d }); else fx.espera(.4, () => { const q = j.jog.get(b); if (q && !(q.fl & 1)) q.hv?.flash() }) }
  else if (t === 'cuspe') { if (!o) return; o.prepara(); const cor = MONSTROS[o.tipo].luz || '#8fe05a'; fx.espera(.3, () => fx.magia([o.x, o.z], [b, c], 1.1, 0, f, Math.hypot(b - o.x, c - o.z) / Math.max(.1, d - .3))); fx.marca('onda', b, c, 1.2, cor, d); j.golpes.push({ em: j.t + d, f: 'c', x: b, z: c, a: 1.15, d: e }) }
  else if (t === 'aviso') { const [, f, x, z, A, B, R, T, D, cor, id] = ev; fx.aviso(f, x, z, A, B, R, T, cor); j.golpes.push({ em: j.t + T, f, x, z, a: A, b: B, r: R, d: D, id }) }
  else if (t === 'poca') { const [, x, z, R, T, D, cor] = ev; fx.poca(x, z, R, T, cor); j.pocas.push({ x, z, r: R, ate: j.t + T, d: D, px: j.t + .3 }) }
  else if (t === 'canta') o?.prepara(); else if (t === 'pula') o?.pular(b); else if (t === 'surge') fx.surge(a, b, c)
  else if (t === 'arco') fx.raio([a, b, 1.4], [c, d, .8], '#ffe54a')
  else if (t === 'imune') { if (o) { numero(o.x, o.alt * .8, o.z, o.tipo === 'colosso' ? 'Rocha!' : 'Protegido', 'z'); P.jorro(o.x, o.alt * .5, o.z, 8, 4, { cor: ['#ffffff', '#a8b8ff'], t: .3, s0: .3, tp: 1 }); if (b === j.id) dica(o) } }
  else if (t === 'dica') dica(o, 1); else if (t === 'exposto') { if (o) { aviso('Agora! Bata com tudo!', 1); fx.explosao(o.x, o.z, 4.5, '#ffe15a', ['#ffffff', '#ffe15a']); fx.treme = 1 } } else if (t === 'fecha') { if (o) fx.onda(o.x, o.z, 5, '#8a9aff', .6) }
  else if (t === 'acende') { if (o) { fx.explosao(o.x, o.z, 2, '#59e6ff'); fx.pilarLuz(o.x, o.z, 1, 'gelo', .6) } } else if (t === 'rebate') { const q = j.mon.get(b) || o; if (q) { fx.clarao(q.x, 1, q.z, '#fff0a0', 5, .3); fx.onda(q.x, q.z, 3, '#ffe28a', .3); fx.treme = .5 } }
  else if (t === 'some') { if (o) { cena.remove(o.raiz); j.mon.delete(a) } }
  else if (t === 'pego') { if (a === j.id || b.ouro || b.mat || b.rec) recebi(b) }
  else if (t === 'bau') { progresso('bau', '*'); const q = mapaAtual.baus[a]; if (q) { if (q.tesouro && mapaAtual.secreta) { const S = SECRETAS[mapaAtual.secreta]; segredo(S.seg, { xp: 200 + S.eq * 60, rec: 1 }); coracao('d' + mapaAtual.secreta) } if (q.ilha) segredo('ilha', { xp: 300 }); P.jorro(q.x, 1, q.z, 34, 4, { cor: ['#ffd24a', '#fff2b0'], t: 1, s0: .4, tp: 1, g: 5, vy: 4 }); fx.clarao(q.x, 1, q.z, '#ffd24a', 4, .5); Luz.clarao(q.x, 1.6, q.z, '#ffd24a', 60, .9) } }
}
// Cada aparelho confere se o proprio heroi estava na area do golpe.
function dentro(g) { const j = J, dx = j.x - g.x, dz = j.z - g.z, L = Math.hypot(dx, dz); if (g.f === 'c') return L < g.a + .2; if (g.f === 'a') return L < g.a + .1 && L > g.b - .1; const fx = Math.sin(g.r), fz = Math.cos(g.r), f = dx * fx + dz * fz; if (g.f === 'l') return f > -.3 && f < g.a && Math.abs(dx * fz - dz * fx) < g.b + .25; return L < g.a + .2 && (L < .6 || Math.acos(Math.max(-1, Math.min(1, f / L))) < g.b + .06) }
const DP = .66, HP = 1.75, noAr = () => J.pulo && J.pulo.t > .1 && J.pulo.t < DP - .06
function golpes() {
  const j = J; if (j.golpes.length) { const ja = j.golpes.filter(g => g.em <= j.t); if (ja.length) { j.golpes = j.golpes.filter(g => g.em > j.t); for (const g of ja) if (g.f) { if (dentro(g)) { if (noAr() && g.f !== 'k') { numero(j.x, 3, j.z, 'Pulou!', 'z'); continue } levarDano(g.d) } } else { const o = j.mon.get(g.m); if (o && !(o.st & 3 && !MONSTROS[o.tipo].chefe) && !(o.st & 16) && Math.hypot(o.x - j.x, o.z - j.z) < g.alc + .3) { if (noAr() && !MONSTROS[o.tipo].chefe) { numero(j.x, 3, j.z, 'Pulou!', 'z'); continue } levarDano(g.d) } } } }
  j.pocas = j.pocas.filter(p => p.ate > j.t); for (const p of j.pocas) if (p.px < j.t && !noAr() && Math.hypot(p.x - j.x, p.z - j.z) < p.r) { p.px = j.t + .5; levarDano(p.d, 1) }
}
// Armadilhas do cenario: avisam, disparam e descansam.
function armadilhas(dt) {
  const j = J, tm = mapaAtual.tema; if (!tm) return; for (const a of mapaAtual.armadilhas) {
    if (Math.hypot(a.x - j.x, a.z - j.z) > 17) continue; const c = (j.t + a.fase) % 4.4, k = Math.floor((j.t + a.fase) / 4.4); if (c < .9 && a.av !== k) { a.av = k; fx.marca('onda', a.x, a.z, a.r, '#ff5a3a', 1); fx.marca('luz', a.x, a.z, a.r, ELEM[tm.el].cor, 1) }
    if (c > .9 && c < 1.7 && a.ti !== k) { a.ti = k; const el = ELEM[tm.el]; if (tm.arm === 'geiser') { fx.dura(.7, () => fx.chamas(a.x, a.z, a.r * .6, 10, el.cs, 1.3)); fx.onda(a.x, a.z, a.r, el.cor, .4) } else if (tm.arm === 'gelo') fx.espinhos(a.x, a.z, a.r, 12); else if (tm.arm === 'luz') fx.pilarLuz(a.x, a.z, a.r, 'luz', .6); else if (tm.arm === 'esporo') { P.jorro(a.x, .3, a.z, 30, 3, { cor: ['#c9ff5a', '#8fbf3a'], tp: 2, t: 1.3, s0: .7, s1: 1.7, a: .4, fr: 2, vy: 1 }); fx.onda(a.x, a.z, a.r, '#c9ff5a', .4) } else fx.espinhos(a.x, a.z, a.r, 14, '#c9d3de', '#333a44') }
    if (c > .95 && c < 1.6 && !(a.fer > j.t) && !noAr() && Math.hypot(a.x - j.x, a.z - j.z) < a.r) { a.fer = j.t + 2; levarDano(9 + j.zona * 4.5) } }
}
const corteFx = (x, z, r, cor) => { const f = J.at.forma; fx.corte(x, z, r, 3 * (f?.raio || 1), 0, cor || '#ffe9a8'); Luz.clarao(x + Math.sin(r), 1.2, z + Math.cos(r), cor || '#ffd89a', 12, .16, 6) }
function curar(v, quieto) { const j = J, m = atributos(j.h).vida; if (j.morto || j.vida >= m) return; j.vida = Math.min(m, j.vida + v); if (!quieto) numero(j.x, 2.4, j.z, '+' + Math.round(v), 'v'); hud() }
function ganharXp(v) { const h = J.h; h.xp += v; h.total = (h.total || 0) + v; let up = 0; while (h.nivel < NIVEL_MAX && h.xp >= xpPara(h.nivel)) { h.xp -= xpPara(h.nivel); h.nivel++; h.pt = (h.pt ?? h.nivel - 1) + 1; up = 1 } if (up) { tocar('nivel'); J.vida = atributos(h).vida; aviso(`Nível ${h.nivel}!`, 1); feed(spr('botoes', 10), 'ponto de habilidade'); fx.subir(J.x, J.z, '#ffe07a') } sujou() }
function levarDano(d, poca) {
  const j = J; if (j.morto || j.protegido > j.t) return; const at = atributos(j.h); if (j.inv > j.t || (!poca && Math.random() < at.evasao)) { if (!poca) numero(j.x, 2.5, j.z, 'Esquivou!', 'z'); return }
  d = Math.max(1, Math.round(danoRecebido(d, at.defesa) * (1 - at.dureza))); if (j.bar) { const q = Math.min(j.bar.v, d); j.bar.v -= q; d -= q; P.jorro(j.x, 1.2, j.z, 12, 4, { cor: '#9a9aff', t: .4, s0: .5 }); if (j.bar.v <= 0) j.bar = null; if (d <= 0) return numero(j.x, 2.5, j.z, 'Bloqueou', 'z') }
  j.vida -= d; j.ultimoDano = j.t; tocar('dor'); j.hv.flash(); numero(j.x, 2.4, j.z, '-' + d, 'h'); if (!poca) fx.treme = Math.max(fx.treme, .3); $('#dor').style.opacity = .55; setTimeout(() => $('#dor').style.opacity = 0, 120); if (j.vida <= 0) morrer(); hud()
}
function morrer() { cancelarTroca(); const j = J, p = Math.round(j.h.ouro * .1); j.vida = 0; j.morto = true; j.bar = null; j.rol = j.pulo = null; j.golpes = []; j.pocas = []; j.h.ouro -= p; const px = Math.min(j.h.xp, Math.round(xpPara(j.h.nivel) * .06)); j.h.xp -= px; aviso('Você caiu!', 1); if (px) aviso(`Perdeu ${px} de experiência.`); if (p) aviso(`Perdeu ${p} de ouro e acordou na vila.`); fx.estilhaco(j.x, 1, j.z, '#ffffff', 12); setTimeout(() => { if (J !== j) return; j.morto = false; j.vida = atributos(j.h).vida; j.protegido = j.t + 3; mudarZona(0); sujou() }, 2200); sujou() }
function recebi(l) {
  tocar(l.ouro ? 'moeda' : l.item && l.item.r >= 3 ? 'raro' : 'item')
  const h = J.h; if (l.ouro) { h.ouro += l.ouro; feed('<img src="ui/icone_moeda.webp" alt="">', 'ouro', l.ouro, '#ffe07a') } else if (l.pocao) { h.pocoes++; feed(spr('itens2', 16), 'Poção de vida') }
  else if (l.mat) { darMat(l.mat, l.n || 1); if (TROFEUS.includes(l.mat)) aviso(MATERIAIS[l.mat].nome + '!') } else if (l.rec) darReceita(l.rec)
  else if (l.item) { h.itens.push(l.item); feed(spr('botoes', 0), nomeItem(l.item), 1, RARIDADES[l.item.q].cor); if (l.item.q >= 3) aviso(l.item.nome + '!') } sujou()
}
const darMat = (k, n) => { somaMat(J.h, { [k]: n }); feed(sprMat(k), MATERIAIS[k].nome, n); progresso('junta', k, n) }
function darReceita(id) { const h = J.h, r = RECEITAS.find(x => x.id === id); if (!r) return; if (h.rec[id] || (r.classe != null && !h.cls.includes(r.classe))) { h.ouro += 400; feed('<img src="ui/icone_moeda.webp" alt="">', 'receita repetida', 400, '#ffe07a'); return } h.rec[id] = 1; aviso('Receita mítica!', 1); aviso(`${r.nome}. O ferreiro já sabe fazer.`); fx.subir(J.x, J.z, '#ff6aa8') }
function premiar(r) { const h = J.h; tocar(r.ouro ? 'moeda' : 'item'); if (r.ouro) { h.ouro += r.ouro; feed('<img src="ui/icone_moeda.webp" alt="">', 'ouro', r.ouro, '#ffe07a') } for (const [k, n] of Object.entries(r.mat || {})) darMat(k, n); if (r.rec) darReceita(r.rec === 1 ? novaReceita() : r.rec); if (r.xp) ganharXp(r.xp); fx.subir(J.x, J.z, '#ffd24a'); sujou() }
const novaReceita = () => { const h = J.h, l = RECEITAS.filter(r => (r.classe == null || h.cls.includes(r.classe)) && !h.rec[r.id]); return l.length ? l[Math.floor(Math.random() * l.length)].id : sortearReceita(h.classe) }
// ------------------------------------------------ missoes e segredos
function progresso(t, a, n = 1) { const h = J.h, s = historiaDe(h); if (s && s.t === t && (s.a === a || s.a === '*') && (h.histP || 0) < s.n) { h.histP = Math.min(s.n, (h.histP || 0) + n); if (h.histP >= s.n) { aviso(`Missão pronta: ${s.nome}`); fx.subir(J.x, J.z, '#ffd24a') } } if (h.prova) { const pr = provaPronta(h); for (const o of h.prova.o) if (o.t === t && (o.a === a || o.a === '*') && o.p < o.n) o.p = Math.min(o.n, o.p + n); if (!pr && provaPronta(h)) { aviso(`${h.prova.nome}: cumprida!`, 1); fx.subir(J.x, J.z, '#c06bff') } }
  for (const m of h.mis) if (m.t === t && (m.a === a || m.a === '*') && m.p < m.n) { m.p = Math.min(m.n, m.p + n); if (m.p >= m.n) aviso(`${m.nome}: pronta. Volte à Capitã Helena.`) } hudMis() }
function conferirHist() { const h = J.h, s = historiaDe(h); if (s?.t === 'npc' && resgatado(h, s.a)) h.histP = 1 }
function segredo(id, r) { const h = J.h; if (h.seg[id]) return; h.seg[id] = 1; tocar('segredo'); aviso('Segredo descoberto!', 1); aviso(SEGREDOS[id].nome); premiar(r) }
// Pedaco de coracao: 4 viram um coracao inteiro (+40 de vida e +3% de dano, para sempre)
function coracao(id) { const h = J.h; h.cor ||= {}; if (h.cor[id]) return; h.cor[id] = 1; const n = Object.keys(h.cor).length; tocar('nivel', 0); fx.subir(J.x, J.z, '#ff5a7a'); aviso(`Pedaço de coração! ${n % 4 || 4} de 4`, 1); if (n % 4 === 0) { aviso('Coração completo: +40 de vida e +3% de dano para sempre!', 1); J.at = atributos(h); J.vida = J.at.vida } if (n >= 8) segredo('coracao', { ouro: 1000, xp: 1000, mat: { estrela: 4 } }); hud(); sujou() }
function falar(n, texto, bts = []) { const d = janela(`<div class="fala">${spr('npcs', n.ret)}<p><b>${n.nome}</b>${texto}</p><span class="ou">${J.h.ouro} de ouro</span></div><div class="pilha fl"></div>`, n.nome, 'media'), p = d.querySelector('.fl'); for (const [t, f, off] of [...bts, ['Até logo', fecharJanela]]) { const b = el(`<button class="bt p ${f === fecharJanela ? 'amarelo' : ''}">${t}</button>`); b.disabled = !!off; b.onclick = f; p.append(b) } }
function oculto(k) {
  const j = J, h = j.h, n = OCULTOS[k]
  if (k === 'pescador') { if (h.chave) return falar(n, 'A chave é sua. Abre o alçapão atrás da igreja. Mas ele só aparece para quem acorda o sino com três badaladas.'); const tem = h.mat.erva_sol || 0; segredoSilencioso(); falar(n, `Perdi o gosto de pescar desde que meu chá acabou. Traga <strong>3 ervas do sol</strong> (crescem aqui na praia) e eu te dou uma chave velha que achei na rede. Você tem ${tem}.`, [['Entregar 3 ervas do sol', () => { h.mat.erva_sol -= 3; h.chave = 1; fecharJanela(); tocar('item'); aviso('Você recebeu a Chave enferrujada!', 1); segredo('pescador', { xp: 250, ouro: 100 }) }, tem < 3]]) }
  if (k === 'eremita') { if (h.seg.eremita) return falar(n, 'A caverna está aberta. O frio lá dentro guarda um pedaço de coração.'); if (j.erem > j.t) return falar(n, 'Hum. Pense mais um pouco antes de responder de novo.'); const r = (t, ok) => [t, () => { fecharJanela(); if (!ok) { j.erem = j.t + 15; tocar('erro'); return aviso('O eremita balança a cabeça.') } (h.ent ||= {})[902] = 1; segredo('eremita', { xp: 300, mat: { mapa: 1 } }); porEntrada(902, 1) }]; falar(n, 'Só passa quem pensa. <strong>Tenho cidades sem casas, rios sem água e florestas sem árvores. O que sou?</strong>', [r('Um sonho'), r('Um mapa', 1), r('Uma sombra')]) }
  if (k === 'mascarado') { if (!h.seg.mascarado) segredo('mascarado', { xp: 200 }); const v = (t, preco, f, off) => [`${t} · ${preco} de ouro`, () => { h.ouro -= preco; tocar('moeda'); f(); sujou(); hud(); oculto(k) }, off || h.ouro < preco]; falar(n, 'Psiu. Mercadoria que não se acha na praça. Sem perguntas.', [v('Pedaço de coração', 600, () => coracao('loja'), h.cor?.loja), v('Mapa da dungeon', 90, () => darMat('mapa', 1)), v('Pó de estrela', 260, () => darMat('estrela', 1)), v('Bênção de arma', 800, () => darMat('b_arma', 1))]) }
}
const segredoSilencioso = () => {}
function mexer(a) {
  const j = J, h = j.h
  if (a.id === 'oculto') return oculto(a.k)
  if (a.id === 'oferta') { if (h.seg.oferta) return aviso('A estátua dorme, de barriga cheia.'); if (!(h.mat.gosma > 0 && h.mat.esporo > 0 && h.mat.ferro > 0)) return aviso('A estátua estende a mão vazia. Leia a pedra ao lado.'); h.mat.gosma--; h.mat.esporo--; h.mat.ferro--; fx.pilarLuz(a.x, a.z, 1.4, 'natureza', 1.4); segredo('oferta', { xp: 300, ouro: 200 }); coracao('oferta') }
  if (a.id === 'memIni') { if (h.seg.memoria) return aviso('O guardião já confia na sua memória.'); const S = mapaAtual.segredos.filter(s => s.id === 'memCol'), seq = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4)); j.mem = { seq, pos: 0, pronto: j.t + .75 * 5 + .8 }; aviso('Observe as luzes...'); seq.forEach((k, i) => fx.espera(.6 + i * .75, () => { if (J === j && j.mem?.seq === seq) { fx.pilarLuz(S[k].x, S[k].z, 1, S[k].el, .55); tocar('magia', 0) } })); return }
  if (a.id === 'memCol') { const m = j.mem; if (h.seg.memoria) return; if (!m) return aviso('Toque o guardião no centro para começar.'); if (j.t < m.pronto) return aviso('Observe primeiro.'); fx.pilarLuz(a.x, a.z, 1, a.el, .5); if (a.k !== m.seq[m.pos]) { j.mem = null; tocar('erro'); return aviso('Errou a ordem. Toque o guardião de novo.') } tocar('magia', 0); if (++m.pos < m.seq.length) return aviso(`${m.pos} de 5`); j.mem = null; (h.ent ||= {})[903] = 1; segredo('memoria', { xp: 350, ouro: 150 }); coracao('memoria'); porEntrada(903, 1); aviso('Uma porta se abriu aqui perto!') }
  if (a.id === 'tambor') { const T = j.tb ||= [0, 0, 0]; T[a.k] = T[a.k] % 6 + 1; tocar('cai', 0); P.jorro(a.x, 1.3, a.z, 6, 2, { cor: '#fff4cf', t: .4, s0: .3, vy: 2 }); return aviso(`${['Primeiro tambor', 'Tambor do meio', 'Último tambor'][a.k]}: ${T[a.k]} ${T[a.k] > 1 ? 'batidas' : 'batida'}`) }
  if (a.id === 'mare') { if (h.seg.tambores) return aviso('A concha canta baixinho.'); const T = j.tb || []; if (T[0] === 4 && T[1] === 2 && T[2] === 3) { fx.pilarLuz(a.x, a.z, 1.5, 'agua', 1.5); segredo('tambores', { xp: 300, ouro: 200 }); coracao('tambores') } else { j.tb = [0, 0, 0]; tocar('erro'); aviso('A maré não responde. Os tambores voltaram ao silêncio.') } return }
  if (a.id === 'corrIni') { if (h.seg.corrida) return aviso('O marco já conhece os seus pés.'); j.corr = j.t + 18; tocar('nivel', 0); return aviso('Corra até o marco da Terra Queimada! 18 segundos.', 1) }
  if (a.id === 'corrFim') { if (h.seg.corrida) return aviso('Você já venceu esta corrida.'); if (!(j.corr > j.t)) return aviso('Este marco espera alguém com pressa. Comece pelo marco dos Picos Gelados.'); j.corr = 0; segredo('corrida', { xp: 350, ouro: 150 }); coracao('corrida'); return }
  if (a.fala) { const d = janela(`<p class="lida">${a.fala}</p><button class="bt p c">Entendi</button>`, 'Placa', 'media'); d.querySelector('.c').onclick = fecharJanela; return }
  if (a.id === 'menir') { const el = a.el, ok = ORDEM_MENIR[(j.seq ||= []).length] === el; fx.pilarLuz(a.x, a.z, 1, el, .9); if (h.seg.menires) return; if (!ok) { j.seq = el === ORDEM_MENIR[0] ? [el] : []; aviso(j.seq.length ? 'A pedra canta sozinha.' : 'As pedras se calaram. A ordem importa.'); return } j.seq.push(el); aviso(`${j.seq.length} de 4 pedras cantam.`); if (j.seq.length === 4) segredo('menires', { ouro: 400, xp: 400, rec: 1 }) }
  if (a.id === 'vasc') { (h.vasc ||= {})[a.k] = 1; j.trava = .5; j.hv.gesto('baixo', .5); fx.estilhaco(a.x, .6, a.z, '#b98a52', 8, 2.5); const r = (a.k * 7 + 3) % 5, n = Object.keys(h.vasc).length; premiar(r === 0 ? { ouro: 60 } : r === 1 ? { mat: { erva: 2 } } : r === 2 ? { ouro: 25, mat: { ferro: 1 } } : r === 3 ? { ouro: 35 } : { mat: { cristal: 1 }, xp: 20 }); if (r === 3) { h.pocoes = (h.pocoes || 0) + 1; aviso('Uma poção esquecida no fundo!') } if (n >= 12) segredo('curioso', { ouro: 300, xp: 300, rec: 1, mat: { mapa: 2 } }); else aviso(`Vasculhado: ${n} de 12.`) }
  if (a.id === 'sino') { if (h.seg.sino) return aviso('Blém. O sino já contou o segredo dele.'); tocar('sino', 0); const n = j.sino = (j.sinoT > j.t - 3.5 ? j.sino || 0 : 0) + 1; j.sinoT = j.t; fx.treme = .25; fx.pilarLuz(-16.5, 21, 1, 'luz', .7); aviso('Blém!'.repeat(1) + (n > 1 ? ` (${n})` : '')); fx.espera(3.6, () => { if (J === j && j.sino === n && j.t - j.sinoT > 3.4) { j.sino = 0; if (n === 3) { segredo('sino', { ouro: 350, xp: 350, mat: { e_armadura: 1 }, rec: 1 }); porEntrada(901, 1); aviso('Algo rangeu atrás da igreja...') } else aviso(n < 3 ? 'O eco some. Ninguém acordou.' : 'Badaladas demais. Alguém resmunga lá embaixo e volta a dormir.') } }) }
  if (a.id === 'tocha') { tocar('tocha'); const T = j.tochas ||= {}; T[a.k] = j.t + 25; P.jorro(a.x, 1.6, a.z, 26, 2.5, { cor: ['#ffb02a', '#ff5a1f', '#fff0a0'], t: 1, s0: .5, vy: 3, g: -1 }); fx.pilarLuz(a.x, a.z, .8, 'fogo', 1.2); const n = [0, 1, 2].filter(k => T[k] > j.t).length; if (n === 3) segredo('tochas', { ouro: 500, xp: 500, mat: { runa: 3, e_arma: 1 }, rec: 1 }); else aviso(`${n} de 3 tochas acesas. Depressa!`) }
  if (a.id === 'alvo') { j.trava = .45; j.hv.r = j.r = Math.atan2(a.x - j.x, a.z - j.z); j.hv.gesto('atq', .45); fx.espera(.25, () => fx.estilhaco(a.x, 1.1, a.z, '#e9d9b0', 6, 2.5)); h.treino = (h.treino || 0) + 1; ganharXp(6); if (h.treino >= 20) segredo('alvo', { xp: 400, mat: { b_arma: 1 }, ouro: 150 }); else if (h.treino % 5 === 0) aviso(`Treino: ${h.treino} de 20 golpes.`); sujou() }
  if (a.id === 'poco') { if (h.ouro < 50) return aviso('O poço quer 50 de ouro.'); h.ouro -= 50; h.moedas = (h.moedas || 0) + 1; P.jorro(a.x, 1.2, a.z, 16, 3, { cor: '#59d4ff', t: .8, s0: .4, vy: 3, g: 6 }); if (h.moedas === 7 && !h.seg.poco) segredo('poco', { xp: 300, rec: 1 }); else if (Math.random() < .35) premiar({ mat: { [['cristal', 'erva', 'e_armadura', 'ouro_b'][Math.floor(Math.random() * 4)]]: 1 } }); else aviso(['Plim.', 'O poço agradece em silêncio.', 'Lá no fundo, algo brilhou.'][h.moedas % 3]); sujou() }
  if (a.id === 'xis') { if (h.seg.xis) return aviso('Só areia agora.'); P.jorro(a.x, .3, a.z, 40, 5, { cor: '#e2c07a', tp: 2, t: 1, s0: .6, s1: 1, a: .6, g: 8, vy: 5 }); fx.treme = .5; segredo('xis', { ouro: 900, xp: 500, mat: { ouro_b: 6, cristal: 4 }, rec: 1 }) }
  if (a.id === 'altar') { h.alt ||= {}; fx.pilarLuz(a.x, a.z, 1.4, 'arcano', 1.2); if (!h.alt[a.reg]) { h.alt[a.reg] = 1; aviso(`Altar aceso: ${Object.keys(h.alt).length} de 4.`); ganharXp(150); sujou() } else aviso('Este altar já brilha.') }
  if (a.id === 'arco') { const n = Object.keys(h.alt || {}).length; if (n < 4) return aviso(`O arco dorme. ${n} de 4 altares acesos.`); fx.hab(2, 26, 0, [[a.x, a.z]], 3, a.x, a.z, .5); if (!h.seg.altares) { segredo('altares', { ouro: 1500, xp: 1500, mat: { estrela: 5, b_arma: 1, b_armadura: 1 }, rec: 1 }); darReceita(novaReceita()) } else aviso('O arco sussurra o seu nome.') }
}
function colher(c) { const j = J; j.trava = .7; j.hv.r = j.r = Math.atan2(c.x - j.x, c.z - j.z); j.hv.gesto('baixo', .5); fx.espera(.3, () => { if (J !== j) return; const erva = c.tipo.startsWith('erva'), q = COLETAS[c.tipo]; j.colh[c.k] = j.t + 240; c.m.visible = false; fx.estilhaco(c.x, .5, c.z, erva ? '#6fae2c' : '#8d8a92', 10, 3); P.jorro(c.x, .5, c.z, 16, 3, { cor: erva ? ['#ff8ac0', '#fff4cf'] : ['#ffffff', '#ffd24a'], t: .7, s0: .35, tp: 1, vy: 2, g: 4 }); darMat(q.da, 1 + (Math.random() < .5 ? 1 : 0)); if (!erva && Math.random() < .25) darMat('runa', 1); sujou() }) }
function soltarNpc(q) { const j = J, h = j.h, n = q.n; h.npcs[n.id] = 1; fx.explosao(q.x, q.z, 2.4, '#ffd24a'); fx.estilhaco(q.x, 1, q.z, '#8a93a3', 14, 4); zona3d.raiz.remove(q.preso); q.preso = null; aviso(`${n.nome} está livre!`, 1); const d = janela(`<div class="fala">${spr('npcs', n.ret)}<p><b>${n.nome}</b>${n.fala}</p></div><p class="nota">Agora você encontra ${n.gen ? 'ela' : 'ele'} na vila: ${n.texto.toLowerCase()}.</p><button class="bt p c">Até a vila!</button>`, 'Resgate', 'media'); d.querySelector('.c').onclick = fecharJanela; progresso('npc', n.id); ganharXp(60 + 40 * n.andar); fx.espera(2.5, () => { if (gente.includes(q)) { fx.subir(q.x, q.z, '#8fe0ff'); zona3d.raiz.remove(q.raiz); gente = gente.filter(o => o !== q) } }); sujou() }

const chaveVis = h => h.genero + '' + h.classe + JSON.stringify(visual(h))
function vestir() { const j = J, k = chaveVis(j.h); if (j.hv && j.gv === k) return; const a = j.hv; if (a) cena.remove(a.raiz); j.hv = new Heroi(j.h.genero, j.h.classe, visual(j.h)); j.gv = k; j.hv.x = j.x; j.hv.z = j.z; j.hv.r = j.r; cena.add(j.hv.raiz); if (a && j.hv.vis.s && !a.vis.s) { aviso('Conjunto completo!', 1); brilhoSet(j.x, j.z) } j.visN = 1 }
// Troca de skin: clarao dourado que cobre o heroi enquanto o corpo muda
function brilhoSet(x, z) { fx.pilarLuz(x, z, 1.5, 'luz', 1); fx.subir(x, z, '#ffd24a'); fx.clarao(x, 1.2, z, '#ffe9a0', 6, .5); fx.onda(x, z, 6, '#ffd24a', .8); fx.espera(.2, () => fx.onda(x, z, 4, '#fff0b0', .6)); P.jorro(x, 1, z, 50, 5, { cor: ['#ffd24a', '#fff2b0', '#ffffff'], t: 1.1, s0: .45, tp: 1, g: 3, vy: 3 }); Luz.clarao(x, 1.8, z, '#ffd24a', 70, 1) }
quandoSkin(() => { if (previa) mostrarPrevia(); if (!J) return; if (J.hv && J.hv.vis.s && !J.hv.pele) { J.gv = 0; vestir() } for (const p of J.jog.values()) if (p.hv?.vis.s && !p.hv.pele) p.g = 0 })
// ponto da barraca (lado, frente) no chao da vila
function naBanca(n, l, f) { const s = Math.sin(n.rot), c = Math.cos(n.rot); return [n.x + c * l + s * f, n.z - s * l + c * f] }
// a barraca trabalha: fumaca e fagulha na forja, bolhas no caldeirao, brilho no cristal
function oficio(n) {
  const v = { ferreiro: [-.75, -.8, 3.5], alquimista: [-.55, .4, 1.2], encantadora: [0, 0, 1.6] }[n.id]; if (!v) return; const [x, z] = naBanca(n, v[0], v[1]); let q = 0
  zona3d.vivos.push((t, dt) => { if (!J || Math.hypot(J.x - x, J.z - z) > 20 || (q -= dt) > 0) return; const a = Math.random() - .5, b = Math.random() - .5
    if (n.id === 'ferreiro') { q = .22; P.solta(x + a * .3, v[2], z + b * .3, { vy: .9, vx: .25, cor: '#8d8f99', t: 1.6, s0: .34, s1: .8 }); if (a > .1) { const [u, w] = naBanca(n, -.75, .1); P.solta(u + b * .5, .8, w, { vy: 1.5, vx: a, cor: '#ffb03a', t: .5, s0: .13, s1: 0 }) } }
    else if (n.id === 'alquimista') { q = .3; P.solta(x + a * .7, v[2], z + b * .7, { vy: .7, cor: a > 0 ? '#7dff5a' : '#b8ff8a', t: 1.1, s0: .2, s1: .04 }) }
    else { q = .2; P.solta(x + a * 1.6, .5 + Math.random() * 1.6, z + b * 1.6, { vy: .5, cor: ['#ff9a5a', '#7fe0ff', '#ffe83a', '#7fa8ff'][Math.floor(Math.random() * 4)], t: 1, s0: .16, s1: 0 }) } })
}
function mudarZona(z) {
  if (J?.hv) tocar('portal')
  const j = J, volta = j.zona && !z; j.golpes = []; j.pocas = []; j.rol = j.pulo = null; j.vistoChefe = 0; j.luta = false; for (const c of [j.mon, j.loot]) { for (const o of c.values()) cena.remove(o.raiz || o.m); c.clear() } for (const p of j.jog.values()) if (p.hv) { cena.remove(p.hv.raiz); p.hv = null }
  irZona(z, j.sem); j.zona = z; j.baus = []; const i = mapaAtual.inicio; j.x = volta ? -17 : i[0]; j.z = volta ? -22 : i[1]; if (volta && j.voltaPos) { [j.x, j.z] = j.voltaPos; j.z += 1.6; j.voltaPos = null } if (volta && j.morto === false && j.protegido > j.t) { j.x = i[0]; j.z = i[1] } j.chao = [j.x, j.z]; j.reg = null
  vestir(); j.hv.x = j.x; j.hv.z = j.z; foco.set(j.x, .8, j.z); if (z < 900 && z > (j.h.andar || 1)) { j.h.andar = z; sujou() } if (z >= 900) { aviso(SECRETAS[z].nome, 1); aviso('Dungeon secreta. O tesouro fica no fundo.') } else if (z) { const novo = z === 1 || mapaAtual.tema !== temaDe(z - 1); aviso(novo ? mapaAtual.tema.nome : 'Andar ' + z, 1); if (novo) aviso(`Fracos contra ${ELEM[mapaAtual.tema.fraco].nome.toLowerCase()}`) } pos(true); hud()
}

// ------------------------------------------------ comandos
const T0 = new Set(), mouse = { x: 0, y: 0, b: false }; let joy = null, atqBt = false, shift0 = 0
const TK = { KeyE: 0, KeyR: 1, KeyT: 2, KeyC: 3, Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 }
addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || !J || editando()) return; if (/Space|Arrow|Tab/.test(e.code)) e.preventDefault(); if (e.repeat) return; T0.add(e.code); const ab = !$('#janela').hidden, jan = (k, f) => { if (e.code === k) { ab ? fecharJanela() : f(); return true } }
  if (e.code === 'Escape') { ab ? fecharJanela() : menuJogo(); return } if (jan('KeyI', abrirMochila) || jan('KeyK', abrirArvore) || jan('KeyJ', () => missoes(null, J.h, cbNpc())) || jan('KeyM', abrirMapa) || ab) return; if (e.code === 'KeyV' && !e.repeat) { clicarVoz(); return }
  if (e.code in TK) usar(TK[e.code]); if (/Shift/.test(e.code)) shift0 = performance.now(); if (e.code === 'Space') pular(); if (e.code === 'KeyQ') beber(); if (e.code === 'KeyF') agir()
})
addEventListener('keyup', e => { T0.delete(e.code); if (/Shift/.test(e.code) && J && performance.now() - shift0 < 190) esquivar() }); addEventListener('blur', () => { T0.clear(); mouse.b = false; atqBt = false })
const tela = $('#tela'), dedos = new Map(); let pinca = null
tela.addEventListener('pointerdown', e => {
  if (!J || editando()) return; if (e.pointerType === 'mouse') { if (e.button === 2) return esquivar(); mouse.b = e.button === 0; mouse.x = e.clientX; mouse.y = e.clientY; return }
  dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [a, b] = [...dedos.values()]; pinca = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: cfg.zoom }; soltaJoy(); return }
  if (e.clientX < innerWidth * .55 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0, f: 0 }; const q = $('#joy'), w = q.offsetWidth; q.style.cssText = `translate:none!important;left:${e.clientX - w / 2}px;top:${e.clientY - w / 2}px;bottom:auto;opacity:.95` }
})
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now() } if (dedos.has(e.pointerId)) { dedos.set(e.pointerId, [e.clientX, e.clientY]); if (pinca && dedos.size === 2) { const [a, b] = [...dedos.values()]; zoom(pinca.z * pinca.d / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1]))); return } }
  if (joy?.id === e.pointerId) { const r = $('#joy').offsetWidth * .36; let dx = (e.clientX - joy.x) / r, dy = (e.clientY - joy.y) / r; const d = Math.hypot(dx, dy); joy.f = d; if (d > 1) { dx /= d; dy /= d } joy.dx = dx; joy.dy = dy; $('#joy').classList.toggle('corre', d > 1.35); $('#joy-b').style.transform = `translate(${dx * r}px,${dy * r}px)` }
})
const soltaJoy = () => { joy = null; $('#joy').style.cssText = ''; $('#joy').classList.remove('corre'); $('#joy-b').style.transform = '' }, solta = e => { if (e.pointerType === 'mouse') mouse.b = false; dedos.delete(e.pointerId); if (dedos.size < 2) pinca = null; if (joy?.id === e.pointerId) soltaJoy() }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta)
let zt; const zoom = v => { cfg.zoom = Math.round(Math.max(60, Math.min(190, v))); clearTimeout(zt); zt = setTimeout(() => mudar('zoom', cfg.zoom), 400) }; tela.addEventListener('wheel', e => { if (!J) return; e.preventDefault(); zoom(cfg.zoom * (e.deltaY > 0 ? 1.09 : .92)) }, { passive: false })
$('#a-atq').addEventListener('pointerdown', e => { atqBt = true; e.preventDefault() }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#a-atq').addEventListener(n, () => atqBt = false)
for (let i = 0; i < ATALHOS; i++) $('#a-h' + i).addEventListener('pointerdown', () => usar(i)); $('#a-esq').addEventListener('pointerdown', () => esquivar()); $('#a-pulo').addEventListener('pointerdown', () => pular()); $('#a-pocao').addEventListener('pointerdown', () => beber()); $('#b-acao').onclick = () => agir()
const abrirArvore = () => { if (J) arvore(J.h, { mudou: () => { J.vida = Math.min(J.vida, atributos(J.h).vida); sujou() } }) }
const abrirMochila = () => { if (J) mochila(J.h, { mudou: () => { J.vida = Math.min(J.vida, atributos(J.h).vida); vestir(); sujou() }, soltar: i => J.enviar({ t: 'soltar', item: i }) }) }
const abrirMapa = () => { const j = J; if (j) mapaMundo(j.h, mapaDe(j.sem, 0), j.x, j.z, j.zona, NPCS.filter(n => resgatado(j.h, n.id)), j.zona ? { m: mapaAtual, visto: (j.visto ||= {})[j.zona] ||= new Uint8Array(mapaAtual.N ** 2), rev: !!j.rev?.[j.zona], baus: j.baus, x: j.x, z: j.z, chefe: !j.fm?.[j.zona], usar: () => { if (!(j.h.mat.mapa > 0)) return false; j.h.mat.mapa--; (j.rev ||= {})[j.zona] = 1; tocar('janela'); aviso('O mapa revela o andar inteiro!', 1); sujou(); return true } } : null) }
$('#b-mochila').onclick = abrirMochila; $('#b-hab').onclick = abrirArvore; $('#b-mis').onclick = () => J && missoes(null, J.h, cbNpc()); $('#mis').onclick = $('#b-mis').onclick; $('#b-mapa').onclick = abrirMapa; $('#b-tela').onclick = alternar; const pintaVoz = () => { const b = $('#b-voz'); b.classList.toggle('on', voz.mic); b.classList.toggle('ativa', voz.ativa); b.classList.toggle('fala', voz.falando); b.classList.toggle('ouve', voz.ouvindo); b.setAttribute('aria-pressed', voz.mic) }
async function clicarVoz() { if (!J) return; const era = voz.mic, ok = await alternarMic(); if (voz.erro) return aviso(voz.erro); tocar(ok ? 'abre' : 'fecha'); aviso(ok ? (vozGente() || J.jog.size ? 'Microfone ligado. Quem está na partida já te ouve.' : 'Microfone ligado. Quem entrar na partida vai te ouvir.') : era ? 'Microfone desligado. Você continua ouvindo.' : '') }
aoMudarVoz(pintaVoz, () => { if (!voz.mic) aviso('Conversa por voz ligada na partida. Toque no microfone para falar também.') }); $('#b-voz').onclick = clicarVoz; $('#b-sair').onclick = () => menuJogo(); document.addEventListener('contextmenu', e => e.preventDefault())
$('#b-sala').onclick = () => { const j = J; if (j?.codigo) convidar(j.codigo, j.convidado) }
// presenca: conta para os amigos que estou jogando (ao entrar, a cada minuto e ao sair)
const pulso = fora => { const j = J; if (j && conta.usuario) amigos.pulso({ nome: j.h.nome, nivel: j.h.nivel, sala: fora ? '' : j.codigo || '' }) }; setInterval(() => pulso(), 60000); addEventListener('pagehide', () => pulso(1))
const novoAmigo = cod => { if (cod && conta.usuario && cod !== amigos.cod) amigos.adicionar(cod).then(r => r.novo && aviso(`${r.nome} entrou na sua lista de amigos.`)).catch(() => {}) }
function menuJogo() { ajustes(bt => { if (podeInstalar()) bt('Instalar app', 'amarelo', () => instalar()); if (J.zona) bt('Voltar à vila', '', () => { fecharJanela(); mudarZona(0) }); bt(J.convidado ? 'Sair da partida' : 'Encerrar partida', 'vermelho', () => sair()) }) }
const cbNpc = () => { const j = J; return { mudou: () => { j.vida = Math.min(j.vida, atributos(j.h).vida); vestir(); sujou() }, feito: () => P.jorro(j.x, 1.2, j.z, 26, 4, { cor: ['#ffd24a', '#fff2b0'], t: .8, s0: .4, tp: 1, g: 5, vy: 3 }), buff: (k, s, t) => { j.b[k] = { s, ate: j.t + t }; fx.subir(j.x, j.z, '#ffb52a') }, renasceu: c => { j.vida = atributos(j.h).vida; aviso(`Nova classe: ${CLASSES[c].nome}!`, 1); aviso('Você voltou ao nível 1 e mantém tudo o que aprendeu.'); brilhoSet(j.x, j.z); vestir(); sujou() }, premio: premiar, nova: () => { j.h.mis.push(sortearMissao(j.h)); sujou(); hudMis() }, encantou: (r, i, el) => { const cor = el ? ELEM[el].cor : (i.mais || 0) > 12 ? '#ffb03a' : (i.mais || 0) > 9 ? '#c06bff' : '#4fa8ff'; if (r === 'ok') { fx.subir(j.x, j.z, cor); fx.explosao(j.x, j.z, 3, cor); j.hv.gesto('ergue', .9) } else { fx.estilhaco(j.x, 1.2, j.z, '#9aa8c0', 22, 5); fx.treme = .8 } } } }
function beber() { const j = J; if (!j || j.morto) return; const m = atributos(j.h).vida; if (!j.h.pocoes) return aviso('Sem poções. Seu Bento vende na vila.'); if (j.vida >= m || j.espP > j.t) return; j.espP = j.t + 7; j.h.pocoes--; tocar('pocao'); const c = Math.round(m * .4); j.vida = Math.min(m, j.vida + c); numero(j.x, 2.4, j.z, '+' + c, 'v'); fx.subir(j.x, j.z, '#8df07a'); sujou() }
const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), -.6), pt = new T.Vector3()
const cursor = () => { raio.setFromCamera(new T.Vector2(mouse.x / innerWidth * 2 - 1, 1 - mouse.y / innerHeight * 2), cam); return raio.ray.intersectPlane(plano, pt) }
const perto = alc => { const j = J; let m, md = alc + 1; for (const o of j.mon.values()) { if (o.tipo === 'pilar' || (o.tipo === 'braseiro' && o.st & 32) || o.st & 128) continue; const d = Math.hypot(o.x - j.x, o.z - j.z) - o.tam * .4 - (o.tipo === 'orbe' ? 2 : 0); if (d < md) { md = d; m = o } } return m }
function mira(alc, hab) { // toque e teclado miram sozinhos no monstro mais perto; mouse mira no cursor
  const j = J; if (mouse.b || (hab && !toque && performance.now() - (mouse.t || -1e9) < 4000)) { if (cursor()) return Math.atan2(pt.x - j.x, pt.z - j.z) } const m = perto(alc); return m ? Math.atan2(m.x - j.x, m.z - j.z) : j.r
}
const golpe = (at, hab, n) => ({ t: 'atq', x: +J.x.toFixed(2), z: +J.z.toFixed(2), r: +J.r.toFixed(3), hab, n, dano: Math.round(at.dano * (hab >= 54 ? 1.3 : 1)), crit: at.crit, cd: +at.critD.toFixed(2), q: at.queima, pf: at.perfura, f: formaDe(J.h.equip.arma || { classe: J.h.classe }), ar: Math.round(at.area), el: at.el || undefined, eb: at.elem || undefined, cg: at.congela || undefined })
function atacar() {
  const j = J; if (!j || j.morto || !j.hv || j.rol || j.esp > 0) return; const kc = classeAtiva(j.h), c = CLASSES[kc], at = j.at = atributos(j.h), d = c.espera / at.ritmo
  j.esp = d; j.r = mira(kc ? c.alcance * at.forma.alc : 3.4); j.trava = d * .6; j.hv.r = j.r; j.hv.atacar(-1, at.ritmo); tocar(['golpe', 'flecha', 'magia'][kc] || 'golpe'); if (!kc) fx.espera(d * .3, () => J === j && corteFx(j.x, j.z, j.r, at.el ? ELEM[at.el.t].cor : null)); pos(true); const m = golpe(at, -1); if (!kc) { fx.espera(d * .28, () => J === j && j.enviar({ ...m, x: +j.x.toFixed(2), z: +j.z.toFixed(2) })) } else fx.espera(d * .45, () => J === j && j.enviar({ ...m, x: +j.x.toFixed(2), z: +j.z.toFixed(2) }))
}
function usar(k) {
  const j = J; if (!j || j.morto || !j.hv || j.rol || !$('#janela').hidden) return; const i = j.h.atalhos[k]; if (i == null) { if (toque || pontos(j.h)) abrirArvore(); return } if ((j.rec[i] || 0) > j.t) return
  const s = habDe(i), hc = Math.floor(i / 27), n = rank(j.h, i), at = j.at = atributos(j.h); if (!n) return
  j.recT ||= {}; j.recT[i] = s.espera * (1 - at.recarga / 100); j.rec[i] = j.t + j.recT[i]; j.r = mira(s.k === 'cone' ? s.r + 1 : hc || ['linha', 'cadeia', 'chuva', 'area', 'inv', 'salto'].includes(s.k) ? 12 : 4.5, true); j.trava = .34; j.esp = Math.max(j.esp, .42); j.hv.r = j.r; j.hv.atacar(i); tocar(hc === 2 ? 'magia' : 'hab', 0); if (hc === 2) tocar('hab', 0)
  const m = golpe(at, i, n), X = Math.sin(j.r), Z = Math.cos(j.r); if (s.k === 'buff') j.b[s.chave] = { s: s.f(n), ate: j.t + s.t }; if (s.some) { j.oculto = j.t + s.some; j.inv = Math.max(j.inv, j.oculto) }
  if (s.k === 'recuo') { j.rol = { d: .34, x: -X, z: -Z, v: 14, liso: 1 }; j.hv.pular(.32, 1); j.inv = j.t + .4 } if (s.k === 'inv') { j.rol = { d: .28, x: X, z: Z, v: s.c / .28 / .9, liso: 1 }; j.inv = j.t + .36 }
  if (s.k === 'salto') { const o = perto(8), D = o ? Math.max(1, Math.min(8, Math.hypot(o.x - j.x, o.z - j.z) - .6)) : 4; m.al = [+(j.x + X * D).toFixed(1), +(j.z + Z * D).toFixed(1)]; j.rol = { d: .42, x: X, z: Z, v: D / .42 / .9, liso: 1, ar: 1 }; j.inv = j.t + .5 }
  if (s.k === 'tele') { let D = s.c; if (!toque && mouse.t && cursor()) D = Math.min(s.c, Math.max(1.5, Math.hypot(pt.x - j.x, pt.z - j.z))); while (D > .4 && !(mapaAtual.dentro(j.x + X * D, j.z + Z * D) && !mapaAtual.blocos.some(b => Math.hypot(b[0] - j.x - X * D, b[1] - j.z - Z * D) < b[2] + .5))) D -= .4; const a = [j.x + X * D, j.z + Z * D]; m.al = [+a[0].toFixed(1), +a[1].toFixed(1)]; j.inv = j.t + .4; fx.espera(.09, () => { if (J === j && !j.morto) { [j.x, j.z] = a; j.chao = a; foco.x += (j.x - foco.x) * .4; foco.z += (j.z - foco.z) * .4; pos(true) } }) }
  pos(true); if (s.k === 'buff') { fx.hab(hc, i % 27, j.r, [], n, j.x, j.z, 1) ; if (j.jog.size) j.enviar(m) } else j.enviar(m); hud()
}
let dirX = 0, dirZ = 0
function esquivar() {
  const j = J; if (!j || j.morto || !j.hv || j.rol || j.espE > j.t || !$('#janela').hidden) return; if (j.fol < 12) return aviso('Sem fôlego.'); const at = atributos(j.h), d = .42; let x = dirX, z = dirZ; if (!x && !z) { x = Math.sin(j.r); z = Math.cos(j.r) } const L = Math.hypot(x, z); x /= L; z /= L; j.fol -= 14 / (1 + at.folego / 100)
  j.espE = j.t + at.esquiva; j.dE = at.esquiva; j.rol = { d, x, z, v: 12.5 }; j.inv = j.t + .38; j.trava = 0; j.esp = Math.max(j.esp, .3); j.r = Math.atan2(x, z); j.hv.r = j.r; j.hv.rolar(d); tocar('esquiva'); P.jorro(j.x, .15, j.z, 10, 3, { cor: '#e6dcc0', tp: 2, t: .5, s0: .45, s1: .9, a: .4, fr: 3, el: .1 }); pos(true)
}
function pular() { const j = J; if (!j || j.morto || !j.hv || j.rol || j.pulo || !$('#janela').hidden) return; if (j.fol < 8) return aviso('Sem fôlego.'); j.fol -= 8; j.pulo = { t: 0 }; tocar('pulo'); j.pn = 1; j.hv.pular(DP, HP); P.jorro(j.x, .1, j.z, 7, 2.4, { cor: '#e6dcc0', tp: 2, t: .4, s0: .35, s1: .7, a: .35, fr: 3, el: .1 }); pos(true) }
const chefeVivo = () => { if (!J.zona) return null; for (const o of J.mon.values()) if (MONSTROS[o.tipo].chefe) return o; return null }
let acao = null
function verAcao() {
  const j = J; let a = null, md = 9; const tenta = (d, r, o) => { if (d < r && d < md) { md = d; a = o } }, D = o => Math.hypot(o.x - j.x, o.z - j.z)
  if (!j.morto) {
    mapaAtual.baus.forEach((b, i) => { if (!j.baus[i]) tenta(D(b), 2.7, { t: 'bau', i, texto: 'Abrir baú' }) }); for (const q of mapaAtual.acoes) tenta(D(q), q.raio, q.t === 'descer' && chefeVivo() ? { t: 'preso', texto: 'Derrote o chefe para descer' } : q); for (const q of gente) tenta(D(q), q.preso ? 2.6 : 2.7, q.preso ? { t: 'solta', q, texto: 'Soltar ' + q.n.nome.split(',')[0] } : q.sec ? { t: 'seg', s: { id: 'oculto', k: q.sec, x: q.x, z: q.z }, texto: 'Falar com ' + q.n.nome } : { t: 'npc', q, texto: q.n.texto })
    for (const c of colh) if (c.m.visible) tenta(D(c), 2, { t: 'colhe', c, texto: COLETAS[c.tipo].texto }); if (extras.ent) for (const z in extras.ent) tenta(D(extras.ent[z]), 2.3, { t: 'ent', z: +z, texto: 'Entrar: ' + SECRETAS[z].nome }); if (extras.moe) for (const k in extras.moe) { const m = extras.moe[k].position; tenta(D(m), 1.7, { t: 'moeda', k, texto: 'Pegar a moeda antiga' }) } for (const s of mapaAtual.segredos || []) if (!(s.id === 'xis' && j.h.seg.xis) && !(s.id === 'vasc' && j.h.vasc?.[s.k]) && !(s.id === 'alvo' && j.h.seg.alvo) && !(s.id === 'tocha' && (j.h.seg.tochas || j.tochas?.[s.k] > j.t))) tenta(D(s) + .4, s.raio + .4, { t: 'seg', s, texto: s.texto }); if (extras.gal) tenta(D(extras.gal.position), 1.9, { t: 'gal', texto: 'Pegar a galinha!' })
  }
  if (!a && !j.morto) for (const p of j.jog.values()) if (p.hv && !p.morto) tenta(D(p.hv), 2.6, { t: 'troca', p, texto: 'Trocar com ' + p.h.nome })
  if (a?.texto !== acao?.texto) { const b = $('#b-acao'); b.hidden = !a; if (a) b.innerHTML = (toque ? spr('botoes', 6) : '<kbd>F</kbd>') + `<span>${esc(a.texto)}</span>` } acao = a
}
function agir() {
  const j = J, a = acao; if (!a || j.morto || !$('#janela').hidden) return; if (a.t === 'bau') j.enviar({ t: 'bau', i: a.i }); else if (a.t === 'troca') pedirTroca(a.p.id, a.p.h.nome); else if (a.t === 'npc') conversar(a.q.n.id, j.h, cbNpc()); else if (a.t === 'solta') soltarNpc(a.q); else if (a.t === 'colhe') colher(a.c); else if (a.t === 'seg') mexer(a.s)
  else if (a.t === 'ent') { if (a.z === 901 && !j.h.chave) return aviso('O alçapão está trancado. Dizem que um pescador perdeu uma chave assim.'); j.voltaPos = [j.x, j.z]; mudarZona(a.z) }
  else if (a.t === 'moeda') { const m = extras.moe[a.k], h = j.h; if (!m) return; zona3d.raiz.remove(m); delete extras.moe[a.k]; (h.moe ||= {})[a.k] = 1; const n = Object.keys(h.moe).length; j.hv.gesto('baixo', .4); P.jorro(m.position.x, .5, m.position.z, 18, 3, { cor: ['#ffe07a', '#fff4cf'], t: .8, s0: .35, tp: 1, vy: 3, g: 5 }); aviso(`Moeda antiga: ${n} de 10.`); premiar({ ouro: 40, xp: 30 }); if (n >= 10) segredo('moedas', { ouro: 800, xp: 800, mat: { estrela: 2, cristal: 4 }, rec: 1 }) }
  else if (a.t === 'gal') { zona3d.raiz.remove(extras.gal); extras.gal = null; segredo('galinha', { ouro: 500, xp: 250, rec: 1 }) } else if (a.t === 'vila') mudarZona(0); else if (a.t === 'descer') { if (!j.zona && (j.h.andar || 1) > 1) escolherAndar(); else mudarZona(j.zona + 1) }
}
// Editor: HUD com exemplos (parceiro, chefe, itens, avisos) para dar para ver tudo o que pode mudar de lugar
function amostraHud() {
  const ch = $('#chefe'), ac = $('#b-acao'), g = $('#grupo'), G = [...g.children], f = $('#feed'), F = [...f.children], tx = ac.innerHTML; ch.hidden = ac.hidden = false; ch.className = ''; ch.querySelector('span').textContent = 'Rei Gosma'; ch.querySelector('i').style.width = '70%'; ac.innerHTML = (toque ? spr('botoes', 6) : '<kbd>F</kbd>') + '<span>Abrir baú</span>'
  if (!G.length) g.append(el(`<div><img class="rosto" src="${rosto(1)}" alt=""><div><span>Parceiro 12</span><div class="barra vida"><i></i><em></em></div></div></div>`)); f.innerHTML = `<div>${sprMat('ferro')}<b>+3</b><span>Ferro</span></div><div><img src="ui/icone_moeda.webp" alt=""><b>+25</b><span>ouro</span></div>`; const av = $('#avisos'), A = [...av.children]; av.innerHTML = '<p class="fixa">Aviso de exemplo</p>'
  return () => { ch.hidden = true; ac.hidden = !acao; ac.innerHTML = tx; g.replaceChildren(...G); f.replaceChildren(...F); av.replaceChildren(...A) }
}
quandoEditar(() => { const j = J, t = []; if (!j) return editar({ telas: [['Menu inicial', () => {}]], fechar: fecharJanela, amostra: () => () => {}, temHud: false }); T0.clear(); t.push(['Inventário', abrirMochila], ['Habilidades', abrirArvore], ['Missões', () => missoes(null, j.h, cbNpc())], ['Mapa', abrirMapa]); for (const n of NPCS) if (n.id !== 'capita') t.push([n.texto, () => conversar(n.id, j.h, cbNpc())]); editar({ telas: t, fechar: fecharJanela, amostra: amostraHud, temHud: true }) })
iniciarTroca({ J: () => J, fechou: o => { for (const i of o.itens) feed(spr('botoes', 0), nomeItem(i), 1, RARIDADES[i.q].cor); if (o.ouro) feed('<img src="ui/icone_moeda.webp" alt="">', 'ouro', o.ouro, '#ffe07a'); for (const k in o.mat) if (MATERIAIS[k]) feed(sprMat(k), MATERIAIS[k].nome, o.mat[k]); aviso('Troca feita!', 1); fx.subir(J.x, J.z, '#ffd24a'); hud(); gravar() } })
function escolherAndar() { const mx = J.h.andar, l = [...new Set([1, ...[...J.jog.values()].map(p => p.zona).filter(n => n && n < 900), ...[4, 7, 10, 13].filter(n => n < mx), ...Array.from({ length: 5 }, (_, i) => mx - i).filter(n => n > 1)])].sort((a, b) => a - b), d = janela(`<div class="corpo rol"><div class="andares">${l.map(n => { const c = [...J.jog.values()].find(p => p.zona === n); return `<button class="bt p ${c ? '' : 'amarelo'}" data-n="${n}">Andar ${n}${n % 3 ? '' : ' ★'}</button><small>${temaDe(n).nome}${c ? ' · ' + esc(c.h.nome) + ' está aqui' : ''}</small>` }).join('')}</div></div>`, 'Para qual andar?', 'media'); d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { fecharJanela(); mudarZona(+b.dataset.n) }) }

// ------------------------------------------------ HUD
const barra = (b, p, t) => { b.style.setProperty('--p', Math.max(0, Math.min(1, p)) * 100 + '%'); if (t != null) b.querySelector('em').textContent = t }
function hud() {
  const j = J; if (!j) return; const h = j.h, a = atributos(h); $('#eu-nome').textContent = h.nome; $('#eu-ret b').textContent = h.nivel; barra($('#b-vida'), j.vida / a.vida, `${Math.max(0, Math.ceil(j.vida))} / ${a.vida}`); barra($('#b-xp'), h.xp / xpPara(h.nivel), `${Math.floor(h.xp / xpPara(h.nivel) * 100)}%`); $('#ouro').textContent = h.ouro.toLocaleString('pt-BR'); $('#a-pocao b').textContent = h.pocoes
  const ka = classeAtiva(h); if (hud.ka !== ka) { hud.ka = ka; $('#a-atq span').innerHTML = spr('botoes', ka) }
  const ch = h.classe + ':' + h.atalhos; if (hud.k !== ch) { hud.k = ch; h.atalhos.forEach((i, k) => { const b = $('#a-h' + k); b.classList.toggle('vazio', i == null); b.firstChild.innerHTML = i == null ? '' : spr('hab' + Math.floor(i / 27), i % 27) }) } const pt = $('#b-hab b'), np = pontos(h); pt.hidden = np < 1; pt.textContent = np
  const s = $('#b-sala'); s.textContent = j.codigo ? (j.convidado ? 'Partida ' : 'Código ') + j.codigo : j.semRede ? 'Sem conexão' : 'Criando código...'; $('#local').textContent = j.zona ? `${temaDe(j.zona).nome} · ${j.zona}` : REGIOES[j.reg || 'vila'].nome; hudMis()
}
function hudMis() { const h = J?.h; if (!h) return; const s = historiaDe(h), l = []; if (s) l.push([s.nome, h.histP || 0, s.n]); if (h.prova) for (const o of h.prova.o) if (o.p < o.n) { l.push([o.d.replace(/ \(.*/, ''), o.p, o.n]); break } for (const m of h.mis) l.push([m.t === 'mata' ? MONSTROS[m.a].nome : m.t === 'junta' ? MATERIAIS[m.a].nome : m.nome, m.p, m.n]); $('#mis').innerHTML = l.map(([n, p, t]) => `<p class="${p >= t ? 'ok' : ''}">${esc(n)}<b>${Math.min(p, t)}/${t}</b></p>`).join(''); const pr = (s && (h.histP || 0) >= s.n) || h.mis.some(m => m.p >= m.n), b = $('#b-mis b'); b.hidden = !pr }
function hudGrupo() {
  const g = $('#grupo'), j = J; for (const p of j.jog.values()) { if (!p.rot) { p.rot = el(`<div><img class="rosto" alt=""><div><span></span><div class="barra vida"><i></i><em></em></div></div></div>`); p.rot.onclick = () => pedirTroca(p.id, p.h.nome); p.rot.title = 'Pedir troca'; g.append(p.rot) } const r = p.rot, u = rosto(p.h.genero); if (!r.querySelector('.rosto').src.endsWith(u)) r.querySelector('.rosto').src = u; r.querySelector('span').textContent = `${p.h.nome} ${p.h.nivel}` + (p.zona !== j.zona ? (p.zona ? ` · andar ${p.zona}` : ' · vila') : ''); barra(r.querySelector('.barra'), p.vida / p.max, '') }
  let ch = chefeVivo(); if (ch && Math.hypot(ch.x - j.x, ch.z - j.z) > 17 && ch.pct >= 1) ch = null; if (ch && !j.vistoChefe) { j.vistoChefe = 1; aviso(MONSTROS[ch.tipo].nome, 1); fx.treme = .8 } $('#chefe').hidden = !ch; j.luta = !!ch; if (ch) { $('#chefe span').textContent = MONSTROS[ch.tipo].nome; $('#chefe i').style.width = ch.pct * 100 + '%'; $('#chefe').className = ch.st & 16 ? 'exp' : ch.st & 8 ? 'esc' : '' }
}
const v3 = new T.Vector3(), tela2 = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] }
const nomes = new Map()
function rotulos(dt) {
  for (let i = NUM.length; i--;) { const n = NUM[i]; n.t += dt; if (n.t > .85) { n.s.remove(); NUM.splice(i, 1); continue } const [x, y] = tela2(n.x, n.y + n.t * 1.3, n.z); n.s.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${n.t < .1 ? .6 + n.t * 6 : 1})`; n.s.style.opacity = n.t > .55 ? 1 - (n.t - .55) / .3 : 1 }
  const vis = new Set(), poe = (id, t, x, h, z, k) => { vis.add(id); let s = nomes.get(id); if (!s) { s = document.createElement('span'); $('#rotulos').append(s); nomes.set(id, s) } if (!s.isConnected) $('#rotulos').append(s); if (s.textContent !== t) s.textContent = t; if (s.className !== k) s.className = k; const [a, b] = tela2(x, h, z); s.style.transform = `translate(${a}px,${b}px) translate(-50%,-100%)` }
  if (J) { for (const p of J.jog.values()) if (p.hv) poe(p.id, p.h.nome, p.hv.x, 2.75, p.hv.z, 'n'); const s = historiaDe(J.h), pronto = (s && (J.h.histP || 0) >= s.n) || J.h.mis.some(m => m.p >= m.n); for (const q of gente) if (Math.hypot(q.x - J.x, q.z - J.z) < 13) poe('npc' + q.n.id, q.preso ? 'Socorro!' : q.n.id === 'capita' && (pronto || J.h.mis.length < 1) ? (pronto ? '?' : '!') : q.sec ? q.nome.split(',')[0] : q.n.texto, q.x, q.sec || q.preso ? 2.9 : 3.25, q.z, q.preso || (q.n.id === 'capita' && (pronto || J.h.mis.length < 1)) ? 'n ex' : 'n np') }
  for (const [k, s] of nomes) if (!vis.has(k)) { s.remove(); nomes.delete(k) }
}

// ------------------------------------------------ laco principal
let ultPos = 0, ultVis = 0
const bits = () => (J.rol && !J.rol.liso ? 1 : 0) | (J.bar ? 2 : 0) | (J.b.furia?.ate > J.t || J.b.avatar?.ate > J.t ? 4 : 0) | (J.corre ? 8 : 0) | (J.oculto > J.t ? 16 : 0) | (J.pulo && J.pulo.t < .3 ? 32 : 0)
function pos(ja) { const j = J, a = performance.now(); if (!ja && a - ultPos < 70) return; ultPos = a; const m = { t: 'p', x: +j.x.toFixed(2), z: +j.z.toFixed(2), r: +j.r.toFixed(2), v: +j.v.toFixed(1), vida: Math.ceil(j.vida), max: j.at.vida, zona: j.zona, morto: j.morto ? 1 : 0, nivel: j.h.nivel, fl: bits() }; if (j.visN || a - ultVis > 3000) { m.vis = visual(j.h); ultVis = a; j.visN = 0 } j.enviar(m) }
function jogo(dt) {
  const j = J; j.t += dt; j.esp -= dt; if (j.convidado && (j.calado = (j.calado || 0) + dt) > 15) return sair('A conexão com a partida caiu.'); if (j.bar && j.bar.ate < j.t) j.bar = null; j.at = atributos(j.h); j.trava = (j.trava || 0) - dt; if (!j.hv) return
  const livre = $('#janela').hidden && !j.morto; let ix = 0, iy = 0, quer = false
  if (livre) { if (T0.has('KeyA') || T0.has('ArrowLeft')) ix--; if (T0.has('KeyD') || T0.has('ArrowRight')) ix++; if (T0.has('KeyW') || T0.has('ArrowUp')) iy--; if (T0.has('KeyS') || T0.has('ArrowDown')) iy++; const d = Math.hypot(ix, iy); if (d > 1) { ix /= d; iy /= d } quer = (T0.has('ShiftLeft') || T0.has('ShiftRight')) && performance.now() - shift0 > 170; if (joy) { ix = joy.dx; iy = joy.dy; quer = joy.f > 1.35 } if (mouse.b || atqBt) atacar() }
  const f = Math.hypot(ix, iy); if (j.semFol && j.fol > 28) j.semFol = 0; j.corre = quer && f > .5 && !j.semFol && j.trava <= 0; if (j.corre) { j.fol -= dt * 17 / (1 + j.at.folego / 100); if (j.fol <= 0) { j.fol = 0; j.semFol = 1 } } else j.fol = Math.min(100, j.fol + dt * 24)
  const vel = (j.trava > 0 ? 2.8 : j.corre ? 8.4 : 5.4) * (1 + j.at.vel / 100) * (j.pulo ? 1.12 : 1), px = j.x, pz = j.z; dirX = dirZ = 0; if (f > .12) { dirX = (ix + iy) * Math.SQRT1_2; dirZ = (iy - ix) * Math.SQRT1_2 }
  const anda = (dx, dz, ar) => { const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .3)); for (let i = 0; i < n; i++) [j.x, j.z] = mover(mapaAtual, j.x, j.z, dx / n, dz / n, .45, ar) }
  if (j.pulo) { j.pulo.t += dt; if (j.pulo.t >= DP) { j.pulo = null; if (!mapaAtual.dentro(j.x, j.z)) { P.jorro(j.x, .1, j.z, 30, 4, { cor: ['#d6f0ff', '#5fb4ff'], t: .7, s0: .45, vy: 4, g: 9 }); fx.onda(j.x, j.z, 2.4, '#bfe9ff', .6); [j.x, j.z] = j.chao; aviso('Tchibum!'); j.vida = Math.max(1, j.vida - j.at.vida * .05); hud() } else P.jorro(j.x, .1, j.z, 6, 2, { cor: '#e6dcc0', tp: 2, t: .4, s0: .3, s1: .6, a: .35, fr: 3, el: .1 }) } }
  if (j.rol) { const q = j.rol, k = (q.t = (q.t || 0)) / q.d; q.t += dt; anda(q.x * q.v * (1.25 - k * .7) * dt, q.z * q.v * (1.25 - k * .7) * dt, q.ar); if (q.t >= q.d) { j.rol = null; if (!mapaAtual.dentro(j.x, j.z)) [j.x, j.z] = j.chao } } else if (f > .12) { if (j.trava <= 0) j.r = Math.atan2(dirX, dirZ); anda(dirX * vel * dt, dirZ * vel * dt, !!j.pulo) }
  if (!j.pulo && !j.rol?.ar && mapaAtual.dentro(j.x, j.z)) j.chao = [j.x, j.z]
  j.v = Math.hypot(j.x - px, j.z - pz) / Math.max(dt, .001); if (j.v > 1.5 && j.v < 20 && !j.pulo && !j.rol && !j.morto && (j.passoT = (j.passoT ?? 1) - dt * j.v) < 0) { j.passoT = 2.2; tocar('passo', 0) } const h = j.hv; h.x = j.x; h.z = j.z; h.vel += (Math.min(12, j.v) - h.vel) * .4; let dr = (j.r - h.r) % 6.2832; if (dr > Math.PI) dr -= 6.2832; if (dr < -Math.PI) dr += 6.2832; h.r += dr * (1 - Math.exp(-18 * dt)); h.raiz.visible = !j.morto; h.estado(bits()); h.passo(dt); golpes(); if (J !== j) return; armadilhas(dt)
  const mx = j.at.vida; if (!j.morto && j.vida < mx) { const ant = Math.ceil(j.vida); j.vida = Math.min(mx, j.vida + dt * mx * ((j.zona ? (j.t - j.ultimoDano > 9 ? .009 : 0) : j.t - j.ultimoDano > 4 ? .08 : .01) + j.at.regen / 100)); if (Math.ceil(j.vida) !== ant) hud() }
  for (const p of j.jog.values()) if (p.hv) { const k = 1 - Math.exp(-11 * dt), q = p.hv; q.x += (p.ax - q.x) * k; q.z += (p.az - q.z) * k; q.vel = p.v; let d = (p.ar - q.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; q.r += d * k; q.raiz.visible = !p.morto; q.passo(dt) }
  for (const o of j.mon.values()) o.passo(dt); for (const q of gente) { if (Math.hypot(q.x - j.x, q.z - j.z) < 22) { if (!q.preso) { let a = Math.hypot(q.x - j.x, q.z - j.z) < 5 ? Math.atan2(j.x - q.x, j.z - q.z) : q.n.rot; let d = (a - q.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; q.r += d * Math.min(1, dt * 5) } q.passo(dt) } }
  for (const c of colh) if (!c.m.visible && j.colh[c.k] < j.t) c.m.visible = true; if (extras.gal) galinha(dt); if (extras.ent) for (const z in extras.ent) if (Math.random() < dt * 7) { const e = extras.ent[z]; P.solta(e.x + Math.random() * 1.6 - .8, .2, e.z + Math.random() * 1.6 - .8, { vy: 1.6, cor: '#b06bff', t: 1, s0: .32, s1: 0 }) }
  if (j.corr && j.corr < j.t) { j.corr = 0; aviso('O tempo acabou. Volte ao marco dos Picos para tentar de novo.'); tocar('erro') }
  for (const l of j.loot.values()) { l.t += dt; const o = l.m.userData.o; o.rotation.y += dt * 1.8; o.position.y = l.ouro ? .02 : .1 + Math.sin(l.t * 3) * .08; const d = Math.hypot(l.x - j.x, l.z - j.z); if (!j.morto && l.t > .45 && d < (l.item ? 1.4 : 2.3) && !(l.ped > j.t)) { if (l.item && j.h.itens.length >= LIMITE) { l.ped = j.t + 4; aviso('Mochila cheia! Desmonte ou venda algum item.') } else { l.ped = j.t + 1; j.enviar({ t: 'pegar', id: l.id }) } } }
  for (let k = 0; k < ATALHOS; k++) { const i = j.h.atalhos[k], b = $('#a-h' + k), v = i == null ? 0 : Math.max(0, (j.rec[i] || 0) - j.t); b.style.setProperty('--e', (v ? v / (j.recT?.[i] || 1) * 100 : 0) + '%'); const tx = v > .1 ? Math.ceil(v) + '' : ''; if (b.children[2].textContent !== tx) b.children[2].textContent = tx } $('#a-esq').style.setProperty('--e', Math.max(0, j.espE - j.t) / (j.dE || 1) * 100 + '%'); const fo = $('#folego'); fo.style.setProperty('--p', j.fol + '%'); fo.classList.toggle('cheio', j.fol > 99.5); fo.classList.toggle('sem', !!j.semFol)
  if (!editando()) { verAcao(); hudGrupo() } pos(); if (!j.zona) { const g = mapaAtual.regiao(j.x, j.z); if (g !== j.reg) { const novo = g !== 'vila' && !j.h.reg[g]; j.reg = g; if (novo) { j.h.reg[g] = 1; aviso(REGIOES[g].nome, 1); aviso('Região descoberta!'); ganharXp(80 * REGIOES[g].nivel) } else if (j.t > 3) aviso(REGIOES[g].nome); hud() } }
  if (j.zona && mapaAtual.grade) { const m = mapaAtual, N = m.N, ci = Math.floor(j.x / m.C + N / 2), cj = Math.floor(j.z / m.C + N / 2), k = ci + cj * N; if (k !== j.celVista) { j.celVista = k; const v = (j.visto ||= {})[j.zona] ||= new Uint8Array(N * N); for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = ci + a, q = cj + b; if (i >= 0 && q >= 0 && i < N && q < N && Math.abs(a) + Math.abs(b) < 4 && m.grade[q * N + i]) v[q * N + i] = 1 } } }
  if (j.t - (j.autoT || 0) > 20) { j.autoT = j.t; gravarEm ||= 1 }
  if (gravarEm && performance.now() > gravarEm) { gravarEm = 0; gravar() }
}
function galinha(dt) { const g = extras.gal, j = J, u = g.userData, dx = g.position.x - j.x, dz = g.position.z - j.z, L = Math.hypot(dx, dz); let vx = 0, vz = 0; if (L < 5) { u.a = Math.atan2(dx, dz) + Math.sin(j.t * 1.7) * .9; vx = Math.sin(u.a) * 7.3; vz = Math.cos(u.a) * 7.3 } else if (Math.random() < dt) u.p = Math.random() * 6; else if (u.p && Math.sin(j.t) > .4) { u.a = u.p; vx = Math.sin(u.a) * 1.2; vz = Math.cos(u.a) * 1.2 } if (Math.hypot(g.position.x - 8, g.position.z - 9) > 15) { u.a = Math.atan2(8 - g.position.x, 9 - g.position.z); vx = Math.sin(u.a) * 6; vz = Math.cos(u.a) * 6 } const [a, b] = mover(mapaAtual, g.position.x, g.position.z, vx * dt, vz * dt, .3); g.position.set(a, vx ? Math.abs(Math.sin(j.t * 16)) * .14 : 0, b); if (vx) g.rotation.y = u.a; if (Math.random() < dt * 5) P.solta(a, .6, b, { vy: .6, cor: '#ffe27a', t: .8, s0: .3, tp: 1 }) }
// A luz muda aos poucos conforme a regiao
const CLIMA = { vila: ['#fff8e6', '#7fae6a', 1.55, '#fff0cf', 2.3], bosque: ['#eaffd8', '#4f8a5a', 1.4, '#f4ffcf', 2], praia: ['#fff6dc', '#c9a86a', 1.35, '#ffe9b8', 2.1], picos: ['#d4e6ff', '#8fb0dc', 1.25, '#dfeaff', 1.75], queimada: ['#ffd9c0', '#6a4038', 1.5, '#ffc79a', 2.1] }, cT = new T.Color()
function clima(dt) { if (!J || J.zona) return; const c = CLIMA[J.reg] || CLIMA.vila, k = 1 - Math.exp(-1.6 * dt); hemi.color.lerp(cT.set(c[0]), k); hemi.groundColor.lerp(cT.set(c[1]), k); hemi.intensity += (c[2] - hemi.intensity) * k; sol.color.lerp(cT.set(c[3]), k); sol.intensity += (c[4] - sol.intensity) * k }
// Poeira, brasas, neve e vaga-lumes, conforme o lugar
function ambiente(dt) {
  if (!J || Math.random() > dt * 22) return; const a = Math.random() * 24 - 12, b = Math.random() * 24 - 12, x = foco.x + a, z = foco.z + b, id = J.zona ? mapaAtual.tema.id : J.reg
  if (id === 'gelo' || id === 'picos') for (let i = 0; i < 2; i++) P.solta(x + i * 3, 7, z, { vy: -1.6, vx: .7, cor: '#ffffff', t: 4, s0: .15, s1: .13, a: .9 }); else if (id === 'vulcao' || id === 'queimada') P.solta(x, .1, z, { vy: 1.1, vx: .4, cor: Math.random() < .5 ? '#ff8a2a' : '#ffc23a', t: 3, s0: .16, s1: .04 }); else if (id === 'bosque') P.solta(x, .4 + Math.random() * 2, z, { vx: Math.sin(a) * .4, vy: .15, cor: Math.random() < .6 ? '#d8ff7a' : '#8fe0ff', t: 3.4, s0: .2, s1: .1, tp: 1 }); else if (id === 'templo' || id === 'praia') P.solta(x, .3 + Math.random() * 2, z, { vx: 1, cor: '#fff0c0', t: 3, s0: .13, s1: .1, a: .6 }); else if (J.zona) P.solta(x, .3 + Math.random() * 2, z, { vy: .18, vx: .1, cor: '#b7a4ff', t: 3, s0: .13, s1: .1, a: .45 }); else P.solta(x, .4 + Math.random() * 2.5, z, { vx: .35, vy: .1, cor: '#fff6c0', t: 3.5, s0: .15, s1: .12, a: .7 })
  if (J.zona && !mapaAtual.tema.id.match(/gelo|bosque|templo/)) for (const l of mapaAtual.luzes) if (Math.hypot(l[0] - foco.x, l[2] - foco.z) < 13 && Math.random() < .4) P.solta(l[0], l[1], l[2], { vy: 1.4, vx: Math.random() - .5, cor: '#ffa63a', t: .9, s0: .2, s1: 0 })
}
let ant = performance.now(), media = 16, tq = 0
function laco(a) {
  requestAnimationFrame(laco); const bruto = Math.max(0, a - ant), dt = Math.min(.05, bruto / 1000); ant = a; const t = a / 1000
  if (J) jogo(dt); else if (previa) previa.passo(dt)
  musica(!J ? 'menu' : J.zona ? (J.luta && chefeVivo() ? 'chefe' : 'dungeon') : J.reg && J.reg !== 'vila' ? 'mundo' : 'vila')
  zona3d?.vivos.forEach(f => f(t, dt)); fx.passo(dt); ambiente(dt); clima(dt); P.passo(dt, innerHeight * pr / (2 * alt)); Luz.passo(dt, t, J?.zona ? mapaAtual.luzes : null, foco.x, foco.z)
  const as = innerWidth / innerHeight, alvo = J ? Math.max(7.2, 6.4 / as) * (J.luta ? 1.28 : 1) * cfg.zoom / 100 : as < 1 ? 3.6 : 2.7, k = 1 - Math.exp(-7 * dt); alt += (alvo - alt) * k
  if (J?.hv) { foco.x += (J.x - foco.x) * k; foco.z += (J.z - foco.z) * k; foco.y = .8 } else if (as >= 1) { const d = -alt * as * .36; foco.set(-10 + d * Math.SQRT1_2, 1.55, 5.6 - d * Math.SQRT1_2) } else foco.set(-10, -.7, 5.6)
  cam.left = -alt * as; cam.right = alt * as; cam.top = alt; cam.bottom = -alt; cam.position.copy(foco).addScaledVector(J ? DIR : DIRM, J ? 90 : 13); cam.lookAt(foco); const tr = Math.min(1.2, fx.treme) * cfg.tremor / 100; if (tr > 0) { const q = tr * tr * .3; cam.position.x += (Math.random() - .5) * q; cam.position.y += (Math.random() - .5) * q; cam.position.z -= (Math.random() - .5) * q } cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  sol.target.position.set(Math.round(foco.x), 0, Math.round(foco.z)); sol.position.copy(sol.target.position).add(v3.set(20, 38, -6)); if (J) lamp.position.set(J.x + 1, 4, J.z + 1)
  // ajusta a qualidade antes de desenhar: mudar o tamanho apaga a tela
  if (bruto < 200) { media += (bruto - media) * .03; if ((tq += bruto) > 4000) { tq = 0; if (media > 26 && pr > .8) { pr = Math.max(.8, pr * .82); tam() } else if (media > 30 && sol.castShadow) sol.castShadow = false } }
  rotulos(dt); estilo.render(cena, cam)
}
addEventListener('pagehide', () => { gravar(J, 1); if (J?.convidado) J.enviar({ t: 'tchau' }) }); addEventListener('pageshow', e => { if (e.persisted && J?.convidado) sair('Você saiu da partida.') }); document.addEventListener('visibilitychange', () => { if (document.hidden) gravar(J, 1) })
window.__jogo = { get J() { return J }, sair: () => { sair(); abrirMenu() }, save, gravar, som: __som, tocar, mudarZona, atacar, usar, esquivar, pular, fx, P, R, cam, cfg, vestir, agir, abrirArvore, abrirMochila, abrirMapa, conversar: id => conversar(id, J.h, cbNpc()), premiar, darReceita, get gente() { return gente }, mapa: () => mapaAtual }
save.ler(); aplicar(); iniciarSom(); conta.ligar({ save, atualizar, emJogo: () => J?.h?.id, mudou: () => { if (!J) mostrarPrevia() } }); conta.iniciar()
// ?demo=dragao&g=1&c=2 (g: 0 homem, 1 mulher; c: 0 guerreiro, 1 arqueiro, 2 mago): heroi de demonstracao com o conjunto completo. Nada e gravado neste aparelho.
const qs = new URLSearchParams(location.search), demo = qs.get('demo'); if (SETS[demo]) { const dg = +qs.get('g') ? 1 : 0, dc = Math.min(2, +qs.get('c') || 0), h = novoHeroi('Demo', dg, dc); Object.assign(h, { nivel: 30, andar: 13, ouro: 5000, pocoes: 9 }); for (const p of PECAS_SET) h.equip[p] = SETS[demo].receita ? fabricar(h, receitasDe(dc).find(r => r.tipo === p && r.est === demo)) : { ...fazerItem(p, dc, 4, 25, { est: demo }), set: demo }; h.equip.arma = SETS[demo].receita ? fabricar(h, receitasDe(dc).find(r => r.tipo === 'arma')) : fazerItem('arma', dc, 4, 25, { est: demo }); save.herois = [h]; save.atual = 0; save.gravar = () => {} }
 await carregar(p => $('#carga i').style.width = p * 100 + '%'); abrirMenu(); requestAnimationFrame(laco); $('#menu').style.visibility = 'hidden'; const fimIntro = abertura('', conta.escolheu ? null : (c, fim) => conta.painel(c, { primeiro: 1, fim })); $('#carga').style.opacity = 0; setTimeout(() => $('#carga').remove(), 600); fimIntro.then(() => { if (notaNova(save.herois.length > 0) && !qs.has('peer')) novidades(); $('#menu').style.visibility = '' })
