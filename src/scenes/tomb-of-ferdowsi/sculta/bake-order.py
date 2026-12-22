# order.glb (sculta) -> the shipped column: ambient occlusion baked into the vertices, and a light version for far off.
#   blender -b -P bake-order.py -- order.glb out.glb
import bpy, sys, numpy as np
src, dst = sys.argv[sys.argv.index('--') + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=src)
ob = {o.name: o for o in sc.objects if o.type == 'MESH'}
def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.hide_set(False); x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
for o in ob.values(): only(o); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); bpy.ops.mesh.customdata_custom_splitnormals_clear()
# the shade is kept per vertex, so long faces get extra ones just clear of what hides their ends
import bmesh
def cuts(o, *planes):
    bm = bmesh.new(); bm.from_mesh(o.data)
    for co, no in planes: bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    bm.to_mesh(o.data); bm.free()
PIER, SHAFT = [[((0, 0, z), (0, 0, 1)) for z in q] for q in ((7.24, 7.4, 8.6, 8.74), (1.19, 1.32, 2.14, 2.27))]
cuts(ob['pier'], *PIER)
cor = ob.pop('cornice'); parts = list(ob.values()); only(*parts); bpy.ops.object.join(); col = bpy.context.object; col.name = 'order_lod0'
cor.name = 'cornice'
for o in (col, cor):
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.remove_doubles(threshold=2e-4); bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.shade_smooth_by_angle(angle=.7)
lo = col.copy(); lo.data = col.data.copy(); lo.name = 'order_lod1'; sc.collection.objects.link(lo)
only(lo); m = lo.modifiers.new('m', 'DECIMATE'); m.ratio = .2; bpy.ops.object.modifier_apply(modifier='m'); cuts(lo, *PIER, *SHAFT); only(lo); bpy.ops.object.shade_smooth_by_angle(angle=.7)
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; sc.world = bpy.data.worlds.new('w'); sc.world.light_settings.distance = .6
objs = [col, lo, cor]
for o in objs:
    for q in objs: q.hide_render = q is not o
    a = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER'); o.data.color_attributes.active_color = a
    if not o.data.materials: o.data.materials.append(bpy.data.materials.new('stone'))
    only(o); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
    print('[order]', o.name, sum(len(p.vertices) - 2 for p in o.data.polygons), flush=True)
only(*objs)
bpy.ops.export_scene.gltf(filepath=dst, use_selection=True, export_materials='NONE', export_texcoords=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True)
