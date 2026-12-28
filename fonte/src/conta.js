// Conta: entrar com Google ou e-mail, guardar os herois na nuvem e juntar com os deste aparelho.
// O Firebase fica em outro pacote (nuvem.js), baixado so quando a pessoa usa conta.
const CH = 'rpgcoop.conta', ler = () => { try { return localStorage.getItem(CH) } catch { return null } }, por = v => { try { localStorage.setItem(CH, v) } catch {} }
const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild }, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
let mod = null, usuario = null, L = null, ocupado = false, de_novo = false, sujo = null, ultimoEnvio = 0, est = { t: '', quando: 0 }; const ouv = new Set()
const carregar = () => mod ||= import(/* @vite-ignore */ new URL('nuvem.js?v=' + VER, import.meta.url).href).then(m => m.nuvem).catch(e => { mod = null; throw e })
const avisa = () => ouv.forEach(f => { try { f() } catch {} }), estado = t => { est = { t, quando: Date.now() }; avisa() }
// Junta os herois do aparelho com os da nuvem: vale o que mudou por ultimo. O heroi em jogo nunca e trocado no meio da partida.
export function fundir(loc, rem, emJogo, apag = {}) {
  // apag: { id: quando } dos herois apagados. A nuvem guarda uma marca no lugar do heroi, para ele nao voltar por outro aparelho.
  apag = { ...apag }; const mortos = rem.filter(r => r.apagado); rem = rem.filter(r => !r.apagado); const marcar = []
  for (const m of mortos) apag[m.id] = Math.max(apag[m.id] || 0, m.mod || 1)
  const vivo = h => { if (!apag[h.id]) return true; if (h.id === emJogo || (h.mod || 0) > apag[h.id]) { delete apag[h.id]; return true } return false }
  rem = rem.filter(r => { if (vivo(r)) return true; marcar.push({ id: r.id, apagado: 1, mod: apag[r.id] }); return false }); loc = loc.filter(vivo)
  const out = loc.slice(), R = new Map(rem.map(r => [r.id, r]))
  for (const r of rem) { const i = out.findIndex(h => h.id === r.id); if (i < 0) out.push(r); else if (out[i].id !== emJogo && (r.mod || 0) > (out[i].mod || 0)) out[i] = r }
  return { apag, marcar, herois: out, subir: out.filter(h => !h.visita && (!R.has(h.id) || (h.mod || 0) > (R.get(h.id).mod || 0))) }
}
async function sincronizar() {
  if (!usuario) return; if (ocupado) { de_novo = true; return } ocupado = true; estado('indo')
  try {
    const n = await carregar(), rem = (await n.baixar()).map(d => { try { const o = JSON.parse(d.d); return o.apagado ? o : L.atualizar(o) } catch { return null } }).filter(h => h && h.id), s = L.save
    for (const h of s.herois) if (!h.mod) h.mod = 1
    const f = fundir(s.herois, rem, L.emJogo(), s.apagados), id = s.h?.id, mudou = f.herois.length !== s.herois.length || f.herois.some((h, i) => h !== s.herois[i])
    s.apagados = f.apag; if (!mudou) s.gravar(); if (mudou) { s.herois = f.herois; const i = s.herois.findIndex(h => h.id === id); s.atual = i < 0 ? 0 : i; s.gravar(); L.mudou() }
    if (f.subir.length || f.marcar.length) await n.subir([...f.subir, ...f.marcar]); sujo = null; ultimoEnvio = Date.now(); estado('ok')
  } catch (e) { console.warn('nuvem', e?.code || e); estado('erro') }
  ocupado = false; if (de_novo) { de_novo = false; sincronizar() }
}
async function enviar() { if (!usuario || !sujo || ocupado) return; const h = sujo; sujo = null; ocupado = true; try { await (await carregar()).subir([h]); ultimoEnvio = Date.now(); estado('ok') } catch (e) { sujo ||= h; console.warn('nuvem', e?.code || e); estado('erro') } ocupado = false }
const ERROS = { 'auth/invalid-credential': 'E-mail ou senha não conferem.', 'auth/wrong-password': 'E-mail ou senha não conferem.', 'auth/user-not-found': 'E-mail ou senha não conferem.', 'auth/invalid-email': 'Esse e-mail não parece certo.', 'auth/missing-password': 'Digite a senha.', 'auth/weak-password': 'A senha precisa de pelo menos 6 letras ou números.', 'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Toque em Entrar.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.', 'auth/network-request-failed': 'Sem internet agora. Tente de novo.', 'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere as janelas pop-up ou use o e-mail.', 'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de terminar.', 'auth/cancelled-popup-request': 'A janela do Google foi fechada antes de terminar.', 'auth/unauthorized-domain': 'Este endereço não está liberado para entrar com conta.', 'auth/account-exists-with-different-credential': 'Esse e-mail já tem conta por outro jeito de entrar.' }
const erroDe = e => ERROS[e?.code] || (navigator.onLine === false ? ERROS['auth/network-request-failed'] : 'Não deu para entrar agora. Tente de novo.')
const faz = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 8 ? 'agora' : s < 90 ? `há ${s} s` : s < 5400 ? `há ${Math.round(s / 60)} min` : `há ${Math.round(s / 3600)} h` }
export const conta = {
  get usuario() { return usuario }, nuvem: () => usuario ? carregar() : Promise.resolve(null), get escolheu() { return !!ler() }, get estado() { return est },
  ligar(o) { L = o }, aoMudar(f) { ouv.add(f); return () => ouv.delete(f) },
  texto() { return !usuario ? '' : est.t === 'indo' ? 'Salvando na nuvem...' : est.t === 'erro' ? 'Sem contato com a nuvem. O jogo segue salvo neste aparelho.' : est.t === 'ok' ? 'Salvo na nuvem ' + faz(est.quando) : '' },
  // ao abrir o jogo: quem ja entrou antes volta conectado e os herois sao conferidos com a nuvem
  async iniciar() { if (ler() !== 'on') return; try { usuario = await (await carregar()).usuario(); avisa(); if (usuario) await sincronizar() } catch (e) { console.warn('nuvem', e?.code || e) } },
  async entrou(u) { usuario = u; por('on'); avisa(); await sincronizar() },
  carregar, erro: erroDe, async google(t) { await conta.entrou(await (await carregar()).googleApp(t)) },
  semConta() { por('local') },
  // heroi apagado neste aparelho: troca o da nuvem pela marca. Sem internet, a proxima sincronizacao resolve.
  async apagou(id, mod) { if (sujo?.id === id) sujo = null; if (!usuario) return; try { await (await carregar()).subir([{ id, apagado: 1, mod }]); estado('ok') } catch (e) { console.warn('nuvem', e?.code || e); estado('erro') } },
  async sair() { try { sujo = null; await (await carregar()).sair() } catch {} usuario = null; por('local'); estado('') },
  sincronizar,
  // durante o jogo: marca o heroi para subir. Sobe no maximo a cada 40 s, ou na hora quando ja = true (saiu da partida, fechou a aba).
  salvar(h, ja) { if (!usuario || !h || h.visita) return; sujo = h; if (ja || Date.now() - ultimoEnvio > 40000) enviar() },
  // Monta o painel de conta dentro de "onde". fim(): chamado quando a pessoa termina (entrou, escolheu jogar sem conta ou voltou).
  painel(onde, { fim, primeiro }) {
    const pinta = h => { onde.innerHTML = ''; const p = el(`<div class="pilha conta">${h}</div>`); onde.append(p); return p }, q = (p, s) => p.querySelector(s)
    const ocupar = (p, b, t) => { p.querySelectorAll('button,input').forEach(x => x.disabled = true); if (b) b.textContent = t }
    const tenta = async (p, b, t, f) => { const n = q(p, '.nota'); ocupar(p, b, t); try { const u = await f(await carregar()); if (u) { n.classList.remove('erro'); n.textContent = 'Conferindo seus heróis...'; await conta.entrou(u); if (primeiro) fim(); else dentro() } return true } catch (e) { console.warn('conta', e?.code || e); return e } }
    const fora = erro => {
      const p = pinta(`<h2>${primeiro ? 'Bem-vindo a Eldoria' : 'Sua conta'}</h2><p class="nota${erro ? ' erro' : ''}">${erro ? esc(erro) : 'Entre para guardar seus heróis na nuvem e continuar em qualquer aparelho.'}</p><button class="bt g">Entrar com Google</button><button class="bt amarelo e">Entrar com e-mail</button><button class="bt p amarelo s">${primeiro ? 'Jogar sem conta' : 'Voltar'}</button>`)
      q(p, '.g').onclick = async () => { if (conta.fora) { conta.fora(); q(p, '.nota').textContent = 'Continue no navegador que abriu. Depois toque em Voltar para o app.'; return } const r = await tenta(p, q(p, '.g'), 'Abrindo o Google...', n => n.google()); if (r !== true) fora(erroDe(r)) }
      q(p, '.e').onclick = () => email(); q(p, '.s').onclick = () => { if (primeiro) conta.semConta(); fim() }
    }
    const email = (erro, v = '') => {
      const p = pinta(`<h2>Entrar com e-mail</h2><input type="email" class="em" placeholder="Seu e-mail" aria-label="E-mail" autocomplete="email" inputmode="email" spellcheck="false"><input type="password" class="se" placeholder="Senha (6 ou mais)" aria-label="Senha" autocomplete="current-password"><div class="dois"><button class="bt p ok">Entrar</button><button class="bt p amarelo nv">Criar conta</button></div><div class="dois"><button class="bt p amarelo es">Esqueci a senha</button><button class="bt p amarelo v">Voltar</button></div><p class="nota${erro ? ' erro' : ''}">${erro ? esc(erro) : 'Primeira vez? Escolha um e-mail e uma senha e toque em Criar conta.'}</p>`), em = q(p, '.em'), se = q(p, '.se'), n = q(p, '.nota'); em.value = v
      const vai = async (b, t, f) => { const e = em.value.trim(), s = se.value; if (!/^\S+@\S+\.\S+$/.test(e)) { n.textContent = ERROS['auth/invalid-email']; n.classList.add('erro'); return } if (s.length < 6) { n.textContent = ERROS['auth/weak-password']; n.classList.add('erro'); return } const r = await tenta(p, b, t, x => f(x, e, s)); if (r !== true) email(erroDe(r), e) }
      q(p, '.ok').onclick = () => vai(q(p, '.ok'), 'Entrando...', (x, e, s) => x.entrar(e, s)); q(p, '.nv').onclick = () => vai(q(p, '.nv'), 'Criando...', (x, e, s) => x.criar(e, s)); se.onkeydown = e => e.key === 'Enter' && q(p, '.ok').click(); q(p, '.v').onclick = () => fora()
      q(p, '.es').onclick = async () => { const e = em.value.trim(); if (!/^\S+@\S+\.\S+$/.test(e)) { n.textContent = 'Digite o e-mail da conta e toque de novo em Esqueci a senha.'; n.classList.add('erro'); return } const r = await tenta(p, q(p, '.es'), 'Enviando...', async x => { await x.esqueci(e) }); email(r === true ? 'Se existir conta com esse e-mail, chegou uma mensagem para trocar a senha.' : erroDe(r), e); if (r === true) onde.querySelector('.nota').classList.remove('erro') }
    }
    const dentro = () => {
      const u = usuario, p = pinta(`<h2>Sua conta</h2><p class="nota quem"><b>${esc(u.nome)}</b>${u.email ? '<br>' + esc(u.email) : ''}</p><p class="nota st"></p><button class="bt sy">Salvar na nuvem agora</button><div class="dois"><button class="bt p vermelho sa">Sair da conta</button><button class="bt p amarelo v">Voltar</button></div><p class="nota">Seus heróis ficam guardados na conta. Entre com ela em outro aparelho para continuar de onde parou.</p>`), st = q(p, '.st'), at = () => { st.textContent = conta.texto(); st.classList.toggle('erro', est.t === 'erro') }; at()
      const tira = conta.aoMudar(() => p.isConnected ? at() : tira()), rel = setInterval(() => p.isConnected ? at() : clearInterval(rel), 5000)
      q(p, '.sy').onclick = () => sincronizar(); q(p, '.v').onclick = fim; q(p, '.sa').onclick = async () => { ocupar(p, q(p, '.sa'), 'Saindo...'); await conta.sair(); fora() }
    }
    usuario ? dentro() : fora()
  },
}
