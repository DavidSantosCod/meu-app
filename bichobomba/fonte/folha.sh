# uso: bash folha.sh saida.png "consulta1" "consulta2" ...  (monta uma folha de prints da amostra)
o=$1; shift; python3 pecas.py >/dev/null 2>&1; python3 amostra.py >/dev/null; node t13.mjs "$@" >/dev/null 2>&1; python3 - "$o" $# <<'P'
import sys; from PIL import Image
n=int(sys.argv[2]); c=4 if n>6 else 3 if n>4 else 2; o=Image.new('RGB',(c*345,((n+c-1)//c)*360))
for k in range(n): o.paste(Image.open(f'/tmp/q{k}.png').resize((345,360)),((k%c)*345,(k//c)*360))
o.save(sys.argv[1])
P
