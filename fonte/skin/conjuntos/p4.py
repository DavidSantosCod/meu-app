# passo 3: pinta o rosto dela na textura do modelo masculino. uso: p4.py nome...
import os,bpy,sys,math,cv2,numpy as np
from scipy import ndimage as nd
sys.path.insert(0,'/home/claude'); from troca_ver import foto
for NOME in sys.argv[1:]:
    L,Z0,N=.4,1.17,1600; d=np.load(f'vista/{NOME}_rosto.npz'); R,m,dy,DB=d['R'],d['m'].copy(),d['dy'],d['DB']
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=f'fbx/{NOME}.fbx')
    o=[x for x in bpy.data.objects if x.type=='MESH'][0]; A=[x for x in bpy.data.objects if x.type=='ARMATURE'][0]; me=o.data; me.calc_loop_triangles()
    V=np.array([o.matrix_world@v.co for v in me.vertices]); uv=np.array([l.uv for l in me.uv_layers.active.data]); T=np.array([t.vertices for t in me.loop_triangles]); TL=np.array([t.loops for t in me.loop_triangles])
    px=lambda x:(x+L)/(2*L)*N-.5; pz=lambda z:(Z0+2*L-z)/(2*L)*N-.5
    img={i.name:i for i in bpy.data.images}; mi=nd.binary_erosion(m>0,iterations=14); bs_=[n for n in o.data.materials[0].node_tree.nodes if n.type=='BSDF_PRINCIPLED'][0]; cor=bs_.inputs['Base Color'].links[0].from_node.image; nn_=bs_.inputs['Normal'].links; nor=nn_[0].from_node.inputs['Color'].links[0].from_node.image if nn_ else None; S=cor.size[0]
    def arr(i): a=np.empty(S*S*4,'f4'); i.pixels.foreach_get(a); return a.reshape(S,S,4)
    C=arr(cor); Nn=arr(nor) if nor else np.ones((S,S,4),'f4'); pint=np.zeros((S,S),bool); dono=np.zeros((S,S),bool)
    nz=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]); perto=(V[T][:,:,2].max(1)>1.3)&(V[T][:,:,1].min(1)<0.1)
    for k in range(len(T)):
        p=uv[TL[k]]*S-.5; a0=np.floor(p.min(0)).astype(int).clip(0,S-1); a1=np.ceil(p.max(0)).astype(int).clip(0,S-1); X,Y=np.meshgrid(np.arange(a0[0],a1[0]+1),np.arange(a0[1],a1[1]+1))
        e1,e2=p[1]-p[0],p[2]-p[0]; det=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(det)<1e-9: continue
        q0,q1=X-p[0,0],Y-p[0,1]; b=(q0*e2[1]-q1*e2[0])/det; c=(e1[0]*q1-e1[1]*q0)/det; w=np.stack([1-b-c,b,c],-1); d_=(w>-.02).all(-1)
        dono[Y[d_],X[d_]]=True
        if not perto[k] or not d_.any(): continue
        P=w[d_]@V[T[k]]; u,v=px(P[:,0]),pz(P[:,2]); ui,vi=u.round().astype(int).clip(0,N-1),v.round().astype(int).clip(0,N-1)
        dd=np.abs(P[:,1]-DB[vi,ui]); s=(mi[vi,ui]&(dd<.05))|((m[vi,ui]>0)&(dd<.02)&(nz[k,1]<0))
        if not s.any(): continue
        c_=cv2.remap(R,u[s].astype('f4')[None],v[s].astype('f4')[None],cv2.INTER_LINEAR)[0][:,::-1]/255.
        y,x=Y[d_][s],X[d_][s]; C[y,x,:3]=c_; Nn[y,x,:3]=(.5,.5,1); pint[y,x]=True
    # sangria nas bordas das ilhas do mapa
    idx=nd.distance_transform_edt(~pint,return_distances=False,return_indices=True); g=nd.binary_dilation(pint,iterations=4)&~dono; C[g]=C[idx[0][g],idx[1][g]]
    print('INFO texels',pint.sum()); 
    def grava(i,a,arq):
        # imagem nova no lugar da antiga: a original vem embutida no FBX e o exportador insistiria nela
        n=bpy.data.images.new('novo_'+i.name.split('.')[0],S,S,alpha=False); n.colorspace_settings.name=i.colorspace_settings.name; n.pixels.foreach_set(a.ravel()); n.filepath_raw=arq; n.file_format='PNG'; n.save()
        for m_ in bpy.data.materials:
            for no in (m_.node_tree.nodes if m_.node_tree else []):
                if no.type=='TEX_IMAGE' and no.image==i: no.image=n
    grava(cor,C,f'/home/claude/lote/tex/{NOME}_cor.png');
    if nor: grava(nor,Nn,f'/home/claude/lote/tex/{NOME}_normal.png')
    # triangulos que dividem o mesmo pedaco de textura com outra parte (ficariam com a cor errada): apontam para o vizinho certo
    ce=V[T].mean(1); cu,cv_=px(ce[:,0]).round().astype(int).clip(0,N-1),pz(ce[:,2]).round().astype(int).clip(0,N-1); ff=np.nonzero(perto&(mi[cv_,cu]>0)&(np.abs(ce[:,1]-DB[cv_,cu])<.03)&(nz[:,1]<0))[0]
    tu=(uv[TL[ff]].mean(1)*S-.5).round().astype(int).clip(0,S-1); dif=np.abs(C[tu[:,1],tu[:,0],:3][:,::-1]-R[cv_[ff],cu[ff]]/255.).max(1); Rg=R.astype('u1'); li_=(cv2.dilate(Rg,np.ones((13,13)))-cv2.erode(Rg,np.ones((13,13)))).max(-1)<40; ru=ff[(dif>.22)&li_[cv_[ff],cu[ff]]]; bo=ff[(dif<.08)&li_[cv_[ff],cu[ff]]]; ul=me.uv_layers.active.data
    for k in ru:
        j=bo[np.argmin(np.linalg.norm(ce[bo]-ce[k],axis=1)+np.abs(R[cv_[bo],cu[bo]].astype(float)-R[cv_[k],cu[k]]).max(1)*.01)]; q=uv[TL[j]].mean(0)
        if (np.abs(V[T[k]][:,[0,2]].max(0)-V[T[k]][:,[0,2]].min(0))<.03).all():
            for l in TL[k]: ul[int(l)].uv=q
    print('INFO triangulos corrigidos',len(ru))
    # relevo do rosto dela (nariz, sobrancelha), so nos vertices da frente do rosto
    inv=o.matrix_world.inverted(); n=0; CN=np.array([c.vector[:] for c in me.corner_normals]); face=set()
    for i,v in enumerate(V):
        a,b=int(round(px(v[0]))),int(round(pz(v[2])))
        if 0<=a<N and 0<=b<N and m[b,a] and abs(v[1]-DB[b,a])<.02: me.vertices[i].co=inv@__import__('mathutils').Vector((v[0],v[1]+float(np.clip(dy[b,a],-.02,.02)),v[2])); n+=1; face.add(i)
    me.update(); print('INFO vertices do rosto',n)
    # folhas duplicadas viradas para dentro (apareceriam escuras): desvira
    P_=np.array([o.matrix_world@v.co for v in me.vertices]); vi_=0
    for p in me.polygons:
        q=P_[list(p.vertices)]; c_=q.mean(0); a_,b_=int(round(px(c_[0]))),int(round(pz(c_[2])))
        if 0<=a_<N and 0<=b_<N and mi[b_,a_] and abs(c_[1]-DB[b_,a_])<.03 and np.cross(q[1]-q[0],q[2]-q[0])[1]>0: p.flip(); vi_+=1
    me.update(); print('INFO desvirados',vi_)
    # normais: as do rosto sao refeitas juntando os vertices repetidos na emenda; o resto fica igual ao original
    P=np.array([v.co[:] for v in me.vertices]); ch=[tuple(x) for x in np.round(P/np.ptp(P,0).max()*20000).astype(int)]; soma={}
    for p in me.polygons:
        q=P[list(p.vertices)]; nn=np.cross(q[1]-q[0],q[2]-q[0])
        for v in p.vertices: soma[ch[v]]=soma.get(ch[v],0)+nn
    for li,l in enumerate(me.loops):
        if l.vertex_index in face: w=soma[ch[l.vertex_index]]; CN[li]=w/max(np.linalg.norm(w),1e-12)
    me.normals_split_custom_set([tuple(x) for x in CN])
    bpy.context.view_layer.update(); bpy.ops.wm.save_as_mainfile(filepath=f'/home/claude/lote/sai/{NOME}_f.blend')
    bpy.ops.export_scene.gltf(filepath=f'/home/claude/lote/sai/{NOME}_F.glb',export_format='GLB',export_image_format='JPEG',export_jpeg_quality=92,export_animations=False)
    z=V[:,2].max()-.33
    foto(f'ver/{NOME}_f0.png',(0,0,z),5,0,.75); foto(f'ver/{NOME}_f1.png',(0,0,z),5,.75,.75); foto(f'ver/{NOME}_f2.png',(0,0,z),5,-.75,.75)
