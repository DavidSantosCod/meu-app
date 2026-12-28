# Folhas de icones do GPT (skin/icones/folhaN.png, 5 pecas x 3 sets) -> site/ui/conj.webp (10 x 9 celulas de 128)
import cv2,numpy as np,sys,os
O='gosma bosque magma espectro solar dragao astral geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split(); C=128
def peca(im,rot,ids):
    m=np.isin(rot,ids); y,x=np.where(m); a,b,c,d=y.min(),y.max()+1,x.min(),x.max()+1; im=im[a:b,c:d].astype(np.float32); m=m[a:b,c:d]
    dist=cv2.distanceTransform(cv2.copyMakeBorder(m.astype(np.uint8),1,1,1,1,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[1:-1,1:-1]
    al=np.where(m,1.,0.).astype(np.float32); bd=m&(dist<3); w=im.min(2)/255; al[bd]=np.clip((1-w[bd])*1.25,0,1)
    im[bd]=np.clip((im[bd]-255*(1-al[bd][:,None]))/np.maximum(al[bd][:,None],.05),0,255)
    h,l=al.shape; e=(C-8)/max(h,l); p=np.dstack([im*al[...,None],al*255]); p=cv2.resize(p,(max(1,round(l*e)),max(1,round(h*e))),interpolation=cv2.INTER_AREA)
    t=np.zeros((C,C,4),np.float32); y=(C-p.shape[0])//2; x=(C-p.shape[1])//2; t[y:y+p.shape[0],x:x+p.shape[1]]=p
    A=np.maximum(t[...,3:]/255,1e-4); t[...,:3]=np.clip(t[...,:3]/A,0,255)*(t[...,3:]>0); return t.astype(np.uint8)
def rotula(im):
    # vaos brancos fechados entre as duas luvas ou botas tambem sao fundo
    H,W=im.shape[:2]; claro=(im.min(2)>238).astype(np.uint8); n,r,st,_=cv2.connectedComponentsWithStats(claro,connectivity=4)
    borda=set(np.unique(np.r_[r[0],r[-1],r[:,0],r[:,-1]]))-{0}; vao=[i for i in range(1,n) if i not in borda and W>H and st[i][4]>600 and .42<(st[i][0]+st[i][2]/2)/W<.78 and im[r==i].min(1).mean()>248.5]
    print('vaos',[(int(st[i][0]),int(st[i][1]),int(st[i][4])) for i in vao]); fundo=np.isin(r,list(borda)+vao)&(claro>0)
    n,r,st,ce=cv2.connectedComponentsWithStats((~fundo).astype(np.uint8),connectivity=4); return r,st,ce
F=np.zeros((9*C,10*C,4),np.uint8); d=os.path.dirname(os.path.abspath(__file__))
for k,s in enumerate(O):
    im=cv2.imread(f'{d}/folha{k//3+1}.png'); H,W=im.shape[:2]; r,st,ce=rotula(im)
    for c in range(5):
        if s=='xogum' and c==4 and os.path.exists(d+'/xogum_capa.png'): q=cv2.imread(d+'/xogum_capa.png'); R,S,_=rotula(q); t=peca(q,R,[1+int(np.argmax(S[1:,4]))])
        else: t=peca(im,r,[i for i in range(1,len(st)) if st[i][4]>60 and int(ce[i][0]/W*5)==c and int(ce[i][1]/H*3)==k%3])
        i=k*5+c; F[i//10*C:i//10*C+C,i%10*C:i%10*C+C]=t
from PIL import Image
Image.fromarray(cv2.cvtColor(F,cv2.COLOR_BGRA2RGBA)).save(d+'/../../site/ui/conj.webp',quality=84,method=6)
