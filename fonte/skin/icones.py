# Icones das pecas dos conjuntos novos, tirados da propria skin (frente). uso: icones.py <chave> ... -> site/ui/sets.webp (5 x 11)
import sys,os,subprocess; sys.path.insert(0,'skin')
from PIL import Image,ImageDraw,ImageFilter
import numpy as np, cv2
from scipy import ndimage as ndi
ORD='geada trovao abismo sombra fenix engrenagem fera xogum farao corsario arcano'.split(); C=96
REND='''
import sys; sys.path.insert(0,'skin'); from base import *
arq,out=sys.argv[-2:]; limpa(); bpy.ops.import_scene.gltf(filepath=arq); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; arm.data.pose_position='REST'
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=24; s.view_settings.view_transform='Standard'; s.render.film_transparent=True; w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=w.node_tree.nodes['Background']; b.inputs[0].default_value=(1,1,1,1); b.inputs[1].default_value=.9
l=bpy.data.lights.new('l','SUN'); l.energy=2; lo=bpy.data.objects.new('l',l); lo.rotation_euler=(.9,0,.4); s.collection.objects.link(lo)
s.render.resolution_x=1200; s.render.resolution_y=1760; s.camera=camera(0,1200,1760,z0=110); s.camera.data.ortho_scale=220; s.render.filepath=out; bpy.ops.render.render(write_still=True)
'''
open('/tmp/rend_ic.py','w').write(REND)
def corte(im,x0,x1,z0,z1):  # cm -> pixels (8 px/cm, centro x=600, z=110 no meio)
    e=8; b=im.crop((int(600+x0*e),int(880-(z1-110)*e),int(600+x1*e),int(880-(z0-110)*e))); A=np.array(b); L,n=ndi.label(A[:,:,3]>40)
    if n>1: A[L!=np.argmax(np.bincount(L.ravel())[1:])+1]=0; b=Image.fromarray(A)
    bb=b.getbbox(); b=b.crop(bb) if bb else b
    k=(C-10)/max(b.size); b=b.resize((max(1,int(b.width*k)),max(1,int(b.height*k))),Image.LANCZOS); o=Image.new('RGBA',(C,C)); o.paste(b,((C-b.width)//2,(C-b.height)//2)); return o
def contorno(o):
    a=o.split()[3]; d=a.filter(ImageFilter.MaxFilter(5)); f=Image.new('RGBA',o.size,(60,36,20,255)); f.putalpha(d); f.alpha_composite(o); return f
fol=Image.open('site/ui/sets.webp').convert('RGBA') if os.path.exists('site/ui/sets.webp') else Image.new('RGBA',(5*C,11*C))
for k in sys.argv[1:]:
    j=ORD.index(k) if k in ORD else int(os.environ.get('LINHA',0)); r=f'/tmp/ic_{k}.png'
    if not os.path.exists(r): subprocess.run(['python3','/tmp/rend_ic.py',f'skin/out_{k}_h.glb',r],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    im=Image.open(r).convert('RGBA'); pe=[corte(im,-34,34,150,214),corte(im,-48,48,84,140),corte(im,26,76,50,112),corte(im,0,34,0,52)]
    # capa: forma simples com as duas cores mais fortes da armadura
    px=np.array(corte(im,-20,20,90,135)).reshape(-1,4); px=px[px[:,3]>200][:,:3].astype(np.float32); _,lb,ce=cv2.kmeans(px,3,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,20,1),3,cv2.KMEANS_PP_CENTERS); o=np.argsort(-np.bincount(lb.ravel(),minlength=3)*(ce.max(1)-ce.min(1)+25)); c1=tuple(int(v) for v in ce[o[0]]); c2=tuple(int(v) for v in ce[o[1]])
    S=4; cp=Image.new('RGBA',(C*S,C*S)); d=ImageDraw.Draw(cp); d.polygon([(30*S,14*S),(66*S,14*S),(80*S,78*S),(64*S,84*S),(48*S,78*S),(32*S,84*S),(16*S,78*S)],fill=c1+(255,)); d.polygon([(30*S,14*S),(66*S,14*S),(70*S,30*S),(26*S,30*S)],fill=tuple(int(v*.75) for v in c1)+(255,)); d.rounded_rectangle([26*S,10*S,70*S,20*S],radius=4*S,fill=c2+(255,)); d.ellipse([43*S,9*S,53*S,21*S],fill=tuple(min(255,int(v*1.15)) for v in c2)+(255,)); pe.append(cp.resize((C,C),Image.LANCZOS))
    for i,o in enumerate(pe): fol.paste((0,0,0,0),(i*C,j*C,i*C+C,j*C+C)); fol.alpha_composite(contorno(o),(i*C,j*C))
fol.save('site/ui/sets.webp',quality=90); fol.save('/tmp/sets.png')
