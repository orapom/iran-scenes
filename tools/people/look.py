import bpy, math, numpy as np
from mathutils import Vector
def mesh(name, P, Q, col=None, smooth=True):
    me = bpy.data.meshes.new(name); me.vertices.add(len(P)); me.vertices.foreach_set('co', np.asarray(P, np.float32).ravel())
    Q = np.asarray(Q); k = Q.shape[1]; me.loops.add(Q.size); me.loops.foreach_set('vertex_index', Q.astype(np.int32).ravel()); me.polygons.add(len(Q)); me.polygons.foreach_set('loop_start', np.arange(len(Q), dtype=np.int32) * k)
    me.polygons.foreach_set('use_smooth', np.full(len(Q), smooth)); me.update(calc_edges=True); me.validate()
    if col is not None: a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.concatenate([col, np.ones((len(P), 1))], 1).astype(np.float32).ravel())
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def mat(name, rgb=(.7, .7, .7), rough=.6, vcol=False, sss=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*rgb, 1); b.inputs['Roughness'].default_value = rough
    if vcol: n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Col'; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color'])
    return m
def reset():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def setup(samples=24):
    sc = bpy.context.scene; sc.render.engine = 'BLENDER_EEVEE'; sc.eevee.taa_render_samples = samples
    sc.eevee.use_fast_gi = True; sc.eevee.fast_gi_method = 'AMBIENT_OCCLUSION_ONLY'; sc.eevee.fast_gi_distance = .15
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.62, .68, .78, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .5
    s = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); s.data.energy = 2.4; s.data.angle = .03; sc.collection.objects.link(s); s.rotation_mode = 'QUATERNION'
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(c); sc.camera = c; c.rotation_mode = 'QUATERNION'; sc.view_settings.view_transform = 'Standard'
def shoot(path, at, az, dist, fov, wh, sun=(-40, 45), up=0):
    sc = bpy.context.scene; a = math.radians(az); e = math.radians(up); d = Vector((math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))); c = sc.camera
    z = d; x = Vector((0, 1, 0)).cross(z).normalized(); y = z.cross(x); from mathutils import Matrix
    c.rotation_quaternion = Matrix((x, y, z)).transposed().to_quaternion(); c.location = Vector(at) + d * dist; c.data.sensor_fit = 'VERTICAL'; c.data.angle_y = math.radians(fov); c.data.clip_start = .02
    sc.render.resolution_x, sc.render.resolution_y = wh; az, el = map(math.radians, sun); L = Vector((math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)))
    bpy.data.objects['sun'].rotation_quaternion = L.to_track_quat('Z', 'Y'); sc.render.image_settings.file_format = 'JPEG'; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
def sheet(paths, out, cols):
    from subprocess import run; run(['python3', '-c', '''
import sys
from PIL import Image
o,c,*p=sys.argv[1:];c=int(c);I=[Image.open(f) for f in p];w,h=I[0].size;S=Image.new("RGB",(w*c,h*((len(I)+c-1)//c)))
for i,im in enumerate(I): S.paste(im,(i%c*w,i//c*h))
S.save(o,quality=90)''', out, str(cols), *paths])
