// Som: musicas e efeitos gravados em site/s, mais alguns efeitos feitos na hora pelo navegador (magia, sino, portal).
import { cfg, quandoCfg } from './cfg.js'
let C = null, saida, bEf, bMu, rz = null, ult = {}, faixa = '', quer = 'menu', relogio = null, eco
const NOTA = n => 440 * 2 ** ((n - 69) / 12)
// liga(ctx): prepara os canais. No jogo o contexto nasce no primeiro toque; no teste recebe um contexto offline.
export function liga(ctx) {
  C = ctx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); const cp = C.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; cp.connect(C.destination); saida = C.createGain(); saida.gain.value = .9; saida.connect(cp)
  bEf = C.createGain(); bMu = C.createGain(); bEf.connect(saida); bMu.connect(saida); eco = C.createDelay(1); eco.delayTime.value = .31; const re = C.createGain(); re.gain.value = .32; const fl = C.createBiquadFilter(); fl.frequency.value = 1800; eco.connect(fl); fl.connect(re); re.connect(eco); re.connect(bMu)
  const n = C.sampleRate * 1.5; rz = C.createBuffer(1, n, C.sampleRate); const d = rz.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; volumes(); return C
}
const volumes = () => { if (!C) return; bEf.gain.value = (cfg.som ?? 80) / 100 * 2.4; bMu.gain.setTargetAtTime((cfg.musica ?? 60) / 100 * .55, C.currentTime, .2) }; quandoCfg(volumes)
function env(g, t, vol, atk, dur) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + dur) }
// tom: uma nota. f1: desliza ate essa frequencia.
function tom(f, dur, { tipo = 'sine', vol = .3, f1, atk = .005, t = 0, para = bEf, fil } = {}) { const q = C.currentTime + t, o = C.createOscillator(), g = C.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, q); if (f1) o.frequency.exponentialRampToValueAtTime(f1, q + dur); env(g, q, vol, atk, dur); if (fil) { const b = C.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = fil; o.connect(b); b.connect(g) } else o.connect(g); g.connect(para); o.start(q); o.stop(q + dur + .03); return g }
// chiado: ruido filtrado (vento, corte, pancada)
function chiado(dur, { vol = .3, f = 1200, f1, q = 1, tipo = 'bandpass', atk = .004, t = 0, para = bEf } = {}) { const w = C.currentTime + t, s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = rz; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f, w); if (f1) b.frequency.exponentialRampToValueAtTime(f1, w + dur); env(g, w, vol * 3.2, atk, dur); s.connect(b); b.connect(g); g.connect(para); s.start(w, Math.random()); s.stop(w + dur + .03) }
const arp = (ns, d, o = {}) => ns.forEach((n, i) => tom(NOTA(n), o.dur || d * 2.2, { tipo: 'triangle', vol: .22, ...o, t: (o.t || 0) + i * d }))
// ------------------------------------------------ sons gravados (pacotes RPG Audio e Interface Sounds do Kenney, CC0) em site/s
const ARQ = 'knifeSlice knifeSlice2 chop drawKnife1 drawKnife2 drawKnife3 handleCoins handleCoins2 handleSmallLeather handleSmallLeather2 dropLeather cloth1 cloth2 cloth3 cloth4 clothBelt beltHandle1 doorOpen_1 doorOpen_2 doorClose_1 creak1 metalLatch metalClick metalPot1 metalPot2 metalPot3 bookOpen bookClose bookFlip1 bookFlip2 footstep00 footstep01 footstep02 footstep03 footstep04 footstep05 u_click_001 u_click_003 u_select_001 u_select_005 u_open_001 u_close_001 u_confirmation_001 u_confirmation_002 u_confirmation_003 u_error_004 u_glass_001 u_glass_005 u_bong_001 u_drop_002 u_switch_003 u_pluck_001 u_maximize_006 u_question_001 impacto_marreta impacto_raio'.split(' '), BUF = {}
function baixar() { lerMeu(); for (const n of ARQ) fetch(`s/${n}.mp3`).then(r => r.arrayBuffer()).then(a => C.decodeAudioData(a)).then(b => { BUF[n] = b }).catch(() => {}) }
// am: toca um som gravado (um dos nomes, sorteado), com volume, velocidade (taxa) e pequena variacao para nao soar repetido
function am(nomes, { vol = .6, taxa = 1, varia = .08, t = 0, fil, ini = 0, dur } = {}) { const l = [].concat(nomes), b = typeof l[0] === 'string' ? BUF[l[Math.floor(Math.random() * l.length)]] : l[0]; if (!b) return false; const s = C.createBufferSource(), g = C.createGain(); s.buffer = b; s.playbackRate.value = taxa * (1 + (Math.random() * 2 - 1) * varia); g.gain.value = vol * .42; if (fil) { const f = C.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = fil; s.connect(f); f.connect(g) } else s.connect(g); g.connect(bEf); const t0 = C.currentTime + t; if (dur) { g.gain.setValueAtTime(g.gain.value, t0 + dur * .5); g.gain.linearRampToValueAtTime(0, t0 + dur); s.start(t0, ini, dur * 1.2) } else s.start(t0, ini); return true }
// som escolhido pela pessoa (fica so no aparelho dela)
let meu = null; const CM = 'eldoria_som_carga'
export const temSomMeu = () => { try { return !!localStorage.getItem(CM) } catch { return false } }
async function lerMeu() { try { const v = localStorage.getItem(CM); meu = v && C ? await C.decodeAudioData(await (await fetch(v)).arrayBuffer()) : null } catch { meu = null } }
export async function somMeu(f) {
  if (!f) { try { localStorage.removeItem(CM) } catch {} meu = null; return '' } if (f.size > 700e3) return 'Escolha um arquivo de até 700 KB.'
  try { const u = await new Promise((k, r) => { const l = new FileReader(); l.onload = () => k(l.result); l.onerror = r; l.readAsDataURL(f) }), C2 = C || liga(); meu = await C2.decodeAudioData(await f.arrayBuffer()); localStorage.setItem(CM, u); return '' } catch { return 'Não consegui ler esse arquivo de som.' }
}
const EF = {
  clique: () => am(['u_click_001', 'u_click_003'], { vol: .5 }),
  abre: () => am('u_select_001', { vol: .55 }),
  janela: () => am(['bookOpen', 'bookFlip1', 'bookFlip2'], { vol: .7 }),
  fecha: () => am('bookClose', { vol: .6 }),
  golpe: () => {}, // sem corte no ar: quem soa e o acerto
  flecha: () => { am('cloth3', { vol: .6, taxa: 1.9 }); chiado(.18, { vol: .16, f: 3800, f1: 1100, q: 2.5 }); tom(240, .07, { tipo: 'triangle', vol: .12, f1: 120 }) },
  magia: () => { tom(520, .3, { tipo: 'sine', vol: .16, f1: 1500 }); tom(783, .26, { tipo: 'triangle', vol: .08, f1: 2100, t: .03 }); tom(1046, .5, { vol: .05, t: .12 }); chiado(.32, { vol: .05, f: 4200, q: 3 }); am('u_glass_005', { vol: .25, taxa: 1.4, t: .05 }) },
  hab: () => { am(['drawKnife1', 'drawKnife2', 'drawKnife3'], { vol: .7 }); chiado(.3, { vol: .14, f: 400, f1: 2400, q: .8 }); tom(150, .3, { tipo: 'sawtooth', vol: .1, f1: 420, fil: 1200 }) },
  // carga de alma: descarga de raio (sons/impacto.py, sintetizada do zero)
  carga: () => {
    if (meu) { const s = C.createBufferSource(), g = C.createGain(); s.buffer = meu; let p = meu.pico; if (!p) { p = .01; for (const v of meu.getChannelData(0)) p = Math.max(p, Math.abs(v)); meu.pico = p } g.gain.value = Math.min(3, .17 / p); s.connect(g); g.connect(bEf); s.start(C.currentTime, 0, 2.5); return }
    am('impacto_raio', { vol: .29, varia: .04 })
  },
  acerto: () => am('impacto_marreta', { vol: .17, varia: .12 }),
  critico: () => { am('impacto_marreta', { vol: .27, taxa: .86 }); am('metalClick', { vol: .3, taxa: 1.2 }); tom(1500, .16, { tipo: 'triangle', vol: .1, f1: 2500 }) },
  dor: () => { am('dropLeather', { vol: .9, taxa: .8 }); tom(220, .2, { tipo: 'sawtooth', vol: .16, f1: 95, fil: 1000 }) },
  morreu: () => { am('cloth2', { vol: .6, taxa: .8 }); am('u_drop_002', { vol: .5, taxa: .7 }); tom(380, .18, { tipo: 'triangle', vol: .12, f1: 80 }) },
  chefe: () => { tom(90, 1.1, { tipo: 'sawtooth', vol: .4, f1: 38, fil: 700 }); chiado(1, { vol: .1, f: 300, f1: 90, tipo: 'lowpass' }); am('metalPot3', { vol: .8, taxa: .5 }); arp([62, 65, 69, 74, 77], .09, { t: .5, vol: .2 }) },
  moeda: () => am(['handleCoins', 'handleCoins2'], { vol: .75, taxa: 1.15 }),
  item: () => { am(['handleSmallLeather', 'handleSmallLeather2'], { vol: .8 }); am('u_pluck_001', { vol: .35, t: .08 }) },
  raro: () => { am('clothBelt', { vol: .7 }); am('u_confirmation_002', { vol: .6, t: .05 }); arp([76, 79, 84, 88], .07, { vol: .1, t: .1 }) },
  nivel: () => { am('u_confirmation_001', { vol: .7 }); arp([60, 64, 67, 72, 76, 79, 84], .075, { vol: .2, dur: .5, t: .05 }); tom(NOTA(48), .9, { tipo: 'triangle', vol: .18, t: .1 }) },
  segredo: () => { am('u_confirmation_003', { vol: .7 }); arp([67, 66, 63, 57, 56, 64, 68, 72], .1, { vol: .15, tipo: 'sine', dur: .45, t: .1 }) },
  bau: () => { am('metalLatch', { vol: .8 }); am(['doorOpen_1', 'creak1'], { vol: .7, t: .12 }); am('handleCoins', { vol: .6, t: .55 }) },
  pocao: () => { am('u_glass_001', { vol: .6 }); for (let i = 0; i < 3; i++) tom(300 + i * 90, .09, { vol: .14, f1: 520 + i * 90, t: .1 + i * .1 }) },
  esquiva: () => { am(['cloth1', 'cloth4'], { vol: .8, taxa: 1.2 }); chiado(.2, { vol: .08, f: 500, f1: 1600, q: .7 }) },
  pulo: () => am('cloth3', { vol: .55, taxa: 1.35 }),
  cai: () => am(['footstep02', 'footstep04'], { vol: .8, taxa: .75 }),
  passo: () => am(['footstep00', 'footstep01', 'footstep02', 'footstep03', 'footstep04', 'footstep05'], { vol: .28, varia: .12 }),
  sino: () => { am('metalPot2', { vol: .5, taxa: .6 }); for (const [m, v] of [[1, .3], [2.0, .18], [2.76, .14], [5.4, .08], [8.9, .04]]) tom(392 * m, 2.6 / Math.sqrt(m), { vol: v, atk: .003 }) },
  tocha: () => { chiado(.5, { vol: .12, f: 500, f1: 2400, q: .6 }); am('cloth2', { vol: .5, taxa: .7 }); tom(160, .3, { tipo: 'sawtooth', vol: .08, f1: 320, fil: 900 }) },
  forja: () => { am(['metalPot1', 'metalPot2', 'metalPot3'], { vol: .8 }); am('metalClick', { vol: .6, t: .18 }) },
  erro: () => am('u_error_004', { vol: .55 }),
  porta: () => am(['doorOpen_2', 'doorClose_1'], { vol: .7 }),
  portal: () => { am('doorOpen_2', { vol: .6, taxa: .8 }); tom(220, .8, { vol: .14, f1: 880 }); tom(330, .8, { tipo: 'triangle', vol: .07, f1: 1320, t: .05 }); chiado(.8, { vol: .05, f: 800, f1: 5000, q: 2 }) },
  aviso: () => am('u_question_001', { vol: .4 }),
}
// pancada em cada monstro: as do mesmo golpe saem em sequencia bem rapida (uns 40 ms), cada uma com altura propria. carga = estouro de alma junto
const PASSO = .042, lote = { t: -1, n: 0 }
export function pancada({ carga = 0, crit = 0, dele = 0, so = 0 } = {}) { // devolve o atraso, para o clarao sair junto
  if (!C || C.state !== 'running' || !(cfg.som ?? 80)) return 0; const t = C.currentTime; if (t - lote.t > .14 || t < lote.t) { lote.t = t; lote.n = 0 } const k = lote.n++, at = Math.max(0, lote.t + k * PASSO - t); if (k > 9) return at
  const q = .9 ** k * (dele ? .5 : 1) * (so ? .5 : 1), alt = 1 + [0, .1, -.08, .16, -.12, .05][k % 6]; try {
    if (!so) am('impacto_marreta', { vol: (crit ? .27 : .18) * q, taxa: alt * (crit ? .86 : 1), t: at }); if (crit) am('metalClick', { vol: .3 * q, taxa: 1.2, t: at })
    if (carga) am(meu || 'impacto_raio', { vol: (meu ? .5 : .2) * q * (carga > 1 ? 1.2 : 1), taxa: alt * (carga > 1 ? .88 : 1.06), t: at, ini: meu ? 0 : .13, dur: .4 })
  } catch {} return at
}
// tocar('moeda'): efeito sonoro. Efeitos iguais nao se empilham em menos de alguns centesimos.
export function tocar(n, espaco = .05) { if (!C || C.state !== 'running' || !(cfg.som ?? 80) || !EF[n]) return; const t = C.currentTime; if (t - (ult[n] || -1) < espaco) return; ult[n] = t; try { EF[n]() } catch {} }
// ------------------------------------------------ musica de fundo: faixas em site/s (as mesmas do Ecos de um Chamado), com troca suave
const FAIXAS = { menu: .62, vila: 1.45, mundo: .42, dungeon: 1.5, chefe: .36 }, tocando = {}
function agenda() {
  if (!C || C.state !== 'running' || quer === faixa) return; const t = C.currentTime, sai = tocando[faixa]; faixa = quer
  if (sai) { sai.g.gain.cancelScheduledValues(t); sai.g.gain.setTargetAtTime(0, t, .5); const a = sai.a; setTimeout(() => { if (tocando[faixa]?.a !== a) a.pause() }, 2500) }
  if (!FAIXAS[faixa]) return; let e = tocando[faixa]; if (!e) { const a = new Audio(`s/m_${faixa}.mp3`); a.loop = true; a.preload = 'auto'; const g = C.createGain(); g.gain.value = 0; C.createMediaElementSource(a).connect(g); g.connect(bMu); e = tocando[faixa] = { a, g } }
  if (faixa === 'chefe') e.a.currentTime = 0; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(FAIXAS[faixa], t + .3, .9); e.a.play().catch(() => { faixa = '' })
}
// musica('vila'): troca a faixa de fundo (menu, vila, mundo, dungeon, chefe)
export function musica(n) { quer = n }
export const somLigado = () => !!C
export function iniciar() {
  const acorda = () => { try { if (!C) { liga(); baixar(); relogio = setInterval(agenda, 200) } if (C.state === 'suspended' && !document.hidden) C.resume() } catch {} }
  for (const e of ['pointerdown', 'keydown', 'touchend']) addEventListener(e, acorda, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (!C) return; document.hidden ? C.suspend() : C.resume(); for (const e of Object.values(tocando)) document.hidden ? e.a.pause() : e === tocando[faixa] && e.a.play().catch(() => {}) })
  addEventListener('pointerdown', e => { const b = e.target.closest?.('button,.slot,[role=button]'); if (b && !b.closest('#acoes') && b.id !== 'b-acao' && !b.disabled) tocar(b.closest('#cantos') ? 'janela' : b.classList?.contains('bt') ? 'abre' : 'clique') }, { capture: true, passive: true })
}
export const __som = { BUF, tocando, get faixa() { return faixa }, get C() { return C } }
