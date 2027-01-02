// Tudo que e regra em numero fica aqui: bichos, tiros, itens e mapas.
export const W = 1920, H = 1280, CEL = 2, MW = W / CEL, MH = H / CEL, G = 400, VMAX = 9.6 // velocidade = potencia (0 a 100) x VMAX
export const TEMPO = 25, VIDA_TIME = 2
// tiro: d dano, r raio, cav quanto fura (x raio), del espera, n quantos, k comportamento, v quanto o vento pega, s desenho
export const BICHOS = [
  { id: 'tatu', nome: 'Tatu Trovão', papel: 'Equilibrado', vida: 1050, ang: [10, 70], cor: '#f2b632', dom: ['Casco duro', 'Recebe 12% menos dano.'], frase: 'Casco grosso e mira firme.', tiros: [
    { nome: 'Casca-grossa', txt: 'Bala pesada e certeira.', d: 170, r: 46, del: 720, s: 0 },
    { nome: 'Rolo compressor', txt: 'Cai, rola pelo chão e explode no que encontrar.', d: 222, r: 42, del: 830, s: 1, k: 'rola' },
    { nome: 'Meteoro', txt: 'Quica três vezes e explode em cada uma.', d: 190, r: 58, del: 1050, s: 2, k: 'quica', n2: 2 }] },
  { id: 'capivara', nome: 'Capitã Capi', papel: 'Pesada', vida: 1150, ang: [30, 80], cor: '#5f9a4a', dom: ['Zen', 'Recupera 25 de vida a cada turno seu.'], frase: 'Calma, mas com uma bigorna.', tiros: [
    { nome: 'Pedrada', txt: 'Pedra grande, abre buraco fundo.', d: 175, r: 56, del: 760, s: 3, v: .7 },
    { nome: 'Chuva de pedras', txt: 'Racha em três no alto.', d: 105, r: 40, del: 850, s: 4, k: 'divide', s2: 3, n2: 3 },
    { nome: 'Bigorna', txt: 'Cai reto e fura o chão como ninguém.', d: 400, r: 84, cav: 1.25, del: 1150, s: 5, v: .4, tam: 1.6 }] },
  { id: 'tucano', nome: 'Tuco Foguete', papel: 'Rápido', vida: 900, ang: [5, 65], cor: '#e0453a', dom: ['Ligeiro', 'Espera 8% menos entre as jogadas.'], frase: 'Muitos foguetes, pouca paciência.', tiros: [
    { nome: 'Par de foguetes', txt: 'Dois foguetes seguidos.', d: 105, r: 34, del: 660, s: 6, n: 2, esp: 9, abre: 1.2 },
    { nome: 'Rajada', txt: 'Quatro foguetes abertos em leque.', d: 72, r: 32, del: 770, s: 7, n: 4, esp: 6, abre: 2.2 },
    { nome: 'Enxame', txt: 'Cinco mísseis que procuram o inimigo.', d: 92, r: 38, del: 1050, s: 8, n: 5, esp: 8, abre: 5, k: 'segue' }] },
  { id: 'sapo', nome: 'Mestre Cururu', papel: 'Veneno', vida: 980, ang: [15, 75], cor: '#8a4fd0', dom: ['Sangue frio', 'Veneno e fogo não pegam nele.'], frase: 'A poção de hoje está caprichada.', tiros: [
    { nome: 'Ácido', txt: 'Envenena por dois turnos.', d: 142, r: 44, del: 710, s: 9, ven: [2, 38], ef: 3 },
    { nome: 'Poção partida', txt: 'O frasco quebra e espalha quatro gotas.', d: 110, r: 40, del: 830, s: 10, k: 'espalha', s2: 9, n2: 4, d2: 48, ven: [1, 30], ef: 3 },
    { nome: 'Fervura', txt: 'Chove ácido do céu onde cair.', d: 110, r: 48, del: 1080, s: 11, k: 'chuva', s2: 9, n2: 6, d2: 72, ven: [2, 30], ef: 3 }] },
  { id: 'onca', nome: 'Onça Faísca', papel: 'Raio', vida: 950, ang: [10, 65], cor: '#3aa0ff', dom: ['Predadora', '20% mais dano em quem está com menos de 40% da vida.'], frase: 'Se errar por pouco, o raio acerta.', tiros: [
    { nome: 'Esfera elétrica', txt: 'Descarga rápida que dá choque em volta.', d: 165, r: 52, cav: .7, del: 700, s: 12, ef: 2 },
    { nome: 'Lança-raio', txt: 'Marca o ponto e chama um raio do céu.', d: 105, r: 34, del: 820, s: 13, raios: 1, draio: 150, ef: 2 },
    { nome: 'Tempestade', txt: 'Três raios, um no ponto e um de cada lado.', d: 120, r: 46, del: 1080, s: 14, raios: 3, draio: 150, ef: 2 }] },
  { id: 'preguica', nome: 'Dona Preguiça', papel: 'Gelo', vida: 1100, ang: [20, 75], cor: '#6fc8f4', dom: ['Soneca', 'Se não andar no turno, recupera 45 de vida.'], frase: 'Devagar ela congela todo mundo.', tiros: [
    { nome: 'Bola de neve', txt: 'Esfria: cada acerto faz o alvo sofrer mais dano.', d: 155, r: 46, del: 760, s: 15, frio: 1, ef: 1 },
    { nome: 'Estalactite', txt: 'Forte, e atrasa a próxima vez do alvo.', d: 195, r: 38, del: 860, s: 16, frio: 1, atrasa: 180, ef: 1 },
    { nome: 'Era do gelo', txt: 'Explosão enorme que congela e atrasa muito.', d: 300, r: 92, cav: .6, del: 1120, s: 17, frio: 2, atrasa: 420, ef: 1, tam: 1.4 }] },
  { id: 'boto', nome: 'Boto Maré', papel: 'Água', vida: 1000, ang: [15, 80], cor: '#ff8ab8', dom: ['Filho do vento', '15% mais dano com vento 7 ou mais.'], frase: 'O vento é amigo de quem sabe boiar.', tiros: [
    { nome: 'Bolhão', txt: 'Leve: o vento leva longe.', d: 195, r: 48, cav: .6, del: 720, s: 18, v: 1.7 },
    { nome: 'Redemoinho', txt: 'Três jatos que se trançam no ar.', d: 85, r: 38, del: 820, s: 19, n: 3, k: 'tranca' },
    { nome: 'Pororoca', txt: 'Ondas correm pelo chão e empurram quem estiver no caminho.', d: 170, r: 54, del: 1080, s: 20, k: 'onda', d2: 170 }] },
  { id: 'mico', nome: 'Mico Fogueira', papel: 'Fogo', vida: 930, ang: [15, 70], cor: '#ff7a2a', dom: ['Pavio curto', 'O especial libera em 3 turnos, não em 4.'], frase: 'Brinca com fogo. Sempre.', tiros: [
    { nome: 'Bola de lava', txt: 'Queima o alvo no turno seguinte.', d: 162, r: 46, del: 710, s: 21, ven: [1, 55] },
    { nome: 'Banana-bomba', txt: 'Vai, faz a curva e volta explodindo.', d: 250, r: 46, del: 820, s: 22, k: 'volta' },
    { nome: 'Vulcão', txt: 'Abre um vulcão que cospe cinco bolas de lava.', d: 150, r: 56, del: 1100, s: 23, k: 'erupcao', s2: 21, n2: 5, d2: 78, ven: [1, 40] }] },
  { id: 'arara', nome: 'Capitã Arara', papel: 'Pirata', vida: 980, ang: [10, 65], cor: '#2a7ae0', dom: ['Pilhagem', 'Recupera 15% do dano que causa.'], frase: 'O tesouro é meu. O seu também.', tiros: [
    { nome: 'Bala de caveira', txt: 'Tiro de canhão clássico.', d: 165, r: 46, del: 710, s: 24 },
    { nome: 'Bordada', txt: 'Três balas abertas de uma vez.', d: 88, r: 38, del: 810, s: 26, n: 3, esp: 4, abre: 4 },
    { nome: 'Baú amaldiçoado', txt: 'Quebra e espalha seis caveiras.', d: 190, r: 54, del: 1080, s: 25, k: 'espalha', s2: 24, n2: 6, d2: 62 }] },
  { id: 'tamandua', nome: 'Seu Tamanduá', papel: 'Escavador', vida: 1100, ang: [5, 70], cor: '#f0862a', dom: ['Mineiro', 'Não se machuca com os próprios tiros.'], frase: 'Se tem parede, tem caminho.', tiros: [
    { nome: 'Broca', txt: 'Atravessa a terra antes de explodir.', d: 205, r: 48, del: 750, s: 27, k: 'perfura', n2: 40, v: .5 },
    { nome: 'Picareta', txt: 'Vai, faz a curva e volta.', d: 225, r: 44, del: 820, s: 28, k: 'volta' },
    { nome: 'Dinamite', txt: 'Abre a maior cratera do jogo.', d: 320, r: 104, cav: 1.25, del: 1150, s: 29, v: .6, tam: 1.4 }] },
  { id: 'jacare', nome: 'Jaca Rock', papel: 'Som', vida: 1020, ang: [15, 70], cor: '#5fae4a', dom: ['Bis!', 'Cada acerto em rival adianta o especial.'], frase: 'Aumenta que isso aí é rock!', tiros: [
    { nome: 'Nota grave', txt: 'Quica uma vez e toca de novo.', d: 112, r: 44, del: 720, s: 30, k: 'quica', n2: 1 },
    { nome: 'Solo', txt: 'Três palhetas que se trançam.', d: 84, r: 36, del: 810, s: 31, n: 3, k: 'tranca' },
    { nome: 'Paredão', txt: 'Ondas de som correm pelo chão e empurram.', d: 165, r: 56, del: 1080, s: 32, k: 'onda', s2: 32, d2: 180 }] },
  { id: 'guara', nome: 'Guará Ninja', papel: 'Precisão', vida: 900, ang: [5, 60], cor: '#d8502a', dom: ['Passo leve', 'Anda o dobro por turno.'], frase: 'Você não viu de onde veio.', tiros: [
    { nome: 'Flecha certeira', txt: 'Quase ignora o vento. Área pequena, dano alto.', d: 215, r: 26, cav: .7, del: 720, s: 33, v: .2 },
    { nome: 'Shurikens', txt: 'Três estrelas em leque.', d: 84, r: 32, del: 780, s: 34, n: 3, esp: 5, abre: 3, v: .6 },
    { nome: 'Chuva de flechas', txt: 'Sete flechas caem do céu no ponto marcado.', d: 105, r: 36, del: 1060, s: 35, k: 'chuva', s2: 33, n2: 7, d2: 68, v: .4 }] },
  { id: 'quati', nome: 'Professor Quati', papel: 'Inventor', vida: 980, ang: [15, 75], cor: '#3a7ac8', dom: ['Gambiarra', 'Tem dois de cada item.'], frase: 'Funciona. Na teoria.', tiros: [
    { nome: 'Chave voadora', txt: 'Gira longe e bate forte.', d: 170, r: 44, del: 700, s: 36 },
    { nome: 'Mina grudenta', txt: 'Gruda onde cair e explode logo depois.', d: 245, r: 58, del: 830, s: 37, k: 'gruda', n2: 75 },
    { nome: 'Superímã', txt: 'Puxa os rivais para perto e explode.', d: 285, r: 72, del: 1100, s: 38, k: 'puxa', n2: 230 }] },
  { id: 'tartaruga', nome: 'Dona Tartaruga', papel: 'Defesa', vida: 1120, ang: [20, 70], cor: '#5a9a8a', dom: ['Fortaleza', 'Começa com escudo de 220.'], frase: 'Ninguém derruba este castelo.', tiros: [
    { nome: 'Pedregulho', txt: 'Pedra pesada de muralha.', d: 180, r: 50, del: 760, s: 39, v: .7 },
    { nome: 'Escudo ricochete', txt: 'Quica uma vez e dá 70 de escudo a ela.', d: 120, r: 42, del: 830, s: 40, k: 'quica', n2: 1, esc: 70 },
    { nome: 'Castelo voador', txt: 'Cai com tudo e dá 180 de escudo a ela.', d: 320, r: 78, del: 1130, s: 41, v: .4, esc: 180, tam: 1.4 }] },
  { id: 'coruja', nome: 'Coruja Magna', papel: 'Magia', vida: 900, ang: [15, 80], cor: '#5a5ae0', dom: ['Olho de águia', 'Vê mais longe o caminho do tiro.'], frase: 'Estudei essa trajetória.', tiros: [
    { nome: 'Orbe guiado', txt: 'Faz uma curva leve até o rival.', d: 155, r: 42, del: 740, s: 42, k: 'segue', ef: 2 },
    { nome: 'Estrela partida', txt: 'Divide em três no alto.', d: 98, r: 38, del: 830, s: 43, k: 'divide', s2: 43, n2: 3 },
    { nome: 'Página proibida', txt: 'Quatro raios mágicos em volta do ponto.', d: 90, r: 44, del: 1080, s: 44, raios: 4, draio: 115, ef: 2 }] },
  { id: 'boi', nome: 'Boi Festeiro', papel: 'Festa', vida: 1060, ang: [20, 80], cor: '#e04a8a', dom: ['Alegria geral', 'Cada acerto em rival cura 30 dele e do time.'], frase: 'A festa só acaba quando eu caio.', tiros: [
    { nome: 'Rojão', txt: 'Explosão larga e colorida.', d: 160, r: 58, cav: .7, del: 720, s: 45 },
    { nome: 'Bola de fitas', txt: 'Estoura e solta três fitinhas.', d: 125, r: 42, del: 830, s: 46, k: 'erupcao', s2: 46, n2: 3, d2: 62 },
    { nome: 'Grande final', txt: 'Seis rojões em sequência.', d: 84, r: 42, del: 1080, s: 47, n: 6, esp: 10, abre: 3.2 }] },
]
export const ITENS = [
  { id: 'duplo', ic: 0, nome: 'Tiro duplo', txt: 'O próximo tiro sai duas vezes, com 65% da força.', del: 260 },
  { id: 'pimenta', ic: 1, nome: 'Pimenta', txt: 'O próximo tiro dá 35% mais dano.', del: 130 },
  { id: 'acai', ic: 2, nome: 'Açaí', txt: 'Recupera 280 de vida.', del: 220 },
  { id: 'portal', ic: 3, nome: 'Portal', txt: 'O próximo tiro leva você até onde ele cair.', del: 60 },
  { id: 'catavento', ic: 4, nome: 'Cata-vento', txt: 'Inverte o vento e diminui a força pela metade.', del: 80 },
  { id: 'coco', ic: 5, nome: 'Coco blindado', txt: 'Escudo de 220 que segura o dano.', del: 180 },
]
export const MAPAS = [
  { id: 'mata', nome: 'Mata Alta', tom: '#7ec850' }, { id: 'vulcao', nome: 'Boca do Vulcão', tom: '#e0592a' }, { id: 'gelo', nome: 'Serra Gelada', tom: '#8fd6ff' },
  { id: 'praia', nome: 'Praia do Naufrágio', tom: '#ffc46a' }, { id: 'ruinas', nome: 'Cidade Perdida', tom: '#c79bff' },
  { id: 'sertao', nome: 'Chapada de São João', tom: '#d8703a' }, { id: 'cidade', nome: 'Morro Colorido', tom: '#ffb04a' },
]
// skins: 0 original; 1 so para quem tem folha propria (a/k_<id>.webp); as de cor sao feitas na hora por cima do original
export const SKINS = [{ nome: 'Original' }, { nome: 'Especial', arte: 1 }, { nome: 'Ouro', cor: 'ouro' }, { nome: 'Fantasma', cor: 'fantasma' }, { nome: 'Sombra', cor: 'sombra' }, { nome: 'Doce', cor: 'doce' }, { nome: 'Rubi', cor: 'rubi' }, { nome: 'Esmeralda', cor: 'esmeralda' }, { nome: 'Bicho', bicho: 1 }]
export const ESPECIAIS = { tatu: 'Astronauta', onca: 'Pantera', sapo: 'Chef', mico: 'Inverno', capivara: 'Carnaval', tucano: 'Esquadrilha', preguica: 'Sobremesa', boto: 'Gala' } // folha propria: raw/k_<id>.png e python3 arte.py k_<id>
// Familia: quem pilota cada tanque. A folha fica em a/p_<id>.webp (raw/p_<id>.png -> python3 arte.py p_<id>). O bicho original vira a skin "Bicho".
export const FAMILIA = {}
export const entraFamilia = f => { for (const b of BICHOS) if (f[b.id] && !FAMILIA[b.id]) { FAMILIA[b.id] = f[b.id]; b.bicho = b.nome; b.nome = f[b.id] } }
entraFamilia({ tatu: 'David', onca: 'Sara', mico: 'Nathan', capivara: 'Cavalcante', sapo: 'Vaneide', preguica: 'Karol', boto: 'Lais', tucano: 'Danilo', arara: 'Raynar', tartaruga: 'Maria', jacare: 'Angélica', guara: 'Bernardo', tamandua: 'Vinicius' })
export const MUNICOES = ['Original', 'Doces', 'Futebol', 'Espaço', 'Assombração', 'Feira', 'Neon']
export const NIVEIS = ['Fácil', 'Médio', 'Difícil']
export const NOMES_BOT = ['Zé Pólvora', 'Dona Fuzuê', 'Pipoco', 'Sinhá Brasa', 'Tonho Mira', 'Biriba', 'Juca Estouro', 'Nhá Faísca']
export const TIMES = [{ nome: 'Time Arara', cor: '#ff5a4a' }, { nome: 'Time Jacaré', cor: '#3aa8ff' }]

// ================================================================ sets (pecas compradas com grana)
// 4 lugares no boneco; cada peca e SETS[s] x LUGARES[l], id = s * 4 + l. Atributos crescem com o nivel do set.
export const LUGARES = [{ id: 'chapeu', nome: 'Chapéu', at: 'def' }, { id: 'bandeira', nome: 'Bandeira', at: 'atk' }, { id: 'mascote', nome: 'Mascote', at: 'vid' }, { id: 'aura', nome: 'Aura', at: 'vel' }]
export const SETS = [
  { id: 'sertao', nome: 'Sertão', nv: 1, cor: '#d9a441', preco: 400, pecas: ['Chapéu de couro', 'Bandeirinhas de São João', 'Calango', 'Poeira dourada'], bonus: ['Pé na estrada', 'anda 50 passos a mais', { pas: 50 }] },
  { id: 'pirata', nome: 'Pirata', nv: 2, cor: '#5a6a8a', preco: 900, pecas: ['Chapéu de capitão', 'Bandeira pirata', 'Papagaio', 'Maré'], bonus: ['Abordagem', '+6% de dano', { atk: .06 }] },
  { id: 'gelo', nome: 'Gelo', nv: 3, cor: '#6fc6ee', preco: 1800, pecas: ['Gorro de lã', 'Bandeira da nevasca', 'Pinguim', 'Cristais'], bonus: ['Casca de gelo', 'começa com 120 de escudo', { esc: 120 }] },
  { id: 'espaco', nome: 'Espacial', nv: 4, cor: '#4a7be0', preco: 3500, pecas: ['Antenas', 'Bandeira do foguete', 'Robozinho', 'Órbita'], bonus: ['Propulsão', 'espera 7% menos', { vel: .07 }] },
  { id: 'magico', nome: 'Mágico', nv: 5, cor: '#9a5ae0', preco: 6500, pecas: ['Chapéu de mago', 'Bandeira da lua', 'Dragãozinho', 'Runas'], bonus: ['Feitiço pronto', 'o especial começa com 1 carga', { crg: 1 }] },
  { id: 'real', nome: 'Real', nv: 6, cor: '#e0a020', preco: 12000, pecas: ['Coroa', 'Estandarte real', 'Fênix', 'Chamas douradas'], bonus: ['Sangue real', '+5% de dano, defesa e vida', { atk: .05, def: .05, vid: .05 }] },
  { id: 'fazenda', nome: 'Fazenda', nv: 1, cor: '#c9a35a', preco: 350, pecas: ['Chapéu de palha', 'Bandeira do milho', 'Galinha caipira', 'Feno'], bonus: ['Ovo caipira', 'recupera 15 de vida por turno', { reg: 15 }] },
  { id: 'praia', nome: 'Praia', nv: 2, cor: '#f2c14e', preco: 800, pecas: ['Chapéu de praia', 'Bandeira do sol', 'Caranguejo', 'Areia e conchas'], bonus: ['Pé na areia', '30 passos a mais e 50 de escudo', { pas: 30, esc: 50 }] },
  { id: 'futebol', nome: 'Futebol', nv: 2, cor: '#3aa655', preco: 1100, pecas: ['Boné de torcedor', 'Bandeira da torcida', 'Bola craque', 'Gramado'], bonus: ['Chute forte', '+5% de dano', { atk: .05 }] },
  { id: 'cozinha', nome: 'Cozinha', nv: 3, cor: '#e8e2d0', preco: 1600, pecas: ['Chapéu de cozinheiro', 'Bandeira do garfo', 'Panelinha', 'Vapor'], bonus: ['Comida de casa', 'recupera 30 de vida por turno', { reg: 30 }] },
  { id: 'ninja', nome: 'Ninja', nv: 3, cor: '#55586a', preco: 2200, pecas: ['Bandana ninja', 'Bandeira da estrela', 'Gato ninja', 'Fumaça'], bonus: ['Passo leve', 'espera 5% menos e anda 40 passos a mais', { vel: .05, pas: 40 }] },
  { id: 'carnaval', nome: 'Carnaval', nv: 4, cor: '#e85aa0', preco: 3000, pecas: ['Tiara de plumas', 'Estandarte do bloco', 'Tucaninho do pandeiro', 'Confete'], bonus: ['Folia', '+8% de vida', { vid: .08 }] },
  { id: 'dino', nome: 'Dinossauro', nv: 4, cor: '#6aa84f', preco: 4000, pecas: ['Capuz de dino', 'Bandeira da pegada', 'Dino bebê', 'Ovos e samambaias'], bonus: ['Couro grosso', '+8% de defesa', { def: .08 }] },
  { id: 'mar', nome: 'Fundo do mar', nv: 5, cor: '#2fa7b8', preco: 5000, pecas: ['Chapéu polvo', 'Bandeira do tridente', 'Cavalo-marinho', 'Bolhas e corais'], bonus: ['Bolha protetora', 'começa com 180 de escudo', { esc: 180 }] },
  { id: 'bruxas', nome: 'Dia das Bruxas', nv: 5, cor: '#e07a1f', preco: 7500, pecas: ['Chapéu de bruxa', 'Bandeira do morcego', 'Fantasminha', 'Névoa verde'], bonus: ['Susto', 'rouba 8% do dano causado como vida', { rou: .08 }] },
  { id: 'natal', nome: 'Natal', nv: 5, cor: '#d23b3b', preco: 6000, pecas: ['Gorro de Natal', 'Bandeira da árvore', 'Rena bebê', 'Neve e presentes'], bonus: ['Presente', 'especial com 1 carga e 60 de escudo', { crg: 1, esc: 60 }] },
  { id: 'heroi', nome: 'Herói', nv: 6, cor: '#e0453a', preco: 10000, pecas: ['Capacete do raio', 'Bandeira do raio', 'Cão de capa', 'Raios'], bonus: ['Superforça', '+8% de dano e espera 4% menos', { atk: .08, vel: .04 }] },
  { id: 'lenda', nome: 'Lendário', nv: 7, cor: '#f5c542', preco: 20000, pecas: ['Elmo dourado', 'Estandarte do dragão', 'Dragão dourado', 'Arco-íris'], bonus: ['Lenda viva', '+7% de dano, defesa e vida, espera 5% menos', { atk: .07, def: .07, vid: .07, vel: .05 }] },
]
// a loja mostra do mais barato ao mais caro; o id da peca (s * 4 + l) nunca muda, para nao embaralhar o que ja foi comprado
export const ORDEM_SETS = SETS.map((_, i) => i).sort((a, b) => SETS[a].preco - SETS[b].preco)
export const PECAS = SETS.flatMap((t, s) => LUGARES.map((L, l) => ({ id: s * 4 + l, s, l, nome: t.pecas[l], preco: Math.round(t.preco * [1, 1.1, 1, .9][l] / 50) * 50, at: L.at, v: [.02, .02, .025, .015][l] * t.nv })))
export const NOME_AT = { atk: 'dano', def: 'defesa', vid: 'vida', vel: 'menos espera', pas: 'passos', esc: 'escudo', crg: 'carga do especial', reg: 'vida por turno', rou: 'roubo de vida' }
// eq = [chapeu, bandeira, mascote, aura] (id da peca ou -1). Soma o que as pecas dao; set completo da o bonus.
export const limpaEq = e => [0, 1, 2, 3].map(l => { const v = e?.[l]; return Number.isInteger(v) && PECAS[v]?.l === l ? v : -1 })
export function somaEq(e) { const r = { atk: 0, def: 0, vid: 0, vel: 0, pas: 0, esc: 0, crg: 0, reg: 0, rou: 0, set: -1 }; if (!e) return r; e = limpaEq(e); for (const v of e) if (v >= 0) r[PECAS[v].at] += PECAS[v].v; if (e[0] >= 0 && e.every(v => v >= 0 && PECAS[v].s === PECAS[e[0]].s)) { r.set = PECAS[e[0]].s; for (const [k, v] of Object.entries(SETS[r.set].bonus[2])) r[k] += v } for (const k of ['atk', 'def', 'vid', 'vel']) r[k] = Math.round(r[k] * 1000) / 1000; return r }
export const txtAt = (k, v) => k === 'reg' ? `+${v} de vida por turno` : k === 'rou' ? `rouba ${Math.round(v * 100)}% do dano` : k === 'pas' ? `+${v} passos` : k === 'esc' ? `+${v} de escudo` : k === 'crg' ? 'especial com 1 carga' : k === 'vel' ? `${Math.round(v * 1000) / 10}% menos espera` : `+${Math.round(v * 1000) / 10}% de ${NOME_AT[k]}`
// grana ganha numa partida
export function premio(p, S, mult) { const g = S.fim && !S.fim.empate && (S.modo === 'times' ? S.fim.time === p.time : S.fim.i === p.i); return Math.max(20, Math.round((40 + p.feito / 4 + p.abates * 60 + (g ? 150 : 0)) * mult / 5) * 5) }
