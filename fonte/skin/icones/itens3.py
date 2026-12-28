# corta a folha de 12 icones (fundo verde) e monta site/ui/itens3.webp (4x3, 160 px)
import sys, numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').crop((0,0,898,599))).astype(np.float32)
ex=a[...,1]-np.maximum(a[...,0],a[...,2]); al=1-np.clip((ex-25)/120,0,1); b=a.copy(); b[...,1]=np.minimum(b[...,1],np.maximum(a[...,0],a[...,2])+18*al)
im=Image.fromarray(np.dstack([b,al*255]).clip(0,255).astype(np.uint8),'RGBA'); O=Image.new('RGBA',(640,480)); X=[0,226,449,673,898]; Y=[0,197,378,599]
for r in range(3):
    for c in range(4):
        q=im.crop((X[c],Y[r],X[c+1],Y[r+1])); A=np.asarray(q)[...,3]>60; ys=np.where(A.sum(1)>2)[0]; xs=np.where(A.sum(0)>2)[0]; q=q.crop((xs[0],ys[0],xs[-1]+1,ys[-1]+1)); k=146/max(q.size); q=q.resize((round(q.width*k),round(q.height*k)),Image.LANCZOS); O.paste(q,(c*160+(160-q.width)//2,r*160+(160-q.height)//2))
O.save('/home/claude/web/site/ui/itens3.webp',quality=88)
