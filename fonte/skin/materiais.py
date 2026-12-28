# mapa de materiais de cada conjunto: vermelho = brilho proprio, verde = aspereza, azul = metal. sai em lote/pbr/<set>_mat.webp
import cv2,numpy as np,sys
D='/home/claude/lote/pbr/'
# base = (aspereza, metal) do que sobra; ouro/prata = tem esse metal; joia = (H0,H1,Smin,Vmin,brilho)
T=dict(
 gosma=dict(base=(.2,0),ouro=1,joia=[(82,102,110,130,.3)]), bosque=dict(base=(.85,0),joia=[(8,22,205,215,.35)]), magma=dict(base=(.72,.1),joia=[(3,30,185,185,1)]),
 espectro=dict(base=(.62,0),joia=[(72,100,90,120,.9)],osso=.42), solar=dict(base=(.32,.05),ouro=1,joia=[(6,15,190,200,.35)]), dragao=dict(base=(.36,.15),ouro=1,joia=[(45,80,120,90,.4)]),
 astral=dict(base=(.34,.12),prata=1,joia=[(98,112,60,215,.45)]), geada=dict(base=(.3,.1),pelo=1,joia=[(92,112,165,190,.35)]), trovao=dict(base=(.4,.12),ouro=1,joia=[]),
 abismo=dict(base=(.3,.1),ouro=2,perola=1), sombra=dict(base=(.92,0),prata=1,joia=[(145,172,130,140,.5)]), fenix=dict(base=(.62,0),ouro=1,joia=[(7,14,205,235,.4)]),
 engrenagem=dict(base=(.6,0),latao=1,joia=[(82,102,90,130,.55)]), fera=dict(base=(.95,0),joia=[(82,100,110,110,.15)]), xogum=dict(base=(.27,.05),ouro=1,pano=1),
 farao=dict(base=(.85,0),ouro=1,joia=[(80,98,110,110,.2)]), corsario=dict(base=(.9,0),ouro=1), arcano=dict(base=(.92,0),prata=1,joia=[(82,106,120,150,.7)]))
folha=[]
for k,t in T.items():
    b=cv2.resize(cv2.imread(D+k+'_Base.png'),(1024,1024),interpolation=cv2.INTER_AREA); r0=cv2.resize(cv2.imread(D+k+'_Roughness.png',0),(1024,1024),interpolation=cv2.INTER_AREA)/255.; m0=cv2.resize(cv2.imread(D+k+'_Metallic.png',0),(1024,1024),interpolation=cv2.INTER_AREA)/255.
    H,S,V=[x.astype(int) for x in cv2.split(cv2.cvtColor(b,cv2.COLOR_BGR2HSV))]
    A=np.full(H.shape,t['base'][0],'f4')+np.clip((r0-np.median(r0))*.5,-.12,.12).astype('f4'); M=np.full(H.shape,t['base'][1],'f4'); E=np.zeros(H.shape,'f4')
    def poe(m,a,me,e=0): m=cv2.GaussianBlur(m.astype('f4'),(0,0),.8); A[:]=A*(1-m)+a*m; M[:]=M*(1-m)+me*m; E[:]=E*(1-m)+e*m
    pele=(H>=5)&(H<=15)&(S>60)&(S<150)&(V>185); cabelo=(H<16)&(S>70)&(V<100)
    if t.get('pano'): poe((V<70),.92,0)
    if t.get('pelo'): poe((S<30)&(V>215),.95,0)
    if t.get('osso'): poe((H>8)&(H<25)&(S>20)&(S<95)&(V>150),t['osso'],0)
    if t.get('perola'): poe((S<50)&(V>205),.12,.25,.12)
    if t.get('prata'): poe((S<62)&(V>105),.26,.92)
    if t.get('ouro')==1: poe((H>=17)&(H<=30)&(S>105)&(V>85)&~pele,.27,.95)
    if t.get('ouro')==2: poe((H>=15)&(H<=28)&(S>60)&(S<170)&(V>120)&~pele,.3,.85)
    if t.get('latao'): poe((H>=11)&(H<=26)&(S>130)&(V>125)&~pele,.33,.95)
    poe(m0>.35,.3,.9)
    poe(pele,.68,0); poe(cabelo&(t['base'][0]<.6),.7,0)
    for h0,h1,s,v,e in t.get('joia',[]): poe((H>=h0)&(H<=h1)&(S>s)&(V>v),.1 if e<.95 else .55,0,e)
    o=(np.dstack([M,A,E]).clip(0,1)*255).astype('u1')  # BGR: azul=metal verde=aspereza vermelho=brilho
    cv2.imwrite(D+k+'_mat.webp',o,[cv2.IMWRITE_WEBP_QUALITY,82]); q=np.hstack([cv2.resize(b,(220,220)),cv2.resize(o,(220,220))]); cv2.putText(q,k,(4,18),0,.6,(255,255,255),2); folha.append(q)
cv2.imwrite('/tmp/mat.jpg',np.vstack([np.hstack(folha[i:i+4]+[folha[0]*0]*(4-len(folha[i:i+4]))) for i in range(0,18,4)]))
