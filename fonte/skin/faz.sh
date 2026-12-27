# uso: faz.sh <homem|mulher> <nome>   (conceito em skin/<nome>.png, medidas em skin/<nome>.json)
set -e; cd "$(dirname "$0")/.."; [ -n "$SO_PINTA" ] || python3 skin/esculpir.py $1 skin/$2.png skin/$2.json x 2>&1 | grep -v INFO; python3 skin/pintar.py $1 skin/$2.png skin/$2.json skin/out_$2 2>&1 | grep -v INFO; python3 skin/foto.py skin/out_$2.glb /tmp/$2.jpg >/dev/null 2>&1
