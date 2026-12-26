# Modela monstros e acessorios no Blender (bpy) a partir do conceito. Frente = -Y, cima = Z.
import bpy, bmesh, math, random
from mathutils import Vector as V, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
MAT={}
for n in('cor','brilho'):
    m=bpy.data.materials.new(n); m.use_nodes=True; a=m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'
    m.node_tree.links.new(a.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color']); MAT[n]=m
class Malha:
    """Junta pedacos coloridos numa malha so."""
    def __init__(s): s.v=[];s.f=[];s.c=[];s.g=[]
    def add(s,vs,fs,cor,var=.0,brilho=False,rnd=random.Random(3)):
        b=len(s.v); s.v+=[V(x) for x in vs]; k=lin(cor)
        for f in fs:
            q=1+rnd.uniform(-var,var); s.f.append([b+i for i in f]); s.c.append((k[0]*q,k[1]*q,k[2]*q,1)); s.g.append(brilho)
        return (list(map(V,vs)),fs)
    def objeto(s,nome,pivo=(0,0,0),sombra=0):
        me=bpy.data.meshes.new(nome); p=V(pivo); me.from_pydata([v-p for v in s.v],[],s.f); me.update()
        me.materials.append(MAT['cor']); me.materials.append(MAT['brilho']); at=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        zs=[v.z for v in s.v]; z0,z1=min(zs),max(zs)
        for i,pl in enumerate(me.polygons):
            pl.use_smooth=False; pl.material_index=1 if s.g[i] else 0
            for li in pl.loop_indices:
                z=s.v[me.loops[li].vertex_index].z; k=1-(sombra*(1-(z-z0)/max(.001,z1-z0)) if not s.g[i] else 0); c=s.c[i]; at.data[li].color=(c[0]*k,c[1]*k,c[2]*k,1)
        me.color_attributes.active_color=at; o=bpy.data.objects.new(nome,me); o.location=p; bpy.context.scene.collection.objects.link(o); return o
def torno(perfil,n=10,torce=True,jit=0,seed=1,mod=None,fecha=True):
    r=random.Random(seed); vs=[];fs=[]; an=[]
    for k,(rad,z) in enumerate(perfil):
        an.append(len(vs))
        for i in range(n):
            a=2*math.pi*(i+(.5 if torce and k%2 else 0))/n; R=rad*(1+r.uniform(-jit,jit)); p=V((R*math.sin(a),-R*math.cos(a),z+r.uniform(-jit,jit)*.12))
            vs.append(mod(p,a,k) if mod else p)
    for k in range(len(perfil)-1):
        A,B=an[k],an[k+1]
        for i in range(n):
            j=(i+1)%n
            if not torce: fs.append((A+i,A+j,B+j,B+i))
            elif k%2==0: fs+= [(A+i,A+j,B+i),(A+j,B+j,B+i)]
            else: fs+= [(A+i,B+j,B+i),(A+i,A+j,B+j)]
    if fecha: fs.append(tuple(reversed(range(n)))); fs.append(tuple(an[-1]+i for i in range(n)))
    return vs,fs
def casco(pts):
    bm=bmesh.new(); [bm.verts.new(p) for p in {tuple(round(c,5) for c in p) for p in pts}]; r=bmesh.ops.convex_hull(bm,input=bm.verts); bmesh.ops.delete(bm,geom=list({g for g in r['geom_interior']+r['geom_unused'] if isinstance(g,bmesh.types.BMVert)}),context='VERTS')
    bmesh.ops.dissolve_limit(bm,angle_limit=.12,verts=bm.verts,edges=bm.edges); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.verts.index_update(); o=([v.co.copy() for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces]); bm.free(); return o
def pedra(c,t,seed,corte=.3,jit=.09,rot=(0,0,0)):
    """Bloco de pedra chanfrado irregular."""
    corte=min(.47,corte*1.35); r=random.Random(seed); P=[]; M=(Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X'))
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                for ax in range(3):
                    q=[sx,sy,sz]; q[ax]*=1-corte*(1+r.uniform(-.35,.35)); q=[x*(1+r.uniform(-jit,jit)) for x in q]; P.append(V(c)+M@V((q[0]*t[0],q[1]*t[1],q[2]*t[2])))
    return casco(P)
def bola(c,t,sub=1,jit=0,seed=1):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); r=random.Random(seed); bm.verts.index_update()
    o=([V((v.co.x*t[0]*(1+r.uniform(-jit,jit))+c[0],v.co.y*t[1]*(1+r.uniform(-jit,jit))+c[1],v.co.z*t[2]*(1+r.uniform(-jit,jit))+c[2])) for v in bm.verts],[tuple(v.index for v in f.verts) for f in bm.faces]); bm.free(); return o
def arvore(p): return BVHTree.FromPolygons([tuple(v) for v in p[0]],p[1])
def adesivo(M,bvh,poli,cor,O=(0,-3,0),dir=(0,1,0),dir_x=(1,0,0),cima=(0,0,1),off=.012,relevo=0,aneis=3,brilho=False):
    """Cola um poligono 2D na superficie do corpo, seguindo o relevo."""
    O,D,X,Z=V(O),V(dir).normalized(),V(dir_x).normalized(),V(cima).normalized(); cx=sum(p[0] for p in poli)/len(poli); cz=sum(p[1] for p in poli)/len(poli); n=len(poli)
    def proj(a,b,k):
        h=bvh.ray_cast(O+X*a+Z*b,D)
        if h[0] is None: h=bvh.find_nearest(O+X*a+Z*b+D*2.4)
        return h[0]-D*(off+relevo*k)
    vs=[proj(cx,cz,1)];fs=[]
    for r in range(1,aneis+1):
        t=r/aneis; vs+=[proj(cx+(p[0]-cx)*t,cz+(p[1]-cz)*t,math.sqrt(max(0,1-t*t))) for p in poli]
    for i in range(n):
        j=(i+1)%n; fs.append((0,1+i,1+j))
        for r in range(aneis-1): a=1+r*n;b=a+n; fs.append((a+i,b+i,b+j,a+j))
    # orienta para fora
    nrm=(vs[fs[0][1]]-vs[fs[0][0]]).cross(vs[fs[0][2]]-vs[fs[0][0]])
    if nrm.dot(D)>0: fs=[tuple(reversed(f)) for f in fs]
    M.add(vs,fs,cor,brilho=brilho)
elip=lambda x,z,a,b,n=12,g=0:[(x+a*math.cos(t)*math.cos(g)-b*math.sin(t)*math.sin(g),z+a*math.cos(t)*math.sin(g)+b*math.sin(t)*math.cos(g)) for t in[2*math.pi*i/n for i in range(n)]]
def olho(M,b,x,z,a,h,cor='#3a1c14',O=(0,-3,0)):
    adesivo(M,b,elip(x,z,a,h),cor,O,off=.012,relevo=.018); adesivo(M,b,elip(x+a*.22,z+h*.4,a*.38,h*.34,8),'#ffffff',O,off=.036)
def boca(M,b,x,z,w,h,O=(0,-3,0),lingua='#f0657a'):
    p=[(x-w,z+h*.35),(x+w,z+h*.35)]+[(x+w*math.cos(t),z+h*.35-h*1.25*math.sin(t)) for t in[math.pi*i/8 for i in range(1,8)]]
    adesivo(M,b,p,'#5a1420',O,off=.012); adesivo(M,b,elip(x,z-h*.5,w*.55,h*.34,10),lingua,O,off=.02)
def sobr(M,b,x,z,w,h,s,cor,O=(0,-3,0),rel=.03):
    # s: lado (+1 direita). Ponta de dentro mais baixa = bravo
    p=[(x-s*w,z-h*1.2),(x-s*w*.95,z+h*.1),(x+s*w,z+h*1.7),(x+s*w*1.05,z+h*.35)]
    adesivo(M,b,p if s>0 else p[::-1],cor,O,off=.022,relevo=rel,aneis=2)
def varre(pts,tam,cor,M,n=4,var=.03,giro=math.pi/4,plano=V((1,0,0)),tampa=True):
    """Varre uma secao ao longo de uma curva. tam: lista (largura,espessura)."""
    vs=[];fs=[]; pts=[V(p) for p in pts]
    for i,p in enumerate(pts):
        t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); a=plano-t*plano.dot(t)
        a=a.normalized() if a.length>1e-4 else V((0,1,0)); b=t.cross(a)
        for k in range(n): q=giro+2*math.pi*k/n; vs.append(p+a*math.cos(q)*tam[i][0]+b*math.sin(q)*tam[i][1])
    for i in range(len(pts)-1):
        for k in range(n): j=(k+1)%n; fs.append((i*n+k,i*n+j,(i+1)*n+j,(i+1)*n+k))
    if tampa: fs+= [tuple(reversed(range(n))),tuple((len(pts)-1)*n+k for k in range(n))]
    return M.add(vs,fs,cor,var)

# ================= GOSMA
def gosma():
    M=Malha(); pf=[(.40,0),(.585,.05),(.64,.19),(.60,.36),(.485,.52),(.33,.655),(.19,.77),(.09,.88),(.02,.985)]
    def m(p,a,k): t=max(0,(p.z-.6)/.4); return p+V((.075*t*t,.0,0))
    c=torno(pf,11,True,.035,4,m); M.add(*c,'#23a5f5',.07); b=arvore(c)
    for x in(-.185,.185): olho(M,b,x,.40,.078,.11)
    boca(M,b,0,.265,.088,.075); adesivo(M,b,[(-.36,.50),(-.27,.62),(-.2,.62),(-.2,.55),(-.30,.47)],'#b9ecff'); adesivo(M,b,elip(-.40,.42,.03,.035,6),'#b9ecff')
    return M.objeto('gosma/corpo',sombra=.22)
# ================= COGUMELO
def cogumelo():
    M=Malha(); t=torno([(.26,.09),(.375,.14),(.395,.27),(.36,.44),(.31,.62),(.30,.76)],10,True,.02,2); M.add(*t,'#f6dcae',.04); b=arvore(t)
    for x in(-.135,.135): olho(M,b,x,.385,.05,.072)
    for s in(-1,1): sobr(M,b,s*.145,.49,.078,.026,s,'#4a2417')
    boca(M,b,0,.265,.066,.05)
    R=Matrix.Rotation(-.17,3,'X')
    ch=torno([(.30,.0),(.60,-.045),(.70,.02),(.695,.12),(.60,.30),(.43,.455),(.23,.545),(.05,.575)],12,True,.02,5); ch=([R@(v)+V((0,.05,.665)) for v in ch[0]],ch[1]); M.add(*ch,'#e4312b',.06)
    baixo=torno([(.28,-.012),(.62,-.052)],12,False,fecha=False); M.add([R@v+V((0,.05,.655)) for v in baixo[0]],[tuple(reversed(f)) for f in baixo[1]]+[],'#d9b27c'); bc=arvore(ch); C=V((0,.05,.72))
    for az,el,r in[(0,.95,.15),(-.75,.52,.125),(.72,.5,.14),(-1.75,.6,.13),(1.8,.62,.14),(3.1,.55,.15),(0,.27,.1),(1.25,.2,.085),(-1.3,.2,.09),(2.5,.25,.09),(-2.5,.25,.09),(3.1,1.3,.1)]:
        d=R@V((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el))); x=d.cross(V((0,0,1))).normalized()*-1; u=x.cross(d)*-1
        adesivo(M,bc,elip(0,0,r,r*.92,7,az),'#fbe3b0',C+d*3,-d,x,u,off=.014,relevo=.012,aneis=2)
    M.objeto('cogumelo/corpo',sombra=.12)
    for s,n in((-1,'e'),(1,'d')):
        A=Malha(); A.add(*bola((s*.45,-.09,.33),(.105,.105,.115),1,.06,s+4),'#d9a463',.05); A.objeto('cogumelo/braco_'+n,(s*.36,-.03,.36))
        A=Malha(); A.add(*pedra((s*.18,-.07,.075),(.135,.18,.075),8+s,.42,.03),'#a8713c',.05); A.objeto('cogumelo/pe_'+n,(s*.17,0,.14))
# ================= FANTASMA
def fantasma():
    M=Malha(); az='#3450bd'; O=(0,-3,0)
    pf=[(.36,.80),(.455,.93),(.50,1.10),(.485,1.27),(.40,1.43),(.25,1.545),(.09,1.60)]
    h=torno(pf,10,True,.02,7,lambda p,a,k:V((p.x,p.y*(1.0 if p.y<0 else 1.08),p.z))); M.add(*h,az,.07); b=arvore(h)
    varre([(0,.10,1.50),(.02,.33,1.60),(.05,.53,1.60),(.07,.68,1.70)],[(.24,.2),(.15,.13),(.085,.08),(.012,.012)],az,M,6,.06)
    ab=[(0,.80),(.20,.885),(.335,1.06),(.335,1.22),(.2,1.37),(0,1.425),(-.2,1.37),(-.335,1.22),(-.335,1.06),(-.20,.885)]
    adesivo(M,b,[(x*1.0,z) for x,z in ab],'#e8b56a',O,off=.03,aneis=3); adesivo(M,b,[(x*.82,1.115+(z-1.115)*.82) for x,z in ab],'#0f1c4d',O,off=.045,aneis=3)
    for s in(-1,1):
        p=[(s*.06,1.09),(s*.10,1.06),(s*.19,1.09),(s*.205,1.19),(s*.12,1.155)]; adesivo(M,b,p if s>0 else p[::-1],'#8ff4ff',O,off=.062,aneis=2,brilho=True)
    # capa curta com pontas
    n=10; V1=[];F=[]
    for i in range(n):
        a=2*math.pi*i/n; V1+= [V((.30*math.sin(a),-.26*math.cos(a),.86)),V((.56*math.sin(a),-.46*math.cos(a),(.55 if i%2 else .63)+(.12 if i in(0,) else 0)))]
    for i in range(n):
        j=(i+1)%n; f=(2*i+1,2*j+1,2*j,2*i)
        if i in(9,0): continue
        F+= [f]
    M.add(V1,F,'#2c43a6',.05); M.add([v*1 for v in V1],[tuple(reversed(f)) for f in F],'#1f2f7d',.03)
    # corpo de neblina com cauda ondulada
    varre([(0,0,.90),(0,-.02,.74),(-.01,-.01,.57),(.03,.04,.42),(.10,.13,.30),(.13,.26,.22),(.08,.40,.20),(.0,.52,.27)],[(.27,.25),(.31,.27),(.27,.24),(.22,.20),(.165,.15),(.11,.10),(.06,.055),(.01,.01)],'#8fdcfb',M,9,.05,0)
    M.objeto('fantasma/corpo',sombra=.18)
    for s,nn in((-1,'e'),(1,'d')):
        A=Malha(); x=s*.44; A.add(*bola((x,-.36,.70),(.115,.13,.095),1,.03,2),'#a5e8ff',.04)
        for k in(-1,0,1): A.add(*bola((x+k*.07,-.47,.655),(.043,.055,.055),1),'#a5e8ff',.04)
        varre([(s*.27,-.08,.80),(s*.38,-.24,.74),(x,-.32,.71)],[(.10,.10),(.12,.12),(.135,.13)],az,A,7,.05,0); A.objeto('fantasma/braco_'+nn,(s*.27,-.05,.80))
# ================= GOLEM
CZ='#8a7f7c'; ES='#756a69'; MU='#7ab82e'
def musgo(M,c,t,seed):
    r=random.Random(seed); n=9; P=[]
    for i in range(n): a=2*math.pi*i/n; k=(1 if i%2 else .72)*(1+r.uniform(-.12,.12)); P+= [V((c[0]+math.sin(a)*t[0]*k,c[1]-math.cos(a)*t[1]*k,c[2]-t[2]*(.9 if i%2 else .3)))]
    topo=[V((c[0]+math.sin(2*math.pi*i/n)*t[0]*.5,c[1]-math.cos(2*math.pi*i/n)*t[1]*.5,c[2]+t[2])) for i in range(n)]
    M.add(P+topo,[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]+[tuple(range(n,2*n))],MU,.1)
def runa(M,peca,x,z,t,O=(0,-4,0),g=.6):
    b=arvore(peca); pts=[(-1,-.9),(-1,1),(1,1),(1,-.6),(-.25,-.6),(-.25,.3),(.35,.3)]; w=.17; co,si=math.cos(g),math.sin(g)
    for a,c in zip(pts,pts[1:]):
        dx,dz=c[0]-a[0],c[1]-a[1]; L=math.hypot(dx,dz); ux,uz=dx/L*w,dz/L*w; q=[(a[0]-ux-uz,a[1]-uz+ux),(a[0]-ux+uz,a[1]-uz-ux),(c[0]+ux+uz,c[1]+uz-ux),(c[0]+ux-uz,c[1]+uz+ux)]
        adesivo(M,b,[(x+t*(p*co-r*si),z+t*(p*si+r*co)) for p,r in q],'#ffb01f',O,off=.014,aneis=2,brilho=True)
def golem():
    M=Malha(); tr=pedra((0,.02,1.13),(.47,.33,.36),11,.34); M.add(*tr,CZ,.16); M.add(*pedra((0,.02,.73),(.27,.22,.14),12,.34),ES,.14)
    runa(M,tr,.02,1.02,.105)
    cb=pedra((0,-.16,1.62),(.27,.25,.22),13,.36,.04); M.add(*cb,CZ,.16); b=arvore(cb); M.add(*pedra((0,-.36,1.47),(.2,.09,.075),19,.3,.04),ES,.04)
    adesivo(M,b,[(-.235,1.58),(-.215,1.70),(0,1.665),(.215,1.70),(.235,1.58),(0,1.545)],'#2a1c1c',(0,-4,0),off=.014)
    for s in(-1,1): p=[(s*.055,1.59),(s*.17,1.585),(s*.195,1.665),(s*.06,1.63)]; adesivo(M,b,p if s>0 else p[::-1],'#ffb01f',(0,-4,0),off=.03,aneis=2,brilho=True)
    musgo(M,(.03,-.08,1.82),(.29,.28,.07),3); musgo(M,(-.24,.05,1.50),(.22,.26,.06),4); musgo(M,(.05,.0,.86),(.33,.29,.06),9)
    M.objeto('golem/corpo',sombra=.18)
    for s,n in((-1,'e'),(1,'d')):
        A=Malha(); A.add(*pedra((s*.60,.02,1.36),(.25,.26,.235),20+s,.38),CZ,.16); A.add(*pedra((s*.73,-.02,1.05),(.14,.15,.17),23+s,.34),ES,.14)
        an=pedra((s*.80,-.08,.72),(.235,.235,.27),26+s,.32); A.add(*an,CZ,.16); runa(A,an,s*.80,.74,.095,g=.6*s)
        A.add(*pedra((s*.80,-.13,.40),(.2,.17,.115),29+s,.34),ES,.14)
        for k in(-1,0,1): A.add(*pedra((s*.80+k*.125,-.28,.38),(.06,.085,.10),33+k+s,.34),CZ,.16)
        musgo(A,(s*.60,.02,1.57),(.31,.31,.08),6+s); musgo(A,(s*.83,-.07,.96),(.27,.27,.07),14+s); A.objeto('golem/braco_'+n,(s*.55,.02,1.36),.12)
        A=Malha(); A.add(*pedra((s*.23,.02,.50),(.145,.15,.16),40+s,.32),ES,.14); A.add(*pedra((s*.27,-.05,.17),(.24,.27,.175),43+s,.36),CZ,.16); musgo(A,(s*.26,-.03,.33),(.27,.29,.06),20+s); A.objeto('golem/pe_'+n,(s*.21,.02,.62),.15)
# ================= REI GOSMA (altura ~1.0, o jogo aumenta)
def rei():
    M=Malha(); lob=lambda a:1+.10*math.sin(a*6+.6)+.03*math.sin(a*3)
    def m(p,a,k): return V((p.x*lob(a),p.y*lob(a),p.z)) if k<3 else p
    c=torno([(.62,0),(.80,.012),(.78,.075),(.63,.135),(.60,.28),(.555,.44),(.46,.60),(.31,.715),(.13,.77)],24,True,.012,9,m); M.add(*c,'#9a35d8',.07); b=arvore(c); D=(0,-3,0)
    for s in(-1,1): olho(M,b,s*.165,.50,.066,.075); sobr(M,b,s*.185,.605,.105,.03,s,'#43166b',rel=.035)
    boca(M,b,0,.34,.155,.085,lingua='#e0506a')
    for s in(-1,1): adesivo(M,b,[(s*.115-.028,.375),(s*.115+.028,.375),(s*.115,.30)][::1],'#fffbe8',D,off=.03,relevo=.02,aneis=2)
    for p in([(-.38,.50),(-.30,.62),(-.22,.67),(-.22,.60),(-.32,.48)],elip(-.44,.36,.035,.05,7),elip(.42,.24,.045,.065,8)): adesivo(M,b,p,'#dc9cff',D)
    ouro='#ffb91f'; Z=.70; n=12; vs=[];fs=[]
    for r0 in(.30,.262):
        for i in range(n): a=2*math.pi*i/n; vs.append(V((r0*math.sin(a),-r0*math.cos(a),Z)))
        for i in range(n): a=2*math.pi*i/n; k=1.13; alto=.25 if i%4==0 else .20 if i%2==0 else .085; vs.append(V((r0*k*math.sin(a),-r0*k*math.cos(a),Z+alto)))
    for i in range(n):
        j=(i+1)%n; fs+= [(i,j,n+j,n+i),(2*n+j,2*n+i,3*n+i,3*n+j),(n+i,n+j,3*n+j,3*n+i),(j,i,2*n+i,2*n+j)]
    M.add(vs,fs,ouro,.06); an=torno([(.315,Z-.015),(.335,Z+.0),(.335,Z+.04),(.32,Z+.055)],12,False,fecha=False); M.add(*an,'#ffd257',.04)
    for i in range(0,n,2):
        a=2*math.pi*i/n; g=.05 if i%4==0 else .034; p=V((.337*math.sin(a),-.337*math.cos(a),Z+.115)); M.add(*bola(p,(g,g,g*1.45),1),'#e02a35',.12)
    M.objeto('rei/corpo',sombra=.2)
# ================= ACESSORIOS
def arco():
    M=Malha(); pr=[]; N=9
    # curva recurva no plano YZ: Z = comprimento, +Y = lado da corda (perto do corpo)
    meia=[(0,0),(.16,.0),(.33,.055),(.50,.17),(.64,.285),(.735,.335),(.80,.30),(.835,.235)]
    pts=[(0,y,-z) for z,y in meia[::-1]]+[(0,y,z) for z,y in meia[1:]]; tm=[(.022,.03),(.026,.036),(.028,.04),(.034,.045),(.042,.05),(.048,.055),(.05,.055),(.045,.05)]; tm=tm+tm[:-1][::-1]
    varre(pts,[(a*1.3,b*1.2) for a,b in tm],'#a3541f',M,4,.05); 
    varre([(0,.0,-.15),(0,-.004,0),(0,.0,.15)],[(.075,.08)]*3,'#5b2d1a',M,6,.05,0)
    for z in(-.165,.165): varre([(0,.0,z-.022),(0,.0,z+.022)],[(.083,.088)]*2,'#f1d3a0',M,6,.03,0)
    varre([(0,.325,-.735),(0,.325,.735)],[(.011,.011)]*2,'#fff0cc',M,4,0); M.objeto('item/arco')
def chapeu():
    M=Malha(); a='#2f51c4'
    def aba(p,an,k): return V((p.x,p.y*1.04,p.z+.05*math.sin(an*2+.4)*(p.xy.length/.6)**2+(.045*max(0,math.cos(an)) if p.xy.length>.5 else 0)))
    ab=torno([(.36,.03),(.60,-.005),(.63,.012),(.60,.04),(.37,.075)],14,False,.0,1,aba,False); M.add(*ab,a,.05); M.add([v for v in ab[0][:28]],[tuple(reversed(f)) for f in ab[1][:14]],'#22409f')
    P=[(0,0,.04),(0,0,.20),(.0,.02,.38),(-.01,.07,.55),(-.03,.16,.69),(-.05,.29,.755),(-.055,.41,.70),(-.05,.46,.60)]; R=[.40,.335,.255,.185,.125,.085,.05,.012]
    varre(P,[(r,r) for r in R],a,M,10,.06,0); fx=torno([(.408,.055),(.415,.07),(.385,.165),(.37,.17)],12,False,fecha=False); M.add(*fx,'#6b3a20',.05)
    for x0,x1,z0,z1 in((-.105,-.065,.035,.20),(.065,.105,.035,.20),(-.105,.105,.035,.07),(-.105,.105,.165,.20)): M.add(*casco([V((x,y+(z-.1)*.2,z)) for x in(x0,x1) for y in(-.455,-.40) for z in(z0,z1)]),'#ffc531',.05)
    M.objeto('item/chapeu')
def pocao():
    M=Malha(); M.add(*torno([(.13,0),(.21,.05),(.245,.16),(.21,.27),(.12,.345),(.085,.37)],10,True,.0),'#e3202b',.08); M.add(*torno([(.088,.36),(.088,.45),(.125,.47),(.125,.50),(.08,.505)],10,False),'#d6ecf8',.03); M.add(*torno([(.07,.50),(.085,.52),(.09,.60),(.075,.62)],8,False),'#b87a3c',.05); M.add(*torno([(.10,.385),(.118,.40),(.118,.425),(.10,.435)],10,False,fecha=False),'#a8662c',.06)
    b=arvore(torno([(.13,0),(.21,.05),(.245,.16),(.21,.27),(.12,.345)],10,True)); adesivo(M,b,[(-.15,.17),(-.13,.25),(-.09,.27),(-.10,.18)],'#ff9aa0'); M.objeto('item/pocao')
def anel():
    M=Malha(); n=14; vs=[];fs=[]
    for i in range(n):
        a=2*math.pi*i/n; d=V((math.sin(a),0,math.cos(a)))
        for r,y in((.17,-.05),(.235,-.055),(.235,.055),(.17,.05)): vs.append(d*r+V((0,y,.24)))
    for i in range(n):
        j=(i+1)%n
        for k in range(4): l=(k+1)%4; fs.append((i*4+k,j*4+k,j*4+l,i*4+l))
    bm=bmesh.new(); vv=[bm.verts.new(v) for v in vs]; [bm.faces.new([vv[i] for i in f]) for f in fs]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.verts.index_update(); fs=[tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
    M.add(vs,fs,'#ffbf26',.08); M.add(*torno([(.07,.455),(.115,.49),(.115,.53),(.09,.54)],8,False),'#ffd257',.05); M.add(*torno([(.085,.53),(.09,.565),(.05,.605)],8,False),'#25b8f5',.14); M.objeto('item/anel')
def mureta():
    M=Malha(); x=-2.0; r=random.Random(4)
    for i,w in enumerate((.86,.70,.92,.74,.78)): M.add(*pedra((x+w/2,0,.17+r.uniform(-.015,.02)),(w/2-.012,.36,.2),60+i,.1,.02),('#5b5e73','#63667c','#575a6e')[i%3],.04); x+=w
    M.objeto('item/mureta',sombra=.15)
for f in(mureta,gosma,cogumelo,fantasma,golem,rei,arco,chapeu,pocao,anel): f()
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/web/blender/monstros.blend')
bpy.ops.export_scene.gltf(filepath='/home/claude/web/raw/monstros.glb',export_format='GLB',export_yup=True,export_apply=True,export_normals=True,export_texcoords=False,export_vertex_color='ACTIVE',export_animations=False)
print('TRI',{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in bpy.data.objects})
