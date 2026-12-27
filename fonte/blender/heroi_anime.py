# Heroi no estilo do inventario, modelado a mao no Blender (formas simples, cores chapadas, sombra em um tom e contorno).
# uso: python3 blender/heroi_anime.py <saida.jpg>   (grava tambem blender/heroi_anime.blend e .glb)
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
from PIL import Image
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; col = S.collection
PELE, PELE2 = '#f6b77c', '#dc9560'; CAB, CAB2 = '#8a4a26', '#5e2f17'; VERDE, VERDE2 = '#5b8a32', '#3f6a24'; BEGE, BEGE2 = '#ecd9a0', '#c9b070'; COURO, COURO2 = '#8a4f2a', '#5f3318'; CALCA, CALCA2 = '#6e4830', '#4c2f1c'; OURO, OURO2 = '#f0b42c', '#b97c12'; TRACO = '#2a170d'
def rgb(h): h = h.lstrip('#'); return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4)) + (1,)
mats = {}
def mat(c1, c2=None, nome=None):
    k = c1 + (c2 or ''); 
    if k in mats: return mats[k]
    m = bpy.data.materials.new(nome or k); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission')
    if c2:  # sombra chapada: escurece onde a face vira para baixo ou para longe da luz
        g = n.new('ShaderNodeNewGeometry'); dot = n.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; dot.inputs[1].default_value = Vector((-.45, -.5, .74)).normalized(); cmp = n.new('ShaderNodeMath'); cmp.operation = 'GREATER_THAN'; cmp.inputs[1].default_value = .12
        mix = n.new('ShaderNodeMixRGB'); mix.inputs[1].default_value = rgb(c2); mix.inputs[2].default_value = rgb(c1); l.new(g.outputs['Normal'], dot.inputs[0]); l.new(dot.outputs['Value'], cmp.inputs[0]); l.new(cmp.outputs[0], mix.inputs[0]); l.new(mix.outputs[0], em.inputs[0])
    else: em.inputs[0].default_value = rgb(c1)
    l.new(em.outputs[0], out.inputs[0]); mats[k] = m; return m
# contorno: casca virada do avesso, so aparece por tras
def mtraco():
    m = bpy.data.materials.new('traco'); m.use_nodes = True; n = m.node_tree.nodes; l = m.node_tree.links; n.clear(); out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = rgb(TRACO); tr = n.new('ShaderNodeBsdfTransparent'); g = n.new('ShaderNodeNewGeometry'); mx = n.new('ShaderNodeMixShader'); l.new(g.outputs['Backfacing'], mx.inputs[0]); l.new(em.outputs[0], mx.inputs[1]); l.new(tr.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0]); m.use_backface_culling = True; return m
TR = mtraco(); objs = []
def fim(o, m, traco=.022, liso=True, sub=1):
    o.data.materials.append(m); 
    if liso: [setattr(p, 'use_smooth', True) for p in o.data.polygons]
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if traco: o.data.materials.append(TR); sd = o.modifiers.new('t', 'SOLIDIFY'); sd.thickness = traco; sd.offset = 1; sd.use_flip_normals = True; sd.material_offset = 1; sd.use_rim = False
    objs.append(o); return o
def esfera(nome, pos, esc, m, rot=(0, 0, 0), **k):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, location=pos); o = bpy.context.object; o.name = nome; o.scale = esc; o.rotation_euler = rot; return fim(o, m, sub=0, **k)
def tubo(nome, a, b, r1, r2, m, n=20, **k):  # tronco de cone do ponto a ao ponto b
    a, b = Vector(a), Vector(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.name = nome; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return fim(o, m, sub=0, **k)
def caixa(nome, pos, esc, m, rot=(0, 0, 0), **k):
    bpy.ops.mesh.primitive_cube_add(location=pos); o = bpy.context.object; o.name = nome; o.scale = esc; o.rotation_euler = rot; return fim(o, m, liso=False, sub=0, **k)
def mecha(nome, base, ponta, r, m=None, achata=.55):  # mecha de cabelo: cone curvo e achatado
    a, b = Vector(base), Vector(ponta); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=r, radius2=0, depth=d.length, location=(a + b) / 2); o = bpy.context.object; o.name = nome; q = d.to_track_quat('Z', 'Y'); o.rotation_euler = q.to_euler(); o.scale = (1, achata, 1); return fim(o, m or mat(CAB, CAB2), sub=0, traco=.02)
M = lambda a, b=None: mat(a, b)
# ---------------- cabeca (o personagem tem ~2,9 cabecas de altura; unidade = metro, altura total 1,5)
HZ = 1.14
esfera('cabeca', (0, 0, HZ), (.29, .27, .28), M(PELE, PELE2)); esfera('queixo', (0, -.03, HZ - .13), (.2, .2, .15), M(PELE, PELE2), traco=.02)
for s in (-1, 1): esfera('orelha', (s * .285, .02, HZ - .04), (.05, .035, .075), M(PELE, PELE2)); esfera('orelha2', (s * .292, .0, HZ - .04), (.022, .02, .04), M(PELE2), traco=0)
# olhos grandes de anime: branco, iris verde, pupila, brilho; sobrancelha grossa
for s in (-1, 1):
    x = s * .115; esfera('olho', (x, -.232, HZ - .03), (.062, .03, .082), M('#ffffff'), traco=.012); esfera('iris', (x + s * .004, -.25, HZ - .04), (.043, .02, .062), M('#3f8a2c'), traco=0); esfera('pupila', (x + s * .004, -.262, HZ - .045), (.022, .012, .036), M('#16260f'), traco=0); esfera('brilho', (x - .016, -.27, HZ - .012), (.014, .008, .018), M('#ffffff'), traco=0)
    esfera('cilio', (x, -.238, HZ + .045), (.07, .024, .016), M(TRACO), traco=0, rot=(0, s * -.12, 0)); caixa('sobrancelha', (x + s * .005, -.262, HZ + .078), (.062, .02, .019), M(CAB2), rot=(0, s * .32, 0), traco=0)
esfera('nariz', (0, -.275, HZ - .085), (.014, .012, .01), M(PELE2), traco=0)
bpy.ops.mesh.primitive_torus_add(major_radius=.055, minor_radius=.008, major_segments=24, minor_segments=6, location=(0, -.248, HZ - .13), rotation=(math.radians(78), 0, 0)); b = bpy.context.object; b.name = 'boca'; bm = bmesh.new(); bm.from_mesh(b.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > -.012], context='VERTS'); bm.to_mesh(b.data); fim(b, M(TRACO), traco=0, sub=0)
# cabelo: touca + mechas espetadas (frente, topo, lados e nuca)
esfera('cabelo', (0, .03, HZ + .06), (.31, .3, .27), M(CAB, CAB2)); esfera('nuca', (0, .1, HZ - .06), (.27, .22, .2), M(CAB, CAB2), traco=.02)
import random; random.seed(4)
for ang, el, comp, r in [(-75, 30, .17, .15), (-40, 52, .2, .16), (0, 62, .2, .16), (40, 52, .2, .16), (75, 30, .17, .15), (-115, 12, .16, .14), (115, 12, .16, .14), (-155, 18, .17, .15), (155, 18, .17, .15), (180, 42, .19, .16), (-15, 80, .17, .15), (30, 82, .16, .15), (180, 0, .15, .14), (-135, -18, .13, .12), (135, -18, .13, .12)]:
    a, e = math.radians(ang), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e) * .9 + .14, math.sin(e))); base = Vector((0, .03, HZ + .06)) + d * .17; mecha('mecha', base, base + d * comp + Vector((random.uniform(-.02, .02), random.uniform(.01, .05), .02)), r, achata=.75)
for x, z, c, inc in [(-.2, .15, .15, -.05), (-.085, .19, .15, -.02), (.045, .2, .17, .03), (.17, .17, .15, .05)]:  # franja em mechas grossas, acima das sobrancelhas
    mecha('franja', (x, -.17, HZ + z + .02), (x + inc, -.268, HZ + z - c + .06), .1, achata=.62)
# ---------------- corpo
tubo('pescoco', (0, 0, .8), (0, 0, .9), .075, .07, M(PELE, PELE2), traco=.015)
tubo('tunica', (0, 0, .47), (0, 0, .83), .205, .15, M(VERDE, VERDE2), n=24); tubo('barra', (0, 0, .43), (0, 0, .475), .215, .206, M(BEGE, BEGE2), n=24); esfera('ombros', (0, 0, .8), (.165, .12, .07), M(VERDE, VERDE2))
tubo('gola', (0, 0, .82), (0, 0, .875), .1, .115, M(BEGE, BEGE2), traco=.014); caixa('abertura', (0, -.148, .76), (.03, .012, .06), M(BEGE, BEGE2), traco=.01)
for s in (-1, 1): caixa('cordao', (0, -.163, .76), (.036, .006, .007), M(COURO2), rot=(0, s * .8, 0), traco=0)
tubo('cinto', (0, 0, .575), (0, 0, .63), .198, .19, M(COURO, COURO2), n=24); caixa('fivela', (0, -.2, .602), (.05, .014, .04), M(OURO, OURO2), traco=.012); caixa('fivela2', (0, -.214, .602), (.028, .006, .02), M(COURO2), traco=0)
caixa('fenda', (0, -.213, .5), (.012, .01, .06), M(BEGE, BEGE2), traco=0)
for s in (-1, 1):
    om, cot, pu, mao = Vector((s * .165, 0, .79)), Vector((s * .27, 0, .64)), Vector((s * .35, -.01, .52)), Vector((s * .385, -.015, .455))
    tubo('manga', om, om + (cot - om) * .62, .075, .085, M(VERDE, VERDE2)); tubo('punho_manga', om + (cot - om) * .6, om + (cot - om) * .78, .088, .09, M(BEGE, BEGE2), traco=.015)
    tubo('braco', om + (cot - om) * .7, pu, .058, .052, M(PELE, PELE2)); tubo('bracadeira', cot + (pu - cot) * .1, pu + (pu - cot) * .05, .07, .064, M(COURO, COURO2)); tubo('faixa', cot + (pu - cot) * .45, cot + (pu - cot) * .62, .074, .072, M(COURO2), traco=0)
    esfera('mao', mao, (.062, .05, .072), M(PELE, PELE2), rot=(0, s * -.4, 0)); esfera('dedao', mao + Vector((-s * .035, -.03, .01)), (.025, .025, .04), M(PELE, PELE2), traco=.014)
    q, j, t = Vector((s * .095, 0, .46)), Vector((s * .105, 0, .27)), Vector((s * .11, 0, .06))
    tubo('perna', q, j, .085, .072, M(CALCA, CALCA2)); tubo('cano', j + Vector((0, 0, -.06)), t, .078, .074, M(COURO, COURO2)); tubo('dobra', j + Vector((0, 0, -.07)), j + Vector((0, 0, .02)), .096, .1, M('#a55f33', COURO)); esfera('pe', (s * .115, -.05, .05), (.085, .135, .055), M(COURO, COURO2)); tubo('sola', (s * .115, -.05, .0), (s * .115, -.05, .022), .1, .1, M(COURO2), traco=0)
    objs[-1].scale = (1, 1.45, 1)
bpy.ops.wm.save_as_mainfile(filepath='/home/claude/web/blender/heroi_anime.blend')
# ---------------- fotos
S.render.engine = 'CYCLES'; S.cycles.samples = 8; S.cycles.max_bounces = 6; S.cycles.transparent_max_bounces = 8; S.view_settings.view_transform = 'Standard'; S.render.film_transparent = False; w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#8a8785'); S.render.resolution_x = 620; S.render.resolution_y = 900
L = []
for a, el in ((0, 0), (35, 12), (90, 0), (180, 0), (35, 48)):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); col.objects.link(o); c.type = 'ORTHO'; c.ortho_scale = 1.7; r, e = math.radians(a), math.radians(el); d = Vector((math.sin(r) * math.cos(e), -math.cos(r) * math.cos(e), math.sin(e))); alvo = Vector((0, 0, .76)); o.location = alvo + d * 10; o.rotation_euler = (alvo - o.location).to_track_quat('-Z', 'Y').to_euler(); S.camera = o; S.render.filepath = '/tmp/ha.png'; bpy.ops.render.render(write_still=True); L.append(Image.open('/tmp/ha.png').convert('RGB').copy())
o = Image.new('RGB', (620 * 5, 900)); [o.paste(i, (k * 620, 0)) for k, i in enumerate(L)]; o.save(sys.argv[1], quality=92); print('ok', len(objs), 'pecas')
