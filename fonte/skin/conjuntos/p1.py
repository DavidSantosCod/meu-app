# vistas de frente (cor pura e profundidade) + foto de corpo + dados. uso: p1.py nome...
import bpy,sys,numpy as np
sys.path.insert(0,'/home/claude'); from troca_ver import foto
from mathutils import Vector
from mathutils.bvhtree import BVHTree
L=.4;N=1600
for nome in sys.argv[1:]:
    bpy.ops.wm.read_factory_settings(use_empty=True); f=f'fbx/{nome}.fbx' if nome!='F' else '/home/claude/troca/F.glb'
    (bpy.ops.import_scene.fbx if f.endswith('fbx') else bpy.ops.import_scene.gltf)(filepath=f)
    o=[x for x in bpy.data.objects if x.type=='MESH'][0]
    if nome=='F': o.location.z+=.951; bpy.context.view_layer.update()
    A=[x for x in bpy.data.objects if x.type=='ARMATURE']; me=o.data; V=[o.matrix_world@v.co for v in me.vertices]; Q=np.array(V); me.calc_loop_triangles()
    top=Q[:,2].max(); hd=(A[0].matrix_world@A[0].data.bones['mixamorig:Head'].head_local) if A and 'mixamorig:Head' in A[0].data.bones else None
    Z0=1.17
    print('INFO',nome,'objs',len([x for x in bpy.data.objects if x.type=='MESH']),'tri',len(me.loop_triangles),'z',Q[:,2].min().round(3),top.round(3),'head',None if hd is None else [round(v,3) for v in hd],'bones',len(A[0].data.bones) if A else 0,'mats',len(me.materials),[ (i.name[:24],tuple(i.size)) for i in bpy.data.images],'acoes',[a.name for a in bpy.data.actions][:2])
    foto(f'ver/{nome}_corpo.png',(0,0,.95),5)
    s=bpy.context.scene; s.display.shading.light='FLAT'; s.view_settings.view_transform='Standard'; s.render.resolution_x=s.render.resolution_y=N; s.render.film_transparent=True
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(c); c.data.type='ORTHO'; c.data.ortho_scale=2*L; c.location=(0,-5,Z0+L); c.rotation_euler=(np.pi/2,0,0); s.camera=c; s.render.filepath=f'/home/claude/lote/vista/{nome}_cor.png'; bpy.ops.render.render(write_still=True)
    t=BVHTree.FromPolygons(V,[tuple(x.vertices) for x in me.loop_triangles]); n=400; D=np.full((n,n),np.nan,'f4')
    for i in range(n):
        for j in range(n):
            h=t.ray_cast(Vector((-L+(j+.5)/n*2*L,-3,Z0+2*L-(i+.5)/n*2*L)),Vector((0,1,0)))
            if h[0]: D[i,j]=h[0].y
    np.save(f'vista/{nome}_prof.npy',D)
