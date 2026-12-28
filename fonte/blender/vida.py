# Pets, casa, torre, portas de dupla, lanternas da aurora e a rainha Vesper. Usado por v3.py e por ver_vida.py. Frente = -Y
def bb(M,c,t,cor,var=.06,sub=2,rel=.02,br=False,sd=0): M.add(*bola(c,t,sub,rel,sd),cor,var,br)
def olhos(M,x,y,z,r=.035,cor='#1c1622'):
    for s in(-1,1): bb(M,(s*x,y,z),(r,r*.7,r*1.25),cor,0,1,0); bb(M,(s*x+.012,y-r*.6,z+r*.5),(r*.36,r*.3,r*.4),'#ffffff',0,1,0,True)
def quadru(nome,c1,c2,c3,orelha,cauda,foc=.13):
    M=Malha(); bb(M,(0,.03,.3),(.15,.25,.14),c1); bb(M,(0,-.14,.27),(.115,.13,.13),c2,.05,1); M.objeto('pet/%s_corpo'%nome,sombra=.05)
    H=Malha(); bb(H,(0,-.26,.52),(.17,.155,.145),c1); bb(H,(0,-.39,.475),(.085,foc,.065),c2,.04,1); bb(H,(0,-.39-foc*.92,.495),(.03,.025,.024),'#2a1a1c',0,1); olhos(H,.082,-.392,.555)
    for s in(-1,1):
        H.add(*casco([V((s*.03,-.27,.62)),V((s*.15,-.25,.6)),V((s*.09,-.2,.6)),V((s*.105,-.25,.62+orelha))]),c1,.06); H.add(*casco([V((s*.055,-.285,.625)),V((s*.125,-.275,.615)),V((s*.1,-.268,.61+orelha*.72))]+[V((s*.09,-.25,.63))]),c3,.05)
        bb(H,(s*.1,-.365,.49),(.05,.03,.04),c2,.03,1)
    H.objeto('pet/%s_cabeca'%nome,(0,-.2,.45))
    for n,l in(('a',((-1,-1),(1,1))),('b',((1,-1),(-1,1)))):
        P=Malha(); [(tubo(P,(sx*.09,sy*.14,.24),(sx*.092,sy*.145,.05),.05,.036,c1,7),bb(P,(sx*.092,sy*.145-.02,.035),(.045,.06,.035),c3,.04,1)) for sx,sy in l]; P.objeto('pet/%s_pata_%s'%(nome,n),(0,0,.24))
    T=Malha()
    if cauda=='raposa': varre([(0,.26,.34),(0,.4,.42),(0,.55,.52),(0,.66,.66)],[(.045,.045),(.095,.095),(.115,.115),(.075,.075)],c1,T,9,.06); varre([(0,.62,.6),(0,.68,.7),(0,.7,.8)],[(.09,.09),(.065,.065),(.008,.008)],c2,T,9,.04)
    else: varre([(0,.26,.36),(0,.38,.4),(0,.46,.54),(0,.45,.72),(0,.52,.82)],[(.04,.04),(.04,.04),(.036,.036),(.034,.034),(.02,.02)],c1,T,7,.05); bb(T,(0,.52,.82),(.04,.04,.045),c2,0,1)
    T.objeto('pet/%s_rabo'%nome,(0,.26,.35))
def pets():
    quadru('raposa','#e8792b','#fff3e2','#4a2a22',.2,'raposa'); quadru('gato','#6f7488','#f4f0f6','#f0a0b0',.15,'gato',.075)
    # coruja
    M=Malha(); bb(M,(0,0,.3),(.17,.15,.22),'#8a6bc4'); bb(M,(0,-.06,.27),(.13,.11,.17),'#efe4ff',.06); [placa(M,[(x-.03,z),(x,z-.045),(x+.03,z)],-.168+abs(x)*.25,.015,'#b69ae6') for z in(.34,.27,.2) for x in(-.06,0,.06)]; [bb(M,(s*.07,-.07,.06),(.05,.07,.035),'#f0a53a',.05,1) for s in(-1,1)]; M.objeto('pet/coruja_corpo',sombra=.05)
    H=Malha(); bb(H,(0,-.01,.6),(.19,.165,.165),'#8a6bc4'); [(bb(H,(s*.075,-.125,.62),(.085,.05,.085),'#efe4ff',.03,2),bb(H,(s*.075,-.165,.62),(.05,.025,.052),'#ffd23f',0,2),bb(H,(s*.075,-.185,.62),(.028,.018,.03),'#1c1622',0,1),bb(H,(s*.075+.012,-.2,.635),(.01,.008,.011),'#ffffff',0,1,0,True),H.add(*casco([V((s*.08,-.05,.72)),V((s*.17,-.04,.69)),V((s*.12,.03,.7)),V((s*.17,-.02,.86))]),'#6b4ea6',.05)) for s in(-1,1)]; H.add(*casco([V((-.03,-.16,.6)),V((.03,-.16,.6)),V((0,-.15,.625)),V((0,-.235,.565))]),'#f0a53a',.05); H.objeto('pet/coruja_cabeca',(0,0,.5))
    for s,n in((-1,'e'),(1,'d')):
        A=Malha(); [petala(A,(s*.15,-.01+k*.05,.42-k*.03),(s*(.55+.1*k),.25+k*.25,-1),.32-.03*k,.12,c,0) for k,c in enumerate(('#6b4ea6','#7a5cb6','#9a7cd4'))]; A.objeto('pet/coruja_asa_'+n,(s*.15,0,.42))
    # filhote de dragao
    M=Malha(); bb(M,(0,.03,.28),(.16,.22,.17),'#d8404a'); bb(M,(0,-.05,.25),(.12,.17,.14),'#ffd9a0',.05); [M.add(*casco([V((-.025,y,.4)),V((.025,y,.4)),V((0,y+.08,.38)),V((0,y+.04,.5))]),'#ffb52a',.05) for y in(-.06,.05,.16)]; M.objeto('pet/dragao_corpo',sombra=.05)
    H=Malha(); bb(H,(0,-.2,.54),(.165,.15,.14),'#d8404a'); bb(H,(0,-.34,.49),(.1,.1,.07),'#e85a5a',.05); [(bb(H,(s*.04,-.43,.52),(.014,.012,.012),'#5a1420',0,1),varre([(s*.08,-.14,.64),(s*.13,-.08,.74),(s*.12,-.02,.84)],[(.035,.035),(.026,.026),(.004,.004)],'#ffcf6a',H,6,.05)) for s in(-1,1)]; olhos(H,.088,-.315,.575,.036); H.objeto('pet/dragao_cabeca',(0,-.14,.45))
    for n,l in(('a',((-1,-1),(1,1))),('b',((1,-1),(-1,1)))): P=Malha(); [(tubo(P,(sx*.1,sy*.12+.02,.22),(sx*.105,sy*.12,.05),.06,.042,'#d8404a',7),bb(P,(sx*.105,sy*.12-.025,.035),(.05,.07,.035),'#ffcf6a',.04,1)) for sx,sy in l]; P.objeto('pet/dragao_pata_'+n,(0,0,.22))
    T=Malha(); varre([(0,.2,.28),(0,.36,.22),(0,.5,.24),(0,.62,.36)],[(.09,.09),(.07,.07),(.045,.045),(.02,.02)],'#d8404a',T,8,.06); T.add(*casco([V((0,.6,.34)),V((-.07,.64,.42)),V((.07,.64,.42)),V((0,.7,.52)),V((0,.66,.38))]),'#ffb52a',.05); T.objeto('pet/dragao_rabo',(0,.2,.28))
    for s,n in((-1,'e'),(1,'d')): A=Malha(); placa(A,[(s*.08,.36),(s*.24,.62),(s*.52,.66),(s*.44,.5),(s*.42,.4),(s*.3,.42),(s*.26,.32),(s*.16,.36)],.08,.02,'#ff8a3a',.08); varre([(s*.08,.07,.36),(s*.24,.07,.62),(s*.52,.07,.66)],[(.025,.025),(.02,.02),(.006,.006)],'#a8242e',A,5,.05); A.objeto('pet/dragao_asa_'+n,(s*.08,.06,.38))
    # gosminha com coroa
    M=Malha(); bb(M,(0,0,.2),(.25,.24,.2),'#59d4ff',.05,2); bb(M,(-.09,-.1,.32),(.05,.03,.03),'#e6fbff',0,1,0,True); olhos(M,.08,-.215,.23,.036); M.add(*bola((0,-.238,.165),(.03,.01,.014),1),'#1c4a6a',0); [bb(M,(s*.14,-.19,.17),(.03,.015,.018),'#ff9ec8',0,1) for s in(-1,1)]
    tubo(M,(0,0,.375),(0,0,.42),.1,.105,'#ffc93a',10); [M.add(*casco([V((math.sin(a)*.1,-math.cos(a)*.1,.415)),V((math.sin(a+.5)*.1,-math.cos(a+.5)*.1,.415)),V((math.sin(a+.25)*.085,-math.cos(a+.25)*.085,.415)),V((math.sin(a+.25)*.12,-math.cos(a+.25)*.12,.5))]),'#ffc93a',.05) for a in[TAU*i/6 for i in range(6)]]; gema(M,(0,-.107,.4),.022,'#ff5a7a'); M.objeto('pet/gosminha_corpo',sombra=.04)
PALM,PAL2,TIJ,TIJ2='#d9b27a','#c89c62','#c4553d','#a8432f'
def lar():
    M=Malha(); lajes(M,2.5,-2.5,2.0)
    cx(M,(0,.1,.32),(2.05,1.65,.3),'#9a9ca6',s=2,corte=.05,var=.1); cx(M,(0,.1,1.5),(1.95,1.55,.95),'#fbeed2',s=3,corte=.02,var=.03)
    for x in(-1.96,-.72,.72,1.96): cx(M,(x,-1.47,1.5),(.09,.06,.95),MAD3)
    for z in(.62,2.42): cx(M,(0,-1.47,z),(2.02,.07,.08),MAD3); [cx(M,(s*1.97,.1,z),(.06,1.6,.08),MAD3) for s in(-1,1)]
    [cx(M,(s*1.97,y,1.5),(.05,.08,.95),MAD3) for s in(-1,1) for y in(-.4,.6)]
    telhado(M,-2.45,2.45,-2.05,2.15,2.35,1.75,TIJ,TIJ2,5)
    for s in(-1,1): placa(M,[(-1.5,2.45),(1.5,2.45),(0,3.95)],0,.01,'#fbeed2') if 0 else M.add([V((s*1.9,-1.5,2.4)),V((s*1.9,1.7,2.4)),V((s*1.9,.1,3.95))],[(0,1,2) if s>0 else (2,1,0)],'#fbeed2',.03)
    # porta redonda, janelas com luz e coracao
    cx(M,(0,-1.5,1.1),(.52,.07,.72),'#8a4a2c',s=5); disco(M,0,-1.5,1.75,.55,'#8a4a2c',.16,14); disco(M,0,-1.6,1.75,.2,'#ffe6a0',.05,12,True); [cx(M,(x,-1.58,1.2),(.02,.02,.7),MAD3) for x in(-.25,0,.25)]; bb(M,(.36,-1.62,1.1),(.05,.05,.05),'#ffc93a',0,1)
    for x in(-1.35,1.35): cx(M,(x,-1.52,1.6),(.42,.05,.42),MAD3); cx(M,(x,-1.56,1.6),(.34,.04,.34),'#ffe6a0',br=True); cx(M,(x,-1.6,1.6),(.025,.03,.34),MAD3); cx(M,(x,-1.6,1.6),(.34,.03,.025),MAD3); cx(M,(x,-1.7,1.08),(.48,.16,.1),MAD2); [bb(M,(x+d,-1.72,1.25),(.09,.09,.09),c,.1,1) for d,c in((-.34,'#ff8ac0'),(-.17,'#fff4cf'),(0,'#ff6a6a'),(.17,'#b98af0'),(.34,'#ffd95a'))]
    cx(M,(1.25,.7,3.6),(.3,.3,.95),PED,s=6,corte=.12,var=.12); cx(M,(1.25,.7,4.55),(.38,.38,.1),PED2,s=7,corte=.1)
    tubo(M,(-.62,-1.55,2.12),(-.62,-2.05,2.12),.03,.03,FER2,6); cx(M,(-.62,-2.0,1.85),(.13,.13,.17),'#ffe6a0',br=True); cx(M,(-.62,-2.0,2.05),(.17,.17,.04),FER2)
    c=[(math.sin(t)**3*.3,2.95+(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*.0185) for t in[TAU*i/22 for i in range(22)]]; placa(M,c,-1.98,.12,'#ff5a7a',.05); cx(M,(0,-1.82,2.95),(.5,.12,.06),MAD3)
    M.objeto('casa/lar')
def interior():
    for k,(a,b) in enumerate(((PALM,PAL2),)):
        M=Malha(); r=R(4)
        for i in range(8):
            x=-1.75+i*.5; ya=-2
            while ya<1.99: L=min(r.uniform(1.0,1.9),2-ya); cx(M,(x,ya+L/2,-.03),(.243,L/2-.008,.04),r.choice((a,b,'#d2a76c')),s=i,corte=.02); ya+=L
        M.objeto('casa/piso')
    def parede(nome,extra=None):
        M=Malha(); cx(M,(0,.05,1.45),(2,.12,1.45),'#f6e6c6',s=1,corte=0,var=.02); cx(M,(0,-.08,.45),(2,.05,.45),'#a9744a',s=2,corte=0,var=.05); [cx(M,(-1.75+i*.5,-.14,.45),(.02,.02,.44),MAD) for i in range(8)]; cx(M,(0,-.14,.92),(2,.07,.05),MAD3); cx(M,(0,-.05,2.9),(2.02,.2,.09),MAD3); [cx(M,(s*1.93,-.1,1.45),(.08,.09,1.45),MAD3) for s in(-1,1)]
        if extra: extra(M)
        M.objeto('casa/'+nome)
    def jan(M): cx(M,(0,-.1,1.85),(.72,.05,.6),MAD3); cx(M,(0,-.14,1.85),(.62,.03,.5),'#bfe9ff',br=True); cx(M,(0,-.18,1.85),(.03,.03,.5),MAD3); cx(M,(0,-.18,1.85),(.62,.03,.03),MAD3); cx(M,(0,-.2,2.5),(.95,.04,.04),'#d9a441'); [petala(M,(s*.78,-.2,2.48),(s*.05,0,-1),1.25,.3,'#ff9eb0',0) for s in(-1,1)]
    def qua(M): cx(M,(0,-.09,1.95),(.62,.04,.45),'#d9a441'); cx(M,(0,-.13,1.95),(.53,.02,.37),'#8fd0f0'); placa(M,[(-.5,1.6),(-.5,1.85),(-.2,2.05),(.1,1.8),(.35,1.98),(.5,1.85),(.5,1.6)],-.155,.01,'#6fae5a'); disco(M,.28,-.155,2.15,.08,'#fff0a0',.01,10)
    parede('parede'); parede('parede_janela',jan); parede('parede_quadro',qua)
    # lareira
    M=Malha(); cx(M,(0,0,.1),(1.1,.55,.1),PED2,s=1,corte=.08); [cx(M,(s*.82,.05,.75),(.24,.42,.6),PED,s=3+s,corte=.12,var=.12) for s in(-1,1)]; cx(M,(0,.28,.75),(.62,.16,.6),'#3a2a2a'); cx(M,(0,.02,1.45),(1.2,.52,.12),MAD3); cx(M,(0,.15,2.2),(.62,.32,.68),PED,s=5,corte=.12,var=.12); [tubo(M,(x,-.1,.26+z),(x+.5*d,.05,.26+z),.08,.08,'#6b4327',7) for x,z,d in((-.3,0,1),(-.2,.12,1))]; fogo(M,0,-.05,.3,1.1)
    [(tubo(M,(x,0,1.57),(x,0,1.78),.05,.05,'#fff4e0',7),gema(M,(x,0,1.85),.04,'#ffb52a',1.7)) for x in(-.9,.9)]; M.objeto('casa/lareira')
    # cama de casal
    M=Malha(); cx(M,(0,0,.28),(1.05,1.35,.18),MAD); cx(M,(0,1.32,.8),(1.12,.08,.62),MAD3,corte=.06); cx(M,(0,-1.32,.5),(1.12,.07,.32),MAD3,corte=.06); cx(M,(0,0,.52),(.98,1.25,.14),'#fff8ea',corte=.1); cx(M,(0,-.4,.6),(1.03,.9,.12),'#5f8fd8',corte=.12); cx(M,(0,.42,.7),(1.03,.14,.05),'#fff4cf',corte=.1); [cx(M,(s*.48,.95,.74),(.38,.24,.11),'#ffffff',(-.25,0,0),.02,s+3,.2) for s in(-1,1)]; c=[(math.sin(t)**3*.3,-.4+(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*.0185) for t in[TAU*i/22 for i in range(22)]]; M.add([V((x,y,.735)) for x,y in c]+[V((0,-.42,.75))],[(22,(i+1)%22,i) for i in range(22)],'#ff8aa0',.03); M.objeto('casa/cama')
    M=Malha(); M.add(*torno([(.0,.72),(.75,.74),(.75,.82),(0,.82)],14,False),MAD2,.06); tubo(M,(0,0,0),(0,0,.74),.12,.1,MAD3,8); tubo(M,(0,0,0),(0,0,.08),.4,.3,MAD3,8); [(tubo(M,(s*1.15,0,0),(s*1.15,0,.42),.05,.05,MAD3,6),tubo(M,(s*1.15,0,.42),(s*1.15,0,.5),.3,.3,'#d86a5a',10)) for s in(-1,1)]; [tubo(M,(s*.4,-.1,.82),(s*.4,-.1,.93),.07,.09,'#e8f0ff',8) for s in(-1,1)]; tubo(M,(0,.15,.82),(0,.15,1.02),.09,.06,'#5f8fd8',8); [bb(M,(d*.09,.15,1.14+abs(d)*-.04),(.07,.07,.07),c,.05,1) for d,c in((-1,'#ff8ac0'),(0,'#ffd95a'),(1,'#ffffff'))]; M.objeto('casa/mesa')
    M=Malha(); [cx(M,(s*.85,0,1),(.06,.28,1),MAD3) for s in(-1,1)]; [cx(M,(0,0,z),(.85,.28,.04),MAD) for z in(.08,.7,1.3,1.95)]; cx(M,(0,.24,1),(.85,.03,1),MAD3); r=R(8)
    for z in(.12,.74,1.34):
        x=-.72
        while x<.7: w=r.uniform(.08,.13); livro(M,x,-.02,z,r.choice(('#c4553d','#5f8fd8','#6fae5a','#8a5cc4','#d9a441','#3f6f8f')),r.uniform(.34,.48),w); x+=w+.015+(r.random()<.15)*.25
    M.objeto('casa/estante')
    M=Malha(); [M.add(*(lambda t:([V(v) for v in t[0]],t[1]))(torno([(0,h),(q,h),(q,h-.02)],20,False)),c,.03) for q,h,c in((1.7,.02,'#b8423a'),(1.5,.03,'#fff1d0'),(1.35,.04,'#b8423a'),(.6,.05,'#ffd24a'))]; M.objeto('casa/tapete')
    M=Malha(); cx(M,(0,0,.12),(.5,.5,.12),PED2,corte=.1); tubo(M,(0,0,.22),(0,0,.72),.34,.3,'#e8e2d4',8,.03); cx(M,(0,0,.78),(.42,.42,.08),'#d9a441',corte=.1); M.objeto('casa/pedestal')
    M=Malha(); tubo(M,(0,0,0),(0,0,.1),.62,.62,MAD3,16); tubo(M,(0,0,.1),(0,0,.14),.55,.55,'#d9a441',16); M.objeto('casa/base')
    M=Malha(); r=R(6); [cx(M,(s*.86,0,.16),(.06,.9,.16),MAD) for s in(-1,1)]; [cx(M,(0,s*.86,.16),(.9,.06,.16),MAD2) for s in(-1,1)]; cx(M,(0,0,.1),(.82,.82,.12),'#5a3a26',corte=.02,var=.12); [bb(M,(r.uniform(-.7,.7),r.uniform(-.7,.7),.22),(.09,.09,.05),'#6b4730',.15,1) for _ in range(14)]; M.objeto('casa/canteiro')
    M=Malha(); [petala(M,(x,y,.2),(math.sin(a),-math.cos(a),1.2),.22,.1,c,.1) for x,y in((-.4,-.4),(.4,-.35),(-.35,.4),(.4,.4),(0,0)) for a,c in((0,'#8fd85a'),(3.1,'#6fc04a'))]; M.objeto('casa/broto')
    M=Malha(); [petala(M,(x,y,.2),(math.sin(a)*.8,-math.cos(a)*.8,1),.42,.15,c,.1) for x,y in((-.4,-.4),(.4,-.35),(-.35,.4),(.4,.4),(0,0)) for a,c in((0,'#6fc04a'),(1.6,'#5aa83e'),(3.1,'#7dd04f'),(4.7,'#4f9a35'))]; M.objeto('casa/muda')
    M=Malha(); [cx(M,(x,0,.42),(.08,.04,.42),'#fff4e0',s=i) for i,x in enumerate((-1.7,-1.02,-.34,.34,1.02,1.7))]; [M.add(*casco([V((x-.08,-.04,.84)),V((x+.08,-.04,.84)),V((x-.08,.04,.84)),V((x+.08,.04,.84)),V((x,0,.97))]),'#fff4e0',.03) for x in(-1.7,-1.02,-.34,.34,1.02,1.7)]; [cx(M,(0,.05,z),(2,.025,.05),'#f0e0c0') for z in(.28,.62)]; M.objeto('casa/cerca')
    M=Malha(); r=R(2); [cx(M,(-1.5+i*1,-1.5+j*1,-.03),(.5,.5,.03),r.choice(('#7fbf56','#86c65c','#78b850')),s=i+j,corte=0) for i in range(4) for j in range(4)]; [petala(M,(r.uniform(-1.8,1.8),r.uniform(-1.8,1.8),0),(r.uniform(-.4,.4),r.uniform(-.4,.4),1),.2,.05,'#5fa63e',0) for _ in range(16)]; M.objeto('casa/grama')
    M=Malha(); r=R(3); [cx(M,(r.uniform(-.25,.25)+(.7 if i%2 else -.7),-1.6+i*.8,.0),(.5,.32,.05),r.choice(('#b9bac4','#a6a8b2')),(0,0,r.uniform(-.2,.2)),s=i,corte=.2) for i in range(5)]; M.objeto('casa/pedras')
def torre():
    M=Malha(); r=R(5)
    M.add(*torno([(2.9,0),(2.9,.35),(2.6,.4)],14,False),'#7f8290',.1); tubo(M,(0,0,.36),(0,0,.4),2.6,2.6,'#8d909e',14)
    for k in range(13):
        z=.4+k*.55; q=2.05-k*.055; n=13
        for i in range(n):
            a=TAU*(i+.5*(k%2))/n
            if k<5 and abs(((a+math.pi)%TAU)-math.pi)<.34: continue
            cx(M,(math.sin(a)*q,-math.cos(a)*q,z+.27),(TAU*q/n*.49,.2,.265),r.choice(('#a3a6b8','#959aae','#b3b6c6','#8b8fa6')),(0,0,a),.06,i+k,.12)
    tubo(M,(0,0,7.5),(0,0,7.8),1.55,1.85,'#7f8290',14)
    for i in range(9): a=TAU*i/9; cx(M,(math.sin(a)*1.62,-math.cos(a)*1.62,8.02),(.28,.18,.26),'#a3a6b8',(0,0,a),s=i,corte=.1)
    cristal(M,(0,0,8.0),2.4,.5,'#7fe0ff'); [cristal(M,(math.sin(a)*.75,-math.cos(a)*.75,7.9),1.1,.2,c,(math.sin(a)*.25,-math.cos(a)*.25)) for a,c in((.5,'#b08aff'),(2.6,'#7fe0ff'),(4.6,'#ff9ae0'))]
    # arco da porta, portal e bandeiras
    for s in(-1,1): cx(M,(s*.78,-2.05,1.3),(.2,.3,1.3),'#6b6f84',s=3+s,corte=.1); [cx(M,(s*1.55,-1.62-.12,3.2-.0),(.32,.04,.8),'#6a3cc0'),placa(M,[(s*1.55-.32,2.4),(s*1.55+.32,2.4),(s*1.55,2.0)],-1.74,.06,'#6a3cc0'),gema(M,(s*1.55,-1.8,3.3),.14,'#ffd24a')]
    [cx(M,(math.sin(a)*.78,-2.05,2.55+math.cos(a)*.55),(.22,.32,.16),'#6b6f84',(0,-a,0),s=i,corte=.1) for i,a in enumerate((-1.2,-.7,-.23,.23,.7,1.2))]; gema(M,(0,-2.42,3.12),.16,'#59e6ff')
    M.add([V((-.6,-1.9,.4)),V((.6,-1.9,.4)),V((.6,-1.9,2.7)),V((0,-1.9,3.0)),V((-.6,-1.9,2.7))],[(0,1,2,3,4)],'#8a5cff',.1,True)
    for z,a in((3.4,.9),(4.9,-.8),(5.8,.5)): q=2.05-(z/.55)*.055; cx(M,(math.sin(a)*q,-math.cos(a)*q-.08,z),(.17,.16,.32),'#ffe08a',(0,0,a),br=True)
    for i in range(3): cx(M,(0,-2.75-i*.42,.28-i*.12),(1.1+i*.15,.25,.1),'#8d909e',s=i,corte=.08)
    M.objeto('torre/torre')
def duplas():
    M=Malha(); [cx(M,(s*1.55,0,1.4),(.42,.42,1.4),'#8d8fa4',s=4+s,corte=.12,var=.1) for s in(-1,1)]; cx(M,(0,0,2.95),(2.05,.46,.32),'#7a7d94',s=3,corte=.12); gema(M,(0,-.5,2.95),.2,'#ffd24a'); M.objeto('dupla/arco')
    M=Malha(); [cx(M,(s*.58,0,1.33),(.57,.16,1.32),'#5a5478',s=2+s,corte=.05) for s in(-1,1)]; [[cx(M,(s*.58,-.18,z),(.5,.03,.06),'#ffcf6a') for z in(.4,2.3)] for s in(-1,1)]
    for s,c in((-1,'#59d4ff'),(1,'#ff7ab8')): disco(M,s*.58,-.2,1.4,.32,'#3a3558',.05,16); disco(M,s*.58,-.23,1.38,.16,c,.04,12,True); [tubo(M,(s*.58+math.sin(a)*.14,-.24,1.4+math.cos(a)*.12),(s*.58+math.sin(a)*.27,-.24,1.4+math.cos(a)*.27),.035,.028,c,6,0,True) for a in(-1.25,-.45,-.1,.3,.62)]
    M.objeto('dupla/folha')
    for n,c in(('a','#59d4ff'),('b','#ff7ab8')): M=Malha(); M.add(*torno([(1.12,0),(1.12,.08),(1.0,.13),(0,.13)],16,False),'#8d8fa4',.08); M.add(*torno([(.82,.13),(.82,.16),(.7,.17),(.7,.135)],16,False),c,.05,True); [cx(M,(dx*.2,dy,.15),(.1,.2,.03),c,br=True,corte=.3) for dx,dy in((-1,.05),(1,-.08))]; M.objeto('dupla/placa_'+n)
    # lanterna da aurora
    M=Malha(); M.add(*torno([(.75,0),(.75,.18),(.5,.26),(.32,.5),(.24,1.2),(.3,1.35),(.52,1.45),(.52,1.55),(0,1.55)],10,False),'#8a8fa8',.08); [tubo(M,(math.sin(a)*.42,-math.cos(a)*.42,1.55),(math.sin(a)*.42,-math.cos(a)*.42,2.5),.045,.045,'#d9a441',6) for a in(.785,2.356,3.927,5.498)]; M.add(*torno([(.62,2.5),(.56,2.6),(.2,2.9),(.05,3.05)],10,True),'#d9a441',.06); gema(M,(0,0,3.14),.09,'#d9a441',1.6,False); gema(M,(0,0,2.02),.17,'#4a4668',1.7,False); M.objeto('luz/lanterna')
    M=Malha(); gema(M,(0,0,2.02),.24,'#ffe9a8',1.7); [gema(M,(math.sin(a)*.3,-math.cos(a)*.3,2.02+.12*math.sin(a*2)),.06,c) for a,c in((0,'#ff9ae0'),(1.57,'#7fe0ff'),(3.14,'#9dff9a'),(4.71,'#ffd24a'))]; M.objeto('luz/chama')
    M=Malha(); [cx(M,(0,.9+i*-.55,.15+.0),(2.4-i*.0,.3,.15),'#4a4266',s=i,corte=.05) if 0 else cx(M,(0,.3-i*.45,.45-i*.15),(2.2+i*.35,.7,.15),('#5a5078','#4a4266','#3e3658')[i],s=i,corte=.04) for i in range(3)]; cx(M,(0,.4,1.15),(.85,.55,.55),'#5a5078',corte=.08); cx(M,(0,.95,2.5),(.95,.18,1.7),'#4a4266',corte=.06)
    [(placa(M,[(s*.95,1.0),(s*1.5,2.6),(s*1.2,2.7),(s*1.75,4.2),(s*1.05,3.5),(s*.8,4.9),(s*.55,3.2)],.95,.18,'#6a4cb0',.08),cx(M,(s*.95,.1,1.75),(.14,.6,.1),'#d9a441',corte=.1)) for s in(-1,1)]; gema(M,(0,.7,4.3),.3,'#c89aff'); placa(M,[(-.2,4.0),(0,5.6),(.2,4.0)],.95,.16,'#6a4cb0'); cx(M,(0,.3,1.74),(.7,.42,.06),'#b8405a'); M.objeto('luz/trono')
def vesper():
    ME,MA,MC,OU,PE,LU='#3a2470','#24154c','#6a4cc0','#ffcf6a','#d8c8f0','#c89aff'; O=(0,-3,0); M=Malha()
    h=bola((0,-.02,1.62),(.2,.19,.225),2,.0); M.add(*h,PE,.03); b=arvore(h)
    # cabelo de noite, longo, com pontas de estrela
    bb(M,(0,.045,1.68),(.235,.205,.23),'#1b1440',.08); [petala(M,(math.sin(a)*.17,.1+math.cos(a)*.06,1.66),(math.sin(a)*.3,.16+.12*math.cos(a),-1),L,.27,c,.1) for a,L,c in((-1.5,.8,'#1b1440'),(-1.0,1.1,'#2a1f5e'),(-.4,1.3,'#1b1440'),(0,1.42,'#33267a'),(.4,1.3,'#1b1440'),(1.0,1.1,'#2a1f5e'),(1.5,.8,'#1b1440'))]
    [petala(M,(s*.09,-.17,1.8),(s*.55,-.3,-1),.3,.1,'#2a1f5e',0) for s in(-1,1)]
    for s in(-1,1): adesivo(M,b,elip(s*.075,1.63,.034,.05,10),'#ffe9a8',O,off=.012,brilho=True); adesivo(M,b,elip(s*.075,1.625,.015,.034,8),'#6a2fb0',O,off=.02); adesivo(M,b,[(s*.03,1.69),(s*.12,1.705),(s*.118,1.722),(s*.03,1.705)][::s],'#1b1440',O,off=.014); adesivo(M,b,elip(s*.105,1.565,.01,.026,6),'#8fe0ff',O,off=.014,brilho=True)
    adesivo(M,b,elip(0,1.525,.032,.011,8),'#7a3a6a',O,off=.012)
    # coroa partida: um raio do sol falta
    tubo(M,(0,.0,1.8),(0,.0,1.86),.2,.215,OU,14)
    for i in range(9):
        a=TAU*i/9
        if i in(1,2): continue
        L=.34 if i%2==0 else .22; p=V((math.sin(a)*.21,-math.cos(a)*.21,1.85)); M.add(*casco([p+V((math.cos(a)*.045,math.sin(a)*.045,0)),p-V((math.cos(a)*.045,math.sin(a)*.045,0)),p+V((math.sin(a)*.03,-math.cos(a)*.03,0)),p+V((math.sin(a)*.12,-math.cos(a)*.12,L))]),OU,.06)
    gema(M,(0,-.225,1.835),.04,LU)
    # corpo, corpete e saia de noite aberta
    tubo(M,(0,0,1.36),(0,0,1.47),.065,.06,PE,8); M.add(*torno([(.13,.9),(.17,1.0),(.235,1.18),(.25,1.3),(.15,1.39)],12,True),ME,.06); placa(M,[(-.13,1.34),(-.05,.95),(0,.88),(.05,.95),(.13,1.34),(0,1.24)],-.235,.03,OU,.05); gema(M,(0,-.27,1.18),.05,LU)
    n=16
    for q0,q1,z0,z1,c,f in((.15,.78,.98,.02,ME,0),(.16,.62,1.0,.3,MC,.5),(.16,.42,1.0,.58,MA,0)):
        W=[]; F=[]
        for i in range(n): a=TAU*(i+f)/n; W+=[V((math.sin(a)*q0,-math.cos(a)*q0*.9,z0)),V((math.sin(a)*(q0*.45+q1*.55),-math.cos(a)*(q0*.45+q1*.55),z0*.45+z1*.55)),V((math.sin(a)*q1,-math.cos(a)*q1,z1+(.12 if i%2 else 0)))]
        for i in range(n):
            j=(i+1)%n
            for k in(0,1): F.append((3*i+k+1,3*j+k+1,3*j+k,3*i+k))
        M.add(W,F,c,.1); M.add(W,[tuple(reversed(x)) for x in F],MA,.05)
    r=R(7); [gema(M,(math.sin(a)*q,-math.cos(a)*q,1.0-(q-.15)*1.5),.02,'#ffe9a8') for a,q in[(r.uniform(-1.9,1.9),r.uniform(.4,.68)) for _ in range(22)]]
    # capa alta
    [petala(M,(s*.13,.12,1.34),(s*.9,.35,.75),.52,.24,MC,.1) for s in(-1,1)]; [petala(M,(s*.12,.16,1.32),(s*.35,.75,-1),1.55,.44,MA,.05) for s in(-1,1)]
    M.objeto('vesper/corpo',sombra=.05)
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); mao=V((s*.56,-.32,1.08)); varre([(s*.2,0,1.31),(s*.38,-.06,1.16),mao],[(.075,.075),(.06,.06),(.042,.042)],PE,A,8,.03); varre([(s*.36,-.06,1.17),mao*.94+V((0,.02,.07))],[(.1,.11),(.16,.19)],MC,A,8,.08,0); bb(A,(s*.22,0,1.34),(.11,.1,.08),OU,.05,1); bb(A,mao,(.052,.052,.052),PE,.03,1); [varre([mao+V((k*.03,-.03,0)),mao+V((k*.05,-.1,-.01)),mao+V((k*.055,-.13,-.05))],[(.018,.018),(.015,.015),(.004,.004)],PE,A,5,.03) for k in(-1,0,1)]
        if s>0: # cajado: o sol apagado
            tubo(A,mao+V((0,0,-.95)),mao+V((0,0,.75)),.026,.03,'#1b1440',7); T=mao+V((0,0,1.0)); placa(A,[(T.x+math.sin(a)*.24,T.z+math.cos(a)*.24) for a in[.5+i*5.3/16 for i in range(17)]]+[(T.x+.05+math.sin(a)*.17,T.z+math.cos(a)*.17) for a in[5.6-i*4.9/16 for i in range(17)]],T.y,.06,OU,.05); gema(A,T,.1,LU,1.3)
        else: gema(A,mao+V((0,-.1,.2)),.085,'#1b1440',1.2,False); [gema(A,mao+V((math.sin(a)*.17,-.1,.2+math.cos(a)*.17)),.025,LU) for a in(0,1.57,3.14,4.71)]
        A.objeto('vesper/braco_'+nn,(s*.2,0,1.31),.05)
VIDA=[pets,lar,interior,torre,duplas,vesper]
