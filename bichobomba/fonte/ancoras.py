# gera src/ancoras.js: onde fica a cabeca e a traseira de cada boneco (quadro parado, celula de 240) e a caixa de cada peca de set (celula de 200)
from PIL import Image
import numpy as np, os, json
ids='tatu capivara tucano sapo onca preguica boto mico arara tamandua jacare guara quati tartaruga coruja boi'.split()
MAO={'tartaruga':[135,52],'coruja':[118,50],'boi':[166,70],'onca':[136,50],'k_onca':[140,58],'p_arara':[122,None],'boto':[120,None]}
A={}
for pre in ['p_','','k_']:
    for i in ids:
        f=f'site/a/{pre}{i}.webp'
        if not os.path.exists(f): continue
        a=np.array(Image.open(f).convert('RGBA').crop((0,0,240,240)))[:,:,3]>80
        y0=int(np.where(a.any(1))[0][0]); x=int(np.median(np.where(a[y0:y0+14].any(0))[0])); m=MAO.get(pre+i)
        if m: x=m[0]; y0=m[1] if m[1] is not None else y0
        fx=int(np.where(a[120:175].any(0))[0][0])+24; base=int(np.where(a.any(1))[0][-1])
        A[pre+i]=[x,y0,fx,base]
s=np.array(Image.open('site/a/sets.webp').convert('RGBA'))[:,:,3]>60; C=[]
for st in range(s.shape[1]//200):
    for l in range(4):
        c=s[l*200:l*200+200,st*200:st*200+200]; ys=np.where(c.any(1))[0]; xs=np.where(c.any(0))[0]; C.append([int(xs[0]),int(ys[0]),int(xs[-1])+1,int(ys[-1])+1])
open('src/ancoras.js','w').write('// gerado por ancoras.py\nexport const ANC = '+json.dumps(A,separators=(',',':'))+'\nexport const CX = '+json.dumps(C,separators=(',',':'))+'\n')
print(len(A),len(C))
