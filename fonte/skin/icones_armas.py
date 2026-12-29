# /tmp/armas.png (192 por celula) -> site/ui/armas.webp (96, com contorno escuro como os outros icones)
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage
im=Image.open('/tmp/armas.png').convert('RGBA'); S=192; o=Image.new('RGBA',(9*96,11*96))
for j in range(11):
    for i in range(9):
        c=im.crop((i*S,j*S,i*S+S,j*S+S)).resize((86,86),Image.LANCZOS); t=Image.new('RGBA',(96,96)); t.paste(c,(5,5)); a=np.asarray(t.getchannel('A')).astype(float); d=ndimage.grey_dilation(a,footprint=np.hypot(*np.mgrid[-3:4,-3:4])<3.2); d=ndimage.gaussian_filter(d,.5)
        b=Image.new('RGBA',(96,96),(44,26,18,255)); b.putalpha(Image.fromarray(np.clip(d,0,255).astype(np.uint8))); o.paste(Image.alpha_composite(b,t),(i*96,j*96))
o.save('site/ui/armas.webp',quality=90)
