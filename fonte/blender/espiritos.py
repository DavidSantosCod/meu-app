# Espiritos do evocador: 5 bichos, 4 formas cada, em partes que giram (sem deformar). Frente = -Y, cima = Z.
# python3 blender/espiritos.py  -> raw/esp.glb (depois: node empacotar_esp.mjs)   |   com um argumento, so desenha a previa em /tmp/esp_*.png
import sys,math,re
src=open('/home/claude/web/blender/v3.py').read(); exec(src[:src.index('# ---------------------------------------------------------------- ARMAS')])
def funde(M,S,vox=.045,alvo=700,liso=4,var=.05,cor=None):
    """Une os pedacos de S numa pele so, facetada, com a cor do pedaco mais proximo. cor(p,c): troca a cor pela posicao."""
    me=bpy.data.meshes.new('t'); me.from_pydata(S.v,[],S.f); me.update(); o=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox
    m=o.modifiers.new('s','SMOOTH'); m.factor=.5; m.iterations=liso
    m=o.modifiers.new('d','DECIMATE'); e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); n=len(e.data.loop_triangles) or sum(len(p.vertices)-2 for p in e.data.polygons)
    m.ratio=1; e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); n=sum(len(p.vertices)-2 for p in e.data.polygons); m.ratio=min(1,alvo/max(1,n)); m.use_symmetry=True; m.symmetry_axis='X'
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); q=e.to_mesh(); vs=[v.co.copy() for v in q.vertices]; fs=[tuple(p.vertices) for p in q.polygons]
    b=BVHTree.FromPolygons([tuple(v) for v in S.v],S.f); r=random.Random(5); k0=len(M.v); M.v+=vs
    for f in fs:
        c=sum((vs[i] for i in f),V((0,0,0)))/len(f); i=b.find_nearest(c)[2]; k=S.c[i]
        if cor: z=cor(c); k=lin(z) if z else k
        w=1+r.uniform(-var,var); M.f.append(tuple(k0+i for i in f)); M.c.append((k[0]*w,k[1]*w,k[2]*w,1)); M.g.append(False)
    e.to_mesh_clear(); bpy.data.objects.remove(o)
def bl(M,c,t,cor,sub=2,br=False,var=.05): M.add(*bola(c,t,sub),cor,var,br)
def curva(M,p,r,cor,n=7,br=False,var=.05):
    a=len(M.g); varre(p,[(x,x) if not isinstance(x,tuple) else x for x in r],cor,M,n,var)
    if br: M.g[a:]=[True]*(len(M.g)-a)
def pena(M,b,d,L,w,cor,n=(0,0,1),e=.018,br=False,var=.05):
    """Pena ou tufo: losango comprido com quilha. d direcao, n normal."""
    b,d,n=V(b),V(d).normalized(),V(n).normalized(); s=d.cross(n).normalized(); n=s.cross(d)
    M.add(*casco([b-s*w*.3,b+s*w*.3,b+d*L*.55-s*w*.5,b+d*L*.55+s*w*.5,b+d*L,b+d*L*.45+n*e*1.6,b+d*L*.45-n*e,b+n*e,b-n*e]),cor,var,br)
def cris(M,b,d,L,w,cor,br=False):
    b,d=V(b),V(d).normalized(); a=d.orthogonal().normalized(); c=d.cross(a); an=[TAU*i/5 for i in range(5)]
    M.add(*casco([b+(a*math.cos(t)+c*math.sin(t))*w*.7 for t in an]+[b+d*L*.6+(a*math.cos(t)+c*math.sin(t))*w for t in an]+[b+d*L]),cor,.16,br)
def olhar(M,x,y,z,r,cor,dy=.6,inc=.35):
    """Olho bravo: fenda acesa com moldura escura."""
    for s in(-1,1):
        for k,cc,br in((1.35,'#15101f',False),(1,cor,True)):
            q=.012 if k==1 else 0; M.add(*casco([V((s*(x-r*k),y-q+.02,z-r*.35*k)),V((s*(x+r*k),y-q+r*dy,z+r*(.35+inc)*k)),V((s*(x-r*.2),y-q+.01,z-r*.62*k)),V((s*(x+r*.7*k),y-q+r*dy*.7,z-r*.3*k)),V((s*(x-r*.2),y-q+.0,z+r*.3*k)),V((s*x,y+.05,z))]),cc,0,br)
# pele, pele escura, barriga, pata/detalhe, brilho, brilho claro, armadura, armadura clara
C={
 'lobo':[('#4fa596','#2c6e6a','#dcfaf0','#1d4648','#5dffc6','#d8fff2','#2c6e6a','#8fe8d0'),('#6d93cf','#3f609e','#f2f8ff','#2a3f70','#7fdcff','#e6faff','#b9e4ff','#f4fcff'),('#5b4a9c','#382c6c','#d6c6f7','#231a48','#d67bff','#f8e0ff','#2a2440','#a98be0'),('#f5ead6','#d9b98a','#ffffff','#9a5a1e','#ffc93a','#fff6c8','#e8a51e','#ffe08a')],
 'ave':[('#e9f7f0','#5cc7b0','#ffffff','#2a7c74','#5dffc6','#ffc23a','#2a7c74','#8fe8d0'),('#4f86d6','#2b559e','#eef6ff','#1e3464','#7fdcff','#ffc23a','#b9e4ff','#f4fcff'),('#6a48b8','#40297e','#e6d4ff','#241650','#e08aff','#ffd45a','#2a2440','#b99af0'),('#e8452a','#b02418','#ffd24a','#ffb02a','#ffe27a','#ffcf3a','#ffc93a','#fff0a0')],
 'golem':[('#8f9a90','#69756c','#b2bcae','#4f8a3a','#5dffa0','#e0ffe8','#5e9c42','#8cc858'),('#7f93b0','#566a8a','#aabcd6','#4f9ad8','#7fdcff','#e6faff','#6fc4f4','#d4f4ff'),('#4c4560','#332d46','#6a6284','#8a4ad8','#d67bff','#f8e0ff','#a85cf0','#e2b8ff'),('#f0e8da','#cfc0a8','#ffffff','#e8a51e','#ffc93a','#fff6c8','#e8a51e','#ffd968')],
 'dragao':[('#2f9e74','#1c6a56','#d4f5cf','#123f3a','#5dffc6','#e6fff4','#e8dcae','#7fe0b4'),('#4a7fd0','#2a4f96','#dcefff','#1a2f60','#7fdcff','#e6faff','#dff3ff','#9fd0ff'),('#5a3da6','#38246e','#dcc4ff','#1e1342','#e08aff','#f8e0ff','#2a2440','#a77be8'),('#e6a520','#b06a12','#fff0c0','#7a3c10','#fff0a0','#ffffff','#fff6e0','#ff8a3a')],
 'fatuo':[('#2f8dff','#1a56c8','#8fdcff','#10264f','#dffaff','#ffffff','#3a4660','#8a9cc0'),('#8a4cff','#5524c4','#cba4ff','#24104f','#f2e4ff','#ffffff','#454a66','#c4ccec'),('#ff3f52','#b8142e','#ffa06a','#3f0a18','#fff0c0','#ffffff','#2e2430','#8a6a78'),('#ff9a1a','#d8560a','#ffdc58','#5a2206','#fffbe0','#ffffff','#f0b020','#ffe48a')]}
# ------------------------------------------------ lobo
def lobo(F):
    p,e,b,d,g,gc,a,a2=C['lobo'][F]; N='esp/lobo%d_'%F; S=Malha()
    bl(S,(0,-.34,.98),(.31,.37,.37),p); bl(S,(0,.08,.97),(.245,.4,.265),p); bl(S,(0,.5,.97),(.275,.31,.31),p); curva(S,[(0,-.42,1.08),(0,-.66,1.27),(0,-.8,1.36)],[.27,.22,.17],p)
    M=Malha(); funde(M,S,.05,460,4,.05,lambda q:b if q.z<.8+.1*(q.y>.3) or (q.y<-.6 and q.z<1.05) else e if q.z>1.17 and q.y>-.45 and abs(q.x)<.17 else None)
    r=R(3)
    # juba em camadas: cresce a cada forma
    for k in range(3+min(F,2)):
        y=-.78+k*.13; z=1.33-k*.075; ra=.2+k*.028; n=9
        for i in range(n):
            w=-2.35+4.7*i/(n-1); q=(math.sin(w)*ra,y,z+math.cos(w)*ra*1.02); c=(b if abs(w)>1.65 else (p,e,p,e,p)[k]); pena(M,q,(math.sin(w)*(.62 if abs(w)<1.5 else .3),.95,math.cos(w)*.62-.16+(.25 if abs(w)>1.65 else 0)),(.3+.05*F+r.uniform(0,.06))*(1 if abs(w)<1.5 else .72),.19,c,(math.sin(w),0,math.cos(w)),.03)
    for i in range(5): pena(M,(0,-.2+i*.17,1.25-i*.012),(0,1,.42),.24+.02*F,.12,g if F else e,(0,0,1),.03,bool(F))
    for s in(-1,1): # marcas acesas no flanco
        for y,z,L in((.42,1.03,.26),(.3,.93,.2)): M.add(*casco([V((s*.272,y,z)),V((s*.262,y+L*.5,z+.075)),V((s*.262,y+L*.5,z+.03)),V((s*.24,y+L,z-.02)),V((s*.2,y+L*.5,z))]),g,0,True)
    if F==1:
        for s in(-1,1): [cris(M,(s*.2,-.4+k*.13,1.22-k*.03),(s*.75,.35,.9),L,.055,a2 if k%2 else a) for k,L in enumerate((.3,.38,.26))]
    if F>1:
        for s in(-1,1):
            for k in range(3): placaO(M,s,(.27+.03*k,-.36+.02*k,1.13-.13*k),.2-.02*k,a if k%2==0 else a2,a2)
            [cris(M,(s*.27,-.38+.1*k,1.22),(s*.8,.35,.9),.3-.04*k,.05,a2 if F==2 else a) for k in range(2)]
        gema(M,(0,-.72,1.02),.085,g,1.3)
    M.objeto(N+'corpo',(0,0,0),.12)
    # cabeca: gira no pescoco
    S=Malha(); bl(S,(0,-.95,1.44),(.225,.235,.2),p); curva(S,[(0,-1.02,1.41),(0,-1.2,1.36),(0,-1.36,1.34)],[(.165,.13),(.115,.095),(.085,.07)],p,8); [bl(S,(s*.15,-.95,1.37),(.11,.14,.12),b) for s in(-1,1)]
    H=Malha(); funde(H,S,.032,340,3,.045,lambda q:b if q.z<1.345 and q.y<-.85 else e if abs(q.x)<.062 and q.z>1.4 else None)
    varre([(0,-1.02,1.275),(0,-1.18,1.255),(0,-1.31,1.262)],[(.11,.04),(.08,.035),(.05,.026)],b,H,6,.04); bl(H,(0,-1.44,1.375),(.045,.035,.036),'#17131f',1)
    for s in(-1,1):
        H.add(*casco([V((s*.055,-1.36,1.3)),V((s*.085,-1.33,1.3)),V((s*.07,-1.37,1.29)),V((s*.07,-1.36,1.215))]),'#fffdf2',0)
        q=V((s*.135,-.9,1.58)); H.add(*casco([V((s*.05,-.95,1.6)),V((s*.215,-.91,1.52)),V((s*.13,-.82,1.55)),V((s*.2,-.84,1.95))]),p,.05); H.add(*casco([V((s*.085,-.955,1.62)),V((s*.185,-.93,1.565)),V((s*.19,-.865,1.86)),V((s*.14,-.88,1.6))]),d,.05)
        for k in range(3): pena(H,(s*.19,-.95+.05*k,1.42-.065*k),(s*.5,.85,-.2-.15*k),.2,.12,b if k else p,(s,0,.2),.025)
    olhar(H,.125,-1.135,1.465,.085,g)
    for x in((0,) if F<1 else (-.045,0,.045)): gema(H,(x,-1.135-(.01 if x==0 else 0),1.55),.03 if x==0 else .02,g,1.7)
    if F==1: cris(H,(0,-1.02,1.62),(0,-.35,1),.22,.045,a); [cris(H,(s*.08,-.98,1.62),(s*.4,-.1,1),.15,.035,a2) for s in(-1,1)]
    if F>1: # testeira e chifres
        H.add(*casco([V((s*.12,-1.03,1.6)) for s in(-1,1)]+[V((s*.05,-1.2,1.49)) for s in(-1,1)]+[V((0,-1.3,1.445)),V((0,-.92,1.67)),V((0,-1.13,1.56))]),a,.05); gema(H,(0,-1.16,1.545),.036,g,1.5)
        for s in(-1,1): curva(H,[(s*.1,-.98,1.62),(s*.2,-.85,1.76),(s*.22,-.66,1.86),(s*.16,-.5,1.98)],[.05,.042,.03,.004],a2 if F==2 else a,6)
    if F>2: [cris(H,(math.sin(w)*.02,-.8,1.72+.02),(math.sin(w),.1,math.cos(w)),.34 if i%2==0 else .24,.03,a2 if i%2 else a,True) for i,w in enumerate([-1.05,-.7,-.35,0,.35,.7,1.05])]
    H.objeto(N+'cabeca',(0,-.68,1.28))
    for n,s,y in(('fe',-1,-.42),('fd',1,-.42),('te',-1,.52),('td',1,.52)):
        tr=y>0; x=s*.185; S=Malha()
        if tr: bl(S,(x,.5,.86),(.14,.2,.24),p); curva(S,[(x,.46,.74),(x*1.05,.56,.5),(x*1.05,.62,.4),(x*1.05,.56,.2),(x*1.05,.53,.09)],[.125,.09,.07,.066,.075],p)
        else: bl(S,(x,-.42,.87),(.135,.17,.22),p); curva(S,[(x,-.42,.76),(x*1.05,-.4,.5),(x*1.05,-.43,.28),(x*1.05,-.44,.09)],[.125,.088,.07,.08],p)
        bl(S,(x*1.05,y-.07 if not tr else .46,.075),(.105,.145,.078),d)
        L=Malha(); funde(L,S,.032,190,3,.05,lambda q:d if q.z<.27 else b if (q.y>-.36 if not tr else q.y<.42) and q.z<.72 and False else None)
        yy=(y-.07 if not tr else .46)-.13; [L.add(*casco([V((x*1.05+k*.055-.014,yy,.06)),V((x*1.05+k*.055+.014,yy,.06)),V((x*1.05+k*.055,yy+.02,.09)),V((x*1.05+k*.055,yy-.065,.02))]),gc,0,F>0) for k in(-1,0,1)]
        for k in range(3): pena(L,(x*1.05+(k-1)*.03,y+.05+(.13 if tr else 0),.36),(0,.9,.3+.1*(k==1)),.17,.08,p if k==1 else e,(0,0,1),.02)
        if F>1: tubo(L,(x*1.05,y+(.05 if tr else 0),.27),(x*1.05,y+(.08 if tr else 0),.35),.095,.1,a,8); gema(L,(x*1.05+s*.1,y+.05,.31),.03,g)
        L.objeto(N+'pata_'+n,(x,.5 if tr else -.42,.9))
    nt=1 if F<3 else 3
    T=Malha()
    for t in range(nt):
        dx=0 if nt==1 else (t-1)*.42; P=[V((dx*k*.9,.72+q,1.05+z)) for k,q,z in((0,0,0),(.35,.2,.06),(.7,.42,.02),(1,.62,.1),(1.15,.78,.26))]
        S=Malha(); curva(S,P,[.07,.14,.18,.14,.03],p,8); funde(T,S,.05,150,2,.05,lambda q:b if (q-P[4]).length<.27 else None)
        for k in range(1,5):
            for i in range(6): w=i*TAU/6+k*.5; n=V((math.cos(w),0,math.sin(w))); pena(T,P[k]+n*(.06,.11,.13,.09,.02)[k],n*.4+(P[min(k+1,4)]-P[k-1]).normalized(),.25,.14,g if F and k==4 else b if k>2 else p if i%2 else e,n,.03,bool(F) and k==4)
    T.objeto(N+'rabo',(0,.7,1.05))
def placaO(M,s,c,r,cor,cor2):
    c=V(c); M.add(*casco([c+V((s*.05,-r*.9,r*.2)),c+V((s*.05,r*.9,r*.2)),c+V((s*.07,-r*.6,-r*.7)),c+V((s*.07,r*.6,-r*.7)),c+V((-s*.06,-r*.8,r*.75)),c+V((-s*.06,r*.8,r*.75)),c+V((s*.09,0,-r)),c+V((s*.1,0,0))]),cor,.05)
    M.add(*casco([c+V((s*.075,-r*.62,-r*.72)),c+V((s*.1,0,-r*1.04)),c+V((s*.075,r*.62,-r*.72)),c+V((s*.115,0,-r*.82)),c+V((s*.09,-r*.5,-r*.55)),c+V((s*.09,r*.5,-r*.55))]),cor2,.04)
# ------------------------------------------------ ave
def ave(F):
    p,e,b,d,g,bi,a,a2=C['ave'][F]; N='esp/ave%d_'%F; S=Malha(); bl(S,(0,0,0),(.17,.27,.175),p); bl(S,(0,-.13,.04),(.15,.17,.16),p); curva(S,[(0,-.2,.07),(0,-.33,.17)],[.13,.115],p); bl(S,(0,-.37,.2),(.135,.145,.13),p); curva(S,[(0,.15,0),(0,.36,.03)],[.12,.05],p)
    M=Malha(); funde(M,S,.032,420,3,.05,lambda q:b if q.z<-.02+.35*max(0,-q.y-.18) and q.y<.2 else e if q.z>.11 and q.y>-.2 else None)
    curva(M,[(0,-.47,.215),(0,-.57,.2),(0,-.62,.15),(0,-.615,.09)],[(.055,.06),(.045,.045),(.026,.026),(.004,.004)],bi,6); varre([(0,-.47,.16),(0,-.54,.14)],[(.045,.025),(.012,.01)],bi,M,6,.04)
    olhar(M,.082,-.462,.245,.04,g if F else '#ffb52a',.9,.3)
    for s in(-1,1):
        for k in range(3): pena(M,(s*(.1+.01*k),-.36+.07*k,.17-.05*k),(s*.35,.9,-.1),.16,.09,b if k%2 else p,(s,0,.1),.02)
        curva(M,[(s*.07,.02,-.15),(s*.075,.1,-.25)],[.035,.02],bi,6); [curva(M,[(s*.075+(k-1)*.025,.09,-.25),(s*.075+(k-1)*.045,.03,-.3),(s*.075+(k-1)*.05,.03,-.345)],[.018,.014,.002],bi,5) for k in range(3)]
    for k in range(3+F): L=.17+.06*F; pena(M,(0,-.4+.05*k,.31-.012*k),(0,.95,1-.24*k),L*(1-.07*k),.075,(g if F>1 else d) if k%2==0 else e,(0,0,1),.02,F>1 and k%2==0)
    # cauda em leque; longa nas formas altas
    n=5+(2 if F>1 else 0)
    for i in range(n):
        w=(i-(n-1)/2)*.17; L=(.36,.46,.62,.95)[F]*(1-.3*abs(w)); q=V((w*.18,.3,.03-.01*abs(i-n//2))); dr=V((math.sin(w),math.cos(w),-.05)); pena(M,q,dr,L,.13,e if i%2 else p,(0,0,1),.018); pena(M,q+dr*L*.62+V((0,0,.012)),dr,L*.45,.1,g if F else d,(0,0,1),.02,F>0)
        if F==3 and i%2==0: gema(M,q+dr*L*1.0+V((0,0,.03)),.055,'#ff5a2a',.5)
    if F>1: M.add(*casco([V((s*.13,-.2,.02)) for s in(-1,1)]+[V((s*.09,-.3,-.06)) for s in(-1,1)]+[V((s*.12,-.12,-.13)) for s in(-1,1)]+[V((0,-.32,.03)),V((0,-.18,-.17))]),a,.05); gema(M,(0,-.335,-.03),.045,g,1.3)
    M.objeto(N+'corpo')
    # asas: ossatura + tres fileiras de penas
    esc=(.86,1,1.12,1.3)[F]
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); E=lambda t:V((s*(.1+t*1.0)*esc,(-.02-.2*math.sin(t*2.5)+.16*t*t)*esc,.05+.12*math.sin(t*2.2)*esc))
        curva(A,[E(i/5) for i in range(6)],[.06,.06,.055,.045,.034,.012],p if F!=3 else e,7)
        np=9
        for i in range(np): t=.14+.86*i/(np-1); w=.12+1.15*t**1.6; L=(.42+.3*t-.1*max(0,t-.85)*4)*esc; dr=V((s*math.sin(w),math.cos(w),-.06)); pena(A,E(t)-V((0,0,.02)),dr,L,.17*esc,(d if F<3 else a),(0,0,1),.014); pena(A,E(t)+dr*L*.7-V((0,0,.012)),dr,L*.36,.11*esc,g if F else d,(0,0,1),.018,F>0)
        for i in range(8): t=.08+.86*i/7; w=.1+1.0*t**1.6; pena(A,E(t)+V((0,0,.005)),(s*math.sin(w),math.cos(w),-.02),(.29+.15*t)*esc,.155*esc,e,(0,0,1),.018)
        for i in range(7): t=.05+.85*i/6; w=.1+.8*t**1.5; pena(A,E(t)+V((0,0,.03)),(s*math.sin(w),math.cos(w),.04),(.19+.06*t)*esc,.14*esc,b if F!=3 else p,(0,0,1),.022)
        if F>1: q=E(.42); cris(A,q+V((0,-.02,.02)),(s*.3,-.9,.35),.14,.035,a2)
        A.objeto(N+'asa_'+nn,(s*.1*esc,0,.05))
# ------------------------------------------------ golem
def golem(F):
    p,e,b,d,g,gc,a,a2=C['golem'][F]; N='esp/golem%d_'%F; M=Malha(); P=lambda M,c,t,cor,sd=3,ct=.3,rot=(0,0,0),br=False:M.add(*pedra(c,t,sd,ct,.05,rot),cor,.08,br)
    P(M,(0,0,1.33),(.62,.4,.36),p,4,.32); P(M,(0,-.05,.92),(.4,.32,.2),e,5,.3); P(M,(0,0,.7),(.44,.33,.15),p,6,.3); P(M,(0,.24,1.55),(.45,.26,.22),e,7,.35)
    [P(M,(s*.27,-.35,1.45),(.25,.12,.18),b,8+s,.3,(-.15,0,s*.16)) for s in(-1,1)]
    # nucleo aceso
    disco(M,0,-.4,1.2,.2,'#1c1a26',.14,8) if 'disco' in globals() else P(M,(0,-.38,1.2),(.19,.08,.19),'#1c1a26',2,.3); gema(M,(0,-.46,1.2),.14,g,1.25); [gema(M,(s*.2,-.36,1.02-.1*0),.035,gc,1.4) for s in(-1,1)]
    for s in(-1,1): M.add(*casco([V((s*.2,-.44,1.27)),V((s*.42,-.42,1.38)),V((s*.42,-.42,1.33)),V((s*.2,-.44,1.22)),V((s*.3,-.36,1.3))]),g,0,True)
    r=R(8)
    if F==0:
        for x,y,z,q in((-.35,.05,1.72,.2),(.05,.25,1.78,.24),(.4,.12,1.7,.19),(.2,-.2,1.68,.12)): M.add(*bola((x,y,z),(q*1.25,q,q*.45),1,.12,3),r.choice((d,a,a2)),.1)
        curva(M,[(-.22,.25,1.78),(-.25,.27,2.0),(-.2,.27,2.2)],[.045,.035,.025],'#7a5232',6); [M.add(*bola((x,y,z),(q,q,q*.8),1,.1,2),c,.1) for x,y,z,q,c in((-.2,.27,2.32,.2,a),(-.05,.24,2.25,.13,a2),(-.33,.3,2.24,.13,d))]
        [bl(M,(x,y,z),(.04,.04,.03),'#fff2f6',1) for x,y,z in((.38,-.02,1.79),(.12,.1,1.9),(-.38,-.08,1.8))]
    else:
        L=[(0,.3,1.72,.62,0),(-.24,.28,1.66,.46,-.4),(.24,.28,1.66,.5,.4),(-.42,.2,1.55,.3,-.8),(.42,.2,1.55,.33,.8)]
        for i,(x,y,z,h,q) in enumerate(L): cris(M,(x,y,z-.1),(q,.5,1),h*(1+.18*F)*(.75 if F==3 else 1),.1,(a,a2)[i%2],F==2 and i%2==0)
    if F>1: P(M,(0,-.4,.82),(.24,.05,.1),a,3,.3); gema(M,(0,-.47,.82),.05,g); [P(M,(s*.3,-.34,.6),(.13,.05,.17),a,4,.3,(0,0,s*.2)) for s in(-1,1)]
    if F==3:
        for s in(-1,1): P(M,(s*.27,-.45,1.5),(.22,.04,.13),a,8,.3,(-.15,0,s*.16)); 
    M.objeto(N+'corpo',(0,0,0),.15)
    H=Malha(); P(H,(0,-.24,1.83),(.25,.23,.22),b,9,.3); P(H,(0,-.42,1.925),(.24,.08,.055),p,4,.3); P(H,(0,-.4,1.69),(.17,.1,.07),e,5,.3); P(H,(0,-.44,1.815),(.17,.03,.05),'#1c1a26',2,.2)
    for s in(-1,1): H.add(*casco([V((s*.035,-.5,1.775)),V((s*.035,-.5,1.83)),V((s*.155,-.485,1.865)),V((s*.155,-.485,1.78)),V((s*.09,-.44,1.82))]),g,0,True); P(H,(s*.25,-.2,1.8),(.05,.1,.1),e,6+s,.3)
    if F==0: M2=H; [M2.add(*bola((x,-.2+y,2.04),(.13,.12,.06),1,.12,4),c,.1) for x,y,c in((-.09,0,a),(.1,.05,d))]
    elif F<3: [cris(H,(x,-.2,2.0),(x*3,.1,1),h*(1+.35*(F-1)),.055,a if x else a2,F==2 and x==0) for x,h in((0,.3),(-.13,.2),(.13,.2))]
    else:
        tubo(H,(0,-.24,1.99),(0,-.24,2.08),.25,.26,a,8); [H.add(*casco([V((math.sin(w+q)*.25,-.24-math.cos(w+q)*.25,2.07)) for q in(-.36,.36)]+[V((math.sin(w)*.2,-.24-math.cos(w)*.2,2.07)),V((math.sin(w)*.3,-.24-math.cos(w)*.3,2.3))]),a2,.05) for w in[TAU*i/8 for i in range(8)]]; gema(H,(0,-.51,2.07),.05,g)
    H.objeto(N+'cabeca',(0,-.15,1.65))
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); P(A,(s*.8,0,1.5),(.27,.29,.25),p,11+s,.32); P(A,(s*.86,-.02,1.12),(.16,.17,.19),e,13+s,.3); P(A,(s*.9,-.08,.74),(.235,.25,.27),p,15+s,.3); P(A,(s*.9,-.11,.42),(.21,.22,.14),b,17+s,.3)
        for k in range(3): P(A,(s*.9+(k-1)*.13,-.27,.33),(.06,.09,.11),e,20+k,.3)
        P(A,(s*.7,-.27,.45),(.06,.08,.09),e,24,.3); gema(A,(s*1.13,-.08,.78),.075,g,1.6); [A.add(*casco([V((s*.9+x*.12,-.335,z)),V((s*.9+x*.12,-.335,z+.045)),V((s*.9-x*.12,-.335,z+.1)),V((s*.9-x*.12,-.335,z+.055)),V((s*.9,-.29,z+.05))]),g,0,True) for x,z in((1,.62),(-1,.76))]
        if F==0: [A.add(*bola((s*.8+x,y,1.73),(q,q*.9,q*.4),1,.12,5),c,.1) for x,y,q,c in((0,0,.24,a),(s*.12,-.1,.14,a2))]; curva(A,[(s*1.02,-.1,1.68),(s*1.08,-.12,1.45),(s*1.05,-.14,1.25)],[.035,.028,.01],d,5)
        elif F<3: [cris(A,(s*(.78+.1*k),.06-.08*k,1.65),(s*(.35+.5*k),.1-.2*k,1),(.44-.07*k)*(1+.25*(F-1)),.09-.01*k,(a,a2,a)[k],F==2 and k==1) for k in range(3)]; [cris(A,(s*1.08,y,.86),(s*.9,0,.7),.2*F,.05,a2) for y in(-.12,.06)]
        else: P(A,(s*.82,-.01,1.63),(.31,.32,.13),a,30,.35,(0,s*.2,0)); P(A,(s*.85,-.02,1.76),(.2,.22,.06),a2,31,.35,(0,s*.2,0)); gema(A,(s*.9,-.34,1.6),.06,g); P(A,(s*.9,-.08,.93),(.255,.27,.05),a,32,.2); P(A,(s*.9,-.1,.57),(.25,.265,.045),a,33,.2)
        A.objeto(N+'braco_'+nn,(s*.68,0,1.5),.1)
        L=Malha(); P(L,(s*.25,0,.46),(.18,.2,.2),e,40+s,.3); P(L,(s*.27,-.05,.17),(.235,.29,.17),p,42+s,.3)
        for k in range(3): P(L,(s*.27+(k-1)*.14,-.32,.08),(.06,.06,.07),b,44+k,.3)
        if F==0: L.add(*bola((s*.27,-.1,.34),(.17,.15,.05),1,.1,3),d,.1)
        if F>1: P(L,(s*.26,-.2,.46),(.12,.05,.12),a,46,.3); gema(L,(s*.26,-.27,.46),.035,g)
        L.objeto(N+'perna_'+nn,(s*.25,0,.62),.15)
# ------------------------------------------------ dragao (voando: origem no peito)
def dragao(F):
    p,e,b,d,g,gc,a,a2=C['dragao'][F]; N='esp/dragao%d_'%F; S=Malha(); bl(S,(0,-.2,0),(.4,.52,.42),p); bl(S,(0,.4,-.03),(.33,.52,.34),p); bl(S,(0,.85,.0),(.27,.36,.27),p); curva(S,[(0,-.45,.12),(0,-.85,.38)],[.32,.23],p)
    [ (bl(S,(s*.27,-.3,-.12),(.19,.25,.27),p),bl(S,(s*.27,.75,-.08),(.2,.3,.27),p)) for s in(-1,1)]
    M=Malha(); funde(M,S,.06,620,4,.05,lambda q:b if abs(q.x)<.2 and q.z<-.1+.75*max(0,-q.y-.4) else e if q.z>.24+.6*max(0,-q.y-.4) and abs(q.x)<.2 else None)
    for i in range(6): y=-.55+i*.24; z=[-.27,-.36,-.38,-.36,-.33,-.29][i]; M.add(*casco([V((x,y-.13,z+.04)) for x in(-.18,.18)]+[V((x,y+.12,z+.03)) for x in(-.17,.17)]+[V((0,y-.1,z-.05)),V((0,y+.12,z+.0)),V((0,y,z+.12))]),b,.05)
    for i in range(7): y=-.72+i*.27; z=.62-.5*min(1,(y+.75)*1.3)+(.0 if y<0 else .05); z=[.56,.45,.42,.38,.34,.32,.27][i]; cris(M,(0,y,z-.05),(0,.75,1),(.24+.05*F)*(1-.05*i),.065,(a2 if i%2 else a) if F else a2,False)
    for s in(-1,1):
        for y,k in((-.3,1),(.75,1.1)): # patas recolhidas
            curva(M,[(s*.33,y,-.2),(s*.4,y-.16*k,-.42),(s*.38,y+.06,-.58),(s*.37,y+.02,-.7)],[.14*k,.11,.075,.08],p,7); bl(M,(s*.37,y-.04,-.72),(.1,.13,.07),d,1); [curva(M,[(s*.37+t*.06,y-.12,-.72),(s*.37+t*.075,y-.22,-.75),(s*.37+t*.075,y-.24,-.83)],[.03,.024,.003],a,5) for t in(-1,0,1)]
        for k in range(3): M.add(*casco([V((s*.365,-.02+k*.17,.12)),V((s*.35,.05+k*.17,.2)),V((s*.35,.05+k*.17,.13)),V((s*.33,.14+k*.17,.05)),V((s*.25,.05+k*.17,.12))]),g,0,True)
        if F>1: placaO(M,s,(.4,-.32,.16),.27,a if F==2 else a2,a2 if F==2 else a); placaO(M,s,(.42,.72,.12),.24,a if F==2 else a2,a2 if F==2 else a)
    if F>1: gema(M,(0,-.8,-.0),.11,g,1.2)
    M.objeto(N+'corpo',(0,0,0),.1)
    H=Malha(); S=Malha(); curva(S,[(0,-.78,.33),(0,-1.02,.58),(0,-1.2,.82),(0,-1.4,.93)],[.235,.2,.18,.19],p,9); bl(S,(0,-1.5,.96),(.25,.27,.2),p); curva(S,[(0,-1.58,.95),(0,-1.82,.9),(0,-2.06,.88)],[(.2,.15),(.16,.115),(.125,.09)],p,8); [bl(S,(s*.16,-1.62,1.05),(.08,.14,.07),p) for s in(-1,1)]; [bl(S,(s*.07,-2.07,.95),(.05,.07,.04),p) for s in(-1,1)]
    funde(H,S,.045,520,3,.05,lambda q:b if q.y>-1.42 and q.y<.78-1.35*q.z-.0*q.x and abs(q.x)<.13 and q.z<.85 else e if q.z>1.07 and abs(q.x)<.1 else None)
    varre([(0,-1.45,.8),(0,-1.68,.72),(0,-1.98,.725)],[(.17,.06),(.135,.05),(.09,.035)],b if F!=2 else e,H,7,.04); H.add(*casco([V((x,-1.6,.8)) for x in(-.1,.1)]+[V((x,-2.0,.79)) for x in(-.07,.07)]+[V((x,-1.8,.765)) for x in(-.09,.09)]),'#c8283c',.05)
    for s in(-1,1):
        for y,L in((-2.05,.1),(-1.93,.06),(-1.82,.06),(-1.71,.05)): x=s*(.1 if y<-2 else .125); H.add(*casco([V((x-.022,y,.83)),V((x+.022,y,.83)),V((x,y-.025,.83)),V((x,y+.025,.83)),V((x*.97,y,.83-L))]),'#fffbe8',0)
        curva(H,[(s*.13,-1.42,1.1),(s*.24,-1.2,1.24),(s*.3,-.95,1.28),(s*.28,-.72,1.4)] if F<3 else [(s*.13,-1.42,1.1),(s*.27,-1.22,1.28),(s*.36,-.98,1.42),(s*.3,-.78,1.66)],[.075,.062,.042,.004],a,7); curva(H,[(s*.2,-1.4,.92),(s*.33,-1.22,.92),(s*.38,-1.04,.98)],[.05,.035,.003],a,6)
        [pena(H,(s*.2,-1.38+.05*k,.88-.07*k),(s*.75,.75,-.1-.2*k),.24+.03*F,.12,a2 if k%2 else e,(s*.5,0,.8),.02) for k in range(3)]; bl(H,(s*.07,-2.125,.965),(.018,.016,.016),'#1a1020',1)
    olhar(H,.17,-1.76,1.005,.1,g,.75,.45)
    [cris(H,(0,-1.32+.17*k,1.13-.17*k),(0,.8,.8),.2+.03*F,.05,a2 if k%2 else a) for k in range(3)]
    if F>1: H.add(*casco([V((s*.1,-1.62,1.13)) for s in(-1,1)]+[V((s*.05,-1.95,1.0)) for s in(-1,1)]+[V((0,-1.45,1.2)),V((0,-2.02,1.0)),V((0,-1.75,1.12))]),a if F==2 else a2,.05); gema(H,(0,-1.66,1.17),.055,g,1.4)
    if F>2: [curva(H,[(s*.1,-1.96,.84),(s*.28,-2.05,.78),(s*.42,-1.9,.86),(s*.52,-1.7,.8)],[.02,.017,.013,.002],a,5) for s in(-1,1)]
    H.objeto(N+'cabeca',(0,-.75,.32))
    # asas: tres dedos com membrana
    esc=(1,1.06,1.14,1.26)[F]
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); X=lambda x,y,z:V((s*(.24+(x-.24)*esc),y*esc,z*esc)); o=X(.24,-.15,.25); c=X(.95,-.35,.85); u=X(1.35,-.5,1.05); pts=[X(2.65,.0,1.15),X(2.35,.75,.72),X(1.6,1.15,.42),X(.8,1.1,.25)]
        curva(A,[o,(o+c)/2+V((0,0,.05)),c,u],[.11,.085,.075,.06],p,7); [curva(A,[u if i<2 else c,(q+(u if i<2 else c))/2+V((0,0,.1)),q],[.05,.036,.008],p,6) for i,q in enumerate(pts)]; cris(A,u,(s*.2,-.7,.7),.24,.045,a)
        def mem(k,q0,q1,q2,c1):
            n=5; g0=[]
            for i in range(n+1):
                t=i/n; P0=k.lerp(q0,t)+V((0,0,.1*math.sin(t*math.pi))); P1=k.lerp(q1,t)+V((0,0,.1*math.sin(t*math.pi))); m=(P0+P1)/2-V((0,0,.07*t)); m=m.lerp(k,.05*t*t); g0.append((P0,m,P1))
            vs=[v for q in g0 for v in q]; fs=[(3*i+j,3*i+j+1,3*i+j+4,3*i+j+3) for i in range(n) for j in(0,1)]
            for i,f in enumerate(fs):
                t=(i//2)/n; cc=c1 if t<.75 or not F else g
                M0=[vs[z] for z in f]; A.add(M0,[(0,1,2,3)],cc,.06,bool(F) and t>=.75); A.add([v-V((0,0,.012)) for v in M0],[(3,2,1,0)],cc,.06,bool(F) and t>=.75)
        cm=a2 if F in(0,1) else ('#8a4fe0' if F==2 else '#e8502a'); mem(u,pts[0],pts[1],None,cm); mem(c.lerp(u,.6),pts[1],pts[2],None,cm); mem(c,pts[2],pts[3],None,cm); mem(o.lerp(c,.4),pts[3],X(.25,.75,.12),None,cm)
        A.objeto(N+'asa_'+nn,tuple(o))
    T=Malha(); P=[(0,1.0,.0),(0,1.4,-.06),(0,1.85,-.03),(0,2.3,.1),(0,2.7,.32)]; curva(T,P,[.21,.165,.12,.08,.035],p,9)
    [cris(T,V(P[i])+V((0,.1,(.15,.13,.1,.07)[i])),(0,.8,1),.2-.02*i,.05,a2 if i%2 else (a if F else a2)) for i in range(4)]; [M0 for M0 in ()]
    [pena(T,(0,2.62,.28),(s*.75,.8,.45),.42+.05*F,.24,g if F else a2,(0,-.4,1),.03,F>0) for s in(-1,1)]; pena(T,(0,2.64,.3),(0,.85,.55),.5+.06*F,.2,a2,(1,0,0),.04)
    T.objeto(N+'rabo',(0,.95,0))
# ------------------------------------------------ fogo-fatuo: um geniozinho de chama
def fatuo(F):
    p,e,b,d,g,gc,a,a2=C['fatuo'][F]; N='esp/fatuo%d_'%F; M=Malha()
    S=Malha(); bl(S,(0,0,0),(.33,.3,.31),p); curva(S,[(0,.02,-.12),(.02,.06,-.4),(-.03,.12,-.62),(.05,.2,-.82)],[.26,.17,.09,.012],p,8); funde(M,S,.045,360,3,.07,lambda q:b if (q.x*q.x+(q.z+.03)**2<.052 and q.y<-.05) else e if q.z<-.45 else None); 
    # rosto
    for s in(-1,1): bl(M,(s*.125,-.268,.045),(.062,.035,.085),d,2,False,0); bl(M,(s*.108,-.3,.085),(.024,.014,.03),'#ffffff',1,True,0); bl(M,(s*.215,-.235,-.055),(.042,.02,.026),'#ff9ab8' if F!=2 else '#ffd0a0',1,True,0)
    bc=arvore((M.v,M.f)); boca(M,bc,0,-.075,.062,.062)
    if F>1: # sobrancelha brava
        for s in(-1,1): M.add(*casco([V((s*.055,-.3,.115)),V((s*.055,-.3,.15)),V((s*.2,-.25,.2)),V((s*.2,-.25,.165)),V((s*.12,-.25,.15))]),d,0)
    M.g=[x or (i%1==0 and False) for i,x in enumerate(M.g)]
    if F: # colar com pedra
        n=10; [M.add(*pedra((math.sin(w)*.265,.03-math.cos(w)*.25,-.235),(.09,.045,.045),3,.25,0,(0,0,w)),a if i%2 else a2,.05) for i,w in enumerate([TAU*i/n for i in range(n)])]; gema(M,(0,-.27,-.255),.065,p if F<3 else '#ff5a2a',1.2); gema(M,(0,-.3,-.255),.03,g,1.2)
    M.objeto(N+'corpo')
    # labaredas da cabeca, tres camadas
    H=Malha(); r=R(4+F)
    def lab(w,q,h,c,br,k=1): x,y=math.sin(w)*q,-math.cos(w)*q*.85+.02; curva(H,[(x,y,.12),(x*1.25,y*1.2+.02,.12+h*.35),(x*1.05,y+.09,.12+h*.7),(x*.75+.03*math.sin(w*3),y+.2,.12+h)],[(.13*k,.1*k),(.125*k,.1*k),(.075*k,.065*k),(.004,.004)],c,7,br,.08)
    n=8+F
    for i in range(n): w=TAU*i/n; lab(w,.21,(.36 if i%2 else .5)*(1+.12*F)*(1-.35*max(0,math.cos(w))),e if i%2 else p,False)
    for i in range(6): w=TAU*i/6+.3; lab(w,.12,(.62 if i%2 else .74)*(1+.13*F)*(1-.2*max(0,math.cos(w))),p if i%2 else b,not i%2,.85)
    lab(0,.02,.85+.14*F,b,True,.9); lab(.0,.17,.24,gc if F<2 else g,True,.5)
    if F==2: [curva(H,[(s*.2,-.08,.2),(s*.36,-.1,.34),(s*.4,-.1,.52),(s*.32,-.14,.68)],[.07,.055,.036,.004],d,7) for s in(-1,1)]
    if F==3: # coroa
        n=9; [H.add(*casco([V((math.sin(w+q)*z2,-math.cos(w+q)*z2*.92,.19+dz)) for q in(-.36,.36) for z2,dz in((.29,0),(.3,.1),(.26,0),(.27,.1))]+[V((math.sin(w)*.32,-math.cos(w)*.3,.42 if i%2==0 else .34))]),a if i%2 else a2,.05) for i,w in enumerate([TAU*i/n for i in range(n)])]; gema(H,(0,-.31,.27),.05,'#ff4a3a',1.3)
    H.objeto(N+'chama',(0,.02,.1))
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); curva(A,[(s*.3,-.02,-.1),(s*.44,-.05,-.17),(s*.52,-.13,-.1)],[.05,.065,.075],p,7); bl(A,(s*.54,-.16,-.06),(.085,.08,.08),b,1); [curva(A,[(s*.54+k*.035,-.19,-.02),(s*.55+k*.05,-.2,.06),(s*.55+k*.045,-.17,.1)],[.028,.022,.003],p,5) for k in(-1,0,1)]
        if F: tubo(A,(s*.42,-.04,-.165),(s*.49,-.1,-.13),.078,.085,a2,8)
        if F>1: [curva(A,[(s*.55+math.sin(w)*.03,-.17-math.cos(w)*.03,.02),(s*.55+math.sin(w)*.06,-.17-math.cos(w)*.05,.14),(s*.55,-.15,.3)],[.05,.045,.003],b if w else g,6,True) for w in(0,2.1,4.2)]
        A.objeto(N+'braco_'+nn,(s*.28,-.02,-.1))
    if F: # chaminhas que orbitam
        O=Malha(); n=1+F
        for i in range(n): w=TAU*i/n; c=V((math.sin(w)*.85,-math.cos(w)*.85,0)); bl(O,c,(.085,.085,.08),p,1); curva(O,[c+V((0,0,.02)),c+V((0,.0,.12)),c+V((.02,0,.26))],[.075,.055,.003],b,6,True); bl(O,c+V((math.sin(w)*.05,-math.cos(w)*.05,.01)),(.045,.045,.045),g,1,True)
        O.objeto(N+'orbita')
    if F==3:
        O=Malha(); [O.add(*casco([V((math.sin(w+q)*.66,.28,math.cos(w+q)*.66+.1)) for q in(-.1,.1)]+[V((math.sin(w)*L,.28,math.cos(w)*L+.1)),V((math.sin(w)*.7,.25,math.cos(w)*.7+.1)),V((math.sin(w)*.7,.31,math.cos(w)*.7+.1))]),a2 if i%2 else a,.05,bool(i%2)) for i,(w,L) in enumerate([(TAU*i/16,.98 if i%2==0 else .84) for i in range(16)])]
        n=20; [O.add(*pedra((math.sin(w)*.6,.28,math.cos(w)*.6+.1),(.1,.03,.035),3,.2,0,(0,w,0)),a,.05) for w in[TAU*i/n for i in range(n)]]; O.objeto(N+'sol',(0,.28,.1))
# ------------------------------------------------ bau do chefe: ebano com ouro, garras, coroa de chifres e gema
def bau():
    MA,MB,OU,OC,GE='#4a2440','#341830','#e8a51e','#ffd968','#ff3f6a'; B=lambda M,c,t,cor,ct=.1,br=False:M.add(*pedra(c,t,3,ct,0),cor,.06,br)
    M=Malha(); B(M,(0,0,.1),(.8,.56,.08),OU); 
    for x in(-.76,.76): B(M,(x,0,.36),(.05,.5,.26),MA)
    for y in(-.52,.52): [B(M,(0,y,.2+k*.15),(.76,.045,.072),MA if k%2 else MB,.2) for k in range(4)]
    B(M,(0,0,.14),(.72,.48,.04),MB); [B(M,(sx*.76,sy*.52,.38),(.085,.075,.3),OU,.25) for sx in(-1,1) for sy in(-1,1)]; B(M,(0,-.53,.63),(.8,.05,.045),OU,.2); B(M,(0,.53,.63),(.8,.05,.045),OU,.2); [B(M,(s*.77,0,.63),(.05,.5,.045),OU,.2) for s in(-1,1)]
    for sx in(-1,1):
        for sy in(-1,1): bl(M,(sx*.78,sy*.56,.08),(.15,.15,.12),OC,1); [curva(M,[(sx*.78+k*.07,sy*.64,.08),(sx*.78+k*.09,sy*.75,.06),(sx*.78+k*.09,sy*.79,.0)],[.04,.032,.003],OC,5) for k in(-1,0,1)]
        [curva(M,[(sx*.82,-.2,.45),(sx*.95,-.12,.34),(sx*.95,.12,.34),(sx*.82,.2,.45)],[.035]*4,OC,6)]
    for s in(-1,1): placa(M,[(s*.2,.2),(s*.42,.28),(s*.56,.2),(s*.5,.4),(s*.56,.55),(s*.36,.46),(s*.2,.55)],-.575,.03,OU,.05)
    # monte de ouro
    r=R(5); M.add(*casco([V((math.sin(a)*.66,math.cos(a)*.42,.5)) for a in[TAU*i/12 for i in range(12)]]+[V((math.sin(a)*.4,math.cos(a)*.25,.68)) for a in[TAU*i/9 for i in range(9)]]+[V((.05,0,.75))]),OU,.12)
    for i in range(34): a=r.uniform(0,TAU); q=r.uniform(0,.6); x,y=math.sin(a)*q,math.cos(a)*q*.62; M.add(*pedra((x,y,.74-q*.32),(.075,.075,.018),i,.45,0,(r.uniform(-.6,.6),r.uniform(-.6,.6),0)),OC if i%3 else '#fff0a8',.08)
    for x,y,c in((-.3,-.18,'#59d4ff'),(.32,-.1,GE),(.05,.15,'#7dff8a')): gema(M,(x,y,.72),.085,c,1.1)
    M.objeto('bau/chefe',(0,0,0),.1)
    T=Malha(); n=8; arc=[(-math.cos(math.pi*i/n)*.55,.66+math.sin(math.pi*i/n)*.42) for i in range(n+1)]
    def faixa(x0,x1,k,cor,c2=None):
        for i in range(n): (y0,z0),(y1,z1)=arc[i],arc[i+1]; g=lambda y,z,q:(y*q,.66+(z-.66)*q); a0,a1,b0,b1=g(y0,z0,k),g(y1,z1,k),g(y0,z0,.86),g(y1,z1,.86); T.add(*casco([V((x,*p)) for x in(x0,x1) for p in(a0,a1,b0,b1)]),c2 if c2 and i%2 else cor,.06)
    faixa(-.77,.77,1,MA,MB); [faixa(x-.07,x+.07,1.08,OU) for x in(-.76,-.34,.34,.76)]
    for s in(-1,1): T.add(*casco([V((s*x,y*.9,.66+(z-.66)*.9)) for y,z in arc for x in(.72,.79)]),MB,.05)
    B(T,(0,-.55,.7),(.8,.05,.045),OU,.2)
    # fecho: caveira de chifres com gema
    T.add(*casco([V((s*.15,-.6,.84)) for s in(-1,1)]+[V((s*.17,-.62,.7)) for s in(-1,1)]+[V((s*.08,-.62,.5)) for s in(-1,1)]+[V((s*.1,-.52,.9)) for s in(-1,1)]+[V((0,-.67,.72)),V((0,-.5,.5))]),OC,.04)
    for s in(-1,1): T.add(*casco([V((s*.04,-.68,.69)),V((s*.12,-.65,.74)),V((s*.12,-.645,.66)),V((s*.06,-.67,.64)),V((s*.08,-.6,.68))]),'#2a1020',0); curva(T,[(s*.13,-.57,.84),(s*.28,-.58,.92),(s*.38,-.56,1.06),(s*.34,-.54,1.22)],[.055,.045,.03,.004],OC,7)
    gema(T,(0,-.665,.83),.075,GE,1.35); [gema(T,(x,-.0,1.13),.06,GE if x==0 else '#59d4ff',1.2) for x in(-.55,0,.55)]
    T.objeto('bau/chefe_tampa',(0,.55,.66),.05)
if len(sys.argv)>1:
    import mathutils; t=sys.argv[1]; W={'lobo':3,'ave':2.8,'golem':2.9,'dragao':5.6,'fatuo':2.4,'bau':2.2}[t]; fr=len(sys.argv)>2
    for F in range(4):
        antes=set(bpy.data.objects); globals()[t](*([] if t=='bau' else [F])); bpy.context.view_layer.update()
        for o in set(bpy.data.objects)-antes: m=Matrix.Translation((F*W,0,0))@Matrix.Rotation(-.75 if not fr else 0,4,'Z'); o.matrix_world=m@o.matrix_world
        print(F,sum(len(q.vertices)-2 for o in set(bpy.data.objects)-antes for q in o.data.polygons))
    s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=4*W; co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co; d=mathutils.Vector((0,.8,-.5)).normalized(); al=mathutils.Vector((1.5*W,0,{'lobo':1,'ave':0,'golem':1.15,'dragao':.3,'fatuo':.1,'bau':.6}[t])); co.location=al-d*40; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    s.render.engine='BLENDER_WORKBENCH'; sh=s.display.shading; sh.light='STUDIO'; sh.color_type='VERTEX'; sh.show_cavity=True; s.display.render_aa='8'; s.view_settings.view_transform='Standard'; s.render.resolution_x=2000; s.render.resolution_y=620; s.render.film_transparent=False; s.render.filepath=f'/tmp/esp_{t}.png'; bpy.ops.render.render(write_still=True)
else:
    for F in range(4): [f(F) for f in(lobo,ave,golem,dragao,fatuo)]
    bau()
    bpy.ops.export_scene.gltf(filepath='/home/claude/web/raw/esp.glb',export_format='GLB',export_yup=True,export_apply=True,export_normals=False,export_texcoords=False,export_vertex_color='ACTIVE',export_animations=False)
    print('OBJ',len(bpy.data.objects),'TRI',sum(len(q.vertices)-2 for o in bpy.data.objects for q in o.data.polygons))
