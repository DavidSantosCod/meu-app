import sys,glob
from PIL import Image,ImageDraw
k=sys.argv[1]; f=sorted(glob.glob(f'fotos_v4/hab/{k}_*.jpg')); ids=sorted({x.split('_')[-2] for x in f}); W,H=300,271; C=2
im=Image.new('RGB',(W*3*C,H*((len(ids)+C-1)//C)))
d=ImageDraw.Draw(im)
for n,i in enumerate(ids):
  for j in range(3):
    a=Image.open(f'fotos_v4/hab/{k}_{i}_{j}.jpg').resize((W,H)); im.paste(a,((n%C)*3*W+j*W,n//C*H))
  d.text(((n%C)*3*W+4,n//C*H+4),i,fill='red')
im.save(f'fotos_v4/folha{k}.jpg',quality=85); print(im.size)
