# Pinturas do inventario: tira o fundo magenta e separa os personagens
import sys,cv2,numpy as np
from PIL import Image
arq,*nomes=sys.argv[1:]; im=cv2.imread(arq)[:,:,::-1].astype(np.float32); R,G,B=im[...,0],im[...,1],im[...,2]
mg=np.clip((np.minimum(R,B)-G)/255,0,1)*(1-np.clip(np.abs(R-B)/120,0,1)); a=1-np.clip((mg-.12)/.6,0,1); a[mg>.72]=0
C=im.copy(); k=mg>.03; ex=np.minimum(R,B)-G; C[...,0]=np.where(k,R-ex*.9,R); C[...,2]=np.where(k,B-ex*.9,B)
m=(a>.5).astype(np.uint8); m=cv2.dilate(m,np.ones((9,9),np.uint8)); n,l,s,c=cv2.connectedComponentsWithStats(m); ids=sorted([i for i in range(1,n) if s[i,4]>20000],key=lambda i:c[i][0]); print(len(ids),[s[i].tolist() for i in ids]); assert len(ids)==len(nomes)
for i,nm in zip(ids,nomes):
    x,y,w,h,_=s[i]; t=np.dstack([C.clip(0,255),a*255*(l==i)]).astype(np.uint8)[y:y+h,x:x+w]; g=Image.fromarray(t); g.thumbnail((620,760)); g.save(f'site/ui/pers_{nm}.webp',quality=88); print(nm,g.size)
