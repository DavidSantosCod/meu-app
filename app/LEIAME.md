# DS-Projetor

Programa de projeção para a igreja, no estilo do Holyrics: músicas, Harpa Cristã, Bíblia, PowerPoint, mídia, sorteio, tela de palco e controle pelo celular.

## Usar

Abra `DS-Projetor.exe`. Não precisa instalar. Na primeira vez o Windows pergunta se o programa pode usar a rede: escolha **Permitir** em redes privadas (é isso que libera o celular e as telas).

1. Com projetor ligado, o programa já abre projetando (dá para desligar em Configurações). Senão, ligue **Projeção** no topo. Com projetor ligado, a projeção vai em tela cheia para a tela que não é a principal; com uma tela só, abre numa janela de teste.
2. Clique num item à esquerda para ver os slides no meio. Clique num slide para colocar no ar. Clique duplo na lista projeta direto.
3. Teclas: **F5** projeta o item escolhido, setas trocam o slide, **M** mostrar, **C** sem letra, **B** tela preta, **Esc** esconder / voltar ao PPT.

- **Harpa**: importe o mesmo TXT ou JSON usado no app Bíblia e Harpa (a letra não vem junto com o programa).
- **Bíblia**: cinco versões livres já vêm no programa; outras entram pelo botão ＋ (JSON com os 66 livros).
- **Apresentações**: abre no PowerPoint (com leitura dos slides e sugestão dos versículos citados), no LibreOffice, num link do Google Slides ou acompanha outro programa já em tela cheia. Projetar um versículo cobre o slide sem fechar nada; **Voltar à apresentação** (Esc) mostra o slide onde parou.
- **Barra Adicionar** (no topo): música, letra da internet, imagem, vídeo, áudio e link do YouTube num clique; o que entra por ela já pode ir direto para o culto de hoje. Atalhos: Ctrl+I (imagem), Ctrl+O (vídeo).
- **Atualização automática**: ao abrir, o programa procura versão nova na internet, baixa e passa a usá-la na abertura seguinte (Configurações → Atualização). Seus dados não são tocados.
- **Avisos** (aba Avisos): faixa por cima do que estiver no ar, em cima ou no rodapé, na projeção e/ou no palco, com modelos de preencher (placa, modelo, nome) e tempo para sumir sozinha.
- **Transições** (Configurações): estilo e tempo da troca de tela (corte, cross fade, fade, deslizar, zoom) e da troca de letra.
- **Ao vivo**: com um versículo no ar, a caixa de versão na barra de baixo troca a tradução na hora; com música ou hino no ar, o botão “✎ Letra” corrige a letra e a projeção atualiza ao salvar.
- **Tirar e voltar a letra**: tecla **C** (ou F), com fade; o tempo do fade fica em Configurações.
- **Buscar na internet** (aba Músicas): abre o Letras, Vagalume, Cifra Club ou Google numa janela; na página da música, o botão azul traz a letra para o editor.
- **YouTube** (aba Mídia): cole o link de um vídeo, música ou playlist (YouTube ou YouTube Music). Clique no slide para projetar, ou no ♫ para tocar só o som neste PC.
- **Temas**: há um tema padrão para Músicas, Harpa, Bíblia e Texto, e temas salvos com nome. Um tema salvo pode valer para a música toda (caixa “Tema” no topo) ou só para um slide (🎨 no slide).
- **Simulação**: abre a projeção e o palco em janelas, para testar sem segundo monitor.
- **Culto de hoje** (coluna da direita): deixe prontos os louvores, hinos, versículos, imagens e vídeos do dia com o botão ＋ das listas. Dá para guardar vários cultos e trocar entre eles. No ⚙ de cada culto você marca os dias da semana em que ele se repete e a tela padrão (fundo e título) que fica projetada quando não há letra no ar; nesses dias o programa já abre nele. A tecla **T** volta para a tela do culto.
- **Pasta da igreja** (Configurações): as imagens e vídeos dessa pasta aparecem sozinhos na aba Mídia, sem cópia, e a biblioteca (letras, Harpa, temas, cultos) passa a ficar na subpasta `DS-Projetor dados` dela.
- **Tema escuro ou claro**: botão no topo.
- **Celular e telas**: mostra os endereços e os QR codes do controle remoto (`/controle`), da projeção pela rede (`/tela`), do palco (`/palco`) e do controle completo em outro PC (`/operador`).

Sem pasta da igreja escolhida, os dados ficam em `%APPDATA%\DS-Projetor\dados`.

## Código

Fica em `resources/app`. Não há etapa de compilação: é só editar e abrir de novo.

| Arquivo | Função |
| --- | --- |
| `engine.js` | Biblioteca, estado ao vivo e todos os comandos |
| `server.js` | Servidor da rede local (páginas, comandos, mídia) |
| `main.js` | Janelas do Windows: operador, projeção por cima de tudo, palco |
| `ppt.js` | Ponte com o PowerPoint (PowerShell) |
| `web/render.js` | Desenho da projeção: fundos animados do LetraMotion, animações da letra, sorteio |
| `web/operator.*` | Tela do operador |
| `web/remote.html` | Controle do celular |
| `web/stage.html` | Tela de palco |
| `web/core.js` | Referências bíblicas, busca e leitor de hinário (do app Bíblia e Harpa) |

Teste sem o Electron: `node dev.js` e abra `http://127.0.0.1:8090/operador`.
