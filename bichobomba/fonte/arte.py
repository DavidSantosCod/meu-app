import os
# Transforma as folhas do GPT (raw/) nos arquivos do jogo (site/a/). uso: python3 arte.py [nomes...]
import sys,os,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
os.makedirs('site/a',exist_ok=True); W,H=1920,1280
def abre(n): return np.asarray(Image.open(f'raw/{n}.png').convert('RGB')).astype(np.float32)
def recorta(a,fundo=None,semverde=False):
    """tira o fundo liso (verde ou magenta) com borda suave e limpa o reflexo da cor do fundo"""
    b=np.concatenate([a[:6].reshape(-1,3),a[-6:].reshape(-1,3)]); f=np.median(b,0) if fundo is None else fundo; verde=f[1]>f[0]; r,g,z=a[...,0],a[...,1],a[...,2]
    k=(g-np.maximum(r,z)) if verde else (np.minimum(r,z)-g); kf=(f[1]-max(f[0],f[2])) if verde else (min(f[0],f[2])-f[1])
    d=np.sqrt(((a-f)**2).sum(-1)); q=np.clip(k/kf,0,1)
    fora=(q>.82)|(d<50); lab,n=nd.label(fora); tam=nd.sum(fora,lab,range(1,n+1)) if n else []; ok=np.isin(lab,[i+1 for i,t in enumerate(tam) if t>12])
    perto=nd.binary_dilation(ok,iterations=4); al=np.where(ok,0,np.where(perto,1-np.clip((q-.06)/.72,0,1),1.)); 
    c=a.copy(); al3=np.maximum(al,.05)[...,None]; m=perto&(al>0)&(al<1); c[m]=np.clip((a-f*(1-al3))/al3,0,255)[m]
    lim=nd.binary_dilation(ok,iterations=7)
    if verde and semverde: lim=np.ones_like(lim)
    if verde: c[...,1]=np.where(lim,np.minimum(c[...,1],np.maximum(c[...,0],c[...,2])*1.04+2),c[...,1])
    else:
        e=np.where(lim,np.maximum(0,np.minimum(c[...,0],c[...,2])-c[...,1]*1.05-4),0); c[...,0]-=e; c[...,2]-=e
    return np.dstack([np.clip(c,0,255),al*255]).astype(np.uint8)
def celulas(im,cols,lins,juntar=True):
    """separa a grade pelos blocos de desenho: cada bloco vai para a celula do seu centro, mesmo que passe da linha"""
    h,w=im.shape[:2]; im=im.copy(); al=im[...,3]>40
    lab,n=nd.label(al) # desenhos encostados no vizinho: corta na coluna/linha mais vazia perto da divisa
    for i,s in enumerate(nd.find_objects(lab)):
        m=lab[s]==i+1; cw=w/cols; ch=h/lins
        if m.sum()<2500: continue
        x0,x1=s[1].start,s[1].stop; y0,y1=s[0].start,s[0].stop
        for k in range(1,cols):
            d=int(k*cw)
            if x0<d-cw*.3 and x1>d+cw*.3: a,b=max(0,d-int(cw*.17)-x0),min(x1-x0,d+int(cw*.17)-x0); j=a+int(np.argmin(nd.uniform_filter1d(m[:,a:b].sum(0).astype(float),3))); im[y0:y1,x0+j-1:x0+j+1,3][m[:,j-1:j+1]]=0
        for k in range(1,lins):
            d=int(k*ch)
            if y0<d-ch*.3 and y1>d+ch*.3: a,b=max(0,d-int(ch*.17)-y0),min(y1-y0,d+int(ch*.17)-y0); j=a+int(np.argmin(m[a:b].sum(1))); im[y0+j-1:y0+j+1,x0:x1,3][m[j-1:j+1]]=0
    al=im[...,3]>40; lab,n=nd.label(al); ob=nd.find_objects(lab); tam=nd.sum(al,lab,range(1,n+1)); out=[np.zeros_like(im) for _ in range(cols*lins)]
    cen={}
    for i in range(n):
        s=ob[i]; cy,cx=(s[0].start+s[0].stop)/2,(s[1].start+s[1].stop)/2
        cen[i]=(cy,cx)
    gr=[i for i in range(n) if tam[i]>2500]
    for i in range(n):
        if tam[i]<=2500 and gr:
            s=ob[i]; d=lambda g:(max(0,ob[g][1].start-s[1].stop,s[1].start-ob[g][1].stop)**2+max(0,ob[g][0].start-s[0].stop,s[0].start-ob[g][0].stop)**2); g=min(gr,key=d)
            if d(g)<3600: cen[i]=cen[g]
        cy,cx=cen[i]; c=int(min(lins-1,cy*lins//h)*cols+min(cols-1,cx*cols//w)); m=(lab==i+1); out[c][m]=im[m]
    return out
def caixa(c): y,x=np.where(c[...,3]>30); return (x.min(),y.min(),x.max()+1,y.max()+1) if len(x) else (0,0,1,1)
BICHOS='tatu capivara tucano sapo onca preguica boto mico arara tamandua jacare guara quati tartaruga coruja boi'.split()
def bicho(n,pre='s_'):
    im=recorta(abre(pre+n),semverde=n not in('boto','boi') and pre+n not in('k_capivara','p_boto')); q=celulas(im,4,2); cw,ch=384,512; A=240; out=Image.new('RGBA',(A*4,A*2)); cx=[]; 
    # mesma escala em todos; alinha pela base e pelo centro do veiculo (terco de baixo)
    cs=[caixa(c) for c in q]; alt=np.median([c[3]-c[1] for c in cs[:3]]); esc=min(176/alt,232/max(c[2]-c[0] for c in cs))
    for k,c in enumerate(q):
        x0,y0,x1,y1=cs[k]; al=c[...,3]>60; base=y1; y=int(y1-alt*.34); col=np.where(al[y:y1].any(0))[0]; 
        # centro: maior bloco do terco de baixo (ignora faisca e pedrinha)
        l,nn=nd.label(al[y:y1]); t=nd.sum(al[y:y1],l,range(1,nn+1)); s=nd.find_objects(l)[int(np.argmax(t))][1]; m=(s.start+s.stop)/2
        big=nd.find_objects(l)[int(np.argmax(t))][0]; base=y+big.stop
        p=Image.fromarray(c).crop((int(m)-400,base-600,int(m)+400,base+60)); p=p.resize((round(800*esc),round(660*esc)),Image.LANCZOS); cel=Image.new('RGBA',(A,A)); cel.alpha_composite(p.crop((max(0,(p.width-A)//2),max(0,round(600*esc)-(A-14)),max(0,(p.width-A)//2)+A,max(0,round(600*esc)-(A-14))+A))); out.alpha_composite(cel,(k%4*A,k//4*A))
    out.save(f"site/a/{'' if pre=='s_' else pre}{n}.webp",quality=90,method=6); return out
def grade(nome,cols,lins,saida,tam,folga=.94,q=90,mesma=0):
    im=recorta(abre(nome)); c=celulas(im,cols,lins); out=Image.new('RGBA',(cols*tam,lins*tam)); cs=[caixa(x) for x in c]
    for k,x in enumerate(c):
        b=cs[k]; w,h=b[2]-b[0],b[3]-b[1]
        if mesma: L=max(max(z[2]-z[0],z[3]-z[1]) for z in cs[k//cols*cols:k//cols*cols+cols])
        else: L=max(w,h)
        e=tam*folga/L; p=Image.fromarray(x).crop(tuple(map(int,b))); p=p.resize((max(1,round(w*e)),max(1,round(h*e))),Image.LANCZOS); out.alpha_composite(p,(k%cols*tam+(tam-p.width)//2,k//cols*tam+(tam-p.height)//2))
    out.save(f'site/a/{saida}.webp',quality=q,method=6)
def tapa(m): # so fecha furinho; arco e janela continuam vazados
    l,k=nd.label(~m); t=nd.sum(~m,l,range(1,k+1)); return m|np.isin(l,[i+1 for i,v in enumerate(t) if v<150])
def piso(m,L=36):
    """tira do chao o que e enfeite em cima dele (coluna, arco, cacto, moita): so fica o que tem pelo menos L celulas de largura.
    As pontas de baixo das ilhas continuam; os enfeites seguem no desenho, so nao seguram tanque nem tiro."""
    ab=nd.binary_opening(m,structure=np.ones((1,L),bool)); lo,_=nd.label(m); la,k=nd.label(ab); fica=np.zeros_like(m)
    if k:
        t=nd.sum(ab,la,range(1,k+1)); dono=[int(np.bincount(lo[la==i+1]).argmax()) for i in range(k)]
        for d in set(dono):
            g=[i for i in range(k) if dono[i]==d]; mx=max(t[i] for i in g)
            for i in g:
                if t[i]>=mx*.3: fica|=la==i+1
    while True: # o que esta embaixo do chao que ficou volta (pontas e fundo das ilhas)
        n=fica.copy(); n[1:]|=fica[:-1]&m[1:]
        if (n==fica).all(): break
        fica=n
    return fica
PERFIL={'ruinas':(240,20,5),'cidade':(130,35,6)}
def apara(m,W=110,p=50,tol=10):
    """corta o que sobe acima do chao tipico em volta (coluna, arco, caixa d'agua): em cada ilha, compara o topo de cada coluna com o topo das vizinhas"""
    lo,k=nd.label(m); out=m.copy()
    for i,s in enumerate(nd.find_objects(lo)):
        c=lo[s]==i+1
        if c.sum()<400: continue
        tem=c.any(0); topo=np.where(tem,c.argmax(0),c.shape[0]).astype(float); xs=np.where(tem)[0]; h=-topo[xs]
        g=nd.percentile_filter(h,p,size=min(W,max(3,len(h)*2-1)),mode='reflect'); novo=-np.minimum(h,g+tol)
        for x,t in zip(xs,novo): c2=out[s][:,x]; corta=(np.arange(c.shape[0])<t)&c[:,x]; c2[corta]=False
    return out
def mapa(n):
    im=recorta(abre('t_'+n)); al=im[...,3]>110; l,k=nd.label(al); t=nd.sum(al,l,range(1,k+1)); bom=np.isin(l,[i+1 for i,v in enumerate(t) if v>1500]); im[...,3]=np.where(nd.binary_dilation(bom,iterations=2),im[...,3],0)
    Image.fromarray(im).save(f'site/a/t_{n}.webp',quality=90,method=6)
    m=np.asarray(Image.fromarray((bom*255).astype(np.uint8)).resize((W//2,H//2),Image.LANCZOS))>127; m=nd.binary_opening(piso(apara(nd.binary_opening(tapa(m),iterations=2),*PERFIL.get(n,()))),iterations=1)
    np.packbits(m.reshape(-1)).tofile(f'site/a/{n}.bin'); print(n,'chao',round(m.mean()*100),'%')
def fundo(n,q=82): Image.open(f'raw/f_{n}.png').convert('RGB').save(f'site/a/f_{n}.webp',quality=q,method=6)
if __name__=='__main__':
    for n in sys.argv[1:]:
        if n in BICHOS: bicho(n)
        elif n[:2] in('k_','p_'): bicho(n[2:],n[:2])
        elif n in('projeteis','projeteis2','municao','itens'): grade(n,6,4,n,128)
        elif n=='explosoes': grade(n,6,4,n,200,mesma=1)
        elif n=='ui': grade('ui',4,2,'ui',256)
        elif n=='sets': # varias folhas de 6 sets viram uma faixa so (colunas = sets, na ordem de SETS em src/dados.js)
            fs=[f for f in ['sets','sets2','sets3','sets4','sets5'] if os.path.exists(f'raw/{f}.png')]; tudo=Image.new('RGBA',(1200*len(fs),800))
            for k,f in enumerate(fs): grade(f,6,4,'_tmp',200); tudo.alpha_composite(Image.open('site/a/_tmp.webp').convert('RGBA'),(1200*k,0))
            os.remove('site/a/_tmp.webp'); tudo.save('site/a/sets.webp',quality=90,method=6)
        elif n=='logo': im=Image.fromarray(recorta(abre('logo'))); im=im.crop(im.getbbox()); im.resize((1000,round(im.height*1000/im.width)),Image.LANCZOS).save('site/a/logo.webp',quality=92)
        elif n=='abertura': Image.open('raw/abertura.png').convert('RGB').save('site/a/abertura.webp',quality=84,method=6)
        else: mapa(n); fundo(n)
