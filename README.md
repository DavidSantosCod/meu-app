# DS-Projetor

Programa de projeção para igreja (Windows): músicas, Harpa Cristã, Bíblia, PowerPoint, mídia, sorteio, avisos, tela de palco e controle pelo celular.

Este ramo guarda o código (`app/`) e o pacote de atualização automática:

- `versao.json`: número da versão publicada e o sha256 do pacote.
- `app.zip`: o programa (sem o Electron), baixado pelo DS-Projetor quando há versão nova.

O programa instalado confere `versao.json` ao abrir e, se houver versão mais nova, baixa `app.zip`, valida o sha256 e passa a usá-la na abertura seguinte. Letras, Harpa, temas e cultos ficam no computador de cada igreja e não fazem parte deste repositório.

As versões da Bíblia incluídas têm licença livre (ver `app/data/licencas-biblia.txt`); as fontes, em `app/web/fonts/LICENCAS.md`.
