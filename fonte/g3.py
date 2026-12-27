import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); L=[Image.open(f'/home/claude/web/fotos_v4/{n}.jpg').convert('RGB') for n in sys.argv[4:]]; L=[i.resize((w,round(i.height*w/i.width))) for i in L]; h=max(i.height for i in L); r=-(-len(L)//cols); o=Image.new('RGB',(w*cols,h*r))
for k,i in enumerate(L): o.paste(i,(k%cols*w,k//cols*h))
o.save(out,quality=85)
