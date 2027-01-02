# Família Bomba (antes BichoBomba)
Batalha de artilharia por turnos, estilo GunBound, no navegador. Até 8 pessoas (ou bots), online ou na mesma rede.
- `src/dados.js`: bichos, tiros, habilidades (`dom`), itens, mapas, skins e munições. Mudar equilíbrio é mudar aqui.
- `src/sim.js`: regras e física, sem tela. Todo aparelho roda o mesmo código com as mesmas jogadas (nada de `Math.random`, `sin`, `cos` aqui).
- `src/main.js`: menus, sala, turnos, controles. `src/desenho.js`: tela. `src/net.js`: PeerJS. `src/som.js`: efeitos e música.
- Arte: folhas do GPT em `raw/`; `python3 arte.py tatu` recorta bicho, `arte.py mata` mapa (`t_`+`f_`), `arte.py projeteis itens explosoes municao`.
- `node construir.mjs` monta `site/`; `bash publica.sh "msg"` publica em davidsantoscod.github.io/meu-app/bichobomba/.
- Testes: `node t_sim.mjs 2 16 mata` (equilíbrio e repetição), `node t2.mjs` (online com 3 aparelhos), `node t1.mjs` (telas).
- Família: `FAMILIA` em `src/dados.js` diz quem pilota cada tanque; folha em `raw/p_<id>.png` -> `python3 arte.py p_<id>`. O bicho original fica como skin "Bicho". Backup só com bichos: pasta `bb_backup_bichos_2027-01-01` e commit `02b88df`.

## App Android
`apk/` guarda o aplicativo (uma casca que abre o jogo publicado). `bash apk/montar.sh` gera `site/FamiliaBomba.apk`.
Guarde `apk/bichobomba.keystore`: sem ele não dá para atualizar o app por cima. Ele não vai para o GitHub.

## Sets, grana e conta
- `SETS`, `LUGARES`, `PECAS`, `somaEq`, `premio` em `src/dados.js`: 6 sets x 4 lugares (chapéu=defesa, bandeira=dano, mascote=vida, aura=espera) e bônus de set completo. Mudar preço/força é ali.
- Os atributos entram em `criar()` de `src/sim.js` (`p.atk`, `p.df`, `p.vl`, `p.pas`); a sala pode desligar (`cfg.sets = 0`, "Só enfeite").
- Arte: `raw/sets.png` (grade 6x4) -> `python3 arte.py sets`; depois `python3 ancoras.py` refaz `src/ancoras.js` (cabeça e traseira de cada boneco; ajustes à mão em `MAO`).
- `src/conta.js`: grana = ganho (contado por aparelho) - preço das peças compradas; `src/nuvem.js`: Firebase do Eldoria, documento `usuarios/{uid}/social/familiabomba`.

## Amostra dos bonecos em peças (site/amostra/)
Teste do novo formato, ainda fora do jogo: veículo, arma, tronco e cabeça separados, animados pelo código, e cabeça com cada chapéu já desenhado.
- `raw/m_<id>.png` (4x2: veículo, arma, tronco, 5 cabeças) e `raw/h_<id>.png` (6x3: a cabeça com os 18 chapéus, na ordem de `SETS`).
- `python3 pecas.py` recorta tudo para `site/amostra/`; `amostra_ajustes.json` guarda o assento e o encaixe da arma de cada carrinho e acertos por piloto; `python3 amostra.py` monta a página a partir de `amostra.html`.
- `bash folha.sh saida.png "p=tatu&v=onca&h=5&a=3" ...` tira prints para conferir.
