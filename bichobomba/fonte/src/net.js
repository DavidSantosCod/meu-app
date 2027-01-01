// Conexao direta entre aparelhos (WebRTC via PeerJS). O servidor publico so apresenta um ao outro; na mesma rede, o trafego fica na rede.
import { Peer } from 'peerjs'
const PRE = 'bichobomba-', LET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', q = new URLSearchParams(location.search), loc = q.get('peer')
const opc = loc ? { host: loc.split(':')[0], port: +loc.split(':')[1], path: '/', config: { iceServers: [] } } : undefined, novo = id => id ? new Peer(id, opc) : new Peer(opc)
const ERR = { 'peer-unavailable': 'Não achei sala com esse código.', network: 'Sem internet para conectar.', 'browser-incompatible': 'Este navegador não permite jogar em rede.' }, erro = e => ERR[e?.type] || 'Não foi possível conectar. Tente de novo.'
export function abrir({ codigo: pronto, erro: deu, entra, msg, sai }) {
  let p, fim = 0, cod = ''; const C = new Map()
  const vai = n => { cod ||= Array.from({ length: 4 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''); p = novo(PRE + cod); p.on('open', () => pronto(cod))
    p.on('connection', c => { c.on('open', () => { C.set(c.peer, c); entra(c.peer) }); c.on('data', m => msg(c.peer, m)); c.on('close', () => { if (C.get(c.peer) === c) { C.delete(c.peer); sai(c.peer) } }) })
    p.on('disconnected', () => { if (!fim && !p.destroyed) setTimeout(() => { try { p.reconnect() } catch {} }, 2000) })
    p.on('error', e => { if (e.type === 'unavailable-id' && n < 5) { cod = ''; p.destroy(); vai(n + 1) } else if (e.type !== 'peer-unavailable') { deu(erro(e)); if (!p.open && !fim) { p.destroy(); setTimeout(() => !fim && vai(0), 8000) } } }) }
  vai(0); const ult = new Map(), vig = setInterval(() => { for (const [id, c] of C) { const s = c.peerConnection?.iceConnectionState; if (s === 'failed' || s === 'closed' || s === 'disconnected') { const n = (ult.get(id) || 0) + 1; ult.set(id, n); if (n > 3) { ult.delete(id); C.delete(id); try { c.close() } catch {} sai(id) } } else ult.delete(id) } }, 2000)
  return { manda(id, m) { const c = C.get(id); if (c?.open) c.send(m) }, todos(m, menos) { for (const [id, c] of C) if (id !== menos && c.open) c.send(m) }, tira(id) { const c = C.get(id); C.delete(id); setTimeout(() => c?.close(), 300) }, fechar() { fim = 1; clearInterval(vig); p?.destroy() } }
}
export function entrar(cod, { abriu, msg, caiu }) {
  const p = novo(); let c, ok = 0, fim = 0; const cai = t => { if (fim) return; fim = 1; clearTimeout(lim); p.destroy(); caiu(t) }, lim = setTimeout(() => !ok && cai('A sala não respondeu. Confira o código e a internet.'), 15000)
  p.on('open', id => { c = p.connect(PRE + cod.toUpperCase().trim(), { reliable: true, serialization: 'json' }); c.on('open', () => { ok = 1; clearTimeout(lim); abriu(id) }); c.on('data', msg); c.on('close', () => cai('A sala foi encerrada.')) }); p.on('error', e => { if (!ok) cai(erro(e)) })
  return { manda(m) { if (c?.open) c.send(m) }, fechar() { fim = 1; clearTimeout(lim); p.destroy() } }
}
