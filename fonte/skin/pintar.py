import sys,json; sys.path.insert(0,'skin'); from base import *
import numpy as np, cv2, ctypes
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from mathutils.bvhtree import BVHTree
G,CONC,CFG,OUT=sys.argv[1:5]; cfg=json.load(open(CFG)); TX=cfg.get('tex',1024)
bpy.ops.wm.open_mainfile(filepath='/tmp/skin1_'+G+'.blend'); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.name.startswith('model')][0]; sk=bpy.data.objects['skin']; M=np.load('/tmp/skin_prep_'+G+'.npz')['M']
img=cv2.imread(CONC)[:,:,::-1].copy(); hsv=cv2.cvtColor(img,cv2.COLOR_RGB2HSV)
V=np.array([v.co[:] for v in sk.data.vertices]); F=[tuple(p.vertices) for p in sk.data.polygons]; nb=len(V); PL=[None]*nb
vol=sum(np.dot(V[f[0]],np.cross(V[f[k]],V[f[k+1]])) for f in F for k in range(1,len(f)-1)); print('volume',vol/6)
if vol<0: F=[f[::-1] for f in F] # faces viradas para dentro: desvira
# ---- saiote: casca propria, recortada pela barra desenhada no conceito
if cfg.get('saiote'):
    q=cfg['saiote']; vest=((hsv[:,:,1]>105)&((hsv[:,:,0]<32)|(hsv[:,:,0]>165))|(hsv[:,:,1]>150))&(M>0); nt,nz=84,8; zt,th=q['topo'],np.linspace(-np.pi,np.pi,nt,endpoint=False)
    def raio(z,a):
        k=np.clip((zt-z)/(zt-q['zbarra']),0,1.4); rx=q['rx'][0]+(q['rx'][1]-q['rx'][0])*k; ry=np.where(np.cos(a)>0,q['rf'][0]+(q['rf'][1]-q['rf'][0])*k,q['rt'][0]+(q['rt'][1]-q['rt'][0])*k); return rx*np.sin(a),q['y0']-ry*np.cos(a)
    hem=[]
    for a in th:
        x,_=raio(q['zbarra'],a); fr=np.cos(a)>0; cx=VISTAS['frente' if fr else 'costas'][1]; u=int(np.clip(cx+(x if fr else -x)*ESC*.97,0,W-1)); v=int(PE-(zt-6)*ESC); gap=0; ult=v
        while v<PE-40*ESC and gap<6:
            if vest[v,u-1:u+2].any(): ult=v; gap=0
            else: gap+=1
            v+=1
        hem.append((PE-ult)/ESC)
    hem=np.array(hem); sn=np.abs(np.sin(th)); bo=sn<.8; hem=np.interp(np.arange(-nt,2*nt),np.concatenate([np.where(bo)[0]+k*nt for k in (-1,0,1)]),np.tile(hem[bo],3))[nt:2*nt]; hem=np.clip(hem,q.get('min',48),zt-10); print('barra',hem.min(),hem.max())
    b=len(V); L=[]
    for esp in (0,1):
        for j in range(nz):
            z=zt+(hem-zt)*(j/(nz-1)); x,y=raio(z,th); s=1-esp*.9/np.hypot(x,y-q['y0']); L+=list(zip(x*s,q['y0']+(y-q['y0'])*s,z)); 
    V=np.vstack([V,L]); i=lambda e,j,k:b+e*nt*nz+j*nt+k%nt
    for j in range(nz-1):
        for k in range(nt): F+=[(i(0,j,k),i(0,j+1,k),i(0,j+1,k+1),i(0,j,k+1)),(i(1,j,k+1),i(1,j+1,k+1),i(1,j+1,k),i(1,j,k))]
    for k in range(nt): F+=[(i(0,nz-1,k),i(1,nz-1,k),i(1,nz-1,k+1),i(0,nz-1,k+1))]
    for n in range(b,len(V)): PL.append(1)
m=bpy.data.meshes.new('skin2'); m.from_pydata(V.tolist(),[],F); m.update(); o=bpy.data.objects.new('S',m); bpy.context.scene.collection.objects.link(o)
if cfg.get('saiote'):
    import bmesh
    bm=bmesh.new(); bm.from_mesh(m); f=[q for q in bm.faces if q.verts[0].index>=nb]; 
    n=sum(((q.calc_center_median()-Vector((0,0,q.calc_center_median().z))).dot(q.normal) for q in f[:200:2])); print('saiote normal',n)
    if n<0: bmesh.ops.reverse_faces(bm,faces=f)
    bm.to_mesh(m); bm.free()
# ---- pesos: do corpo original, no ponto mais proximo
mw=me.matrix_world; bv=BVHTree.FromPolygons([mw@v.co for v in me.data.vertices],[p.vertices[:] for p in me.data.polygons]); gn=[g.name for g in me.vertex_groups]; Wb=np.zeros((len(me.data.vertices),len(gn)),np.float32)
for v in me.data.vertices:
    for g in v.groups: Wb[v.index,g.group]=g.weight
from mathutils.geometry import barycentric_transform,intersect_point_tri
WT=np.zeros((len(V),len(gn)),np.float32)
for k,p in enumerate(V):
    c,n,f,d=bv.find_nearest(Vector(p)); a=me.data.polygons[f].vertices; A,B,C=[mw@me.data.vertices[j].co for j in a]; t=barycentric_transform(c,A,B,C,Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1))); w=np.clip(t[:],0,1); w/=w.sum(); WT[k]=w@Wb[list(a)]
ed=np.array([e.vertices[:] for e in m.edges]); import scipy.sparse as sp; A=sp.coo_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(V),)*2).tocsr(); Dg=sp.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A
for _ in range(5): WT=.5*WT+.5*(Dg@WT)
if cfg.get('saiote'):
    ix=lambda n:gn.index('mixamorig'+n); zt=cfg['saiote']['topo']; s=np.arange(nb,len(V)); WT[s]=0; k=np.clip((zt-V[s,2])/30,0,1)*.62; e=np.clip(V[s,0]/16*.5+.5,0,1); WT[s,ix('Hips')]=1-k; WT[s,ix('LeftUpLeg')]=k*e; WT[s,ix('RightUpLeg')]=k*(1-e)
top=np.argsort(-WT,1)[:,:4]; Q=np.zeros_like(WT); np.put_along_axis(Q,top,np.take_along_axis(WT,top,1),1); Q/=Q.sum(1,keepdims=True)
# ---- UV
bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.004,area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
m=o.data; m.calc_loop_triangles(); LT=np.array([t.loops[:] for t in m.loop_triangles]); VT=np.array([t.vertices[:] for t in m.loop_triangles]); uv=np.array([l.uv[:] for l in m.uv_layers[0].data]); Nn=np.array([v.normal[:] for v in m.vertices]); 
lib=ctypes.CDLL('skin/rast.so')
def rast(tr,w,h,pad=0.):
    tr=np.ascontiguousarray(tr.reshape(-1,9),np.float32); z=np.zeros(w*h,np.float32); i=np.zeros(w*h,np.int32); b=np.zeros(w*h*2,np.float32); pt=lambda a:a.ctypes.data_as(ctypes.c_void_p); lib.rast(len(tr),pt(tr),w,h,pt(z),pt(i),pt(b),ctypes.c_float(pad)); return z.reshape(h,w),i.reshape(h,w),b.reshape(h,w,2)
# texel -> ponto e normal
t=np.concatenate([uv[LT]*TX,np.zeros(LT.shape+(1,))],2); t[:,:,1]=TX-t[:,:,1]; _,ti,bc=rast(t,TX,TX,.02); ok=ti>=0; T=ti[ok]; b3=np.c_[bc[ok],1-bc[ok].sum(1)]; P=np.einsum('ij,ijk->ik',b3,V[VT[T]]); Nt=np.einsum('ij,ijk->ik',b3,Nn[VT[T]]); Nt/=np.linalg.norm(Nt,axis=1,keepdims=True)+1e-9
# imagens sem borda cinza: fora da silhueta repete a cor de dentro
er=cv2.erode(M,np.ones((3,3),np.uint8),iterations=2); ii=nd.distance_transform_edt(er==0,return_distances=False,return_indices=True); I=img[ii[0],ii[1]].astype(np.float32)
C=np.zeros((len(P),3)); S=np.zeros(len(P)); VD=np.zeros(len(P),bool)
for nome,sx,dv in (('frente',1,(0,-1,0)),('costas',-1,(0,1,0)),('lado',1,(1,0,0)),('lado',1,(-1,0,0))):
    cx=VISTAS[nome][1]; dv=np.array(dv,float); lat=V[:,1] if nome=='lado' else sx*V[:,0]; u=cx+lat*ESC; v=PE-V[:,2]*ESC; dep=-(V@dv); zb,_,_=rast(np.stack([u[VT],v[VT],dep[VT]],2),W,H)
    lp=P[:,1] if nome=='lado' else sx*P[:,0]; pu=cx+lp*ESC; pv=PE-P[:,2]*ESC; zz=zb[np.clip(pv.astype(int),0,H-1),np.clip(pu.astype(int),0,W-1)]; vis=(-(P@dv)-zz<1.3); nv=np.clip(Nt@dv,0,1); w=nv**7*vis*(nv>.18)
    cor=np.stack([nd.map_coordinates(I[:,:,k],[pv-.5,pu-.5],order=1,mode='nearest') for k in range(3)],1)
    if nome=='lado': # olhos e joias dos ombros ja vem da frente e das costas: de lado repetiriam
        w*=.8; vd=(cor[:,1]>cor[:,0]*1.15)&(cor[:,1]>cor[:,2]*1.15); vd=vd&(np.abs(P[:,0])>22)&(P[:,2]>98)&(P[:,2]<146); w[vd]=0; VD=vd if nome=='lado' and dv[0]>0 else VD|vd
    C+=cor*w[:,None]; S+=w; print(nome,'vis',vis.mean(),'nv',(nv>.18).mean(),'w',(w>0).mean(),'dz',np.percentile(-(P@dv)-zz,[5,50,95]))
# partes que se escondem entre si (dentro das pernas e dos bracos): a mesma pintura vista de lado
rest=(S<.03)&(np.abs(Nt[:,0])>.45)&((P[:,2]<58)|(np.abs(P[:,0])>30))&~VD; pu=VISTAS['lado'][1]+P[rest,1]*ESC; pv=PE-P[rest,2]*ESC; C[rest]=np.stack([nd.map_coordinates(I[:,:,k],[pv-.5,pu-.5],order=1,mode='nearest') for k in range(3)],1); S[rest]=1; bom=S>.004; C[bom]/=S[bom,None]; print('coberto',bom.mean()); kd=cKDTree(np.c_[P[bom]]); d,j=kd.query(P[~bom],k=6,workers=2)
if cfg.get('tubos'): # cabelo perto dos chifres nao herda a cor deles
    tb=np.array([q for t in cfg['tubos'] for q in t]); tb=np.vstack([tb,tb*[-1,1,1,1]]); lon=lambda p:np.min(np.linalg.norm(p[:,None]-tb[None,:,:3],axis=2)-tb[None,:,3],1)>2.2
    q=np.where(~bom)[0]; al=q[(P[q,2]>168)]; al=al[lon(P[al])]; cor=C; f=np.where(bom&(P[:,2]>150))[0]; f=f[(C[f,0]<150)&(C[f,0]>C[f,2]*1.2)&(C[f,0]<C[f,1]*2)]; dd,jj=cKDTree(P[f]).query(P[al],k=6); fix=(al,C[f][jj].mean(1))
wj=1/(d+.05); C[~bom]=(C[bom][j]*wj[:,:,None]).sum(1)/wj.sum(1)[:,None]
if cfg.get('tubos'): C[fix[0]]=fix[1]
tex=np.zeros((TX,TX,3),np.float32); tex[ok]=C; ii=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True); tex=tex[ii[0],ii[1]].clip(0,255).astype(np.uint8); cv2.imwrite(OUT+'.png',tex[:,:,::-1])
# ---- volta para o objeto com esqueleto e exporta
inv=mw.inverted(); m.transform(inv); me.modifiers.clear() if False else None; velho=me.data; me.data=m; me.vertex_groups.clear()
for n in gn: me.vertex_groups.new(name=n)
for k in range(len(V)):
    for g in top[k]:
        if Q[k,g]>.004: me.vertex_groups[int(g)].add([k],float(Q[k,g]),'REPLACE')
for p in m.polygons: p.use_smooth=True
bpy.data.objects.remove(o); bpy.data.objects.remove(sk); mt=bpy.data.materials.new('pele'); mt.use_nodes=True; nt=mt.node_tree; im=bpy.data.images.load(bpy.path.abspath(__import__('os').path.abspath(OUT+'.png'))); tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=im; nt.links.new(tn.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=1; m.materials.clear(); m.materials.append(mt)
if not any(x.type=='ARMATURE' for x in me.modifiers): x=me.modifiers.new('a','ARMATURE'); x.object=arm
bpy.ops.wm.save_as_mainfile(filepath=OUT+'.blend'); bpy.ops.export_scene.gltf(filepath=OUT+'.glb',export_animations=False,export_image_format='WEBP',export_image_quality=88); print('ok',len(m.loop_triangles))
