// Som feito na hora pelo navegador: efeitos e uma musiquinha em ritmo de baiao.
export const vol = { som: .8, musica: .5 }; try { Object.assign(vol, JSON.parse(localStorage.bb_vol || '{}')) } catch {}
let C, sai, ef, mu, rz
export function ligar() { if (C) { if (C.state !== 'running') C.resume(); return } try { C = new (window.AudioContext || window.webkitAudioContext)() } catch { return } const cp = C.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 6; cp.connect(C.destination); sai = cp; ef = C.createGain(); mu = C.createGain(); ef.connect(sai); mu.connect(sai); rz = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const d = rz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; volumes(); compasso() }
export function volumes(v) { if (v) { Object.assign(vol, v); try { localStorage.bb_vol = JSON.stringify(vol) } catch {} } if (C) { ef.gain.value = vol.som * 1.1; mu.gain.setTargetAtTime(vol.musica * .42, C.currentTime, .1) } }
function tom(f, dur, { f1, tipo = 'sine', v = .3, t = 0, a = .004, para = ef, fil } = {}) { const q = C.currentTime + t, o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, q); if (f1) o.frequency.exponentialRampToValueAtTime(f1, q + dur); g.gain.setValueAtTime(.0001, q); g.gain.exponentialRampToValueAtTime(v, q + a); g.gain.exponentialRampToValueAtTime(.0001, q + dur); let s = o; if (fil) { const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fil; o.connect(b); s = b } s.connect(g); g.connect(para); o.start(q); o.stop(q + dur + .05) }
function ruido(dur, { f = 1000, f1, q = 1, tipo = 'bandpass', v = .3, t = 0, a = .003, para = ef } = {}) { const w = C.currentTime + t, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = rz; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, w); if (f1) b.frequency.exponentialRampToValueAtTime(f1, w + dur); g.gain.setValueAtTime(.0001, w); g.gain.exponentialRampToValueAtTime(v, w + a); g.gain.exponentialRampToValueAtTime(.0001, w + dur); s.connect(b); b.connect(g); g.connect(para); s.start(w, Math.random()); s.stop(w + dur + .05) }
const arp = (l, d, o = {}) => l.forEach((n, i) => tom(440 * 2 ** ((n - 69) / 12), o.dur || d * 2, { tipo: 'triangle', v: .2, ...o, t: (o.t || 0) + i * d }))
const E = {
  clique: () => { tom(620, .06, { f1: 880, tipo: 'triangle', v: .18 }); ruido(.03, { f: 3000, v: .08 }) }, troca: () => tom(440, .07, { f1: 560, tipo: 'triangle', v: .14 }), ang: () => tom(1200, .018, { tipo: 'square', v: .03 }),
  tiro: () => { ruido(.28, { f: 900, f1: 120, tipo: 'lowpass', v: .9 }); tom(170, .26, { f1: 48, v: .7 }); tom(900, .07, { f1: 200, tipo: 'square', v: .08 }) },
  tiroG: () => { ruido(.5, { f: 1400, f1: 90, tipo: 'lowpass', v: 1 }); tom(130, .5, { f1: 34, v: .9 }); arp([72, 79, 84], .05, { v: .12 }) },
  foguete: () => { ruido(.55, { f: 500, f1: 2600, v: .35, a: .05 }); tom(200, .3, { f1: 620, tipo: 'sawtooth', v: .06 }) },
  bum: () => { ruido(.75, { f: 1500, f1: 70, tipo: 'lowpass', v: 1 }); tom(105, .6, { f1: 30, v: .95 }); ruido(.2, { f: 3500, v: .2 }); ruido(.5, { f: 320, v: .25, t: .12 }) },
  bumG: () => { ruido(1.3, { f: 1900, f1: 50, tipo: 'lowpass', v: 1 }); tom(80, 1.1, { f1: 24, v: 1 }); ruido(.9, { f: 260, v: .4, t: .15 }) },
  gelo: () => { [2100, 2800, 3700, 4400].forEach((f, i) => tom(f, .3, { f1: f * .8, tipo: 'triangle', v: .09, t: i * .025 })); ruido(.35, { f: 5200, q: 2, v: .22 }); tom(160, .3, { f1: 60, v: .5 }) },
  raio: () => { ruido(.1, { f: 5000, tipo: 'highpass', v: .7 }); for (let i = 0; i < 5; i++) ruido(.06, { f: 2600, v: .35, t: .05 + i * .045 }); ruido(.9, { f: 500, f1: 60, tipo: 'lowpass', v: .8, t: .04 }) },
  acido: () => { for (let i = 0; i < 6; i++) tom(190 + Math.random() * 260, .09, { f1: 620, v: .16, t: i * .045 }); ruido(.5, { f: 3800, v: .14, t: .05 }); tom(120, .25, { f1: 50, v: .5 }) },
  dor: () => tom(420, .22, { f1: 130, tipo: 'sawtooth', v: .12, fil: 1400 }), morte: () => { arp([67, 63, 60, 55, 48], .1, { tipo: 'square', v: .09 }); tom(300, .7, { f1: 50, tipo: 'triangle', v: .25 }) },
  queda: () => tom(1100, 1.1, { f1: 110, v: .22 }), pousa: () => { tom(110, .12, { f1: 60, v: .4 }); ruido(.1, { f: 500, v: .2 }) }, vez: () => arp([72, 76, 79, 84], .08, { v: .22 }), rival: () => arp([64, 67], .1, { v: .12 }),
  cura: () => arp([72, 76, 79, 83, 86], .06, { tipo: 'sine', v: .2 }), item: () => arp([79, 84, 91], .05, { v: .16 }), porta: () => { tom(240, .5, { f1: 1500, v: .2 }); ruido(.5, { f: 900, f1: 5000, v: .15 }) },
  tique: () => tom(1500, .05, { tipo: 'square', v: .07 }), vitoria: () => { arp([67, 72, 76, 79, 76, 79, 84], .13, { v: .28, dur: .4 }); arp([48, 55, 60], .26, { tipo: 'sawtooth', v: .08, fil: 900 }) }, derrota: () => arp([67, 66, 65, 64, 60], .2, { v: .22, dur: .5 }), passo: () => ruido(.05, { f: 420, v: .09 }), msg: () => arp([84, 88], .05, { v: .1 }), aviso: () => arp([76, 76, 81], .08, { tipo: 'square', v: .06 }),
}
// ---- disparo e explosao proprios de cada tanque
const N = m => 440 * 2 ** ((m - 69) / 12), acorde = (l, dur, o = {}) => l.forEach((m, i) => tom(N(m), dur, { tipo: 'sawtooth', v: .13, fil: 2400, ...o, t: (o.t || 0) + i * .012 }))
const canhao = (g = 1, v = .85) => { ruido(.3, { f: 900 / g, f1: 110, tipo: 'lowpass', v }); tom(170 / g, .3, { f1: 44, v: v * .85 }); tom(880, .06, { f1: 200, tipo: 'square', v: .07 }) }
const DISP = {
  tatu: () => canhao(1), arara: () => { canhao(1.35, .9); ruido(.25, { f: 2600, v: .1, t: .05 }) }, tartaruga: () => { canhao(1.7, 1); tom(70, .5, { f1: 36, v: .6 }) },
  capivara: () => { ruido(.32, { f: 300, f1: 1300, v: .32, a: .06 }); tom(210, .09, { f1: 90, tipo: 'triangle', v: .6, t: .16 }); tom(120, .16, { f1: 70, tipo: 'square', v: .12, t: .17, fil: 600 }) },
  tucano: () => { ruido(.55, { f: 500, f1: 2800, v: .36, a: .05 }); tom(200, .32, { f1: 700, tipo: 'sawtooth', v: .06 }) },
  sapo: () => { for (let i = 0; i < 5; i++) tom(160 + i * 55, .08, { f1: 420 + i * 60, v: .24, t: i * .035 }); ruido(.25, { f: 1700, f1: 500, v: .22, t: .03 }) },
  onca: () => { tom(1500, .22, { f1: 130, tipo: 'sawtooth', v: .2, fil: 3500 }); for (let i = 0; i < 4; i++) ruido(.04, { f: 4200, q: 3, v: .3, t: i * .04 }); tom(90, .2, { f1: 50, v: .4 }) },
  preguica: () => { ruido(.4, { f: 6000, f1: 2400, q: 2, v: .22, a: .03 }); [88, 93, 100].forEach((m, i) => tom(N(m), .3, { tipo: 'triangle', v: .09, t: i * .03 })); tom(140, .18, { f1: 70, v: .35 }) },
  boto: () => { tom(260, .16, { f1: 980, v: .34 }); tom(500, .1, { f1: 1500, v: .16, t: .08 }); ruido(.22, { f: 2200, f1: 700, v: .2, t: .02 }) },
  mico: () => { ruido(.5, { f: 260, f1: 1500, tipo: 'lowpass', v: .75, a: .04 }); tom(110, .4, { f1: 55, tipo: 'sawtooth', v: .3, fil: 500 }); ruido(.2, { f: 3200, v: .1, t: .1 }) },
  tamandua: () => { for (let i = 0; i < 9; i++) tom(95 + (i % 2) * 38, .05, { tipo: 'sawtooth', v: .3, t: i * .04, fil: 1300 }); ruido(.4, { f: 1900, q: 4, v: .14 }); tom(75, .4, { f1: 150, tipo: 'square', v: .1, fil: 700 }) },
  jacare: () => { acorde([40, 47, 52, 56], .5); tom(N(64), .3, { f1: N(66), tipo: 'square', v: .06, t: .1, fil: 3000 }); ruido(.08, { f: 3500, v: .2 }) },
  guara: () => { tom(560, .13, { f1: 210, tipo: 'triangle', v: .5 }); tom(1100, .05, { tipo: 'square', v: .06 }); ruido(.22, { f: 3200, f1: 5200, q: 3, v: .2, t: .03 }) },
  quati: () => { for (const f of [820, 1240, 1710]) tom(f, .2, { tipo: 'square', v: .09, fil: 4200 }); tom(230, .25, { f1: 520, tipo: 'triangle', v: .3, t: .04 }); ruido(.05, { f: 5000, v: .3 }) },
  coruja: () => { [76, 81, 85, 88, 93].forEach((m, i) => tom(N(m), .24, { v: .14, t: i * .04 })); tom(300, .3, { f1: 1300, tipo: 'triangle', v: .16 }); ruido(.3, { f: 6500, q: 4, v: .08 }) },
  boi: () => { tom(700, .4, { f1: 2700, v: .2 }); ruido(.4, { f: 2400, f1: 5200, q: 2, v: .16 }); tom(150, .1, { f1: 70, v: .5 }) },
}
const grave = (r, v = 1) => { ruido(.5 + r / 200, { f: 1500, f1: 60, tipo: 'lowpass', v }); tom(108 - r / 4, .5 + r / 250, { f1: 28, v: .95 }); ruido(.18, { f: 3400, v: .18 }) }
const EXP = {
  boto: r => { ruido(.55, { f: 2600, f1: 500, v: .55, a: .01 }); ruido(.5, { f: 900, f1: 250, tipo: 'lowpass', v: .7 }); tom(240, .22, { f1: 70, v: .5 }); for (let i = 0; i < 4; i++) tom(500 + i * 170, .07, { f1: 1100, v: .1, t: .1 + i * .05 }) },
  jacare: r => { acorde([33, 40, 45, 52], .7, { v: .16 }); grave(r, .6); tom(N(76), .4, { f1: N(64), tipo: 'square', v: .05, fil: 2600 }) },
  boi: r => { grave(r, .6); for (let i = 0; i < 10; i++) ruido(.04, { f: 3800 + Math.random() * 3000, q: 4, v: .3, t: .08 + i * .045 }); [84, 88, 91].forEach((m, i) => tom(N(m), .2, { v: .08, t: .1 + i * .07 })) },
  coruja: r => { tom(900, .45, { f1: 90, tipo: 'sawtooth', v: .2, fil: 3200 }); [93, 88, 84, 79].forEach((m, i) => tom(N(m), .25, { tipo: 'triangle', v: .12, t: i * .04 })); grave(r, .5) },
  guara: r => { tom(190, .12, { f1: 70, v: .8 }); ruido(.14, { f: 1700, v: .4 }); ruido(.3, { f: 500, tipo: 'lowpass', v: .4, t: .03 }) },
  quati: r => { grave(r, .8); for (const f of [640, 990, 1480]) tom(f, .45, { tipo: 'square', v: .07, fil: 3600 }) },
  tamandua: r => { grave(r * 1.2); for (let i = 0; i < 6; i++) ruido(.09, { f: 300 + Math.random() * 500, v: .3, t: .15 + i * .07 }) },
  capivara: r => { grave(r * 1.2); tom(60, .5, { f1: 30, v: .7 }) }, tartaruga: r => { grave(r * 1.3); tom(56, .6, { f1: 28, v: .7 }) },
}
export function disparo(id, T, leve) { if (!C || C.state !== 'running' || !vol.som) return; const t = C.currentTime; if (t - (ult.d ?? -1) < .05) return; ult.d = t; try { (DISP[id] || DISP.tatu)(); if (T === 2 && !leve) { tom(60, .7, { f1: 30, v: .7 }); ruido(.6, { f: 200, f1: 2600, v: .2, a: .2 }); arp([60, 67, 72, 79], .05, { v: .1 }) } } catch {} }
export function estouro(id, ef, r, esp) { if (!C || C.state !== 'running' || !vol.som) return; const t = C.currentTime; if (t - (ult.e ?? -1) < .05) return; ult.e = t; try { const f = EXP[id]; if (f) f(r); else E[ef === 1 ? 'gelo' : ef === 2 ? 'raio' : ef === 3 ? 'acido' : r > 75 ? 'bumG' : 'bum'](); if (esp) { tom(46, 1.2, { f1: 22, v: 1 }); ruido(1.1, { f: 900, f1: 50, tipo: 'lowpass', v: .7, t: .05 }) } } catch {} }
export const lento = () => { if (C?.state === 'running' && vol.som) { tom(420, .5, { f1: 60, tipo: 'sine', v: .3 }); ruido(.5, { f: 2500, f1: 200, v: .12 }) } }
const ult = {}; export function toca(n) { if (!C || C.state !== 'running' || !vol.som || !E[n]) return; const t = C.currentTime; if (t - (ult[n] ?? -1) < .04) return; ult[n] = t; try { E[n]() } catch {} }
let osc = null; export function carga(p) { // som subindo enquanto segura o tiro
  if (!C || C.state !== 'running') return; if (p == null) { if (osc) { osc.g.gain.setTargetAtTime(.0001, C.currentTime, .02); osc.o.stop(C.currentTime + .15); osc = null } return }
  if (!osc) { const o = C.createOscillator(), g = C.createGain(), b = C.createBiquadFilter(); o.type = 'sawtooth'; b.type = 'lowpass'; b.frequency.value = 900; g.gain.value = .07; o.connect(b); b.connect(g); g.connect(ef); o.start(); osc = { o, g } } osc.o.frequency.setTargetAtTime(110 + p * 6, C.currentTime, .02) }
// baiao: zabumba, triangulo, baixo e uma marimba que passeia pela escala mixolidia
let n = 0, prox = 0, alvo = 'menu'; export const clima = c => { alvo = c }
const AC = [[48, 52, 55, 58], [53, 57, 60, 63], [48, 52, 55, 58], [55, 58, 62, 65]], MEL = [[72, 0, 74, 76, 0, 76, 74, 72, 70, 0, 72, 0, 67, 0, 0, 0], [77, 0, 76, 74, 0, 72, 70, 0, 72, 0, 74, 0, 72, 0, 0, 0], [79, 0, 79, 76, 0, 74, 72, 0, 74, 76, 74, 72, 70, 0, 67, 0], [67, 0, 70, 72, 0, 74, 76, 0, 74, 0, 72, 0, 72, 0, 0, 0]]
function compasso() { const S = 60 / (alvo === 'jogo' ? 118 : 104) / 4; if (C.state === 'running' && vol.musica) { if (prox < C.currentTime) prox = C.currentTime + .05; while (prox < C.currentTime + .35) { const t = prox - C.currentTime, i = n % 16, c = AC[(n >> 4) % 4], hz = m => 440 * 2 ** ((m - 69) / 12), o = { para: mu, t }
  if ([0, 3, 8, 11].includes(i)) tom(i % 8 ? 74 : 92, .22, { ...o, f1: 42, v: i % 8 ? .5 : .75 }); if (i === 6 || i === 14) ruido(.07, { ...o, f: 1900, v: .22 }); ruido(i % 4 === 2 ? .16 : .035, { ...o, f: 7800, q: 5, v: i % 4 === 2 ? .15 : .07 })
  if ([0, 3, 6, 8, 11, 14].includes(i)) tom(hz(c[[0, 0, 2, 0, 0, 1][[0, 3, 6, 8, 11, 14].indexOf(i)]] - 12), .2, { ...o, tipo: 'triangle', v: .42 }); if (i % 4 === 2) for (const m of c.slice(1)) tom(hz(m + 12), .09, { ...o, tipo: 'square', v: .035, fil: 2200 })
  const fr = (n >> 4) % 16, m = MEL[(n >> 4) % 4][i]; if (m && (alvo === 'menu' ? fr % 8 < 6 : fr < 8)) { tom(hz(m), .3, { ...o, tipo: 'triangle', v: .24 }); tom(hz(m + 12), .12, { ...o, v: .09 }) } n++; prox += S } } setTimeout(compasso, 120) }
