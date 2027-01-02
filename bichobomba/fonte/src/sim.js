// Simulacao do jogo, sem tela. Todos os aparelhos rodam o mesmo codigo com as mesmas jogadas e chegam ao mesmo resultado:
// por isso o sorteio vem do estado (S.sem) e seno/cosseno sao feitos aqui, para nao variar entre navegadores.
import { W, H, CEL, MW, MH, G, VMAX, BICHOS, ITENS, somaEq } from './dados.js'
const DT = 1 / 60, { floor, round, sqrt, abs, min, max } = Math
const seno = g => { let x = (((g % 360) + 540) % 360 - 180) * .017453292519943295; if (x > 1.5707963267948966) x = 3.141592653589793 - x; if (x < -1.5707963267948966) x = -3.141592653589793 - x; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))) }, coss = g => seno(g + 90)
const dist = (a, b, c, d) => sqrt((a - c) * (a - c) + (b - d) * (b - d))
export const sorte = S => { S.sem = (S.sem + 0x6D2B79F5) | 0; let t = Math.imul(S.sem ^ S.sem >>> 15, 1 | S.sem); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }

// ---------------------------------------------------------------- terreno (1 = chao, celulas de 2 px)
let M = null, base = null
export const usarMascara = m => { base = m; M = m.slice() }
export const mascara = () => M
export const cheio = (x, y) => { x = floor(x / CEL); y = floor(y / CEL); return x >= 0 && y >= 0 && x < MW && y < MH && M[y * MW + x] === 1 }
function fura(x, y, r) { const a = x / CEL, b = y / CEL, q = r / CEL, y0 = max(0, floor(b - q)), y1 = min(MH - 1, floor(b + q) + 1); for (let j = y0; j <= y1; j++) { const d = q * q - (j - b) * (j - b); if (d <= 0) continue; const s = sqrt(d), x0 = max(0, floor(a - s) + 1), x1 = min(MW - 1, floor(a + s)); for (let i = x0; i <= x1; i++) M[j * MW + i] = 0 } }
export const refazMascara = S => { M = base.slice(); for (const b of S.bur) fura(...b) }
// chao logo abaixo (ou ate `sobe` acima) de y
export function chao(x, y, sobe = 8, desce = 2000) { let j = y - sobe; if (cheio(x, j)) return null; const f = min(H, y + desce); for (; j <= f; j += 1) if (cheio(x, j)) return j; return null }
export function inclina(p) { // direcao do chao sob o bicho, unitaria, para a direita
  const a = chao(p.x - 20, p.y, 26, 26), b = chao(p.x + 20, p.y, 26, 26); let dy = (b ?? p.y) - (a ?? p.y); if (a == null || b == null) dy /= 2; dy = max(-32, min(32, dy)); const n = sqrt(1600 + dy * dy); return [40 / n, dy / n]
}
// ---------------------------------------------------------------- partida
// gente: [{ nome, b (bicho), time, bot (0..2 ou null), id }]
export function criar({ gente, mapa, sem, modo, sets = 1 }) {
  const S = { sem: sem | 0, mapa, modo, bur: [], turno: 0, vez: -1, fase: 'espera', vento: [0, 0], fen: [], pr: [], ev: [], calma: 0, prox: 1, fim: null, q: 0,
    jog: gente.map((g, i) => ({ ...g, i, vida: BICHOS[g.b].vida, max: BICHOS[g.b].vida, esc: 0, x: 0, y: 0, vy: 0, dir: 1, del: 0, vivo: 1, cai: 0, passos: 0, item: null, usou: 0, itens: ITENS.map(() => 1), ss: 0, ven: [0, 0], frio: 0, ang: 45, feito: 0, abates: 0, del0: 0, dom: BICHOS[g.b].id })) }
  for (const p of S.jog) { const e = somaEq(sets ? p.eq : null); p.atk = e.atk; p.df = e.def; p.vl = e.vel; p.pas = e.pas; p.reg = e.reg; p.rou = e.rou; p.max = p.vida = floor(p.vida * (1 + e.vid)); p.esc = e.esc; p.ss = e.crg; if (p.dom === 'tartaruga') p.esc += 220; if (p.dom === 'quati') p.itens = ITENS.map(() => 2) }
  refazMascara(S)
  // lugares: espalha pelo chao, alternando os times
  const pos = []; for (let x = 120; x < W - 120; x += 12) { const y = chao(x, 60, 0); if (y && y < H - 160 && abs((chao(x - 20, 60, 0) ?? 0) - y) < 26 && abs((chao(x + 20, 60, 0) ?? 0) - y) < 26) pos.push([x, y]) }
  const n = S.jog.length, lug = []; for (let k = 0; k < n; k++) lug.push(pos[floor((k + .25 + sorte(S) * .5) * pos.length / n)])
  const ord = S.jog.map(p => p.i); for (let k = n - 1; k > 0; k--) { const j = floor(sorte(S) * (k + 1));[ord[k], ord[j]] = [ord[j], ord[k]] }
  if (modo === 'times') { const t = [ord.filter(i => S.jog[i].time === 0), ord.filter(i => S.jog[i].time === 1)]; ord.length = 0; while (t[0].length || t[1].length) for (const l of t) if (l.length) ord.push(l.pop()) }
  ord.forEach((i, k) => { const p = S.jog[i];[p.x, p.y] = lug[k]; p.dir = p.x < W / 2 ? 1 : -1; p.del = k * 10; p.ang = round((BICHOS[p.b].ang[0] + BICHOS[p.b].ang[1]) / 2) })
  proximo(S); return S
}
export const rivais = (S, p) => S.jog.filter(q => q.vivo && q !== p && (S.modo !== 'times' || q.time !== p.time))
function acabou(S) { const v = S.jog.filter(p => p.vivo); if (v.length && (S.modo === 'times' ? v.some(p => p.time !== v[0].time) : v.length > 1)) return 0; S.fase = 'fim'; S.vez = -1; S.fim = !v.length ? { empate: 1 } : S.modo === 'times' ? { time: v[0].time } : { i: v[0].i }; S.ev.push(['fim']); return 1 }
export const ordem = S => S.jog.filter(p => p.vivo).sort((a, b) => a.del - b.del || a.i - b.i)
function proximo(S) {
  if (acabou(S)) return; const p = ordem(S)[0], m = p.del; for (const q of S.jog) q.del -= m; S.vez = p.i; S.turno++; S.fase = 'vez'
  Object.assign(p, { passos: (p.dom === 'guara' ? 220 : 110) + p.pas, andou: 0, item: null, usou: 0, del0: 0 }); p.ss = min(cheioS(p), p.ss + 1); if (p.dom === 'capivara') cura(S, p, 25); if (p.reg) cura(S, p, p.reg); if (p.frio && sorte(S) < .5) p.frio--
  if (S.turno === 1 || sorte(S) < .4) { const f = floor(sorte(S) * 13), a = floor(sorte(S) * 24) * 15; S.vento = [f, a] }
  for (const f of S.fen) f.n--; S.fen = S.fen.filter(f => f.n > 0); if (S.turno > 2 && S.fen.length < 2 && sorte(S) < .22) { const t = ['tornado', 'sol', 'raio'][floor(sorte(S) * 3)], x = round(260 + sorte(S) * (W - 520)); if (!S.fen.some(f => abs(f.x - x) < 200)) { S.fen.push({ t, x, n: 5 }); S.ev.push(['fen', t]) } }
  if (p.ven[0]) { p.ven[0]--; ferir(S, p, p.ven[1], p.venDe ?? null, 'veneno'); if (!p.vivo) { S.fase = 'tiro'; S.calma = 0; return } }
  S.ev.push(['vez', p.i])
}
export const forcaVento = S => [coss(S.vento[1]) * S.vento[0] * 8.5, -seno(S.vento[1]) * S.vento[0] * 8.5]
// ---------------------------------------------------------------- jogadas (so quem esta na vez)
export function andar(S, d, n = 1) { const p = S.jog[S.vez]; if (S.fase !== 'vez') return 0; p.dir = d; let f = 0; while (n-- > 0 && p.passos > 0 && !p.cai) { if (!passoChao(p, d)) break; p.passos--; p.andou = 1; f++ } return f }
export function virar(S, d) { if (S.fase === 'vez') S.jog[S.vez].dir = d }
function passoChao(p, d) { const x = p.x + d * 2; if (x < 30 || x > W - 30) return 0; const y = chao(x, p.y, 7, 12); if (y == null) { if (cheio(x, p.y - 7)) return 0; p.x = x; p.cai = 1; p.vy = 0; return 1 } p.x = x; p.y = y; return 1 }
export function usar(S, k) { const p = S.jog[S.vez]; if (S.fase !== 'vez' || p.usou || !p.itens[k]) return 0; p.itens[k]--; p.usou = 1; p.del0 += ITENS[k].del; const id = ITENS[k].id; S.ev.push(['item', p.i, k])
  if (id === 'acai') cura(S, p, 280); else if (id === 'coco') p.esc += 220; else if (id === 'catavento') S.vento = [floor(S.vento[0] / 2), (S.vento[1] + 180) % 360]; else p.item = id; return 1 }
export const limites = p => BICHOS[p.b].ang
export const cheioS = p => p.dom === 'mico' ? 3 : 4, podeS = p => p.ss >= cheioS(p)
function cura(S, p, n) { const c = floor(min(n, p.max - p.vida)); if (c > 0 && p.vivo) { p.vida += c; S.ev.push(['cura', p.i, c]) } }
export function mira(p, ang, dir = p.dir) { const [ux, uy] = inclina(p), fx = ux * dir, fy = uy * dir, [cx, cy] = dir > 0 ? [fy, -fx] : [-fy, fx], c = coss(ang), s = seno(ang), vx = fx * c + cx * s, vy = fy * c + cy * s; return [p.x + cx * 40 + vx * 34, p.y + cy * 40 + vy * 34, vx, vy] }
export function atirar(S, { ang, pot, tiro, seg = 0 }) {
  const p = S.jog[S.vez]; if (S.fase !== 'vez') return 0; const [a0, a1] = limites(p); ang = max(a0, min(a1, ang)); pot = max(3, min(100, pot)); if (tiro === 2 && !podeS(p)) tiro = 0
  const T = BICHOS[p.b].tiros[tiro], port = p.item === 'portal'; p.ang = ang; p.del += floor((p.del0 + (port ? 500 : T.del) + min(25, seg) * 8) * (p.dom === 'tucano' ? .92 : 1) * (1 - p.vl)); p.del0 = 0; if (p.dom === 'preguica' && !p.andou) cura(S, p, 45); if (T.esc && !port) p.esc += T.esc; if (tiro === 2 && !port) p.ss = 0
  const V = pot * VMAX, lanca = (esp, da, forca, x = {}) => { const [mx, my, vx, vy] = mira(p, ang + da); S.pr.push({ id: S.prox++, i: p.i, b: p.b, T: tiro, x: mx, y: my, vx: vx * V, vy: vy * V, esp, d: T.d * forca, r: T.r, s: T.s, k: T.k || '', t: 0, tam: T.tam || 1, v: T.v ?? 1, ...x }) }
  if (port) lanca(0, 0, 0, { k: 'portal', s: -1, r: 0, v: 1 }); else { const f = (p.item === 'pimenta' ? 1.35 : 1) * (p.item === 'duplo' ? .65 : 1), n = T.n || 1; for (let z = 0; z < (p.item === 'duplo' ? 2 : 1); z++) for (let k = 0; k < n; k++) lanca(z * 55 + k * (T.esp || 0), (T.abre || 0) * (k - (n - 1) / 2), f, T.k === 'tranca' ? { fase: k * 120, ox: 0, oy: 0 } : {}) }
  p.item = null; S.fase = 'tiro'; S.calma = 0; S.ev.push(['tiro', p.i, tiro]); return 1
}
export function passar(S) { const p = S.jog[S.vez]; if (S.fase !== 'vez') return; p.del += p.del0 + 450; p.del0 = 0; S.fase = 'tiro'; S.calma = 0; S.ev.push(['passa', p.i]) }
export function sumir(S, i) { const p = S.jog[i]; if (!p.vivo) return; p.vida = 0; morre(S, p, null); if (S.fase === 'vez') { S.fase = 'tiro'; S.calma = 0 } }
// ---------------------------------------------------------------- dano
function morre(S, p, de) { p.vivo = 0; p.vida = 0; p.ven = [0, 0]; S.ev.push(['morte', p.i]); if (de != null && de !== p.i) S.jog[de].abates++ }
function ferir(S, p, d, de, ef) { if (!p.vivo) return; const a = de != null ? S.jog[de] : null; if (a === p && p.dom === 'tamandua') return; d = floor(d * (1 + p.frio * .1) * (S.turno > 40 ? 1.5 : 1) * (p.dom === 'tatu' ? .88 : 1) * (1 - p.df) * (a && a !== p ? 1 + a.atk : 1) * (a?.dom === 'onca' && p.vida < p.max * .4 ? 1.2 : 1) * (a?.dom === 'boto' && S.vento[0] >= 7 ? 1.15 : 1)); if (d < 1) return; if (de != null) { const q = S.jog[de]; if (q === p || S.modo === 'times' && q.time === p.time) d = floor(d / 2); else { q.feito += d; if (q.dom === 'arara') cura(S, q, d * .15); if (q.rou) cura(S, q, d * q.rou); if (q.dom === 'jacare' && q.bis !== S.turno * 10 + p.i) { q.bis = S.turno * 10 + p.i; q.ss = min(4, q.ss + 1) } if (q.dom === 'boi' && q.bis !== S.turno * 10 + p.i) { q.bis = S.turno * 10 + p.i; for (const z of S.jog) if (z.vivo && (z === q || S.modo === 'times' && z.time === q.time)) cura(S, z, 30) } } } const e = min(p.esc, d); p.esc -= e; p.vida -= d - e; S.ev.push(['dano', p.i, d, ef || '', de ?? -1]); if (p.vida <= 0) morre(S, p, de) }
function explode(S, o, x, y, { d = o.d, r = o.r, ef, direto = null } = {}) {
  const T = BICHOS[o.b].tiros[o.T]; x = round(x); y = round(y); const c = round(r * (T.cav || 1) * .82); if (c > 3) { S.bur.push([x, y, c]); fura(x, y, c) } S.ev.push(['bum', x, y, r, ef ?? T.ef ?? 0, c, o.T === 2 ? 1 : 0, o.b])
  for (const p of S.jog) if (p.vivo) { const q = dist(x, y, p.x, p.y - 34); if (q > r + 34 && p !== direto) continue; const f = p === direto ? 1 : max(.25, 1 - max(0, q - 30) / (r + 12)); ferir(S, p, d * f * (o.sol ? 1.3 : 1), o.i); const meu = S.modo === 'times' && S.jog[o.i].time === p.time || p.i === o.i; if (p.vivo && !meu) { if (T.ven && p.dom !== 'sapo') p.ven = [max(p.ven[0], T.ven[0]), max(p.ven[1], T.ven[1])], p.venDe = o.i; if (T.frio) p.frio = min(4, p.frio + T.frio); if (T.atrasa) p.del += T.atrasa } }
  if (o.nuvem) { o.nuvem = 0; raio(S, o, x, 90) }
}
function raio(S, o, x, d) { x = round(max(20, min(W - 20, x))); let y = 0; for (; y < H; y += 2) { if (cheio(x, y)) break; if (S.jog.some(p => p.vivo && abs(p.x - x) < 32 && y > p.y - 66 && y < p.y)) break } if (y >= H) y = H - 2; S.ev.push(['raio', x, y]); explode(S, { ...o, nuvem: 0 }, x, y, { d, r: 42, ef: 2 }) }
// ---------------------------------------------------------------- um passo (1/60 s)
const filho = (S, o, x, y, vx, vy, m = {}) => { const T = BICHOS[o.b].tiros[o.T]; S.pr.push({ id: S.prox++, i: o.i, b: o.b, T: o.T, x, y, vx, vy, esp: 0, d: o.d * (T.d2 || T.d) / T.d, r: round(o.r * .82), s: T.s2 ?? T.s, k: '', t: 20, tam: .8, v: 1, sol: o.sol, ...m }) }
function bate(S, o, alvo) { // devolve 1 se o projetil acabou
  const T = BICHOS[o.b].tiros[o.T], { x, y } = o
  if (o.k === 'portal') { const p = S.jog[o.i]; S.ev.push(['porta', p.x, p.y, x, y]); let q = y; while (cheio(x, q) && q > y - 80) q -= 2; p.x = max(30, min(W - 30, x)); p.y = q; p.cai = 1; p.vy = 0; return 1 }
  if (o.k === 'rola' && !alvo) { if (!o.rolando) { o.rolando = 1; o.t = 0; o.dx = o.vx >= 0 ? 1 : -1; while (cheio(o.x, o.y) && o.y > y - 40) o.y -= 1 } return 0 }
  if (o.k === 'perfura' && !alvo) { if (!o.fura) { o.fura = T.n2; const n = sqrt(o.vx * o.vx + o.vy * o.vy) || 1; o.vx = o.vx / n * 260; o.vy = o.vy / n * 260 } return 0 }
  if ((o.k === 'gruda' || o.k === 'puxa') && !o.preso) { o.preso = o.k === 'gruda' ? T.n2 : 50; o.no = alvo ? alvo.i : -1; o.nx = alvo ? x - alvo.x : 0; o.ny = alvo ? y - alvo.y : 0; S.ev.push(['gruda', x, y, o.k === 'puxa' ? T.n2 : 0]); return 0 }
  explode(S, o, x, y, { direto: alvo })
  if (T.raios && !o.filho) for (let k = 0; k < T.raios; k++) S.pr.push({ id: S.prox++, i: o.i, b: o.b, T: o.T, x: x + [0, -95, 95, 185][k] - (T.raios > 3 ? 45 : 0), y, vx: 0, vy: 0, esp: 18 + k * 14, d: T.draio * o.d / T.d, r: 40, s: -1, k: 'raio', t: 0, tam: 1, v: 0, sol: o.sol })
  if (o.k === 'quica' && o.q !== 0) { o.q = (o.q ?? T.n2) - 1; let n = 0; o.vy = -max(230, abs(o.vy) * .6); o.vx *= .72; while (cheio(o.x, o.y) && n++ < 60) o.y -= 2; o.y -= 4; o.t = 0; return 0 }
  if (o.k === 'espalha') for (let k = 0; k < T.n2; k++) filho(S, o, x, y - 14, (k - (T.n2 - 1) / 2) * 110, -250 - (k % 2) * 60)
  if (o.k === 'erupcao') for (let k = 0; k < T.n2; k++) filho(S, o, x, y - 16, (k - (T.n2 - 1) / 2) * 95, -400 + abs(k - 2) * 35, { esp: k * 5 })
  if (o.k === 'chuva') for (let k = 0; k < T.n2; k++) filho(S, o, x + (k - (T.n2 - 1) / 2) * 46, -40, 0, 420, { esp: 25 + ((k * 5) % T.n2) * 7, v: 0 })
  if (o.k === 'onda') for (const dx of [-1, 1]) filho(S, o, x, y, 0, 0, { k: 'corre', dx, s: T.s2 ?? 20, ja: alvo ? [alvo.i] : [], t: 0 })
  return 1
}
export function passo(S) {
  S.q++; if (S.fase === 'fim') return
  const [wx, wy] = forcaVento(S); let vivo = 0
  for (const o of [...S.pr]) { if (o.esp > 0) { o.esp--; vivo = 1; if (!o.esp) S.ev.push(['sai', o.i, o.x, o.y, o.s]); continue } vivo = 1; if (moveP(S, o, wx, wy)) S.pr.splice(S.pr.indexOf(o), 1) }
  for (const p of S.jog) if (p.vivo) { // cair
    if (!p.cai && !cheio(p.x, p.y) && !cheio(p.x, p.y + 1)) { const y = chao(p.x, p.y, 3, 5); if (y != null) p.y = y; else { p.cai = 1; p.vy = 0 } }
    if (p.cai) { vivo = 1; p.vy = min(900, p.vy + G * 1.6 * DT); let n = p.vy * DT; while (n > 0) { const s = min(1, n); p.y += s; n -= s; if (cheio(p.x, p.y)) { p.cai = 0; if (p.vy > 160) S.ev.push(['pousa', p.i]); p.vy = 0; break } } if (p.y > H + 60) { p.cai = 0; S.ev.push(['queda', p.i]); morre(S, p, S.fase === 'tiro' ? S.vez : null) } }
  }
  if (S.fase === 'vez') { if (!S.jog[S.vez].vivo) { S.fase = 'tiro'; S.calma = 0 } return }
  if (S.fase === 'tiro') { if (vivo) S.calma = 0; else if (++S.calma > 50) proximo(S) }
}
function moveP(S, o, wx, wy) {
  o.t++; const T = BICHOS[o.b].tiros[o.T]
  if (o.k === 'raio') { raio(S, o, o.x, o.d); return 1 }
  if (o.k === 'corre') { for (let n = 0; n < 2; n++) { const x = o.x + o.dx * 2, y = chao(x, o.y, 12, 40); if (y == null || x < 0 || x > W) return 1; o.x = x; o.y = y; for (const p of S.jog) if (p.vivo && !o.ja.includes(p.i) && abs(p.x - x) < 34 && abs(p.y - 20 - y) < 60) { o.ja.push(p.i); ferir(S, p, o.d * (o.sol ? 1.3 : 1), o.i); for (let k = 0; k < 34 && p.vivo && !p.cai; k++) if (!passoChao(p, o.dx)) break } } return o.t > 75 }
  if (o.preso) { const a = S.jog[o.no]; if (a?.vivo) { o.x = a.x + o.nx; o.y = a.y + o.ny } if (o.k === 'puxa') for (const p of rivais(S, S.jog[o.i])) { const d = o.x - p.x; if (!p.cai && abs(d) > 26 && abs(d) < T.n2 && abs(o.y - p.y) < 190) passoChao(p, d > 0 ? 1 : -1) } if (!--o.preso) { o.preso = 1; explode(S, o, o.x, o.y, { direto: a?.vivo ? a : null }); return 1 } return 0 }
  if (o.fura) { for (let n = 0; n < 2; n++) { o.x += o.vx * DT / 2; o.y += o.vy * DT / 2; const a = S.jog.find(p => p.vivo && p.i !== o.i && dist(o.x, o.y, p.x, p.y - 34) < 34); if (a) { explode(S, o, o.x, o.y, { direto: a }); return 1 } } if (o.fura % 4 === 0) { const c = [round(o.x), round(o.y), 15]; S.bur.push(c); fura(...c) } if (!--o.fura || !cheio(o.x + o.vx * .06, o.y + o.vy * .06) && !cheio(o.x, o.y)) { explode(S, o, o.x, o.y); return 1 } return 0 }
  if (o.rolando) { for (let n = 0; n < 3; n++) { const x = o.x + o.dx * 1.5, y = chao(x, o.y, 8, 10); if (y == null) { if (cheio(x, o.y - 8)) { explode(S, o, o.x, o.y); return 1 } o.rolando = 0; o.vx = o.dx * 260; o.vy = 0; o.x = x; return 0 } o.x = x; o.y = y - 2; const a = S.jog.find(p => p.vivo && (p.i !== o.i || o.t > 25) && dist(o.x, o.y, p.x, p.y - 20) < 42); if (a) { explode(S, o, o.x, o.y - 8, { direto: a }); return 1 } } if (o.t > 85 || o.x < 0 || o.x > W) { explode(S, o, o.x, o.y); return 1 } return 0 }
  for (const f of S.fen) if (abs(o.x - f.x) < 34 && !(o.pas ||= []).includes(f.x)) { o.pas.push(f.x); S.ev.push(['passa_fen', f.t, o.x, o.y]); if (f.t === 'tornado') { o.gira = 46; o.cx = f.x } else if (f.t === 'sol') o.sol = 1; else o.nuvem = 1 }
  if (o.gira) { o.gira--; o.x = o.cx + coss(o.gira * 24) * 30; o.y -= 3.4; return 0 } // tornado: sobe girando e sai com o mesmo rumo
  if (o.k === 'segue' && o.vy > -60) { let a = null, md = 620; for (const p of rivais(S, S.jog[o.i])) { const q = dist(o.x, o.y, p.x, p.y - 30); if (q < md) { md = q; a = p } } if (a) { const v = max(330, min(560, sqrt(o.vx * o.vx + o.vy * o.vy))), c = .09; o.vx += ((a.x - o.x) / md * v - o.vx) * c; o.vy += ((a.y - 30 - o.y) / md * v - o.vy) * c - G * DT } }
  if (o.k === 'volta' && o.vy > 0 && !o.virou) { o.virou = 1; o.vira = 50; o.ax = -o.vx * 1.5 / 50 } if (o.vira) { o.vira--; o.vx += o.ax; o.vy -= G * DT * .6 }
  o.vx += wx * o.v * DT; o.vy += (G + wy * o.v) * DT; let dx = o.vx * DT, dy = o.vy * DT
  if (o.k === 'tranca') { const a = coss(o.t * 9 + o.fase) * 26 * min(1, o.t / 20), n = sqrt(o.vx * o.vx + o.vy * o.vy) || 1, nx = -o.vy / n * a, ny = o.vx / n * a; dx += nx - o.ox; dy += ny - o.oy; o.ox = nx; o.oy = ny }
  const n = max(1, floor(max(abs(dx), abs(dy)) / 3) + 1)
  for (let k = 0; k < n; k++) { o.x += dx / n; o.y += dy / n; if (o.x < -400 || o.x > W + 400 || o.y > H + 40) { S.ev.push(['fora']); return 1 }
    if (o.k !== 'portal') for (const p of S.jog) if (p.vivo && (p.i !== o.i || o.t > 22) && dist(o.x, o.y, p.x, p.y - 34) < 34) return bate(S, o, p)
    if (cheio(o.x, o.y)) return bate(S, o, null) }
  if (o.k === 'divide' && o.vy > 0) { S.ev.push(['racha', o.x, o.y]); for (let j = 0; j < T.n2; j++) filho(S, o, o.x, o.y, o.vx + (j - 1) * 75, o.vy, { d: o.d, r: o.r, tam: .85 }); return 1 }
  return o.t > 1500
}
// ---------------------------------------------------------------- bots
function caminho(S, p, dir, T, ang, pot) { let [x, y, vx, vy] = mira(p, ang, dir); const [wx, wy] = forcaVento(S), v = T.v ?? 1; let vr = 0, vn = 0, ax = 0; vx *= pot * VMAX; vy *= pot * VMAX; for (let t = 0; t < 420; t++) { vx += wx * v * DT; vy += (G + wy * v) * DT; for (let k = 0; k < 2; k++) { x += vx * DT / 2; y += vy * DT / 2; if (x < -400 || x > W + 400 || y > H) return null; for (const q of S.jog) if (q.vivo && (q !== p || t > 22) && dist(x, y, q.x, q.y - 34) < 34) return [x, y, q]; if (cheio(x, y)) return [x, y, null] } if (T.k === 'volta' && vy > 0 && !vr) { vr = 1; vn = 50; ax = -vx * 1.5 / 50 } if (vn > 0) { vn--; vx += ax; vy -= G * DT * .6 } } return null }
export function pensar(S, nivel = 1, acaso = Math.random) {
  const p = S.jog[S.vez], B = BICHOS[p.b], alvos = rivais(S, p), amigos = S.jog.filter(q => q.vivo && q !== p && !alvos.includes(q)), out = {}
  const nota = (T, c) => { if (!c) return -60; let s = 0; const vale = (q, k) => { const d = dist(c[0], c[1], q.x, q.y - 34), f = d < T.r + 34 ? max(.25, 1 - max(0, d - 30) / (T.r + 12)) : 0, e = T.d * (T.n || 1) * (T.raios ? 1.8 : 1) * f; s += k * (e + (e >= q.vida ? 200 : 0)) + (k > 0 ? 40 / (1 + d / 60) : 0) }; for (const q of alvos) vale(q, 1); for (const q of amigos) vale(q, -.9); vale(p, -1.1); return s }
  const [a0, a1] = B.ang, tenta = (tiro, dir, m) => { const T = B.tiros[tiro]; for (let a = a0; a <= a1; a += 5) for (let f = 18; f <= 100; f += 4) { const s = nota(T, caminho(S, p, dir, T, a, f)); if (s > m.s) Object.assign(m, { s, ang: a, pot: f, tiro, dir }) } }
  const m = { s: -1e9, ang: 45, pot: 60, tiro: 0, dir: p.dir }; for (const t of podeS(p) ? [2, 0] : nivel ? [0, 1] : [acaso() < .5 ? 0 : 1]) for (const d of [1, -1]) tenta(t, d, m)
  const T = B.tiros[m.tiro]; for (let a = m.ang - 4; a <= m.ang + 4; a++) for (let f = m.pot - 3; f <= m.pot + 3; f++) if (a >= a0 && a <= a1 && f <= 100) { const s = nota(T, caminho(S, p, m.dir, T, a, f)); if (s > m.s) Object.assign(m, { s, ang: a, pot: f }) }
  const g = () => acaso() + acaso() - 1, e = [[7, 11], [3, 5], [.8, 1.6]][nivel]; out.ang = round(max(a0, min(a1, m.ang + g() * e[0]))); out.pot = round(max(5, min(100, m.pot + g() * e[1])) * 10) / 10; out.tiro = m.tiro; out.dir = m.dir; out.nota = m.s
  const tem = k => p.itens[k] && acaso() < [.3, .6, .9][nivel]; if (p.vida < p.max * .45 && tem(2)) out.item = 2; else if (p.vida < p.max * .6 && tem(5)) out.item = 5; else if (m.s > 120 && tem(1)) out.item = 1; else if (m.s > 120 && tem(0)) out.item = 0
  return out
}
// assinatura do estado, para conferir se dois aparelhos estao iguais
export const marca = S => { let h = 7; const u = v => { h = Math.imul(h, 31) + (v | 0) | 0 }; u(S.turno); u(S.vez); u(S.sem); u(S.vento[0]); u(S.vento[1]); u(S.bur.length); for (const b of S.bur) { u(b[0]); u(b[1]); u(b[2]) } for (const p of S.jog) { u(p.x * 8); u(p.y * 8); u(p.vida); u(p.esc); u(p.del); u(p.vivo) } return h }
