// Abertura: logo do estudio, tela de titulo ilustrada e dicas do carregamento.
export const NOME = 'Eldoria' // nome do jogo (aparece no carregamento e no titulo)
const DICAS = ['Toque no escudo para esquivar: você fica invencível por um instante.', 'Complete as 5 peças de um conjunto para mudar o visual do herói.', 'Chefes soltam troféus usados nas receitas mais raras da ferraria.', 'Cada chefe é fraco contra um elemento. Encante a arma na escriba.', 'A segunda pessoa entra a qualquer momento com o código da sala.', 'A Capitã Helena tem missões que abrem outras árvores de habilidade, nos níveis 20 e 40.', 'No nível 100, com todas as árvores, você pode somar outra classe.', 'Pergaminhos de receita liberam armas e conjuntos na ferraria.', 'Moradores presos nas dungeons viram vendedores na vila.', 'Segure o botão de correr para ir mais rápido; o fôlego volta parado.']
for (const e of document.querySelectorAll('[data-nome]')) e.textContent = NOME; document.title = NOME
let n = Math.floor(Math.random() * DICAS.length); const dica = document.querySelector('#dica'), troca = () => { if (dica) dica.textContent = 'Dica: ' + DICAS[n++ % DICAS.length] }; troca(); const tDica = setInterval(troca, 3800)
// "ApoloPlay" em pixels: texto pequeno ampliado sem suavizar, com um triangulo de play
function logoEstudio() { const c = document.createElement('canvas'); c.width = 96; c.height = 30; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(4, 6); g.lineTo(18, 15); g.lineTo(4, 24); g.fill(); g.fillStyle = '#ff7a3a'; g.fillRect(4, 22, 3, 2); g.font = '700 15px "Baloo 2",system-ui,sans-serif'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('Apolo', 22, 16); g.fillStyle = '#6fd0ff'; g.fillText('Play', 22 + g.measureText('Apolo').width, 16)
  const d = g.getImageData(0, 0, 96, 30), p = d.data; for (let i = 3; i < p.length; i += 4) p[i] = p[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0); return c }
// Mostra a abertura e resolve quando a pessoa toca em comecar. versao: texto pequeno do canto.
export function abertura(versao = '', login) {
  clearInterval(tDica); const q = new URLSearchParams(location.search); if ((q.has('peer') && !q.has('intro')) || q.has('demo') || q.has('semintro')) return Promise.resolve()
  return new Promise(fim => {
    const d = document.createElement('div'); d.id = 'intro'; d.innerHTML = `<div class="arte"></div><div class="raios"></div><div class="veu"></div><div class="ar"></div><img class="logo" src="ui/logo.webp" alt="Lendas de Eldoria"><button class="toque" hidden>Toque para começar</button><span class="versao">${versao}</span><div class="estudio"><small>APRESENTA</small></div>`
    const ar = d.querySelector('.ar'); for (let i = 0; i < 26; i++) { const e = document.createElement('i'); if (i % 3 === 0) e.className = 'v'; e.style.left = Math.random() * 100 + '%'; e.style.animationDuration = 9 + Math.random() * 12 + 's'; e.style.animationDelay = -Math.random() * 20 + 's'; if (i % 3) e.style.background = ['#ff9ab5', '#ffd0dc', '#fff0a0', '#ffb36b'][i % 4]; ar.append(e) }
    const es = d.querySelector('.estudio'); es.prepend(logoEstudio()); document.body.append(d)
    let fase = 0; const titulo = () => { if (fase) return; fase = 1; es.style.opacity = 0; setTimeout(() => es.remove(), 600); d.querySelector('.toque').hidden = false }
    const t = setTimeout(titulo, 2600), sair = () => { if (!fase) { clearTimeout(t); titulo(); return } if (fase > 1) return; if (login && !d.querySelector('.login')) { fase = 3; d.querySelector('.toque').hidden = true; const c = document.createElement('div'); c.className = 'login'; d.append(c); login(c, () => { fase = 1; login = null; sair() }); return } fase = 2; d.style.opacity = 0; setTimeout(() => d.remove(), 600); removeEventListener('keydown', tecla); fim() }, tecla = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) sair() }
    d.addEventListener('pointerdown', sair); addEventListener('keydown', tecla)
  })
}
