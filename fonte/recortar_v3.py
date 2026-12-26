# Folhas da v3 (ChatGPT) -> sprites em site/ui
from PIL import Image, ImageDraw
import numpy as np, cv2
def fundo(arq,lim=5):
    im=cv2.imread(arq)[:,:,:3]; H,W=im.shape[:2]; m=np.zeros((H+2,W+2),np.uint8); g=im.copy()
    for p in [(2,2),(W-3,2),(2,H-3),(W-3,H-3),(W//2,5)]: cv2.floodFill(g,m,p,0,(lim,)*3,(lim,)*3,4|cv2.FLOODFILL_MASK_ONLY|(255<<8))
    return im,(m[1:-1,1:-1]==0).astype(np.uint8)
def linhas(fg,mini=60):
    q=fg.sum(1)>6; ys=[];a=None
    for y in range(len(q)):
        if q[y] and a is None:a=y
        if not q[y] and a is not None:
            if y-a>mini:ys.append((a,y))
            a=None
    return ys
def cola(o,rgb,al,k,r,C,M):
    t=Image.fromarray(np.dstack([rgb,al])); e=min(M/t.width,M/t.height); t=t.resize((max(1,round(t.width*e)),max(1,round(t.height*e))),Image.LANCZOS); o.paste(t,(k*C+(C-t.width)//2,r*C+(C-t.height)//2))
def mascara(w,h,raio,folga=2):
    q=Image.new('L',(w*2,h*2)); ImageDraw.Draw(q).rounded_rectangle((folga*2,folga*2,w*2-folga*2-1,h*2-folga*2-1),raio*2,fill=255); return np.array(q.resize((w,h),Image.LANCZOS))
def molde(arq,out,C=96,redonda=()):
    im,fg=fundo(arq); ys=linhas(fg); print(arq,ys); o=Image.new('RGBA',(C*9,C*3)); xs=np.where(fg.any(0))[0]; X0,X1=xs[0],xs[-1]+1; f=(X1-X0)/9
    for r,(y0,y1) in enumerate(ys[:3]):
        y0+=1;y1-=1
        for k in range(9):
            x0=int(round(X0+k*f))+2;x1=int(round(X0+(k+1)*f))-2; rgb=im[y0:y1,x0:x1,::-1]; h,w=y1-y0,x1-x0
            al=mascara(w,h,min(w,h)//2 if r in redonda else 40); cola(o,rgb,al,k,r,C,C-4)
    o.save(out,quality=88)
def soltos(arq,out,cols,rows,C,M,furos=True):
    im,fg=fundo(arq); H,W=im.shape[:2]
    if furos:
        cor=im[5,5].astype(int); par=(np.abs(im.astype(int)-cor).max(2)<9).astype(np.uint8); n,l,s,_=cv2.connectedComponentsWithStats(par)
        for i in range(1,n):
            if s[i,4]>260: fg[l==i]=0
    ys=linhas(fg); print(arq,ys); assert len(ys)==rows; o=Image.new('RGBA',(C*cols,C*rows))
    for r,(y0,y1) in enumerate(ys):
        n,l,s,c=cv2.connectedComponentsWithStats(fg[y0:y1]); 
        for k in range(cols):
            ids=[i for i in range(1,n) if s[i,4]>25 and min(cols-1,int(c[i][0]/(W/cols)))==k]; mk=np.isin(l,ids); xs=np.where(mk.any(0))[0]; yy=np.where(mk.any(1))[0]; x0,x1,a,b=xs[0],xs[-1]+1,yy[0],yy[-1]+1
            al=cv2.erode((mk[a:b,x0:x1]*255).astype(np.uint8),np.ones((3,3),np.uint8)); cola(o,im[y0+a:y0+b,x0:x1,::-1],al,k,r,C,M)
    o.save(out,quality=88)
A='raw/arte/'; U='site/ui/'
for i,n in enumerate(['guerreiro','arqueiro','mago']): molde(A+f'v3_{n}.png',U+f'hab{i}.webp')
molde(A+'v3_botoes.png',U+'botoes.webp',112,(0,))
soltos(A+'v3_itens2.png',U+'itens2.webp',9,3,112,102); soltos(A+'v3_npcs.png',U+'npcs.webp',4,2,192,188,False)
im,fg=fundo(A+'v3_molduras.png'); n,l,s,c=cv2.connectedComponentsWithStats(fg); g=sorted([i for i in range(1,n) if s[i,4]>4000],key=lambda i:-s[i,4]); print([tuple(s[i]) for i in g])
esq=g[0]; dirs=sorted(g[1:],key=lambda i:s[i,1])
for i,(nome,larg) in zip([esq]+dirs,(('janela',900),('barra',700),('faixa',560),('placa',360))):
    x,y,w,h,_=s[i]; al=cv2.erode(((l[y:y+h,x:x+w]==i)*255).astype(np.uint8),np.ones((3,3),np.uint8)); 
    t=Image.fromarray(np.dstack([im[y:y+h,x:x+w,::-1],al])); e=min(1,larg/w); t=t.resize((round(w*e),round(h*e)),Image.LANCZOS); t.save(U+nome+'.webp',quality=90); print(nome,t.size)
