// O que aparece na tela dos eventos do mundo, dos combos e do desafio da semana
import * as T from 'three'
import { piso, P, Luz, brilho, chao2, chaoBrilho, matBolha } from './mundo3d.js'
import { COMBOS } from './dados.js'
import { EVENTOS } from './acontece.js'
const mt = (c, e) => new T.MeshLambertMaterial({ color: c, flatShading: true, emissive: e || 0 }), lz = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, side: T.DoubleSide, depthWrite: o === 1 })
const me = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = true; return o }, cx = (w, h, d, m, ...p) => me(new T.BoxGeometry(w, h, d), m, ...p), cl = (r, h, m, ...p) => me(new T.CylinderGeometry(r, r, h, 12), m, ...p)
const FAZ = {
  carroca() { // carroca coberta puxada por um burrico
    const g = new T.Group(), a = mt('#9a6236'), b = mt('#6e4022'), l = mt('#fff1cf'), v = mt('#c8402c'), o = mt('#f0b32e'), f = mt('#8d93a3'), rod = []; g.add(cx(1.5, .16, 2.3, a, 0, .72, -.5), cx(.1, .42, 2.3, b, -.72, .98, -.5), cx(.1, .42, 2.3, b, .72, .98, -.5), cx(1.5, .42, .1, b, 0, .98, -1.62))
    const lona = me(new T.CylinderGeometry(.84, .84, 2.1, 14, 1, true, -Math.PI / 2, Math.PI), new T.MeshLambertMaterial({ color: '#fff1cf', side: T.DoubleSide, flatShading: true }), 0, 1.16, -.55, Math.PI / 2, 0, 0); lona.rotation.set(-Math.PI / 2, 0, 0); g.add(lona); for (const z of [-1.6, -.55, .5]) g.add(me(new T.TorusGeometry(.86, .045, 6, 16, Math.PI), v, 0, 1.16, z))
    for (const [x, z] of [[-.86, .25], [.86, .25], [-.86, -1.2], [.86, -1.2]]) { const r = new T.Group(); r.position.set(x, .46, z); r.add(me(new T.TorusGeometry(.4, .07, 6, 16), b, 0, 0, 0, 0, Math.PI / 2, 0), cl(.1, .16, o, 0, 0, 0, 0, 0, Math.PI / 2)); for (let i = 0; i < 4; i++) r.add(cx(.05, .76, .06, a, 0, 0, 0, i * Math.PI / 4)); g.add(r); rod.push(r) }
    for (const [x, z, c] of [[-.3, .35, '#c9853a'], [.32, .3, '#7a9a4a'], [0, .42, '#e8d2a0']]) g.add(me(new T.IcosahedronGeometry(.24, 0), mt(c), x, 1, z)); g.add(cx(.06, .06, 1.5, b, -.36, .66, 1.3), cx(.06, .06, 1.5, b, .36, .66, 1.3)); const lam = me(new T.OctahedronGeometry(.12, 0), lz('#ffd24a'), .8, 1.65, .5); g.add(lam, cx(.05, .5, .05, b, .8, 1.35, .5))
    const br = new T.Group(), p = [], c = mt('#a08a78'), cr = mt('#5a4638'), cl2 = mt('#e8dccb'); br.position.set(0, 0, 1.75); br.add(cx(.46, .48, .95, c, 0, .82, 0), cx(.3, .5, .3, c, 0, 1.16, .5, .5), cx(.3, .3, .46, c, 0, 1.42, .72, .25), cx(.24, .2, .18, cl2, 0, 1.36, .94, .25), cx(.09, .34, .07, c, -.11, 1.7, .6, -.2, 0, .18), cx(.09, .34, .07, c, .11, 1.7, .6, -.2, 0, -.18), cx(.08, .42, .3, cr, 0, 1.36, .4, .5), cx(.5, .1, .5, v, 0, 1.08, -.05), cx(.06, .4, .06, cr, 0, .8, -.52, .3)); for (const s of [-1, 1]) br.add(me(new T.SphereGeometry(.03, 6, 5), lz('#2a170b'), s * .155, 1.48, .8)); for (const [x, z] of [[-.15, .35], [.15, .35], [-.15, -.35], [.15, -.35]]) { const q = new T.Group(); q.position.set(x, .62, z); q.add(cx(.13, .6, .14, c, 0, -.3, 0), cx(.15, .1, .16, cr, 0, -.57, 0)); br.add(q); p.push(q) } g.add(br)
    return { g, alt: 2.7, passo(t, dt, an) { if (an) { rod.forEach(r => r.rotation.x += dt * 4.6); br.position.y = Math.abs(Math.sin(t * 7)) * .05; g.rotation.z = Math.sin(t * 5) * .012 } p.forEach((q, i) => q.rotation.x = an ? Math.sin(t * 7 + (i === 0 || i === 3 ? 0 : Math.PI)) * .5 : q.rotation.x * .9) } }
  },
  bandeira() { // estandarte da Aurora: se cair, a vila perde
    const g = new T.Group(), pd = mt('#8d93a3'), o = mt('#f0b32e', '#4a3000'), md = mt('#6e4022'); g.add(me(new T.CylinderGeometry(.75, .95, .3, 8), pd, 0, .15, 0), me(new T.CylinderGeometry(.5, .62, .3, 8), mt('#a8aebc'), 0, .42, 0), cl(.075, 3.4, md, 0, 2.1, 0), cx(1.5, .08, .08, md, 0, 3.45, 0)); for (const x of [-.78, .78]) g.add(me(new T.SphereGeometry(.09, 8, 6), o, x, 3.45, 0)); const top = me(new T.OctahedronGeometry(.24, 0), lz('#ffe07a'), 0, 4.02, 0); top.scale.y = 1.4; g.add(top)
    const s = new T.Shape(); s.moveTo(-.62, 0); s.lineTo(.62, 0); s.lineTo(.62, -1.35); s.lineTo(0, -1.85); s.lineTo(-.62, -1.35); const pano = new T.Group(); pano.position.set(0, 3.42, .07); const q = e => new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false }); pano.add(me(q(), mt('#2f6fc4', '#0a1c3a'))); const sol = new T.Group(); sol.position.set(0, -.72, .06); sol.add(me(new T.CircleGeometry(.24, 20), lz('#ffd24a'))); for (let i = 0; i < 8; i++) { const r = me(new T.ConeGeometry(.055, .19, 3), lz('#ffd24a'), Math.sin(i * .785) * .36, Math.cos(i * .785) * .36, 0, 0, 0, -i * .785); sol.add(r) } pano.add(sol); const v2 = sol.clone(); v2.position.z = -.03; v2.rotation.y = Math.PI; pano.add(v2); g.add(pano)
    return { g, alt: 4.7, passo(t) { pano.rotation.x = Math.sin(t * 1.7) * .09; pano.rotation.y = Math.sin(t * 1.1) * .05; top.rotation.y = t * 1.5; if (Math.random() < .12) P.solta(Math.random() - .5 + g.parent.position.x, 4, Math.random() - .5 + g.parent.position.z, { vy: .8, cor: '#ffe28a', t: 1, s0: .28, s1: 0, tp: 1 }) } }
  },
  portal() {
    const g = new T.Group(), pd = mt('#4a3f66'), cr = mt('#6a5a96', '#1c0a3a'); for (let i = 0; i < 11; i++) { const a = -.35 + i / 10 * 3.84; g.add(me(new T.IcosahedronGeometry(.42 + (i % 3) * .06, 0), i % 2 ? pd : cr, Math.cos(a) * 1.75, 1.9 + Math.sin(a) * 1.75, 0, i, i * 2, 0)) } const d = me(new T.CircleGeometry(1.55, 32), lz('#5a1fa0', .92), 0, 1.9, 0), e = [1.35, .95, .5].map((r, i) => { const m = me(new T.RingGeometry(r * .72, r, 26, 1, 0, 4.4), lz(['#8a3fe0', '#c06bff', '#f0c8ff'][i], .9), 0, 1.9, .03 + i * .02); g.add(m); return m }), h = brilho('#a04dff', 7); h.position.y = 1.9; h.material.opacity = .5; d.castShadow = false; g.add(d, h)
    return { g, alt: 4.6, passo(t, dt) { e.forEach((m, i) => m.rotation.z -= dt * (1.4 + i)); h.material.opacity = .4 + Math.sin(t * 3) * .12; if (Math.random() < .5) { const a = Math.random() * 6.28, p = g.parent.position; P.solta(p.x + Math.sin(a) * 2, .2 + Math.random() * 3, p.z + Math.cos(a) * 2, { vx: -Math.sin(a) * 2, vz: -Math.cos(a) * 2, cor: Math.random() < .5 ? '#c06bff' : '#6a2fc0', t: .9, s0: .4, s1: 0 }) } } }
  },
}
const VIDA = [new T.SpriteMaterial({ color: '#17301f', depthTest: false }), new T.SpriteMaterial({ color: '#7dd8ff', depthTest: false })]
class Coisa {
  constructor(t) { this.t0 = t; this.raiz = new T.Group(); this.m = FAZ[t](); this.raiz.add(this.m.g); this.t = 0; this.x = null; this.raiz.add(chaoBrilho(t === 'portal' ? '#a04dff' : '#ffd98a', t === 'portal' ? 9 : 6, .55)); if (t === 'portal') this.raiz.rotation.y = Math.PI / 4; else { this.f = new T.Sprite(VIDA[0]); this.b = new T.Sprite(VIDA[1]); this.f.scale.set(2.3, .26, 1); this.f.renderOrder = 9; this.b.renderOrder = 10; this.f.position.y = this.b.position.y = this.m.alt; this.raiz.add(this.f, this.b) } }
  estado(x, z, r, v, an) { if (this.x == null || Math.hypot(x - this.x, z - this.z) > 6) { this.x = x; this.z = z; this.r = r } this.ax = x; this.az = z; this.ar = r; this.an = an; if (v < (this.v ?? 1) - .001) this.dor = .15; this.v = v }
  passo(dt) { this.t += dt; const k = 1 - Math.exp(-9 * dt); this.x += (this.ax - this.x) * k; this.z += (this.az - this.z) * k; if (this.t0 !== 'portal') { let d = (this.ar - this.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; this.r += d * k * .5; this.raiz.rotation.y = this.r } this.raiz.position.set(this.x, piso.y(this.x, this.z), this.z); this.dor = Math.max(0, (this.dor || 0) - dt); this.m.g.position.x = this.dor ? Math.sin(this.t * 70) * .06 : 0; this.m.passo(this.t, dt, this.an); if (this.b) { this.b.scale.set(Math.max(.01, 2.2 * this.v), .17, 1); this.b.center.set(.5 / Math.max(.01, this.v), .5) } }
}

export function criarEventos(X) { // X: { J, cena, fx, aviso, tocar, premiar, sujou, numero, lugar, giro, progresso }
  const { cena, fx, aviso, tocar } = X, J = () => X.J; let L = new Map(), E = null
  const limpa = () => { for (const o of L.values()) cena.remove(o.raiz); L = new Map(); E = null }
  function recebe(m) { // a cada estado do anfitriao
    E = m.ev || null; const j = J(); j.relogio = m.rl; j.ondas = m.on; const l = [...(m.pr || [])]; if (E?.[0] === 'portal') l.push(['portal', 'portal', E[1], E[2], 0, 1, 0]); const v = new Set(); for (const [id, t, x, z, r, vd, an] of l) { const k = id + t; v.add(k); let o = L.get(k); if (!o) { o = new Coisa(t); L.set(k, o); cena.add(o.raiz) } o.estado(x, z, r, vd, an) } for (const [k, o] of L) if (!v.has(k)) { cena.remove(o.raiz); L.delete(k) }
  }
  const T0 = { invasao: ['A vila vai ser atacada!', 'Defendam o estandarte na praça.'], caravana: ['Caravana em perigo!', 'Alcancem a carroça e levem ela até a vila.'], portal: ['Um portal das sombras se abriu!', 'Fechem antes que o tempo acabe.'] }
  const TF = { invasao: ['A vila está salva!', 'O estandarte caiu. A vila vai se recuperar.'], caravana: ['A caravana chegou!', 'A caravana se perdeu. Fica para a próxima.'], portal: ['Portal fechado!', 'O portal sumiu sozinho.'] }
  function evento(ev) {
    const [t, a, b, c, d, e, f] = ev, j = J(), h = j.h
    if (t === 'evtI') { tocar('chefe'); T0[a].forEach((x, i) => aviso(x, !i)) }
    else if (t === 'evtO') { if (a === 'caravana' && !b) { tocar('aviso'); aviso('A carroça partiu. Fiquem por perto!') } else { tocar('aviso'); aviso(a === 'portal' && b > c ? 'O guardião do portal!' : a === 'caravana' ? 'Emboscada!' : `Onda ${b} de ${c}`, 1); fx.treme = .4 } }
    else if (t === 'evtF') { aviso(TF[a][b ? 0 : 1], b); if (!b) { tocar('erro'); return true } tocar('nivel'); fx.pilarLuz(c, d, 2, 'luz', 1.8); fx.onda(c, d, 9, '#ffd24a', 1); if (Math.hypot(j.x - c, j.z - d) < 45 && !j.morto) { const n = h.nivel; h.evt ||= {}; h.evt[a] = (h.evt[a] || 0) + 1; X.premiar({ ouro: 150 + n * 22, xp: 120 + n * 55, mat: { carga: 40, cristal: 2, estrela: 1, ...(Math.random() < .3 ? { d_armadura: 1 } : { e_arma: 1, e_armadura: 1 }) } }); X.progresso('evento', a); aviso('Prêmio no chão e na mochila.') } }
    else if (t === 'combo') combo(a, b, c, d, e, f)
    else if (t === 'desF') { if (!j.zona) return true; aviso('O tempo acabou!', 1); tocar('erro'); setTimeout(() => { if (J() === j && X.eDesafio(j.zona)) X.mudarZona(0) }, 1800) }
    else return false; return true
  }
  function combo(k, x, z, duo, a, b) {
    const C = COMBOS[k], j = J(), h = j.h, meu = a === j.id || b === j.id, em = (t, f) => fx.espera(t, () => J() === j && f()); if (Math.hypot(x - j.x, z - j.z) > 26) return
    const s = document.createElement('span'); X.numero(x, 3.1, z, C.nome + (duo ? '!' : ''), 'cb' + (duo ? ' duo' : ''), C.cor); tocar(duo ? 'critico' : 'hab', 0)
    if (k === 0) { fx.estilhaco(x, .9, z, '#bfeeff', duo ? 22 : 12, 6); fx.onda(x, z, 3.2, C.cor, .4); P.jorro(x, .9, z, duo ? 40 : 20, 8, { cor: ['#ffffff', '#9fe8ff', '#5ab8ff'], t: .7, s0: .5, tp: 1, fr: 2 }) }
    else if (k === 1) { fx.explosao(x, z, 3.4, '#a8f04a', ['#eaffb0', '#a8f04a', '#ff8a2a']); fx.marca('racha', x, z, 2.4, '#b8ff5a', 1.1); P.jorro(x, .6, z, 30, 6, { cor: ['#6aa82a', '#4a7a1a'], tp: 2, t: 1.1, s0: .9, s1: 2, a: .45, fr: 3, vy: 1 }) }
    else if (k === 2) { P.jorro(x, .4, z, duo ? 44 : 24, 5, { cor: ['#ffffff', '#ffe8dc', '#dff2ff'], tp: 2, t: 1.3, s0: .9, s1: 2.3, a: .5, fr: 3, vy: 2.4 }); fx.onda(x, z, 3, C.cor, .5) }
    else if (k === 3) { for (let i = 0; i < 3; i++) em(i * .07, () => fx.raio([x + Math.random() * 2 - 1, z + Math.random() * 2 - 1, 7], [x, z, .4], '#ffe54a', 1.4)); fx.clarao(x, 1.2, z, '#fff6b0', 5, .3) }
    else if (k === 4) { for (const r of [.785, 2.356]) fx.corteLargo ? fx.corte(x - Math.sin(r) * 1.4, z - Math.cos(r) * 1.4, r, 2.6, 0, C.cor) : 0; fx.clarao(x, 1.2, z, '#ff8aa8', 5, .3) }
    else { fx.pilarLuz(x, z, 1.4, 'luz', .8); P.jorro(x, .5, z, 24, 4, { cor: ['#ffe9a0', '#ffffff', '#c89aff'], t: 1, s0: .5, tp: 1, vy: 3 }) }
    Luz.clarao(x, 1.4, z, C.cor, duo ? 90 : 50, .5, 11); if (duo) fx.treme = Math.max(fx.treme, .45); if (!meu) return
    h.cmb ||= {}; if (!h.cmb[k]) { aviso(`Combo descoberto: ${C.nome}!`, 1); aviso(`${C.a} + ${C.b}`); X.ganharXp(60 + h.nivel * 12) } h.cmb[k] = (h.cmb[k] || 0) + 1; if (duo) h.cmbD = (h.cmbD || 0) + 1; if (Object.keys(h.cmb).length === COMBOS.length && !h.cmbOk) { h.cmbOk = 1; em(1.6, () => { aviso('Todos os combos descobertos!', 1); X.premiar({ ouro: 1500, mat: { estrela: 4, carga_b: 100 } }) }) } X.sujou()
  }
  const caixa = document.querySelector('#evento'); let ch = ''
  function hud() {
    const j = J(); let html = '', cls = ''
    if (E && !j.zona) { const [k, x, z, f, n, tot, t, v, pre] = E, d = Math.hypot(x - j.x, z - j.z), min = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, longe = d > 14, a = Math.atan2(x - j.x, z - j.z), dir = Math.PI * .75 - a + X.giro.a // rotacao da seta na tela
      const w = Math.PI / 4 + X.giro.a, dx = x - j.x, dz = z - j.z, sx = dx * Math.cos(w) - dz * Math.sin(w), sy = dx * Math.sin(w) + dz * Math.cos(w), ang = Math.round(Math.atan2(sx, -sy) * 180 / Math.PI / 6) * 6
      html = `<b>${EVENTOS[k].nome}</b><p>${longe ? `<i style="transform:rotate(${ang}deg)">▲</i>${Math.round(d / 5) * 5 || 5} m · ` : ''}${pre ? `começa em ${pre} s` : f === 'chama' ? k === 'caravana' ? 'à espera de escolta' : 'cheguem perto' : k === 'caravana' ? n ? `emboscadas ${n}/${tot}` : 'a caminho da vila' : n > tot ? 'guardião' : `onda ${n}/${tot}`} · ${min}</p>${v >= 0 ? `<u><s style="width:${Math.round(v * 100)}%"></s></u>` : ''}` }
    else if (X.eDesafio(j.zona) && j.ondas) { const r = j.relogio, seco = r != null && r < 20; html = `<b>${X.mapa.desafio.nome}</b><p>${j.ondas[0] > j.ondas[1] ? 'chefe' : `onda ${Math.max(1, j.ondas[0])}/${j.ondas[1]}`}${r != null ? ` · <em class="${seco ? 'seco' : ''}">${Math.max(0, r)} s</em>` : ''}</p>` }
    if (html !== ch) { ch = html; caixa.innerHTML = html; caixa.hidden = !html }
  }
  function passo(dt) { for (const o of L.values()) o.passo(dt); hud() }
  return { recebe, evento, passo, limpa, get atual() { return E } }
}
export const htmlCombos = h => `<p class="nota l">Um deixa o efeito, o outro completa com o golpe certo. Em dupla o combo é bem mais forte do que sozinho.</p><div class="cmbs">${COMBOS.map((C, k) => `<div class="cmbx ${h.cmb?.[k] ? '' : 'nov'}" style="--c:${C.cor}"><b>${C.nome}</b><p><i>${C.a}</i> + <i>${C.b}</i></p><p>${C.d}</p><small>Prepara: ${C.q[0]}<br>Completa: ${C.q[1]}</small><em>${h.cmb?.[k] ? `feito ${h.cmb[k]}×` : 'ainda não feito'}</em></div>`).join('')}</div>`
