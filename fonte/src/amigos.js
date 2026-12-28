// Amigos: cada conta tem um codigo de amigo e um "cartao" publico (nome do heroi, nivel, partida aberta, visto por ultimo).
// So le o cartao quem sabe o codigo. A lista de amigos fica nos dados privados da conta.
import { conta } from './conta.js'
const CH = 'rpgcoop.social', LET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', FRESCO = 150000
let S = { uid: '', cod: '', lista: [] }; try { Object.assign(S, JSON.parse(localStorage.getItem(CH)) || {}) } catch {}
const grava = () => { try { localStorage.setItem(CH, JSON.stringify(S)) } catch {} }, limpa = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6)
let pronto = null, deQuem = ''
const erro = e => e?.code === 'permission-denied' ? 'Os amigos ainda não foram liberados no servidor do jogo.' : typeof e === 'string' ? e : navigator.onLine === false ? 'Sem internet.' : 'Não deu certo agora. Tente de novo.'
async function preparar() {
  const u = conta.usuario, n = u && await conta.nuvem(); if (!n) throw 'Entre na sua conta para usar os amigos.'
  if (S.uid !== u.uid) { S = { uid: u.uid, cod: '', lista: [] }; pronto = null }
  if (!pronto || deQuem !== u.uid) { deQuem = u.uid; pronto = (async () => {
    const r = await n.social(); if (r) { if (r.cod) S.cod = r.cod; for (const a of r.lista || []) if (a?.cod && !S.lista.some(x => x.cod === a.cod)) S.lista.push({ cod: a.cod, nome: a.nome || '' }) }
    if (!S.cod) for (let i = 0; i < 8 && !S.cod; i++) { const c = Array.from({ length: 6 }, () => LET[Math.floor(Math.random() * LET.length)]).join(''); if (!await n.cartao(c)) { await n.cartaoGravar(c, { nome: u.nome, nivel: 0, sala: '', visto: Date.now() }); S.cod = c } }
    grava(); await n.socialGravar({ cod: S.cod, lista: S.lista })
  })().catch(e => { pronto = null; throw e }) }
  await pronto; return n
}
const guardar = async n => { grava(); await n.socialGravar({ cod: S.cod, lista: S.lista }) }
export const amigos = {
  get cod() { return S.uid === conta.usuario?.uid ? S.cod : '' }, get lista() { return S.lista }, erro, limpa,
  abrir: async () => { await preparar(); return S.cod },
  // avisa que estou jogando (ou que sai): chamado ao entrar, a cada minuto e ao sair
  async pulso(d) { try { if (!conta.usuario) return false; const n = await preparar(); await n.cartaoGravar(S.cod, { nome: String(d.nome || '').slice(0, 16), nivel: d.nivel | 0, sala: d.sala || '', visto: Date.now() }); return true } catch { return false } },
  async adicionar(c) { const cod = limpa(c), n = await preparar(); if (cod.length < 6) throw 'O código de amigo tem 6 letras ou números.'; if (cod === S.cod) throw 'Esse é o seu próprio código.'; const k = await n.cartao(cod); if (!k) throw 'Não achei ninguém com esse código.'; const ja = S.lista.find(a => a.cod === cod); if (ja) ja.nome = k.nome || ja.nome; else S.lista.push({ cod, nome: k.nome || 'Amigo' }); await guardar(n); return { nome: k.nome || 'Amigo', novo: !ja } },
  async remover(cod) { const n = await preparar(); S.lista = S.lista.filter(a => a.cod !== cod); await guardar(n) },
  async ver() { const n = await preparar(), ag = Date.now(); const l = await Promise.all(S.lista.map(async a => { const k = await n.cartao(a.cod).catch(() => null); if (k?.nome) a.nome = k.nome; const on = !!k && ag - (k.visto || 0) < FRESCO && !!k.sala; return { cod: a.cod, nome: a.nome, nivel: k?.nivel || 0, sala: on ? k.sala : '', visto: k?.visto || 0, on } })); grava(); return l.sort((a, b) => b.on - a.on || b.visto - a.visto) },
}
