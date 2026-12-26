// Tela cheia, horizontal e instalacao como app.
import { janela, fecharJanela, aviso } from './ui.js'
const raiz = document.documentElement, pedir = raiz.requestFullscreen || raiz.webkitRequestFullscreen, CH = 'rpgcoop.tela'
export const toque = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('toque')
export const ehApp = () => matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches && !document.fullscreenElement || navigator.standalone === true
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
let convite = null, mudou = () => {}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; mudou() }); addEventListener('appinstalled', () => { convite = null; mudou(); aviso('Jogo instalado! Abra pelo ícone RPG Coop.') })
export const quandoMudar = f => { mudou = f }
document.addEventListener('fullscreenchange', () => { mudou(); if (cheia()) deitar() })
export const podeInstalar = () => !ehApp()
export async function instalar() {
  if (convite) { const c = convite; convite = null; c.prompt(); await c.userChoice.catch(() => {}); return mudou() }
  const passos = iphone ? ['Abra o jogo no Safari e toque em Compartilhar (o quadrado com a seta para cima).', 'Escolha “Adicionar à Tela de Início” e confirme.', 'Abra pelo ícone RPG Coop e vire o celular: ele abre sem a barra do navegador.']
    : toque ? ['Toque no menu ⋮ do navegador.', 'Escolha “Instalar app” ou “Adicionar à tela inicial”.', 'Abra pelo ícone RPG Coop: ele já abre na horizontal e sem barras.']
      : ['No Chrome ou no Edge, clique no ícone de instalar no canto direito da barra de endereço.', 'Confirme em “Instalar”.', 'O jogo passa a abrir em janela própria, pelo ícone RPG Coop.']
  const d = janela(`<h2>Instalar como app</h2><ol class="passos">${passos.map(p => `<li>${p}</li>`).join('')}</ol><p class="nota">Os heróis salvos neste navegador continuam no aparelho. No iPhone, use Backup para levar o herói ao app.</p><button class="bt p c">Entendi</button>`); d.querySelector('.c').onclick = fecharJanela
}
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {})
