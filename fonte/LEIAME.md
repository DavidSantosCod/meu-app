# RPG Coop (versão navegador)

- `site/` é o jogo pronto. Basta hospedar essa pasta em qualquer site estático (GitHub Pages, Firebase Hosting...).
- `src/` é o código. `dados.js` guarda o balanceamento (classes, monstros, itens); `mapa.js` a vila e as dungeons; `sala.js` as regras da partida; `rede.js` a conexão; `mundo3d.js` o visual; `ui.js` os menus.
- Para gerar de novo: `npm install` e `node construir.mjs`.
- `teste.mjs` joga sozinho com dois aparelhos simulados e tira fotos.

Abrir o `index.html` com dois cliques não funciona: o navegador exige que o jogo venha de um endereço http.

- `blender/monstros.py` modela os monstros, arco, chapéu, poção, anel e mureta (`monstros.blend` abre no Blender).

Cenários e armas: KayKit, de Kay Lousberg (CC0). Heróis: Meshy. Interface e conceitos: ChatGPT.

## Versão 2
- `src/dados.js`: habilidades (HAB), receitas da ferraria, materiais, chefes e bônus. É aqui que se balanceia.
- `src/sala.js`: `habilidade()` e `golpeChefe()` rodam no aparelho de quem criou a partida.
- `src/mundo3d.js`: POSE (posição das armas), esquiva, partículas (P), luzes (Luz) e Efeitos.
- `src/tela.js`: tela cheia, horizontal e instalação como app.
- `recortar_folhas.py`: recorta as folhas de ícones do ChatGPT em `raw/arte/`.
- `t_func.mjs`: teste das regras novas com dois aparelhos simulados.

## Versão 3
- `src/dados.js`: 27 habilidades por classe (HAB), formas de arma, conjuntos (SETS), receitas míticas, encantamento (`encantar`, `chance`), elementos, moradores, história, regiões e segredos.
- `src/troca.js`: troca entre jogadores. O anfitrião (`sala.js`) só fecha quando os dois confirmam as mesmas ofertas.
- `src/cfg.js`: ajustes do aparelho (tamanho da interface, zoom, efeitos).
- `blender/v3.py` e `empacotar_v3.mjs`: armas, conjuntos, cenários, moradores e monstros novos. `closes4.sh 'ic=icones()'` desenha os ícones dos equipamentos.
- Testes: `t7.mjs` (sozinho), `t8.mjs` (dupla), `t10.mjs` (troca).

## Skins de conjunto completo (corpo inteiro)
1. `python3 skin/folha.py homem` desenha a folha do herói (frente, lado, costas). Mande ao GPT pedindo só a troca da roupa, na mesma pose.
2. Salve o conceito em `skin/<nome>.png` e as medidas em `skin/<nome>.json` (veja `dragao_g_h.json`).
3. `bash skin/faz.sh homem <nome>` esculpe o corpo, passa a pintura, põe os pesos do esqueleto e gera `skin/out_<nome>.glb` (precisa de `gcc -O3 -shared -fPIC -o skin/rast.so skin/rast.c -lm`).
4. Reduza com `npx gltf-transform quantize`, salve em `site/m/skin_<set>_<classe>_<genero>.glb` e registre em `SKINS` (mundo3d.js). A pintura do inventário vai em `site/ui/pers_<classe>_<genero>_<set>.webp` (`skin/inv_recorta.py`) e em `PINTURAS` (ui.js).
- `?demo=dragao` abre o jogo com um guerreiro de demonstração, sem gravar nada.

## v4: classes, provas, subclasses e dificuldade

- Cada classe tem 3 árvores. A primeira é escolha livre; a 2ª e a 3ª só abrem com todas as 9 habilidades das árvores abertas aprendidas e uma prova (elites + chefe). Regras em `src/dados.js` (`estadoArvore`, `novaProva`, `concluirProva`).
- Subclasse (até 2): nível 100, todas as árvores completas e a Prova do Renascimento, na Capitã Helena. O nível volta a 1, as habilidades ficam, e cada renascimento vale `LEGADO` níveis de vida e dano (`renascer`).
- Habilidades têm número único: `classe * 27 + árvore * 9 + posição`. Heróis antigos são convertidos em `atualizar`.
- O ataque básico segue a arma na mão (`classeAtiva`), então um guerreiro-mago com cajado ataca como mago.
- Dificuldade: fórmulas dos monstros em `src/sala.js` (`k`, `dano`), defesa em `danoRecebido`, poção com espera de 7 s, sem regeneração em combate, morte custa ouro e 6% da experiência do nível. Tabela de conferência: `node /tmp/bal.mjs` (copiada em `bal.mjs`).
- Skins de conjunto agora são por gênero (`m/skin_<set>_<genero>.glb`), iguais para as 3 classes.

## Conjuntos: 18 visuais completos (homem e mulher)

- 7 conjuntos antigos + 11 novos (`SETS` em `src/dados.js`; os novos têm `capa`, `tr` e `pd` e só saem na ferraria, por pergaminho). `SETS_PRONTOS` diz quais novos entram no jogo.
- Skins em `site/m/skin_<set>_<0|1>.glb` (0 homem, 1 mulher), carregadas só quando alguém veste o conjunto; não entram na lista do modo offline.
- Ícones das peças dos novos: `site/ui/sets.webp` (5 x 11), feitos por `skin/icones.py` a partir da própria skin.
- Como fazer um conjunto novo: conceito no GPT sobre a folha do herói (`skin/base_folha.png` / `base_mulher.png`), salvar em `skin/<set>_<h|m>_gpt.png`, `bash skin/novo.sh <homem|mulher> <set>_<h|m> '{"cabeca":[172,8]}'` (encaixa o desenho na folha, modela e pinta), `bash skin/instala.sh`, `python3 skin/icones.py <set>`. `cabeca` engrossa o topo da cabeça para coroas, chifres e cristas (use 14 a 24 para peças altas).
- Ver no jogo sem gravar nada: `?demo=<set>&g=<0|1>&c=<0|1|2>`.

## Abertura e nome

- O jogo se chama **Eldoria** (`NOME` em `src/intro.js`, `site/index.html` e o manifesto em `construir.mjs`).
- `src/intro.js`: dicas do carregamento, logo ApoloPlay em pixels e a tela de título sobre `site/ui/abertura.webp` (ilustração do GPT). `?semintro` pula a abertura; os testes pulam sozinhos.
- `desenho(obj)` em `src/mundo3d.js` aplica o estilo desenho (sombra em degraus + contorno). Ainda não está ligado no jogo; amostra em `closes4.js` (`toon`).

## Estilos visuais

- Ajustes > Estilo visual: Normal, Desenho (padrão), Gibi, Contorno, Aquarela, Cores vivas, Pixel e Livro antigo. Tudo em `src/estilo.js` (`ESTILOS`): luz em degraus (troca o cálculo da luz dos materiais, entra ao abrir o jogo) e um passe de tela cheia com contorno pela profundidade, cores, retícula, lavado e pixels.
- Para criar outro estilo, acrescente uma linha em `ESTILOS`.

## Conta, salvamento automático, som e exploração da vila
- **Conta** (`src/conta.js` + `src/nuvem.js`): Firebase, projeto `eldoria-e4f96` (Auth com Google e e-mail/senha; Firestore em São Paulo). Cada herói é um documento em `usuarios/{uid}/herois/{id}`; as regras só deixam o dono ler e gravar. `nuvem.js` é um pacote separado, baixado só por quem usa conta. Ao entrar, os heróis do aparelho e da nuvem são juntados (vale o que mudou por último, campo `mod`).
- **Salvamento automático**: a cada mudança e a cada 20 s no aparelho; na nuvem no máximo a cada 40 s e ao sair da partida ou fechar a aba.
- **Som** (`src/som.js`): efeitos e música gerados por WebAudio, sem arquivos. Volumes em Ajustes.
- **Vila**: 12 lugares para vasculhar, 10 moedas antigas, sino da igreja, tochas das ruínas, alvo de treino, 2 baús, 3 placas de pista.
- **Celular**: o botão de interagir fica grande, do lado direito, acima das habilidades.
- Testes: `t21.mjs` (conta com nuvem de mentira + exploração), `vila_ok.mjs` (posições livres).

## Som gravado, retratos, ícone e novidades
- `site/s/m_*.mp3`: músicas (as mesmas faixas da pasta `Arquivos do Game/musicas`, do Pixabay) recodificadas a 80 kbps. `site/s/*.mp3`: efeitos dos pacotes RPG Audio e Interface Sounds do Kenney (CC0). `src/som.js` mistura os gravados com alguns sintetizados (magia, sino, portal).
- `src/notas.js`: novidades por versão; a mais nova aparece uma vez ao abrir o jogo depois de atualizar. Para lançar: novo bloco no topo com `v` maior.
- Retratos (`ui/rosto_*.webp`) e ícone (`icone*.png`) vieram do GPT.

## Mundo secreto
- `SECRETAS` (dados.js): dungeons secretas nas zonas 901 a 903, geradas por `mapaSecreta` (mapa.js) com a força de um andar comum e um baú de tesouro no fim.
- `OCULTOS`: moradores escondidos (pescador, eremita, mascarado). Enigmas e conversas ficam em `mexer` e `oculto` (main.js).
- Pedaços de coração em `h.cor`; cada 4 dão +40 de vida e +3% de dano (dados.js, `atributos`).
- Teste: `t31.mjs` percorre todos os enigmas, os três moradores e as três dungeons secretas.

## Conversa por voz
`src/voz.js`: voz pela mesma ligação PeerJS da partida. O convidado abre uma chamada de áudio para o anfitrião quando alguém liga o microfone; o anfitrião mistura as vozes (WebAudio) e repassa, então até 4 jogadores se ouvem. Botão `#b-voz` (tecla V), volume em Ajustes (`cfg.voz`). Teste: `t37.mjs` (microfone falso do Chrome).

## Convites e amigos
`src/amigos.js` + funções `social*`/`cartao*` em `src/nuvem.js`. Link `?sala=COD` entra direto (cria o herói antes, se preciso); `?amigo=COD` adiciona o amigo. Presença: documento `amigos/{codigo}` = { uid, nome, nivel, sala, visto }, gravado ao entrar, a cada 60 s e ao sair; a lista privada fica em `usuarios/{uid}/social/eu`. Regra necessária no Firestore: `match /amigos/{cod} { allow get: if request.auth != null; allow create: if request.auth != null && request.resource.data.uid == request.auth.uid; allow update: if request.auth != null && resource.data.uid == request.auth.uid && request.resource.data.uid == request.auth.uid; }` (sem `list`: só lê quem sabe o código). Teste: `t38.mjs`.

## Drops e encanto divino
Chances em `src/sala.js` (morte de monstro e baú). Média por andar (60 rodadas, andares 1, 2, 4 e 5): 63 itens antes, 42 depois; pergaminhos comuns 3,3 -> 5,7; divinos 0,46. `d_arma`/`d_armadura`: `chance(n, 2)` = 100. Animação: `revelar()` em `src/ui.js`. Teste: `t41.mjs`.

## Praça dos ofícios

- As barracas ficam em `blender/oficios.py` (uma função por morador). Prévia rápida: `python3 blender/ver_oficios.py` gera `/tmp/of.png`. Para levar ao jogo: `python3 blender/v3.py && node empacotar_v3.mjs`.
- Posição, lugar do morador (`pe`) e bloqueios (`bl`) ficam em `NPCS`, no `src/dados.js`. Fotos da vila: `node t42.mjs /tmp/v '[[x,z,zoom]]'`.
- Tela de encantar: função `encanta` em `src/ui.js`, teste `t43.mjs`. Não use a classe CSS `pc` em peças da tela: ela marca o `body` no computador.
- Ícones dos conjuntos: folhas do GPT em `skin/icones/`; `python3 skin/icones/recorta.py` recorta e monta `site/ui/conj.webp` (10 x 9, ordem em `ICO_SETS`). Fotos: `t44.mjs`.

## Mundo de fora (v17)

- `src/mapa.js`: `LIM` é a metade do tamanho do mundo; `ILHAS`, `PASSA` (pontes), `PEDRAS` e `LAGOAS` desenham a água; `trilhas` são os caminhos. O bloco MUNDO DE FORA usa um sorteio próprio (`r2`), para não mexer no que já existia. `bando(regiao, quantos, distancia, nivel, ...)` espalha grupos de monstros.
- Regiões em `REGIOES`, monstros com `mod` (modelo aproveitado) e `tinta`/`tf` (cor) em `src/dados.js`. Titãs: ninho com `tita: <região>`.
- Monstros por sala da dungeon: `qt` em `mapaDungeon`. A chance de item por monstro comum cai com `dg` em `src/sala.js`.
- Cenários: `blender/regioes.py` (prévia: `ver_regioes.py`). O mundo é montado uma vez e reaproveitado (`mundoFixo` em `src/mundo3d.js`).
- Testes: `node mundo_ok.mjs` (contagens, tudo alcançável, mapa em `/tmp/mundo.ppm`), `t45.mjs` (todos os segredos novos), `t46.mjs` (desfile dos monstros).

## Mapa e minimapa (v18)

- `src/mapa2d.js`: `minimapa` (canto da tela, `#mini`) e `mapaGrande` (janela, com arraste e zoom). O fundo é uma foto do mundo 3D em `site/ui/mundo.webp`.
- **Mudou o mapa? Rode `node construir.mjs && node mapa_foto.mjs && node construir.mjs`** para tirar a foto de novo.
- Degradê dos biomas: `peso`/`media` em `chao` (`src/mundo3d.js`); plantas da fronteira: bloco "fronteiras" em `src/mapa.js`. Teste: `t47.mjs`.

## v19: conjuntos novos, pinturas, materiais, janelas soltas, vozes e controle
- **Conjuntos**: `skin/conjuntos/`. p1 tira as vistas de frente, p2 monta o rosto feminino alinhado pelas pupilas, p4 pinta na textura do modelo masculino, p5 poe o corpo no esqueleto do jogo. `skin/materiais.py` faz o mapa de materiais (vermelho = luz propria, verde = aspereza, azul = metal) e `node skin/instala.mjs [set]` grava `site/m/skin_<set>_<0|1>.glb`.
- **Pinturas do inventario**: `skin/pinta.py` recorta 4 personagens por imagem e grava `site/ui/pers_<set>_<0|1>.webp`.
- **Janelas**: `movel()` em `src/editor.js` (arrastar, encolher, minimizar), no mesmo arranjo do editor de tela. `semJanela()` diz se o jogo esta livre.
- **Controle**: `src/controle.js` (Gamepad API). Teste: `t49.mjs`. Janelas, mochila e pinturas: `t48.mjs`.

## v20: história, casa, pets, torre, dupla e cargas de alma
- **Dados**: `src/aventura.js` (atos, textos, pets, plantas da horta, cargas, torre, chefe da semana). Passos 13 a 20 da história em `PASSOS`; pinturas em `site/ui/ato1..5.webp`.
- **Regras de tela**: `src/vida.js` (`criarVida(X)`), chamado pelo `main.js`. **Lugares de uma sala só**: `src/arenas.js`. Zonas: 950 casa, 951 chefe da semana, 952 Trono sem Sol, 1000+n torre andar n.
- **Anfitrião** (`src/sala.js`): mensagens `ergue`, `dupla`, `casa`, `rega`, `luz`; eventos `carga`, `erguido`, `duplaP/G/N`, `porta`, `limpo`, `venceu`, `luz/luzI/luzF`.
- **Porta dos dois**: bloco "sala selada" em `mapaDungeon` (precisa de duas pessoas de verdade, sem atalho para quem joga só).
- **Modelos**: `blender/vida.py`, prévia com `python3 blender/ver_vida.py '<filtro>' <espaco> <colunas> /tmp/x.png`. Ícones: `skin/icones/itens3.py`.
- Testes: `t50.mjs` (sozinho), `t51.mjs` (em dupla, até o final). Nos testes antigos a cena do ato não abre; para abrir, passe `ato:1` ao `novo()`.

## App Android próprio (v22)
- `apk/`: aplicativo mínimo (WebView em tela cheia) que abre o jogo publicado; não depende do Chrome. `bash apk/montar.sh` gera `site/Eldoria.apk`. O jogo se atualiza sozinho pela internet: só refaça o APK se mudar a pasta `apk/`.
- **Guarde `apk/eldoria.keystore`** (não vai para o GitHub). Sem ela, não dá para atualizar o app por cima do instalado.
- O jogo reconhece o app por `EldoriaApp` no user agent (`noApk` em `src/tela.js`). Voltar do Android chama `window.__voltar`. Heróis do Chrome chegam por `#herois=`. Teste: `t55.mjs`.
- **Google no app**: `src/entrar.js` (o Google recusa login em WebView; vai ao navegador e volta por `intent://`, com senha de uma vez só). Teste: `t56.mjs`.
- **v23**: `limpar()` em `src/ui.js` (vender/desmontar em massa), `LIMITE` = tamanho da mochila, som próprio da carga em `src/som.js` (`somMeu`, só no aparelho). Testes: `t57.mjs`, `t58.mjs`.
- **v24**: `src/coreo.js` (movimento do corpo por habilidade) e `src/magias.js` (desenho próprio por habilidade; chave = classe*27+índice). Efeitos usam mistura normal, não aditiva, para a cor aparecer em chão claro. Folha de conferência: `node t59.mjs <classe> [índices]` + `python3 folha.py <classe>`.
- **v25**: praça em setores. `SETORES` e posições em `src/dados.js`; `arrumaVila()` em `src/mapa.js` muda as peças no fim (o sorteio do mundo não muda); `setores()` em `src/mundo3d.js` desenha piso e letreiro. `node vista.mjs saida.jpg` tira foto de cima com nomes; `t61.mjs` confere se tudo é alcançável.
- **v26**: menu com `ui/menu.mp4` (Gemini, emendado em loop) e `ui/menu.webp` (GPT) como reserva; `fundoMenu()`/`cobreFundo()` em `src/main.js`. O herói do menu fica em `SOLO`, longe da vila. Teste: `t62.mjs`.
- **v28**: `destaque()` e `destaqueItem()` em `src/ui.js`: letreiro de item importante, em fila. Teste: `t67.mjs`.
- **v29**: fusão (`fundir`, `custoFusao` em `src/dados.js`) e baú (`h.bau`, `LIMITE_BAU`), telas em `src/oficina.js`; `sairDoJogo()` em `src/tela.js`. Equilíbrio: `forcaMonstro`, `DIFS`, `marcos`, `recargaDe` em `src/dados.js`; confira com `node sim/luta.mjs` (conta) e `node t70.mjs` (robô jogando). Teste das telas: `t69.mjs`.
- **v30**: `gradeDe`, `poder`, `gruposFusao`, `evoluida`, `fundir`, `custoRank`, `nivelPede`, `nivelMinimo` em `src/dados.js`; queda de força em área (`o.alv`) em `ferir()` de `src/sala.js`. Teste: `t72.mjs`; luta: `t70.mjs`.
- **v31**: missões das árvores: `PEDE_PROVA`, `faltaProva`, `novaProva`, `arenaAberta` em `src/dados.js`; arena `mapaProva()` (zonas 960 a 968) em `src/arenas.js`; ondas no `passo` de `src/sala.js`; cartão `caminho()` em `src/ui.js`. Teste: `t73.mjs`.
- **v32**: `LINHAS` (cada linha tem uma grade), `BANDA` (níveis de cada grade), `arrumaGrade` (peças antigas), coleção (`h.mq`, `h.arm`, `montarSet`, `vestirSet`, `pendurar`) em `src/dados.js`; telas `manequins()` e `parede()` em `src/oficina.js`. Teste: `t74.mjs`.
- **v33**: sons `impacto_raio` (carga) e `impacto_marreta` (acerto), gerados por `sons/impacto.py`. Volume: `t75.mjs`.
- **v34**: `pancada()` em `src/som.js` (uma por monstro, em sequência), `fx.alma()` em `src/mundo3d.js`; o evento `dano` leva a carga na posição 7. Teste: `t76.mjs`.
- **v35**: `src/escudos.js` (18 escudos por código, um por conjunto; `escudoDe(set)`). Folha: `node closes5.mjs saida.png [angulo]`; no herói: `t77.mjs`.
- **v36**: apagar herói: `save.apagar()` e `apagar()` em `src/ui.js`; `apagados` no save e marca `{ id, apagado, mod }` na nuvem (`fundir()` em `src/conta.js`). Teste: `t79.mjs`.
- **v37**: `src/tabuletas.js` (tabuleta, flâmula, calçamento) usado por `setores()` em `src/mundo3d.js`; letra `site/ui/medieval.woff2` (MedievalSharp, licença OFL). Prints: `t80.mjs`.
- **v38**: `src/chapeus.js` (18 chapéus), `rostoDe()`/`recorta()` em `src/mundo3d.js` (cabeça do herói no corpo do conjunto), pinturas `mago_<set>_<g>.webp` por `skin/pinta_mago.py`; `ondeMat()` em `src/ui.js`. Testes: `t81.mjs`, `t82.mjs`.
- **v39**: `Z.campos` em `src/sala.js` (`vento` puxa, `barra` segura, `murado` corta golpe). Teste: `t83.mjs`.
- **v40**: classe 3, Evocador (`HAB[3]`, `veste()` faz ela usar peças do mago, `invocar`/`aliados` em `src/sala.js`, `src/aliados.js` desenha os espíritos). Ícones: `raw/arte/evocador_hab.png` + `skin/hab3.py`, pintura `skin/pinta_evo.py`. Câmera livre em `src/camera.js`. Fusão por conjunto em `gruposFusao`. Testes: `t84` a `t87`.
- **v41**: um espírito por vez (`invocar`, `dispensar`, `devolver` em `src/sala.js`).
- **v42**: removido o furo nas paredes (`furo`/`furar`) da câmera livre, a pedido.
- **v43**: combos (`COMBOS` em dados.js, `combo` em acontece.js), eventos do mapa (`acontece.js` no servidor, `eventos.js` na tela), desafio da semana (`REGRAS`/`desafioSemana` em aventura.js, zona 953) e armas dos 11 conjuntos (`armas.js`, ícones em `site/ui/armas.webp`).
- **v44**: três barras (`h.barras`, `h.barra`; `h.atalhos` é sempre a ativa), apoio e automático (`auto.js`, `h.aut`) e fôlego maior. Barra de 8 com habilidades e itens (`atalhos.js`), arrastar (`arrasta.js`), fusão de pergaminhos (`fundirPerg`) e pausa (`cfg.pausa`, `pausado()`).
- **v45**: ponteiro do mouse próprio e animado (`ponteiro.js`, `cfg.ponteiro`); **v46**: virou uma espada.
- **v47**: brilho celestial do +16 ao +20 (`celestial.js`), Encanto celestial (`e_ceu`, `encantar(h, i, 3)`, ícone por `skin/pergaminho_ceu.py`) e volumes de 1 em 1.
- **v48**: visual do conjunto vale para qualquer raridade (`linhaInteira`); bônus seguem em `i.set`.
- **v49**: celestial na cor do elemento (`paleta`) e campo em volta com as 5 roupas +16 (`setCeu`, `campoCeu`).
- **v50**: soulshot estoura em todo dano (`dano[8]` = repetido, estouro leve).
- **v51**: poções de efeito guardadas (`ELIXIRES`, `mat.x_*`) com botão e automático próprios (`#a-elix`, `h.aut.el`, `h.aut.foraE`).
- **v52**: pontes com piso (`pisoDe`, `chao.y`) e corrimão (`corrimao` em `mover`); mira automática no mouse (`sobCursor`, `cfg.alvo`).
- **v53**: clicar no monstro persegue e ataca (`src/cacada.js`, `cfg.segue`); campo +16 fere e dá `laco` à dupla (`campoCeu`, `lacoCeu`); espíritos com nível e 4 formas (`h.espN`, `ESPIRITOS`, `lutaEsp`, `ENF` em aliados.js; figuras: `node espiritos.mjs`).
- **v54**: capas por conjunto em `src/capas.js` (`CAPAS`: cor, barra, desenho, enfeites; fotos: `node t113.mjs saida.png genero classe angulo`); ordem por conjunto e botões no baú (`botoesOrdem`, `emOrdem`).
- **v55**: 18 chapéus de mago com formatos próprios (`src/chapeus.js`), encaixe em `encaixaChapeu`/`sobChapeu` (mundo3d.js). Fotos: `node t116.mjs saida.png genero angulo altura`; ícones: `node icones_chapeu.mjs`.
- Retratos `mago_*`: mudou um chapéu? Rode `node chapeus_retrato.mjs && python3 skin/pinta_chapeu.py` e `node icones_chapeu.mjs` (o `skin/pinta_mago.py` antigo só empresta funções).
- **v56**: chapéu do mago/evocador sem conjunto em `simples()` (`BASE`, src/chapeus.js). Fotos: `node t117.mjs saida.png`.
- **v57**: `irCasa()` (main.js), placa da casa em `rotulos`, taverna em `U_(-12, 24)`, raposa de início (`atualizar`), pet com `ALCANCE_PET` 14 e `BOCA_PET`, botão `.ptb` no inventário. Teste: `t118.mjs`, `t119.mjs`.
- **v58**: pilhas de peças iguais (`pilhas`, `espacos`, `cabe`, `queCabem`, `MAX_PILHA` em dados.js; `figura(i, n)`). Os itens continuam soltos em `h.itens`/`h.bau`; só a tela e o limite agrupam. Teste: `t120.mjs`.
- **v59**: `LIMITE_BAU` 1000 pilhas / `PECAS_BAU` 3500 peças (documento do Firestore tem 1 MB); encanto e fusão usam `h.bau`; `tudoNoBau(h)`. Teste: `t121.mjs`.
- **v60**: aba Míticas da ferraria por conjunto (`.rset`), filtro por grade `selF.g` e `selF.so`; seleção por `selF.rid`. Teste: `t122.mjs`.
- **v61**: espíritos dividem o nível (`h.espN.g`, `espDe(h)`, `ganhaEsp(h, v)`) e batem em área (`AREA_ESP`, `areaEsp` em sala.js). Teste: `t123.mjs`, `t111.mjs`.
- **v62**: espíritos em `blender/espiritos.py` (5 bichos x 4 formas + `bau()`) -> `python3 blender/espiritos.py && node empacotar_esp.mjs` -> `site/m/esp.bin`; retratos: `node espiritos.mjs`; prévia: `python3 blender/espiritos.py lobo`. Baú do chefe: `itemDoChefe` (dados), `bauChefe` (sala; loot com `para` só aparece para o dono). Azar: `semAzar`. Testes: `t124.mjs`, `t125.mjs`.
