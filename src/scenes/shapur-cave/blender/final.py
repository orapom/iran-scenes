# Renders of what ships (light mesh + baked maps) from the solved photos' places, for the comparison sheets:
#   blender -b -P final.py -- <build dir> <out dir> <name> [lod] [view ...]
import bpy, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import look
SRC, OUT, NAME, LOD, *V = sys.argv[sys.argv.index('--') + 1:]; os.makedirs(OUT, exist_ok=True); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=os.path.join(SRC, NAME + '.glb'))
m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .92
def tex(n, srgb): t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.abspath(os.path.join(SRC, f'{NAME}_{n}.png'))); t.image.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'; return t
c, a, n = tex('color', True), tex('ao', False), tex('normal', False); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .75; nt.links.new(c.outputs[0], mx.inputs[6]); nt.links.new(a.outputs[0], mx.inputs[7]); nt.links.new(mx.outputs[2], b.inputs['Base Color'])
nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n.outputs[0], nm.inputs[1]); nt.links.new(nm.outputs[0], b.inputs['Normal'])
for o in list(bpy.context.scene.objects):
    if o.type != 'MESH': continue
    o.data.materials.clear(); o.data.materials.append(m); o.hide_render = not o.name.endswith('lod' + LOD)
    o.rotation_mode = 'XYZ'; o.rotation_euler = (-1.5707963, 0, 0)       # back to y up: the photo cameras' frame
look.setup(m)
if NAME == 'fragments':
    for k in range(4): look.shoot(dict(W=1800, H=760, o=[8 * k + 2, 2.2, 5.6], yaw=0, pitch=-.29, roll=0, f=1500), (0, 0, 1800, 760), os.path.join(OUT, f'frag{k}.png'), 760)
elif V == ['turn']:
    for n, (o, yaw) in {'t0': ((0, 3.6, 13), 0), 't1': ((9.2, 3.6, 9.2), .7854), 't2': ((-9.2, 3.6, 9.2), -.7854), 't3': ((0, 3.6, -13), 3.1416)}.items(): look.shoot(dict(W=700, H=1100, o=list(o), yaw=yaw, pitch=.02, roll=0, f=1500), (0, 0, 700, 1100), os.path.join(OUT, n + '.png'), 1100, (180, 40) if n == 't3' else (-25, 48))
else:
    for v in V: cam, crop = look.VIEWS[v]; look.shoot(cam, crop, os.path.join(OUT, v + '.png'), 1100, look.SUN.get(v, (-25, 48)))
