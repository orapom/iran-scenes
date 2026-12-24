# Clay or painted renders from the photos' solved cameras (photo-cams.json) and free views, to lay beside the photos.
import bpy, math, numpy as np
from mathutils import Matrix, Vector
from sdfkit import CAMS, cam_axes
def mesh(name, P, Q, col=None):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel())
    Q = np.asarray(Q); k = Q.shape[1]; me.loops.add(Q.size); me.loops.foreach_set('vertex_index', Q.astype(np.int32).ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start', np.arange(len(Q), dtype=np.int32) * k)
    me.polygons.foreach_set('use_smooth', np.ones(len(Q), bool)); me.update(calc_edges=True)
    if col is not None:
        a = me.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT'); c = np.ones((len(P), 4), np.float32); c[:, :3] = col; a.data.foreach_set('color', c.ravel()); me.color_attributes.active_color = a
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def clay(painted=False):
    m = bpy.data.materials.new('clay'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.56, .53, .48, 1); b.inputs['Roughness'].default_value = .85
    if painted: v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'paint'; nt.links.new(v.outputs[0], b.inputs['Base Color'])
    return m
def setup(mat):
    sc = bpy.context.scene
    for o in sc.objects:
        if o.type == 'MESH' and not o.data.materials: o.data.materials.append(mat)
    sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = 16; sc.eevee.use_shadows = True
    try: sc.eevee.use_raytracing = False; sc.eevee.use_fast_gi = True; sc.eevee.fast_gi_method = 'AMBIENT_OCCLUSION_ONLY'; sc.eevee.fast_gi_distance = .8
    except Exception as e: print(e)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.86, .87, .9, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .32
    # a broad light: the cave's mouth, in front and a little to his right
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 3.4; s.data.angle = .25; sc.collection.objects.link(s); s.rotation_mode = 'QUATERNION'
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True
def shoot(cam, crop, path, height=1000, sun=(-25, 48)):
    """cam: a photo's name (crop in its pixels) or a dict like one"""
    sc = bpy.context.scene; K = CAMS[cam] if isinstance(cam, str) else cam; x0, y0, w, h = crop; c = sc.camera; d = c.data
    if cam == 'pano':   # the panorama's part round the crop as a plain picture looking level at the crop's middle (close enough over 15 degrees)
        yaw = -((x0 + w / 2 - 9300) / K['f'] + K['yaw']); pit = (K['pitch'] * 1000 - (y0 + h / 2)) / K['f']; K = dict(W=w, H=h, o=K['o'], yaw=yaw, pitch=pit, roll=0, f=K['f']); x0 = y0 = 0
    o, r, u, f = cam_axes(K); M = np.eye(4); M[:3, 0] = r; M[:3, 1] = u; M[:3, 2] = -f; M[:3, 3] = o; c.matrix_world = Matrix(M.tolist())
    d.sensor_fit = 'HORIZONTAL'; d.sensor_width = 36; d.lens = K['f'] / w * 36; px, py = K.get('pp', (0, 0)); d.shift_x = (x0 + w / 2 - K['W'] / 2 - px) / w; d.shift_y = -(y0 + h / 2 - K['H'] / 2 - py) / w; d.clip_start = .1; d.clip_end = 100
    sc.render.resolution_y = height; sc.render.resolution_x = int(height * w / h); az, el = (math.radians(v) for v in sun)
    L = Vector((math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el))); bpy.data.objects['sun'].rotation_quaternion = L.to_track_quat('Z', 'Y')
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
VIEWS = {'face7': ('hk7', (760, 180, 460, 560)), 'hk6': ('hk6', (200, 300, 1500, 2500)), 'hk7': ('hk7', (300, 60, 1300, 1200)), 'front': ('man', (420, 30, 960, 2500)), 'hk1': ('hk1', (480, 280, 900, 2440)), 'right': ('hk3', (560, 240, 800, 2380)), 'left': ('pano', (9060, 2200, 560, 1960)), 'pan43': ('pan43', (290, 60, 330, 836)),
         'back': ('trail', (840, 420, 240, 620)), 'face': ('2016', (480, 420, 1200, 900)), 'r2015': ('2015', (300, 600, 1100, 1960)), 'hips': ('hk1', (560, 1250, 720, 900)), 'chest': ('hk1', (520, 780, 820, 620)), 'lchest': ('pan43', (300, 280, 300, 270)), 'rface': ('hk3', (720, 260, 580, 580))}
SUN = {'back': (180, 5), 'left': (15, 10), 'right': (10, 45), 'r2015': (10, 45)}
