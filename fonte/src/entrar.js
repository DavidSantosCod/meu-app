// Login do Google para o aplicativo Android. O Google nao aceita login dentro de aplicativo (WebView), entao:
// 1) o app sorteia uma senha de uma vez so e abre o navegador em .../meu-app#entrar=<senha>  (sem a barra final: assim o link sai do app)
// 2) o navegador faz o login e devolve ao app, so ao pacote dele, #google=<token>&s=<senha>  3) o app confere a senha e entra na conta.
import { noApk } from './tela.js'
import { conta } from './conta.js'
const CH = 'eldoria_gs', ler = () => { try { return JSON.parse(localStorage.getItem(CH)) } catch { return null } }
export function sairParaGoogle() { const s = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); localStorage.setItem(CH, JSON.stringify({ s, t: Date.now() })); location.href = location.origin + location.pathname.replace(/\/(index\.html)?$/, '') + '#entrar=' + s }
// no app: voltou do navegador
export function voltaGoogle(aviso) {
  const q = new URLSearchParams(location.hash.slice(1)), t = q.get('google'); if (!t) return false; history.replaceState(null, '', './?app=1'); const g = ler(); try { localStorage.removeItem(CH) } catch {}
  if (!noApk || !g || g.s !== q.get('s') || Date.now() - g.t > 15 * 6e4) { aviso('Esse login venceu. Toque em Entrar com Google de novo.'); return false }
  aviso('Entrando na sua conta...'); conta.google(t).then(() => { sessionStorage.setItem('eldoria_entrou', '1'); location.reload() }).catch(e => { console.warn('google', e?.code || e); aviso('Não deu para entrar com o Google. Tente de novo ou use o e-mail.') }); return true
}
// no navegador: tela simples por cima do jogo
export function telaGoogle() {
  const s = new URLSearchParams(location.hash.slice(1)).get('entrar'); if (!s || !/^[0-9a-f]{32}$/.test(s) || noApk) return false
  history.replaceState(null, '', location.pathname); const d = document.createElement('div'); d.id = 'gapp'; document.body.append(d)
  const poe = (t, p, b, f, href) => { d.innerHTML = `<div><img src="ui/logo.webp" alt="Lendas de Eldoria"><h2>${t}</h2><p>${p}</p><${href ? 'a' : 'button'} class="bt g">${b}</${href ? 'a' : 'button'}></div>`; const e = d.querySelector('.g'); if (href) e.href = href; else e.onclick = () => f(e) }
  const comeca = erro => poe('Entrar no app do Eldoria', erro || 'Escolha sua conta do Google. Depois você volta para o app.', 'Entrar com Google', async b => {
    b.disabled = true; b.textContent = 'Abrindo o Google...'
    try { const t = await (await conta.carregar()).googleToken(); poe('Tudo certo!', 'Agora é só voltar para o app. Você já vai estar com a sua conta.', 'Voltar para o app', null, `intent://${location.host}${location.pathname}?app=1#google=${encodeURIComponent(t)}&s=${s}#Intent;scheme=https;package=com.davidsantos.eldoria;end`) }
    catch (e) { console.warn('google', e?.code || e); comeca(conta.erro(e)) }
  }); comeca(); conta.carregar().catch(() => {}); return true
}
