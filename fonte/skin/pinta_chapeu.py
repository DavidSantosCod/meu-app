# Retrato do mago com conjunto: corpo pintado do conjunto + cabeca pintada do heroi + chapeu do conjunto (desenhado por chapeus_retrato.mjs). Gera site/ui/mago_<conjunto>_<genero>.webp
import sys, os, numpy as np
sys.path.insert(0,os.path.dirname(__file__))
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
from scipy.ndimage import label
from pinta_mago import abre, corta, poli, AJ, U
# cabeca: arquivo, recorte pelo queixo, queixo, centro da boca do chapeu, pixels por unidade 3D
CAB=[('pers_0_0',[(-9,-9),(440,-9),(440,216),(306,216),(288,213),(264,229),(231,236),(204,231),(182,216),(160,213),(-9,213)],(231,226),(226,109),340),
     ('pers_0_1',[(-9,-9),(480,-9),(480,248),(312,248),(305,222),(291,228),(268,237),(246,232),(230,222),(222,258),(-9,258)],(268,230),(259,112),338)]
def contorno(im,n=2.2): # traco escuro em volta, como o das pinturas
    a=im.getchannel('A'); g=a.filter(ImageFilter.GaussianBlur(n)).point(lambda v:min(255,int(v*3.2))); c=Image.new('RGBA',im.size,(58,28,20,0)); c.putalpha(g); c.alpha_composite(im); return c
def chap(s,g,t,k): im=Image.open(f'/tmp/chr/{s}_{g}_{t}.png').convert('RGBA'); n=round(1000*k/500); im=im.resize((n,n),Image.LANCZOS); im=ImageEnhance.Color(im).enhance(1.18); return im
def monta(s,g):
    arq,rec,(qx0,qy0),(cx,cy),k=CAB[g]; P=420; cab=abre(arq); m=poli(cab.size,rec,.8); a=np.array(corta(cab,m)); yy,xx=np.mgrid[0:a.shape[0],0:a.shape[1]]
    lim=cy-6; a[...,3]=(a[...,3]*np.clip((yy-lim)/3+.5,0,1)).astype(np.uint8) # cabelo acima da boca fica dentro do chapeu
    if s in('sombra','farao'): # capuz: so o rosto e a franja
        d=np.abs(xx-(qx0-(2 if g else 0)))/(100 if g else 104); a[...,3]=(a[...,3]*np.clip((1-d)*14,0,1)).astype(np.uint8)
    T=Image.new('RGBA',(cab.width+2*P,cab.height+2*P)); n=round(1000*k/500); pos=(round(P+cx-n/2),round(P+cy-n/2)); tr=contorno(chap(s,g,'t',k)); fr=chap(s,g,'f',k)
    f=np.array(fr); lb,nl=label(f[...,3]>40); tam=np.bincount(lb.ravel()); tam[0]=0; f[...,3]=np.where((lb==tam.argmax())|(lb==0)&(f[...,3]<41),f[...,3],0); 
    if g and s in('gosma','sombra'): # mecha solta da heroina deixava um pedaco do chapeu sobre o olho
        fy,fx=np.mgrid[0:f.shape[0],0:f.shape[1]]; fx=fx-n/2+cx; fy=fy-n/2+cy; f[...,3]=np.where((np.abs(fx-qx0+4)<74)&(fy>cy+(34 if s=='gosma' else 46)),0,f[...,3])
    fr=Image.fromarray(f) # pedacos soltos sobre o rosto saem (atras eles continuam)
    Z=Image.new('RGBA',T.size); Z.alpha_composite(tr,pos); T.alpha_composite(Image.fromarray(a),(P,P))
    som=Image.new('RGBA',fr.size,(60,25,20,0)); som.putalpha(fr.getchannel('A').filter(ImageFilter.GaussianBlur(7)).point(lambda v:int(v*.5))); rosto=Image.new('L',T.size,0); rosto.paste(Image.fromarray(a[...,3]),(P,P)); S=Image.new('RGBA',T.size); S.alpha_composite(som,(pos[0],pos[1]+9)); S.putalpha(Image.fromarray((np.array(S.getchannel('A')).astype(float)*np.array(rosto)/255).astype(np.uint8))); T.alpha_composite(S); T.alpha_composite(contorno(fr,1.6),pos)
    corpo=abre(f'pers_{s}_{g}'); A=AJ.get(s,{}); qx,qy=A.get('q',((184,203),(172,200)))[g]; m=Image.new('L',corpo.size,255); dm=ImageDraw.Draw(m); dm.polygon([(x+qx,y+qy) for x,y in A.get('fora',[(-190,-260),(190,-260),(190,-60),(98,-10),(66,1),(38,8),(-32,8),(-66,1),(-100,-10),(-190,-60)])],fill=0)
    for e in A.get('mais',[]): dm.polygon([(x+qx,y+qy) for x,y in e],fill=0)
    corpo=corta(corpo,m.filter(ImageFilter.GaussianBlur(.8))); ab=np.array(corpo.getchannel('A').filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(13))); corpo=np.array(corpo); yc=np.arange(corpo.shape[0])[:,None]<qy+34; corpo[...,3]=np.where(yc,np.minimum(corpo[...,3],ab),corpo[...,3]); lb,_=label(corpo[...,3]>30); tam=np.bincount(lb.ravel()); tam[0]=0; corpo[...,3]=np.where(tam[lb]>4000,corpo[...,3],0); corpo=Image.fromarray(corpo); e=.96 if not g else .9; t,z=[i.resize((round(T.width*e),round(T.height*e)),Image.LANCZOS) for i in (T,Z)]; O=Image.new('RGBA',(1400,1500)); ps=(round(500+qx-(P+qx0)*e),round(600+qy+5-(P+qy0)*e)); O.alpha_composite(z,ps); O.alpha_composite(corpo,(500,600)); O.alpha_composite(t,ps); O=O.crop(O.getbbox()); k2=760/O.height; return O.resize((round(O.width*k2),760),Image.LANCZOS)
if __name__=='__main__':
    L=sys.argv[1].split(',') if len(sys.argv)>1 else 'gosma bosque magma espectro solar dragao astral geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split()
    folha=Image.new('RGB',(9*220,4*400),'#e9cc93')
    for i,s in enumerate(L):
        for g in (0,1): im=monta(s,g); im.save(f'{U}mago_{s}_{g}.webp',quality=88,method=6); q=im.copy(); q.thumbnail((218,398)); folha.paste(q,(i%9*220,(i//9*2+g)*400),q)
    folha.save('/tmp/retratos.png')
