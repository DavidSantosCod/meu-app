// Historia, pets, zonas especiais, torre, missoes do dia e chefe da semana. So dados e contas: nada de tela aqui.
export const CASA = 950, SEMANA = 951, FINAL = 952, DESAFIO = 953, TORRE = 1000
export const eTorre = z => z > TORRE, eEspecial = z => z >= CASA, eSecreta = z => z >= 900 && z < CASA
// ---------------- cargas de alma (o golpe carregado): gasta uma a cada ataque
export const CARGAS = { 1: { mat: 'carga', mult: 1.5, cor: '#8fdcff' }, 2: { mat: 'carga_b', mult: 2, cor: '#ffe28a' } }
// ---------------- pets. b: bonus pequeno enquanto acompanha; jeito: como anda
export const PETS = {
  raposa: { nome: 'Raposa', apelido: 'Faísca', i: 4, jeito: 'pata', cor: '#ff9a4a', b: { vel: 4 }, bd: '+4% de velocidade', como: 'Já é sua desde o começo.', vel: 9.5 },
  gato: { nome: 'Gato', apelido: 'Cinza', i: 5, jeito: 'pata', cor: '#c8ccdc', b: { crit: 3 }, bd: '+3% de crítico', como: 'Custa 1500 de ouro em peixe. Compre aqui mesmo.', preco: 1500, vel: 9.5 },
  gosminha: { nome: 'Gosminha', apelido: 'Pudim', i: 8, jeito: 'pula', cor: '#59d4ff', b: { regen: .4 }, bd: 'recupera vida aos poucos', como: 'Complete as três missões do dia em 3 dias.', vel: 8.6 },
  coruja: { nome: 'Coruja', apelido: 'Lua', i: 6, jeito: 'voa', cor: '#b69ae6', b: { recarga: 5 }, bd: '5% menos recarga', como: 'Mora no andar 10 da Torre sem Fim.', vel: 10.5 },
  dragao: { nome: 'Dragãozinho', apelido: 'Brasa', i: 7, jeito: 'voa', cor: '#ff7a4a', b: { danoP: .05 }, bd: '+5% de dano', como: 'Nasce do ovo do chefe da semana: vença 2 semanas.', vel: 10 },
}
export const ALCANCE_PET = 14, BOCA_PET = 1.9 // ate onde o pet vai buscar, contando do dono, e o que ele junta de uma vez
// ---------------- horta: tempo em minutos
export const PLANTAS = {
  erva: { nome: 'Erva rosa', ouro: 20, min: 20, da: { erva: 4 }, m: 'coleta/erva' }, erva_fria: { nome: 'Erva fria', ouro: 45, min: 45, da: { erva_fria: 4 }, m: 'coleta/erva_fria' },
  erva_sol: { nome: 'Erva do sol', ouro: 80, min: 90, da: { erva_sol: 4 }, m: 'coleta/erva_sol' }, cristal: { nome: 'Flor de cristal', ouro: 180, min: 240, da: { cristal: 3, carga: 60 }, m: 'coleta/cristal' },
}
export const VASOS = 4
// ---------------- datas (hora do aparelho)
const p2 = n => String(n).padStart(2, '0')
export const diaDe = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`
export const semanaDe = (d = new Date()) => { const t = new Date(d.getFullYear(), d.getMonth(), d.getDate()), k = (t.getDay() + 6) % 7; t.setDate(t.getDate() - k); return diaDe(t) } // a segunda-feira que abre a semana
export const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
export const faltaSemana = (d = new Date()) => 7 - (d.getDay() + 6) % 7
// ---------------- chefe da semana
const AFIXOS = [{ nome: 'Enfurecido', d: 'Bate mais forte e descansa menos.', dano: 1.45, ritmo: .7 }, { nome: 'Gigante', d: 'Muito mais vida e golpes maiores.', vida: 1.7, tam: 1.3 }, { nome: 'com Escolta', d: 'Nunca luta sozinho.', escolta: 1 }, { nome: 'Veloz', d: 'Corre e golpeia sem parar.', vel: 1.6, ritmo: .6 }]
export const chefeSemana = (s = semanaDe()) => { const n = Math.floor(Date.parse(s + 'T12:00:00Z') / 6048e5), t = ['rei', 'matriarca', 'colosso', 'ceifador', 'guardiao'][n % 5]; return { s, tipo: t, tema: n % 5, ...AFIXOS[n % 4], afixo: AFIXOS[n % 4].nome } }
// ---------------- desafio da semana: 5 ondas e um chefe com uma regra que muda tudo
export const REGRAS = [
  { id: 'bomba', nome: 'Pavio curto', d: 'Todo monstro explode um segundo depois de cair. Bata e saia de perto.' },
  { id: 'vidro', nome: 'Feitos de vidro', d: 'Vocês causam o dobro de dano, e recebem quase o dobro também.' },
  { id: 'seca', nome: 'Sem poção', d: 'Poções e descanso não curam. Cada monstro derrotado devolve um pouco de vida.' },
  { id: 'relogio', nome: 'Contra o relógio', d: 'Vocês têm 90 segundos. Cada monstro derrotado devolve 6, e os de elite, 12.' },
  { id: 'gemeos', nome: 'Dois no lugar de um', d: 'Quem cai se parte em dois menores. Ataques em área valem ouro.' },
  { id: 'gigantes', nome: 'Terra de gigantes', d: 'Poucos monstros, todos enormes, com muito mais vida e força.' },
]
const semN = s => Math.floor(Date.parse(s + 'T12:00:00Z') / 6048e5)
export const desafioSemana = (s = semanaDe()) => { const n = semN(s); return { s, n, tema: (n * 2 + 1) % 5, ...REGRAS[n % REGRAS.length] } }
// ---------------- torre: nivel dos monstros por andar, sem teto
export const nivelTorre = n => Math.round(3 + n * 1.35 + Math.max(0, n - 20) * .5)
export const premioTorre = n => ({ ouro: 40 + n * 14, xp: Math.round(60 + n * 38 + n * n * 1.4), mat: { carga: 10 + Math.min(60, n * 2), ...(n % 5 ? {} : { cristal: 2, estrela: 1, carga_b: 25 }), ...(n % 10 ? {} : { d_arma: 1, d_armadura: 1 }), ...(n % 50 ? {} : { e_ceu: 1 }) } })
export const partidasTorre = r => { const l = [1]; for (let n = 11; n <= r + 1; n += 10) l.push(n); return l.slice(-5) }
// ---------------- historia
export const ATOS = [
  { ate: 4, nome: 'As gaiolas', img: 1, conto: [['', 'Eldoria sempre teve uma Aurora: uma luz mansa que ficava acesa mesmo de noite. Há trinta dias ela apagou.'], ['', 'Na mesma noite a terra se abriu, e o que mora embaixo aprendeu o caminho até a vila. Gente foi levada em gaiolas.'], ['capita', 'Não sei quem fez isso. Sei quem está faltando na mesa. Desça e traga eles de volta.']] },
  { ate: 12, nome: 'Os cinco guardiões', img: 2, conto: [['escriba', 'As gaiolas tinham um selo. O mesmo selo em todas: um sol partido. É a coroa de Vésper.'], ['', 'Vésper foi a guardiã da Aurora. A última pessoa em Eldoria que deveria querer a noite.'], ['escriba', 'Ela pôs um guardião em cada fundo de dungeon. Se eles caírem, ela vai ter de aparecer.']] },
  { ate: 18, nome: 'As oito lanternas', img: 3, conto: [['', 'O Guardião Solar caiu, e a luz dele não voltou para o céu. Correu para fora da vila, em oito pedaços.'], ['vesper', 'Vocês são barulhentos. Eu passei anos acesa sozinha, sabiam? Ninguém nunca perguntou se eu tinha frio.'], ['capita', 'Então era ela. Existem oito lanternas antigas, uma em cada região. Se acenderem todas, a Aurora encontra o caminho.']] },
  { ate: 20, nome: 'A rainha sem aurora', img: 4, conto: [['bruxa', 'Oito acesas. Dá para ver daqui, e dá para ver de lá também. Ela sabe que vocês vão.'], ['vesper', 'Venham, então. Um de vocês vai entender. Depois de um tempo, o escuro para de doer.'], ['', 'No canto oeste da vila, uma porta que nunca existiu está aberta.']] },
]
export const atoDe = k => Math.max(0, ATOS.findIndex(a => k < a.ate) < 0 ? ATOS.length : ATOS.findIndex(a => k < a.ate))
export const FIM = [['', 'A coroa cai antes dela. No chão, sem a coroa, Vésper é só alguém muito cansada.'], ['vesper', 'Vocês vieram em dois. Eu segurei aquela luz sozinha a vida inteira e nunca pensei em pedir ajuda.'], ['', 'A Aurora volta devagar, como quem não quer acordar ninguém. Desta vez, a vila inteira faz turnos para cuidar dela.'], ['capita', 'E ela? Vai ficar. Tem gente ensinando a plantar horta. É um começo.']]
// passos novos, depois dos 12 primeiros. t: fala = conversar com; luz = acender lanternas; tita = titas derrubados; mata = derrotar
export const PASSOS = [
  { t: 'fala', a: 'eremita', n: 1, nome: 'Quem lembra dela', d: 'O Eremita Anselmo conheceu Vésper. Ele mora nos Picos Gelados, ao norte da vila.', r: { ouro: 900, xp: 1800, mat: { carga: 200 } }, diz: 'Vésper? Eu levava lenha para ela. Era uma menina com um dom e um posto que não acabava nunca. Pedi que alguém dividisse o turno. Riram de mim, então vim morar no frio. As lanternas são oito, e a primeira fica no Bosque.' },
  { t: 'luz', a: ['bosque', 'praia'], n: 2, nome: 'Duas luzes perto de casa', d: 'Acenda as lanternas do Bosque Sussurrante e da Praia do Sol. Elas chamam sombras: aguente até a última cair.', r: { ouro: 1000, xp: 2200, mat: { carga: 200, cristal: 4 } } },
  { t: 'luz', a: ['picos', 'queimada'], n: 2, nome: 'O gelo e a brasa', d: 'Acenda as lanternas dos Picos Gelados e da Terra Queimada.', r: { ouro: 1200, xp: 2800, mat: { carga_b: 100, d_armadura: 1 } } },
  { t: 'fala', a: 'bruxa', n: 1, nome: 'A bruxa sabe', d: 'Morgana mora no canto de baixo do Pântano dos Sussurros. Pergunte de onde vêm as sombras.', r: { ouro: 1200, xp: 3000, mat: { erva_sol: 6, erva_fria: 6 } }, diz: 'As sombras? São as noites dela, querido. Cada noite que ela passou sozinha virou uma. Não odeie as coitadas. Mas bata com força, que elas mordem.' },
  { t: 'luz', a: ['pantano', 'ilhas'], n: 2, nome: 'Luzes afogadas', d: 'Acenda as lanternas do Pântano dos Sussurros e das Ilhas dos Náufragos.', r: { ouro: 1600, xp: 3800, mat: { carga_b: 150, estrela: 4 } } },
  { t: 'luz', a: ['cristal', 'ossos'], n: 2, nome: 'As últimas duas', d: 'Acenda as lanternas da Floresta de Cristal e do Deserto dos Ossos.', r: { ouro: 2000, xp: 5000, mat: { d_arma: 1, estrela: 4 }, rec: 1 } },
  { t: 'tita', a: '*', n: 2, nome: 'O peso dos titãs', d: 'Vésper pôs parte da sombra dela nos titãs das regiões de fora. Derrube dois.', r: { ouro: 2500, xp: 6000, mat: { carga_b: 300, estrela: 5 } } },
  { t: 'mata', a: 'vesper', n: 1, nome: 'A rainha sem aurora', d: 'Entre pela porta no oeste da vila e enfrente Vésper no Trono sem Sol. Vá em dupla, se puder.', r: { ouro: 8000, xp: 12000, mat: { d_arma: 3, d_armadura: 3, estrela: 10, carga_b: 500 }, rec: 1 } },
]
