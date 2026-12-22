# The whole statue, from volumes to the shipped model (Blender 5.3, headless; about 5-10 minutes on an M3 Pro):
#   blender -b -P build.py -- <outdir> [--fast]
# 1. figure.py + head.py: volumes at 2.5 mm (body) and 1 mm (head), meshed   2. sculpt.py: folds, wrinkles, locks, stone
# 3. two light meshes (~38k and ~7.5k triangles) sharing one unwrap, the head given ~2.4x the body's texel density
# 4. the high mesh's detail baked to a tangent normal map and an occlusion map (2048)   5. statue.glb (no images inside)
# Frame of the file: life-size metres, y up from the slab's top, he faces +z, his left is +x.
import bpy, sys, os, math, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from sdfkit import Skin
import figure, head, sculpt, look
argv = sys.argv[sys.argv.index('--') + 1:]; OUT = argv[0]; FAST = '--fast' in argv; os.makedirs(OUT, exist_ok=True); T0 = time.time()
log = lambda *a: print(f'[build {time.time() - T0:6.1f}s]', *a, flush=True)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
P, Q = figure.build(.005 if FAST else .0025).polys(); b = Skin(P, Q); log('body', len(P))
P, Q = head.build(.002 if FAST else .0011).polys(); h = Skin(head.world(P), Q); log('head', len(P))
sculpt.body(b); sculpt.head(h, P); log('sculpted')
hb, hh = look.mesh('high_body', b.P, b.Q), look.mesh('high_head', h.P, h.Q); hi = [hb, hh]

def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
def dup(o, n): d = o.copy(); d.data = o.data.copy(); d.name = n; sc.collection.objects.link(d); return d
def mod(o, t, **k):
    only(o); m = o.modifiers.new('m', t)
    for a, v in k.items(): setattr(m, a, v)
    bpy.ops.object.modifier_apply(modifier='m')
def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
# the light meshes: an even remesh first (no slivers), then decimation; only what can be seen is kept
def light(o, name, vox, target):
    d = dup(o, name); only(d); d.data.remesh_voxel_size = vox; bpy.ops.object.voxel_remesh(); mod(d, 'DECIMATE', ratio=target / tris(d)); return d
lb = light(hb, 'lb', .004, 24500); lh = light(hh, 'lh', .0018, 13500)
def unwrap(o, scale):
    # a smoothed twin is unwrapped (its normals vary slowly: big islands), the islands laid on the real mesh
    t = dup(o, 'twin'); mod(t, 'SMOOTH', factor=1.0, iterations=25); only(t); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.002, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty(len(t.data.loops) * 2, np.float32); t.data.uv_layers.active.data.foreach_get('uv', uv)
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    o.data.uv_layers.active.data.foreach_set('uv', uv); bpy.data.objects.remove(t)
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    # texel density: uv area per metre, brought to `scale`
    me = o.data; me.calc_loop_triangles(); lt = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', lt); vt = np.empty_like(lt); me.loop_triangles.foreach_get('vertices', vt)
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    a, b_, c = (co[vt[i::3]] for i in range(3)); A3 = np.linalg.norm(np.cross(b_ - a, c - a), axis=1).sum(); p, q, r = (uv[lt[i::3]] for i in range(3)); d1, d2 = q - p, r - p; A2 = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum()
    me.uv_layers.active.data.foreach_set('uv', (uv * scale * math.sqrt(A3 / A2)).ravel())
unwrap(lb, 1.0); unwrap(lh, 2.4)
only(lb, lh); bpy.ops.object.join(); lo = lb; lo.name = 'statue_lod0'
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0025, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
lo.data.polygons.foreach_set('use_smooth', np.ones(len(lo.data.polygons), bool)); log('lod0', tris(lo))
l1 = dup(lo, 'statue_lod1'); mod(l1, 'DECIMATE', ratio=7500 / tris(lo), delimit={'UV'}); log('lod1', tris(l1))

RES = 1024 if FAST else 2048; sc.render.engine = 'CYCLES'; sc.cycles.samples = 8 if FAST else 32
try:
    pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
    for d in pr.devices: d.use = True
    sc.cycles.device = 'GPU'
except Exception as e: log('no gpu', e)
def material(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m
mat = material('marble'); nt = mat.node_tree; tex = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tex
for o in (lo, l1): o.data.materials.clear(); o.data.materials.append(mat)
hm = material('high')
for o in hi: o.data.materials.clear(); o.data.materials.append(hm)
def image(n, c):
    i = bpy.data.images.new(n, RES, RES, alpha=False); i.colorspace_settings.name = 'Non-Color'; i.generated_color = c; return i
def save(i): i.filepath_raw = os.path.join(OUT, i.name + '.png'); i.file_format = 'PNG'; i.save()
bk = sc.render.bake; bk.margin = 8; bk.cage_extrusion = .006; bk.max_ray_distance = .014
def carry(kind, img, **k):
    tex.image = img; bpy.ops.object.select_all(action='DESELECT')
    for o in hi: o.select_set(True)
    lo.select_set(True); bpy.context.view_layer.objects.active = lo; bk.target = 'IMAGE_TEXTURES'; bk.use_selected_to_active = True; bpy.ops.object.bake(type=kind, **k); save(img)
l1.hide_render = True
carry('NORMAL', image('statue_normal', (.5, .5, 1, 1)), normal_space='TANGENT'); log('normal baked')
# occlusion: first into the high mesh's own vertices (rays start on the true surface), then carried over
sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .09; lo.hide_render = True
for o in hi:
    o.data.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = o.data.color_attributes['ao']
bk.use_selected_to_active = False; bk.target = 'VERTEX_COLORS'
for o in hi: only(o); bpy.ops.object.bake(type='AO')
lo.hide_render = False; n = hm.node_tree; n.nodes.clear(); ca = n.nodes.new('ShaderNodeVertexColor'); ca.layer_name = 'ao'; em = n.nodes.new('ShaderNodeEmission'); ho = n.nodes.new('ShaderNodeOutputMaterial')
n.links.new(ca.outputs[0], em.inputs[0]); n.links.new(em.outputs[0], ho.inputs[0]); sc.cycles.samples = 4
carry('EMIT', image('statue_ao', (1, 1, 1, 1))); log('occlusion baked')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'statue.blend'))
# glTF export turns Blender's z up into y up: turn the y-up meshes to z-up first
nt.nodes.remove(tex)
for o in (lo, l1): o.rotation_euler = (math.radians(90), 0, 0); o.hide_render = False
only(lo, l1); bpy.ops.object.transform_apply(rotation=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'statue.glb'), use_selection=True, export_format='GLB', export_image_format='NONE', export_yup=True, export_normals=True, export_texcoords=True)
log('done', os.path.getsize(os.path.join(OUT, 'statue.glb')))
