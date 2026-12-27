// Novidades de cada atualizacao. A mais nova fica em cima; ao abrir o jogo depois de atualizar, a nota aparece uma vez.
// Para lancar uma atualizacao: acrescente um bloco no topo com v maior que o anterior.
export const NOTAS = [
  { v: 7, data: '27/12/2026', titulo: 'Som, conta e uma vila cheia de segredos', itens: [
    'Música de fundo e efeitos sonoros: taverna na vila, tema celta nas regiões, clima próprio na dungeon e música de chefe. Volumes em Ajustes.',
    'Conta: entre com Google ou e-mail para guardar seus heróis na nuvem e continuar em qualquer aparelho.',
    'Salvamento automático a cada mudança e a cada 20 segundos.',
    'Vila com mais exploração: barris e caixotes para vasculhar, 10 moedas antigas escondidas, o sino da igreja, as tochas das ruínas, o alvo de treino e baús escondidos.',
    'Entrada da dungeon refeita: praça aberta e portão com portal.',
    'No celular, o botão de interagir ficou grande e perto do polegar direito.',
    'Novos retratos dos heróis, novo ícone do jogo e esta tela de novidades.',
  ] },
  { v: 6, data: '26/12/2026', titulo: 'Eldoria', itens: ['O jogo ganhou nome, abertura e tela de carregamento novas.', '8 estilos visuais em Ajustes (Desenho, Gibi, Aquarela, Pixel e outros).', '18 conjuntos de armadura com visual próprio para herói e heroína.'] },
]
const CH = 'rpgcoop.notas', ler = () => { try { return +localStorage.getItem(CH) || 0 } catch { return 0 } }
export const notaNova = temHeroi => { const v = ler(), n = NOTAS[0].v; if (v >= n) return false; try { localStorage.setItem(CH, n) } catch {} return temHeroi }
export const htmlNotas = todas => (todas ? NOTAS : NOTAS.slice(0, 1)).map(n => `<h3 class="nt">${n.titulo} <small>${n.data}</small></h3><ul class="passos">${n.itens.map(i => `<li>${i}</li>`).join('')}</ul>`).join('')
