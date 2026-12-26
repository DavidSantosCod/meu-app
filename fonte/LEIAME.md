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
