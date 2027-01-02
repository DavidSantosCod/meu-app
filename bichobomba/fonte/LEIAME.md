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
