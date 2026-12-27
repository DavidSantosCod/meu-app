# uso: novo.sh <homem|mulher> <nome> '<trocas>'  (conceito do GPT em skin/<nome>_gpt.png)
set -e; cd "$(dirname "$0")/.."; b=skin/base_folha.png; [ $1 = mulher ] && b=skin/base_mulher.png
python3 skin/registrar.py $b skin/$2_gpt.png skin/$2.png; python3 skin/cfg.py $1 $2 "$3"; bash skin/faz.sh $1 $2
