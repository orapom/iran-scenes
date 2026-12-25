# From the high meshes to what ships: two light meshes sharing one unwrap, a tangent normal map, an occlusion map and the
# painted colour, all baked by Cycles; a .glb with the meshes and .png maps beside it (../models/pack.py packs them).
import bpy, os, math, numpy as np
def only(*o):
    bpy.ops.object.select_all(action='DESELECT')
    for x in o: x.select_set(True)
    bpy.context.view_layer.objects.active = o[0]
def dup(o, n): d = o.copy(); d.data = o.data.copy(); d.name = n; bpy.context.scene.collection.objects.link(d); return d
def mod(o, t, **k):
    only(o); m = o.modifiers.new('m', t)
    for a, v in k.items(): setattr(m, a, v)
    bpy.ops.object.modifier_apply(modifier='m')
def tris(o): return sum(len(p.vertices) - 2 for p in o.data.polygons)
def folded(o):
    """edges whose two faces nearly turn back on each other: a sign that thinning tore the surface"""
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); b.normal_update(); n = sum(1 for e in b.edges if len(e.link_faces) == 2 and e.link_faces[0].normal.dot(e.link_faces[1].normal) < -.6); b.free(); return n
def light(o, name, vox, target):
    d = dup(o, name); only(d); d.data.remesh_voxel_size = vox; bpy.ops.object.voxel_remesh()
    # closed hollows and loose crumbs are dropped
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT'); parts = list(bpy.context.selected_objects); big = max(len(p.data.vertices) for p in parts); keep = [p for p in parts if len(p.data.vertices) == big][:1]
    for p in parts:
        if p not in keep: bpy.data.objects.remove(p)
    only(*keep)
    if len(keep) > 1: bpy.ops.object.join()
    d = bpy.context.view_layer.objects.active; d.name = name
    mod(d, 'SMOOTH', factor=.5, iterations=4)        # fine grooves live in the normal map; left in the mesh they break up when it is thinned
    mod(d, 'DECIMATE', ratio=target / tris(d)); print('  folded edges in', name, folded(d)); return d
def apart(o):
    """faces lying over others in the unwrap (balls beside locks) are taken out into islands of their own"""
    ts = bpy.context.scene.tool_settings; ts.use_uv_select_sync = True; ts.mesh_select_mode = (False, False, True)
    for angle in (50, 35, 20, 10):
        only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.uv.select_overlap(); bpy.ops.object.mode_set(mode='OBJECT')
        n = sum(p.select for p in o.data.polygons); print('  overlapping faces in', o.name, n, flush=True)
        if n < 3: break
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project(angle_limit=math.radians(angle), island_margin=.002, area_weight=.3)
        # moved clear of everything else, so that the next look finds only overlaps among themselves
        bpy.ops.object.mode_set(mode='OBJECT'); uv = o.data.uv_layers.active.data; k = 2 + (60 - angle) / 5
        for p in o.data.polygons:
            if p.select:
                for l in p.loop_indices: uv[l].uv[0] += k
    ts.use_uv_select_sync = False
def unwrap(o, scale):
    # a smoothed twin is unwrapped (its normals vary slowly: big islands), the islands laid on the real mesh
    t = dup(o, 'twin'); mod(t, 'SMOOTH', factor=1.0, iterations=12); only(t); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.002, area_weight=.3); bpy.ops.object.mode_set(mode='OBJECT')
    uv = np.empty(len(t.data.loops) * 2, np.float32); t.data.uv_layers.active.data.foreach_get('uv', uv)
    if not o.data.uv_layers: o.data.uv_layers.new(name='UVMap')
    o.data.uv_layers.active.data.foreach_set('uv', uv); bpy.data.objects.remove(t)
    apart(o)
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    me = o.data; me.calc_loop_triangles(); lt = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get('loops', lt); vt = np.empty_like(lt); me.loop_triangles.foreach_get('vertices', vt)
    co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
    a, b, c = (co[vt[i::3]] for i in range(3)); A3 = np.linalg.norm(np.cross(b - a, c - a), axis=1).sum(); p, q, r = (uv[lt[i::3]] for i in range(3)); d1, d2 = q - p, r - p; A2 = np.abs(d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]).sum()
    me.uv_layers.active.data.foreach_set('uv', (uv * scale * math.sqrt(A3 / A2)).ravel()); return A3 / 2 * scale ** 2
def split(o, y):
    """what lies above y (Blender's own y: the statue still lies in its frame) becomes an object of its own: more texels for the head"""
    only(o); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='DESELECT'); bpy.ops.object.mode_set(mode='OBJECT')
    for p in o.data.polygons: p.select = p.center.y > y
    bpy.ops.object.mode_set(mode='EDIT'); bpy.context.tool_settings.mesh_select_mode = (False, False, True); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT'); return [o] + [q for q in bpy.context.selected_objects if q != o]
def ship(name, parts, far, OUT, RES, log, ao=.55, cut=None):
    """parts: [(high object, remesh voxel, triangles, texel scale)]; cut = (y, scale): the part above y gets texels `scale` times finer"""
    sc = bpy.context.scene; hi = [p[0] for p in parts]; ls = [light(h, 'lo%d' % i, v, t) for i, (h, v, t, _) in enumerate(parts)]; ks = [p[3] for p in parts]
    if cut: ls = split(ls[0], cut[0]); ks = [1.0, cut[1]]
    area = sum(unwrap(l, k) for l, k in zip(ls, ks))
    only(*ls)
    if len(ls) > 1: bpy.ops.object.join()
    lo = bpy.context.view_layer.objects.active; lo.name = name + '_lod0'
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.0022, rotate=True); bpy.ops.object.mode_set(mode='OBJECT')
    lo.data.polygons.foreach_set('use_smooth', np.ones(len(lo.data.polygons), bool)); l1 = dup(lo, name + '_lod1'); mod(l1, 'DECIMATE', ratio=far / tris(lo), delimit={'UV'}); log('light meshes', tris(lo), tris(l1), 'about %.1f mm a texel' % (1000 * math.sqrt(area / .62) / RES))
    for o in (lo, l1):
        while o.data.color_attributes: o.data.color_attributes.remove(o.data.color_attributes[0])
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 24
    try:
        pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'METAL'; pr.get_devices()
        for d in pr.devices: d.use = True
        sc.cycles.device = 'GPU'
    except Exception as e: log('no gpu', e)
    mat = bpy.data.materials.new('stone'); mat.use_nodes = True; nt = mat.node_tree; tex = nt.nodes.new('ShaderNodeTexImage'); nt.nodes.active = tex
    hm = bpy.data.materials.new('high'); hm.use_nodes = True
    for o, m in [(lo, mat), (l1, mat)] + [(h, hm) for h in hi]: o.data.materials.clear(); o.data.materials.append(m)
    def image(n, c, srgb=False, k=2):       # (only the normals are baked at full size)
        i = bpy.data.images.new(name + '_' + n, RES // k, RES // k, alpha=False); i.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'; i.generated_color = c; return i
    bk = sc.render.bake; bk.margin = 10; bk.cage_extrusion = .022; bk.max_ray_distance = .055
    def carry(kind, img, **k):
        tex.image = img; bpy.ops.object.select_all(action='DESELECT')
        for o in hi: o.select_set(True)
        lo.select_set(True); bpy.context.view_layer.objects.active = lo; bk.target = 'IMAGE_TEXTURES'; bk.use_selected_to_active = True; bpy.ops.object.bake(type=kind, **k)
        img.filepath_raw = os.path.join(OUT, img.name + '.png'); img.file_format = 'PNG'; img.save(); log(img.name)
    l1.hide_render = True; carry('NORMAL', image('normal', (.5, .5, 1, 1), k=1), normal_space='TANGENT')
    # occlusion first into the high mesh's own vertices (rays start on the true surface), then carried over
    sc.world = bpy.data.worlds.new('ao'); sc.world.light_settings.distance = ao; lo.hide_render = True
    for o in hi: a = o.data.color_attributes.new('ao', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = a
    bk.use_selected_to_active = False; bk.target = 'VERTEX_COLORS'
    for o in hi: only(o); bpy.ops.object.bake(type='AO')
    lo.hide_render = False; n = hm.node_tree; n.nodes.clear(); ca = n.nodes.new('ShaderNodeVertexColor'); em = n.nodes.new('ShaderNodeEmission'); ho = n.nodes.new('ShaderNodeOutputMaterial'); n.links.new(ca.outputs[0], em.inputs[0]); n.links.new(em.outputs[0], ho.inputs[0]); sc.cycles.samples = 4
    ca.layer_name = 'ao'; carry('EMIT', image('ao', (1, 1, 1, 1))); ca.layer_name = 'paint'; carry('EMIT', image('color', (.5, .45, .37, 1), True))
    nt.nodes.remove(tex)
    for o in (lo, l1): o.rotation_euler = (math.radians(90), 0, 0); o.hide_render = False      # the exporter turns Blender's z up into y up
    only(lo, l1); bpy.ops.object.transform_apply(rotation=True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, name + '.glb'), use_selection=True, export_format='GLB', export_image_format='NONE', export_yup=True, export_normals=True, export_texcoords=True, export_vertex_color='NONE')
    log('done', os.path.getsize(os.path.join(OUT, name + '.glb')) // 1024, 'KB')
