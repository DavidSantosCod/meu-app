# Skin de corpo inteiro: usa o corpo do heroi + as silhuetas do conceito (frente, lado, costas) para gerar UMA malha nova, com esqueleto e pintura.
import sys,json; sys.path.insert(0,'skin'); from base import *
import numpy as np, cv2
from scipy import ndimage as nd
from skimage import measure
G,CONC,CFG,OUT=sys.argv[1:5]; cfg=json.load(open(CFG)); D=0.5
limpa(); arm,me=heroi(G); dg=bpy.context.evaluated_depsgraph_get()
co=np.array([(me.matrix_world@v.co)[:] for v in me.data.vertices],np.float32); tri=np.array([p.vertices[:] for p in me.data.polygons],np.int32)
img=cv2.imread(CONC)[:,:,::-1].copy(); bg=np.median(img[:60].reshape(-1,3),0); dif=np.abs(img.astype(int)-bg).max(2)
def masc():
    m=(dif>22).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)); n,l,s,_=cv2.connectedComponentsWithStats(m); q=np.zeros_like(m)
    for i in range(1,n):
        if s[i,4]>4000:q[l==i]=1
    f=1-q; n,l,s,_=cv2.connectedComponentsWithStats(f)
    for i in range(1,n):
        if s[i,4]<150:q[l==i]=1
    return q
M=masc()
# ---- volume
lo=np.array([-72.,-46.,-3.]); hi=np.array([72.,46.,214.]); N=np.ceil((hi-lo)/D).astype(int); X,Y,Z=[lo[i]+D*(np.arange(N[i])+.5) for i in range(3)]
from scipy.spatial import cKDTree
A,B,Cc=co[tri[:,0]],co[tri[:,1]],co[tri[:,2]]; nt=np.cross(B-A,Cc-A); ar=np.linalg.norm(nt,axis=1)/2; nt/=2*ar[:,None]+1e-9
rg=np.random.default_rng(1); k=np.maximum(3,(ar*22).astype(int)); ti=np.repeat(np.arange(len(tri)),k); u,v=rg.random((2,len(ti))); fl=u+v>1; u[fl]=1-u[fl]; v[fl]=1-v[fl]; pts=A[ti]+(B-A)[ti]*u[:,None]+(Cc-A)[ti]*v[:,None]; tree=cKDTree(pts)
import os; CH=f'/tmp/sdf_{G}.npy'; tem=os.path.exists(CH)
S=np.full(N,13,np.float32); oc=np.zeros(N,bool); ij=((pts-lo)/D).astype(int); oc[ij[:,0],ij[:,1],ij[:,2]]=1; band=nd.distance_transform_edt(~oc)*D<12.5; idx=np.argwhere(band) if not tem else []; 
for q in range(0,len(idx),2000000):
    I=idx[q:q+2000000]; Pq=lo+D*(I+.5); d,j=tree.query(Pq,k=6,workers=2); sg=np.einsum('ijk,ijk->ij',Pq[:,None,:]-pts[j],nt[ti[j]]).sum(1); S[I[:,0],I[:,1],I[:,2]]=d[:,0]*np.where(sg<0,-1,1)
# interior: tudo que nao alcanca o lado de fora
if tem: S=np.load(CH)
else: np.save(CH,S)
casca=np.abs(S)<1.1; r=nd.label(~casca)[0]; dentro=(~casca)&(r!=r[0,0,0]); S=np.where(dentro,-np.abs(S),np.where(~casca,np.abs(S),S))
r=nd.label(S>0)[0]; S=np.where((S>0)&(r!=r[0,0,0]),-1,S); print('sdf',S.min(),S.max(),len(pts))
def sd2(cx,esp,larg):  # distancia assinada da silhueta (cm); esp=-1 espelha
    s=M[:,cx-300:cx+300] if larg=='x' else M[:,max(0,cx-190):cx+190]; w=s.shape[1]//2
    d=nd.distance_transform_edt(1-s)-nd.distance_transform_edt(s); d=nd.gaussian_filter(d,1.2)/ESC; c=X if larg=='x' else Y
    u=np.clip(esp*c*ESC+w,0,s.shape[1]-1); v=np.clip(PE-Z*ESC,0,H-1); return nd.map_coordinates(d,np.meshgrid(v,u,indexing='ij'),order=1).T.astype(np.float32)
f=sd2(VISTAS['frente'][1],1,'x'); c=sd2(VISTAS['costas'][1],-1,'x'); l=sd2(VISTAS['lado'][1],1,'y'); fr=np.minimum(f,c)
# espessura da armadura por regiao: [|x|min,|x|max,ymin,ymax,zmin,zmax,cm]
T=np.full(N,cfg['base'],np.float32); ax=np.abs(X)
for a,b,y0,y1,z0,z1,t in cfg['regioes']:
    T[np.ix_((ax>=a)&(ax<=b),(Y>=y0)&(Y<=y1),(Z>=z0)&(Z<=z1))]=t
T=nd.gaussian_filter(T,5.5); V=S-T
V=np.maximum(V,fr[:,None,:]); V=np.maximum(V,l[None,:,:])
def esfera(p,r):
    i=[slice(max(0,int((p[k]-r-3-lo[k])/D)),int((p[k]+r+3-lo[k])/D)+1) for k in range(3)]; g=np.sqrt((X[i[0]][:,None,None]-p[0])**2+(Y[i[1]][None,:,None]-p[1])**2+(Z[i[2]][None,None,:]-p[2])**2)-r; V[tuple(i)]=np.minimum(V[tuple(i)],g)
for tubo in cfg.get('tubos',[]):
    P=np.array(tubo,float); t=np.linspace(0,len(P)-1,90)
    from scipy.interpolate import CubicSpline
    q=CubicSpline(np.arange(len(P)),P)(t)
    for s in (1,-1):
        for a in q: esfera((a[0]*s,a[1],a[2]),max(.25,a[3]))
V=nd.gaussian_filter(V,.8); vs,fs,_,_=measure.marching_cubes(V,0,spacing=(D,)*3); vs=vs+lo+D/2; fs=fs[:,::-1]
m=bpy.data.meshes.new('skin'); m.from_pydata(vs.tolist(),[],fs.tolist()); m.update(); o=bpy.data.objects.new('skin',m); bpy.context.scene.collection.objects.link(o); print('malha',len(fs))
import bmesh
bm=bmesh.new(); bm.from_mesh(m); 
# joga fora ilhas pequenas
vis=set(); ilhas=[]
for v in bm.verts:
    if v in vis: continue
    p=[v]; vis.add(v); g=[]
    while p:
        a=p.pop(); g.append(a)
        for e in a.link_edges:
            b=e.other_vert(a)
            if b not in vis: vis.add(b); p.append(b)
    ilhas.append(g)
ilhas.sort(key=len); print('ilhas',[len(i) for i in ilhas][-5:])
for g in ilhas[:-1]: bmesh.ops.delete(bm,geom=g,context='VERTS')
bm.normal_update(); vol=bm.calc_volume(signed=True); print('vol',vol)
if vol<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
bm.to_mesh(m); bm.free()
# ---- relevo: dourado e gemas saltam um pouco
hsv=cv2.cvtColor(img,cv2.COLOR_RGB2HSV); ouro=((hsv[:,:,0]>14)&(hsv[:,:,0]<30)&(hsv[:,:,1]>135)&(hsv[:,:,2]>150)&(M>0)).astype(np.float32); ouro=cv2.GaussianBlur(cv2.morphologyEx(ouro,cv2.MORPH_OPEN,np.ones((3,3))),(5,5),0)
P=np.array([v.co[:] for v in m.vertices]); Nn=np.array([v.normal[:] for v in m.vertices]); Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
def amostra(I,vis,P):
    ang,cx=VISTAS[vis]; u=cx+{'frente':P[:,0],'lado':P[:,1],'costas':-P[:,0]}[vis]*ESC; v=PE-P[:,2]*ESC; return nd.map_coordinates(I,[np.clip(v,0,H-1),np.clip(u,0,W-1)],order=1)
wf=np.clip(-Nn[:,1],0,1)**2; wc=np.clip(Nn[:,1],0,1)**2; wl=np.abs(Nn[:,0])**2; Pl=P; r=(amostra(ouro,'frente',P)*wf+amostra(ouro,'costas',P)*wc+amostra(ouro,'lado',P)*wl*(np.abs(P[:,0])>14))
r*=np.where((P[:,2]>120)&(np.abs(P[:,0])<16)&(P[:,2]<158),0,1); P2=P+Nn*(r*cfg.get('relevo',.55))[:,None]
for v,p in zip(m.vertices,P2): v.co=p
m.update()
d=o.modifiers.new('d','DECIMATE'); d.ratio=cfg.get('tris',13000)/len(m.polygons); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); print('final',len(m.polygons))
np.savez('/tmp/skin_prep.npz',M=M)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/skin1.blend')
