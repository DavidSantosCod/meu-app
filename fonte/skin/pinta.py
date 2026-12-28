# recorta as pinturas dos conjuntos (4 por imagem: homem e mulher de 2 sets) e grava site/ui/pers_<set>_<0|1>.webp
import cv2,sys,numpy as np
from scipy import ndimage as nd
from PIL import Image
IM=dict(l.split('=') for l in open('/tmp/pint.txt').read().split('\n') if l)
for par,fs in IM.items():
    a,b=[cv2.imread(f)[...,::-1].astype('f4') for f in fs.split('|')]
    A=np.zeros((907,1360,3),'f4'); A[:543]=a; M=cv2.warpAffine(b,np.float32([[1,0,0],[0,1,363.67]]),(1360,907),borderMode=cv2.BORDER_REPLICATE); A[530:]=M[530:]
    verde=par.split()[0] in('gosma','arcano'); r,g,bb=A[...,0],A[...,1],A[...,2]
    k=(g-np.maximum(r,bb)) if verde else (np.minimum(r,bb)-g)  # quanto tem da cor do fundo
    puro=k>150; borda=nd.binary_dilation(puro,iterations=4)
    al=np.where(borda,1-np.clip((k-15)/215.,0,1),1.); al=np.where(k>225,0,al)
    dentro=~borda; 
    # tira o reflexo do fundo so na borda
    C=A.copy(); f=np.array([0,255,0] if verde else [255,0,255],'f4'); mix=borda&(al>.03)&(al<1); C[mix]=np.clip((A[mix]-f*(1-al[mix])[:,None])/al[mix][:,None],0,255)
    if verde: C[...,1]=np.where(borda,np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])),C[...,1])
    else:
        ex=np.maximum(np.minimum(C[...,0],C[...,2])-C[...,1],0)*borda; 
        if 1: C[...,0]-=ex*.8; C[...,2]-=ex*.8
    l,n=nd.label(al>.4); ob=nd.sum(al>.4,l,range(1,n+1)); gr=sorted([i+1 for i in np.argsort(-ob)[:4]],key=lambda i:nd.center_of_mass(l==i)[1])
    # soltos (chamas etc.) vao para o personagem mais perto
    idx=nd.distance_transform_edt(~np.isin(l,gr),return_distances=False,return_indices=True); perto=l[idx[0],idx[1]]; d=nd.distance_transform_edt(~np.isin(l,gr)); sets=par.split()
    for j,i in enumerate(gr):
        m=(perto==i)&(d<14); a_=np.where(m,al,0); a_[a_<.06]=0; y,x=np.nonzero(a_>.2); y0,y1,x0,x1=max(y.min()-2,0),y.max()+3,max(x.min()-2,0),x.max()+3
        o=np.dstack([np.clip(C,0,255),a_*255]).astype('u1')[y0:y1,x0:x1]; p=Image.fromarray(o); w=round(p.width*760/p.height); p=p.resize((w,760),Image.LANCZOS); p.save(f'/home/claude/web/site/ui/pers_{sets[j//2]}_{j%2}.webp',quality=88,method=6); print(sets[j//2],j%2,p.size)
