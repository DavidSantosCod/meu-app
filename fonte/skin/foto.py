import sys; sys.path.insert(0,'skin'); from base import *
from PIL import Image
arq,out=sys.argv[1:3]; limpa(); bpy.ops.import_scene.gltf(filepath=arq); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; arm.data.pose_position='REST'
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=20; s.view_settings.view_transform='Standard'; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(.75,.8,.85,1); b.inputs[1].default_value=.75
l=bpy.data.lights.new('l','SUN'); l.energy=2; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.8,0,.5); s.collection.objects.link(lo)
L=[]; s.render.resolution_x=520; s.render.resolution_y=880
for a in (0,40,90,180,220):
    s.camera=camera(a,520,880,z0=101); s.camera.data.ortho_scale=225; s.render.filepath='/tmp/f.png'; bpy.ops.render.render(write_still=True); L.append(Image.open('/tmp/f.png').convert('RGB').copy())
o=Image.new('RGB',(520*5,880)); [o.paste(i,(k*520,0)) for k,i in enumerate(L)]; o.save(out)
