"""Blender: look at packed meshes.  Blender -b -t 4 -P preview.py -- out.png file-mesh.js mirror(0|1) level [yaw pitch]"""
import bpy, sys, re, base64, math, numpy as np
from mathutils import Vector
out, f, mir, lev, *v = sys.argv[sys.argv.index('--') + 1:]; yaw, pit = [float(x) for x in v] if v else (35, 12)
L = re.findall(r"\{ s: ([\d.]+), p: '([^']+)', n: '([^']+)', a: '([^']+)', i: '([^']+)' \}", open(f).read())[int(lev)]; D = base64.b64decode
P = np.frombuffer(D(L[1]), '<i2').reshape(-1, 3) / 32767 * float(L[0]); T = np.frombuffer(D(L[4]), '<u2' if len(P) < 65536 else '<u4').reshape(-1, 3)
for sx in ((1, -1) if mir == '1' else (1,)):
    for sz in ((1, -1) if mir == '1' else (1,)):
        Q = P * [sx, 1, sz]; m = bpy.data.meshes.new('m'); m.from_pydata([(a, -c, b) for a, b, c in Q.tolist()], [], (T if sx * sz > 0 else T[:, ::-1]).tolist()); m.shade_smooth(); bpy.context.collection.objects.link(bpy.data.objects.new('o', m))
for o in list(bpy.data.objects):
    if o.name in ('Cube', 'Light', 'Camera'): bpy.data.objects.remove(o)
c = Vector((0, 0, float(P[:, 1].max() + P[:, 1].min()) / 2)); R = float(np.abs(P).max()) * 3.1; y, k = math.radians(yaw), math.radians(pit)
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); cam.location = c + R * Vector((math.sin(y) * math.cos(k), -math.cos(y) * math.cos(k), math.sin(k))); cam.rotation_euler = (c - cam.location).to_track_quat('-Z', 'Y').to_euler()
s = bpy.context.scene; s.camera = cam; s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.show_cavity = True; s.display.shading.show_shadows = True
s.render.resolution_x = 900; s.render.resolution_y = 800; s.render.filepath = out; bpy.ops.render.render(write_still=True)
