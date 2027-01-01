# publica o BichoBomba em /bichobomba da branch gh-pages (o Eldoria fica intacto). uso: bash publica.sh "mensagem"
set -e; cd "$(dirname "$0")"; node construir.mjs; P=/home/claude/pub; D=$P/bichobomba; G="git --git-dir=/home/claude/meu-app/.git --work-tree=$P"
rm -rf "$D"; mkdir -p "$D/fonte"; cp -r site/. $D/; cp -r src *.mjs *.py *.sh LEIAME.md package.json $D/fonte/
cd $P; $G add -A .; $G commit -qm "$1"; $G push -q origin gh-pages 2>&1 | tail -2; $G log --oneline -1
