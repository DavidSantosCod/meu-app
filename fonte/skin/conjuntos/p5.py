# passo 4: poe o modelo no esqueleto do jogo (mesmos ossos e giros de descanso) e exporta a skin. uso: p5.py set [h m]
import bpy,sys,os,numpy as np
from mathutils import Matrix,Vector
from mathutils.kdtree import KDTree
SET=sys.argv[1]; MAXT=30000; TEX=1536
DED=['Thumb','Index','Middle','Ring','Pinky']
def limpo(n): return n.split(':')[-1].replace('mixamorig','')
def gira(a,b): return np.array(Vector(a).rotation_difference(Vector(b)).to_matrix())
class T:
    def __init__(s,R,p,q): s.R=np.array(R,float); s.t=np.array(q,float)-s.R@np.array(p,float)  # leva p em q girando R
    def __call__(s,v): return np.asarray(v)@s.R.T+s.t
for sexo in (sys.argv[2:] or 'hm'):
    g=0 if sexo=='h' else 1
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if g: bpy.ops.wm.open_mainfile(filepath=f'sai/{SET}_f.blend')
    else: bpy.ops.import_scene.fbx(filepath=f'fbx/{SET}.fbx')
    o=[x for x in bpy.data.objects if x.type=='MESH'][0]; A=[x for x in bpy.data.objects if x.type=='ARMATURE'][0]
    img=[n for n in o.data.materials[0].node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0].inputs['Base Color'].links[0].from_node.image
    A.data.pose_position='REST'; bpy.context.view_layer.update()
    J={limpo(b.name):np.array((A.matrix_world@b.matrix_local).translation) for b in A.data.bones if 'mixamorig' in b.name}
    if SET in ('xogum',): # dedos do esqueleto dele vieram trocados: usa os do molde
        J={k:v for k,v in J.items() if not('Hand' in k and not k.endswith('Hand'))}
    dono={}
    for b in A.data.bones:
        a=b
        while a and 'mixamorig' not in a.name: a=a.parent
        d_=limpo(a.name) if a else 'Hips'
        if d_ not in J and 'Hand' in d_: d_=d_.split('Hand')[0]+'Hand'
        dono[b.name]=d_
    # menos triangulos so se passar do limite
    o.data.calc_loop_triangles(); nt=len(o.data.loop_triangles)
    for m in list(o.modifiers): o.modifiers.remove(m)
    if nt>MAXT*1.1:
        bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','DECIMATE'); m.ratio=MAXT/nt; bpy.ops.object.modifier_apply(modifier='d')
    me=o.data; MW=np.array(o.matrix_world); V=np.array([v.co[:] for v in me.vertices])@MW[:3,:3].T+MW[:3,3]; CN=np.array([c.vector[:] for c in me.corner_normals])@np.linalg.inv(MW[:3,:3])
    CN/=np.maximum(np.linalg.norm(CN,axis=1),1e-9)[:,None]
    ant=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'/home/claude/lote/molde_{g}.glb'); nov=[x for x in bpy.data.objects if x not in ant]
    B=[x for x in nov if x.type=='ARMATURE'][0]; mo=[x for x in nov if x.type=='MESH' and x.vertex_groups][0]; bpy.context.view_layer.update()
    ESC=.01; K={limpo(b.name):np.array((B.matrix_world@b.matrix_local).translation)*ESC for b in B.data.bones}; nome={limpo(b.name):b.name for b in B.data.bones}
    # tronco e cabeca: so desloca
    med=lambda D,k:(D['Left'+k]+D['Right'+k])/2
    t0=np.array([K['Hips'][0]-med(J,'UpLeg')[0],((med(K,'UpLeg')-med(J,'UpLeg'))[1]+(med(K,'Arm')-med(J,'Arm'))[1])/2,0]); I=np.eye(3); base=T(I,(0,0,0),t0); Tr={k:base for k in K}; P={k:K[k].copy() for k in K}
    info=[]
    for s in('Left','Right'):
        def seg(a,b,pos):
            R=gira(J[s+b]-J[s+a],K[s+b]-K[s+a]); info.append(round(np.degrees(np.arccos(min(1,(np.trace(R)-1)/2))))); return T(R,J[s+a],pos)
        pa=base(J[s+'Arm']); Tr[s+'Arm']=seg('Arm','ForeArm',pa); P[s+'Arm']=pa
        pf=Tr[s+'Arm'](J[s+'ForeArm']); Tr[s+'ForeArm']=seg('ForeArm','Hand',pf); P[s+'ForeArm']=pf
        ph=Tr[s+'ForeArm'](J[s+'Hand']); P[s+'Hand']=ph
        tem=s+'HandMiddle1' in J
        Tr[s+'Hand']=seg('Hand','HandMiddle1',ph) if tem else T(Tr[s+'ForeArm'].R,J[s+'Hand'],ph)
        fs=[s+'Hand'+d+str(k) for d in DED for k in(1,2,3)]; q=[f for f in fs if f in J and f in K]
        for f in fs: Tr[f]=Tr[s+'Hand']
        if q: # dedos que faltam no esqueleto dele: encaixa a mao do molde nos que existem
            a=np.array([K[s+'Hand']]+[K[f] for f in q]); b=np.array([ph]+[Tr[f](J[f]) for f in q]); ca,cb=a.mean(0),b.mean(0); U,S,Vt=np.linalg.svd((a-ca).T@(b-cb)); D=np.diag([1,1,np.sign(np.linalg.det(Vt.T@U.T))]); R=Vt.T@D@U.T; e=(S*np.diag(D)).sum()/((a-ca)**2).sum(); M=lambda v:cb+e*(R@(v-ca))
        else: M=lambda v:v-K[s+'Hand']+ph
        for f in fs:
            if f in K: P[f]=Tr[f](J[f]) if f in J else M(K[f])
        pl=base(J[s+'UpLeg']); P[s+'UpLeg']=pl; Tr[s+'UpLeg']=seg('UpLeg','Leg',pl)
        pj=Tr[s+'UpLeg'](J[s+'Leg']); P[s+'Leg']=pj; Tr[s+'Leg']=seg('Leg','Foot',pj)
        pp=Tr[s+'Leg'](J[s+'Foot']); P[s+'Foot']=pp; Tr[s+'Foot']=T(I,J[s+'Foot'],pp); Tr[s+'ToeBase']=Tr[s+'Foot']
        if s+'ToeBase' in J: P[s+'ToeBase']=Tr[s+'Foot'](J[s+'ToeBase'])
        if s+'Toe_End' in K: P[s+'Toe_End']=P[s+'ToeBase']+K[s+'Toe_End']-K[s+'ToeBase']
    # pesos
    nomes=list(K); ix={n:i for i,n in enumerate(nomes)}; W=np.zeros((len(V),len(nomes))); gi={x.index:dono.get(x.name) for x in o.vertex_groups}
    for i,v in enumerate(me.vertices):
        for e in v.groups:
            d=gi.get(e.group)
            if d is None: continue
            if d not in ix: d=d[:-1]+'1' if d[-1] in '23' and d[:-1]+'1' in ix else 'Hips'
            W[i,ix[d]]+=e.weight
    W/=np.maximum(W.sum(1),1e-9)[:,None]
    Vn=np.zeros_like(V); 
    for n,i in ix.items():
        w=W[:,i]
        if w.any(): Vn+=w[:,None]*Tr[n](V)
    lv=np.array([l.vertex_index for l in me.loops]); CNn=np.zeros_like(CN)
    for n,i in ix.items():
        w=W[lv,i]
        if w.any(): CNn+=w[:,None]*(CN@Tr[n].R.T)
    CNn/=np.maximum(np.linalg.norm(CNn,axis=1),1e-9)[:,None]
    if 'LeftHandMiddle1' not in J: # sem dedos: pega os pesos da mao do molde, pelo ponto mais proximo
        mv=[np.array(mo.matrix_world@v.co)*ESC for v in mo.data.vertices]; gn={x.index:limpo(x.name) for x in mo.vertex_groups}
        for s in('Left','Right'):
            sel=[i for i,v in enumerate(mo.data.vertices) if any(gn[e.group].startswith(s+'Hand') and e.weight>.4 for e in v.groups)]
            mine=np.nonzero(W[:,ix[s+'Hand']]>.5)[0]; a=np.array([mv[i] for i in sel])-K[s+'Hand']; b=Vn[mine]-P[s+'Hand']; kd=KDTree(len(sel)); k_=[(b.max(0)-b.min(0))[c]/(a.max(0)-a.min(0))[c] for c in range(3)]
            for j,x in enumerate((a-a.mean(0))*k_+b.mean(0)): kd.insert(x,j)
            kd.balance(); print('INFO escala da mao',np.round(k_,2))
            for f in K:
                if f.startswith(s+'Hand') and f!=s+'Hand': P[f]=(K[f]-K[s+'Hand']-a.mean(0))*k_+b.mean(0)+P[s+'Hand']
            for i,x in zip(mine,b):
                w0=W[i,ix[s+'Hand']]; W[i,ix[s+'Hand']]=0; tot=0; L=[]
                for _,j,d in kd.find_n(x,4):
                    for e in mo.data.vertices[sel[j]].groups:
                        n=gn[e.group]
                        if n.startswith(s+'Hand'): L.append((n,e.weight/(d+.003))); tot+=L[-1][1]
                for n,w in L: W[i,ix[n]]+=w0*w/tot
    zz=Vn[:,2].min(); Vn[:,2]-=zz
    for f in P:
        if 'Leg' in f or 'Foot' in f or 'Toe' in f or 'Arm' in f or 'Hand' in f: P[f]=P[f]-[0,0,zz]
    # esqueleto do jogo com as juntas deste corpo
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=B; B.select_set(True); B.data.pose_position='POSE'
    if B.animation_data: B.animation_data_clear()
    for pb in B.pose.bones: pb.matrix_basis=Matrix()
    inv=B.matrix_world.inverted(); bpy.ops.object.mode_set(mode='EDIT')
    for eb in B.data.edit_bones: eb.use_connect=False
    for n,p in P.items():
        eb=B.data.edit_bones[nome[n]]; v=eb.tail-eb.head; r=eb.roll; h=inv@Vector(p/ESC); eb.head=h; eb.tail=h+v; eb.roll=r
    bpy.ops.object.mode_set(mode='OBJECT')
    # malha
    im=np.array(inv)
    Vl=(Vn/ESC)@im[:3,:3].T+im[:3,3]
    bpy.data.objects.remove(mo); mw=o.matrix_world.copy(); o.parent=B; o.matrix_parent_inverse=Matrix(); o.matrix_basis=Matrix()
    if me.shape_keys: o.shape_key_clear()
    me.vertices.foreach_set('co',Vl.astype('f4').ravel()); me.update(); me.normals_split_custom_set([tuple(x) for x in CNn])
    o.vertex_groups.clear(); vg={n:o.vertex_groups.new(name=nome[n]) for n in nomes}
    for i in range(len(V)):
        j=np.argsort(-W[i])[:4]; s_=W[i,j].sum()
        for k in j:
            if W[i,k]>.004: vg[nomes[k]].add([i],float(W[i,k]/s_),'REPLACE')
    m=o.modifiers.new('a','ARMATURE'); m.object=B; bpy.data.objects.remove(A)
    if max(img.size)>TEX: img=img.copy(); img.scale(TEX,TEX)
    mt=bpy.data.materials.new('pele'); mt.use_nodes=True; nd=mt.node_tree.nodes; bs=[n for n in nd if n.type=='BSDF_PRINCIPLED'][0]; tx=nd.new('ShaderNodeTexImage'); tx.image=img; mt.node_tree.links.new(tx.outputs[0],bs.inputs['Base Color']); bs.inputs['Roughness'].default_value=1; me.materials.clear(); me.materials.append(mt)
    while len(me.uv_layers)>1: me.uv_layers.remove([u for u in me.uv_layers if not u.active_render][0])
    for a in list(me.color_attributes): me.color_attributes.remove(a)
    for x in list(bpy.data.objects):
        if x not in(o,B): bpy.data.objects.remove(x)
    bpy.data.orphans_purge(); out=f'jogo/{SET}_{g}.glb'
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(out),export_format='GLB',export_image_format='WEBP',export_image_quality=86,export_animations=False,export_all_influences=False)
    print('INFO',SET,g,'tri',nt,'giros',info,'alt',np.round(Vn[:,2].min(),3),np.round(Vn[:,2].max(),3),'kb',os.path.getsize(out)//1024)
