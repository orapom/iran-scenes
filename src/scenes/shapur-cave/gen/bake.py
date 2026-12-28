# Daylight and lamplight inside the cave, computed once: Blender -b -P bake.py -- <work dir> today|complete [front,hall: only these | look <out.png> <cam>]
# Cycles bakes into the points of every mesh: `day` = open sky plus one or more bounces of sunlight from the land and the terraces outside,
# `lamp` = the floodlights at the statue's feet (pano-360, night-startrail). Then a grid of little six-sided probes for all that stands inside.
import bpy, sys, os, math, json, numpy as np
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]; W, era = a[0], a[1]; look = a[2] == 'look' if len(a) > 2 else False
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4
def Y(v): v = np.asarray(v, float).reshape(-1, 3); return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)      # y up -> Blender's z up
def mat(name, col=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = 1; b.inputs['Specular IOR Level'].default_value = 0
    if col is None: n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'col'; m.node_tree.links.new(n.outputs['Color'], b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value = (*col, 1)
    return m
VC = mat('vc')
def mesh(name, v, f, c=None, m=None):
    me = bpy.data.meshes.new(name); v = Y(v); f = np.asarray(f, np.int32); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3)); me.update(); me.validate(); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool))
    if c is not None: at = me.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.concatenate([np.asarray(c) ** 1.0, np.ones((len(c), 1))], 1).astype(np.float32).ravel())
    me.materials.append(m or VC); o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def box(x0, x1, y0, y1, z0, z1, col=(.42, .39, .35)):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]; f = [(0, 1, 3), (0, 3, 2), (4, 6, 7), (4, 7, 5), (0, 4, 5), (0, 5, 1), (2, 3, 7), (2, 7, 6), (0, 2, 6), (0, 6, 4), (1, 5, 7), (1, 7, 3)]
    return mesh('box', v, f, None, mat('b', col))
N = {k: dict(np.load(f'{W}/{k}.npz')) for k in ('front', 'hall', 'floor-' + era, 'face', 'slope')}
O = {k: mesh(k, d['v'], d['f'], np.clip(d['c'], 0, 1)) for k, d in N.items()}
if era == 'today':
    box(-11.5, 27, -1.4, 0.02, -3.45, -3.1); box(-14.5, 18, -2.8, -1.22, -12.4, -12.0); box(-13.6, 9.5, -4.5, -2.6, -22.6, -22.2); box(-13, 9, -6.8, -4.2, -44.8, -44.4)
    for i in range(7):
        for x0, x1 in ((-13.6, -11.7), (9.6, 12.8)): box(x0, x1, -4.6, -4.25 + .2286 * (i + 1) - .23, -24.35 + .3 * i, -22.2)
    for i in range(12): box(-1.2, 1.8, -7, -4.25 - .171 * (i + 1), -44.4 - .3 * (i + 1), -44.4)
box(-16, 32, -3, -.06, 0, 1.6, (.5, .46, .4))    # the outer wall's top (its height is the terrace)
def statue(k):      # the statue as a dark-light screen: a few boxes are enough for its shadow
    for x0, x1, y0, y1, z0, z1 in ((-.55, -.2, 0, 2.7, -.2, .25), (.2, .6, 0, 2.7, -.2, .25), (-.65, .75, 2.5, 3.6, -.35, .4), (-.6, .6, 3.6, 5.2, -.35, .3), (-1.05, 1.0, 4.5, 5.2, -.3, .2), (-.8, .8, 5.4, 6.1, -.35, .1), (-.35, .35, 5.2, 6.7, -.3, .4)): box(x0, x1, y0 - 3.9, y1 - 3.9, z0 - 32, z1 - 32, (.52, .47, .4))
statue(era)
for q in ([(-45, -30, -50), (-11.2, -30, -50), (-11.2, 45, -50), (-45, 45, -50)], [(5.9, -30, -50), (45, -30, -50), (45, 45, -50), (5.9, 45, -50)], [(-12, .4, -50), (6, .4, -50), (6, 45, -50), (-12, 45, -50)], [(-12, -30, -50), (6, -30, -50), (6, -7.6, -50), (-12, -7.6, -50)], [(-45, 45, -50), (45, 45, -50), (45, 45, -115), (-45, 45, -115)],
          [(-45, -30, -50), (-45, 45, -50), (-45, 45, -115), (-45, -30, -115)], [(45, -30, -50), (45, 45, -50), (45, 45, -115), (45, -30, -115)], [(-45, -30, -115), (45, -30, -115), (45, 45, -115), (-45, 45, -115)], [(-45, -30, -50), (45, -30, -50), (45, -30, -115), (-45, -30, -115)]): mesh('rock', q, [(0, 1, 2), (0, 2, 3)], None, mat('r', (.05, .05, .05)))   # the mountain round the hall: no sky through its joints
# far land: one big plain under the horizon, so that the light from below the horizon is the valley's
mesh('valley', [(-3000, -400, 60), (3000, -400, 60), (3000, -400, 6000), (-3000, -400, 6000)], [(0, 2, 1), (0, 3, 2)], None, mat('valley', (.36, .30, .23)))
wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; bg = wd.node_tree.nodes['Background']; bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1
sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN')); sc.collection.objects.link(sun); sun.data.angle = .02
az, el = math.radians(25), math.radians(48); sd = Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el)))   # scene frame: from the south-east of the mouth, a spring forenoon
sun.rotation_euler = sd.to_track_quat('Z', 'Y').to_euler(); sun.data.energy = 9
def spot(p, t, power, size, blend=.6):
    l = bpy.data.lights.new('l', 'SPOT'); o = bpy.data.objects.new('lamp', l); sc.collection.objects.link(o); P, T = Vector(Y([p])[0]), Vector(Y([t])[0]); o.location = P; o.rotation_euler = (P - T).to_track_quat('Z', 'Y').to_euler(); l.energy = power; l.spot_size = math.radians(size); l.spot_blend = blend; l.shadow_soft_size = .12; return o
LAMPS = [spot((.3, -3.0, -26.9), (.1, .3, -32), 1500, 118), spot((.9, -3.7, -36.8), (.2, -.4, -32), 500, 120)]
pl = bpy.data.lights.new('p', 'POINT'); po = bpy.data.objects.new('spill', pl); sc.collection.objects.link(po); po.location = Vector(Y([(.3, -2.9, -26.7)])[0]); pl.energy = 190; pl.shadow_soft_size = .1; LAMPS.append(po)      # the front lamp's spill on the terrace wall (pano-360)
def light(day): bg.inputs[1].default_value = 1 if day else 0; sun.hide_render = not day; [setattr(o, 'hide_render', day) for o in LAMPS]; sc.cycles.max_bounces = 6 if day else 4; sc.cycles.diffuse_bounces = 6 if day else 4
if look:
    # a quick look through a solved photo camera (rays2.json in the work dir)
    from numpy import array
    B = json.load(open(W + '/../bacams.json')); c = B['cam'][a[4]]; w, h = B['SZ'][a[4]]; cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
    o, yaw, pit, rol, F = array(c[:3]) + [0, -3.9, -32], c[3], c[4], c[5], math.exp(c[6])
    f = array([-math.sin(yaw) * math.cos(pit), math.sin(pit), -math.cos(yaw) * math.cos(pit)]); r = array([math.cos(yaw), 0, -math.sin(yaw)]); u = np.cross(r, f); r, u = r * math.cos(rol) + u * math.sin(rol), u * math.cos(rol) - r * math.sin(rol)
    R = Y([r, u, -f]); M = Matrix([[*R[:, i], 0] for i in range(3)] + [[0, 0, 0, 1]]); M.translation = Vector(Y([o])[0]); cam.matrix_world = M; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.sensor_width = 36; cam.data.lens = 36 * F; cam.data.clip_end = 9000
    light(a[5] != 'night' if len(a) > 5 else True); sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.render.resolution_x = 1000; sc.render.resolution_y = int(1000 * h / w); sc.view_settings.view_transform = 'Standard'; sc.view_settings.exposure = 1.6 if len(a) < 6 else 0; sc.render.filepath = a[3]; bpy.ops.render.render(write_still=True); sys.exit()
# probes: x -16..28, y -11..13, z -88..-2, each a tiny triangle for each of the six directions
PX, PY, PZ = np.arange(-15, 28.1, 2.4), np.array([-11, -8.5, -6.2, -4.6, -3.6, -2.2, -.8, 1.2, 3.4, 6.4, 10.]), np.concatenate([np.arange(-88, -46, 5.), np.arange(-46, 1, 2.35)])
pv, pf = [], []; e = .004
for iz, z in enumerate(PZ):
    for iy, y in enumerate(PY):
        for ix, x in enumerate(PX):
            for ax in range(3):
                for s in (1, -1):
                    n = np.zeros(3); n[ax] = s; t = np.roll(n, 1); b = np.cross(n, t); c0 = np.array([x, y, z]) + n * .02; k = len(pv); pv += [c0 + t * e, c0 - t * e * .5 + b * e, c0 - t * e * .5 - b * e]; pf.append((k, k + 1, k + 2))
pr = mesh('probes', pv, pf, np.ones((len(pv), 3)) * .5); pr.data.polygons.foreach_set('use_smooth', np.zeros(len(pf), bool)); pr.visible_diffuse = pr.visible_shadow = False
out = {}; sc.render.bake.target = 'VERTEX_COLORS'; sc.render.bake.use_pass_color = False
def bake(o, day, spp):
    light(day); sc.cycles.samples = spp; me = o.data; nm = 'bk'; at = me.color_attributes.new(nm, 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    r = 0
    for lamp_direct in ((True,) if not day else (False, True)):
        # by day: the sky with all its light, then the sun, whose direct light the scene works out itself from the hour
        if day: bg.inputs[1].default_value = 1 if lamp_direct else 0; sun.hide_render = lamp_direct
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'} if lamp_direct else {'INDIRECT'}, use_clear=True); q = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes[nm].data.foreach_get('color', q); r = r + q.reshape(-1, 4)[:, :3]
    me.color_attributes.remove(me.color_attributes[nm]); return r
import time
names = a[2].split(',') if len(a) > 2 else ['front', 'hall', 'floor-' + era, 'probes'] if era == 'today' else ['floor-' + era, 'probes']
for k in names:
    o = pr if k == 'probes' else O[k]; t = time.time(); d = bake(o, True, 72 if k != 'probes' else 160); l = bake(o, False, 64); out[k + '.day'] = d; out[k + '.lamp'] = l; print('BAKED', k, len(d), d.mean(0), d.max(), l.max(), round(time.time() - t), 's', flush=True)
np.savez(f'{W}/bake-{era}.npz', PX=PX, PY=PY, PZ=PZ, **{k.replace('floor-' + era, 'floor'): v for k, v in out.items()})
