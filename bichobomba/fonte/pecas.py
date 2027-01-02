# Bonecos em pecas (amostra): raw/m_<id>.png (4x2: veiculo, arma, tronco, 5 cabecas) e raw/h_<id>.png (6x3: cabeca com cada chapeu)
# -> site/amostra/<id>_v.webp, _a, _t, _c (5 cabecas lado a lado), _h (18 cabecas com chapeu) e site/amostra/pecas.json
import importlib.util, numpy as np, json, os, sys
from PIL import Image
from scipy import ndimage as nd
sp=importlib.util.spec_from_file_location('arte','arte.py'); A=importlib.util.module_from_spec(sp); sp.loader.exec_module(A)
IDS='tatu capivara tucano sapo onca preguica boto mico arara tamandua jacare guara quati tartaruga coruja boi'.split()
HC=200 # altura padrao da cabeca sem chapeu
def maior(x,extra=0):
    lab,k=nd.label(x[...,3]>30)
    if k<2: return x
    t=nd.sum(np.ones_like(lab),lab,range(1,k+1)); x=x.copy(); ok=[1+i for i in range(k) if t[i]>=max(t)*(extra or 1)]; x[~np.isin(lab,ok)]=0; return x
def corta(x): b=A.caixa(x); return Image.fromarray(x).crop(tuple(map(int,b)))
def esc(p,e): return p.resize((max(1,round(p.width*e)),max(1,round(p.height*e))),Image.LANCZOS)
def perfil(p): # largura da silhueta por linha, de baixo para cima
    a=np.array(p)[...,3]>60; return np.array([r.sum() for r in a[::-1]]), a
def centro_queixo(p,h):
    a=np.array(p)[...,3]>60; f=a[-int(h*.2):]; xs=np.where(f.any(0))[0]; return (xs[0]+xs[-1])/2
out={}
AJ=json.load(open('amostra_ajustes.json'))['pil'] if os.path.exists('amostra_ajustes.json') else {}
for i in IDS:
    f=f'raw/m_{i}.png'
    if not os.path.exists(f): continue
    c=A.celulas(A.recorta(A.abre('m_'+i)),4,2); d={}
    v=corta(maior(c[0],.04)); v=esc(v,300/v.width); v.save(f'site/amostra/{i}_v.webp',quality=90); d['v']=v.size
    a=corta(maior(c[1],.04)); a=esc(a,220/a.width); a.save(f'site/amostra/{i}_a.webp',quality=90); d['a']=a.size
    t=corta(maior(c[2],.04)); t=esc(t,150/t.width); t.save(f'site/amostra/{i}_t.webp',quality=90); d['t']=t.size
    cab=[corta(maior(x)) for x in c[3:8]]; e=HC/cab[0].height; cab=[esc(p,e) for p in cab]; W=max(p.width for p in cab)+6; H=max(p.height for p in cab)+6
    fol=Image.new('RGBA',(W*5,H))
    for k,p in enumerate(cab): fol.alpha_composite(p,(k*W+3,H-3-p.height)) # alinhadas pelo queixo e pela esquerda
    fol.save(f'site/amostra/{i}_c.webp',quality=90); d['c']=[W,H,round(centro_queixo(cab[0],HC)+3),3,H-3-cab[0].height]
    fh=f'raw/h_{i}.png'
    if os.path.exists(fh):
        import cv2
        hs=[corta(maior(x,.03)) for x in A.celulas(A.recorta(A.abre('h_'+i)),6,3)]
        # acha o rosto da cabeca sem chapeu dentro de cada cabeca com chapeu (mesmo desenho, outro tamanho): da a escala e o lugar exato
        def cinza(p): a=np.array(p).astype(np.float32); return (a[...,:3].mean(2)*(a[...,3:4][...,0]/255)+128*(1-a[...,3]/255)).astype(np.uint8)
        c0=cab[0]; fx0,fy0,fx1,fy1=int(c0.width*.40),int(c0.height*.42),int(c0.width*.96),int(c0.height*.93); T=cinza(c0)[fy0:fy1,fx0:fx1]
        def casa(p,escalas):
            g=cinza(p); mel=(-2,1,0,0)
            for sc in escalas:
                q=cv2.resize(g,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_LINEAR)
                if q.shape[0]<T.shape[0] or q.shape[1]<T.shape[1]: continue
                r=cv2.matchTemplate(q,T,cv2.TM_CCOEFF_NORMED); _,v,_,l=cv2.minMaxLoc(r)
                if v>mel[0]: mel=(v,sc,l[0],l[1])
            return mel
        ach=[casa(p,np.arange(.5,1.7,.03)) for p in hs]; bons=sorted(ach,key=lambda m:-m[0])[:8]; e2=float(np.median([m[1] for m in bons])); e2*=AJ.get(i,{}).get('hh',1); print('escala dos chapeus',round(e2,2),'casou',[round(m[0],2) for m in ach])
        res=[esc(p,e2) for p in hs]; pos=[casa(p,[e2]) for p in hs]
        # casamento ruim (chapeu cobrindo o rosto): usa a distancia tipica do rosto ate a base e a frente da cabeca
        med=float(np.median([m[0] for m in pos])); dx=int(np.median([p.width-m[2] for m,p in zip(pos,res)])); dy=int(np.median([p.height-m[3] for m,p in zip(pos,res)]))
        pos=[m if m[0]>med*.75 and abs((p.height-m[3])-dy)<HC*.12 else (m[0],e2,max(0,p.width-dx),max(0,p.height-dy)) for m,p in zip(pos,res)]
        # cada cabeca entra numa celula em que o rosto cai sempre no mesmo ponto (px,py = canto do recorte do rosto)
        px=max(m[2] for m in pos); py=max(m[3] for m in pos); W2=max(px-m[2]+p.width for m,p in zip(pos,res))+4; H2=max(py-m[3]+p.height for m,p in zip(pos,res))+4; fol=Image.new('RGBA',(W2*18,H2))
        for k,(m,p) in enumerate(zip(pos,res)): fol.alpha_composite(esc(hs[k],e2),(k*W2+px-m[2],py-m[3]))
        fol.save(f'site/amostra/{i}_h.webp',quality=88); d['h']=[W2,H2,px-fx0,py-fy0] # px-fx0,py-fy0 = onde ficaria o canto da cabeca sem chapeu
    out[i]=d; print(i,d)
json.dump(out,open('site/amostra/pecas.json','w'),separators=(',',':'))
