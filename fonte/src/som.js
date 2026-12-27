// Som feito na hora pelo navegador (WebAudio): efeitos e musica de fundo sem nenhum arquivo de audio.
import { cfg, quandoCfg } from './cfg.js'
let C = null, saida, bEf, bMu, rz = null, ult = {}, faixa = '', quer = 'menu', relogio = null, prox = 0, passo = 0, eco
const NOTA = n => 440 * 2 ** ((n - 69) / 12)
// liga(ctx): prepara os canais. No jogo o contexto nasce no primeiro toque; no teste recebe um contexto offline.
export function liga(ctx) {
  C = ctx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.connect(C.destination); saida = C.createGain(); saida.gain.value = .9; saida.connect(cp)
  bEf = C.createGain(); bMu = C.createGain(); bEf.connect(saida); bMu.connect(saida); eco = C.createDelay(1); eco.delayTime.value = .31; const re = C.createGain(); re.gain.value = .32; const fl = C.createBiquadFilter(); fl.frequency.value = 1800; eco.connect(fl); fl.connect(re); re.connect(eco); re.connect(bMu)
  const n = C.sampleRate * 1.5; rz = C.createBuffer(1, n, C.sampleRate); const d = rz.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; volumes(); return C
}
const volumes = () => { if (!C) return; bEf.gain.value = (cfg.som ?? 80) / 100 * 2.4; bMu.gain.setTargetAtTime((cfg.musica ?? 60) / 100 * 2.6, C.currentTime, .2) }; quandoCfg(volumes)
function env(g, t, vol, atk, dur) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur) }
// tom: uma nota. f1: desliza ate essa frequencia.
function tom(f, dur, { tipo = 'sine', vol = .3, f1, atk = .005, t = 0, para = bEf, fil } = {}) { const q = C.currentTime + t, o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, q); if (f1) o.frequency.exponentialRampToValueAtTime(f1, q + dur); env(g, q, vol, atk, dur); if (fil) { const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fil; o.connect(b); b.connect(g) } else o.connect(g); g.connect(para); o.start(q); o.stop(q + dur + .03); return g }
// chiado: ruido filtrado (vento, corte, pancada)
function chiado(dur, { vol = .3, f = 1200, f1, q = 1, tipo = 'bandpass', atk = .004, t = 0, para = bEf } = {}) { const w = C.currentTime + t, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = rz; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, w); if (f1) b.frequency.exponentialRampToValueAtTime(f1, w + dur); env(g, w, vol * 3.2, atk, dur); s.connect(b); b.connect(g); g.connect(para); s.start(w, Math.random()); s.stop(w + dur + .03) }
const arp = (ns, d, o = {}) => ns.forEach((n, i) => tom(NOTA(n), o.dur || d * 2.2, { tipo: 'triangle', vol: .22, ...o, t: (o.t || 0) + i * d }))
const EF = {
  clique: () => tom(880, .05, { tipo: 'triangle', vol: .12, f1: 1300 }),
  abre: () => { tom(520, .09, { tipo: 'triangle', vol: .14, f1: 780 }); chiado(.12, { vol: .06, f: 3000 }) },
  golpe: () => chiado(.17, { vol: .3, f: 700, f1: 3200, q: 1.4 }),
  flecha: () => { chiado(.2, { vol: .22, f: 3500, f1: 900, q: 2 }); tom(300, .08, { tipo: 'triangle', vol: .18, f1: 140 }) },
  magia: () => { tom(520, .3, { tipo: 'sine', vol: .2, f1: 1500 }); tom(780, .25, { tipo: 'triangle', vol: .1, f1: 2100, t: .03 }); chiado(.3, { vol: .07, f: 4000, q: 3 }) },
  hab: () => { chiado(.35, { vol: .25, f: 400, f1: 2600, q: .8 }); tom(180, .35, { tipo: 'sawtooth', vol: .16, f1: 520, fil: 1400 }) },
  acerto: () => { tom(170, .11, { tipo: 'square', vol: .2, f1: 70, fil: 900 }); chiado(.07, { vol: .25, f: 1800, tipo: 'lowpass' }) },
  critico: () => { EF.acerto(); tom(1400, .18, { tipo: 'triangle', vol: .16, f1: 2400 }); chiado(.12, { vol: .2, f: 5000, q: 2 }) },
  dor: () => { tom(260, .22, { tipo: 'sawtooth', vol: .25, f1: 110, fil: 1200 }); chiado(.1, { vol: .2, f: 600, tipo: 'lowpass' }) },
  morreu: () => { tom(420, .2, { tipo: 'triangle', vol: .22, f1: 90 }); chiado(.22, { vol: .18, f: 2400, f1: 500 }) },
  chefe: () => { tom(90, 1.1, { tipo: 'sawtooth', vol: .4, f1: 38, fil: 700 }); chiado(1, { vol: .3, f: 300, f1: 90, tipo: 'lowpass' }); arp([62, 65, 69, 74, 77], .09, { t: .5, vol: .2 }) },
  moeda: () => { tom(1568, .07, { tipo: 'square', vol: .1, fil: 5000 }); tom(2093, .22, { tipo: 'square', vol: .1, t: .06, fil: 5000 }) },
  item: () => arp([72, 76, 79], .06, { vol: .16 }),
  raro: () => arp([72, 76, 79, 84, 88], .07, { vol: .18 }),
  nivel: () => { arp([60, 64, 67, 72, 76, 79, 84], .075, { vol: .24, dur: .5 }); tom(NOTA(48), .9, { tipo: 'triangle', vol: .2, t: .1 }) },
  segredo: () => { arp([67, 66, 63, 57, 56, 64, 68, 72], .1, { vol: .2, tipo: 'sine', dur: .45 }) },
  bau: () => { tom(140, .25, { tipo: 'sawtooth', vol: .14, f1: 210, fil: 800 }); arp([79, 84, 88, 91], .06, { t: .22, vol: .15 }) },
  pocao: () => { for (let i = 0; i < 3; i++) tom(300 + i * 90, .1, { vol: .2, f1: 520 + i * 90, t: i * .1 }) },
  esquiva: () => chiado(.24, { vol: .22, f: 500, f1: 1800, q: .7 }),
  pulo: () => tom(300, .16, { tipo: 'triangle', vol: .16, f1: 620 }),
  sino: () => { for (const [m, v] of [[1, .3], [2.0, .18], [2.76, .14], [5.4, .08], [8.9, .04]]) tom(392 * m, 2.6 / Math.sqrt(m), { vol: v, atk: .003 }) },
  tocha: () => { chiado(.5, { vol: .28, f: 500, f1: 2400, q: .6 }); tom(160, .3, { tipo: 'sawtooth', vol: .1, f1: 320, fil: 900 }) },
  erro: () => { tom(196, .12, { tipo: 'square', vol: .12, fil: 1200 }); tom(155, .2, { tipo: 'square', vol: .12, t: .1, fil: 1200 }) },
  portal: () => { tom(220, .8, { vol: .2, f1: 880 }); tom(330, .8, { tipo: 'triangle', vol: .1, f1: 1320, t: .05 }); chiado(.8, { vol: .12, f: 800, f1: 5000, q: 2 }) },
  passo: () => chiado(.05, { vol: .05, f: 900, tipo: 'lowpass' }),
  salvo: () => tom(1320, .12, { vol: .05, f1: 1760 }),
}
// tocar('moeda'): efeito sonoro. Efeitos iguais nao se empilham em menos de alguns centesimos.
export function tocar(n, espaco = .05) { if (!C || C.state !== 'running' || !(cfg.som ?? 80) || !EF[n]) return; const t = C.currentTime; if (t - (ult[n] || -1) < espaco) return; ult[n] = t; try { EF[n]() } catch {} }
// ------------------------------------------------ musica: um sequenciador pequeno com frases que se repetem (A A B A)
const FAIXAS = {
  menu: { bpm: 84, esc: [0, 2, 4, 7, 9], tom: 60, ac: [[0, 4, 7], [9, 0, 4], [5, 9, 0], [7, 11, 2]], voz: 'triangle', dens: .55, eco: .5 },
  vila: { bpm: 100, esc: [0, 2, 4, 7, 9], tom: 62, ac: [[0, 4, 7], [7, 11, 2], [9, 0, 4], [5, 9, 0]], voz: 'triangle', dens: .7, eco: .35, bat: 1 },
  mundo: { bpm: 108, esc: [0, 2, 3, 5, 7, 9, 10], tom: 57, ac: [[0, 3, 7], [10, 2, 5], [5, 9, 0], [7, 10, 2]], voz: 'triangle', dens: .65, eco: .4, bat: 1 },
  dungeon: { bpm: 72, esc: [0, 2, 3, 7, 8], tom: 57, ac: [[0, 3, 7], [8, 0, 3], [5, 8, 0], [7, 10, 2]], voz: 'sine', dens: .4, eco: .7, grave: 1 },
  chefe: { bpm: 138, esc: [0, 2, 3, 5, 7, 8, 10], tom: 50, ac: [[0, 3, 7], [0, 3, 7], [8, 0, 3], [10, 2, 5]], voz: 'sawtooth', dens: .85, eco: .2, bat: 2, pulso: 1 },
}
const sorte = s => { let a = s | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const frases = {}
function frase(nome, k) { const ch = nome + k; if (frases[ch]) return frases[ch]; const F = FAIXAS[nome], r = sorte(nome.length * 97 + k * 31 + 5), l = []; let g = 4 + Math.floor(r() * 3); for (let i = 0; i < 16; i++) { const forte = i % 4 === 0; if (r() < (forte ? .95 : F.dens * .6)) { g = Math.max(0, Math.min(F.esc.length * 2 - 1, g + Math.round((r() - .5) * 4))); l.push([i, g, r() < .3 ? 2 : 1]) } } return frases[ch] = l }
function nota(F, t, n, dur, vol, tipo = F.voz, fil) { const o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.value = NOTA(n); env(g, t, vol, .012, dur); let s = o; if (fil || tipo === 'sawtooth') { const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fil || 1500; o.connect(b); s = b } s.connect(g); g.connect(bMu); if (F.eco) { const e = C.createGain(); e.gain.value = F.eco * .5; g.connect(e); e.connect(eco) } o.start(t); o.stop(t + dur + .05) }
function batida(t, forte) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = rz; b.type = forte ? 'lowpass' : 'highpass'; b.frequency.value = forte ? 220 : 6000; env(g, t, forte ? .5 : .06, .002, forte ? .16 : .05); s.connect(b); b.connect(g); g.connect(bMu); s.start(t, Math.random()); s.stop(t + .2) }
function agenda() {
  if (!C || C.state !== 'running') return; if (quer !== faixa) { faixa = quer; passo = 0; prox = C.currentTime + .15 } const F = FAIXAS[faixa]; if (!F || !(cfg.musica ?? 60)) { prox = C.currentTime + .2; return } const d = 60 / F.bpm / 4
  while (prox < C.currentTime + .35) {
    const i = passo % 16, bar = Math.floor(passo / 16), ac = F.ac[bar % 4], parte = [0, 0, 1, 0][Math.floor(bar / 2) % 4], esc = F.esc, N = g => F.tom + 12 + esc[g % esc.length] + 12 * Math.floor(g / esc.length)
    if (i === 0) { for (const n of ac) nota(F, prox, F.tom - 12 + n + (n < ac[0] ? 12 : 0), d * 15, F.grave ? .1 : .07, 'sine'); nota(F, prox, F.tom - 24 + ac[0], d * 14, F.grave ? .22 : .15, 'triangle', 500) }
    if (F.pulso && i % 2 === 0) nota(F, prox, F.tom - 12 + ac[0], d * 1.6, .13, 'sawtooth', 700); else if (!F.grave && !F.pulso && (i === 8 || i === 12)) nota(F, prox, F.tom - 12 + ac[i === 8 ? 2 : 1], d * 3, .1, 'triangle', 600)
    for (const [p, g, n] of frase(faixa, parte + (bar % 2) * 2)) if (p === i) nota(F, prox, N(g), d * n * 2.6, F.pulso ? .09 : .13)
    if (F.bat) { if (i % 8 === 0) batida(prox, 1); if (F.bat > 1 ? i % 2 === 0 : i % 4 === 2) batida(prox, 0) }
    prox += d * (i % 2 ? .94 : 1.06); passo++
  }
}
// musica('vila'): troca a faixa de fundo (menu, vila, mundo, dungeon, chefe)
export function musica(n) { quer = n }
export const somLigado = () => !!C
export function iniciar() {
  const acorda = () => { try { if (!C) { liga(); relogio = setInterval(agenda, 90) } if (C.state === 'suspended' && !document.hidden) C.resume() } catch {} }
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, acorda, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (!C) return; document.hidden ? C.suspend() : C.resume() })
  addEventListener('pointerdown', e => { const b = e.target.closest?.('button,.slot,[role=button]'); if (b && !b.closest('#acoes') && !b.disabled) tocar(b.classList?.contains('bt') ? 'abre' : 'clique') }, { capture: true, passive: true })
}
export const __teste = { agenda, FAIXAS, EF }
