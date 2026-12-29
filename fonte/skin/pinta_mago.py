# Pinturas do mago com conjunto: corpo do conjunto + cabeca e chapeu do mago, tingido. Gera site/ui/mago_<conjunto>_<genero>.webp
import sys, re, numpy as np
from PIL import Image, ImageDraw, ImageFilter
U='site/ui/'; src=open('src/chapeus.js').read(); COR={k:(a,b) for k,a,b in re.findall(r"(\w+): \['(#\w+)', '(#\w+)'\]",src[src.index('CORES_CHAPEU'):])}
hx=lambda c: np.array([int(c[i:i+2],16) for i in (1,3,5)],float)/255
abre=lambda n: Image.open(U+n+'.webp').convert('RGBA')
def poli(sz,pts,des=1.2): m=Image.new('L',(sz[0]*3,sz[1]*3)); ImageDraw.Draw(m).polygon([(x*3,y*3) for x,y in pts],fill=255); return m.resize(sz,Image.LANCZOS).filter(ImageFilter.GaussianBlur(des))
def corta(im,m): a=np.array(im); a[...,3]=(a[...,3].astype(float)*np.array(m)/255).astype(np.uint8); return Image.fromarray(a)
W,H=460,330; OX,OY=50,10
def tela(im,esc=1,dx=0,dy=0): t=Image.new('RGBA',(W,H)); i=im.resize((round(im.width*esc),round(im.height*esc)),Image.LANCZOS); t.alpha_composite(i,(max(0,round(OX+dx)),max(0,round(OY+dy)))) if OX+dx>=0 and OY+dy>=0 else t.paste(i,(round(OX+dx),round(OY+dy))); return t
def sem_cabelo(im): # fios castanhos que ficaram no pedaco da aba viram sombra azul
    a=np.array(im).astype(float)/255; r,g,b=a[...,0],a[...,1],a[...,2]; m=(r>b*1.12)&(r<.6)|(r+g+b<.42); lum=(a[...,:3]@np.array([.3,.59,.11])); 
    for c,v in enumerate((.09,.12,.30)): a[...,c]=np.where(m,v,a[...,c])
    return Image.fromarray((a*255).astype(np.uint8))
def cabecas():
    m,f=abre('pers_2_0'),abre('pers_2_1'); r=.83; p=lambda l: [(x+OX,y+OY) for x,y in l]
    # homem: sem cajado (esquerda) nem capa
    H0=corta(tela(m),poli((W,H),p([(-9,-9),(360,-9),(360,215),(286,221),(272,262),(240,276),(200,274),(160,262),(146,250),(101,250),(101,100),(62,87),(-9,87)]),1.6))
    fe=tela(f,r,193-187*r-1,66-74*r+7); E=corta(fe,poli((W,H),p([(-49,155),(30,130),(112,120),(112,248),(90,252),(-49,252)]),.6))
    a=Image.new('RGBA',(W,H)); a.alpha_composite(E); a.alpha_composite(H0)
    # mulher: sem cajado (direita) nem roupa
    q=1/r; F0=corta(tela(f),poli((W,H),p([(-9,-9),(290,-9),(290,262),(250,300),(232,300),(196,299),(166,312),(120,314),(70,300),(-9,270)])))
    ma=tela(m,q,187-193*q,74-66*q); D=corta(sem_cabelo(ma),poli((W,H),p([(276,90),(420,90),(420,262),(302,262),(302,236),(276,236)]),.6)); b=Image.new('RGBA',(W,H)); b.alpha_composite(D); b.alpha_composite(F0); return a,b
def tinge(im,c1,c2):
    a=np.array(im).astype(float)/255; r,g,b=a[...,0],a[...,1],a[...,2]; lum=a[...,:3]@np.array([.3,.59,.11]); yy,xx=np.mgrid[0:H,0:W]
    azul=np.clip((b-np.maximum(r,g*.92))*7,0,1); out=a.copy()
    def pinta(m,c,ref,forca=1):
        k=(lum/ref)[...,None]; base=hx(c); esc=np.clip(base*k,0,1); alto=np.clip(k-1,0,1.2)*.35; esc=esc*(1-alto)+alto; out[...,:3]=out[...,:3]*(1-m[...,None])+esc*m[...,None]
    pinta(azul,c1,.37); return a,out,xx,yy,lum,pinta
def monta(s,g,cab):
    c1,c2=COR[s]; a,out,xx,yy,lum,pinta=tinge(cab[g],c1,c2)
    # fita marrom: so na faixa em volta da fivela
    bx,by=(193+OX,66+OY) if not g else (187+OX,74+OY); k=1 if not g else 1/.83; u=(xx-bx)/k; v=(yy-by)/k; r,gg,b=a[...,0],a[...,1],a[...,2]; ang=-.41*u; fita=(np.abs(v-ang-.0014*u*u-2)<27)&(u>-96)&(u<66)&(r>b*1.35)&(r<.62)&(lum<.42)
    fm=np.array(Image.fromarray((fita*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))/255; pinta(fm,c2,.27)
    cabeca=Image.fromarray((np.clip(out,0,1)*255).astype(np.uint8)); corpo=abre(f'pers_{s}_{g}')
    # joia no lugar do vazio da fivela
    d=ImageDraw.Draw(cabeca); j=13*k; cx,cy=bx,by+1; L=lambda f: tuple(int(x) for x in np.clip(hx(c2)*f*255+(f>1.2)*40,0,255))+(255,)
    d.polygon([(cx,cy-j*1.05),(cx+j,cy),(cx,cy+j*1.05),(cx-j,cy)],fill=L(.45)); j*=.82; d.polygon([(cx,cy-j*1.05),(cx+j,cy),(cx,cy)],fill=L(1.05)); d.polygon([(cx,cy-j*1.05),(cx-j,cy),(cx,cy)],fill=L(1.35)); d.polygon([(cx,cy+j*1.05),(cx+j,cy),(cx,cy)],fill=L(.68)); d.polygon([(cx,cy+j*1.05),(cx-j,cy),(cx,cy)],fill=L(.9))
    # corpo sem a cabeca antiga
    A=AJ.get(s,{}); q=corpo.width/2; qx,qy=A.get('q',((184,203),(172,200)))[g]; m=Image.new('L',corpo.size,255); dm=ImageDraw.Draw(m); dm.polygon([(x+qx,y+qy) for x,y in A.get('fora',[(-190,-260),(190,-260),(190,-60),(98,-10),(66,1),(38,8),(-32,8),(-66,1),(-100,-10),(-190,-60)])],fill=0)
    for extra in A.get('mais',[]): dm.polygon([(x+qx,y+qy) for x,y in extra],fill=0)
    corpo=corta(corpo,m.filter(ImageFilter.GaussianBlur(.8))); e=(1.02 if not g else .93); chin=(210+OX,268+OY) if not g else (195+OX,294+OY); cb=cabeca.resize((round(W*e),round(H*e)),Image.LANCZOS)
    x0=qx-chin[0]*e; y0=qy+4-chin[1]*e; T=Image.new('RGBA',(520,900)); T.alpha_composite(corpo,(100,120)); 
    if A.get('gola'): pass
    T.alpha_composite(cb,(round(100+x0),round(120+y0))); bb=T.getbbox(); T=T.crop(bb); k2=760/T.height; return T.resize((round(T.width*k2),760),Image.LANCZOS)
AJ={'fera':{'q':((183,248),(183,253)),'fora':[(-190,-260),(190,-260),(190,-20),(98,-3),(38,2),(-32,2),(-98,-3),(-190,-20)]},'engrenagem':{'q':((200,238),(182,238)),'fora':[(-190,-260),(190,-260),(190,-20),(98,-1),(38,4),(-32,4),(-98,-1),(-190,-20)]},
 'xogum':{'q':((170,213),(168,213)),'mais':[[(-185,-90),(-58,-90),(-58,3),(-185,3)],[(48,-90),(130,-90),(130,3),(48,3)]]},'farao':{'fora':[(-190,-260),(190,-260),(190,-62),(44,-62),(40,2),(-36,2),(-44,-62),(-190,-62)]},'corsario':{'mais':[[(-190,-90),(-60,-90),(-60,-20),(-190,-20)],[(-56,-40),(90,-40),(90,5),(-56,5)]]}}
if __name__=='__main__':
    cab=cabecas(); L=sys.argv[1].split(',') if len(sys.argv)>1 else list(COR)
    for s in L:
        for g in (0,1): monta(s,g,cab).save(f'{U}mago_{s}_{g}.webp',quality=88,method=6)
