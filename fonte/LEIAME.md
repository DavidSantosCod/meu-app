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
