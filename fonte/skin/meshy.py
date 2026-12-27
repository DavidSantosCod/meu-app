# Modelo do Meshy -> skin do jogo: reduz a malha, encaixa no corpo base, copia os pesos do esqueleto e exporta.
# uso: meshy.py <homem|mulher> <modelo_meshy.glb> <saida sem extensao> [faces]
import sys, numpy as np; sys.path.insert(0, 'skin'); from base import *
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform
import scipy.sparse as sp
g, ARQ, OUT = sys.argv[1:4]; ALVO = int(sys.argv[4]) if len(sys.argv) > 4 else 16000
limpa(); arm, me = heroi(g); antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=ARQ); novos = [o for o in bpy.data.objects if o not in antes and o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in novos]; bpy.context.view_layer.objects.active = novos[0]
if len(novos) > 1: bpy.ops.object.join()
o = bpy.context.view_layer.objects.active; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
print('meshy', len(o.data.polygons), 'faces')
# a reducao embaralha o mapa da textura original (centenas de ilhas pequenas) e aparecem riscos e pontos escuros.
# Por isso: copia de alta fica como fonte, a malha reduzida ganha um mapa novo e a cor e repintada (bake) da alta para a baixa.
alta = o.copy(); alta.data = o.data.copy(); bpy.context.scene.collection.objects.link(alta)
d = o.modifiers.new('d', 'DECIMATE'); d.ratio = min(1, ALVO / max(1, sum(len(p.vertices) - 2 for p in o.data.polygons))); bpy.ops.object.modifier_apply(modifier='d')
bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=1e-5); bpy.ops.mesh.normals_make_consistent(inside=False)
while len(o.data.uv_layers): o.data.uv_layers.remove(o.data.uv_layers[0])
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.006, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
for p in o.data.polygons: p.use_smooth = True
img = bpy.data.images.new('cor', 1024, 1024, alpha=False); mb = bpy.data.materials.new('pele'); mb.use_nodes = True; tn = mb.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = img; bsb = [n for n in mb.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; mb.node_tree.links.new(tn.outputs[0], bsb.inputs['Base Color']); bsb.inputs['Roughness'].default_value = 1; mb.node_tree.nodes.active = tn
# na fonte, a cor vira emissao pura (sem luz nem brilho) para o bake copiar a pintura como ela e
for m0 in alta.data.materials:
    nt0 = m0.node_tree; b0 = [n for n in nt0.nodes if n.type == 'BSDF_PRINCIPLED'][0]; t0 = b0.inputs['Base Color'].links[0].from_node; em = nt0.nodes.new('ShaderNodeEmission'); nt0.links.new(t0.outputs[0], em.inputs[0]); out0 = [n for n in nt0.nodes if n.type == 'OUTPUT_MATERIAL'][0]; nt0.links.new(em.outputs[0], out0.inputs[0])
o.data.materials.clear(); o.data.materials.append(mb); S = bpy.context.scene; S.render.engine = 'CYCLES'; S.cycles.samples = 1; S.cycles.device = 'CPU'; S.render.bake.use_selected_to_active = True; alt = max(v.co.z for v in o.data.vertices) - min(v.co.z for v in o.data.vertices); S.render.bake.cage_extrusion = alt * .006; S.render.bake.max_ray_distance = alt * .03; S.render.bake.margin = 8
bpy.ops.object.select_all(action='DESELECT'); alta.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.bake(type='EMIT')
# fora das ilhas a imagem fica preta; de longe o jogo mistura esse preto nas emendas e vira pontinho. Espalha a cor vizinha por toda a area vazia.
import cv2
from scipy import ndimage as nd
uv = np.empty(len(o.data.loops) * 2, np.float32); o.data.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); usado = np.zeros((1024, 1024), np.uint8)
for p in o.data.polygons: cv2.fillPoly(usado, [np.round(np.c_[uv[p.loop_start:p.loop_start + p.loop_total, 0], 1 - uv[p.loop_start:p.loop_start + p.loop_total, 1]] * 1024).astype(np.int32)], 1)
px = np.empty(1024 * 1024 * 4, np.float32); img.pixels.foreach_get(px); px = px.reshape(1024, 1024, 4)[::-1].copy(); us = nd.binary_erosion(usado.astype(bool), iterations=1); ii = nd.distance_transform_edt(~us, return_distances=False, return_indices=True); px = px[ii[0], ii[1]]; px[:, :, 3] = 1; img.pixels.foreach_set(px[::-1].ravel()); print('area vazia preenchida:', int((~us).sum()), 'px'); img.pack(); bpy.data.objects.remove(alta); print('cor repintada na malha reduzida')
# encaixe: mesma altura do corpo base, pes no chao, centro entre os pes
mw = me.matrix_world; B = np.array([mw @ v.co for v in me.data.vertices]); V = np.array([v.co[:] for v in o.data.vertices]); hb = B[:, 2].max() - B[:, 2].min()
# o cabelo/penacho muda a altura total: alinha pelo ombro (largura maxima do tronco) e pelo chao
def ombro(P):  # altura em que os bracos saem do tronco: maior largura em x na metade de cima
    z0, z1 = P[:, 2].min(), P[:, 2].max(); zs = np.linspace(z0 + .45 * (z1 - z0), z0 + .8 * (z1 - z0), 40); L = [np.ptp(P[np.abs(P[:, 2] - z) < (z1 - z0) * .01, 0]) if (np.abs(P[:, 2] - z) < (z1 - z0) * .01).any() else 0 for z in zs]; return zs[int(np.argmax(L))] - z0, max(L)
ob, lb = ombro(B); om, lm = ombro(V); e = ob / om; print('escala', round(e, 3), 'largura base/meshy', round(lb, 1), round(lm * e, 1))
V = V * e; pes = V[V[:, 2] < V[:, 2].min() + .08 * hb]; V[:, 0] -= pes[:, 0].mean() - B[B[:, 2] < B[:, 2].min() + .08 * hb][:, 0].mean(); V[:, 1] -= np.median(V[:, 1]) - np.median(B[:, 1]); V[:, 2] -= V[:, 2].min() - B[:, 2].min()
for v, p in zip(o.data.vertices, V): v.co = p
# pesos: do corpo base, no ponto mais proximo, e alisa
bv = BVHTree.FromPolygons([Vector(p) for p in B], [p.vertices[:] for p in me.data.polygons]); gn = [x.name for x in me.vertex_groups]; Wb = np.zeros((len(B), len(gn)), np.float32)
for v in me.data.vertices:
    for x in v.groups: Wb[v.index, x.group] = x.weight
WT = np.zeros((len(V), len(gn)), np.float32)
for k, p in enumerate(V):
    c, n, f, dd = bv.find_nearest(Vector(p)); a = me.data.polygons[f].vertices; A, Bb, C = [Vector(B[j]) for j in a[:3]]; t = barycentric_transform(c, A, Bb, C, Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))); w = np.clip(t[:], 0, 1); w /= w.sum(); WT[k] = w @ Wb[list(a[:3])]
ed = np.array([x.vertices[:] for x in o.data.edges]); A = sp.coo_matrix((np.ones(len(ed) * 2), (np.r_[ed[:, 0], ed[:, 1]], np.r_[ed[:, 1], ed[:, 0]])), (len(V),) * 2).tocsr(); Dg = sp.diags(1 / np.maximum(1, np.asarray(A.sum(1)).ravel())) @ A
for _ in range(6): WT = .5 * WT + .5 * (Dg @ WT)
top = np.argsort(-WT, 1)[:, :4]; Q = np.zeros_like(WT); np.put_along_axis(Q, top, np.take_along_axis(WT, top, 1), 1); Q /= Q.sum(1, keepdims=True)
# a malha nova entra no lugar da antiga (mesmo objeto, mesmo esqueleto)
inv = mw.inverted(); nm = o.data.copy(); 
for v in nm.vertices: v.co = inv @ v.co
me.data = nm; me.vertex_groups.clear(); [me.vertex_groups.new(name=n) for n in gn]
for k in range(len(V)):
    for x in top[k]:
        if Q[k, x] > .004: me.vertex_groups[int(x)].add([k], float(Q[k, x]), 'REPLACE')
for p in nm.polygons: p.use_smooth = True
bpy.data.objects.remove(o)
if not any(x.type == 'ARMATURE' for x in me.modifiers): x = me.modifiers.new('a', 'ARMATURE'); x.object = arm
bpy.ops.wm.save_as_mainfile(filepath=OUT + '.blend'); bpy.ops.export_scene.gltf(filepath=OUT + '.glb', export_animations=False, export_image_format='WEBP', export_image_quality=88); nm.calc_loop_triangles(); print('ok', len(nm.loop_triangles), 'triangulos')
