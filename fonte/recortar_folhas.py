# Recorta as folhas de icones geradas no ChatGPT e monta sprites 9x3 (ui/habs.webp e ui/itens.webp)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, cv2
C=112
def folha(arq, out, itens):
    im=cv2.imread(arq)[:,:,:3]; H,W=im.shape[:2]; m=np.zeros((H+2,W+2),np.uint8); g=im.copy()
    for p in [(2,2),(W-3,2),(2,H-3),(W-3,H-3),(W//2,5)]: cv2.floodFill(g,m,p,0,(5,)*3,(5,)*3,4|cv2.FLOODFILL_MASK_ONLY|(255<<8)|cv2.FLOODFILL_FIXED_RANGE*0)
    fundo=m[1:-1,1:-1]>0; fg=(~fundo).astype(np.uint8)
    if itens: # furos internos com a cor do fundo (arco, anel, amuleto)
        cor=im[5,5].astype(int); par=(np.abs(im.astype(int)-cor).max(2)<9).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(par)
        for i in range(1,n):
            if s[i,4]>260: fg[l==i]=0
    linhas=fg.sum(1)>6; ys=[];a=None
    for y in range(H):
        if linhas[y] and a is None:a=y
        if not linhas[y] and a is not None:
            if y-a>60:ys.append((a,y))
            a=None
    print(ys); assert len(ys)==3
    o=Image.new('RGBA',(C*9,C*3))
    for r,(y0,y1) in enumerate(ys):
        if itens:
            n,l,s,c=cv2.connectedComponentsWithStats(fg[y0:y1]); gr=[[] for _ in range(9)]
            for i in range(1,n):
                if s[i,4]>25: gr[min(8,int(c[i][0]/(W/9)))].append(i)
        for k in range(9):
            if itens:
                mk=np.isin(l,gr[k]); xs=np.where(mk.any(0))[0]; yy=np.where(mk.any(1))[0]; x0,x1,a,b=xs[0],xs[-1]+1,yy[0],yy[-1]+1; rgb=im[y0+a:y0+b,x0:x1,::-1]; al=(mk[a:b,x0:x1]*255).astype(np.uint8)
                al=cv2.erode(al,np.ones((3,3),np.uint8))
            else:
                f=(1658-14)/9; x0=int(round(14+k*f))+1; x1=int(round(14+(k+1)*f))-1; rgb=im[y0:y1,x0:x1,::-1]; al=np.array((lambda q:(ImageDraw.Draw(q).rounded_rectangle((1,1,x1-x0-2,y1-y0-2),44,fill=255),q)[1])(Image.new('L',(x1-x0,y1-y0))))
            t=Image.fromarray(np.dstack([rgb,al])); M=C-6 if not itens else C-10; e=min(M/t.width,M/t.height); t=t.resize((round(t.width*e),round(t.height*e)),Image.LANCZOS)
            o.paste(t,(k*C+(C-t.width)//2,r*C+(C-t.height)//2))
    o.save(out,quality=88)
    v=Image.new('RGB',o.size,'#7a4');v.paste(o,mask=o);v.save('/tmp/'+out.split('/')[-1]+'.png')
folha('raw/arte/skills.png','site/ui/habs.webp',0); folha('raw/arte/itens.png','site/ui/itens.webp',1)
