import sys; sys.path.insert(0,'skin'); from base import *
import numpy as np
from PIL import Image
limpa(); arm,me=heroi(sys.argv[1] if len(sys.argv)>1 else 'homem'); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.cycles.use_denoising=False; s.render.film_transparent=True; s.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=1.0; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1)
for m in me.data.materials: m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1
fol=Image.new('RGB',(W,H),(140,140,140)); L=600 
for n,(ang,cx) in VISTAS.items():
    s.render.resolution_x=L; s.render.resolution_y=H; c=camera(ang,L,H,z0=(PE-H/2)/ESC); s.camera=c; s.render.filepath=f'/tmp/v_{n}.png'; bpy.ops.render.render(write_still=True); i=Image.open(f'/tmp/v_{n}.png').convert('RGBA'); fol.paste(i,(cx-L//2,0),i)
fol.save('skin/base_folha.png')
