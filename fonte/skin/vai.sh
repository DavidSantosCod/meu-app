# uso: vai.sh <nome_h|nome_m> ...   junta as capturas, modela e pinta (2 por vez)
cd /home/claude/web; [ -n "$SEMJUNTA" ] || python3 skin/junta.py "$@" || exit 1
[ -n "$TROCAS" ] || TROCAS='{"cabeca":[172,8]}'; export TROCAS
um(){ g=homem; case $1 in *_m) g=mulher;; esac; t="$TROCAS"; [ -f skin/$1.trocas ] && t=$(cat skin/$1.trocas); timeout 400 bash skin/novo.sh $g $1 "$t" > /tmp/faz_$1.log 2>&1; echo "$1 $(tail -1 /tmp/faz_$1.log | cut -c1-40)"; }
export -f um; printf '%s\n' "$@" | xargs -P2 -I{} bash -c 'um {}'
