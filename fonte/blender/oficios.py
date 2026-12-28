# Barracas da praca, uma para cada oficio. Frente = -Y. Usado por v3.py (exec) e por ver_oficios.py
MAD,MAD2,MAD3='#8a5a32','#b07a45','#6b4327'; FER,FER2='#c9d3de','#5f6876'; PED,PED2='#9a9ca6','#7d8089'
def cx(M,c,t,cor,rot=(0,0,0),var=.06,s=3,corte=.05,br=False): M.add(*pedra(c,t,s,corte,.0,rot),cor,var,br)
def poste(M,x,y,h,r=.07,cor=MAD3): tubo(M,(x,y,0),(x,y,h),r*1.1,r,cor,6)
def faces2(M,q,cor):
    M.add([V(v) for v in q],[(0,1,2,3)],cor,.03); M.add([V(v)-V((0,0,.025)) for v in q],[(3,2,1,0)],cor,.03)
def toldo(M,x0,x1,y0,z0,y1,z1,c1,c2,n=8,franja=.24):
    """y0,z0 = beira da frente; y1,z1 = fundo"""
    d=(x1-x0)/n
    for i in range(n):
        a,b=x0+i*d,x0+(i+1)*d; c=c1 if i%2 else c2
        faces2(M,[(a,y0,z0),(b,y0,z0),(b,y1,z1),(a,y1,z1)],c)
        f=[V((a,y0,z0)),V((b,y0,z0)),V(((a+b)/2,y0-.02,z0-franja))]; M.add(f,[(0,2,1)],c); M.add([v+V((0,.012,0)) for v in f],[(0,1,2)],c)
def telhado(M,x0,x1,y0,y1,z,h,c1,c2,filas=4):
    """duas aguas, cumeeira no eixo X, em fileiras de telha"""
    ym=(y0+y1)/2
    for s,yb in((-1,y0),(1,y1)):
        for i in range(filas):
            t0,t1=i/filas,(i+1)/filas+.06; ya,yc=yb+(ym-yb)*t0,yb+(ym-yb)*min(1,t1); za,zc=z+h*t0,z+h*min(1,t1)
            k=int((x1-x0)/.42); d=(x1-x0)/k
            for j in range(k): cx(M,((x0+(j+.5)*d),(ya+yc)/2,(za+zc)/2+.03*(1 if (i+j)%2 else 0)),(d*.49,abs(yc-ya)/2*1.06,.05),c1 if (i+j)%2 else c2,(math.atan2(h,abs(ym-yb))*(1 if s<0 else -1),0,0),.05)
    tubo(M,(x0-.05,ym,z+h+.03),(x1+.05,ym,z+h+.03),.08,.08,MAD3,6)
def estrado(M,l,y0,y1,cor=MAD2,n=None):
    n=n or int(l*2/.42); d=2*l/n
    for i in range(n): cx(M,(-l+(i+.5)*d,(y0+y1)/2,.05),(d*.48,(y1-y0)/2,.05),cor if i%2 else '#a06c3a',s=i)
def lajes(M,l,y0,y1,c1='#a9abb5',c2='#94969f'):
    nx=int(l*2/.7); ny=max(1,int((y1-y0)/.7)); dx=2*l/nx; dy=(y1-y0)/ny
    for i in range(nx):
        for j in range(ny): cx(M,(-l+(i+.5)*dx,y0+(j+.5)*dy,.05),(dx*.47,dy*.47,.05),c1 if (i+j)%2 else c2,s=i*7+j,corte=.12)
def tabuleta(M,x,y,icone,cor='#a8743f',h=2.7,s=1):
    """poste com placa pendurada: a figura do oficio se le de longe"""
    s=-1 if x<0 else 1; poste(M,x,y,h,.08); tubo(M,(x-.1*s,y,h-.12),(x+1.05*s,y,h-.12),.05,.05,MAD3,6); c=x+.6*s
    for d in(-.3,.3): tubo(M,(c+d,y,h-.12),(c+d,y,h-.3),.018,.018,FER2,5)
    cx(M,(c,y,h-.74),(.46,.05,.44),cor); cx(M,(c,y-.045,h-.74),(.4,.02,.38),'#f3e3bd'); icone(M,c,y-.09,h-.74)
def lamina(M,x,y,z,L,cor=FER,cabo=MAD3,o='#d9a441',ang=0,k=1):
    """espada de ponta para baixo (ang gira no plano XZ)"""
    ca,sa=math.cos(ang),math.sin(ang); g=lambda px,pz:(x+px*ca-pz*sa,z+px*sa+pz*ca)
    placa(M,[g(-.05*k,0),g(-.055*k,-L*.85),g(0,-L),g(.055*k,-L*.85),g(.05*k,0)],y,.04,cor,.05); placa(M,[g(-.15*k,0),g(-.15*k,.06),g(.15*k,.06),g(.15*k,0)],y,.07,o,.04); placa(M,[g(-.03*k,.06),g(-.03*k,.28),g(.03*k,.28),g(.03*k,.06)],y,.06,cabo,.04)
def disco(M,x,y,z,r,cor,e=.05,n=12,br=False): placa(M,[(x+math.cos(TAU*i/n)*r,z+math.sin(TAU*i/n)*r) for i in range(n)],y,e,cor,.04,br)
def livro(M,x,y,z,cor,h=.36,l=.09): cx(M,(x,y,z+h/2),(l/2,.13,h/2),cor,var=.08)
def fogo(M,x,y,z,k=1):
    for dx,dy,h,c in((0,0,.62,'#ff7a10'),(-.14,.04,.4,'#ff9a2a'),(.15,.03,.44,'#ff9a2a'),(0,-.07,.36,'#ffe06a')): gema(M,(x+dx*k,y+dy*k,z+h*.42*k),.13*k,c,h*3.6)
def saco(M,x,y,cor,topo,k=1): M.add(*bola((x,y,.26*k),(.3*k,.28*k,.28*k),1,.04),'#c79a5e',.06); tubo(M,(x,y,.46*k),(x,y,.56*k),.2*k,.25*k,'#b88a50',9); M.add(*bola((x,y,.55*k),(.2*k,.2*k,.09*k),1,.05),cor,.12)
def caixa(M,x,y,z=0,k=.3): cx(M,(x,y,z+k),(k,k,k),MAD2); [cx(M,(x,y,z+k+s*k*.8),(k*1.06,k*1.06,k*.13),MAD) for s in(-1,1)]
def fruta(M,x,y,z,cor,r=.1): M.add(*bola((x,y,z),(r,r,r),1),cor,.08)
def barril(M,x,y,k=1,agua=None):
    M.add(*torno([(.24*k,0),(.31*k,.22*k),(.31*k,.42*k),(.25*k,.64*k)],10,False),MAD,.1); [tubo(M,(x,y,0),(x,y,.01),.01,.01,MAD,5) for _ in(0,)]
def barrilx(M,x,y,k=1,agua=None):
    vs,fs=torno([(.24*k,0),(.31*k,.22*k),(.31*k,.42*k),(.25*k,.64*k)],10,False)[:2]; M.add([V(v)+V((x,y,0)) for v in vs],fs,MAD,.1); [tubo(M,(x,y,z*k),(x,y,z*k+.05),.32*k,.32*k,FER2,10) for z in(.14,.44)]
    if agua: tubo(M,(x,y,.6*k),(x,y,.66*k),.24*k,.24*k,agua,10)
# ---- icones das tabuletas
def i_bigorna(M,x,y,z): placa(M,[(x-.3,z+.16),(x-.12,z+.06),(x-.08,z-.1),(x-.2,z-.22),(x+.2,z-.22),(x+.08,z-.1),(x+.12,z+.02),(x+.26,z+.06),(x+.26,z+.2),(x-.3,z+.2)],y,.05,'#4a5160')
def i_espada(M,x,y,z): lamina(M,x-.17,y,z+.17,.48,FER2,'#7a4a28','#d9a441',math.pi/4,1.1); lamina(M,x+.17,y-.03,z+.17,.48,FER2,'#7a4a28','#d9a441',-math.pi/4,1.1)
def i_moeda(M,x,y,z): disco(M,x,y,z,.28,'#e8a92a'); disco(M,x,y-.03,z,.2,'#ffd45a'); cx(M,(x,y-.07,z),(.035,.015,.12),'#c9821a')
def i_folha(M,x,y,z): placa(M,[(x-.24,z-.26),(x-.26,z+.02),(x-.08,z+.24),(x+.27,z+.28),(x+.24,z-.06),(x+.04,z-.24)],y,.05,'#4f9a2c'); placa(M,[(x-.3,z-.3),(x+.17,z+.2),(x+.2,z+.17),(x-.26,z-.33)],y-.03,.03,'#2f6d1c')
def i_pena(M,x,y,z): placa(M,[(x-.2,z-.26),(x-.12,z+.06),(x+.1,z+.28),(x+.26,z+.3),(x+.22,z+.08),(x+.02,z-.14)],y,.05,'#7a48c8'); placa(M,[(x-.27,z-.33),(x+.16,z+.2),(x+.19,z+.17),(x-.23,z-.34)],y-.03,.03,'#3a2060')
def i_frasco(M,x,y,z): placa(M,[(x-.07,z+.3),(x-.07,z+.08),(x-.25,z-.16),(x-.2,z-.28),(x+.2,z-.28),(x+.25,z-.16),(x+.07,z+.08),(x+.07,z+.3)],y,.05,'#d8efe8'); placa(M,[(x-.17,z-.04),(x-.25,z-.16),(x-.2,z-.28),(x+.2,z-.28),(x+.25,z-.16),(x+.17,z-.04)],y-.03,.03,'#3fae4a')
def i_picareta(M,x,y,z): placa(M,[(x-.24,z-.28),(x+.1,z+.14),(x+.15,z+.09),(x-.18,z-.32)],y,.05,'#7a4a28'); placa(M,[(x-.2,z+.22),(x+.04,z+.27),(x+.22,z+.12),(x+.3,z-.12),(x+.13,z+.05),(x+.0,z+.15)],y-.03,.05,FER2)
def i_estrela(M,x,y,z): placa(M,[(x+math.sin(TAU*i/8)*(.31 if i%2==0 else .12),z+math.cos(TAU*i/8)*(.31 if i%2==0 else .12)) for i in range(8)],y,.05,'#2f7fe0')
# ---- 1 ferreiro: forja aberta com fornalha, chamine, bigorna e tina
def forja():
    M=Malha(); lajes(M,1.9,-1.15,1.35)
    cx(M,(-.75,.7,.62),(.85,.58,.62),PED,s=2,corte=.14,var=.12); cx(M,(-.75,.7,1.36),(.72,.5,.16),PED2,s=4,corte=.14,var=.1); cx(M,(-.75,.8,2.35),(.38,.34,.95),PED,s=5,corte=.16,var=.12); cx(M,(-.75,.8,3.32),(.46,.42,.1),PED2,s=6,corte=.1)
    cx(M,(-.75,.13,.72),(.44,.06,.36),'#2a1a18'); cx(M,(-.75,.08,.46),(.4,.06,.1),'#ff7a10',br=True); fogo(M,-.75,.02,.5,.85); cx(M,(-.75,-.02,.3),(.56,.2,.08),PED2,s=3,corte=.1)
    for i in range(7): gema(M,(-.75+(i-3)*.12,-.08,.42),.07,'#ff5a12' if i%2 else '#3a2a2a',1,bool(i%2))
    for x in(.35,1.85): poste(M,x,1.2,2.7); poste(M,x,-.35,2.3)
    toldo(M,.2,2.0,-.55,2.25,1.35,2.75,'#3f6fb0','#2f568e',5,.18)
    cx(M,(1.1,1.2,1.55),(.75,.05,.55),MAD); lamina(M,.65,1.12,1.95,.75); lamina(M,1.1,1.12,1.95,.85,'#ffcf6a'); lamina(M,1.55,1.12,1.95,.75)
    cx(M,(.75,-.35,.24),(.26,.24,.24),MAD3,s=2,corte=.2); placa(M,[(.2,.72),(.5,.6),(.58,.5),(1.02,.5),(1.08,.62),(1.12,.78),(.2,.8)],-.35,.3,'#4a5160',.05); cx(M,(.8,-.35,.82),(.2,.05,.03),'#ff8a1f',br=True); tubo(M,(.72,-.52,.86),(1.2,-.42,1.0),.03,.03,MAD2,6); cx(M,(.7,-.52,.9),(.07,.12,.08),FER2)
    barrilx(M,1.62,.3,1.0,'#4aa3e0'); tabuleta(M,-1.75,-.75,i_bigorna,'#5a6a80',2.5); M.objeto('banca/forja',sombra=.08)
# ---- 2 armeira: tenda com armaduras em manequins, escudos e parede de armas
def manequim(M,x,y,c,c2,o):
    poste(M,x,y,.7,.05); cx(M,(x,y,.04),(.24,.24,.04),MAD3); vs,fs=torno([(.17,.62),(.21,.8),(.29,1.08),(.24,1.26),(.1,1.32)],9,False)[:2]; M.add([V((v[0],v[1]*.72,v[2]))+V((x,y,0)) for v in vs],fs,c,.08)
    [M.add(*bola((x+s*.31,y,1.2),(.14,.14,.12),1),c2,.08) for s in(-1,1)]; M.add(*bola((x,y,1.52),(.16,.17,.18),1),c,.08); cx(M,(x,y-.15,1.5),(.1,.03,.03),'#20242c'); placa(M,[(x-.035,1.62),(x-.02,1.82),(x+.02,1.82),(x+.035,1.62)],y,.26,o); gema(M,(x,y-.22,1.08),.06,o)
def escudo(M,x,y,z,c,o,k=1): placa(M,[(x-.27*k,z+.3*k),(x,z+.36*k),(x+.27*k,z+.3*k),(x+.24*k,z-.08*k),(x,z-.38*k),(x-.24*k,z-.08*k)],y,.07,o); placa(M,[(x-.21*k,z+.24*k),(x,z+.29*k),(x+.21*k,z+.24*k),(x+.18*k,z-.06*k),(x,z-.29*k),(x-.18*k,z-.06*k)],y-.03,.06,c)
def armas():
    M=Malha(); estrado(M,1.85,-.9,1.1)
    for x in(-1.75,1.75): poste(M,x,1.0,2.75); poste(M,x,.1,2.5)
    cx(M,(0,1.02,1.25),(1.7,.05,.95),MAD); [cx(M,(0,.96,z),(1.7,.03,.05),MAD3) for z in(.95,1.95)]
    toldo(M,-1.95,1.95,.0,2.5,1.15,2.8,'#c4382c','#f6e6c8',9)
    escudo(M,0,.9,1.2,'#b8423a','#d9a441',1.25); [lamina(M,x,.9,1.5,.85,c) for x,c in((-.6,FER),(-.95,'#8fe6ff'),(.6,FER),(.95,'#ffb91f'))]
    manequim(M,-1.2,-.35,FER,'#97a5b5','#e2523f'); manequim(M,-.4,-.25,'#e0a52e','#b87a1a','#3f8ff0')
    cx(M,(.95,-.35,.45),(.72,.34,.42),MAD); cx(M,(.95,-.35,.9),(.8,.42,.05),MAD2)
    M.add(*bola((.55,-.35,1.1),(.17,.18,.18),1),'#97a5b5',.08); cx(M,(.55,-.51,1.08),(.1,.03,.03),'#20242c'); [placa(M,[(.55+s*.14,1.14),(.55+s*.3,1.3),(.55+s*.17,1.24)],-.35,.05,'#f0e6d0') for s in(-1,1)]
    [(cx(M,(x,-.32,1.02),(.08,.1,.07),'#8a4a28'),cx(M,(x,-.42,.98),(.08,.16,.04),'#7a3f20')) for x in(.95,1.15)]; disco(M,1.45,-.45,1.02,.09,'#ffcf4a'); gema(M,(1.45,-.48,1.15),.05,'#e3202b')
    tabuleta(M,-1.95,-.95,i_espada,'#8a2f2f',2.95); M.objeto('banca/armas',sombra=.08)
# ---- 3 mercador: carroca de feira (fica na frente do predio do mercado)
def mercado():
    M=Malha(); [saco(M,x,y,c,0,k) for x,y,c,k in((-.95,.1,'#f2e6c8',1.05),(-.45,.3,'#d9a441',.95))]; caixa(M,.35,.25,0,.32); [fruta(M,.35+dx,.25+dy,.7,c,.11) for dx,dy,c in((-.16,-.14,'#e3402b'),(.1,-.16,'#e3402b'),(-.05,.08,'#ff9a2a'),(.17,.1,'#e3402b'))]
    [(tubo(M,(x,-.35,0),(x,-.35,.2),.1,.1,c,8),tubo(M,(x,-.35,.2),(x,-.35,.34),.1,.035,c,8),tubo(M,(x,-.35,.34),(x,-.35,.4),.04,.04,MAD2,6)) for x,c in((-.2,'#e3202b'),(.05,'#e3202b'),(.3,'#3f8ff0'))]
    tabuleta(M,-1.5,-.1,i_moeda,'#8a2f5a',2.5); M.objeto('banca/mercado',sombra=.08)
# ---- 4 herborista: estufa de ripas com canteiros
def ervas():
    M=Malha(); estrado(M,1.8,-.35,1.1,'#9a7a4a')
    for x in(-1.7,1.7): poste(M,x,1.0,2.35,.06); poste(M,x,-.3,2.35,.06)
    for y in(-.3,.35,1.0): varre([(-1.7,y,2.3),(-1.0,y,2.85),(0,y,3.05),(1.0,y,2.85),(1.7,y,2.3)],[(.06,.06)]*5,'#8a5a32',M,5)
    [tubo(M,(x,-.45,z),(x,1.15,z),.04,.04,MAD2,5) for x,z in((-1.7,2.34),(-1.0,2.89),(0,3.09),(1.0,2.89),(1.7,2.34))]
    r=R(6)
    for i in range(34):
        t=r.uniform(-1,1); y=r.uniform(-.4,1.1); z=2.36+.72*math.cos(t*1.45); petala(M,(t*1.7,y,z),(r.uniform(-1,1),r.uniform(-1,1),.35),.62,.42,r.choice(['#7dd04a','#9be05a','#5fbf3a']),.2)
    for i in range(7): x=-1.5+i*.5; z=2.36+.72*math.cos(x/1.7*1.45); [petala(M,(x,-.36,z-.05-j*.2),(.5*(-1)**j,-.4,-.6),.26,.15,'#6fae2c' if j%2 else '#4c9a30') for j in range(2+i%2)]; gema(M,(x,-.44,z-.42),.07,['#ff7ab8','#ffe06a','#b76bff'][i%3],1)
    for z,y in((.42,.75),(.95,.95)): cx(M,(0,y,z),(1.55,.24,.05),MAD2); [cx(M,(x,y,z/2),(.05,.2,z/2),MAD) for x in(-1.45,1.45)]
    def vaso(x,y,z,c,t): tubo(M,(x,y,z),(x,y,z+.2),.1,.15,'#c4623a',9); [petala(M,(x,y,z+.2),(math.sin(a),-math.cos(a),1.1),.3,.15,t,0) for a in(0,1.3,2.5,3.8,5.0)]; M.add(*bola((x,y,z+.46),(.1,.1,.1),1),c,.1)
    for i,(c,t) in enumerate((('#ff7ab8','#6fae2c'),('#ffcf3a','#8fbf3a'),('#8fe6ff','#4c9a30'),('#e3402b','#6fae2c'),('#b76bff','#8fbf3a'))): vaso(-1.2+i*.6,.95,1.0,c,t); vaso(-1.2+i*.6,.65,.47,['#ffcf3a','#8fe6ff','#b76bff','#ff7ab8','#ffffff'][i],t)
    cx(M,(-.75,-.75,.16),(.85,.34,.16),MAD); cx(M,(-.75,-.75,.3),(.77,.27,.05),'#5a3a22')
    for i in range(6): [petala(M,(-1.4+i*.26,-.75,.34),(math.sin(a),-math.cos(a),1.6),.3,.13,'#8fbf3a' if i%2 else '#6fae2c',0) for a in(0,1.6,3.1,4.7)]; gema(M,(-1.4+i*.26,-.78,.66),.07,['#ff7ab8','#ffe06a','#ffffff'][i%3],1)
    tabuleta(M,1.95,-.55,i_folha,'#7dc04a',2.6,1); M.objeto('banca/ervas',sombra=.08)
# ---- 5 escriba: biblioteca de campanha com estante, mesa, livro aberto e pena
def escriba():
    M=Malha(); estrado(M,1.8,-1.0,1.1); cx(M,(0,-.25,.115),(1.45,.65,.015),'#8a2f5a'); cx(M,(0,-.25,.125),(1.3,.5,.015),'#d9a441'); cx(M,(0,-.25,.135),(1.22,.43,.015),'#6a2fb0')
    for x in(-1.7,1.7): poste(M,x,1.0,2.85); poste(M,x,.0,2.55)
    toldo(M,-1.9,1.9,-.1,2.58,1.15,2.95,'#6a2fb0','#f2e6c8',9)
    cx(M,(0,1.0,1.1),(1.55,.05,1.1),MAD3); [cx(M,(x,.82,1.1),(.06,.2,1.1),MAD) for x in(-1.55,0,1.55)]; r=R(9); C=['#b8423a','#3f6fb0','#3f7d2c','#d9a441','#6a2fb0','#8a5a32']
    for z in(.25,.85,1.45):
        cx(M,(0,.82,z),(1.55,.2,.04),MAD2); x=-1.45
        while x<1.42:
            if abs(x)<.1: x=.12
            if r.random()<.16: [tubo(M,(x+.1,.65,z+.1+k*.13),(x+.1,.95,z+.1+k*.13),.06,.06,'#f6e6b8',7) for k in(0,1)]; x+=.24; continue
            h=r.uniform(.3,.44); livro(M,x+.05,.76,z+.04,r.choice(C),h); x+=.105
    cx(M,(-.1,-.3,.78),(.95,.36,.05),MAD2); [cx(M,(x,-.3,.4),(.08,.28,.38),MAD) for x in(-.9,.7)]
    for s in(-1,1): cx(M,(-.1+s*.2,-.34,.87),(.2,.22,.03),'#fbf3dc',(0,-s*.14,0)); [cx(M,(-.1+s*.2,-.46+k*.09,.905),(.13,.008,.004),'#6b5a48',(0,-s*.14,0)) for k in range(4)]
    cx(M,(-.1,-.34,.845),(.44,.25,.015),'#6a2fb0'); tubo(M,(.5,-.3,.83),(.5,-.3,.98),.09,.07,'#2a2440',8); petala(M,(.5,-.3,.98),(.5,.1,1.1),.62,.16,'#ffffff',.1); [tubo(M,(-.8+dx,-.3,.83),(-.8+dx,-.3,.83+h),.05,.05,'#fbf3dc',7) for dx,h in((0,.3),(.13,.2))]; gema(M,(-.8,-.3,1.2),.045,'#ffc21c',1.8); gema(M,(-.67,-.3,1.1),.045,'#ffc21c',1.8)
    [tubo(M,(1.2+dx,-.3+dy,0),(1.2+dx*1.6,-.3+dy*1.6,.85),.07,.07,'#f6e6b8' if k%2 else '#e8d090',7) for k,(dx,dy) in enumerate(((-.1,0),(.1,.05),(0,-.12),(.03,.12)))]; tubo(M,(1.2,-.3,0),(1.2,-.3,.45),.24,.27,'#a06c3a',9)
    tabuleta(M,-1.95,-1.0,i_pena,'#5a2a90',2.95); M.objeto('banca/escriba',sombra=.08)
# ---- 6 alquimista: caldeirao borbulhando, alambique e prateleira de pocoes
def pocoes():
    M=Malha(); lajes(M,1.8,-1.15,1.05,'#8f9aa0','#7f8a90')
    for x in(-1.7,1.7): poste(M,x,.95,2.7)
    toldo(M,-1.9,1.9,.0,2.3,1.1,2.75,'#3a8a4c','#eaffd8',9); [tubo(M,(x,.1,2.32),(x,.95,1.7),.045,.045,MAD3,5) for x in(-1.7,1.7)]
    cx(M,(0,.98,1.05),(1.6,.04,1.0),MAD3); C=['#e3202b','#3f8ff0','#ff9a2a','#7dde5c','#b76bff','#ffe06a','#59d4ff']
    for j,z in enumerate((.7,1.15,1.6)):
        cx(M,(0,.8,z),(1.6,.18,.04),MAD2)
        for i in range(8):
            x=-1.4+i*.4; c=C[(i*3+j*2)%7]
            if (i+j)%3: tubo(M,(x,.75,z+.04),(x,.75,z+.2),.1,.1,c,8); tubo(M,(x,.75,z+.2),(x,.75,z+.27),.1,.035,c,8)
            else: M.add(*bola((x,.75,z+.14),(.11,.11,.11),1),c,.08)
            tubo(M,(x,.75,z+.24),(x,.75,z+.34),.035,.035,'#d8efe8',6)
    k=(-.55,-.4)
    for i in range(5): a=TAU*i/5; tubo(M,(k[0]+math.cos(a)*.5,k[1]+math.sin(a)*.5,.08),(k[0],k[1],.26),.07,.06,MAD3,5)
    fogo(M,k[0],k[1]-.2,.1,.75); [tubo(M,(k[0]+math.cos(a)*.42,k[1]+math.sin(a)*.42,0),(k[0]+math.cos(a)*.36,k[1]+math.sin(a)*.36,.5),.05,.05,'#2a2d36',5) for a in(.5,2.6,4.7)]
    vs,fs=torno([(.25,.38),(.5,.52),(.6,.78),(.52,1.02),(.6,1.1)],12,False)[:2]; M.add([V(v)+V((k[0],k[1],0)) for v in vs],fs,'#3a3f4c',.1); tubo(M,(k[0],k[1],1.0),(k[0],k[1],1.12),.5,.5,'#7dff5a',12,.06,True)
    [M.add(*bola((k[0]+dx,k[1]+dy,1.13+dz),(q,q,q),1),'#b8ff8a',.1,True) for dx,dy,dz,q in((-.2,-.1,.02,.13),(.18,.1,.03,.11),(.05,-.22,0,.09),(.1,.0,.42,.07),(-.12,.05,.62,.05))]; tubo(M,(k[0]+.2,k[1]+.1,1.05),(k[0]+.5,k[1]+.3,1.75),.035,.035,MAD2,6)
    cx(M,(1.05,-.35,.4),(.6,.36,.4),MAD); cx(M,(1.05,-.35,.83),(.68,.42,.04),MAD2); M.add(*bola((.75,-.35,1.12),(.22,.22,.22),1),'#59d4ff',.1); tubo(M,(.75,-.35,1.28),(.75,-.35,1.52),.07,.05,'#d8efe8',7); varre([(.75,-.35,1.5),(.95,-.35,1.62),(1.2,-.35,1.5),(1.3,-.35,1.15)],[(.035,.035)]*4,'#d99a4a',M,6); tubo(M,(1.3,-.35,.87),(1.3,-.35,1.08),.14,.12,'#b76bff',8)
    tabuleta(M,-1.95,-.6,i_frasco,'#3a8a4c',2.7); M.objeto('banca/pocoes',sombra=.08)
# ---- 7 mineradora: boca de mina com trilho e vagonete de minerio
def minerios():
    M=Malha()
    for c,t,s in(((-.95,.85,.8),(.75,.7,.85),2),((.85,.95,.75),(.8,.65,.8),5),((0,1.15,1.7),(1.0,.65,.7),7),((-.55,1.2,2.2),(.5,.45,.45),9),((-1.6,.75,.4),(.45,.5,.42),11),((1.6,.8,.4),(.42,.5,.4),12)): M.add(*pedra((c[0],c[1]+.35,c[2]),t,s,.28,.06),PED if s%2 else '#8a8c96',.12)
    cx(M,(0,.32,.72),(.52,.12,.72),'#17141c'); [cx(M,(s*.6,.28,.8),(.1,.12,.8),MAD) for s in(-1,1)]; cx(M,(0,.26,1.66),(.86,.15,.12),MAD2); cx(M,(0,.14,1.66),(.2,.03,.09),'#ffcf4a')
    tubo(M,(.6,.12,1.35),(.6,.0,1.35),.02,.02,FER2,5); gema(M,(.6,-.02,1.2),.09,'#ffd45a'); musgo(M,(0,1.45,2.35),(.75,.5,.1),4)
    for s in(-1,1): cx(M,(s*.3,-.55,.1),(.035,.95,.045),FER2)
    [cx(M,(0,.25-i*.32,.04),(.46,.07,.04),MAD3,s=i) for i in range(6)]
    [disco(M,x,y,.2,.13,'#3a3f4c',.06) if 0 else tubo(M,(x-.04,y,.22),(x+.04,y,.22),.13,.13,'#3a3f4c',10) for x in(-.33,.33) for y in(-.85,-.3)]
    vs=[(x*(.42 if z<.5 else .52),-.57+y*(.42 if z<.5 else .54),z) for z in(.28,.82) for x,y in((-1,-1),(1,-1),(1,1),(-1,1))]; M.add(*casco([V(v) for v in vs]),'#8a5a32',.05); [cx(M,(0,-.57,z),(w,w*1.03,.035),FER2) for z,w in((.32,.45),(.8,.54))]
    for i,(x,y,c,b) in enumerate(((-.25,-.75,'#59d4ff',1),(.2,-.8,'#b76bff',1),(0,-.5,'#ffcf3a',0),(-.28,-.35,'#ffcf3a',0),(.28,-.4,'#59d4ff',1),(.02,-.85,'#e8edf4',0))): cristal(M,(x,y,.8),.42,.12,c,(.15*(i%3-1),.2*(i%2)-.1),bool(b))
    [cristal(M,(x,y,z),h,.13,c,(.2,q),True) for x,y,z,h,c,q in((-1.55,.25,.1,.75,'#59d4ff',.3),(-1.3,.12,.05,.5,'#59d4ff',-.2),(1.5,.25,.1,.7,'#b76bff',-.3),(1.25,.1,.05,.45,'#b76bff',.2))]
    tubo(M,(1.15,-.35,0),(.95,-.05,1.05),.035,.035,MAD2,6); placa(M,[(.6,.86),(.8,1.06),(1.05,1.08),(1.3,.9),(1.08,.96),(.8,.95)],-.06,.07,FER2)
    tabuleta(M,-1.75,-.45,i_picareta,'#5a6a80',2.6); M.objeto('banca/minerios',sombra=.1)
# ---- 8 encantadora: circulo de pedra com cristal flutuando e quatro pilares dos elementos
def encantos():
    M=Malha(); tubo(M,(0,0,0),(0,0,.14),1.75,1.7,'#7f86a0',20,.06); tubo(M,(0,0,.14),(0,0,.24),1.35,1.3,'#9aa2bd',18,.06); tubo(M,(0,0,.235),(0,0,.25),1.12,1.12,'#3f7ff0',24,.03,True); tubo(M,(0,0,.24),(0,0,.262),1.02,1.02,'#8b93b0',24,.05)
    [placa(M,[(0,0)]*0,0,0,'#fff') if 0 else gema(M,(math.sin(TAU*i/8)*1.2,-math.cos(TAU*i/8)*1.2,.25),.06,'#bfe9ff',.8) for i in range(8)]
    tubo(M,(0,0,.25),(0,0,.42),.5,.42,'#6a7290',8); tubo(M,(0,0,.42),(0,0,.95),.26,.3,'#8b93b0',8); tubo(M,(0,0,.95),(0,0,1.08),.46,.5,'#6a7290',8); gema(M,(0,0,1.95),.36,'#7fd4ff',1.9); [gema(M,(math.sin(a)*.62,-math.cos(a)*.62,1.75+.12*math.sin(a*2)),.09,'#dff6ff',1.8) for a in(.4,2.0,3.6,5.2)]
    for a,c in((-2.35,'#ff6a1a'),(2.35,'#ffe83a'),(-1.05,'#7fe0ff'),(1.05,'#3f7ff0')):
        x,y=math.sin(a)*1.55,-math.cos(a)*1.55; h=2.0 if abs(a)>2 else 1.0; cx(M,(x,y,.2),(.24,.24,.12),'#6a7290',s=3); cx(M,(x,y,h/2+.25),(.16,.16,h/2),'#a4abc4',s=4,corte=.12); cx(M,(x,y,h+.3),(.23,.23,.07),'#6a7290',s=5); gema(M,(x,y,h+.62),.17,c,1.35)
    # faixas de pano entre os pilares do fundo
    P=[(-1.1,1.09,2.2),(-.6,1.13,1.95),(0,1.15,1.85),(.6,1.13,1.95),(1.1,1.09,2.2)]
    for i in range(4): a,b=P[i],P[i+1]; c='#2a4fb0' if i%2 else '#3f6fd8'; q=[a,b,(b[0],b[1],b[2]-.55),((a[0]+b[0])/2,a[1],a[2]-.85),(a[0],a[1],a[2]-.55)]; M.add([V(v) for v in q],[(0,4,3,2,1)],c,.04); M.add([V(v)+V((0,.02,0)) for v in q],[(0,1,2,3,4)],c,.04)
    tabuleta(M,-1.95,-1.05,i_estrela,'#2a4fb0',2.5); M.objeto('banca/encantos',sombra=.08)
# ---- 9 capita: posto de missoes com mural coberto, estandartes e escudos
def quadro():
    M=Malha(); estrado(M,1.35,-.4,.45)
    for s in(-1,1): poste(M,s*1.2,.1,2.35,.09)
    cx(M,(0,.1,1.32),(1.15,.07,.72),MAD); cx(M,(0,.03,1.32),(1.06,.03,.64),'#c79a5e'); telhado(M,-1.45,1.45,-.42,.62,2.2,.42,'#b8423a','#a0352e',3)
    for x,z,w,h,c in((-.72,1.55,.24,.3,'#f6e6b8'),(-.12,1.5,.27,.36,'#fff4d8'),(.62,1.58,.3,.27,'#f6e6b8'),(-.7,.98,.26,.2,'#fff4d8'),(.02,.92,.24,.18,'#f6e6b8'),(.66,1.02,.25,.24,'#fff4d8')): placa(M,[(x-w,z-h),(x+w,z-h),(x+w,z+h),(x-w,z+h)],-.03,.02,c,.04); [cx(M,(x,-.045,z+h*.45-k*.09),(w*.7,.006,.014),'#8a7458') for k in range(3)]; gema(M,(x,-.06,z+h*.85),.04,'#e3202b',1,False)
    disco(M,-.12,-.05,1.36,.1,'#c4382c'); placa(M,[(.62+math.sin(TAU*i/10)*(.13 if i%2==0 else .06),1.5+math.cos(TAU*i/10)*(.13 if i%2==0 else .06)) for i in range(10)],-.05,.02,'#e8a92a')
    for s in(-1,1): tubo(M,(s*1.7,.1,0),(s*1.7,.1,3.1),.05,.05,MAD3,6); gema(M,(s*1.7,.1,3.18),.09,'#ffcf4a',1.4,False); placa(M,[(s*1.7-.28,2.95),(s*1.7+.28,2.95),(s*1.7+.28,1.75),(s*1.7,1.5),(s*1.7-.28,1.75)],.0,.03,'#b8323a'); placa(M,[(s*1.7+math.sin(TAU*i/10)*(.17 if i%2==0 else .07),2.4+math.cos(TAU*i/10)*(.17 if i%2==0 else .07)) for i in range(10)],-.025,.03,'#ffcf4a')
    M.objeto('banca/quadro',sombra=.08)
OFICIOS=(forja,armas,mercado,ervas,escriba,pocoes,minerios,encantos,quadro)
