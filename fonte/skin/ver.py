import bpy,sys
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='raw/herois/homem.glb')
for o in bpy.data.objects:
    print(o.type,o.name,o.parent and o.parent.name,[round(x,3) for x in o.dimensions],o.matrix_world.to_scale()[:])
    if o.type=='MESH': print(len(o.data.vertices),len(o.data.polygons),[u.name for u in o.data.uv_layers],[m.name for m in o.data.materials]); co=[o.matrix_world@v.co for v in o.data.vertices]; print([ (round(min(c[i] for c in co),3),round(max(c[i] for c in co),3)) for i in range(3)])
    if o.type=='ARMATURE':
        for b in o.data.bones: print(b.name,[round(x,2) for x in (o.matrix_world@b.head_local)])
print([ (i.name,i.size[:]) for i in bpy.data.images],[a.name for a in bpy.data.actions])
