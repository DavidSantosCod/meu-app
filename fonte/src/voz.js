// Conversa por voz pela mesma ligacao direta do jogo (WebRTC). Quem criou a partida junta as vozes, entao todos se ouvem.
// A ligacao de voz so e aberta quando alguem liga o microfone; quem so escuta nao precisa dar permissao de microfone.
import { cfg, quandoCfg } from './cfg.js'
export const voz = { mic: false, ativa: false, falando: false, ouvindo: false, erro: '' }
const lig = new Map(); let C, mic, micNo, micAn, peer, host, avisar, anfitriao = false, rel, mudou = () => {}, chegou = () => {}
export const aoMudarVoz = (f, g) => { mudou = f; chegou = g || chegou }
const ctx = () => { C = C || new (window.AudioContext || window.webkitAudioContext)(); if (C.state === 'suspended') C.resume().catch(() => {}); return C }
const nivel = an => { if (!an) return 0; const b = new Uint8Array(an.fftSize); an.getByteTimeDomainData(b); let m = 0; for (const v of b) m = Math.max(m, Math.abs(v - 128)); return m }
function medir() { const f = voz.mic && nivel(micAn) > 9; let o = false; for (const l of lig.values()) if (nivel(l.an) > 5) o = true; if (f !== voz.falando || o !== voz.ouvindo) { voz.falando = f; voz.ouvindo = o; mudou() } }
function ativar() { if (!voz.ativa) { voz.ativa = true; chegou() } rel = rel || setInterval(medir, 160); mudou() }
function tirar(id) { const l = lig.get(id); if (!l) return; lig.delete(id); try { l.src?.disconnect() } catch {} try { l.call?.close() } catch {} if (l.el) { l.el.pause(); l.el.srcObject = null } mudou() }
function nova(id) { tirar(id); const c = ctx(), l = { dest: c.createMediaStreamDestination() }; if (micNo) micNo.connect(l.dest); if (anfitriao) for (const o of lig.values()) o.src?.connect(l.dest); lig.set(id, l); return l }
function ouvir(id, l, call) {
  l.call = call
  call.on('stream', s => {
    if (l.src || lig.get(id) !== l) return; const c = ctx()
    // o elemento de audio toca a voz (assim o cancelamento de eco funciona); o WebAudio mede e repassa
    l.el = new Audio(); l.el.srcObject = s; l.el.volume = (cfg.voz ?? 100) / 100; l.el.play().catch(() => {})
    l.src = c.createMediaStreamSource(s); l.an = c.createAnalyser(); l.an.fftSize = 256; l.src.connect(l.an)
    if (anfitriao) for (const [k, o] of lig) if (k !== id) l.src.connect(o.dest)
    mudou()
  })
  call.on('close', () => lig.get(id) === l && tirar(id)); call.on('error', () => lig.get(id) === l && tirar(id))
}
// quem criou a partida: atende as chamadas de voz dos convidados
export function vozAnfitriao(p, av) { peer = p; avisar = av; anfitriao = true; p.on('call', call => { const l = nova(call.peer); call.answer(l.dest.stream); ouvir(call.peer, l, call); ativar(); avisar() }) }
export function vozConvidado(p, idHost) { peer = p; host = idHost; anfitriao = false }
function chamar() { if (anfitriao || !peer || !host || lig.has(host)) return; const l = nova(host), call = peer.call(host, l.dest.stream); if (!call) return lig.delete(host); ouvir(host, l, call) }
// o anfitriao avisou que a voz esta ligada na partida: o convidado abre a ligacao para escutar
export function pedidoVoz() { chamar(); ativar() }
export const vozLigada = () => voz.ativa && anfitriao
export const saiuVoz = id => tirar(id)
const ERROS = { NotAllowedError: 'O microfone está bloqueado. Libere o microfone para este site nas permissões do navegador.', NotFoundError: 'Não achei microfone neste aparelho.', NotReadableError: 'Outro aplicativo está usando o microfone.' }
export async function alternarMic() {
  voz.erro = ''
  if (mic) { mic.getTracks().forEach(t => t.stop()); try { micNo.disconnect() } catch {} mic = micNo = micAn = null; voz.mic = voz.falando = false; mudou(); return false }
  if (!navigator.mediaDevices?.getUserMedia) { voz.erro = 'Este navegador não permite usar o microfone.'; mudou(); return false }
  try { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false }) } catch (e) { mic = null; voz.erro = ERROS[e?.name] || 'Não consegui ligar o microfone.'; mudou(); return false }
  const c = ctx(); micNo = c.createMediaStreamSource(mic); micAn = c.createAnalyser(); micAn.fftSize = 256; micNo.connect(micAn); for (const l of lig.values()) micNo.connect(l.dest)
  voz.mic = true; ativar(); if (anfitriao) avisar?.(); else chamar(); return true
}
export const vozGente = () => lig.size
export function fecharVoz() { for (const id of [...lig.keys()]) tirar(id); if (mic) { mic.getTracks().forEach(t => t.stop()); try { micNo.disconnect() } catch {} } mic = micNo = micAn = peer = host = avisar = null; clearInterval(rel); rel = 0; Object.assign(voz, { mic: false, ativa: false, falando: false, ouvindo: false, erro: '' }); mudou() }
quandoCfg(() => { for (const l of lig.values()) if (l.el) l.el.volume = (cfg.voz ?? 100) / 100 })
