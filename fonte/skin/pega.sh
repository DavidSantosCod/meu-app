# uso: pega.sh <arquivo.tmp> <homem|mulher> <nome> '<trocas>'
cd /home/claude/web; cp /mnt/user-data/uploads/Downloads/$1 skin/$3_gpt.png && bash skin/novo.sh $2 $3 "$4" > /tmp/faz_$3.log 2>&1; tail -1 /tmp/faz_$3.log | cut -c1-80
