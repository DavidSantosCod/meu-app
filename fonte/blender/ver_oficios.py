import re
import sys; src=open('/home/claude/web/blender/v3.py').read(); exec(src[:src.index('# ---------------------------------------------------------------- ARMAS')])
src=open('/home/claude/web/blender/v3.py').read(); i=src.index('def cristal'); exec(src[i:src.index('\n',i)] if src[i:src.index('\n',i)].rstrip()[-1]!=':' else re.match(r'def cristal.*?\n(?=\S)',src[i:],re.S)[0])
exec(open('/home/claude/web/blender/oficios.py').read())
for i,f in enumerate(OFICIOS): f(); o=bpy.context.scene.collection.objects[-1]; o=[q for q in bpy.data.objects if q.name.startswith('banca/')][-1]
NM=['forja','armas','mercado','ervas','escriba','pocoes','minerios','encantos','quadro']
s=bpy.context.scene
for i,n in enumerate(NM): o=bpy.data.objects['banca/'+n]; o.location=((i%3)*5.2,0,-(i//3)*5.4); print(n,len(o.data.polygons))
for o in list(bpy.data.objects):
    if not o.name.startswith('banca/'): o.hide_render=True
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=17; co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co
import mathutils; d=mathutils.Vector((.0,-.82,.573)); alvo=mathutils.Vector((5.4,0,-4.2)); co.location=alvo+d*40; co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
s.render.engine='BLENDER_WORKBENCH'; sh=s.display.shading; sh.light='STUDIO'; sh.color_type='VERTEX'; sh.show_cavity=True; s.display.render_aa='8'; s.view_settings.view_transform='Standard'; s.render.resolution_x=1600; s.render.resolution_y=1500; s.render.film_transparent=False; s.world=s.world or bpy.data.worlds.new('w'); s.render.filepath='/tmp/of.png'; bpy.ops.render.render(write_still=True)
