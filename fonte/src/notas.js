// Novidades de cada atualizacao. A mais nova fica em cima; ao abrir o jogo depois de atualizar, a nota aparece uma vez.
// Para lancar uma atualizacao: acrescente um bloco no topo com v maior que o anterior.
export const NOTAS = [
  { v: 62, data: '31/12/2026', titulo: 'Espíritos novos, baú do chefe e drop melhor', itens: [
    'Os cinco espíritos do Evocador foram refeitos do zero, com pelo, penas, pedra e asas de verdade. Cada evolução muda o corpo, não só a cor.',
    'Agora eles correm, batem asa, viram a cabeça e atacam mexendo patas e braços.',
    'Toda sala de chefe tem um baú especial. Ele abre quando o chefe cai e sempre dá uma peça lendária ou melhor, da sua classe, e encantos.',
    'Em dupla, cada um ganha a sua peça do baú.',
    'Os monstros soltam mais itens, com menos peças comuns. Depois de muitos monstros sem nada bom, a próxima peça vem épica ou melhor.',
    'O loot pula do monstro, e as peças boas mostram o nome no chão na cor da raridade.'] },
  { v: 61, data: '31/12/2026', titulo: 'Espíritos em área e no mesmo nível', itens: [
    'Todos os espíritos do Evocador agora batem em área. O alvo leva o golpe cheio e quem está em volta também se machuca.',
    'O nível dos espíritos é um só. Subiu um, subiram todos, e eles mudam de forma juntos.',
    'Quem tinha espíritos em níveis diferentes fica com o nível do mais forte.'] },
  { v: 60, data: '31/12/2026', titulo: 'Forja mítica organizada', itens: [
    'As receitas míticas agora vêm separadas por conjunto, com o nome em cima, dos mais fortes para os mais fracos.',
    'Filtro por grade (S, A, B, C) e botão para mostrar só as receitas que você já sabe.',
    'Contorno verde: já dá para forjar agora. ✔: você já tem uma peça mítica dessas.'] },
  { v: 59, data: '31/12/2026', titulo: 'Baú gigante', itens: [
    'O baú agora tem 1.000 espaços, e cada espaço guarda uma pilha de peças iguais.',
    'Encantamento e fusão enxergam também o que está no baú. Não precisa mais tirar a peça de lá.',
    'Botão novo no Inventário: Enviar tudo para o baú. Funciona de qualquer lugar fora da dungeon. O que você veste e o que está nos atalhos ficam com você.'] },
  { v: 58, data: '31/12/2026', titulo: 'Peças iguais empilhadas', itens: [
    'Peças iguais agora ficam uma em cima da outra, em um espaço só, na mochila e no baú. O número mostra quantas tem, e a mais forte fica em cima.',
    'O limite de 120 da mochila e de 240 do baú passou a contar pilhas, então cabe muito mais.',
    'Toque na pilha para escolher qual das peças usar, vender ou desmontar. No baú, a pilha inteira muda de lado de uma vez.',
    'Peças com encanto ou elemento diferentes ficam em pilhas separadas, para não se misturarem.'] },
  { v: 57, data: '31/12/2026', titulo: 'Casa e pets fáceis de achar', itens: [
    'A sua casa fica na vila, no lado leste da praça, com telhado vermelho e um coração na porta. É de vocês desde o começo, sem comprar nada. Agora ela tem placa com nome, e a taverna que tapava a porta mudou de lugar.',
    'Ir para casa: botão novo no Mapa e nos Ajustes, de qualquer lugar do mundo de fora. Ao sair, você volta para onde estava.',
    'A raposa Faísca agora já vem com você. Todo pet pega sozinho o loot que cai no chão.',
    'Os pets vão buscar mais longe, correm mais e juntam tudo o que está perto de uma vez.',
    'Botão de Pets no Inventário, para ver, comprar e trocar sem ir até em casa.'] },
  { v: 56, data: '31/12/2026', titulo: 'Chapéu do mago e do evocador', itens: [
    'O chapéu de quem ainda não tem conjunto foi refeito igual ao do retrato: ponta dobrada, aba com fio dourado, fita de couro e fivela grande. Azul para o mago, roxo para o evocador.',
    'Ele também assenta na testa, na medida da cabeça.'] },
  { v: 55, data: '31/12/2026', titulo: 'Chapéus novos para os magos', itens: [
    'Os 18 conjuntos ganharam chapéus com formatos diferentes: a gosma coroada, o vulcão, a cartola do Ceifador, a cabeça de dragão, o gorro de gelo, o capuz da Sombra, o chapéu de pirata, o toucado do Faraó e mais.',
    'Os chapéus agora assentam na testa, no tamanho certo da cabeça, sem o cabelo atravessar.',
    'O retrato do inventário e os ícones também mostram o chapéu certo de cada conjunto. O retrato do mago da Fênix, que não abria, foi consertado.'] },
  { v: 54, data: '31/12/2026', titulo: 'Capas dos conjuntos', itens: [
    'Cada um dos 18 conjuntos agora tem a própria capa, na cor e no estilo dele: penas na Fênix, escamas no Dragão, pelo na Geada e no Caçador de Feras, barra em chamas no Magma e mais.',
    'A capa aparece igual ao desenho dela na mochila, mesmo usada sem o resto do conjunto.',
    'Organizar por Conjunto: junta as peças de cada conjunto, dos mais fortes para os mais fracos. "Poder" agora se chama Força.',
    'O Baú também ganhou os botões de organizar.'] },
  { v: 53, data: '30/12/2026', titulo: 'Caça, laço celestial e espíritos que evoluem', itens: [
    'Clique em um monstro e o herói vai até ele e bate até cair, desviando de paredes, pedras e água. No celular, é só tocar no monstro. Andar cancela, e dá para desligar em Ajustes.',
    'A área de luz das 5 roupas +16 agora luta: a cada segundo fere os monstros em volta, com mais força até o +20.',
    'Laço celestial: com um dos dois usando a área, a dupla causa 8% mais dano e recebe 6% menos quando está perto. Com os dois usando, sobe para 15% e 10%.',
    'Os espíritos do Evocador têm nível próprio e mudam de forma nos níveis 10, 30 e 60. Eles aprendem com os monstros que caem enquanto estão em campo.',
    'Dons novos: no nível 30 cada espírito ganha um efeito só dele e, no 60, ataca 25% mais rápido. Veja as formas em Habilidades, na árvore de Invocação.',
    'Quem já tinha espíritos começa com eles na metade do nível do herói.'] },
  { v: 52, data: '30/12/2026', titulo: 'Pontes firmes e mira automática no mouse', itens: [
    'As pontes agora são sólidas: o herói, os monstros e os pets sobem no arco das tábuas em vez de afundar, e o corrimão segura dos dois lados. Ainda dá para pular por cima.',
    'Atacar com o mouse mira sozinho no monstro mais próximo. Se o ponteiro estiver em cima de um monstro ao alcance, ele tem a preferência. As habilidades seguem a mesma regra.',
    'Em Ajustes, dá para voltar a mirar no ponteiro.'] },
  { v: 51, data: '30/12/2026', titulo: 'Botão para as outras poções', itens: [
    'Novo botão ao lado dos buffs, com Alt+4: bebe de uma vez as poções de velocidade, defesa, força e sol que você escolher.',
    'No automático, elas são bebidas de novo assim que o efeito acaba e há monstro por perto. Botão direito liga e desliga; no celular, segure o ícone.',
    'As poções do Doutor Ático agora ficam guardadas: compre várias e use quando quiser. Antes o efeito começava na hora da compra.',
    'Elas também podem ir para a barra de atalhos, pela mochila, em Materiais. O tempo que falta aparece junto dos efeitos ativos.'] },
  { v: 50, data: '29/12/2026', titulo: 'Soulshot em todo dano', itens: ['O soulshot agora estoura toda vez que o seu golpe causa dano. Nas magias que acertam várias vezes, como pilar de fogo, tempestades e chuva de flechas, ele estoura em cada acerto, e também na queimadura e no veneno que elas deixam.', 'O gasto não mudou: uma carga por golpe ou magia usada.', 'Na tela de encantar, fundir pergaminhos virou dois botões pequenos no topo.'] },
  { v: 49, data: '29/12/2026', titulo: 'Celestial na cor do elemento', itens: ['O brilho celestial da arma agora segue a cor do elemento dela: auréola, lâmina, estrelas, círculo e asas. Sem elemento, continua dourado.', 'Com elmo, peito, luvas, botas e capa em +16 ou mais, uma área de luz cerca o herói, também na cor do elemento.'] },
  { v: 48, data: '29/12/2026', titulo: 'Visual do conjunto em qualquer raridade', itens: ['Vestir as 5 peças da mesma linha (elmo, peito, luvas, botas e capa) agora muda o visual do herói, sejam elas raras, épicas ou lendárias. Antes só valia para as peças "De conjunto".', 'Os bônus do conjunto continuam sendo das peças "De conjunto" e Míticas. O inventário mostra quantas peças faltam.'] },
  { v: 47, data: '29/12/2026', titulo: 'Brilho celestial e o caminho até +20', itens: [
    'Arma +16 ganha brilho celestial: lâmina de luz, auréola e estrelas em volta. Em +18 acende um círculo de luz no chão, e em +20 abrem asas de luz.',
    'Encanto celestial: um pergaminho raríssimo, o único que passa do +16. Leva qualquer peça até +20 e, se falhar, a peça continua como estava.',
    'Onde achar: titãs, chefes a partir do andar 17, chefe da semana, desafio da semana, Vésper e a cada 50 andares da Torre sem Fim.',
    'Em Ajustes, os volumes agora deslizam de 1 em 1.'] },
  { v: 46, data: '29/12/2026', titulo: 'A espada vira ponteiro', itens: [
    'No PC, o mouse agora é uma espada: a ponta da lâmina é onde você clica. Ela solta pó dourado ao se mover.',
    'Em cima de um monstro a lâmina fica em brasa, e cada clique dá um corte com faíscas. Nos botões ela fica dourada.',
    'Em Ajustes, escolha o tamanho Normal ou Grande, ou volte para o ponteiro do sistema.'] },
  { v: 44, data: '29/12/2026', titulo: 'Barras, modo automático e pausa', itens: [
    'Agora são três barras de habilidades. Troque pelo botão com o número ou com a tecla Tab. Em Habilidades, escolha a barra antes de escolher o botão.',
    'Poção, soulshot e buffs saíram da barra e ganharam lugar próprio, com Alt+1, Alt+2 e Alt+3. As barras ficam só para as habilidades.',
    'Modo automático: a poção é bebida na porcentagem de vida que você escolher, o soulshot sai em todo golpe e os buffs se renovam na luta. Botão direito no ícone liga e desliga; no celular, segure o ícone ou toque na engrenagem.',
    'O fôlego dura bem mais: cerca de 14 segundos correndo em luta e quase 30 fora dela. Esquivar e pular gastam metade, e ele volta mais rápido.',
    'Arraste habilidades e itens (armas, poção, cargas, mapa) para a barra. No PC são 8 espaços, nas teclas 1 a 8; no celular são 6, e basta segurar o ícone e arrastar. Para tirar, arraste para fora.',
    'Duas armas na barra: um toque troca de uma para a outra no meio da luta.',
    'Pergaminhos de encantar também se fundem: 3 comuns viram 1 bênção, e 3 bênçãos viram 1 divino. Fica na ferraria, em Fundir 3 em 1, e na tela de encantar.',
    'O jogo pausa ao abrir um menu quando você joga sozinho. Dá para desligar em Ajustes.'] },
  { v: 43, data: '29/12/2026', titulo: 'Combos, eventos e desafio da semana', itens: [
    'Combos entre as classes: um deixa o efeito no monstro e o outro completa com o golpe certo. São 6, como Estilhaço (congelado + golpe de guerreiro ou arqueiro) e Condução (molhado ou congelado + raio). Dá para fazer sozinho, mas em dupla é bem mais forte. A lista fica na janela de habilidades, botão Combos.',
    'Eventos no mapa aberto: de tempos em tempos a vila é invadida, uma caravana pede escolta ou um portal das sombras se abre. O aviso aparece no topo da tela, com a direção e a distância, e o lugar fica marcado no mapa.',
    'Desafio da semana, na Torre sem Fim: 5 ondas e um chefe com uma regra que muda toda semana. O prêmio é uma peça de um conjunto escolhido só para aquela semana.',
    'Os 11 conjuntos que ainda usavam armas comuns agora têm armas próprias, do guerreiro, do arqueiro e do mago.',
    'O mapa grande mostra os eventos, e as capas e o brilho no chão seguem a cor de cada conjunto.'] },
  { v: 42, data: '29/12/2026', titulo: 'Câmera mais limpa', itens: ['Saiu o efeito que abria um buraco nas casas e paredes na frente do herói. Se algo tapar a visão, é só girar a câmera.'] },
  { v: 41, data: '29/12/2026', titulo: 'Um espírito por vez', itens: [
    'O Evocador agora tem um espírito de cada vez, e ele fica com você até cair, ser trocado ou você mandar embora. Para dispensar, use a mesma habilidade de novo.',
    'Cada um ficou bem mais forte e com um papel: lobo para um alvo forte, fogo-fátuo para lutar de longe, golem para apanhar no seu lugar, aves para grupos e chefes.',
    'O dragão toma o lugar do espírito por 25 segundos. Depois o espírito volta.',
    'Longe da luta o espírito recupera a vida sozinho, e a força dele acompanha a sua.'] },
  { v: 40, data: '29/12/2026', titulo: 'Evocador, a nova classe, e câmera livre', itens: [
    'Nova classe: Evocador, o mago de apoio. São 27 habilidades em três árvores: Invocação (lobo, fogo-fátuo, golem, aves e dragão que lutam por você), Bênçãos (força, velocidade, proteção e cura para a dupla) e Maldições (deixa os monstros fracos, lentos, presos e marcados).',
    'O Evocador usa os cajados, as peças e os conjuntos do mago. Os espíritos entram com você na dungeon e o golem apanha no seu lugar.',
    'Câmera livre: no PC, arraste com o botão direito ou o do meio; no celular, arraste o dedo no lado direito. A bússola embaixo do minimapa centraliza. Dá para desligar em Ajustes.',
    'Fusão: as 3 peças agora têm que ser do mesmo conjunto. Três mantos azuis da Engrenagem viram um roxo da Engrenagem.',
    'Barra de vida mais larga, bênçãos e espíritos ativos com o tempo que falta, e o botão de interação sem moldura.'] },
  { v: 39, data: '28/12/2026', titulo: 'Pilar que puxa, muralha que segura', itens: [
    'Pilar de fogo: a coluna agora puxa os monstros em volta para o centro dela enquanto queima. Elites resistem um pouco, titãs resistem bastante e chefes não são puxados.',
    'Muralha de fogo: nenhum monstro atravessa andando nem na investida, e quem está do outro lado não acerta golpe de perto. Tiros passam por cima, chefes podem saltar e dá para dar a volta pelas pontas.',
    'Buraco negro: puxa com força contínua, sem soluços.'] },
  { v: 38, data: '28/12/2026', titulo: 'Mago de chapéu e onde achar materiais', itens: [
    'Mago com conjunto completo agora mostra o rosto e usa um chapéu de mago com o tema do conjunto: 18 chapéus novos, no jogo e na ilustração do inventário.',
    'Na ferraria e nas outras lojas, toque em qualquer material para ver onde conseguir: monstros, chefes, andares, colheita e quem vende.',
    'As receitas míticas que você ainda não achou já mostram o que vão precisar.'] },
  { v: 37, data: '28/12/2026', titulo: 'Vila mais medieval', itens: [
    'Saíram os letreiros grandes e o piso colorido da praça. No lugar, tabuletas de guilda entalhadas em madeira, penduradas por correntes, que balançam com o vento.',
    'Cada setor tem o seu símbolo: bigorna, frasco, livro e pergaminho. Flâmulas de pano marcam os cantos, e o chão virou calçamento de pedra gasto.'] },
  { v: 36, data: '28/12/2026', titulo: 'Apagar herói', itens: [
    'Na tela inicial, a lixeira ao lado do herói apaga ele deste aparelho e da nuvem. O jogo pede confirmação e deixa copiar um backup antes.'] },
  { v: 35, data: '28/12/2026', titulo: 'Um escudo para cada conjunto', itens: [
    'São 18 escudos novos, cada um com o tema do seu conjunto: caveira no Ceifador, concha e coral no Abismo, flor de cerejeira no Xogum, engrenagem, sol, escamas de dragão e mais.',
    'Com o conjunto completo, o escudo é o do conjunto. Sem o conjunto, ele combina com a espada.',
    'Corrigido: arqueiro e mago eram criados como guerreiros por dentro. Agora cada classe tem as suas habilidades, as suas armas e o seu jeito de atacar. Heróis já criados foram consertados, com os pontos de volta e as peças convertidas.',
    'Quase tudo o que cai agora serve para a sua classe: arcos para o arqueiro, cajados para o mago, espadas para o guerreiro.'] },
  { v: 34, data: '28/12/2026', titulo: 'Um estouro para cada monstro', itens: [
    'Acertou vários monstros de uma vez? Cada um leva a sua pancada, em sequência rápida.',
    'Com a carga de alma ligada, a energia estoura em cada monstro atingido, com clarão, raios e som próprio. A abençoada estoura em dourado e mais grave.'] },
  { v: 33, data: '28/12/2026', titulo: 'Sons novos de impacto', itens: [
    'A carga de alma agora solta uma descarga de raio ao ser ativada.',
    'Acertar um monstro tem uma pancada de marreta, mais baixa que a carga. O crítico bate mais grave e mais forte.'] },
  { v: 32, data: '28/12/2026', titulo: 'Manequins, parede de armas e uma grade por conjunto', itens: [
    'Cada conjunto agora tem uma grade só, sempre a mesma, de NG até S. O que muda de uma peça para outra é a raridade, e a fusão continua subindo a raridade.',
    'Manequins no baú: um para cada um dos 18 conjuntos. Guarde as peças e veja o conjunto se montar em cores. Dá para vestir tudo com um botão.',
    'Parede de armas no baú: um lugar para cada arma de cada conjunto da sua classe. As que faltam aparecem apagadas.',
    'Chefes mais fundos agora soltam os conjuntos B, A e S, que antes só saíam da ferraria.',
    'O mesmo item tem sempre o mesmo nome. Suas peças antigas mudaram de nome e algumas de visual, mas não perderam força.',
    'A loja da armeira vende peças do nível dos seus andares, e as míticas pedem nível de herói conforme a grade.'] },
  { v: 31, data: '28/12/2026', titulo: 'Missões para abrir novos caminhos', itens: [
    'As outras árvores de habilidade agora se conquistam com missões da Capitã Helena, na praça. A segunda a partir do nível 20 e a terceira a partir do 40.',
    'São três etapas: caçar monstros de elite, derrotar um chefe e vencer uma arena com ondas de monstros e um chefe no fim. Caiu? Volta para a vila e tenta de novo.',
    'Cada missão abre a árvore e dá 3 pontos de habilidade, ouro, experiência e materiais raros.',
    'Quem já tinha as árvores extras abertas mantém tudo o que aprendeu. Para subir mais nelas, cumpra a missão.'] },
  { v: 30, data: '28/12/2026', titulo: 'Grades, fusão do mesmo item e habilidades que custam', itens: [
    'Fusão refeita: junte 3 peças iguais e da mesma raridade e a mais forte sobe de raridade. Continua sendo o mesmo item, com o mesmo nome, encanto, elemento e bônus. Vale até para a peça que você está usando.',
    'Grades: toda peça mostra uma letra, NG, D, C, B, A ou S. S é a mais forte. O Poder é o número que compara duas peças de qualquer tipo, e a mochila organiza por ele.',
    'Habilidades: cada nível custa mais pontos (1, 1, 2, 2 e 3) e pede nível do herói. As supremas custam o dobro e começam no nível 30.',
    'Habilidades de área batem com força total em 3 monstros e mais fraco nos outros. Acabou varrer a sala com um botão.',
    'Andares baixos agora acompanham o seu herói. No Tranquilo eles continuam fáceis.',
    'Ao criar uma peça, a ferraria mostra a grade e a faixa de força. A força exata e os bônus seguem no sorteio.'] },
  { v: 29, data: '28/12/2026', titulo: 'Fusão, baú e um desafio de verdade', itens: [
    'Fundir 3 em 1: na ferraria do Bruno, 3 itens do mesmo grau viram 1 do grau seguinte. Comum vira raro, depois épico, lendário, de conjunto e mítico. Três do mesmo tipo garantem o tipo.',
    'Baú: na praça, ao lado da pedra de viagem, e dentro da sua casa. Cabem 240 itens. Dá para abrir o baú dos seus outros heróis e passar peças para eles.',
    'Dificuldade refeita: os monstros agora crescem junto com você e os andares altos voltaram a dar trabalho. Em Ajustes você escolhe Tranquilo, Normal ou Difícil; vale a escolha de quem abriu a sala.',
    'Habilidades valem mais a cada ponto: a força cresce bem mais por nível, o nível 3 recarrega mais rápido e o nível 5 dá um bônus especial. A árvore mostra tudo.',
    'A poção cura 35% da vida e espera 12 segundos. O roubo de vida tem limite por segundo. Quem joga com um parceiro bem mais forte apanha menos.',
    'Botão Sair na tela inicial.'] },
  { v: 28, data: '28/12/2026', titulo: 'Item importante aparece grande', itens: [
    'Pegou lendário, peça de conjunto, mítico, troféu de chefe, bênção, encanto divino, pó de estrela ou receita? O nome aparece grande na tela, com a figura e a cor da raridade.',
    'Se a peça for melhor que a sua, o aviso diz. Épico só aparece quando for melhor.',
  ] },
  { v: 27, data: '28/12/2026', titulo: 'Som dos golpes', itens: [
    'O barulho de corte ao atacar saiu. Agora o som toca, baixinho, só quando o golpe acerta.',
    'A carga de alma ficou mais suave: energia que sobe e fecha num baque grave.',
    'O brilho do encantamento agora fica só na arma. O escudo voltou ao normal.',
  ] },
  { v: 26, data: '28/12/2026', titulo: 'Menu novo, com fundo vivo', itens: [
    'O menu inicial ganhou uma ilustração animada: moinho girando, cachoeira, pétalas e vagalumes. Seu herói aparece no círculo de pedra com o equipamento que está usando.',
  ] },
  { v: 25, data: '28/12/2026', titulo: 'A praça arrumada', itens: [
    'A vila agora tem quatro setores com piso colorido e letreiro: Equipamentos, Poções, Encantamentos e Missões. Todas as barracas ficam de frente para você.',
    'Chegue perto de uma barraca para ler o que ela faz.',
    'Loja de morador que ainda está preso aparece como lote vazio, com o andar onde ele está.',
    'A pedra de viagem ficou no centro da praça, o poço na saída de baixo e o mural de rumores junto das missões.',
  ] },
  { v: 24, data: '28/12/2026', titulo: 'Cada habilidade com a sua cara', itens: [
    'As 55 habilidades ativas ganharam um movimento de corpo próprio: agachar, saltar, girar, cravar a arma, mirar para o alto, mortal para trás.',
    'As que pareciam iguais foram redesenhadas: labaredas em espiral, flecha-broca, canhão de luz, floco de neve gigante, corrente de ferro, raízes, portais, escudos de ouro e muito mais.',
    'As cores das magias agora aparecem de verdade em chão claro, como na vila e na praia. Antes tudo virava um clarão branco.',
    'No teclado, interagir agora é na letra E. A primeira habilidade passou para a letra F.',
  ] },
  { v: 23, data: '28/12/2026', titulo: 'Mochila maior e limpeza rápida', itens: [
    'A mochila agora guarda 120 itens.',
    'Vender ou desmontar tudo: escolha a categoria e os graus, veja quanto vale e confirme. Está na mochila e na loja. Por segurança, peças de conjunto, encantadas e a melhor de cada tipo ficam de fora até você desligar.',
    'A carga de alma ganhou um som novo, com estalo e lâmina vibrando. Em Ajustes dá para usar um arquivo de som seu, só no seu aparelho.',
  ] },
  { v: 22, data: '28/12/2026', titulo: 'App próprio para Android', itens: [
    'O Eldoria agora tem um aplicativo de verdade para Android, que não depende do Chrome. Toque em Instalar app para baixar.',
    'O botão Levar meus heróis passa o seu progresso do navegador para o aplicativo.',
    'Entrar com Google funciona no aplicativo: ele abre o navegador, você escolhe a conta e volta conectado.',
    'A tecla F dos avisos de ação ficou nítida: letra maior, sem sombra.',
  ] },
  { v: 21, data: '28/12/2026', titulo: 'Barra mais leve', itens: ['No computador, a barra de ações perdeu a moldura de madeira: ficaram só os espaços, no mesmo estilo dos ícones da direita.'] },
  { v: 20, data: '28/12/2026', titulo: 'A rainha sem aurora', itens: [
    'A história ganhou quatro atos, uma vilã e um final. Vésper espera no Trono sem Sol; antes, acendam as oito lanternas, uma em cada região.',
    'Vocês têm uma casa na vila: troféus dos chefes, conjuntos expostos, lareira, cama e horta. A horta cresce com o jogo fechado, e regar a do parceiro adianta a colheita.',
    'Cinco pets para conquistar. Eles correm atrás do que cai no chão. O primeiro já espera no quintal.',
    'Cargas de alma: ligue com G ou no botão azul. Cada golpe gasta uma, acende a arma e bate 50% mais forte. As abençoadas dobram o dano.',
    'Em dupla: quem cai pode ser levantado pelo parceiro, portas com duas placas guardam baús dourados, e a barra da dupla solta um golpe combinado (tecla X).',
    'Torre sem Fim, com recorde sozinho e em dupla, e um chefe da semana com prêmio próprio. Ficam na torre de pedra, no oeste da vila.',
    'O brilho das armas encantadas agora aparece na cor certa também em chão claro.',
    'Três missões do dia, com baú extra para quem completa todas.',
  ] },
  { v: 19, data: '28/12/2026', titulo: 'Conjuntos novos de corpo inteiro', itens: [
    'Os 18 conjuntos completos ganharam modelos novos, muito mais detalhados, em versão masculina e feminina.',
    'O inventário mostra seu personagem em pintura, com uma ilustração própria para cada conjunto. O botão 3D continua ali, e o jogo lembra qual você prefere.',
    'Materiais de verdade nos conjuntos: metal reflete, joias e lava brilham, tecido e couro ficam foscos.',
    'Mochila: organize por grau, por força ou por tipo.',
    'Arraste qualquer janela pela faixa do título, puxe o canto para diminuir e minimize no botão –. Fora do centro, dá para jogar com ela aberta.',
    'Controle de videogame no PC, no jogo e nos menus.',
    'O jogo abre sempre na imagem normal, sem filtro. Os estilos continuam em Ajustes.',
  ] },
  { v: 18, data: '28/12/2026', titulo: 'Mapa de verdade', itens: [
    'Minimapa no canto da tela, no mundo e nas dungeons: mostra monstros, parceiro, moradores, baús por perto, pedras de viagem e saídas. Toque nele para abrir o mapa grande.',
    'O mapa grande agora é o próprio mundo visto de cima. Arraste para andar, aproxime com a roda ou dois dedos e toque numa região para ir até ela.',
    'O que você ainda não descobriu fica coberto por névoa.',
    'Os biomas se misturam aos poucos: o chão muda de cor em degradê e as plantas de um entram no outro. A costa do mundo deixou de ser reta.',
  ] },
  { v: 17, data: '28/12/2026', titulo: 'O mundo ficou três vezes maior', itens: [
    'Quatro regiões novas, além das antigas: Pântano dos Sussurros, Ilhas dos Náufragos, Floresta de Cristal e Deserto dos Ossos. Do nível 13 ao 25, com 16 monstros novos.',
    'Pedras de viagem: toque para despertar e depois vá de uma a outra. A primeira fica na praça.',
    'Um titã dorme em cada região nova. Melhor ir em dupla.',
    'Bem mais monstros nas dungeons, e bandos espalhados pelo mundo. Cada monstro deixa um pouco menos coisa no chão, para não virar bagunça.',
    'Quatorze segredos novos, dois moradores escondidos, três dungeons secretas e mais oito pedaços de coração.',
    'O mapa agora tem a visão de perto e a do mundo todo.',
  ] },
  { v: 16, data: '27/12/2026', titulo: 'Ícones novos dos conjuntos', itens: [
    'Os 18 conjuntos ganharam ícones refeitos a partir das armaduras novas: elmo, peitoral, luvas, botas e capa de cada um.',
  ] },
  { v: 15, data: '27/12/2026', titulo: 'Praça dos ofícios', itens: [
    'Corrigido: no computador a tela do jogo aparecia encolhida num canto.',
    'Encantar ficou claro: o que você veste fica num quadro verde, e a mochila em outro. A peça escolhida mostra um selo de Equipado ou Na mochila.',
    'Os moradores agora ficam em volta da praça, de frente para você, com o ofício escrito em cima.',
    'Cada um ganhou seu lugar: forja acesa, tenda de armas, mercado, estufa de flores, biblioteca, caldeirão, boca de mina, círculo de cristal e mural de missões.',
  ] },
  { v: 14, data: '27/12/2026', titulo: 'Menos bagunça, mais encantos', itens: [
    'Cai menos coisa no chão: o ouro vem em menos pilhas, com o mesmo total, e há menos materiais e peças comuns.',
    'Pergaminhos de encantar caem quase o dobro, e os chefes soltam mais bênçãos.',
    'Novo Encanto divino, verde: 100% de chance em qualquer nível. Cai de chefes, elites e baús dourados, e raramente de monstros comuns.',
    'Forjar, encantar e infundir agora têm animação: a peça brilha quando dá certo, racha quando falha e se parte quando quebra.',
  ] },
  { v: 13, data: '27/12/2026', titulo: 'Instalar ficou mais fácil', itens: [
    'O botão Instalar app agora também aparece na criação do primeiro herói e nos Ajustes, dentro do jogo.',
    'Se o jogo já está instalado, ele avisa e mostra onde achar o ícone.',
    'Quem abre o link dentro de outro aplicativo ganha um botão para ir direto ao Chrome.',
  ] },
  { v: 12, data: '27/12/2026', titulo: 'Convites e amigos', itens: [
    'Toque no código da partida para convidar: o botão do WhatsApp manda um link, e quem tocar nele já entra no seu mundo.',
    'Novo botão Amigos no menu: cada conta tem um código de amigo. Adicione pelo código ou pelo link.',
    'A lista mostra quem está jogando agora, com um botão Entrar para cair direto na partida da pessoa.',
    'Quem joga junto com você entra na sua lista de amigos sozinho. Amigos precisam de conta (botão Conta).',
  ] },
  { v: 11, data: '27/12/2026', titulo: 'Conversa por voz', itens: [
    'Novo botão de microfone ao lado do mapa (tecla V no PC). Toque para falar com quem está na sua partida.',
    'Quando alguém liga o microfone, os outros já passam a ouvir, mesmo sem ligar o deles.',
    'O botão fica verde quando você fala e amarelo quando alguém está falando.',
    'Em Ajustes dá para regular o volume da voz. Com fone de ouvido o som fica melhor e sem eco.',
  ] },
  { v: 10, data: '27/12/2026', titulo: 'Loja de equipamentos', itens: [
    'Dona Clara, a armeira, chegou à vila (ao lado do mercado). Ela vende armas, armaduras e joias do seu nível e compra o que sobra na mochila.',
    'O estoque dela muda a cada dia e quando você sobe de nível. Também dá para pagar para trazer estoque novo na hora.',
    'O inventário agora abre mostrando o personagem em 3D, com o que ele está vestindo de verdade. O botão Pintura mostra a ilustração.',
    'Contorno do estilo Desenho mais limpo: menos sujeira no capim e em detalhes miúdos.',
  ] },
  { v: 9, data: '27/12/2026', titulo: 'O mundo secreto', itens: [
    'Pedaços de coração: são 8 escondidos pelo mundo. Cada 4 viram um coração inteiro, com +40 de vida e +3% de dano para sempre.',
    '3 dungeons secretas com tesouro no fundo: a Cripta do Sino, a Caverna do Eremita e o Forno Esquecido. Cada uma precisa ser descoberta.',
    '3 moradores escondidos: um pescador na praia, um eremita que só fala por charada e um mercador mascarado.',
    '4 enigmas novos: a estátua faminta, o guardião da memória, os três tambores e a corrida dos marcos.',
    'Leia a placa de rumores na praça da vila para as primeiras pistas. A lista completa fica na aba Segredos do mapa.',
  ] },
  { v: 8, data: '27/12/2026', titulo: 'Mapa novo e mapa das dungeons', itens: [
    'O mapa do mundo foi redesenhado em pergaminho, com casas, pontes, árvores, montanhas e os nomes das regiões.',
    'Nova aba Dungeon no mapa: o andar vai sendo desenhado conforme você explora.',
    'Novo item Mapa da dungeon: revela o andar inteiro, os baús, a saída, a descida e o chefe. Seu Bento vende por 120 de ouro e os baús da dungeon às vezes guardam um.',
    'Músicas de RPG e efeitos sonoros gravados no lugar dos sons simples.',
    'Nova arma do guerreiro: Espadão, de duas mãos, com golpe largo e longo. Cai dos monstros e pode ser forjado.',
    'Mago mais forte: ataque básico mais rápido e com mais dano, e todas as magias de mago causam 30% a mais.',
    'Arqueiro com mais crítico: 20% de chance de base e críticos mais pesados.',
    'O chapéu inicial do mago agora tem a cor da roupa.',
  ] },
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
