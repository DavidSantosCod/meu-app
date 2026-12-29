// Mapa e minimapa. O desenho do mundo e uma foto do proprio mundo 3D (ui/mundo.webp, feita por mapa_foto.mjs).
import { REGIOES, MONSTROS, SECRETAS } from './dados.js'
const IW = 2000, IH = 1732, R2 = Math.SQRT1_2, SEN = .866, E = IW / ((122 + 6) * 2 * Math.SQRT2)
export const proj = (x, z) => [IW / 2 + (x - z) * R2 * E, IH / 2 + (x + z) * R2 * SEN * E]
const volta = (u, v) => { const a = (u - IW / 2) / R2 / E, b = (v - IH / 2) / R2 / SEN / E; return [(a + b) / 2, (b - a) / 2] }
let img = null, base = null, chave = ''; const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
export const prepararMapa = () => new Promise(ok => { if (img?.complete && img.naturalWidth) return ok(img); if (!img) { img = new Image(); img.src = 'ui/mundo.webp?v=' + VER } img.addEventListener('load', () => ok(img), { once: true }); img.addEventListener('error', () => { img = null; ok(null) }, { once: true }) })
const acaso = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) }
// junta a foto com a nevoa das regioes que ainda nao foram descobertas
function mundo(h, m) {
  if (!img?.complete || !img.naturalWidth) { prepararMapa(); return null } const k = Object.keys(REGIOES).filter(r => h.reg[r]).join(); if (base && chave === k) return base
  base ||= tela(IW, IH); chave = k; const q = base.getContext('2d'); q.drawImage(img, 0, 0, IW, IH); const w = 250, a = Math.round(w * IH / IW), n = tela(w, a), t = n.getContext('2d'), D = t.createImageData(w, a)
  const N = Array.from({ length: 42 * 42 }, (_, i) => acaso(i % 42, Math.floor(i / 42))), ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, s = v => v * v * (3 - 2 * v), P = (a, b) => N[(a % 42) + (b % 42) * 42], A = P(i, j) * (1 - s(f)) + P(i + 1, j) * s(f), B = P(i, j + 1) * (1 - s(f)) + P(i + 1, j + 1) * s(f); return A * (1 - s(g)) + B * s(g) }
  for (let j = 0; j < a; j++) for (let i = 0; i < w; i++) { const [x, z] = volta((i + .5) / w * IW, (j + .5) / a * IH), o = (j * w + i) * 4; if (Math.max(Math.abs(x), Math.abs(z)) > m.lim + 3) continue; const u = ruido(i / 9, j / 9) * .65 + ruido(i / 4, j / 4) * .35, x2 = x + (u - .5) * 14, z2 = z + (ruido(j / 8, i / 8) - .5) * 14; let r = m.regiao(x2, z2); if (r === 'vila' || m.regiao(x, z) === 'vila' || h.reg[r]) continue; const c = 150 + u * 90; D.data.set([c, c * .9, c * .72, 246], o) }
  t.putImageData(D, 0, 0); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(n, 0, 0, IW, IH); return base
}
// ---------------- marcas
const TR = '#2c190c', risco = (q, l = 2) => { q.lineWidth = l; q.strokeStyle = TR; q.stroke() }
const disco = (q, u, v, r, cor) => { q.beginPath(); q.arc(u, v, r, 0, 7); q.fillStyle = cor; q.fill(); risco(q, Math.max(1, r * .32)) }
const losango = (q, u, v, r, cor) => { q.beginPath(); q.moveTo(u, v - r * 1.35); q.lineTo(u + r, v); q.lineTo(u, v + r * 1.35); q.lineTo(u - r, v); q.closePath(); q.fillStyle = cor; q.fill(); risco(q, Math.max(1, r * .3)) }
const seta = (q, u, v, r, ang, cor, gir = 0) => { const s = Math.sin(ang), c = Math.cos(ang); let a = (s - c) * R2, b = (s + c) * R2 * SEN; const g = Math.atan2(b, a) + gir; q.save(); q.translate(u, v); q.rotate(g); q.beginPath(); q.moveTo(r * 1.35, 0); q.lineTo(-r, r * .95); q.lineTo(-r * .45, 0); q.lineTo(-r, -r * .95); q.closePath(); q.fillStyle = cor; q.fill(); q.lineWidth = Math.max(1.5, r * .32); q.strokeStyle = '#fff'; q.stroke(); q.lineWidth = Math.max(1, r * .14); q.strokeStyle = TR; q.stroke(); q.restore() }
const bau = (q, u, v, r, cor) => { q.beginPath(); q.rect(u - r, v - r * .75, r * 2, r * 1.5); q.fillStyle = cor; q.fill(); risco(q, Math.max(1, r * .3)); q.fillStyle = TR; q.fillRect(u - r, v - r * .12, r * 2, r * .24); q.fillStyle = '#fff2b0'; q.fillRect(u - r * .2, v - r * .3, r * .4, r * .55) }
const caveira = (q, u, v, r, cor) => { q.beginPath(); q.arc(u, v - r * .15, r * .85, Math.PI * .85, Math.PI * 2.15); q.lineTo(u + r * .45, v + r * .9); q.lineTo(u - r * .45, v + r * .9); q.closePath(); q.fillStyle = cor; q.fill(); risco(q, Math.max(1, r * .24)); q.fillStyle = TR; for (const s of [-1, 1]) { q.beginPath(); q.arc(u + s * r * .36, v - r * .05, r * .22, 0, 7); q.fill() } }
const porta = (q, u, v, r, cor) => { q.beginPath(); q.moveTo(u - r, v + r); q.lineTo(u - r, v - r * .2); q.arc(u, v - r * .2, r, Math.PI, 0); q.lineTo(u + r, v + r); q.closePath(); q.fillStyle = '#6b6f7a'; q.fill(); risco(q, Math.max(1, r * .26)); q.beginPath(); q.moveTo(u - r * .5, v + r); q.lineTo(u - r * .5, v); q.arc(u, v, r * .5, Math.PI, 0); q.lineTo(u + r * .5, v + r); q.fillStyle = cor; q.fill() }
export function letra(q, t, u, v, tam, cor = '#fff3d6', al = 'center') { q.font = `700 ${tam}px "Baloo 2"`; q.textAlign = al; q.lineJoin = 'round'; q.lineWidth = tam * .28; q.strokeStyle = '#2c190ce0'; q.strokeText(t, u, v); q.fillStyle = cor; q.fillText(t, u, v) }

// ---------------- minimapa (canto da tela). d: { h, m, x, z, r, zona, mon, jog, gente, baus, visto, rev, ent }
const PISO = { masmorra: ['#a89a86', '#5a4a5e'], bosque: ['#7fb25c', '#2f5a34'], vulcao: ['#a86a54', '#ff8a3a'], gelo: ['#b4dcf0', '#5a8ac0'], templo: ['#e2c680', '#a8742a'] }
export function minimapa(c, d) {
  const css = c.clientWidth; if (!css) return; const dp = Math.min(2, devicePixelRatio || 1), S = Math.round(css * dp); if (c.width !== S) c.width = c.height = S
  const q = c.getContext('2d'), raio = d.zona ? 21 : 25, k = S / 2 / raio / E, [cx, cy] = proj(d.x, d.z), gir = d.giro || 0, gc = Math.cos(gir), gs = Math.sin(gir), P = (x, z) => { const [u, v] = proj(x, z), a = (u - cx) * k, b = (v - cy) * k; return [S / 2 + a * gc - b * gs, S / 2 + a * gs + b * gc] }, dentro = (u, v, f = 6) => Math.hypot(u - S / 2, v - S / 2) < S / 2 - f * dp, t = dp * css / 132
  q.save(); q.clearRect(0, 0, S, S); q.beginPath(); q.arc(S / 2, S / 2, S / 2 - 1, 0, 7); q.clip()
  if (d.zona) {
    const m = d.m, N = m.N, C = m.C, g = m.grade, [piso, borda] = PISO[m.tema?.id] || PISO.masmorra, at = (i, j) => i >= 0 && j >= 0 && i < N && j < N ? g[j * N + i] : 0, sei = (i, j) => at(i, j) && (d.rev || d.visto[j * N + i]), W = i => (i - N / 2) * C
    q.fillStyle = '#17100f'; q.fillRect(0, 0, S, S); const i0 = Math.floor(d.x / C + N / 2), j0 = Math.floor(d.z / C + N / 2), A = 7, cel = []; for (let j = j0 - A; j <= j0 + A; j++) for (let i = i0 - A; i <= i0 + A; i++) if (sei(i, j)) cel.push([i, j])
    const quad = (i, j) => { const a = P(W(i), W(j)), b = P(W(i + 1), W(j)), e = P(W(i + 1), W(j + 1)), f = P(W(i), W(j + 1)); return [a, b, e, f] }, traca = p => { q.beginPath(); p.forEach((a, n) => n ? q.lineTo(...a) : q.moveTo(...a)); q.closePath() }
    for (const [i, j] of cel) { traca(quad(i, j)); q.fillStyle = piso; q.fill(); q.fillStyle = acaso(i, j) < .5 ? '#ffffff12' : '#00000018'; q.fill(); if (at(i, j) === 2) { q.fillStyle = '#0000002e'; q.fill() } }
    q.lineCap = 'round'; q.lineWidth = 3.4 * t; q.strokeStyle = borda; for (const [i, j] of cel) { const p = quad(i, j); for (const [a, b, u, v] of [[0, 1, i, j - 1], [1, 2, i + 1, j], [2, 3, i, j + 1], [3, 0, i - 1, j]]) if (!at(u, v)) { q.beginPath(); q.moveTo(...p[a]); q.lineTo(...p[b]); q.stroke() } }
    const ve = (x, z) => sei(Math.floor(x / C + N / 2), Math.floor(z / C + N / 2)); for (const a of m.acoes) if (ve(a.x, a.z)) { const [u, v] = P(a.x, a.z); if (dentro(u, v)) porta(q, u, v, 5.5 * t, a.t === 'vila' ? '#5ad0ff' : '#ffa53a') }
    m.baus.forEach((b, i) => { if (!d.baus[i] && ve(b.x, b.z)) { const [u, v] = P(b.x, b.z); if (dentro(u, v)) bau(q, u, v, 5 * t, b.bom ? '#ffcf3a' : '#c9853a') } })
  } else {
    q.fillStyle = '#c9a468'; q.fillRect(0, 0, S, S); const b = mundo(d.h, d.m); q.imageSmoothingQuality = 'high'; if (b) { q.save(); q.translate(S / 2, S / 2); q.rotate(gir); q.drawImage(b, -cx * k, -cy * k, IW * k, IH * k); q.restore() }
    d.m.baus.forEach((b, i) => { if (!d.baus[i] && Math.hypot(b.x - d.x, b.z - d.z) < 13) { const [u, v] = P(b.x, b.z); bau(q, u, v, 5 * t, b.bom ? '#ffcf3a' : '#c9853a') } })
    for (const s of d.m.segredos) if (s.id === 'viagem') { const [u, v] = P(s.x, s.z); if (dentro(u, v)) losango(q, u, v, 5 * t, d.h.via?.[s.reg] ? '#6fe0ff' : '#aeb4c4') } { const [u, v] = P(-17, -25); if (dentro(u, v)) porta(q, u, v, 6 * t, '#a35be8') } for (const e of d.ent) { const [u, v] = P(e.x, e.z); if (dentro(u, v)) porta(q, u, v, 5 * t, '#c06bff') }
  }
  if (d.evt && !d.zona) { let [u, v] = P(d.evt[1], d.evt[2]); const D = Math.hypot(u - S / 2, v - S / 2), L = S / 2 - 9 * t; if (D > L) { u = S / 2 + (u - S / 2) / D * L; v = S / 2 + (v - S / 2) / D * L } const pu = 1 + Math.sin(performance.now() / 180) * .15; losango(q, u, v, 8 * t * pu, '#ff4ad0'); letra(q, '!', u, v + 3.6 * t, 10 * t, '#fff') }
  for (const n of d.gente) { const [u, v] = P(n.x, n.z); if (dentro(u, v)) disco(q, u, v, 3.6 * t, n.preso ? '#ff9a5a' : '#ffd84a') }
  for (const o of d.mon) { const b = MONSTROS[o.tipo]; if (b.obj) continue; const [u, v] = P(o.x, o.z); if (b.chefe || o.tam > 2.4) { if (dentro(u, v, 0)) caveira(q, u, v, 7 * t, '#ff5a4a') } else if (dentro(u, v, 3)) disco(q, u, v, (o.eli ? 3.7 : 2.6) * t, o.eli ? '#c06bff' : '#ef4a38') }
  for (const p of d.jog) { let [u, v] = P(p.x, p.z); const D = Math.hypot(u - S / 2, v - S / 2), L = S / 2 - 8 * dp; if (D > L) { u = S / 2 + (u - S / 2) / D * L; v = S / 2 + (v - S / 2) / D * L } seta(q, u, v, 5.4 * t, p.r || 0, '#4aa8ff', gir) }
  seta(q, S / 2, S / 2, 6.6 * t, d.r, '#ffe04a', gir)
  const s = q.createRadialGradient(S / 2, S / 2, S * .38, S / 2, S / 2, S * .5); s.addColorStop(0, '#0000'); s.addColorStop(1, '#1c0e06b0'); q.fillStyle = s; q.fillRect(0, 0, S, S); q.restore()
  { const a = Math.atan2(-SEN, 1) + gir, L = S / 2 - 9 * t; letra(q, 'N', S / 2 + Math.cos(a) * L, S / 2 + Math.sin(a) * L + 4 * t, 12 * t, '#ffe9b0') }
}

// ---------------- mapa grande: arrasta, aproxima (roda, dois dedos, botoes) e centraliza por regiao
const NOMES = { bosque: [50, 14], praia: [-6, 52], picos: [-4, -50], queimada: [-50, 2], pantano: [98, 8], ilhas: [-2, 91], cristal: [6, -99], ossos: [-99, 8], vila: [8, -4] }
export function mapaGrande(cv, d) { // d: { h, m, x, z, r, zona, npcs, jog, ent }
  const q = cv.getContext('2d'), h = d.h; let W = 1, H = 1, dp = 1, z = 1, u0 = 0, v0 = 0, pede = 0
  const minZ = () => Math.min(W / IW, H / IH) * 1.0, maxZ = () => 3.2 * dp, prende = () => { z = Math.max(minZ(), Math.min(maxZ(), z)); const a = W / 2 / z, b = H / 2 / z; u0 = a * 2 >= IW ? IW / 2 : Math.max(a, Math.min(IW - a, u0)); v0 = b * 2 >= IH ? IH / 2 : Math.max(b, Math.min(IH - b, v0)) }
  const pinta = () => {
    pede = 0; if (!cv.isConnected) return; prende(); q.fillStyle = '#c9a468'; q.fillRect(0, 0, W, H); const b = mundo(h, d.m); if (!b) { letra(q, 'Desenhando o mapa...', W / 2, H / 2, 16 * dp); prepararMapa().then(i => i && suja()); return }
    q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; if (IW * z < W - 1 || IH * z < H - 1) q.drawImage(b, 0, 0, 480, 480 * H / W, 0, 0, W, H); q.drawImage(b, W / 2 - u0 * z, H / 2 - v0 * z, IW * z, IH * z); const P = (x, y) => { const [u, v] = proj(x, y); return [W / 2 + (u - u0) * z, H / 2 + (v - v0) * z] }, t = dp * Math.max(.8, Math.min(1.35, z / dp * 1.25)), longe = z / dp < .62
    for (const s of d.m.segredos) { if (s.id === 'viagem' && (s.reg === 'vila' || h.reg[s.reg])) { const [u, v] = P(s.x, s.z); losango(q, u, v, (longe ? 5 : 7) * t, h.via?.[s.reg] ? '#6fe0ff' : '#aeb4c4') } if (s.id === 'altar' && h.reg[s.reg] && !longe) { const [u, v] = P(s.x, s.z); losango(q, u, v, 6 * t, h.alt?.[s.reg] ? '#ffe27a' : '#8d8a92'); letra(q, 'Altar', u, v - 11 * t, 12 * t) } }
    for (const s of d.m.segredos) if (s.id === 'lanterna' && h.reg[s.reg] && (h.hist || 0) > 12) { const [u, v] = P(s.x, s.z); disco(q, u, v, 5 * t, h.luz?.[s.reg] ? '#ffe9a8' : '#6a6488'); if (!longe) letra(q, 'Lanterna', u, v - 10 * t, 12 * t, h.luz?.[s.reg] ? '#fff0b8' : '#d8d4e8') }
    for (const c of d.m.acoes) if (c.t === 'casa' || c.t === 'torre') { const [u, v] = P(c.x, c.z); porta(q, u, v, (longe ? 5 : 8) * t, c.t === 'casa' ? '#ff7a9a' : '#5ac8ff'); if (!longe) letra(q, c.t === 'casa' ? 'Casa' : 'Torre', u, v - 14 * t, 13 * t, '#fff0f4') }
    for (const n of d.m.ninhos) if (n.tita && h.reg[n.tita]) { const [u, v] = P(n.x, n.z); caveira(q, u, v, (longe ? 8 : 10) * t, h.tit?.[n.tita] ? '#b8b4bc' : '#ff6a5a'); if (!longe) letra(q, REGIOES[n.tita].tita, u, v - 15 * t, 13 * t, '#ffd0c8') }
    { const [u, v] = P(-17, -24); porta(q, u, v, (longe ? 7 : 10) * t, '#a35be8'); if (!longe) letra(q, 'Dungeon', u, v - 16 * t, 14 * t, '#ecd8ff') } for (const e of d.ent) { const [u, v] = P(e.x, e.z); porta(q, u, v, 7 * t, '#c06bff'); if (!longe) letra(q, SECRETAS[e.id]?.nome || 'Trono sem Sol', u, v - 13 * t, 12 * t, '#ecd8ff') }
    if (!longe) for (const n of d.npcs) { const [u, v] = P(n.x, n.z); disco(q, u, v, 4.5 * t, '#ffd84a'); if (z / dp > 1.25) letra(q, n.texto, u, v - 9 * t, 12 * t, '#fff0b8') }
    for (const g in NOMES) { const ok = g === 'vila' || h.reg[g], [u, v] = P(...NOMES[g]); if (g === 'vila' && !longe) continue; letra(q, ok ? REGIOES[g].nome : '?', u, v, (ok ? longe ? 13 : 20 : 30) * t, ok ? '#fff6df' : '#fff0c8') }
    if (d.evt) { const [u, v] = P(d.evt[1], d.evt[2]); losango(q, u, v, 11 * t, '#ff4ad0'); letra(q, '!', u, v + 5 * t, 14 * t, '#fff'); letra(q, { invasao: 'Invasão', caravana: 'Caravana', portal: 'Portal' }[d.evt[0]], u, v - 15 * t, 14 * t, '#ffd0f2') }
    for (const p of d.jog) { const [u, v] = P(p.x, p.z); seta(q, u, v, 9 * t, p.r || 0, '#4aa8ff'); letra(q, p.nome, u, v - 14 * t, 13 * t, '#cfe8ff') }
    if (!d.zona) { const [u, v] = P(d.x, d.z); q.fillStyle = '#ffe04a40'; q.beginPath(); q.arc(u, v, 19 * t, 0, 7); q.fill(); seta(q, u, v, 10 * t, d.r, '#ffe04a') }
  }, suja = () => { pede ||= requestAnimationFrame(pinta) }
  const mede = () => { dp = Math.min(2, devicePixelRatio || 1); const w = Math.round(cv.clientWidth * dp), a = Math.round(cv.clientHeight * dp); if (!w || !a) return; const novo = W === 1; W = cv.width = w; H = cv.height = a; if (novo) { z = Math.max(minZ() * 1.9, .8 * dp); [u0, v0] = proj(d.zona ? 0 : d.x, d.zona ? 0 : d.z) } suja() }
  new ResizeObserver(mede).observe(cv); requestAnimationFrame(mede)
  const zoom = (f, x = W / 2, y = H / 2) => { const a = u0 + (x - W / 2) / z, b = v0 + (y - H / 2) / z; z = Math.max(minZ(), Math.min(maxZ(), z * f)); u0 = a - (x - W / 2) / z; v0 = b - (y - H / 2) / z; suja() }, vai = (x, y, k) => { [u0, v0] = proj(x, y); if (k) z = k * dp; suja() }
  const D = new Map(); let pin = 0; cv.style.touchAction = 'none'; const loc = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height] }
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); D.set(e.pointerId, loc(e)); pin = 0 }
  cv.onpointermove = e => { const a = D.get(e.pointerId); if (!a) return; const b = loc(e); D.set(e.pointerId, b); if (D.size === 1) { u0 -= (b[0] - a[0]) / z; v0 -= (b[1] - a[1]) / z; suja() } else { const [p, s] = [...D.values()], L = Math.hypot(p[0] - s[0], p[1] - s[1]); if (pin) zoom(L / pin, (p[0] + s[0]) / 2, (p[1] + s[1]) / 2); pin = L } }
  cv.onpointerup = cv.onpointercancel = e => { D.delete(e.pointerId); pin = 0 }; cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.18 : .85, ...loc(e)) }
  return { mais: () => zoom(1.35), menos: () => zoom(.74), eu: () => vai(d.zona ? 0 : d.x, d.zona ? 0 : d.z, 1.1), tudo: () => { z = 0; suja() }, vai: g => vai(...NOMES[g], g === 'vila' ? 1.3 : .95) }
}
