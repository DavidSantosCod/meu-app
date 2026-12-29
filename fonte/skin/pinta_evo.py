# pinturas do evocador sem conjunto: as do mago com roupa e chapeu violeta -> site/ui/pers_3_<g>.webp
from PIL import Image
import numpy as np, colorsys
for g in (0,1):
    im=Image.open(f'site/ui/pers_2_{g}.webp').convert('RGBA'); a=np.asarray(im).astype(float)/255; h=np.asarray(im.convert('RGB').convert('HSV')).astype(float)
    H,S,V=h[...,0]/255*360,h[...,1]/255,h[...,2]/255; H0=H.copy(); azul=(H>205)&(H<262)&(S>.3); verde=(H>52)&(H<178)&(S>.12)&~((H<62)&(V>.55)); yy=np.arange(im.height)[:,None]*np.ones(im.width)
    olho=np.zeros_like(verde)
    verde&=~((yy<im.height*.29)); H=np.where(azul,276,H); S=np.where(azul,np.minimum(1,S*.92),S); V=np.where(azul,np.minimum(1,V*1.04),V); H=np.where(verde,178,H); S=np.where(verde,np.minimum(1,S*1.0),S); V=np.where(verde,np.minimum(1,V*1.08),V)
    q=Image.fromarray(np.dstack([H/360*255,S*255,V*255]).astype(np.uint8),'HSV').convert('RGB'); q.putalpha(im.getchannel('A')); q.save(f'site/ui/pers_3_{g}.webp',quality=90)
