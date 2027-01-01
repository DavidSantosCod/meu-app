# publica site/ e o codigo-fonte na branch gh-pages. uso: bash publica.sh "mensagem"
set -e; cd "$(dirname "$0")"; node construir.mjs; P=/home/claude/pub; G="git --git-dir=/home/claude/meu-app/.git --work-tree=$P"
find $P -maxdepth 1 -mindepth 1 ! -name fonte ! -name bichobomba ! -name .nojekyll -exec rm -r {} +; cp -r site/. $P/; rm -rf $P/fonte/{src,sons,skin,blender}; cp -r src sons blender *.mjs *.py *.sh LEIAME.md package.json $P/fonte/; mkdir -p $P/fonte/skin; cp skin/*.{py,sh,c,json,trocas} $P/fonte/skin/; mkdir -p $P/fonte/skin/icones; cp skin/icones/*.py $P/fonte/skin/icones/; cp skin/*.mjs $P/fonte/skin/; cp -r skin/conjuntos $P/fonte/skin/
cd $P; $G add -A .; $G commit -qm "$1"; $G push -q origin gh-pages 2>&1 | tail -2; $G log --oneline -1
