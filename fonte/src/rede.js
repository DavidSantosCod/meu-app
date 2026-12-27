// Conexao direta entre os aparelhos (WebRTC via PeerJS). O servidor publico so apresenta um ao outro.
import { Peer } from 'peerjs'
import { vozAnfitriao, vozConvidado, pedidoVoz, vozLigada, fecharVoz } from './voz.js'
const PRE = 'rpgcoop-david-', LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const q = new URLSearchParams(location.search)
const opc = q.get('peer') ? { host: q.get('peer').split(':')[0], port: +q.get('peer').split(':')[1], path: '/', config: { iceServers: [] } } : undefined
const novo = id => { const p = opc ? new Peer(id, opc) : new Peer(id); return p }
const ERROS = { 'peer-unavailable': 'Não achei partida com esse código.', network: 'Sem internet para conectar os aparelhos.', 'browser-incompatible': 'Este navegador não permite jogar em dupla.' }
export const erroRede = e => ERROS[e?.type] || 'Não foi possível conectar. Tente de novo.'

export function abrirSala(aoEntrar, aoMudar) {
  let peer, morta = false, codigo = ''; const cons = new Set()
  const iniciar = (tent = 0) => {
    codigo = codigo || Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join('')
    peer = novo(PRE + codigo)
    peer.on('open', () => aoMudar({ codigo }))
    peer.on('connection', c => { cons.add(c); c.on('open', () => vozLigada() && c.send({ t: 'voz' })); c.on('close', () => cons.delete(c)); aoEntrar(c) })
    vozAnfitriao(peer, () => cons.forEach(c => c.open && c.send({ t: 'voz' })))
    peer.on('disconnected', () => { if (!morta && !peer.destroyed) setTimeout(() => { try { peer.reconnect() } catch {} }, 2000) })
    peer.on('error', e => { if (e.type === 'unavailable-id' && tent < 5) { codigo = ''; peer.destroy(); iniciar(tent + 1) } else if (e.type !== 'peer-unavailable') { aoMudar({ erro: erroRede(e) }); if (!peer.open && !morta) { peer.destroy(); setTimeout(() => !morta && iniciar(0), 8000) } } })
  }
  iniciar()
  return { fechar() { morta = true; fecharVoz(); peer?.destroy() } }
}
export function entrarSala(codigo, { aberto, msg, fim }) {
  const peer = novo(); let c, ok = false, acabou = false
  const cair = t => { if (acabou) return; acabou = true; fecharVoz(); fim(t); peer.destroy() }
  const lim = setTimeout(() => !ok && cair('A partida não respondeu. Confira o código e se os dois estão com internet.'), 15000)
  peer.on('open', () => {
    c = peer.connect(PRE + codigo.toUpperCase().trim(), { reliable: true, serialization: 'json' })
    c.on('open', () => { ok = true; clearTimeout(lim); vozConvidado(peer, PRE + codigo.toUpperCase().trim()); aberto(m => c.open && c.send(m)) })
    c.on('data', m => m?.t === 'voz' ? pedidoVoz() : msg(m)); c.on('close', () => cair('A partida foi encerrada.'))
  })
  peer.on('error', e => { clearTimeout(lim); if (!ok) cair(erroRede(e)) })
  return { fechar() { acabou = true; clearTimeout(lim); fecharVoz(); peer.destroy() } }
}
