import * as T from 'three'
import { CLASSES, MONSTROS, atributos, danoRecebido, xpPara, RARIDADES } from './dados.js'
import { cacheMapas, mover } from './mapa.js'
import { Sala } from './sala.js'
import { abrirSala, entrarSala } from './rede.js'
import { carregar, montarZona, Heroi, Monstro, lootMesh, Efeitos } from './mundo3d.js'
import { $, el, aviso, save, guardar, menu, mochila, loja, janela, fecharJanela, rosto, esc } from './ui.js'

const toque = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque'); document.body.classList.toggle('teclado', !toque)
const R = new T.WebGLRenderer({ canvas: $('#tela'), antialias: true, powerPreference: 'high-performance' }); let pr = Math.min(devicePixelRatio, toque ? 1.6 : 2)
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.NoToneMapping
const cena = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, .1, 220), DIR = new T.Vector3(1, .99, 1).normalize(), foco = new T.Vector3(), DIRM = new T.Vector3(1, .42, 1).normalize(); let alt = 3
const hemi = new T.HemisphereLight('#fff8e6', '#7fae6a', 2), sol = new T.DirectionalLight('#fff0cf', 2.4), lamp = new T.PointLight('#ffb35c', 0, 17, 1.1)
sol.castShadow = true; sol.shadow.mapSize.set(toque ? 1024 : 2048, toque ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); sol.shadow.bias = -.0012; sol.shadow.normalBias = .04; cena.add(hemi, sol, sol.target, lamp)
const fx = new Efeitos(cena), tam = () => { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false) }; addEventListener('resize', tam); tam()

let J = null // partida em andamento
let zona3d, mapaAtual, previa, mapaDe = cacheMapas()
function irZona(z, sem) {
  if (zona3d) { cena.remove(zona3d.raiz); zona3d.limpar() } mapaAtual = mapaDe(sem, z); zona3d = montarZona(mapaAtual); cena.add(zona3d.raiz)
  const v = !z; cena.background = new T.Color(v ? '#a9dcc0' : '#17131f'); cena.fog = null
  hemi.color.set(v ? '#fff8e6' : '#c9b6ff'); hemi.groundColor.set(v ? '#7fae6a' : '#5a4050'); hemi.intensity = v ? 1.55 : 1.15; sol.intensity = v ? 2.3 : 1.05; sol.color.set(v ? '#fff0cf' : '#ffd9b0'); lamp.intensity = v ? 0 : 26
}

// ------------------------------------------------ menu
function mostrarPrevia(h = save.h) { if (previa) cena.remove(previa.raiz); previa = null; if (!h) return; previa = new Heroi(h.genero, h.classe); previa.r = .62; previa.x = -10; previa.z = 5.6; cena.add(previa.raiz) }
function abrirMenu(erro) { $('#hud').hidden = true; fecharJanela(); irZona(0, 1); mostrarPrevia(); foco.set(0, 1, 0); alt = 3; menu({ jogar: criarPartida, entrar: entrarPartida, mudou: mostrarPrevia, erro, sala: abrirMenu.usou ? null : new URLSearchParams(location.search).get('sala') }); abrirMenu.usou = true }

// ------------------------------------------------ partida
let relogio
function base() { const h = save.h, at = atributos(h); return { h, vida: at.vida, zona: 0, x: 0, z: 0, r: .7, v: 0, esp: 0, espH: 0, jog: new Map(), mon: new Map(), loot: new Map(), baus: [], t: 0, regen: 0, ultimoDano: -9, id: 'eu' } }
function comecar(j) { J = j; if (previa) cena.remove(previa.raiz); previa = null; $('#menu').hidden = true; $('#hud').hidden = false; $('#a-hab img').src = `ui/${CLASSES[j.h.classe].icone}.webp`; $('#eu-ret .rosto').src = rosto(j.h.genero); try { navigator.wakeLock?.request('screen').catch(() => {}) } catch {} hud() }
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
  if (m.t === 'versao') { const d = janela(`<h2>Seu herói evoluiu!</h2><p>${esc(m.h.nome)} jogou no outro aparelho e chegou ao nível ${m.h.nivel | 0}. Aqui está no nível ${j.h.nivel}.</p><div class="pilha"><button class="bt s">Usar a versão nível ${m.h.nivel | 0}</button><button class="bt amarelo n">Continuar com a minha</button></div>`); d.querySelector('.n').onclick = fecharJanela; d.querySelector('.s').onclick = () => { const v = j.h.visita; Object.assign(j.h, m.h); if (!v) delete j.h.visita; j.vida = atributos(j.h).vida; fecharJanela(); gravar(); hud(); aviso('Herói atualizado!') }; return }
  if (m.t !== 's' || !j.sem) return
  const vj = new Set()
  for (const [id, h, x, z, r, v, vida, max, zn, morto] of m.j) {
    if (id === j.id) continue; vj.add(id); let p = j.jog.get(id); if (!p) j.jog.set(id, p = { id }); const novo = p.zona !== zn; Object.assign(p, { h, ax: x, az: z, ar: r, v, vida, max, zona: zn, morto })
    if (zn !== j.zona) { if (p.hv) { cena.remove(p.hv.raiz); p.hv = null } } else if (!p.hv || p.g !== h.genero + '' + h.classe) { if (p.hv) cena.remove(p.hv.raiz); p.hv = new Heroi(h.genero, h.classe); p.g = h.genero + '' + h.classe; p.hv.x = x; p.hv.z = z; cena.add(p.hv.raiz) } else if (novo) { p.hv.x = x; p.hv.z = z }
  }
  for (const [id, p] of j.jog) if (!vj.has(id)) { if (p.hv) cena.remove(p.hv.raiz); p.rot?.remove(); j.jog.delete(id) }
  if (m.zona !== j.zona) return
  for (const e of m.e) evento(e)
  const vm = new Set(); for (const [id, tp, x, z, r, v, mx, an, nv, el] of m.m) { vm.add(id); let o = j.mon.get(id); if (!o) { o = new Monstro(id, tp, nv, el); j.mon.set(id, o); cena.add(o.raiz) } o.estado(x, z, r, v, mx, an) }
  for (const [id, o] of j.mon) if (!vm.has(id)) { cena.remove(o.raiz); j.mon.delete(id) }
  const vl = new Set(); for (const l of m.l) { vl.add(l.id); if (!j.loot.has(l.id)) { const g = lootMesh(l); cena.add(g); j.loot.set(l.id, { ...l, m: g, t: 0 }) } } for (const [id, l] of j.loot) if (!vl.has(id)) { cena.remove(l.m); j.loot.delete(id) }
  m.b.forEach((a, i) => { if (a && !j.baus[i]) { j.baus[i] = 1; const b = zona3d.baus[i]; if (b) zona3d.vivos.push((t, dt) => { const r = b.userData.tampa.rotation; r.x += (-1.9 - r.x) * Math.min(1, dt * 9) }) } })
}
const NUM = []
function numero(x, y, z, t, c) { const s = document.createElement('span'); s.className = c; s.textContent = t; $('#rotulos').append(s); NUM.push({ s, x: x + Math.random() * .5 - .25, y, z, t: 0 }); if (NUM.length > 40) NUM.shift().s.remove() }
function evento([t, a, b, c, d]) {
  const j = J, o = j.mon.get(a)
  if (t === 'dano' && o) { o.ferir(); numero(o.x, o.alt + .2, o.z, b, c ? 'c' : 'd') }
  else if (t === 'morreu') { if (o) fx.estilhaco(o.x, .7, o.z, { gosma: '#45b4ea', rei: '#a06be0', cogumelo: '#e2574a', fantasma: '#b9e6f5', golem: '#8d93a3' }[c], c === 'rei' ? 26 : 9, c === 'rei' ? 6 : 3); if (!j.morto) ganharXp(b); if (c === 'rei') aviso('O Rei Gosma caiu!', 1) }
  else if (t === 'atq') { const eu = a === j.id, p = eu ? j : j.jog.get(a); if (!p) return; const cl = CLASSES[p.h.classe], x = eu ? j.x : p.hv?.x ?? 0, z = eu ? j.z : p.hv?.z ?? 0; if (!eu) p.hv?.atacar(b); if (p.h.classe === 0) { if (!eu) corteFx(x, z, c, b) } else if (p.h.classe === 1) d.forEach(q => fx.flecha([x, z], q)); else fx.magia([x, z], d[0], (b ? cl.hab : cl).raio) }
  else if (t === 'bate') o?.bater()
  else if (t === 'fere') { if (a === j.id) levarDano(b); else j.jog.get(a)?.hv?.flash() }
  else if (t === 'pego') { if (a === j.id) recebi(b) }
  else if (t === 'bau') { const q = mapaAtual.baus[a]; if (q) fx.estilhaco(q.x, 1, q.z, '#ffd24a', 12, 3) }
}
const corteFx = (x, z, r, hab) => fx.corte(x, z, r, hab ? 3.8 : 2.9, hab)
function ganharXp(v) { const h = J.h; h.xp += v; h.total = (h.total || 0) + v; let up = 0; while (h.nivel < 60 && h.xp >= xpPara(h.nivel)) { h.xp -= xpPara(h.nivel); h.nivel++; up = 1 } if (up) { J.vida = atributos(h).vida; aviso(`Nível ${h.nivel}!`, 1); fx.subir(J.x, J.z, '#ffe07a') } sujou() }
function levarDano(d) { const j = J; if (j.morto || j.protegido > j.t) return; d = danoRecebido(d, atributos(j.h).defesa); j.vida -= d; j.ultimoDano = j.t; j.hv.flash(); numero(j.x, 2.4, j.z, '-' + d, 'h'); $('#dor').style.opacity = .55; setTimeout(() => $('#dor').style.opacity = 0, 120); if (j.vida <= 0) morrer(); hud() }
function morrer() { const j = J, p = Math.round(j.h.ouro * .1); j.vida = 0; j.morto = true; j.h.ouro -= p; aviso('Você caiu!', 1); if (p) aviso(`Perdeu ${p} de ouro e acordou na vila.`); fx.estilhaco(j.x, 1, j.z, '#ffffff', 12); setTimeout(() => { if (J !== j) return; j.morto = false; j.vida = atributos(j.h).vida; j.protegido = j.t + 3; mudarZona(0); sujou() }, 2200); sujou() }
function recebi(l) { const h = J.h; if (l.ouro) { h.ouro += l.ouro; numero(J.x, 2.3, J.z, '+' + l.ouro, 'g') } else if (l.pocao) { h.pocoes++; aviso('+1 poção') } else if (l.item) { h.itens.push(l.item); aviso(`${l.item.nome} (${RARIDADES[l.item.q].nome.toLowerCase()})`) } sujou() }
function mudarZona(z) {
  const j = J, volta = j.zona && !z; for (const c of [j.mon, j.loot]) { for (const o of c.values()) cena.remove(o.raiz || o.m); c.clear() } for (const p of j.jog.values()) if (p.hv) { cena.remove(p.hv.raiz); p.hv = null }
  irZona(z, j.sem); j.zona = z; j.baus = []; const i = mapaAtual.inicio; j.x = volta && !j.voltou ? -20 : i[0]; j.z = volta ? -21 : i[1]; if (volta && j.morto === false && j.protegido > j.t) { j.x = i[0]; j.z = i[1] } j.alvo = null
  if (!j.hv) { j.hv = new Heroi(j.h.genero, j.h.classe); cena.add(j.hv.raiz) } foco.set(j.x, .8, j.z); if (z > (j.h.andar || 1)) { j.h.andar = z; sujou() } if (z) aviso('Andar ' + z, 1); pos(true); hud()
}

// ------------------------------------------------ comandos
const T0 = new Set(), mouse = { x: 0, y: 0, b: false }; let joy = null, atqBt = false
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(e.target.tagName) || !J) return; if (e.repeat) return T0.has(e.code) && e.preventDefault(); T0.add(e.code); if (e.code === 'Escape') { $('#janela').hidden ? menuJogo() : fecharJanela() } if (!$('#janela').hidden && e.code !== 'KeyI') return; if (e.code === 'KeyE') atacar(true); if (e.code === 'KeyQ') beber(); if (e.code === 'KeyF') agir(); if (e.code === 'KeyI') $('#janela').hidden ? abrirMochila() : fecharJanela(); if (/Space|Arrow/.test(e.code)) e.preventDefault() })
addEventListener('keyup', e => T0.delete(e.code)); addEventListener('blur', () => { T0.clear(); mouse.b = false; atqBt = false })
const tela = $('#tela')
tela.addEventListener('pointerdown', e => { if (!J) return; if (e.pointerType === 'mouse') { mouse.b = e.button === 0; mouse.x = e.clientX; mouse.y = e.clientY; return } if (e.clientX < innerWidth * .55 && !joy) { joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; const q = $('#joy'), w = q.offsetWidth; q.style.cssText = `left:${e.clientX - w / 2}px;top:${e.clientY - w / 2}px;bottom:auto;opacity:.95` } })
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY } if (joy?.id === e.pointerId) { const r = $('#joy').offsetWidth * .36; let dx = (e.clientX - joy.x) / r, dy = (e.clientY - joy.y) / r; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d } joy.dx = dx; joy.dy = dy; $('#joy-b').style.transform = `translate(${dx * r}px,${dy * r}px)` } })
const solta = e => { mouse.b = false; if (joy?.id === e.pointerId) { joy = null; $('#joy').style.cssText = ''; $('#joy-b').style.transform = '' } }; addEventListener('pointerup', solta); addEventListener('pointercancel', solta)
$('#a-atq').addEventListener('pointerdown', e => { atqBt = true; e.preventDefault() }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $('#a-atq').addEventListener(n, () => atqBt = false)
$('#a-hab').addEventListener('pointerdown', () => atacar(true)); $('#a-pocao').addEventListener('pointerdown', () => beber()); $('#b-acao').onclick = () => agir(); $('#b-mochila').onclick = () => abrirMochila(); $('#b-sair').onclick = () => menuJogo(); document.addEventListener('contextmenu', e => e.preventDefault())
const abrirMochila = () => { if (J) mochila(J.h, { mudou: () => { J.vida = Math.min(J.vida, atributos(J.h).vida); sujou() }, soltar: i => J.enviar({ t: 'soltar', item: i }) }) }
$('#b-sala').onclick = async () => { const j = J; if (!j?.codigo) return; const u = location.origin + location.pathname + '?sala=' + j.codigo; try { if (toque && navigator.share) await navigator.share({ title: 'RPG Coop', text: 'Entra na minha partida! Código ' + j.codigo, url: u }); else { await navigator.clipboard.writeText(u); aviso('Link da partida copiado.') } } catch { aviso('Código da partida: ' + j.codigo) } }
function menuJogo() { const d = janela(`<h2>Pausa</h2><p>${toque ? 'Arraste do lado esquerdo para andar. Segure a espada para atacar.' : 'WASD anda. Clique ou Espaço ataca. E usa a habilidade, Q bebe poção, F interage e I abre a mochila.'}</p><p>Mais fundo na dungeon, monstros mais fortes e itens melhores. A cada 3 andares há um Rei Gosma.</p><div class="pilha"><button class="bt c">Continuar</button><button class="bt vermelho s">${J.convidado ? 'Sair da partida' : 'Encerrar partida'}</button></div>`); d.querySelector('.c').onclick = fecharJanela; d.querySelector('.s').onclick = () => sair() }
function beber() { const j = J; if (!j || j.morto) return; const m = atributos(j.h).vida; if (!j.h.pocoes) return aviso('Sem poções. O mercado da vila vende.'); if (j.vida >= m) return; j.h.pocoes--; const c = Math.round(m * .5); j.vida = Math.min(m, j.vida + c); numero(j.x, 2.4, j.z, '+' + c, 'v'); fx.subir(j.x, j.z, '#8df07a'); sujou() }
const raio = new T.Raycaster(), plano = new T.Plane(new T.Vector3(0, 1, 0), -.6), pt = new T.Vector3()
function mira(alc) { // toque e teclado miram sozinhos no monstro mais perto; mouse mira no cursor
  const j = J; if (mouse.b) { raio.setFromCamera(new T.Vector2(mouse.x / innerWidth * 2 - 1, 1 - mouse.y / innerHeight * 2), cam); if (raio.ray.intersectPlane(plano, pt)) return Math.atan2(pt.x - j.x, pt.z - j.z) }
  let m, md = alc + 1; for (const o of j.mon.values()) { const d = Math.hypot(o.x - j.x, o.z - j.z) - o.tam * .4; if (d < md) { md = d; m = o } } return m ? Math.atan2(m.x - j.x, m.z - j.z) : j.r
}
function atacar(hab) {
  const j = J; if (!j || j.morto || !j.hv) return; const c = CLASSES[j.h.classe]; if (hab ? j.espH > 0 : j.esp > 0) return
  if (hab) j.espH = c.hab.espera; j.esp = c.espera; j.r = mira(j.h.classe ? c.alcance : 3.4); j.trava = c.durAnim * .7; j.hv.r = j.r; j.hv.atacar(hab); if (!j.h.classe) corteFx(j.x, j.z, j.r, hab); pos(true); j.enviar({ t: 'atq', x: j.x, z: j.z, r: j.r, hab: hab ? 1 : 0, dano: atributos(j.h).dano })
}
let acao = null
function verAcao() {
  const j = J; let a = null; if (!j.morto) { mapaAtual.baus.forEach((b, i) => { if (!j.baus[i] && Math.hypot(b.x - j.x, b.z - j.z) < 2.7) a = { t: 'bau', i, texto: 'Abrir baú' } }); if (!a) for (const q of mapaAtual.acoes) if (Math.hypot(q.x - j.x, q.z - j.z) < q.raio) a = q }
  if (a?.texto !== acao?.texto) { const b = $('#b-acao'); b.hidden = !a; if (a) b.textContent = a.texto + (toque ? '' : ' (F)') } acao = a
}
function agir() { const j = J, a = acao; if (!a || j.morto) return; if (a.t === 'bau') j.enviar({ t: 'bau', i: a.i }); else if (a.t === 'loja') loja(j.h, { mudou: sujou }); else if (a.t === 'vila') mudarZona(0); else if (a.t === 'descer') { if (!j.zona && (j.h.andar || 1) > 1) escolherAndar(); else mudarZona(j.zona + 1) } }
function escolherAndar() { const mx = J.h.andar, l = [...new Set([1, ...[...J.jog.values()].map(p => p.zona).filter(Boolean), ...Array.from({ length: 5 }, (_, i) => mx - i).filter(n => n > 1)])].sort((a, b) => a - b), d = janela(`<h2>Para qual andar?</h2><p>Você já chegou até o andar ${mx}.</p><div class="dois">${l.map(n => { const c = [...J.jog.values()].find(p => p.zona === n); return `<button class="bt ${c ? '' : 'amarelo'}" data-n="${n}">Andar ${n}${c ? ' · ' + esc(c.h.nome) : ''}</button>` }).join('')}</div>`); d.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { fecharJanela(); mudarZona(+b.dataset.n) }) }

// ------------------------------------------------ HUD
const barra = (b, p, a, z, t) => { b.style.setProperty('--p', (p >= .999 ? 100 : a + (z - a) * Math.max(0, p)) + '%'); b.querySelector('em').textContent = t }
function hud() {
  const j = J; if (!j) return; const h = j.h, a = atributos(h); $('#eu-nome').textContent = h.nome; $('#eu-ret b').textContent = h.nivel; barra($('#b-vida'), j.vida / a.vida, 26, 96.5, `${Math.max(0, Math.ceil(j.vida))} / ${a.vida}`); barra($('#b-xp'), h.xp / xpPara(h.nivel), 22, 96.5, `XP ${Math.floor(h.xp / xpPara(h.nivel) * 100)}%`); $('#ouro').textContent = h.ouro; $('#a-pocao b').textContent = h.pocoes
  const s = $('#b-sala'); s.textContent = j.codigo ? (j.convidado ? 'Partida ' : 'Código ') + j.codigo : j.semRede ? 'Jogando sem conexão' : 'Criando código...'; $('#local').textContent = j.zona ? 'Dungeon, andar ' + j.zona : 'Vila'
}
function hudGrupo() { const g = $('#grupo'), j = J; for (const p of j.jog.values()) { if (!p.rot) { p.rot = el(`<div><div class="retrato"><img class="rosto" alt=""><b></b></div><div class="barras"><span></span><div class="barra vida"><i></i><em></em></div></div></div>`); g.append(p.rot) } const r = p.rot; r.querySelector('.rosto').src !== new URL(rosto(p.h.genero), location).href && (r.querySelector('.rosto').src = rosto(p.h.genero)); r.querySelector('.retrato b').textContent = p.h.nivel; r.querySelector('span').textContent = p.h.nome + (p.zona !== j.zona ? (p.zona ? ` (andar ${p.zona})` : ' (vila)') : ''); barra(r.querySelector('.barra'), p.vida / p.max, 26, 96.5, '') }
  let ch; for (const o of j.mon.values()) if (MONSTROS[o.tipo].chefe && o.pct < 1) ch = o; $('#chefe').hidden = !ch; if (ch) { $('#chefe span').textContent = MONSTROS[ch.tipo].nome; $('#chefe i').style.width = ch.pct * 100 + '%' } }
const v3 = new T.Vector3(), tela2 = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight] }
const nomes = new Map()
function rotulos(dt) {
  for (let i = NUM.length; i--;) { const n = NUM[i]; n.t += dt; if (n.t > .85) { n.s.remove(); NUM.splice(i, 1); continue } const [x, y] = tela2(n.x, n.y + n.t * 1.3, n.z); n.s.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%) scale(${n.t < .1 ? .6 + n.t * 6 : 1})`; n.s.style.opacity = n.t > .55 ? 1 - (n.t - .55) / .3 : 1 }
  const vis = new Set(); if (J) for (const p of J.jog.values()) if (p.hv) { vis.add(p.id); let s = nomes.get(p.id); if (!s) { s = document.createElement('span'); s.className = 'n'; $('#rotulos').append(s); nomes.set(p.id, s) } if (!s.isConnected) $('#rotulos').append(s); s.textContent = p.h.nome; const [x, y] = tela2(p.hv.x, 2.75, p.hv.z); s.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)` } for (const [k, s] of nomes) if (!vis.has(k)) { s.remove(); nomes.delete(k) }
}

// ------------------------------------------------ laco principal
let ultPos = 0
function pos(ja) { const j = J, a = performance.now(); if (!ja && a - ultPos < 70) return; ultPos = a; j.enviar({ t: 'p', x: +j.x.toFixed(2), z: +j.z.toFixed(2), r: +j.r.toFixed(2), v: +j.v.toFixed(1), vida: Math.ceil(j.vida), max: atributos(j.h).vida, zona: j.zona, morto: j.morto ? 1 : 0, nivel: j.h.nivel }) }
function jogo(dt) {
  const j = J; j.t += dt; j.esp -= dt; j.espH = Math.max(0, j.espH - dt); j.trava = (j.trava || 0) - dt; if (!j.hv) return
  const livre = $('#janela').hidden && !j.morto; let ix = 0, iy = 0
  if (livre) { if (T0.has('KeyA') || T0.has('ArrowLeft')) ix--; if (T0.has('KeyD') || T0.has('ArrowRight')) ix++; if (T0.has('KeyW') || T0.has('ArrowUp')) iy--; if (T0.has('KeyS') || T0.has('ArrowDown')) iy++; const d = Math.hypot(ix, iy); if (d > 1) { ix /= d; iy /= d } if (joy) { ix = joy.dx; iy = joy.dy } if (T0.has('Space') || mouse.b || atqBt) atacar(false) }
  const f = Math.hypot(ix, iy), vel = j.trava > 0 ? 2.6 : 5.6, px = j.x, pz = j.z; if (f > .12) { const wx = (ix + iy) * Math.SQRT1_2, wz = (iy - ix) * Math.SQRT1_2; if (j.trava <= 0) j.r = Math.atan2(wx, wz);[j.x, j.z] = mover(mapaAtual, j.x, j.z, wx * vel * dt, wz * vel * dt) }
  j.v = Math.hypot(j.x - px, j.z - pz) / Math.max(dt, .001); const h = j.hv; h.x = j.x; h.z = j.z; h.vel += (j.v - h.vel) * .4; let dr = (j.r - h.r) % 6.2832; if (dr > Math.PI) dr -= 6.2832; if (dr < -Math.PI) dr += 6.2832; h.r += dr * (1 - Math.exp(-18 * dt)); h.raiz.visible = !j.morto; h.passo(dt)
  const mx = atributos(j.h).vida; if (!j.morto && j.vida < mx) { const ant = Math.ceil(j.vida); j.vida = Math.min(mx, j.vida + dt * mx * (j.zona ? (j.t - j.ultimoDano > 6 ? .025 : .004) : .08)); if (Math.ceil(j.vida) !== ant) hud() }
  for (const p of j.jog.values()) if (p.hv) { const k = 1 - Math.exp(-11 * dt), q = p.hv; q.x += (p.ax - q.x) * k; q.z += (p.az - q.z) * k; q.vel = p.v; let d = (p.ar - q.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; q.r += d * k; q.raiz.visible = !p.morto; q.passo(dt) }
  for (const o of j.mon.values()) o.passo(dt)
  for (const l of j.loot.values()) { l.t += dt; const o = l.m.userData.o; o.rotation.y += dt * 1.8; o.position.y = l.ouro ? .02 : .1 + Math.sin(l.t * 3) * .08; const d = Math.hypot(l.x - j.x, l.z - j.z); if (!j.morto && l.t > .45 && d < (l.item ? 1.3 : 2) && !(l.ped > j.t)) { if (l.item && j.h.itens.length >= 24) { l.ped = j.t + 4; aviso('Mochila cheia! Venda ou largue algum item.') } else { l.ped = j.t + 1; j.enviar({ t: 'pegar', id: l.id }) } } }
  $('#a-hab').style.setProperty('--e', j.espH / CLASSES[j.h.classe].hab.espera * 100 + '%'); verAcao(); hudGrupo(); pos()
  if (gravarEm && performance.now() > gravarEm) { gravarEm = 0; gravar() }
}
let ant = performance.now(), media = 16, tq = 0
function laco(a) {
  requestAnimationFrame(laco); const bruto = a - ant, dt = Math.min(.05, bruto / 1000); ant = a; const t = a / 1000
  if (J) jogo(dt); else if (previa) previa.passo(dt)
  zona3d?.vivos.forEach(f => f(t, dt)); fx.passo(dt)
  const as = innerWidth / innerHeight, alvo = J ? Math.max(7.2, 6.4 / as) : as < 1 ? 3.6 : 2.7, k = 1 - Math.exp(-7 * dt); alt += (alvo - alt) * k
  if (J?.hv) { foco.x += (J.x - foco.x) * k; foco.z += (J.z - foco.z) * k; foco.y = .8 } else if (as >= 1) { const d = -alt * as * .36; foco.set(-10 + d * Math.SQRT1_2, 1.55, 5.6 - d * Math.SQRT1_2) } else foco.set(-10, -.7, 5.6)
  cam.left = -alt * as; cam.right = alt * as; cam.top = alt; cam.bottom = -alt; cam.position.copy(foco).addScaledVector(J ? DIR : DIRM, J ? 90 : 13); cam.lookAt(foco); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  sol.target.position.set(Math.round(foco.x), 0, Math.round(foco.z)); sol.position.copy(sol.target.position).add(v3.set(20, 38, -6)); if (J) lamp.position.set(J.x + .8, 3.2, J.z + .8)
  rotulos(dt); R.render(cena, cam)
  if (bruto < 200) { media += (bruto - media) * .03; if ((tq += bruto) > 4000) { tq = 0; if (media > 26 && pr > .8) { pr = Math.max(.8, pr * .82); tam() } else if (media > 30 && sol.castShadow) { sol.castShadow = false } } }
}
addEventListener('pagehide', () => gravar()); document.addEventListener('visibilitychange', () => { if (document.hidden) gravar() })
const est = window.__jogo = { get J() { return J }, save, mudarZona, atacar, R, cam, mapa: () => mapaAtual }
save.ler(); await carregar(p => $('#carga i').style.width = p * 100 + '%'); abrirMenu(); requestAnimationFrame(laco); $('#carga').style.opacity = 0; setTimeout(() => $('#carga').remove(), 500)
