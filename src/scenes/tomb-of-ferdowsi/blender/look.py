# Clay renders from the photos' solved cameras, the sun placed as in each photo.
import bpy, math, numpy as np
from mathutils import Matrix, Vector
from sdfkit import CAMS, cam_axes
SUN = {'c1': (-20, 50), 'c9': (-75, 40), 'c3': (10, 66), 'c7': (55, 26), 'r': (50, 24)}   # azimuth from his front toward his left, height
CROP = {'c1': (330, 80, 800, 1450), 'c9': (190, 70, 540, 790), 'c3': (0, 0, 407, 518), 'c7': (30, 0, 560, 534), 'r': (970, 235, 230, 310), 'c1f': (560, 80, 260, 370), 'c7f': (160, 20, 170, 242), 'c1b': (420, 720, 580, 660), 'c9b': (200, 440, 510, 420)}
def mesh(name, P, Q):
    me = bpy.data.meshes.new(name); me.from_pydata([], [], []); me.vertices.add(len(P)); me.vertices.foreach_set('co', P.astype(np.float32).ravel())
    Q = np.asarray(Q); k = Q.shape[1]; me.loops.add(Q.size); me.loops.foreach_set('vertex_index', Q.astype(np.int32).ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start', np.arange(len(Q), dtype=np.int32) * k)
    me.polygons.foreach_set('use_smooth', np.ones(len(Q), bool)); me.update(calc_edges=True); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def setup():
    sc = bpy.context.scene; m = bpy.data.materials.new('clay'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.78, .77, .74, 1); b.inputs['Roughness'].default_value = .6
    for o in sc.objects:
        if o.type == 'MESH' and not o.data.materials: o.data.materials.append(m)
    sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 24
    try: sc.eevee.use_raytracing = False; sc.eevee.use_fast_gi = True; sc.eevee.fast_gi_method = 'AMBIENT_OCCLUSION_ONLY'; sc.eevee.fast_gi_distance = .4
    except Exception as e: print(e)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .68, .78, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .42
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 2.3; s.data.angle = .02; sc.collection.objects.link(s); s.rotation_mode = 'QUATERNION'
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; sc.view_settings.view_transform = 'Standard'
def shoot(v, path, size=900, sun=None, hdr=None):
    sc = bpy.context.scene; K = CAMS[v.rstrip('fb')]; o, r, f = cam_axes(K); x0, y0, w, h = CROP[v]
    a = K['roll']; R = np.stack([r, [0, 1, 0], -f], 1) @ np.array([[math.cos(a), math.sin(a), 0], [-math.sin(a), math.cos(a), 0], [0, 0, 1]])
    c = sc.camera; M = np.eye(4); M[:3, :3] = R; M[:3, 3] = o; c.matrix_world = Matrix(M.tolist()); d = c.data; d.sensor_fit = 'HORIZONTAL'; d.sensor_width = 36; d.lens = K['f'] / w * 36
    cx, cy = K['W'] / 2 + K['tx'], K['H'] / 2 + K['ty']; d.shift_x = (x0 + w / 2 - cx) / w; d.shift_y = -(y0 + h / 2 - cy) / w; d.clip_start = .1; d.clip_end = 100
    sc.render.resolution_y = size; sc.render.resolution_x = int(size * w / h)
    az, el = sun or SUN[v.rstrip('fb')]; az, el = math.radians(az), math.radians(el); L = Vector((math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)))
    bpy.data.objects['sun'].rotation_quaternion = L.to_track_quat('Z', 'Y'); sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
