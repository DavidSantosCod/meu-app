// Grana e sets do jogador. Fica no aparelho e, com conta, tambem na nuvem (src/nuvem.js).
// Para juntar dois aparelhos sem perder nem dobrar nada: o ganho e contado por aparelho (vale o maior de cada um),
// as pecas compradas sao a uniao das duas listas, e a grana e sempre ganho total - preco do que foi comprado.
import { PECAS, limpaEq } from './dados.js'
const CH = 'bb_conta', novoAp = () => Math.random().toString(36).slice(2, 10)
const norm = c => ({ ap: c?.ap || novoAp(), ganho: c?.ganho && typeof c.ganho === 'object' ? c.ganho : { ini: 500 }, tem: [...new Set((c?.tem || []).filter(i => PECAS[i]))], eq: limpaEq(c?.eq), mod: c?.mod | 0 })
let C = norm((() => { try { return JSON.parse(localStorage[CH]) } catch { return null } })()), usuario = null, mod = null, est = '', relogio = 0, indo = false, denovo = false; const ouv = new Set()
const grava = () => { try { localStorage[CH] = JSON.stringify(C) } catch {} }, avisa = () => ouv.forEach(f => { try { f() } catch {} })
const carregar = () => mod ||= import(/* @vite-ignore */ new URL('nuvem.js?v=' + VER, import.meta.url).href).then(m => m.nuvem).catch(e => { mod = null; throw e })
export function juntar(a, b) { if (!b) return a; const ganho = { ...a.ganho }; for (const [k, v] of Object.entries(b.ganho || {})) ganho[k] = Math.max(ganho[k] || 0, v | 0); const n = (b.mod | 0) > (a.mod | 0) ? b : a, tem = [...new Set([...a.tem, ...(b.tem || [])].filter(i => PECAS[i]))]; return { ap: a.ap, ganho, tem, eq: limpaEq(n.eq).map(v => tem.includes(v) ? v : -1), mod: Math.max(a.mod | 0, b.mod | 0) } }
async function sincroniza() { if (!usuario) return; if (indo) { denovo = true; return } indo = true; est = 'indo'; avisa()
  try { const n = await carregar(), r = await n.ler(); C = juntar(C, r && norm({ ...r, ap: C.ap })); grava(); await n.gravar({ ganho: C.ganho, tem: C.tem, eq: C.eq, mod: C.mod }); est = 'ok' } catch (e) { console.warn('nuvem', e?.code || e); est = 'erro' }
  indo = false; avisa(); if (denovo) { denovo = false; sincroniza() } }
const mudou = () => { C.mod = Date.now(); grava(); avisa(); clearTimeout(relogio); if (usuario) relogio = setTimeout(sincroniza, 1500) }
const ERROS = { 'auth/invalid-credential': 'E-mail ou senha não conferem.', 'auth/wrong-password': 'E-mail ou senha não conferem.', 'auth/user-not-found': 'E-mail ou senha não conferem.', 'auth/invalid-email': 'Esse e-mail não parece certo.', 'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Use Entrar.', 'auth/weak-password': 'A senha precisa de pelo menos 6 letras ou números.', 'auth/popup-closed-by-user': 'A janela do Google foi fechada.', 'auth/popup-blocked': 'O navegador bloqueou a janela do Google.', 'auth/network-request-failed': 'Sem internet agora.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco.' }
const entrou = u => { usuario = u; avisa(); return sincroniza() }
export const conta = {
  get grana() { return Math.max(0, Object.values(C.ganho).reduce((a, b) => a + (b | 0), 0) - C.tem.reduce((a, i) => a + PECAS[i].preco, 0)) },
  get eq() { return C.eq.slice() }, get usuario() { return usuario }, get estado() { return est },
  tem: i => C.tem.includes(i),
  comprar(i) { const p = PECAS[i]; if (!p || C.tem.includes(i) || conta.grana < p.preco) return false; C.tem.push(i); C.eq[p.l] = i; mudou(); return true },
  vestir(l, i) { if (i >= 0 && (!C.tem.includes(i) || PECAS[i].l !== l)) return; C.eq[l] = i; mudou() },
  ganhar(n) { n = Math.max(0, Math.min(5000, n | 0)); C.ganho[C.ap] = (C.ganho[C.ap] | 0) + n; mudou(); return n },
  aoMudar: f => { ouv.add(f); return () => ouv.delete(f) }, erro: e => ERROS[e?.code] || 'Não deu certo agora. Tente de novo.',
  async inicia() { try { if (!localStorage.bb_tem_conta) return; usuario = await (await carregar()).usuario(); if (usuario) { avisa(); sincroniza() } } catch {} },
  async google() { const u = await (await carregar()).google(); localStorage.bb_tem_conta = 1; await entrou(u) },
  async email(e, s, nova) { const n = await carregar(), u = await (nova ? n.criar(e, s) : n.entrar(e, s)); localStorage.bb_tem_conta = 1; await entrou(u) },
  async esqueci(e) { await (await carregar()).esqueci(e) },
  async sair() { clearTimeout(relogio); try { await sincroniza(); await (await carregar()).sair() } catch {} usuario = null; est = ''; delete localStorage.bb_tem_conta; avisa() },
  sincroniza,
}
