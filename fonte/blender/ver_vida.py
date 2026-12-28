import re,sys,math
src=open('/home/claude/web/blender/v3.py').read(); exec(src[:src.index('# ---------------------------------------------------------------- ARMAS')])
src=open('/home/claude/web/blender/v3.py').read(); i=src.index('def cristal'); exec(re.match(r'def cristal.*?\n(?=\S)',src[i:],re.S)[0])
exec(open('/home/claude/web/blender/oficios.py').read()); exec(open('/home/claude/web/blender/vida.py').read())
base=set(o.name for o in bpy.data.objects)
[f() for f in VIDA]
objs=[o for o in bpy.data.objects if o.name not in base]; G={}
for o in objs:
    n=o.name; k=n.split('_')[0] if n.startswith('pet/') else 'vesper' if n.startswith('vesper') else n; G.setdefault(k,[]).append(o)
alvo=sys.argv[1]; ks=[k for k in G if re.search(alvo,k)]; W=float(sys.argv[2]); cols=int(sys.argv[3]); print(ks)
for i,k in enumerate(ks):
    for o in G[k]: o.location=o.location+V(((i%cols)*W,0,-(i//cols)*W*1.1))
for o in bpy.data.objects:
    if o not in [q for k in ks for q in G[k]]: o.hide_render=True
s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; rows=(len(ks)-1)//cols+1; c.ortho_scale=max(cols*W,rows*W*1.1)*1.05; co=bpy.data.objects.new('c',c); s.collection.objects.link(co); s.camera=co
import mathutils; d=mathutils.Vector((-.45,.72,-.45)).normalized(); al=mathutils.Vector(((cols-1)*W/2,0,-(rows-1)*W*.55+W*float(sys.argv[5] if len(sys.argv)>5 else .3))); co.location=al-d*60; co.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
s.render.engine='BLENDER_WORKBENCH'; sh=s.display.shading; sh.light='STUDIO'; sh.color_type='VERTEX'; sh.show_cavity=True; s.display.render_aa='8'; s.view_settings.view_transform='Standard'; s.render.resolution_x=1300; s.render.resolution_y=int(1300*rows*1.1/cols) if rows*1.1<cols else 1300; s.render.filepath=sys.argv[4]; bpy.ops.render.render(write_still=True)
