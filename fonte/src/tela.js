// Tela cheia, horizontal e instalacao como app.
import { janela, fecharJanela, aviso } from './ui.js'
const raiz = document.documentElement, pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen, CH = 'rpgcoop.tela'
import { toque } from './cfg.js'
export { toque }
export const noApk = /EldoriaApp\//.test(navigator.userAgent) // aplicativo proprio (pasta apk/)
export const ehApp = () => noApk || matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement || navigator.standalone === true
export const cheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement)
const iphone = /iPhone|iPod/.test(navigator.userAgent) || /iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1
export const podeCheia = () => !!pedir && document.fullscreenEnabled !== false && !ehApp()
const ler = () => { try { return localStorage.getItem(CH) } catch { return null } }, guardar = v => { try { localStorage.setItem(CH, v) } catch {} }
async function deitar() { try { await screen.orientation?.lock?.('landscape') } catch {} }
export async function entrar() { try { await pedir.call(raiz, { navigationUI: 'hide' }); await deitar(); return true } catch { return false } }
export async function alternar() {
  if (cheia()) { guardar('nao'); (document.exitFullscreen || document.webkitExitFullscreen).call(document); return }
  guardar('sim'); if (!podeCheia() || !await entrar()) semCheia()
}
const semCheia = () => ehApp() ? aviso('O jogo já está em tela cheia.') : iphone ? instalar() : aviso('Este navegador não deixa entrar em tela cheia. Instale como app para jogar sem a barra.')
// No celular, ao comecar a jogar, ja entra em tela cheia na horizontal (se a pessoa nao tiver desligado).
export function aoJogar() { if (toque && ler() !== 'nao' && podeCheia() && !cheia()) entrar(); else if (ehApp()) deitar(); if (toque) setTimeout(() => { if (innerHeight > innerWidth) aviso('Vire o celular: na horizontal cabe mais do mapa.') }, 2500) }
// O convite do Chrome pode chegar antes deste arquivo carregar: o index.html guarda em __conv.
let convite = window.__conv || null, mudou = () => {}, jaTem = false
addEventListener('convite', () => { convite = window.__conv; jaTem = false; mudou() }); addEventListener('appinstalled', () => { convite = window.__conv = null; jaTem = true; mudou(); aviso('Jogo instalado! Abra pelo ícone Eldoria.') })
export const quandoMudar = f => { mudou = f }
document.addEventListener('fullscreenchange', () => { mudou(); if (cheia()) deitar() })
const dentroDeApp = /; wv\)|FBAN|FBAV|Instagram|WhatsApp|Line\//.test(navigator.userAgent), xiaomi = /Xiaomi|Redmi|POCO|MIUI|HyperOS|XiaoMi/i.test(navigator.userAgent)
navigator.getInstalledRelatedApps?.().then(l => { jaTem = l.length > 0; mudou() }).catch(() => {})
const urlJogo = () => location.origin + location.pathname
export const podeInstalar = () => !ehApp()
export async function instalar() {
  if (/Android/.test(navigator.userAgent)) return baixarApp()
  if (convite) { const c = convite; convite = window.__conv = null; c.prompt(); await c.userChoice.catch(() => {}); return mudou() }
  const android = /Android/.test(navigator.userAgent), chrome = android && /Chrome\//.test(navigator.userAgent) && !/MiuiBrowser|SamsungBrowser|OPR|EdgA|Firefox/.test(navigator.userAgent) && !dentroDeApp
  const passos = iphone ? ['Abra o jogo no Safari e toque em Compartilhar (o quadrado com a seta para cima).', 'Escolha “Adicionar à Tela de Início” e confirme.', 'Abra pelo ícone Eldoria e vire o celular: ele abre sem a barra do navegador.']
    : jaTem ? ['O Eldoria já está instalado neste celular, por isso o Chrome não oferece de novo.', 'Procure o ícone Eldoria na gaveta de aplicativos (deslize para cima na tela inicial) e abra por ele.', 'Se o ícone sumiu ou não abre: Configurações, Aplicativos, Eldoria, Desinstalar. Depois volte aqui e instale de novo.']
    : android && !chrome ? ['Este navegador não instala o jogo. Toque em “Abrir no Chrome” aqui embaixo.', 'No Chrome, toque de novo em “Instalar app”.']
    : toque ? ['Toque no menu ⋮ do Chrome, no canto de cima. Se estiver em tela cheia, saia dela antes.', 'Escolha “Adicionar à tela inicial” e depois “Instalar”.', 'Não apareceu? Feche a aba anônima, se for o caso, recarregue a página e espere uns 30 segundos antes de tentar de novo.', ...(xiaomi || android ? ['Em Xiaomi, Redmi e Poco: Configurações, Aplicativos, Chrome, Outras permissões, e libere “Atalhos da tela inicial”.'] : [])]
      : ['No Chrome ou no Edge, clique no ícone de instalar no canto direito da barra de endereço.', 'Confirme em “Instalar”.', 'O jogo passa a abrir em janela própria, pelo ícone Eldoria.']
  const abre = android && !chrome && !jaTem
  const d = janela(`<ol class="passos">${passos.map(p => `<li>${p}</li>`).join('')}</ol>${iphone ? '<p class="nota">No iPhone, use Backup para levar o herói ao app.</p>' : '<p class="nota">Os heróis salvos no Chrome aparecem também no app.</p>'}<div class="dois">${abre ? '<button class="bt p g">Abrir no Chrome</button>' : ''}<button class="bt p amarelo c">Entendi</button></div>`, jaTem ? 'Já instalado' : 'Instalar como app', 'media'); d.querySelector('.c').onclick = fecharJanela
  if (abre) d.querySelector('.g').onclick = () => { location.href = `intent://${urlJogo().replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end` }
}
// Android: o icone instalado pelo Chrome nao abre em alguns Xiaomi/Poco; o aplicativo proprio nao depende do Chrome.
function baixarApp() {
  const d = janela(`<ol class="passos"><li>Toque em <b>Baixar o app</b> e abra o arquivo <b>Eldoria.apk</b> quando terminar.</li><li>Se o celular perguntar, permita instalar apps desta fonte. O Play Protect pode avisar que não conhece o app: escolha instalar assim mesmo.</li><li>Depois de instalar, volte aqui e toque em <b>Levar meus heróis</b>.</li></ol><p class="nota">Já tinha um ícone Eldoria que não abria? Desinstale o antigo antes.</p><div class="dois"><a class="bt p g" href="Eldoria.apk" download="Eldoria.apk">Baixar o app</a><button class="bt p amarelo l">Levar meus heróis</button></div>${convite ? '<button class="bt p amarelo k">Instalar pelo Chrome</button>' : ''}`, 'App do Eldoria', 'media')
  d.querySelector('.l').onclick = () => { location.href = `intent://${urlJogo().replace(/^https?:\/\//, '')}?app=1${levar()}#Intent;scheme=https;package=com.davidsantos.eldoria;end` }
  d.querySelector('.k')?.addEventListener('click', async () => { const c = convite; if (!c) return; convite = window.__conv = null; c.prompt(); await c.userChoice.catch(() => {}); mudou() })
}
let levar = () => ''; export const quandoLevar = f => { levar = f }
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {})

// Sair de verdade: grava, fecha o app (ou a janela) e, se o navegador nao deixar fechar, mostra a despedida.
export function sairDoJogo(grava) {
  const d = janela('<p class="desc">Seu progresso fica salvo.</p><div class="dois"><button class="bt p vermelho s">Sair</button><button class="bt p f">Ficar</button></div>', 'Sair do jogo?', 'media baixa'); d.querySelector('.f').onclick = fecharJanela
  d.querySelector('.s').onclick = async () => {
    grava(); fecharJanela(); if (noApk) { location.href = 'eldoria://sair'; return } if (cheia()) try { await document.exitFullscreen() } catch {}
    dispatchEvent(new Event('despedida')); window.close(); setTimeout(() => { if (window.closed) return; const t = document.createElement('div'); t.id = 'tchau'; t.innerHTML = `<img src="ui/logo.webp" alt="Lendas de Eldoria"><b>Até logo!</b><p>Tudo salvo. Já pode fechar esta aba.</p><button class="bt p amarelo">Voltar ao jogo</button>`; t.querySelector('button').onclick = () => location.reload(); document.body.append(t) }, 350)
  }
}
