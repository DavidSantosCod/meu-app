import bpy,sys,math
from mathutils import Vector,Matrix
def limpa():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def heroi(g='homem'):
    bpy.ops.import_scene.gltf(filepath=f'raw/herois/{g}.glb')
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.name.startswith('model')][0]
    for o in list(bpy.data.objects):
        if o.name.startswith('Icos'): bpy.data.objects.remove(o)
    arm.animation_data_clear() if arm.animation_data else None
    arm.data.pose_position='REST'; bpy.context.view_layer.update()
    return arm,me
ESC=4.0; W,H=1536,1024; PE=950  # pixels por cm; linha do chao
VISTAS={'frente':(0,300),'lado':(90,768),'costas':(180,1236)}  # angulo da camera, centro x na folha
def camera(ang,larg,alt,cx=0,z0=0):
    c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); c.type='ORTHO'; c.clip_end=5000; c.ortho_scale=max(larg,alt)/ESC
    a=math.radians(ang); d=Vector((math.sin(a),-math.cos(a),0)); o.location=d*1000+Vector((0,0,z0)); o.rotation_euler=(math.pi/2,0,a); return o
