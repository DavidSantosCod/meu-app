# folha de habilidades do evocador -> site/ui/hab3.webp (9x3 de 96, como as outras)
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage
im=Image.open('raw/arte/evocador_hab.png').convert('RGB'); a=np.asarray(im).astype(int); C=96
claro=(np.abs(a-a[3,3]).max(2)<26)|((a.max(2)-a.min(2)<14)&(a.min(2)>150)); l,n=ndimage.label(claro); b=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0}; fora=np.isin(l,list(b)); fora=ndimage.binary_dilation(fora,iterations=2)
rgba=Image.fromarray(np.dstack([a.astype(np.uint8),np.where(fora,0,255).astype(np.uint8)]))
Y=[(7,232),(245,463),(475,701)]; X=[(22,253),(278,504),(526,748),(770,981),(1001,1213),(1233,1450),(1470,1685),(1707,1916),(1938,2152)]
o=Image.new('RGBA',(C*9,C*3))
for r,(y0,y1) in enumerate(Y):
    for k,(x0,x1) in enumerate(X):
        t=rgba.crop((x0-6,y0-6 if y0>6 else 0,x1+6,y1+6)); t=t.crop(t.getbbox()).resize((C-4,C-4),Image.LANCZOS); o.paste(t,(k*C+2,r*C+2))
o.save('site/ui/hab3.webp',quality=90)
v=Image.new('RGB',o.size,'#7a4'); v.paste(o,mask=o); v.save('/tmp/hab3.png')
