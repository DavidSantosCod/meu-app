# Cenario das regioes de fora (pantano, ilhas, cristal, ossos). Usado por v3.py e por ver_regioes.py
def bl(M,c,t,cor,var=.1,sub=1,rel=.05,br=False): M.add(*bola(c,t,sub,rel),cor,var,br)
def r_arvmorta():
    M=Malha(); varre([(0,0,0),(.08,0,.9),(-.1,.05,1.9),(.12,0,2.8)],[(.34,.34),(.24,.24),(.19,.19),(.1,.1)],'#5a4a3c',M,7,.1)
    for a,h,l in((.3,1.7,1.2),(2.4,2.0,1.1),(4.3,1.4,.9)): x,y=math.sin(a),-math.cos(a); varre([(x*.1,y*.1,h),(x*l*.6,y*l*.6,h+.35),(x*l,y*l,h+.95)],[(.12,.12),(.08,.08),(.03,.03)],'#64523f',M,5,.1); [tubo(M,(x*l*k,y*l*k,h+.4),(x*l*k,y*l*k,h-.35-k*.3),.05,.015,'#6f9a3a',4) for k in(.45,.75)]
    for a in(0,1.6,3.1,4.8): x,y=math.sin(a),-math.cos(a); varre([(x*.15,y*.15,.3),(x*.55,y*.55,.12),(x*.85,y*.85,-.05)],[(.14,.14),(.09,.09),(.04,.04)],'#4f4034',M,5,.1)
    M.objeto('reg/arvmorta',sombra=.1)
def r_vitoria():
    M=Malha()
    for x,y,r in((0,0,.55),(.85,.3,.38),(-.6,.6,.42),(-.35,-.7,.34)): placa3=[(math.sin(.35+i*5.6/11)*r+x,-math.cos(.35+i*5.6/11)*r+y,0) for i in range(12)]+[(x,y,0)]; M.add([V(p) for p in placa3],[(12,i,i+1) for i in range(11)],'#5aa84a',.12); M.add([V(p) for p in placa3],[(12,i+1,i) for i in range(11)],'#5aa84a',.12)
    [petala(M,(0,0,.02),(math.sin(a),-math.cos(a),1.0),.34,.17,'#ff9ad0',0) for a in(0,1.05,2.1,3.14,4.2,5.2)]; gema(M,(0,0,.16),.07,'#ffe06a',1); M.objeto('reg/vitoria')
def r_cogluz():
    M=Malha()
    for x,y,h,r,c in((0,0,1.25,.55,'#59e6c8'),(.55,.25,.75,.34,'#6fd8ff'),(-.45,.35,.6,.3,'#59e6c8'),(.2,-.5,.42,.22,'#8affd8')): tubo(M,(x,y,0),(x+.05,y,h),r*.24,r*.18,'#d8e6d0',7); M.add(*torno([(r,h-.02),(r*.92,h+r*.28),(r*.55,h+r*.55),(.02,h+r*.68)],10,False),c,.08,True) if x==0 and y==0 else (lambda t:M.add([V(v)+V((x,y,0)) for v in t[0]],t[1],c,.08,True))(torno([(r,h-.02),(r*.92,h+r*.28),(r*.55,h+r*.55),(.02,h+r*.68)],9,False)[:2])
    M.objeto('reg/cogluz',sombra=.08)
def r_taboa():
    M=Malha(); r=R(3)
    for i in range(7): x,y,h=r.uniform(-.45,.45),r.uniform(-.4,.4),r.uniform(.9,1.6); tubo(M,(x,y,0),(x*1.2,y*1.2,h),.03,.02,'#7f9a3a',4); (tubo(M,(x*1.2,y*1.2,h-.05),(x*1.22,y*1.22,h+.3),.07,.06,'#7a4a28',6) if i%2 else None); petala(M,(x,y,.05),(x,y,1.6),h*.8,.12,'#6f9a3a',.2)
    M.objeto('reg/taboa')
def r_cristais(n,cs,k=1):
    M=Malha(); M.add(*pedra((0,0,.12*k),(.7*k,.6*k,.16*k),4,.25,.05),'#6a6480',.1)
    for (x,y,h,r,ix,iy),c in zip(((0,.1,2.3,.34,0,0),(.45,0,1.4,.24,.35,0),(-.45,.05,1.6,.25,-.32,.05),(.1,-.4,1.0,.2,.08,-.35),(-.2,.45,1.2,.2,-.1,.3)),cs): cristal(M,(x*k,y*k,.05),h*k,r*k,c,(ix,iy),True)
    M.objeto('reg/'+n,sombra=.08)
def r_arvcristal():
    M=Malha(); varre([(0,0,0),(.05,0,.9),(-.03,0,1.9)],[(.24,.24),(.17,.17),(.11,.11)],'#c9b8e8',M,7,.08)
    for i,(x,y,z,r) in enumerate(((0,0,2.7,.85),(.55,.1,2.1,.5),(-.55,.0,2.2,.52),(.05,-.45,2.05,.45),(0,.5,2.3,.5))): M.add(*bola((x,y,z),(r,r,r*.85),1,.12,i),['#e58af0','#b78aff','#8ab8ff','#ff9ad8','#a88aff'][i],.14)
    M.objeto('reg/arvcristal',sombra=.1)
def r_cacto():
    M=Malha(); varre([(0,0,0),(0,0,1.0),(0,0,1.9),(0,0,2.2)],[(.3,.3),(.33,.33),(.28,.28),(.1,.1)],'#4f9a4a',M,8,.12)
    for s,z,h in((1,.8,.75),(-1,1.15,.6)): varre([(s*.2,0,z),(s*.62,0,z+.05),(s*.7,0,z+.3),(s*.7,0,z+h),(s*.7,0,z+h+.12)],[(.15,.15),(.17,.17),(.18,.18),(.16,.16),(.06,.06)],'#58a852',M,7,.12)
    [petala(M,(0,0,2.18),(math.sin(a),-math.cos(a),1),.24,.13,'#ff7ab8',0) for a in(0,1.3,2.6,3.9,5.1)]; M.objeto('reg/cacto',sombra=.08)
OSSO='#efe6d0'
def r_costela():
    M=Malha(); varre([(0,-2.1,.25),(0,-1,.5),(0,.4,.5),(0,1.9,.15)],[(.2,.2),(.24,.24),(.22,.22),(.1,.1)],OSSO,M,7,.08)
    for i in range(5):
        y=-1.5+i*.68; h=1.9-abs(i-1.6)*.3
        for s in(-1,1): varre([(s*.12,y,.45),(s*.95,y,.75),(s*1.15,y,h*.75),(s*.62,y+.05,h+.15)],[(.12,.12),(.12,.12),(.1,.1),(.03,.03)],OSSO,M,6,.08)
    M.objeto('reg/costela',sombra=.08)
def r_caveira():
    M=Malha(); bl(M,(0,.45,.85),(.85,.85,.75),OSSO,.06,2); M.add(*pedra((0,-.65,.55),(.5,.75,.36),3,.2,.03),OSSO,.06); M.add(*pedra((0,-.6,.14),(.44,.68,.12),5,.2,.03),'#ddd0b4',.06)
    for s in(-1,1): bl(M,(s*.42,-.18,.98),(.22,.16,.2),'#2a2028',.0); gema(M,(s*.42,-.3,.98),.07,'#ff8a2a',1); varre([(s*.55,.75,1.35),(s*1.1,1.05,1.75),(s*1.35,.8,2.3)],[(.2,.2),(.14,.14),(.02,.02)],'#c9b48a',M,6,.08); bl(M,(s*.16,-1.36,.72),(.07,.05,.07),'#2a2028',0); [M.add(*casco([V((s*.42-.06,-1.2+i*.28,.32)),V((s*.42+.06,-1.2+i*.28,.32)),V((s*.42,-1.12+i*.28,.32)),V((s*.42,-1.2+i*.28,.06))]),'#fff8e8',.04) for i in range(4)]
    M.objeto('reg/caveira',sombra=.08)
def r_pilar():
    M=Malha(); M.add(*pedra((0,0,.16),(.62,.62,.18),3,.12,.02),'#c9a870',.07); tubo(M,(0,0,.32),(0,0,2.05),.4,.36,'#dcc08a',9,.08); M.add(*pedra((0,0,2.12),(.5,.5,.14),6,.2,.08),'#c9a870',.08); disco_=[(math.sin(TAU*i/10)*(.24 if i%2==0 else .11),1.3+math.cos(TAU*i/10)*(.24 if i%2==0 else .11)) for i in range(10)]; placa(M,disco_,-.4,.05,'#ffb52a',.04,True); M.objeto('reg/pilar',sombra=.08)
def r_navio():
    M=Malha(); W='#7a5233'; W2='#8f6440'
    for s in(-1,1):
        for j in range(4):
            pts=[]
            for i in range(8): t=i/7; y=-3.2+t*6.2; b=math.sin(min(1,t*1.25+.12)*math.pi*.5)*(1.0+j*.18); pts.append((s*b,y,.25+j*.42+abs(t-.5)**2*1.6))
            n=8 if s>0 or j<2 else 5
            for i in range(n-1):
                a,b_=V(pts[i]),V(pts[i+1]); h=V((0,0,.38)); e=V((s*.07,0,0)); M.add(*casco([a,b_,a+h,b_+h,a+e,b_+e,a+h+e,b_+h+e]),W if (i+j)%2 else W2,.1)
    [M.add(*pedra((0,-2.2+i*.62,.95),(1.0-abs(i-3)*.07,.28,.05),i,.05,.02),'#a07548' if i%2 else '#8a6038',.1) for i in range(7) if i!=4]
    varre([(0,-.4,.6),(.35,-.3,2.6),(.9,-.2,4.4)],[(.17,.17),(.14,.14),(.09,.09)],'#6a4327',M,7,.08); varre([(-.9,-.3,3.2),(.6,-.25,3.35),(1.9,-.2,3.0)],[(.07,.07),(.08,.08),(.05,.05)],'#6a4327',M,6,.08)
    q=[(-.7,-.36,3.2),(1.7,-.28,3.0),(1.35,-.5,1.9),(.75,-.6,1.55),(.3,-.62,2.1),(-.35,-.55,1.75)]; M.add([V(v) for v in q],[(0,5,4,3,2,1)],'#e8dcc0',.05); M.add([V(v)+V((0,.03,0)) for v in q],[(0,1,2,3,4,5)],'#d8caa8',.05); varre([(0,-3.0,1.9),(0,-3.9,2.5)],[(.12,.12),(.05,.05)],'#6a4327',M,6,.08)
    M.objeto('reg/navio',sombra=.1)
def r_coral():
    M=Malha(); r=R(8)
    for a,h,c in((0,1.1,'#ff7a6a'),(1.3,.85,'#ff9a7a'),(2.7,1.0,'#ff6a8a'),(4.0,.75,'#ff9a7a'),(5.2,.95,'#ff7a6a')):
        x,y=math.sin(a),-math.cos(a); varre([(x*.1,y*.1,0),(x*.25,y*.25,h*.5),(x*.42,y*.42,h)],[(.13,.13),(.1,.1),(.05,.05)],c,M,6,.1); varre([(x*.22,y*.22,h*.45),(x*.5,y*.3,h*.7)],[(.08,.08),(.04,.04)],c,M,5,.1)
    M.objeto('reg/coral',sombra=.06)
def r_garrafa():
    M=Malha(); tubo(M,(-.3,0,.17),(.18,0,.2),.16,.16,'#8fe0c0',9,.05); tubo(M,(.18,0,.2),(.34,0,.22),.16,.06,'#8fe0c0',9,.05); tubo(M,(.34,0,.22),(.46,0,.24),.06,.06,'#8fe0c0',7); tubo(M,(.44,0,.24),(.54,0,.25),.05,.05,'#a8743f',6); tubo(M,(-.2,0,.2),(.14,0,.2),.19,.19,'#f6e6b8',7); bl(M,(-.1,.05,.02),(.6,.45,.08),'#e2c07a'); M.objeto('reg/garrafa')
def r_estrela():
    M=Malha(); placa(M,[(math.sin(TAU*i/10)*(.42 if i%2==0 else .18),.62+math.cos(TAU*i/10)*(.42 if i%2==0 else .18)) for i in range(10)],0,.16,'#ffe06a',.06,True); M.objeto('reg/estrela')
def r_duna():
    M=Malha(); bl(M,(0,0,.1),(.85,.7,.34),'#e8c484',.05,2); tubo(M,(.1,0,.3),(.22,0,.62),.05,.04,OSSO,6); bl(M,(.17,0,.66),(.08,.07,.06),OSSO); bl(M,(.29,0,.64),(.08,.07,.06),OSSO); M.objeto('reg/duna')
def r_viagem():
    M=Malha(); M.add(*pedra((0,0,.12),(.95,.95,.14),3,.2,.02),'#7d8296',.07); M.add(*pedra((0,0,.32),(.68,.68,.1),4,.2,.02),'#9298ac',.07); varre([(0,0,.4),(0,0,1.5),(0,0,2.35),(0,0,2.75)],[(.42,.3),(.36,.26),(.28,.2),(.02,.02)],'#6a7088',M,4,.06)
    placa(M,[(0,2.1),(.17,1.75),(0,1.4),(-.17,1.75)],-.27,.05,'#6fe0ff',.04,True); [placa(M,[(x-.03,.65),(x+.03,.65),(x+.03,1.15),(x-.03,1.15)],-.32,.04,'#6fe0ff',.04,True) for x in(-.14,0,.14)]; [gema(M,(math.sin(a)*.8,-math.cos(a)*.8,.42),.08,'#6fe0ff',1.4) for a in(.785,2.356,3.927,5.498)]; M.objeto('reg/viagem',sombra=.08)
REGS=[r_arvmorta,r_vitoria,r_cogluz,r_taboa,r_arvcristal,r_cacto,r_costela,r_caveira,r_pilar,r_navio,r_coral,r_garrafa,r_estrela,r_duna,r_viagem,lambda:r_cristais('cristalA',['#c06bff','#8a7aff','#ff8ae0','#6fd0ff','#c06bff']),lambda:r_cristais('cristalB',['#59d4ff','#8ab8ff','#b78aff','#59d4ff','#ff9ad8'],.8)]
