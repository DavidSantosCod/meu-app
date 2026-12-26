# v3: armas (9 formas x 6 estilos), sets (5 estilos x 3 classes), cenarios de 4 temas, chefe solar, monstros novos, NPCs e objetos.
# Usa as ferramentas de monstros.py. Rodar: python3 blender/v3.py
import sys,os
src=open('/home/claude/web/blender/monstros.py').read(); exec(src[:src.index('for f in(mureta,')])
R=random.Random; TAU=2*math.pi
EST={ # paleta de cada estilo
 'base':  dict(m='#c9d3de',m2='#97a5b5',c='#7a4a28',o='#d9a441',g='#3fa7f5',t='#b8423a',t2='#8d2f2c'),
 'gosma': dict(m='#b06be8',m2='#8438c9',c='#4a2470',o='#ffb91f',g='#59d4ff',t='#6a2fb0',t2='#4a1f85'),
 'bosque':dict(m='#a9793f',m2='#7a5226',c='#5a3a1c',o='#8fbf3a',g='#c9ff5a',t='#3f7d2c',t2='#2c5c20'),
 'magma': dict(m='#5f474b',m2='#463539',c='#2e2226',o='#ff7a10',g='#ffc21c',t='#8a2414',t2='#5c160e'),
 'espectro':dict(m='#ecd3a0',m2='#c9a873',c='#2f1a5c',o='#6a3cc0',g='#3fe6ff',t='#3a2278',t2='#24134f'),
 'dragao':dict(m='#b3242c',m2='#7d1620',c='#1f2a1c',o='#e8b53a',g='#7dff5a',t='#1f5a34',t2='#123a22'),
 'astral':dict(m='#5a6fe8',m2='#2f3aa0',c='#141433',o='#f0f4ff',g='#ff9af0',t='#23236a',t2='#141445'),
 'solar': dict(m='#ffd04a',m2='#e09a1c',c='#fff1cf',o='#2e6fd0',g='#fff6b8',t='#f7ead0',t2='#d8b878')}
def tubo(M,p0,p1,r0,r1,cor,n=8,var=.05,br=False,rnd=0):
    p0,p1=V(p0),V(p1); d=(p1-p0).normalized(); a=d.cross(V((0,0,1))); a=a.normalized() if a.length>.05 else V((1,0,0)); b=d.cross(a)
    vs=[p0+(a*math.cos(TAU*(i+rnd)/n)+b*math.sin(TAU*(i+rnd)/n))*r0 for i in range(n)]+[p1+(a*math.cos(TAU*(i+rnd)/n)+b*math.sin(TAU*(i+rnd)/n))*r1 for i in range(n)]
    fs=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(reversed(range(n))),tuple(range(n,2*n))]
    # orienta para fora
    c=(p0+p1)/2; f=fs[0]; nn=(vs[f[1]]-vs[f[0]]).cross(vs[f[2]]-vs[f[0]])
    if nn.dot(vs[f[0]]-c)<0: fs=[tuple(reversed(q)) for q in fs]
    M.add(vs,fs,cor,var,br)
def gema(M,c,r,cor,h=1.5,br=True): c=V(c); M.add(*casco([c+V((r,0,0)),c-V((r,0,0)),c+V((0,r,0)),c-V((0,r,0)),c+V((0,0,r*h)),c-V((0,0,r*h))]),cor,.14,br)
def placa(M,pts,y,e,cor,var=.05,br=False,bis=0):
    """Extrusao de um contorno XZ (qualquer forma), espessura e, com bisel no fio."""
    from mathutils.geometry import tessellate_polygon
    P=[V((x,z,0)) for x,z in pts]; T=tessellate_polygon([P]); n=len(pts); cx=sum(p[0] for p in pts)/n; cz=sum(p[1] for p in pts)/n
    s=1-bis; F=[V((cx+(x-cx)*s,y-e/2,cz+(z-cz)*s)) for x,z in pts]; B=[V((cx+(x-cx)*s,y+e/2,cz+(z-cz)*s)) for x,z in pts]; Q=[V((x,y,z)) for x,z in pts]
    area=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n)); ccw=area>0
    def tri(t,front): # normal -Y na frente
        a,b,c=t; k=(P[b]-P[a]).cross(P[c]-P[a]).z>0; return (a,b,c) if k==front else (a,c,b)
    fs=[tri(t,True) for t in T]+[tuple(n+i for i in tri(t,False)) for t in T]
    for i in range(n):
        j=(i+1)%n; q1=(i,2*n+i,2*n+j,j); q2=(n+j,2*n+j,2*n+i,n+i); fs+= [q1,q2] if ccw else [q1[::-1],q2[::-1]]
    M.add(F+B+Q,fs,cor,var,br)
def esp(M,cor,*a,**k): pass
# ---------------------------------------------------------------- ARMAS (empunhadura na origem, comprimento em +Z)
def cabo(M,e,z0,z1,r=.034): p=EST[e]; tubo(M,(0,0,z0),(0,0,z1),r,r,p['c'],7); 
def orna(M,e,z,k=1):
    p=EST[e]
    if e=='gosma': gema(M,(0,0,z),.06*k,p['g']); [tubo(M,(s*.1*k,0,z),(s*.12*k,0,z-.12*k),.035*k,.008,p['m'],6) for s in(-1,1)]
    elif e=='bosque': [petala(M,(s*.03*k,0,z),(s*.9,0,.5),.2*k,.12*k,'#6fae2c' if s>0 else '#8fbf3a',0) for s in(-1,1)]; gema(M,(0,-.03,z),.045*k,p['g'])
    elif e=='magma': gema(M,(0,0,z),.06*k,p['g']); [varre([(s*.05*k,0,z),(s*.15*k,0,z+.03),(s*.19*k,0,z+.13*k)],[(.04*k,.04*k),(.035*k,.035*k),(.004,.004)],p['m'],M,5,.1) for s in(-1,1)]
    elif e=='espectro': gema(M,(0,0,z),.055*k,p['g']); [varre([(s*.04*k,0,z),(s*.16*k,0,z-.02),(s*.21*k,0,z+.1*k)],[(.03*k,.03*k),(.026*k,.026*k),(.003,.003)],p['m'],M,5,.06) for s in(-1,1)]
    elif e=='dragao': gema(M,(0,0,z),.065*k,p['g']); [varre([(s*.04*k,0,z),(s*.17*k,0,z+.05),(s*.24*k,0,z-.04*k),(s*.3*k,0,z-.16*k)],[(.045*k,.045*k),(.05*k,.05*k),(.035*k,.035*k),(.004,.004)],p['m'],M,5,.1) for s in(-1,1)]
    elif e=='astral': gema(M,(0,0,z),.07*k,p['g']); [gema(M,(math.sin(a)*.16*k,0,z+math.cos(a)*.16*k),.03*k,p['o'] if i%2 else p['g'],1.6) for i,a in enumerate([TAU*i/6 for i in range(6)])]
    elif e=='solar': gema(M,(0,0,z),.06*k,p['g']); [M.add(*casco([V((math.sin(a)*.08*k,dy,z+math.cos(a)*.08*k)) for dy in(-.015,.015)]+[V((math.sin(a+.2)*.09*k,0,z+math.cos(a+.2)*.09*k)),V((math.sin(a+.1)*.17*k,0,z+math.cos(a+.1)*.17*k))]),p['m'],.06) for a in[TAU*i/8 for i in range(8)]]
    else: gema(M,(0,0,z),.045*k,p['g'])
def espada(e):
    p=EST[e]; M=Malha(); cabo(M,e,-.13,.12); M.add(*bola((0,0,-.16),(.055,.055,.055),1),p['o'],.05)
    if e in('base','solar'): placa(M,[(-.2,.13),(-.17,.19),(0,.17),(.17,.19),(.2,.13),(0,.1)],0,.08,p['o'],bis=.05)
    orna(M,e,.15,.95)
    L=1.12
    if e=='base': c=[(-.075,.18),(-.085,.95),(0,L+.05),(.085,.95),(.075,.18)]
    elif e=='gosma': c=[(-.08,.2),(-.12,.45),(-.08,.62),(-.125,.85),(-.05,1.05),(.03,1.22),(.07,1.02),(.13,.8),(.08,.6),(.12,.42),(.08,.2)]
    elif e=='bosque': c=[(-.06,.2),(-.13,.42),(-.1,.5),(-.14,.7),(-.1,.78),(-.09,.95),(0,1.2),(.09,.95),(.1,.78),(.14,.7),(.1,.5),(.13,.42),(.06,.2)]
    elif e=='magma': c=[(-.1,.2),(-.15,.4),(-.1,.46),(-.17,.72),(-.11,.78),(-.14,1.0),(.02,1.22),(.16,1.0),(.12,.78),(.18,.66),(.12,.5),(.15,.36),(.1,.2)]
    elif e=='espectro': c=[(-.06,.2),(-.07,.55),(-.02,.85),(.1,1.08),(.3,1.24),(.2,1.0),(.13,.75),(.09,.5),(.07,.2)]
    elif e=='dragao': c=[(-.09,.2),(-.13,.38),(-.2,.44),(-.13,.52),(-.15,.7),(-.22,.77),(-.13,.84),(-.1,1.02),(.04,1.34),(.1,1.0),(.12,.7),(.09,.2)]
    elif e=='astral': c=[(-.05,.2),(-.16,.34),(-.06,.5),(-.1,.85),(0,1.42),(.1,.85),(.06,.5),(.16,.34),(.05,.2)]
    else: c=[(-.09,.2),(-.07,.4),(-.12,.86),(0,1.26),(.12,.86),(.07,.4),(.09,.2)]
    placa(M,c,0,.05,p['m'],.07,bis=.28 if e!='espectro' else .1)
    if e!='base': placa(M,[(x*.34,.25+(z-.2)*.78) for x,z in c],0,.062,p['g'],.08,True)
    else: placa(M,[(-.018,.2),(-.012,.88),(.012,.88),(.018,.2)],0,.058,p['m2'])
    M.objeto(f'arma/espada_{e}')
def machado(e):
    p=EST[e]; M=Malha(); tubo(M,(0,0,-.38),(0,0,.95),.036,.042,p['c'],7); M.add(*bola((0,0,-.4),(.055,.055,.05),1),p['o']); [tubo(M,(0,0,z),(0,0,z+.05),.05,.05,p['o'],7) for z in(-.12,.5)]
    k={'base':1,'gosma':1,'bosque':.95,'magma':1.18,'espectro':1.05,'solar':1.05,'dragao':1.22,'astral':1.12}[e]
    for s in((1,-1) if e in('magma','solar','base','astral') else (1,)):
        a=[(s*.03,.62),(s*.16,.66),(s*.33*k,.5),(s*.43*k,.62),(s*.46*k,.78),(s*.43*k,.94),(s*.33*k,1.05),(s*.16,.9),(s*.03,.93)]
        if s<0 and e=='base': a=[(-.03,.68),(-.2,.78),(-.03,.88)]
        placa(M,a,0,.075,p['m'],.08,bis=.16)
        if e!='base' : placa(M,[(s*.37*k,.58),(s*.45*k,.64),(s*.485*k,.78),(s*.45*k,.92),(s*.37*k,1.0),(s*.40*k,.78)],0,.04,p['g'],.08,True)
    if e in('gosma','bosque','espectro','dragao'): placa(M,[(-.03,.66),(-.26,.78),(-.03,.9)],0,.06,p['m2'],.08,bis=.1)
    tubo(M,(0,0,.6),(0,0,.96),.06,.06,p['m2'],8); orna(M,e,1.02,.8); M.objeto(f'arma/machado_{e}')
def martelo(e):
    p=EST[e]; M=Malha(); tubo(M,(0,0,-.36),(0,0,.82),.036,.042,p['c'],7); M.add(*bola((0,0,-.38),(.055,.055,.05),1),p['o']); [tubo(M,(0,0,z),(0,0,z+.05),.05,.05,p['o'],7) for z in(-.12,.5)]
    if e=='bosque':
        tubo(M,(0,0,.66),(0,0,.86),.10,.12,'#f1d3a0',9); ch=torno([(.11,.80),(.30,.80),(.33,.88),(.27,1.0),(.15,1.10),(.02,1.13)],11,True,.02); M.add(*ch,'#e03533',.07); pintas(M,arvore(ch),(0,0,.86),[(0,.35,.07),(-1.2,.5,.075),(1.3,.4,.07),(2.6,.5,.07),(-2.5,.3,.065),(0,1.2,.07)])
    else:
        w=.30 if e!='magma' else .34; 
        if e=='magma': M.add(*pedra((0,0,.88),(w*.93,.145,.15),4,.25,.03),p['o'],.1,True); [M.add(*pedra((x,y,z),(.105,.10,.10),6+i,.3,.06),p['m'],.12) for i,(x,y,z) in enumerate([(sx*.24,sy*.1,.88+sz*.095) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]+[(0,sy*.12,.88) for sy in(-1,1)])]
        else: M.add(*pedra((0,0,.88),(w,.15,.15),5,.2,.0),p['m'],.07); [M.add(*pedra((s*w*.93,0,.88),(.06,.175,.175),8,.25,.0),p['o'] if e!='gosma' else p['m2'],.06) for s in(-1,1)]
        if e in('gosma','solar','espectro','dragao','astral'): [gema(M,(0,s*.16,.88),.075,p['g']) for s in(-1,1)]
        orna(M,e,1.06,.8)
    M.objeto(f'arma/martelo_{e}')
def arcov(e,longo=0):
    p=EST[e]; M=Malha(); k=1.22 if longo else 1; meia=[(0,0),(.16,.0),(.33,.055),(.50,.17),(.64,.285),(.735,.335),(.80,.30),(.835,.235)]
    if longo: meia=[(0,0),(.2,.01),(.42,.05),(.62,.13),(.76,.235),(.86,.33),(.93,.31),(.96,.22)]
    pts=[(0,y,-z) for z,y in meia[::-1]]+[(0,y,z) for z,y in meia[1:]]; w=[.02,.028,.036,.045,.052,.055,.056,.052]; w=w+w[:-1][::-1]; q=1.25 if e in('magma','gosma') else 1.05
    varre(pts,[(a*q,a*q*1.05) for a in w],p['m'] if e!='base' else '#a3541f',M,5,.07); varre([(0,0,-.15),(0,-.004,0),(0,0,.15)],[(.075,.08)]*3,p['c'],M,6,.05,0)
    for z in(-.165,.165): varre([(0,0,z-.024),(0,0,z+.024)],[(.088,.092)]*2,p['o'],M,6,.03,0)
    zc,yc=(.86,.33) if longo else (.735,.325); varre([(0,yc,-zc),(0,yc,zc)],[(.012,.012)]*2,p['g'] if e!='base' else '#fff0cc',M,4,0); 
    if e!='base': M.g[-6:]=[True]*6
    for s in(-1,1):
        if e=='gosma': [gema(M,(0,.05,s*.36),.055,p['g']),tubo(M,(0,.02,s*.5),(0,-.08,s*.5-.1),.03,.006,p['m2'],5)]
        if e=='bosque': [petala(M,(0,y,s*z),(x,-.5,s*.6),.2,.11,c,0) for x,y,z,c in((.7,.03,.32,'#6fae2c'),(-.7,.1,.45,'#8fbf3a'),(.5,.25,.68,'#6fae2c'))]
        if e=='astral': [gema(M,(0,y,s*z),.045,p['g'] if k%2 else p['o'],1.8) for k,(y,z) in enumerate(((-.08,.22),(-.09,.38),(-.03,.54),(.08,.68)))]
        if e in('magma','dragao'): [varre([(0,y,s*z),(0,y-.13,s*(z+.05)),(0,y-.18,s*(z+.16))],[(.035,.035),(.03,.03),(.003,.003)],p['m2'],M,5,.1) for y,z in((.03,.3),(.14,.5))]+[gema(M,(0,.0,s*.24),.05,p['g'])]
        if e=='espectro': varre([(0,.0,s*.26),(0,-.16,s*.36),(0,-.2,s*.56),(0,-.1,s*.72)],[(.03,.03),(.03,.045),(.025,.035),(.003,.003)],p['g'],M,4,.08); M.g[-14:]=[True]*14
        if e=='solar': [M.add(*casco([V((dx,y,s*z)) for dx in(-.012,.012) for y,z in((.0,.2),(.02,.42),(-.17,.52),(-.09,.3))]),p['c'],.05),gema(M,(0,-.03,s*.2),.05,p['g'])]
    M.objeto(f'arma/{"arcolongo" if longo else "arco"}_{e}')
def besta(e): # aponta para -Y (frente)
    p=EST[e]; M=Malha(); varre([(0,.34,-.06),(0,.12,.02),(0,-.42,.05)],[(.05,.09),(.05,.06),(.045,.05)],p['c'],M,4,.06); tubo(M,(0,.02,-.02),(0,.05,-.17),.032,.03,p['c'],6)
    pts=[(s*x,y,.07) for s,x,y in((-1,.46,-.12),(-1,.36,-.26),(-1,.18,-.38),(1,0,-.41),(1,.18,-.38),(1,.36,-.26),(1,.46,-.12))]; varre(pts,[(.014,.02),(.034,.045),(.045,.055),(.055,.06),(.045,.055),(.034,.045),(.014,.02)],p['m'],M,4,.07,plano=V((0,0,1)))
    varre([(-.45,-.13,.07),(0,-.02,.08),(.45,-.13,.07)],[(.01,.01)]*3,p['g'],M,4,0,plano=V((0,0,1))); M.add(*casco([V((x,y,.10+z)) for x in(-.012,.012) for y in(-.02,-.5) for z in(-.012,.012)]+[V((0,-.6,.10))]),p['m2'],.05)
    M.add(*pedra((0,-.38,.06),(.07,.06,.06),4,.25),p['o'],.05); gema(M,(0,-.3,.13),.045,p['g'])
    if e in('magma','espectro','gosma','dragao','astral'): [varre([(s*.2,-.38,.07),(s*.26,-.48,.1),(s*.24,-.58,.14)],[(.03,.03),(.025,.025),(.003,.003)],p['m2'],M,5,.08) for s in(-1,1)]
    if e in('bosque','solar'): [petala(M,(s*.2,-.36,.09),(s*.6,-.6,.4),.2,.11,'#6fae2c' if e=='bosque' else p['c'],0) for s in(-1,1)]
    M.objeto(f'arma/besta_{e}')
def cajado(e):
    p=EST[e]; M=Malha(); Z=.86
    if e=='bosque': varre([(0,0,-.72),(.02,.01,-.3),(-.015,0,.2),(.01,0,.7),(-.08,0,.92),(-.13,0,1.12),(-.02,0,1.28)],[(.028,.028),(.036,.036),(.038,.038),(.045,.045),(.05,.05),(.04,.04),(.008,.008)],p['m'],M,6,.1); varre([(0,0,.75),(.1,0,.92),(.12,0,1.08)],[(.04,.04),(.032,.032),(.006,.006)],p['m2'],M,5,.1); gema(M,(-.01,0,1.06),.095,p['g'],1.3); [petala(M,(x,0,z),(s*.8,-.2,.4),.2,.12,c,0) for x,z,s,c in((.02,.72,1,'#6fae2c'),(-.08,.95,-1,'#8fbf3a'),(.0,.55,-1,'#6fae2c'))]; cogu(M,(.1,0,.62),.3,(0,.6),3)
    else:
        tubo(M,(0,0,-.72),(0,0,Z),.03,.036,p['c'],7); tubo(M,(0,0,-.76),(0,0,-.66),.02,.045,p['o'],7); [tubo(M,(0,0,z),(0,0,z+.05),.048,.048,p['o'],7) for z in(-.12,.42,.8)]
        if e=='base': M.add(*torno([(.05,.84),(.11,.9),(.08,.95)],8,False),p['o']); gema(M,(0,0,1.06),.105,p['g'],1.4)
        if e=='gosma': M.add(*bola((0,0,1.07),(.15,.15,.16),1,.03),p['m'],.1); gema(M,(0,0,1.07),.165,p['g'],1.1); [M.add(*casco([V((math.sin(a)*.12,-math.cos(a)*.12,1.2)),V((math.sin(a+.7)*.12,-math.cos(a+.7)*.12,1.2)),V((math.sin(a+.35)*.16,-math.cos(a+.35)*.16,1.34)),V((math.sin(a+.35)*.09,-math.cos(a+.35)*.09,1.2))]),p['o'],.05) for a in[TAU*i/5 for i in range(5)]]
        if e=='magma': gema(M,(0,0,1.08),.12,p['g'],1.35); [varre([(math.sin(a)*.05,-math.cos(a)*.05,.86),(math.sin(a)*.18,-math.cos(a)*.18,.98),(math.sin(a)*.16,-math.cos(a)*.16,1.18),(math.sin(a)*.05,-math.cos(a)*.05,1.3)],[(.04,.04),(.045,.045),(.035,.035),(.004,.004)],p['m'],M,5,.12) for a in[TAU*i/3+.5 for i in range(3)]]
        if e=='dragao': [varre([(s*.04,0,.84),(s*.2,0,.9),(s*.24,0,1.1),(s*.1,0,1.24)],[(.045,.045),(.055,.055),(.04,.04),(.004,.004)],p['m'],M,5,.1) for s in(-1,1)]; varre([(0,.04,.84),(0,.2,.95),(0,.18,1.2)],[(.045,.045),(.05,.05),(.004,.004)],p['m'],M,5,.1); gema(M,(0,0,1.08),.125,p['g'],1.3)
        if e=='astral': gema(M,(0,0,1.12),.13,p['g'],1.7); [gema(M,(math.sin(a)*.22,-math.cos(a)*.22,1.1+.07*math.sin(a*2)),.04,p['o'],1.6) for a in[TAU*i/6 for i in range(6)]]; [varre([(s*.03,0,.84),(s*.18,0,.92),(s*.2,0,1.02)],[(.03,.03),(.03,.03),(.003,.003)],p['m'],M,5) for s in(-1,1)]
        if e=='espectro': [varre([(s*.03,0,.84),(s*.17,0,.94),(s*.2,0,1.12),(s*.1,0,1.3)],[(.03,.03),(.035,.035),(.028,.028),(.003,.003)],p['m'],M,5,.06) for s in(-1,1)]; gema(M,(0,0,1.07),.1,p['g'],1.6); gema(M,(0,0,1.33),.03,p['g'])
        if e=='solar':
            n=16; 
            for r0,r1,c in((.15,.19,p['m']),): vs=[V((math.sin(TAU*i/n)*r,y,1.1+math.cos(TAU*i/n)*r)) for r,y in((r0,-.03),(r1,-.03),(r1,.03),(r0,.03)) for i in range(n)]; M.add(vs,[(k*n+i,k*n+(i+1)%n,((k+1)%4)*n+(i+1)%n,((k+1)%4)*n+i) for k in range(4) for i in range(n)],c,.05)
            for i in range(8): a=TAU*i/8; M.add(*casco([V((math.sin(a+d)*.19,y,1.1+math.cos(a+d)*.19)) for d in(-.12,.12) for y in(-.02,.02)]+[V((math.sin(a)*(.32 if i%2==0 else .26),0,1.1+math.cos(a)*(.32 if i%2==0 else .26)))]),p['m'],.06)
            gema(M,(0,0,1.1),.1,p['g'],1.1)
    M.objeto(f'arma/cajado_{e}')
def varinha(e):
    p=EST[e]; M=Malha(); tubo(M,(0,0,-.14),(0,0,.5),.034,.022,p['c'] if e!='solar' else p['m'],7); M.add(*bola((0,0,-.16),(.045,.045,.045),1),p['o']); tubo(M,(0,0,.08),(0,0,.12),.05,.05,p['o'],7); orna(M,e,.44,.55); gema(M,(0,0,.6),.075,p['g'],1.7); M.objeto(f'arma/varinha_{e}')
def orbe(e): # flutua sobre a mao
    p=EST[e]; M=Malha(); M.add(*bola((0,0,0),(.13,.13,.13),1),p['g'],.12,True); n=18
    for ax in(0,1):
        rt=Matrix.Rotation(.5 if ax==0 else -.9,3,'X')@Matrix.Rotation(ax*1.2,3,'Y'); vs=[rt@V((math.sin(TAU*i/n)*r,-math.cos(TAU*i/n)*r,z)) for r,z in((.2,-.02),(.235,-.02),(.235,.02),(.2,.02)) for i in range(n)]; M.add(vs,[(k*n+i,k*n+(i+1)%n,((k+1)%4)*n+(i+1)%n,((k+1)%4)*n+i) for k in range(4) for i in range(n)],p['m'] if ax==0 else p['o'],.05)
    M.objeto(f'arma/orbe_{e}')
def escudo(e): # face para -Y
    p=EST[e]; M=Malha(); f={'base':[(-.3,.3),(0,.36),(.3,.3),(.27,-.08),(0,-.4),(-.27,-.08)],'gosma':[(math.sin(TAU*i/14)*(.36+.04*(i%2)),math.cos(TAU*i/14)*(.36+.04*(i%2))) for i in range(14)],'bosque':[(0,.42),(.2,.3),(.34,.05),(.26,-.22),(0,-.42),(-.26,-.22),(-.34,.05),(-.2,.3)],'magma':[(-.34,.36),(-.12,.28),(0,.4),(.12,.28),(.34,.36),(.36,-.05),(.18,-.3),(0,-.42),(-.18,-.3),(-.36,-.05)],'espectro':[(-.36,.42),(-.14,.26),(0,.32),(.14,.26),(.36,.42),(.3,0),(.12,-.25),(0,-.46),(-.12,-.25),(-.3,0)],'dragao':[(-.36,.34),(-.16,.42),(0,.3),(.16,.42),(.36,.34),(.28,.08),(.36,-.1),(.16,-.28),(0,-.48),(-.16,-.28),(-.36,-.1),(-.28,.08)],'astral':[(math.sin(TAU*i/10)*(.46 if i%2==0 else .3),math.cos(TAU*i/10)*(.46 if i%2==0 else .3)) for i in range(10)],'solar':[(math.sin(TAU*i/16)*(.4 if i%2==0 else .33),math.cos(TAU*i/16)*(.4 if i%2==0 else .33)) for i in range(16)]}[e]
    placa(M,f,0,.07,p['o'] if e!='magma' else p['m2'],.05,bis=.05); placa(M,[(x*.8,z*.8) for x,z in f],-.03,.07,p['t'] if e in('base','solar') else p['m'],.07,bis=.06); gema(M,(0,-.07,.02),.09,p['g'] if e!='base' else p['m'],1.1,e!='base')
    M.objeto(f'arma/escudo_{e}')
for e in EST:
    for f in(espada,machado,martelo,besta,cajado,varinha,orbe,escudo): f(e)
    arcov(e); arcov(e,1)
# ---------------------------------------------------------------- SETS (medidas do heroi: altura 2.1, pose A)
Zc=1.76
def ornaElmo(M,e,cl,topo):
    p=EST[e]
    if e=='gosma':
        n=10; r=.33; vs=[];fs=[]
        for i in range(n):
            a=TAU*i/n; b=TAU*(i+1)/n; m=(a+b)/2; h=.2 if i%2==0 else .13; q=[V((math.sin(x)*r,-math.cos(x)*r+.02,topo-.12)) for x in(a,b)]+[V((math.sin(m)*r*1.12,-math.cos(m)*r*1.12+.02,topo-.12+h))]; q+= [V((v.x*.9,v.y*.9,v.z)) for v in q[:2]]; M.add(*casco(q),p['o'],.06)
            if i%2==0: gema(M,(math.sin(m)*r*1.02,-math.cos(m)*r*1.02+.02,topo-.07),.03,p['g'])
    if e=='bosque':
        for s in(-1,1): varre([(s*.27,.02,topo-.2),(s*.42,.0,topo-.05),(s*.47,-.02,topo+.14),(s*.42,-.03,topo+.3)],[(.04,.04),(.035,.035),(.025,.025),(.004,.004)],p['m'],M,5,.08); varre([(s*.45,-.01,topo+.02),(s*.58,-.03,topo+.1),(s*.62,-.03,topo+.2)],[(.025,.025),(.018,.018),(.003,.003)],p['m'],M,5,.08); petala(M,(s*.3,-.1,topo-.16),(s*.9,-.2,.5),.24,.15,'#8fbf3a',0)
        cogu(M,(0,.05,topo-.06),.45,(0,.1),2)
    if e=='magma':
        for s in(-1,1): varre([(s*.27,.0,topo-.22),(s*.45,-.02,topo-.2),(s*.55,-.06,topo-.05),(s*.52,-.12,topo+.16)],[(.075,.075),(.075,.075),(.05,.05),(.005,.005)],p['m2'],M,6,.12)
        for x,h,w,c in((0,.34,.075,p['o']),(.03,.22,.05,p['g'])): k=len(M.g); varre([(x,.05,topo-.05),(x*1.2,.07,topo+h*.4),(x,.12,topo+h)],[(w,w),(w*.8,w*.8),(.004,.004)],c,M,6,.1); M.g[k:]=[True]*(len(M.g)-k)
    if e=='espectro':
        for s in(-1,1): varre([(s*.27,.02,topo-.24),(s*.42,.06,topo-.16),(s*.46,.12,topo+.05),(s*.36,.2,topo+.24)],[(.05,.05),(.045,.045),(.032,.032),(.003,.003)],p['m'],M,5,.06)
        gema(M,(0,-.40 if cl!=1 else -.34,topo-.2),.055,p['g'])
    if e=='dragao':
        for s in(-1,1): varre([(s*.24,.0,topo-.18),(s*.4,.12,topo-.02),(s*.44,.34,topo+.08),(s*.36,.56,topo+.02)],[(.075,.075),(.07,.07),(.05,.05),(.005,.005)],p['o'],M,6,.1); petala(M,(s*.4,.02,topo-.36),(s*.9,.5,.5),.42,.24,p['m2'],0)
        for i in range(5): varre([(0,-.2+i*.13,topo-.02-(i-1.5)**2*.015),(0,-.12+i*.14,topo+.16-(i-1)**2*.02)],[(.05,.05),(.004,.004)],p['m'],M,5,.1)
        gema(M,(0,-.40 if cl!=1 else -.36,topo-.2),.055,p['g'])
    if e=='astral':
        [gema(M,(math.sin(a)*.5,-math.cos(a)*.5+.03,topo+.02+.09*math.sin(a*3)),.055 if i%2 else .035,p['g'] if i%2 else p['o'],1.7) for i,a in enumerate([TAU*i/10 for i in range(10)])]
        n=14; placa(M,[(math.sin(.7+1.75*math.pi*i/n)*.2,topo+.22+math.cos(.7+1.75*math.pi*i/n)*.2) for i in range(n+1)]+[(.05+math.sin(.95+1.55*math.pi*(n-i)/n)*.135,topo+.24+math.cos(.95+1.55*math.pi*(n-i)/n)*.135) for i in range(n+1)],.0,.05,p['o'],.04,True)
    if e=='solar':
        n=20; rt=Matrix.Rotation(.25,3,'X'); vs=[rt@V((math.sin(TAU*i/n)*r,y,math.cos(TAU*i/n)*r))+V((0,.34,topo-.02)) for r,y in((.34,-.02),(.39,-.02),(.39,.02),(.34,.02)) for i in range(n)]; M.add(vs,[(k*n+i,k*n+(i+1)%n,((k+1)%4)*n+(i+1)%n,((k+1)%4)*n+i) for k in range(4) for i in range(n)],p['g'],.05,True)
        for i in range(10): a=TAU*i/10; M.add(*casco([rt@V((math.sin(a+d)*.39,y,math.cos(a+d)*.39))+V((0,.34,topo-.02)) for d in(-.09,.09) for y in(-.015,.015)]+[rt@V((math.sin(a)*.52,0,math.cos(a)*.52))+V((0,.34,topo-.02))]),p['m'],.05)
def elmo(e,cl):
    p=EST[e]; M=Malha(); n=14
    if cl==2: # chapeu de mago
        a=p['t']; 
        def aba(q,an,k): return V((q.x,q.y*1.04,q.z+.05*math.sin(an*2+.4)*(q.xy.length/.6)**2+(.045*max(0,math.cos(an)) if q.xy.length>.5 else 0)))
        T=Matrix.Rotation(-.3,3,'X'); B=V((0,-.02,1.80)); w=lambda g:([T@V(v)+B for v in g[0]],g[1]); W={'gosma':.62,'bosque':.68,'magma':.6,'espectro':.64,'solar':.6,'dragao':.66,'astral':.7}[e]
        ab=torno([(.36,.03),(W-.03,-.005),(W,.012),(W-.03,.04),(.37,.075)],14,False,.0,1,aba,False); M.add(*w(ab),a,.06); M.add(*w(([v for v in ab[0][:28]],[tuple(reversed(f)) for f in ab[1][:14]])),p['t2'])
        Q=Malha(); P=[(0,0,.04),(0,0,.20),(.0,.02,.38),(-.01,.07,.55),(-.03,.16,.69),(-.05,.29,.755),(-.055,.41,.70),(-.05,.46,.60)]; varre(P,[(r,r) for r in(.40,.335,.255,.185,.125,.085,.05,.012)],a,Q,10,.07,0); fx=torno([(.408,.055),(.42,.07),(.39,.165),(.37,.17)],12,False,fecha=False); Q.add(*fx,p['o'],.05); gema(Q,(0,-.43,.12),.06,p['g']); 
        k=len(M.v); M.v+=[T@v+B for v in Q.v]; M.f+=[[i+k for i in f] for f in Q.f]; M.c+=Q.c; M.g+=Q.g; gema(M,T@V((-.05,.46,.56))+B,.045,p['g'])
        if e!='gosma': 
            O=Malha(); ornaElmo(O,e,cl,2.12); k=len(M.v); M.v+=O.v; M.f+=[[i+k for i in f] for f in O.f]; M.c+=O.c; M.g+=O.g
        else: ornaElmo(M,e,cl,2.02)
        M.objeto(f'set/elmo_{e}_{cl}',(0,-.03,1.51),.08); return
    cor,cor2=(p['m'],p['m2']) if cl==0 else (p['t'],p['t2'])
    pf=[(.30,1.44),(.385,1.52),(.425,1.66),(.43,1.80),(.40,1.96),(.31,2.09),(.17,2.17),(.02,2.20)] if cl==0 else [(.27,1.40),(.36,1.48),(.41,1.64),(.425,1.80),(.41,1.97),(.33,2.12),(.19,2.23),(.05,2.30)]
    vs,fs=torno(pf,n,False,.008,3,lambda q,a,k:V((q.x*.97,q.y*1.0+.01+(.09*max(0,(q.z-2.0)/.3) if cl==1 else 0),q.z)),False); ab=.80 if cl==0 else .92; F=[]
    for f in fs:
        c=sum((vs[i] for i in f),V())/len(f); a=abs(math.atan2(c.x,-c.y)); 
        if a<ab and c.z<(1.86 if cl==0 else 1.93): continue
        F.append(f)
    M.add(vs,F,cor,.07); M.add([V((v.x*.965,(v.y-.01)*.965+.01,v.z-.012)) for v in vs],[tuple(reversed(f)) for f in F],cor2,.04)
    # moldura do rosto
    bd=[]; 
    for t in[i/10 for i in range(11)]: a=-ab+2*ab*t; bd.append(V((math.sin(a)*.44,-math.cos(a)*.45,(1.885 if cl==0 else 1.955)-.02*math.cos(a*2))))
    varre(bd,[(.022,.03)]*len(bd),p['o'],M,4,.05,plano=V((0,0,1)))
    if cl==0: M.add(*casco([V((x,-.44+y,z)) for x,y,z in((-.03,0,1.9),(.03,0,1.9),(-.018,-.03,1.72),(.018,-.03,1.72),(-.03,.04,1.9),(.03,.04,1.9),(0,.02,1.68))]),p['o'],.05)
    else: varre([(0,.30,2.2),(0,.42,2.24),(0,.52,2.14)],[(.09,.09),(.05,.05),(.006,.006)],cor,M,6,.06)
    ornaElmo(M,e,cl,2.14); M.objeto(f'set/elmo_{e}_{cl}',(0,-.03,1.51),.1)
def ombro(e,cl):
    p=EST[e]; 
    for s,l in((-1,'d'),(1,'e')):
        M=Malha(); c=V((s*.30,0,1.33)); k=1.0 if cl==0 else .8; cor=p['m'] if cl==0 else p['t']; rt=Matrix.Rotation(s*.45,3,'Y')
        for j,(dz,r) in enumerate(((.03,.17),(-.05,.15)) if cl==0 else ((.02,.15),)):
            g=torno([(r*k*1.05,-.04),(r*k,.03),(r*k*.72,.09),(r*k*.2,.12)],9,True,.02,3+j); M.add([c+V((s*.05*j,0,dz))+rt@v for v in g[0]],g[1],cor if j==0 else p['m2'],.07)
        M.add([c+V((0,0,.02))+rt@v for v in torno([(.185*k,-.05),(.19*k,-.02)],9,False,fecha=False)[0]],torno([(.185*k,-.05),(.19*k,-.02)],9,False,fecha=False)[1],p['o'],.05)
        q=c+V((s*.06,0,.13))
        if e=='gosma': gema(M,q,.06,p['g']); tubo(M,c+V((s*.16,-.05,-.02)),c+V((s*.18,-.05,-.16)),.04,.01,p['m'],6)
        if e=='bosque': cogu(M,q-V((0,0,.05)),.36,(0,s*.4),3+s); [petala(M,c+V((s*.08,y,.04)),(s*.9,y*4,-.1),.22,.14,'#6fae2c',0) for y in(-.08,.08)]
        if e=='magma': [varre([c+V((s*.06,y,.08)),c+V((s*.16,y,.2)),c+V((s*.17,y,.34-abs(y)))],[(.05,.05),(.04,.04),(.004,.004)],p['m2'],M,5,.12) for y in(-.08,.06)]; gema(M,c+V((s*.1,-.13,.04)),.045,p['g'])
        if e=='espectro': [varre([c+V((s*.05,y,.07)),c+V((s*.17,y,.13)),c+V((s*.22,y,.3)),c+V((s*.17,y,.42-abs(y)))],[(.04,.04),(.036,.036),(.025,.025),(.003,.003)],p['m'],M,5,.06) for y in(-.07,.07)]
        if e=='dragao': [varre([c+V((s*.04,y,.08)),c+V((s*.18,y+.04,.17)),c+V((s*.3,y+.1,.14)),c+V((s*.38,y+.18,.02))],[(.05,.05),(.05,.05),(.035,.035),(.004,.004)],p['o'] if i%2 else p['m2'],M,5,.1) for i,y in enumerate((-.09,.0,.09))]; gema(M,c+V((s*.08,-.14,.05)),.045,p['g'])
        if e=='astral': [gema(M,c+V((s*(.12+.1*math.sin(a)),-math.cos(a)*.2,.2)),.05 if i%2 else .035,p['g'] if i%2 else p['o'],1.7) for i,a in enumerate([TAU*i/5 for i in range(5)])]; [petala(M,c+V((s*.08,y,.06)),(s*1,y*3,.25),.3,.16,p['m'],0) for y in(-.07,.07)]
        if e=='solar': [M.add(*casco([c+V((s*.06,y,.06)),c+V((s*.07,y+.05,.05)),c+V((s*.34,y+.08,.2+i*.07)),c+V((s*.22,y+.02,.06)),c+V((s*.1,y+.02,.14))]),p['c'],.05) for i,y in enumerate((-.08,.0,.08))]; gema(M,c+V((s*.05,-.15,.05)),.04,p['g'])
        M.objeto(f'set/ombro_{l}_{e}_{cl}',(s*.22,.01,1.31),.08)
def peito(e,cl):
    p=EST[e]; M=Malha(); cor=p['m'] if cl==0 else p['t']
    g=torno([(.25,.93),(.285,1.05),(.325,1.20),(.30,1.32),(.2,1.40)],12,True,.006,3,lambda q,a,k:V((q.x*.98,q.y*(.76 if q.y<0 else .58)-.03,q.z)),False); M.add(*g,cor,.06); b=arvore(g); O=(0,-3,0)
    if cl==0: [adesivo(M,b,[(s*.02,1.34),(s*.2,1.31),(s*.22,1.2),(s*.03,1.12)][::s],p['m2'],O,off=.012,relevo=.02,aneis=2) for s in(-1,1)]
    if cl==1: varre([(-.2,-.24,1.36),(0,-.29,1.18),(.23,-.21,.99)],[(.02,.05)]*3,p['c'],M,4,.05)
    adesivo(M,b,[(-.14,1.36),(0,1.24),(.14,1.36),(.09,1.385),(0,1.30),(-.09,1.385)],p['o'],O,off=.02,relevo=.012,aneis=2)
    gema(M,(0,-.29,1.2),.055,p['g'])
    cin=torno([(.26,.88),(.285,.90),(.285,.965),(.26,.98)],12,False,fecha=False); M.add([V((v.x*.98,v.y*.8-.05,v.z)) for v in cin[0]],cin[1],p['c'] if e!='solar' else p['o'],.05); M.add(*pedra((0,-.29,.93),(.06,.03,.05),3,.25,.0),p['o'],.05)
    M.objeto(f'set/peito_{e}_{cl}',(0,-.03,1.16),.08)
    # saiote preso ao quadril
    S=Malha(); n=11
    for i in range(n):
        a=TAU*(i+.5)/n; d=V((math.sin(a),-math.cos(a),0)); 
        if cl==0: petala(S,V((d.x*.25,d.y*.2-.03,.92)),d*.35+V((0,0,-1)),.25,.17,p['m2'] if i%2 else p['m'],0)
        elif cl==1: petala(S,V((d.x*.25,d.y*.2-.03,.92)),d*.3+V((0,0,-1)),.27 if i%2 else .2,.17,p['t'] if i%2 else p['t2'],0)
        else: petala(S,V((d.x*.25,d.y*.2-.03,.94)),d*.32+V((0,0,-1)),.52 if i not in(0,n-1) else .4,.23,p['t'] if i%2 else p['t2'],0)
    S.objeto(f'set/saia_{e}_{cl}',(0,-.03,.83))
def luvabota(e,cl):
    p=EST[e]; cor=p['m'] if cl==0 else p['t'] if cl==2 else p['c']
    for s,l in((-1,'d'),(1,'e')):
        A=V((s*.40,.045,1.115)); B=V((s*.525,.0,.985)); M=Malha(); d=(B-A).normalized(); tubo(M,A,B,.098 if cl!=2 else .09,.085 if cl!=2 else .135,cor,9,.06); tubo(M,A-d*.015,A+d*.03,.11,.11,p['o'],9); tubo(M,B-d*.03,B+d*.01,.1 if cl!=2 else .145,.1 if cl!=2 else .145,p['o'],9); gema(M,(A+B)/2+V((s*.09,-.02,.06)),.036,p['g'])
        if e in('magma','espectro') and cl!=2: varre([(A+B)/2+V((s*.07,.03,.05)),(A+B)/2+V((s*.17,.07,.13)),(A+B)/2+V((s*.18,.1,.24))],[(.03,.03),(.025,.025),(.003,.003)],p['m2'],M,5,.08)
        M.objeto(f'set/luva_{l}_{e}_{cl}',(s*.39,.05,1.13),.06)
        M=Malha(); g=torno([(.135,.17),(.15,.24),(.155,.36),(.175,.47),(.16,.50)],10,True,.006,4,lambda q,a,k:V((q.x+s*(.245-.03*(q.z-.2)),q.y*1.02+.0,q.z)),False); M.add(*g,cor if cl!=2 else p['t2'],.06); M.add([V((v.x+s*.232,v.y*1.0,v.z)) for v in torno([(.178,.44),(.185,.47),(.178,.5)],10,False,fecha=False)[0]],torno([(.178,.44),(.185,.47),(.178,.5)],10,False,fecha=False)[1],p['o'],.05); gema(M,(s*.235,-.18,.40),.045,p['g'])
        if e=='solar': petala(M,(s*.38,.04,.42),(s*.8,.6,.5),.24,.13,p['c'],0)
        if e in('magma','espectro'): varre([(s*.235,-.15,.46),(s*.235,-.24,.52),(s*.235,-.25,.62)],[(.035,.035),(.03,.03),(.003,.003)],p['m2'],M,5,.08)
        M.objeto(f'set/bota_{l}_{e}_{cl}',(s*.2,-.05,.48),.06)
def capa(e):
    p=EST[e]; M=Malha(); L=[(1.36,.24,.15),(1.15,.31,.235),(.9,.36,.28),(.62,.42,.32),(.38,.46,.34)]; n=7; vs=[]
    for z,w,y in L: vs+=[V(((i/(n-1)*2-1)*w,y-.07*(i/(n-1)*2-1)**2+(.02 if i%2 else 0),z+(0 if z>.4 else (.09 if i%2 else 0)))) for i in range(n)]
    fs=[(k*n+i,(k+1)*n+i,(k+1)*n+i+1,k*n+i+1) for k in range(len(L)-1) for i in range(n-1)]; M.add(vs,[tuple(reversed(f)) for f in fs],p['t'],.06); M.add([v-V((0,.015,0)) for v in vs],fs,p['t2'],.04)
    k=len(vs)-n; varre([v+V((0,.004,.01)) for v in vs[k:]],[(.014,.014)]*n,p['o'],M,4,.04,plano=V((0,1,0)))
    for s in(-1,1): M.add(*bola((s*.2,-.05,1.38),(.05,.05,.05),1),p['o'],.05)
    sim={'gosma':elip(0,0,.12,.12,5),'bosque':elip(0,0,.07,.15,6),'magma':[(0,.17),(.1,.0),(.05,-.12),(-.05,-.12),(-.1,.0)],'espectro':[(0,.16),(.08,0),(0,-.16),(-.08,0)],'dragao':[(0,.2),(.07,.05),(.16,.1),(.09,-.06),(.0,-.18),(-.09,-.06),(-.16,.1),(-.07,.05)],'astral':[(math.sin(TAU*i/10)*(.17 if i%2==0 else .07),math.cos(TAU*i/10)*(.17 if i%2==0 else .07)) for i in range(10)],'solar':[(math.sin(TAU*i/16)*(.15 if i%2==0 else .08),math.cos(TAU*i/16)*(.15 if i%2==0 else .08)) for i in range(16)]}.get(e)
    if sim: placa(M,[(x,z+.86) for x,z in sim],.31,.02,p['g'],.08,True)
    M.objeto(f'set/capa_{e}',(0,.12,1.36))
for e in EST:
    capa(e)
    if e=='base': continue
    for cl in(0,1,2): elmo(e,cl); ombro(e,cl); peito(e,cl); luvabota(e,cl)
# ---------------------------------------------------------------- CENARIOS: pisos 4x4, muros 4m, muretas e enfeites
def ruido(x,y,s): return math.sin(x*2.1+s)*math.cos(y*1.7-s*1.3)
def pisoBase(cores,sd,h=.0,n=5,falha=.05,rel=.03):
    r=R(sd); M=Malha(); P=[[V((-2+4*i/n+(r.uniform(-.22,.22) if 0<i<n else 0),-2+4*j/n+(r.uniform(-.22,.22) if 0<j<n else 0),(r.uniform(-rel,rel) if 0<i<n and 0<j<n else 0)+h)) for i in range(n+1)] for j in range(n+1)]
    for j in range(n):
        for i in range(n):
            a,b,c,d=P[j][i],P[j][i+1],P[j+1][i+1],P[j+1][i]
            for t in(((a,b,c),(a,c,d)) if (i+j)%2 else ((a,b,d),(b,c,d))): M.add(t,[(0,1,2)],r.choice(cores),falha)
    return M,r
def lajes(cor,junta,sd,q=2,h=.05,esp=.05,ch=.1):
    r=R(sd); M=Malha(); M.add([(-2,-2,0),(2,-2,0),(2,2,0),(-2,2,0)],[(0,1,2,3)],junta); L=4/q
    for i in range(q):
        for j in range(q):
            x,y=-2+L*(i+.5),-2+L*(j+.5); w=L/2-esp; z=h+r.uniform(-.012,.012); b=[(-w,-w),(w,-w),(w,w),(-w,w)]; c=[(-w+ch,-w),(w-ch,-w),(w,-w+ch),(w,w-ch),(w-ch,w),(-w+ch,w),(-w,w-ch),(-w,-w+ch)]; n=8
            M.add([V((x+a,y+d,z)) for a,d in c]+[V((x+a*1.03,y+d*1.03,0)) for a,d in c],[tuple(range(n))]+[(k,k+n,(k+1)%n+n,(k+1)%n) for k in range(n)],r.choice(cor),.05)
    return M,r
def tufo(M,r,x,y,cor,k=1): 
    for _ in range(3): a=r.uniform(0,TAU); petala(M,(x+r.uniform(-.06,.06),y+r.uniform(-.06,.06),.0),(math.cos(a)*.4,math.sin(a)*.4,1),r.uniform(.2,.36)*k,.09,cor,-.0)
def cristal(M,c,h,r0,cor,inc=(0,0),br=True):
    c=V(c); rt=Matrix.Rotation(inc[0],3,'X')@Matrix.Rotation(inc[1],3,'Y'); n=6; vs=[c+rt@V((math.sin(TAU*i/n)*r0*.8,-math.cos(TAU*i/n)*r0*.8,-.05)) for i in range(n)]+[c+rt@V((math.sin(TAU*i/n)*r0,-math.cos(TAU*i/n)*r0,h*.68)) for i in range(n)]+[c+rt@V((0,0,h))]
    M.add(vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[(n+i,n+(i+1)%n,2*n) for i in range(n)],cor,.16,br)
# --- bosque dos esporos
VG=['#5c9a3a','#68a83f','#548f36','#74b046']
for v in(0,1,2):
    M,r=pisoBase(VG,20+v); 
    for _ in range(5): tufo(M,r,r.uniform(-1.7,1.7),r.uniform(-1.7,1.7),r.choice(['#7dc04a','#4b8a30']))
    if v==1: [M.add(*pedra((r.uniform(-1.4,1.4),r.uniform(-1.4,1.4),.03),(.3,.26,.07),r.randint(0,99),.35,.08),'#8d9a86',.08) for _ in range(4)]
    if v==2: [cogu(M,(r.uniform(-1.5,1.5),r.uniform(-1.5,1.5),0),r.uniform(.35,.7),(0,0),i) for i in range(3)]
    M.objeto(f'bosque/piso_{v}')
def tronco(M,x,y,h,r0,r1,sd,cor='#6b4a2c'):
    r=R(sd); n=8; L=6; pts=[(x+r.uniform(-.1,.1)*(k>0),y+r.uniform(-.1,.1)*(k>0),h*k/(L-1)) for k in range(L)]; varre(pts,[(r0+(r1-r0)*k/(L-1)+(.14*r0/.4 if k==0 else 0),)*2 for k in range(L)],cor,M,n,.12); return pts
def copa(M,c,t,sd,cor): M.add(*bola(c,t,2 if t[0]>1 else 1,.12,sd),cor,.12)
for v in(0,1,2):
    M=Malha(); r=R(40+v)
    for i,x in enumerate((-1.45,-.4,.6,1.5)):
        h=3.4+r.uniform(-.4,.5); tronco(M,x,r.uniform(-.1,.35),h,.42 if i%2 else .34,.2,50+v*7+i,r.choice(['#6b4a2c','#5c3f26','#75553a']))
        copa(M,(x+r.uniform(-.1,.1),r.uniform(.1,.4),h+.25),(1.05,.8,.75),60+i+v*5,r.choice(['#3f7d3a','#4a8c3e','#377036']))
    for i in range(5): x=-1.8+i*.9; M.add(*bola((x,-.25+r.uniform(-.05,.1),.35),(.6,.42,.5),1,.14,70+i+v),r.choice(['#4c8f3a','#5a9c40','#3f7d33']),.12)
    varre([(-2,-.42,2.6),(-1,-.5,2.2),(0,-.46,2.5),(1,-.5,2.15),(2,-.42,2.6)],[(.045,.045)]*5,'#7da545',M,5,.1)
    if v==1: [cogu(M,(x,-.62,z),k,(-.5,0),4) for x,z,k in((-.4,1.1,.75),(-.15,1.55,.55),(1.5,.9,.7))]
    if v==2: [gema(M,(x,-.65,z),.07,'#c9ff5a') for x,z in((-1.2,1.9),(.3,2.3),(1.1,1.7),(-.2,1.3))]
    M.objeto(f'bosque/muro_{v}',sombra=.35)
M=Malha(); r=R(5); [M.add(*bola((-1.75+i*.7,r.uniform(-.06,.06),.2),(.46,.36,.34),1,.14,80+i),r.choice(['#4c8f3a','#5a9c40','#3f7d33']),.1) for i in range(6)]; M.objeto('bosque/mureta',sombra=.2)
M=Malha(); tubo(M,(0,0,0),(0,0,.95),.3,.24,'#f1d3a0',10,.05); ch=torno([(.24,.82),(.95,.75),(1.05,.88),(.88,1.2),(.5,1.46),(.05,1.56)],13,True,.02); M.add(*ch,'#e03533',.07); pintas(M,arvore(ch),(0,0,.95),[(0,.5,.2),(-1.2,.4,.17),(1.2,.45,.19),(2.5,.5,.2),(-2.5,.4,.18),(3.1,.9,.16),(.6,.95,.15)]); cogu(M,(.55,-.35,0),.8,(0,.2),2); M.objeto('bosque/prop_0',sombra=.15)
M=Malha(); tubo(M,(-.7,0,.32),(.7,.1,.32),.36,.32,'#75553a',9,.12); [tubo(M,(s*.71,.05*(s+1),.32),(s*.72,.05*(s+1),.32),.27,.27,'#d9b27c',9) for s in(-1,1)]; cogu(M,(.1,-.1,.6),.5,(0,0),3); [petala(M,(x,.1,.6),(.2,-.5,.6),.3,.2,'#6fae2c',0) for x in(-.4,.45)]; M.objeto('bosque/prop_1',sombra=.15)
M=Malha(); r=R(9); [M.add(*pedra((x,y,z),t,i,.34,.08),'#7f8b78',.1) for i,(x,y,z,t) in enumerate([(0,0,.4,(.6,.5,.45)),(.55,-.25,.2,(.32,.3,.24)),(-.5,-.2,.18,(.26,.24,.2))])]; musgo(M,(0,0,.82),(.52,.44,.09),3); M.objeto('bosque/prop_2',sombra=.15)
# --- forja vulcanica
for v in(0,1,2):
    M,r=pisoBase(['#4a3c42','#54444a','#41343a','#5c4a4c'],90+v,rel=.05)
    if v:
        for k in range(2 if v==1 else 4):
            x,y=r.uniform(-1.6,1.6),r.uniform(-1.6,1.6); a=r.uniform(0,TAU); pts=[]
            for _ in range(5): pts.append((x,y)); a+=r.uniform(-.7,.7); x=max(-1.9,min(1.9,x+math.cos(a)*.55)); y=max(-1.9,min(1.9,y+math.sin(a)*.55))
            for (x0,y0),(x1,y1),w in zip(pts,pts[1:],(.09,.13,.11,.06)):
                d=V((x1-x0,y1-y0,0)); q=V((-d.y,d.x,0)).normalized()*w; q0=V((x0,y0,.055)); q1=V((x1,y1,.055)); M.add([q0-q,q1-q*.8,q1+q*.8,q0+q],[(0,1,2,3)],'#ff7a10',.1,True); M.add([q0-q*.4+V((0,0,.006)),q1-q*.3+V((0,0,.006)),q1+q*.3+V((0,0,.006)),q0+q*.4+V((0,0,.006))],[(0,1,2,3)],'#ffc21c',.05,True)
    if v==2: vs,fs=bola((0,0,0),(1,1,1),1); n=11; q=[V((math.cos(TAU*i/n)*r.uniform(.85,1.15),math.sin(TAU*i/n)*r.uniform(.85,1.15),.065)) for i in range(n)]; M.add(q,[tuple(range(n))],'#ff8a1a',.05,True); M.add([V((p.x*.62,p.y*.62,.07)) for p in q],[tuple(range(n))],'#ffc93a',.05,True); [M.add(*pedra((p.x*1.08,p.y*1.08,.06),(.22,.18,.1),i,.3,.1),'#3a2e34',.1) for i,p in enumerate(q)]
    M.objeto(f'vulcao/piso_{v}')
for v in(0,1,2):
    M=Malha(); r=R(110+v); x=-1.98
    while x<1.9:
        w=r.uniform(.3,.46); h=r.uniform(2.9,4.3); n=6; c=V((x+w,.1+r.uniform(-.12,.12),0)); vs=[c+V((math.sin(TAU*i/n)*w*1.12,-math.cos(TAU*i/n)*w*1.25,z)) for z in(0,h) for i in range(n)]; M.add(vs,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n))],r.choice(['#4a3c42','#3f3238','#574648']),.1); x+=w*1.7
    M.add(*casco([V((a,b,c)) for a in(-1.9,1.9) for b in(-.1,.3) for c in(0,2.6)]),'#ff6a10',.1,True)
    if v==1: varre([(.2,-.42,3.3),(.25,-.5,2.4),(.15,-.48,1.3),(.3,-.55,.2)],[(.1,.06),(.16,.07),(.13,.06),(.24,.08)],'#ff8a1a',M,6,.1); M.g[-20:]=[True]*20
    if v==2: [varre([(sx,-.35,2.7),(sx,-.6,2.8),(sx,-.75,3.1)],[(.12,.12),(.1,.1),(.01,.01)],'#2e2329',M,5,.1) for sx in(-1,0,1)]
    M.objeto(f'vulcao/muro_{v}',sombra=.25)
M=Malha(); r=R(6); [M.add(*pedra((-1.7+i*.68,0,.18+r.uniform(-.03,.05)),(.36,.3,.24),i,.28,.1),r.choice(['#4a3c42','#574648','#3f3238']),.1) for i in range(6)]; M.add(*casco([V((a,b,c)) for a in(-1.9,1.9) for b in(-.12,.12) for c in(0,.24)]),'#ff6a10',.1,True); M.objeto('vulcao/mureta')
M=Malha(); g=torno([(1.0,0),(.85,.35),(.6,.75),(.42,1.0)],10,True,.05,3); M.add(*g,'#4a3c42',.12); M.add(*torno([(.40,.9),(.36,1.02)],9,False),'#ffb01f',.1,True); varre([(.3,-.3,1.0),(.45,-.5,.7),(.6,-.72,.3),(.7,-.9,.03)],[(.12,.05),(.13,.05),(.12,.05),(.2,.04)],'#ff7a10',M,5,.1); M.g[-17:]=[True]*17; M.objeto('vulcao/prop_0')
M=Malha(); [cristal(M,c,h,.17,co,i) for c,h,co,i in(((0,0,0),1.3,'#ff8a1a',(0,.05)),((.32,-.1,0),.8,'#ffb52a',(.1,.4)),((-.3,0,0),.9,'#ff6a10',(0,-.35)),((.05,-.35,0),.55,'#ffc93a',(.45,0)))]; [M.add(*pedra((x,y,.08),(.25,.22,.13),i,.3,.1),'#41343a',.1) for i,(x,y) in enumerate(((.4,.2),(-.4,-.2),(.1,-.4)))]; M.objeto('vulcao/prop_1')
M=Malha(); tubo(M,(0,0,0),(0,0,.5),.36,.3,'#574648',8); tubo(M,(0,0,.5),(0,0,.85),.2,.5,'#41343a',8); [varre([(x,y,.78),(x*1.1,y*1.1,1.1+h*.3),(x,y,1.0+h)],[(.2,.2),(.16,.16),(.01,.01)],c,M,6,.1) for x,y,h,c in((0,0,.75,'#ff7a10'),(.12,-.1,.5,'#ffc21c'),(-.13,.02,.45,'#ff9a1f'))]; M.g[-48:]=[True]*48; M.objeto('vulcao/prop_2')
# --- cripta gelada
for v in(0,1,2):
    M,r=lajes(['#a9d3ea','#b9def0','#9cc8e2'],'#6fa3c8',130+v,2 if v else 3)
    if v==1: 
        for _ in range(3): x,y=r.uniform(-1.4,1.4),r.uniform(-1.4,1.4); a=r.uniform(0,6); [M.add([V((x,y,.066)),V((x+math.cos(a+k*2.1+.05)*.8,y+math.sin(a+k*2.1+.05)*.8,.066)),V((x+math.cos(a+k*2.1-.05)*.8,y+math.sin(a+k*2.1-.05)*.8,.066))],[(0,2,1)],'#e9fbff',0,True) for k in range(3)]
    if v==2: M.add(*bola((r.uniform(-.5,.5),r.uniform(-.5,.5),-.02),(1.1,.9,.17),2,.05),'#f1fbff',.04)
    M.objeto(f'gelo/piso_{v}')
for v in(0,1,2):
    M=Malha(); r=R(150+v)
    for j in range(4):
        x=-2+(j%2)*-.35; 
        while x<1.98:
            w=r.uniform(.6,.95); a,b=max(-1.98,x),min(1.98,x+w)
            if b-a>.15: M.add(*pedra(((a+b)/2,.12,.45+j*.86),((b-a)/2-.012,.42,.43),r.randint(0,999),.14,.03),r.choice(['#8fbfe0','#a3cfe8','#7fb0d6','#b4dcef']),.07)
            x+=w
    for i in range(5): x=-1.7+i*.85+r.uniform(-.15,.15); tubo(M,(x,-.36,3.45),(x,-.36,3.45-r.uniform(.4,1.0)),.1,.005,'#dff6ff',6,.05)
    [M.add(*bola((-1.5+i*1.0,.1,3.55),(.62,.5,.16),1,.1,i),'#f4fcff',.03) for i in range(4)]
    if v==1: [cristal(M,(x,-.4,0),h,.16,'#6fe0ff',(.25,t)) for x,h,t in((-.4,1.5,-.2),(0,2.1,0),(.38,1.2,.3))]
    if v==2: gema(M,(0,-.3,2.0),.3,'#7fe6ff',1.5)
    M.objeto(f'gelo/muro_{v}',sombra=.2)
M=Malha(); r=R(8); [M.add(*pedra((-1.7+i*.68,0,.18),(.34,.3,.22),i,.2,.06),r.choice(['#8fbfe0','#a3cfe8']),.07) for i in range(6)]; [M.add(*bola((-1.3+i*1.3,0,.42),(.6,.3,.1),1,.1,i),'#f4fcff',.03) for i in range(3)]; M.objeto('gelo/mureta')
M=Malha(); [cristal(M,c,h,.22,co,i) for c,h,co,i in(((0,0,0),1.9,'#7fe0ff',(0,.05)),((.42,-.1,0),1.1,'#b5f1ff',(.1,.4)),((-.4,.05,0),1.25,'#5fc8f5',(0,-.35)),((.05,-.45,0),.8,'#d9f9ff',(.45,0)))]; M.add(*bola((0,0,-.03),(.85,.75,.2),2,.06),'#f1fbff',.03); M.objeto('gelo/prop_0')
M=Malha(); [M.add(*pedra((0,0,z),t,i,.12,.02),c,.05) for i,(z,t,c) in enumerate(((.12,(.62,.95,.12),'#7fa8cc'),(.42,(.5,.82,.22),'#a3cfe8'),(.72,(.6,.92,.09),'#cfeaf7')))]; gema(M,(0,-.3,.86),.14,'#6fe0ff',.6); M.objeto('gelo/prop_1')
M=Malha(); M.add(*bola((0,0,.35),(.5,.5,.42),2,.03),'#f6fdff',.03); M.add(*bola((0,0,.95),(.36,.36,.34),2,.03),'#f6fdff',.03); [M.add(*bola((s*.12,-.32,1.02),(.045,.03,.05),1),'#2a2030') for s in(-1,1)]; tubo(M,(0,-.33,.93),(0,-.62,.9),.05,.005,'#ff8a2a',6); tubo(M,(0,0,1.22),(0,0,1.27),.36,.36,'#3a4a80',10); tubo(M,(0,0,1.27),(0,0,1.55),.24,.22,'#3a4a80',10); M.objeto('gelo/prop_2')
# --- templo solar
for v in(0,1,2):
    M,r=lajes(['#e6cf9a','#ead6a6','#dcc48c'],'#b08d55',170+v,2 if v!=1 else 1,ch=.16)
    if v==1:
        n=24; M.add([V((0,0,.066))]+[V((math.cos(TAU*i/n)*(1.35 if i%3==0 else .85),math.sin(TAU*i/n)*(1.35 if i%3==0 else .85),.066)) for i in range(n)],[(0,1+i,1+(i+1)%n) for i in range(n)],'#ffcf4a',.08); M.add([V((math.cos(TAU*i/12)*.5,math.sin(TAU*i/12)*.5,.075)) for i in range(12)],[tuple(range(12))],'#fff3b0',.04,True)
    if v==2: [M.add([V((x-.06,y-.4,.07)),V((x+.06,y-.4,.07)),V((x+.06,y+.4,.07)),V((x-.06,y+.4,.07))],[(0,1,2,3)],'#2e6fd0',.05) for x,y in((-1,-1),(1,1),(-1,1),(1,-1))]
    M.objeto(f'templo/piso_{v}')
for v in(0,1,2):
    M=Malha(); M.add(*pedra((0,.15,1.85),(1.99,.34,1.85),3,.02,.0),'#e2c68a',.04); [M.add(*pedra((0,.1,z),(1.995,.45,h),4,.04,.0),c,.04) for z,h,c in((.18,.18,'#c9a566'),(3.7,.16,'#f0dca8'))]
    for s in(-1,1):
        tubo(M,(s*1.5,-.28,.3),(s*1.5,-.28,3.3),.27,.24,'#f2e2b8',9,.04); [tubo(M,(s*1.5,-.28,z),(s*1.5,-.28,z+.16),.35,.35,'#ffcf4a',9) for z in(.24,3.28)]
    if v==1: 
        n=16; placa(M,[(math.sin(TAU*i/n)*(.62 if i%2==0 else .4),2.1+math.cos(TAU*i/n)*(.62 if i%2==0 else .4)) for i in range(n)],-.24,.08,'#ffcf4a',.05); gema(M,(0,-.32,2.1),.22,'#fff3b0',1)
    if v==2: [placa(M,[(x-.16,.6),(x+.16,.6),(x+.16,2.9),(x,3.1),(x-.16,2.9)],-.22,.05,c,.05) for x,c in((-.6,'#2e6fd0'),(0,'#f7ead0'),(.6,'#2e6fd0'))]
    if v==0: [placa(M,[(x-.12,1.2+k),(x+.12,1.2+k),(x+.12,1.55+k),(x-.12,1.55+k)],-.2,.03,'#c9a566',.05) for x in(-.7,-.25,.25,.7) for k in(0,.6,1.2)]
    M.objeto(f'templo/muro_{v}',sombra=.15)
M=Malha(); M.add(*pedra((0,0,.16),(1.99,.32,.17),3,.05,.0),'#e2c68a',.04); M.add(*pedra((0,0,.36),(1.99,.38,.05),3,.05,.0),'#ffcf4a',.04); M.objeto('templo/mureta')
M=Malha(); tubo(M,(0,0,0),(0,0,.25),.6,.55,'#c9a566',10); tubo(M,(0,0,.25),(0,0,2.3),.36,.3,'#f2e2b8',10,.05); tubo(M,(0,0,2.3),(.1,0,2.5),.42,.4,'#ffcf4a',10); M.objeto('templo/prop_0',sombra=.1)
M=Malha(); g=torno([(.22,0),(.42,.25),(.46,.55),(.3,.85),(.2,.95),(.28,1.05)],11,True,.0); M.add(*g,'#2e6fd0',.07); M.add(*torno([(.43,.32),(.47,.4),(.47,.5),(.44,.56)],11,False,fecha=False),'#ffcf4a',.05); M.objeto('templo/prop_1')
M=Malha(); M.add(*pedra((0,.1,.25),(.45,.8,.25),3,.08,.0),'#c9a566',.05); M.add(*pedra((0,.25,.75),(.32,.55,.28),4,.25,.0),'#ffcf4a',.07); [M.add(*pedra((s*.22,-.5,.6),(.11,.28,.11),5,.25,.0),'#ffcf4a',.07) for s in(-1,1)]; M.add(*pedra((0,-.2,1.2),(.24,.24,.28),6,.3,.0),'#ffcf4a',.07); [M.add(*casco([V((s*.1,-.15,1.4)),V((s*.24,-.15,1.4)),V((s*.17,-.05,1.4)),V((s*.2,-.13,1.68))]),'#e09a1c') for s in(-1,1)]; [M.add(*bola((s*.1,-.44,1.25),(.035,.02,.04),1),'#59d4ff',0,True) for s in(-1,1)]; M.objeto('templo/prop_2')
# ---------------------------------------------------------------- MONSTROS NOVOS E VARIANTES DE COR
def variante(f,de,para,troca):
    """Refaz um monstro trocando as cores."""
    g=globals(); L0=g['lin']; T={k.lower():v for k,v in troca.items()}; g['lin']=lambda h:L0(T.get(h.lower(),h)); antes=set(bpy.data.objects); f(); g['lin']=L0
    for o in set(bpy.data.objects)-antes: o.name=o.name.split('.')[0].replace(de+'/',para+'/')
def morcego():
    M=Malha(); c=bola((0,0,1.25),(.27,.25,.27),2,.03); M.add(*c,'#5b3f8f',.08); b=arvore(c)
    for s in(-1,1): olho(M,b,s*.1,1.29,.055,.06,'#ffd23a'); M.add(*casco([V((s*.08,-.02,1.46)),V((s*.24,0,1.42)),V((s*.15,.06,1.44)),V((s*.2,-.02,1.74))]),'#5b3f8f',.08); M.add(*casco([V((s*.045+d,-.245,1.17)) for d in(-.02,.02)]+[V((s*.045,-.22,1.17)),V((s*.045,-.25,1.08))]),'#ffffff')
    boca(M,b,0,1.17,.07,.03); [tubo(M,(s*.08,0,1.03),(s*.1,-.04,.92),.03,.015,'#3a2860',5) for s in(-1,1)]; M.objeto('morcego/corpo',sombra=.15)
    for s,n in((-1,'e'),(1,'d')):
        A=Malha(); P=[(.2,.05),(.42,.34),(.78,.36),(1.0,.08),(.8,-.02),(.68,-.16),(.52,-.05),(.38,-.18),(.22,-.1)]; placa(A,[(s*x,1.25+z) for x,z in P],.02,.03,'#8a5fc9',.1); varre([(s*.2,0,1.28),(s*.42,0,1.6),(s*.78,0,1.62),(s*1.02,0,1.32)],[(.035,.035),(.035,.035),(.028,.028),(.01,.01)],'#3a2860',A,5,.05); A.objeto('morcego/braco_'+n,(s*.2,0,1.27))
def planta():
    M=Malha(); varre([(0,.05,0),(.05,.12,.3),(-.02,.08,.62),(0,-.02,.86)],[(.13,.13),(.1,.1),(.09,.09),(.1,.1)],'#4f8f2f',M,8,.08)
    for i in range(7): a=TAU*i/7; petala(M,(math.sin(a)*.08,-math.cos(a)*.08+.05,.05),(math.sin(a),-math.cos(a),.25),.55,.3,'#6fae2c' if i%2 else '#4f8f2f',.12)
    c=bola((0,-.08,1.12),(.36,.36,.34),2,.02); T=Malha(); cor='#c43a8f'; F=[f for f in c[1]]; vs=c[0]
    sup=[f for f in F if sum(vs[i].z-1.10+(vs[i].y+.08)*.35 for i in f)>0]; inf=[f for f in F if f not in sup]; rt=Matrix.Rotation(-.35,3,'X'); C=V((0,.2,1.12)); up=[C+rt@(v-C) for v in vs]; rt2=Matrix.Rotation(.3,3,'X'); dn=[C+rt2@(v-C) for v in vs]
    M.add(up,sup,cor,.08); M.add(dn,inf,'#a82f78',.08); M.add([C+(v-C)*.93 for v in up],[tuple(reversed(f)) for f in sup],'#5a1430',.05); M.add([C+(v-C)*.93 for v in dn],[tuple(reversed(f)) for f in inf],'#5a1430',.05); b=arvore((up,sup))
    pintas(M,b,C,[(.5,.6,.07),(-.6,.7,.08),(0,1.1,.07)],'#ffd6ee')
    for i in range(7):
        a=-1.1+2.2*i/6; q=C+rt@(V((math.sin(a)*.33,-.08-math.cos(a)*.33,1.13))-C); M.add(*casco([q+V((-.03,0,0)),q+V((.03,0,0)),q+V((0,.03,0)),q+V((0,-.01,-.11))]),'#fffbe8'); q=C+rt2@(V((math.sin(a)*.31,-.08-math.cos(a)*.31,1.08))-C); M.add(*casco([q+V((-.03,0,0)),q+V((.03,0,0)),q+V((0,.03,0)),q+V((0,-.01,.1))]),'#fffbe8')
    M.objeto('planta/corpo',sombra=.15)
def escaravelho():
    M=Malha(); c=torno([(.3,.16),(.5,.2),(.54,.36),(.42,.58),(.2,.7),(.03,.73)],12,True,.01,3,lambda p,a,k:V((p.x*.92,p.y*1.15+.08,p.z))); M.add(*c,'#2e8fc9',.09); b=arvore(c); adesivo(M,b,[(-.02,-1),(.02,-1),(.02,1),(-.02,1)],'#ffcf4a',(0,.1,3),(0,0,-1),(1,0,0),(0,1,0),off=.015,aneis=3); [adesivo(M,b,elip(s*.22,.05,.09,.16,7),'#ffcf4a',(0,.1,3),(0,0,-1),(1,0,0),(0,1,0),off=.02,aneis=2) for s in(-1,1)]
    h=bola((0,-.58,.34),(.24,.2,.2),1,.03); M.add(*h,'#1f5f94',.08); bh=arvore(h); [olho(M,bh,s*.1,.4,.05,.06,'#ff5a2a') for s in(-1,1)]; varre([(0,-.7,.42),(0,-.95,.55),(0,-1.02,.82)],[(.07,.07),(.055,.055),(.005,.005)],'#ffcf4a',M,6,.06); M.objeto('escaravelho/corpo',sombra=.2)
    for s,n in((-1,'e'),(1,'d')):
        A=Malha(); [varre([(s*.36,y,.26),(s*.66,y*1.15,.36),(s*.78,y*1.25,.02)],[(.05,.05),(.045,.045),(.012,.012)],'#1f3f64',A,5,.06) for y in(-.25,.1,.45)]; A.objeto('escaravelho/pe_'+n,(s*.34,.1,.28))
morcego(); planta(); escaravelho()
variante(gosma,'gosma','gosmalava',{'#23a5f5':'#ff6a1a','#b9ecff':'#ffe08a'}); variante(gosma,'gosma','gosmagelo',{'#23a5f5':'#a6e6ff','#b9ecff':'#ffffff'}); variante(gosma,'gosma','gosmaverde',{'#23a5f5':'#8fd13a','#b9ecff':'#eaffb0'})
variante(golem,'golem','golemlava',{CZ:'#54444a',ES:'#3f3238',MU:'#ff7a10'}); variante(golem,'golem','golemgelo',{CZ:'#9ccbe6',ES:'#6fa3c8',MU:'#f4fcff','#ffb01f':'#3fe0ff'}); variante(golem,'golem','golemsol',{CZ:'#e2c68a',ES:'#b08d55',MU:'#ffcf4a','#ffb01f':'#59d4ff'})
variante(fantasma,'fantasma','fantasmagelo',{'#3450bd':'#dff2fb','#2c43a6':'#b9dcf0','#1f2f7d':'#8fb8d8','#e8b56a':'#7fb0d6','#8fdcfb':'#6fc8f5','#a5e8ff':'#e9fbff'}); variante(fantasma,'fantasma','fantasmasol',{'#3450bd':'#f0dca8','#2c43a6':'#e2c68a','#1f2f7d':'#b08d55','#e8b56a':'#2e6fd0','#8fdcfb':'#ffe28a','#a5e8ff':'#fff3c0'})
variante(cogumelo,'cogumelo','cogumeloraio',{'#e4312b':'#3f6fe0','#fbe3b0':'#fff36a'}); variante(morcego,'morcego','morcegofogo',{'#5b3f8f':'#7a2a20','#8a5fc9':'#ff7a2a','#3a2860':'#3f1a18'}); variante(planta,'planta','plantafogo',{'#c43a8f':'#ff7a1f','#a82f78':'#d8451a','#4f8f2f':'#5a3a30','#6fae2c':'#7a4a38'})
# ---------------------------------------------------------------- CHEFE: GUARDIAO SOLAR
def guardiao():
    O1='#ffcf4a'; O2='#e09a1c'; B1='#fff1cf'; AZ='#2e6fd0'; LZ='#fff6b8'; M=Malha()
    tr=torno([(.10,.42),(.24,.62),(.34,.86),(.47,1.12),(.44,1.28),(.2,1.36)],10,True,.01,3,lambda p,a,k:V((p.x,p.y*.72,p.z))); M.add(*tr,O1,.07); b=arvore(tr)
    adesivo(M,b,[(-.2,1.22),(0,1.27),(.2,1.22),(.16,.95),(0,.78),(-.16,.95)],B1,(0,-3,0),off=.02,relevo=.03); gema(M,(0,-.40,1.05),.11,'#59d4ff',1.2)
    for i in range(9): a=TAU*(i+.5)/9; petala(M,(math.sin(a)*.24,-math.cos(a)*.18,.74),(math.sin(a)*.5,-math.cos(a)*.5,-1),.42,.24,AZ if i%2 else B1,0)
    gema(M,(0,0,.30),.13,LZ,1.5)
    # cabeca: mascara de sol
    M.add(*bola((0,-.02,1.62),(.26,.24,.28),2,.01),O2,.06); n=24; 
    placa(M,[(math.sin(TAU*i/n)*(.52 if i%4==0 else .42 if i%4==2 else .31),1.64+math.cos(TAU*i/n)*(.52 if i%4==0 else .42 if i%4==2 else .31)) for i in range(n)],-.1,.07,O1,.06,bis=.05); fc=bola((0,-.17,1.62),(.25,.12,.27),2,.0); M.add(*fc,B1,.03); bf=arvore(fc)
    for s in(-1,1): q=[(s*.05,1.64),(s*.1,1.61),(s*.18,1.63),(s*.17,1.68),(s*.08,1.68)]; adesivo(M,bf,q if s>0 else q[::-1],'#59d4ff',(0,-3,0),off=.03,aneis=2,brilho=True); sobr(M,bf,s*.11,1.71,.075,.02,s,O2,rel=.03)
    adesivo(M,bf,[(-.07,1.5),(.07,1.5),(.04,1.475),(-.04,1.475)],O2,(0,-3,0),off=.02); gema(M,(0,-.26,1.81),.055,'#59d4ff')
    # halo
    rt=Matrix.Rotation(.0,3,'X'); n=28; vs=[V((math.sin(TAU*i/n)*r,.24+y,1.45+math.cos(TAU*i/n)*r)) for r,y in((.86,-.03),(.95,-.03),(.95,.03),(.86,.03)) for i in range(n)]; M.add(vs,[(k*n+i,k*n+(i+1)%n,((k+1)%4)*n+(i+1)%n,((k+1)%4)*n+i) for k in range(4) for i in range(n)],LZ,.06,True)
    for i in range(12): a=TAU*i/12; M.add(*casco([V((math.sin(a+d)*.96,.24+y,1.45+math.cos(a+d)*.96)) for d in(-.07,.07) for y in(-.025,.025)]+[V((math.sin(a)*(1.22 if i%2==0 else 1.1),.24,1.45+math.cos(a)*(1.22 if i%2==0 else 1.1)))]),O1,.06)
    M.objeto('guardiao/corpo',sombra=.08)
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); A.add(*torno([(.2,.0),(.19,.09),(.1,.17),(.02,.19)],9,True,.01)[:1],[],O1) if 0 else None
        g=torno([(.21,-.04),(.2,.07),(.12,.16),(.02,.19)],9,True,.01); A.add([V((s*.52,0,1.22))+Matrix.Rotation(s*.4,3,'Y')@v for v in g[0]],g[1],O1,.06); [petala(A,(s*.6,.04,1.3),(s*.8,.3,z),.5,.18,B1,0) for z in(.9,.5,.15)]
        A.add(*pedra((s*.80,-.16,.86),(.15,.14,.17),4,.3,.02),O2,.06); A.add(*pedra((s*.82,-.22,.60),(.17,.17,.15),5,.3,.02),O1,.07); [A.add(*pedra((s*.82+k*.095,-.36,.52),(.042,.07,.075),6+k,.28,.02),O1,.07) for k in(-1,0,1)]; gema(A,(s*.82,-.39,.68),.06,'#59d4ff')
        A.objeto('guardiao/braco_'+nn,(s*.5,0,1.2),.06)
guardiao()
# ---------------------------------------------------------------- OBJETOS DE CHEFE, COLETAS, NPCs
M=Malha(); r=R(3); tubo(M,(0,0,0),(0,0,.3),.62,.55,'#3a2e34',8,.1); [M.add(*pedra((r.uniform(-.06,.06),r.uniform(-.06,.06),.6+k*.62),(.42,.42,.33),k,.22,.05),'#2e2a3a',.14) for k in range(4)]; [gema(M,(math.sin(a)*.42,-math.cos(a)*.42,.9+k*.5),.07,'#c06bff') for k,a in enumerate((0,2.1,4.2))]; M.objeto('pilar/corpo',sombra=.1)
M=Malha(); tubo(M,(0,0,0),(0,0,.18),.4,.36,'#4a4666',8); tubo(M,(0,0,.18),(0,0,.95),.12,.12,'#6a5fa0',8); tubo(M,(0,0,.95),(0,0,1.25),.18,.42,'#ecd3a0',9); [varre([(math.sin(a)*.36,-math.cos(a)*.36,1.15),(math.sin(a)*.46,-math.cos(a)*.46,1.35),(math.sin(a)*.4,-math.cos(a)*.4,1.55)],[(.05,.05),(.04,.04),(.004,.004)],'#ecd3a0',M,5) for a in(0,2.1,4.2)]; M.objeto('braseiro/corpo')
M=Malha(); [varre([(x,y,1.2),(x*1.2,y,1.45+h*.3),(x,y,1.3+h)],[(.17,.17),(.14,.14),(.01,.01)],c,M,6,.1) for x,y,h,c in((0,0,.8,'#3fd8ff'),(.12,-.1,.5,'#bff6ff'),(-.12,.04,.5,'#59e6ff'))]; M.g=[True]*len(M.g); M.objeto('braseiro/chama')
M=Malha(); tubo(M,(0,0,0),(0,0,.7),.3,.22,'#f1d3a0',9); ch=torno([(.22,.62),(.62,.56),(.68,.68),(.55,.95),(.3,1.12),(.04,1.18)],11,True,.02); M.add(*ch,'#b54ae0',.08); pintas(M,arvore(ch),(0,0,.7),[(0,.5,.13),(-1.2,.4,.12),(1.2,.5,.12),(2.5,.5,.13),(-2.5,.5,.12)],'#f3c6ff'); [gema(M,(math.sin(a)*.5,-math.cos(a)*.5,.5),.05,'#ff9aff') for a in(0,1.6,3.1,4.7)]; M.objeto('broto/corpo',sombra=.1)
M=Malha(); M.add(*bola((0,0,.9),(.42,.42,.42),2,.03),'#fff0a0',.12,True); [M.add(*casco([V((0,0,.9))+q for q in(d*.4+u*.08,d*.4-u*.08,d*.4+w*.08,d*.4-w*.08,d*.72)]),'#ffcf4a',.08,True) for d,u,w in((V((1,0,0)),V((0,1,0)),V((0,0,1))),(V((-1,0,0)),V((0,1,0)),V((0,0,1))),(V((0,1,0)),V((1,0,0)),V((0,0,1))),(V((0,-1,0)),V((1,0,0)),V((0,0,1))),(V((0,0,1)),V((1,0,0)),V((0,1,0))),(V((0,0,-1)),V((1,0,0)),V((0,1,0))))]; M.objeto('orbe/corpo')
def minerio(nome,cor,br):
    M=Malha(); [M.add(*pedra((x,y,z),t,i,.32,.09),'#7d7a80',.1) for i,(x,y,z,t) in enumerate([(0,.05,.3,(.5,.4,.36)),(.4,-.12,.18,(.26,.25,.22)),(-.4,-.08,.16,(.25,.24,.2))])]; [cristal(M,c,h,.1,cor,i,br) for c,h,i in(((0,-.12,.62),.5,(.25,.05)),((.3,-.2,.48),.42,(.5,.6)),((-.3,-.18,.5),.44,(.45,-.6)),((.08,-.42,.36),.38,(.95,.1)),((.55,-.3,.2),.3,(.8,.4)))]; M.objeto('coleta/'+nome,sombra=.12)
minerio('ferro','#cfd6e0',False); minerio('ouro','#ffcf3a',False); minerio('cristal','#b76bff',True)
def erva(nome,cor,br,alt):
    M=Malha(); r=R(4)
    for i in range(6): a=TAU*i/6; petala(M,(0,0,.02),(math.sin(a)*.7,-math.cos(a)*.7,.6),.4,.14,'#5fa83a' if i%2 else '#4a8f30',.05)
    for i in range(3):
        a=TAU*i/3+.4; q=V((math.sin(a)*.17,-math.cos(a)*.17,alt*(.8+.2*i/2))); varre([(0,0,0),q*.6,q],[(.022,.022)]*3,'#4a8f30',M,5); [petala(M,q,(math.sin(b),-math.cos(b),.25),.15,.13,cor,0) for b in[TAU*k/5 for k in range(5)]]; gema(M,q+V((0,0,.03)),.035,'#ffe27a',1,br)
    M.objeto('coleta/'+nome)
erva('erva','#ff7ab8',False,.55); erva('erva_fria','#8fe6ff',True,.6); erva('erva_sol','#ffcf3a',True,.7)
# gaiola do NPC preso
M=Malha(); tubo(M,(0,0,0),(0,0,.12),1.05,1.05,'#5b4632',10); tubo(M,(0,0,2.6),(0,0,2.72),1.05,1.0,'#5b4632',10); [tubo(M,(math.sin(TAU*i/10)*.95,-math.cos(TAU*i/10)*.95,.1),(math.sin(TAU*i/10)*.95,-math.cos(TAU*i/10)*.95,2.6),.045,.045,'#8a93a3',6) for i in range(10)]; tubo(M,(0,0,2.7),(0,0,3.0),.1,.04,'#ffcf4a',6); M.objeto('npc/gaiola')
# acessorios dos moradores (espaco do heroi)
def np_(n,f): M=Malha(); f(M); M.objeto('npc/'+n,(0,-.03,1.51))
def barba(M,cor,L): M.add(*casco([V(q) for q in((-.2,-.30,1.62),(.2,-.30,1.62),(-.24,-.18,1.66),(.24,-.18,1.66),(-.17,-.38,1.56),(.17,-.38,1.56),(-.13,-.33,1.62-L*.7),(.13,-.33,1.62-L*.7),(0,-.36,1.62-L),(0,-.2,1.5))]),cor,.07); [M.add(*bola((s*.09,-.40,1.63),(.11,.05,.045),1),cor,.06) for s in(-1,1)]
def aventalF(M,c1,c2):
    placa(M,[(-.2,1.3),(.2,1.3),(.26,.95),(.28,.6),(-.28,.6),(-.26,.95)],-.27,.04,c1,.05); placa(M,[(-.12,.86),(.12,.86),(.12,.7),(-.12,.7)],-.30,.03,c2,.04)
np_('ferreiro',lambda M:(barba(M,'#c4502a',.34),aventalF(M,'#7a4a28','#5b3820'),tubo(M,(0,0,1.98),(0,.02,2.05),.36,.33,'#8a2f2f',12)))
def palha(M): ab=torno([(.36,1.96),(.68,1.92),(.7,1.95),(.4,2.0),(.33,2.2),(.12,2.27)],14,False,.0); M.add(*ab,'#ecc766',.06); tubo(M,(0,0,1.99),(0,0,2.06),.40,.385,'#d8452f',14); [[petala(M,(math.sin(a)*.4,-math.cos(a)*.4,2.05),(math.sin(a)+math.cos(k)*.5,-math.cos(a)+math.sin(k)*.5,.6),.12,.1,c,0) for k in(0,1.3,2.5,3.8,5)] for a,c in((-.5,'#ff8ac0'),(-.1,'#fff4cf'),(.35,'#b98af0'))]
np_('herborista',lambda M:(palha(M),aventalF(M,'#f2e6c8','#7dc04a')))
def alq(M):
    M.add(*torno([(.40,1.70),(.42,1.86),(.36,2.04),(.2,2.15),(.02,2.18)],12,True,.0),'#f0c39a',.02) if 0 else None
    for s in(-1,1): n=12; vs=[V((s*.14+math.sin(TAU*i/n)*r,-.40+y,1.76+math.cos(TAU*i/n)*r)) for r,y in((.085,-.02),(.115,-.02),(.115,.02),(.085,.02)) for i in range(n)]; M.add(vs,[(k*n+i,k*n+(i+1)%n,((k+1)%4)*n+(i+1)%n,((k+1)%4)*n+i) for k in range(4) for i in range(n)],'#ffcf4a',.04)
    tubo(M,(-.04,-.42,1.77),(.04,-.42,1.77),.014,.014,'#ffcf4a',5); aventalF(M,'#4a9a58','#2f6f3c'); g=torno([(.41,1.9),(.40,2.02),(.30,2.14),(.05,2.2)],12,True,.01); M.add(*g,'#2f6f3c',.05); tubo(M,(0,0,1.88),(0,0,1.95),.43,.43,'#ffcf4a',12)
np_('alquimista',alq)
def mina(M): g=torno([(.43,1.88),(.42,2.0),(.33,2.14),(.05,2.21)],12,True,.0); M.add(*g,'#ffb52a',.05); tubo(M,(0,-.02,1.86),(0,-.02,1.9),.52,.5,'#e0901a',12); tubo(M,(0,-.36,2.03),(0,-.5,2.03),.1,.12,'#6a6f7a',8); tubo(M,(0,-.5,2.03),(0,-.51,2.03),.095,.095,'#fff6b8',8,0,True); aventalF(M,'#5a6a80','#ffb52a')
np_('mineradora',mina)
np_('escriba',lambda M:(barba(M,'#f4f4f0',.62),M.add(*torno([(.40,1.93),(.42,2.02),(.40,2.12),(.34,2.16)],8,False,.0),'#6a2fb0',.05),M.add(*pedra((0,0,2.19),(.46,.46,.03),3,.02,.0),'#7a3cc4',.04),varre([(0,-.1,2.23),(.25,-.35,2.2),(.3,-.42,1.95)],[(.012,.012)]*3,'#ffcf4a',M,4),aventalF(M,'#6a2fb0','#ffcf4a')))
def encF(M): [cristal(M,(math.sin(a)*.55,-math.cos(a)*.35+.05,1.95+.1*math.sin(a*3)),.24,.07,c) for a,c in((0,'#59d4ff'),(1.3,'#ff8ae0'),(2.6,'#ffe27a'),(3.9,'#8aff9a'),(5.2,'#ff7a5a'))]; gema(M,(0,-.40,1.93),.06,'#59d4ff'); tubo(M,(0,0,1.90),(0,0,1.94),.415,.415,'#ffcf4a',14); aventalF(M,'#2a4fb0','#59d4ff')
np_('encantadora',encF)
np_('capita',lambda M:(M.add([V((v.x,v.y,v.z)) for v in torno([(.25,.95),(.29,1.08),(.325,1.22),(.28,1.34)],12,True,.0,3,lambda q,a,k:V((q.x*.98,q.y*(.76 if q.y<0 else .58)-.03,q.z)),False)[0]],torno([(.25,.95),(.29,1.08),(.325,1.22),(.28,1.34)],12,True,fecha=False)[1],'#c9d3de',.05),placa(M,[(math.sin(TAU*i/10)*(.12 if i%2==0 else .05),1.2+math.cos(TAU*i/10)*(.12 if i%2==0 else .05)) for i in range(10)],-.29,.03,'#ffcf4a')))
def merc(M):
    for k,(rr,z) in enumerate(((.42,1.95),(.41,2.05),(.34,2.14),(.22,2.2))): tubo(M,(0,.0,z-.06),(0,.0,z+.06),rr,rr*.95,'#ff9a2a' if k%2==0 else '#f0801a',12); 
    gema(M,(0,-.42,2.0),.065,'#59d4ff'); petala(M,(0,-.4,2.05),(0,.2,1),.3,.16,'#ffffff',0); [varre([(0,-.42,1.63),(s*.12,-.44,1.60),(s*.22,-.42,1.68)],[(.03,.03),(.028,.028),(.004,.004)],'#4a2417',M,5) for s in(-1,1)]; aventalF(M,'#8a2f5a','#ffcf4a')
np_('mercador',merc)
def banca(n,c1,c2,itens):
    M=Malha(); M.add(*pedra((0,0,.45),(1.2,.5,.42),3,.04,.0),'#8a5a32',.07); M.add(*pedra((0,0,.9),(1.3,.6,.05),3,.04,.0),'#b07a45',.05); [tubo(M,(s*1.15,y,0),(s*1.15,y,2.5 if y>0 else 2.2),.05,.05,'#6b4327',6) for s in(-1,1) for y in(.5,-.6)]
    for i in range(8): x0=-1.36+i*.34; q=[V((x0,.62,2.6)),V((x0+.34,.62,2.6)),V((x0+.34,-.85,2.12)),V((x0,-.85,2.12))]; f=[V((x0,-.85,2.12)),V((x0+.34,-.85,2.12)),V((x0+.17,-.87,1.9))]; c=c1 if i%2 else c2; M.add(q,[(0,3,2,1)],c,.03); M.add([v-V((0,0,.02)) for v in q],[(0,1,2,3)],c,.03); M.add(f,[(0,2,1)],c); M.add([v+V((0,.01,0)) for v in f],[(0,1,2)],c)
    itens(M); M.objeto('banca/'+n,sombra=.08)
banca('ervas','#7dc04a','#fff4d8',lambda M:[petala(M,(x,-.1,.95),(math.sin(a),-math.cos(a),1.2),.32,.16,c,0) for x,c in((-.8,'#6fae2c'),(-.3,'#ff7ab8'),(.3,'#8fbf3a'),(.8,'#8fe6ff')) for a in(0,1.2,2.4,3.6,4.8)])
def pots(M): [ (tubo(M,(x,-.1,.95),(x,-.1,1.12),.13,.13,c,9),tubo(M,(x,-.1,1.12),(x,-.1,1.24),.13,.045,c,9),tubo(M,(x,-.1,1.24),(x,-.1,1.32),.05,.05,'#b87a3c',7)) for x,c in((-.85,'#e3202b'),(-.42,'#3f8ff0'),(.0,'#ff9a2a'),(.42,'#7dde5c'),(.85,'#b76bff'))]
banca('pocoes','#4a9a58','#eaffd8',pots)
banca('minerios','#5a6a80','#ffb52a',lambda M:([cristal(M,(x,-.1,.93),.4,.11,c,(.2,i*.3-.4),b) for i,(x,c,b) in enumerate(((-.8,'#cfd6e0',False),(-.25,'#ffcf3a',False),(.3,'#b76bff',True),(.8,'#59d4ff',True)))]))
banca('escriba','#6a2fb0','#f2e6c8',lambda M:[(tubo(M,(x-.16,y,z),(x+.16,y,z),.07,.07,'#f6e6b8',8),tubo(M,(x-.02,y,z),(x+.02,y,z),.078,.078,c,8)) for x,y,z,c in((-.8,-.2,1.02,'#e3202b'),(-.8,.0,1.02,'#3f8ff0'),(-.8,-.1,1.15,'#ffcf3a'),(.0,-.1,1.02,'#b76bff'),(.6,-.2,1.02,'#e3202b'),(.6,.05,1.02,'#7dde5c'))])
banca('encantos','#2a4fb0','#bfe9ff',lambda M:[gema(M,(x,-.1,1.25),.15,c,1.4) for x,c in((-.9,'#ff6a1a'),(-.45,'#7fe0ff'),(0,'#ffe83a'),(.45,'#3f7ff0'),(.9,'#fff6b8'))])
M=Malha(); M.add(*pedra((0,.05,1.3),(1.1,.08,.8),3,.04,.0),'#8a5a32',.07); [tubo(M,(s*1.05,.05,0),(s*1.05,.05,2.3),.07,.07,'#6b4327',6) for s in(-1,1)]; [placa(M,[(x-w,z-h),(x+w,z-h),(x+w,z+h),(x-w,z+h)],-.06,.02,'#f6e6b8',.04) for x,z,w,h in((-.6,1.5,.25,.32),(.05,1.35,.27,.36),(.68,1.55,.22,.3),(-.55,.85,.22,.2))]; [gema(M,(x,-.09,z),.035,'#e3202b',1,False) for x,z in((-.6,1.78),(.05,1.67),(.68,1.82))]; M.objeto('banca/quadro')
# itens soltos
M=Malha(); tubo(M,(-.24,0,.2),(.24,0,.2),.09,.09,'#f6e6b8',9,.04); [tubo(M,(s*.24,0,.2),(s*.3,0,.2),.05,.04,'#b07a45',7) for s in(-1,1)]; tubo(M,(-.03,0,.2),(.03,0,.2),.1,.1,'#e3202b',9); M.objeto('item/pergaminho')
for n,c in(('fogo','#ff6a1a'),('gelo','#8fe6ff'),('raio','#ffe83a'),('agua','#3f7ff0'),('luz','#fff6b8')): M=Malha(); gema(M,(0,0,.32),.2,c,1.3); M.objeto('item/pedra_'+n)
M=Malha(); M.add(*bola((0,0,0),(.07,.07,.07),1),'#ffffff',0,True); M.objeto('item/ponto')
# ---------------------------------------------------------------- MUNDO DE CIMA E SEGREDOS
M=Malha(); [M.add(*pedra((0,-1.85+i*.53,.2+.22*math.cos((-1.85+i*.53)/1.9*1.4)),(1.2,.25,.07),i,.1,.03),'#a8743f' if i%2 else '#95653a',.06) for i in range(8)]; [(varre([(s*1.15,-2.0,.75),(s*1.15,0,1.05),(s*1.15,2.0,.75)],[(.06,.06)]*3,'#7a4a28',M,5),[tubo(M,(s*1.15,y,-.1),(s*1.15,y,.8+.28*math.cos(y/1.9*1.4)),.08,.08,'#6b4327',6) for y in(-1.9,0,1.9)]) for s in(-1,1)]; M.objeto('mundo/ponte')
M=Malha(); varre([(0,0,0),(.12,0,1.0),(.3,0,2.0),(.6,0,2.9)],[(.2,.2),(.16,.16),(.14,.14),(.12,.12)],'#b0824a',M,8,.1); [petala(M,(.6,0,2.9),(math.cos(a),math.sin(a),.35),1.6,.55,'#5fae3a' if i%2 else '#4c9a30',.75) for i,a in enumerate([TAU*i/8 for i in range(8)])]; [M.add(*bola((.6+math.cos(a)*.16,math.sin(a)*.16,2.75),(.11,.11,.11),1),'#7a4a28',.06) for a in(0,2.1,4.2)]; M.objeto('mundo/palmeira',sombra=.1)
M=Malha(); M.add(*bola((0,0,.12),(.9,.75,.22),2,.06),'#e2c07a',.05); [placa(M,[(-.5,-.07),(.5,-.07),(.5,.07),(-.5,.07)],0,.05,'#c4301f') if 0 else M.add(*casco([V((d*x,x,.36+z)) if 1 else 0 for x in(-.45,.45) for z in(0,.03)]+[V((d*x+.09,x-.09*d,.36+z)) for x in(-.45,.45) for z in(0,.03)]),'#c4301f',.05) for d in(-1,1)]; M.objeto('mundo/xis')
M=Malha(); M.add(*pedra((0,0,.18),(.62,.62,.18),3,.2,.02),'#8d8f99',.07); M.add(*pedra((0,0,.55),(.42,.42,.24),4,.15,.02),'#a3a5b0',.07); M.add(*pedra((0,0,.84),(.55,.55,.07),5,.15,.0),'#8d8f99',.06); M.objeto('mundo/altar')
for n,c in(('fogo','#ff6a1a'),('gelo','#8fe6ff'),('raio','#ffe83a'),('agua','#3f7ff0')):
    M=Malha(); M.add(*pedra((0,0,.75),(.34,.26,.75),6,.3,.05),'#7d8089',.1); musgo(M,(0,0,1.5),(.34,.27,.07),3); placa(M,[(0,1.15),(.15,.85),(0,.55),(-.15,.85)],-.27,.04,c,.05,True); M.objeto('mundo/menir_'+n,sombra=.1)
M=Malha(); tubo(M,(0,0,0),(0,0,1.1),.06,.06,'#6b4327',6); M.add(*pedra((0,-.04,1.25),(.55,.05,.28),3,.1,.02),'#a8743f',.07); [M.add(*pedra((0,-.1,1.35-i*.1),(.38-.05*i,.012,.018),4,.0,.0),'#5b3820') for i in range(3)]; M.objeto('mundo/placa')
M=Malha(); r=R(4); [M.add(*pedra((x,y,.07),(.5,.44,.13),i,.35,.08),'#9a9ca6',.08) for i,(x,y) in enumerate([(0,0)])]; M.objeto('mundo/pedra')
M=Malha(); M.add(*bola((0,0,.33),(.21,.28,.2),1,.02),'#ffcf3a',.08,True); M.add(*bola((0,-.2,.6),(.13,.13,.13),1),'#ffcf3a',.06,True); M.add(*casco([V((0,-.42,.58)),V((.04,-.3,.62)),V((-.04,-.3,.62)),V((0,-.3,.55))]),'#ff8a1f'); M.add(*casco([V((dx,y,z)) for dx in(-.02,.02) for y,z in((-.12,.72),(-.28,.72),(-.2,.84))]),'#e2523f'); [tubo(M,(s*.08,0,.18),(s*.08,0,0),.02,.02,'#ff8a1f',5) for s in(-1,1)]; M.objeto('mundo/galinha')
M=Malha(); varre([(-1.3,0,0),(-1.15,0,1.4),(-.55,0,2.3),(.55,0,2.3),(1.15,0,1.4),(1.3,0,0)],[(.35,.35),(.3,.3),(.28,.28),(.28,.28),(.3,.3),(.35,.35)],'#6a6c78',M,7,.12,0,V((0,1,0))); [gema(M,(x,-.3,z),.09,'#c06bff') for x,z in((-1.1,1.3),(0,2.35),(1.1,1.3))]; M.objeto('mundo/arco')
# ---------------------------------------------------------------- MODELOS DOS EFEITOS
def lobo():
    M=Malha(); c='#9dff7a'; d='#5fd84a'
    varre([(0,.75,.62),(0,.35,.70),(0,-.1,.74),(0,-.45,.80)],[(.16,.18),(.2,.22),(.24,.27),(.2,.22)],c,M,8,.12); varre([(0,-.4,.85),(0,-.62,1.0),(0,-.85,1.02)],[(.18,.18),(.17,.17),(.13,.13)],c,M,7,.12); varre([(0,-.85,1.0),(0,-1.18,.95)],[(.1,.09),(.05,.045)],d,M,6,.1)
    for s in(-1,1):
        M.add(*casco([V((s*.05,-.68,1.13)),V((s*.17,-.66,1.1)),V((s*.1,-.58,1.12)),V((s*.13,-.62,1.36))]),d,.1); gema(M,(s*.09,-.98,1.06),.03,'#ffffff')
        varre([(s*.14,-.3,.68),(s*.16,-.6,.4),(s*.15,-.95,.28)],[(.08,.08),(.06,.06),(.04,.04)],d,M,6,.1); varre([(s*.13,.6,.6),(s*.15,.95,.42),(s*.14,1.25,.22)],[(.1,.1),(.06,.06),(.035,.035)],d,M,6,.1)
    varre([(0,.75,.65),(0,1.05,.85),(0,1.4,.9)],[(.08,.08),(.12,.12),(.01,.01)],c,M,6,.12)
    for i in range(6): petala(M,(0,-.45+i*.2,.95-.02*i),(0,.7,1),.3,.16,c,0)
    M.g=[True]*len(M.g); M.objeto('fx/lobo')
def dragao():
    M=Malha(); a='#ff8a1f'; b='#ffd24a'; pts=[(math.sin(i*.9)*.35,-1.2+i*.55,1.0+math.cos(i*.8)*.2) for i in range(9)]; varre(pts,[(.3-.03*i+.02,.3-.03*i+.02) for i in range(9)],a,M,8,.14)
    M.add(*pedra((pts[0][0],-1.5,1.05),(.3,.42,.24),3,.3,.05),b,.1); M.add(*pedra((pts[0][0],-1.95,.98),(.2,.26,.11),4,.3,.05),a,.1); M.add(*pedra((pts[0][0],-1.85,.78),(.17,.26,.06),5,.3,.05),a,.1)
    for s in(-1,1): varre([(pts[0][0]+s*.18,-1.3,1.22),(pts[0][0]+s*.3,-1.0,1.45),(pts[0][0]+s*.28,-.7,1.6)],[(.06,.06),(.045,.045),(.005,.005)],b,M,5); gema(M,(pts[0][0]+s*.2,-1.7,1.15),.05,'#ffffff'); placa(M,[(s*.2,1.0),(s*1.5,1.9),(s*1.2,1.3),(s*1.4,1.0),(s*.9,.95),(s*.8,.7)],-.2,.04,'#ff5a12',.1)
    for i in range(1,8): petala(M,V(pts[i])+V((0,0,.2)),(0,.8,1),.32,.18,b,0)
    M.g=[True]*len(M.g); M.objeto('fx/dragao')
def arvoreF():
    M=Malha(); varre([(0,0,0),(.06,0,1.1),(-.05,.05,2.2),(0,0,3.0)],[(.55,.55),(.38,.38),(.34,.34),(.2,.2)],'#8a6a4a',M,9,.1); [varre([(0,0,.35),(math.sin(a)*.6,-math.cos(a)*.6,.15),(math.sin(a)*1.1,-math.cos(a)*1.1,.0)],[(.2,.2),(.14,.14),(.03,.03)],'#8a6a4a',M,6,.1) for a in[TAU*i/6 for i in range(6)]]
    for x,y,z,r,c in((0,0,3.6,1.3,'#8fe05a'),(.95,.2,3.1,.8,'#6fc83f'),(-.9,.1,3.2,.85,'#7dd64a'),(.1,-.8,3.1,.75,'#a6f06a'),(0,.8,3.2,.8,'#5fb42f'),(0,0,4.4,.8,'#b4ff7a')): M.add(*bola((x,y,z),(r,r,r*.8),1,.1),c,.12,True)
    [gema(M,(math.sin(a)*1.3,-math.cos(a)*1.3,3.2+.4*math.sin(a*3)),.1,'#fff6b8') for a in[TAU*i/7 for i in range(7)]]; M.objeto('fx/arvore')
lobo(); dragao(); arvoreF()
M=Malha(); placa(M,[(-.035,0),(-.05,.3),(0,.48),(.05,.3),(.035,0)],0,.03,'#d8b8ff',.05,True,.2); tubo(M,(0,0,-.16),(0,0,0),.025,.025,'#3a2278',6); M.objeto('fx/adaga')
M=Malha(); n=13
for k,(h,y0) in enumerate(((1.0,0),(.7,.5))):
    vs=[]; 
    for j in range(6):
        t=j/5; vs+=[V(((i/(n-1)*2-1)*2.6,y0-.55*math.sin(t*2.6)*h+.35*t,(math.sin(t*1.5)*1.7*h)*(1-.35*abs(i/(n-1)*2-1)**2)+(.12*(i%2) if j==5 else 0))) for i in range(n)]
    fs=[(j*n+i,j*n+i+1,(j+1)*n+i+1,(j+1)*n+i) for j in range(5) for i in range(n-1)]; M.add(vs,fs,'#3f8ff0' if k==0 else '#2f6fe0',.12); M.add([v+V((0,.02,0)) for v in vs],[tuple(reversed(f)) for f in fs],'#2f6fe0',.1)
    q=vs[5*n:]; [M.add(*bola(q[i],(.24,.2,.17),1,.1,i),'#eafaff',.04,True) for i in range(0,n)]
M.objeto('fx/onda')
M=Malha(); r=R(2); [M.add(*casco([V((x+dx,y+dy,0)) for dx in(-.22,.22) for dy in(-.2,.2)]+[V((x+dx*.6,y+dy*.6,h*.6)) for dx in(-.22,.22) for dy in(-.2,.2)]+[V((x+lx,y-.1,h))]),c,.12) for x,y,h,c,lx in((0,0,1.7,'#8d8078',.1),(.4,.15,1.1,'#75695f',.25),(-.4,.1,1.2,'#9c9086',-.2))]; M.objeto('fx/rocha')
import bpy
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/web/blender/v3.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/web/raw/v3.glb',export_format='GLB',export_yup=True,export_apply=True,export_normals=False,export_texcoords=False,export_vertex_color='ACTIVE',export_animations=False)
print('OBJ',len(bpy.data.objects),'TRI',sum(len(q.vertices)-2 for o in bpy.data.objects for q in o.data.polygons))
