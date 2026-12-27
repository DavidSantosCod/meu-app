# uso: fila.sh <nomes...>  junta agora e modela em segundo plano, um lote por vez
cd /home/claude/web; python3 skin/junta.py "$@" || exit 1
(while pgrep -f "skin/novo.sh" >/dev/null; do sleep 4; done; SEMJUNTA=1 flock /tmp/fila.lock bash skin/vai.sh "$@" >> /tmp/fila.log 2>&1) > /dev/null 2>&1 &
