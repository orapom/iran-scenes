# The author-time step that turns the tools' output into what the page loads: small glTF binaries (KHR_mesh_quantization,
# EXT_texture_webp) written as base64 modules, because the site's build copies no binary files; the server's gzip takes
# the base64 overhead off again. Needs python3 with numpy and Pillow, nothing else.
#   python3 pack.py <statue build dir> <baked order.glb> <marble dir>
# Writes statue.js / statue-light.js, order.js / order-light.js, marble.js / marble-light.js beside this file.
import sys, os, json, struct, base64, gzip, io
import numpy as np
from PIL import Image
STATUE, ORDER, MARBLE = sys.argv[1:4]; HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}

def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = CT[a['componentType']]
        assert 'byteStride' not in v or v['byteStride'] == w * t().nbytes
        return np.frombuffer(B, t, a['count'] * w, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, w)
    return {nd['name']: {'idx': acc(p['indices'])[:, 0].astype(np.int64), **{k: acc(i) for k, i in p['attributes'].items()}} for nd in J['nodes'] for p in [J['meshes'][nd['mesh']]['primitives'][0]]}

class Glb:
    def __init__(s): s.J = {'asset': {'version': '2.0', 'generator': 'pack.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'textures': [], 'images': [], 'accessors': [], 'bufferViews': [], 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp']}; s.b = b''
    def view(s, data, **k): s.b += b'\0' * (-len(s.b) % 4); s.J['bufferViews'].append({'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(data), **k}); s.b += data; return len(s.J['bufferViews']) - 1
    def acc(s, a, typ, norm=False, target=34962, **k):
        ct = {v: c for c, v in CT.items()}[a.dtype.type]; st = {'byteStride': a.strides[0]} if target == 34962 else {}
        s.J['accessors'].append({'bufferView': s.view(a.tobytes(), target=target, **st), 'componentType': ct, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {}), **k}); return len(s.J['accessors']) - 1
    def image(s, im, q):
        f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); s.J['images'].append({'bufferView': s.view(f.getvalue()), 'mimeType': 'image/webp'})
        s.J['textures'].append({'extensions': {'EXT_texture_webp': {'source': len(s.J['images']) - 1}}}); return {'index': len(s.J['textures']) - 1}
    def material(s, name, base=None, normal=None, orm=None, ao=None):
        m = {'name': name, 'pbrMetallicRoughness': {'metallicFactor': 0}}
        if base: m['pbrMetallicRoughness']['baseColorTexture'] = base
        if normal: m['normalTexture'] = normal
        if orm: m['pbrMetallicRoughness']['metallicRoughnessTexture'] = orm
        if orm or ao: m['occlusionTexture'] = orm or ao
        s.J['materials'].append(m); return len(s.J['materials']) - 1
    def mesh(s, name, g, mat=None):
        P = g['POSITION'].astype(np.float64); lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; k = (hi - lo).max() / 2
        q = np.zeros((len(P), 4), np.int16); q[:, :3] = np.rint((P - c) / k * 32767)
        n = np.zeros((len(P), 4), np.int8); n[:, :3] = np.rint(g['NORMAL'] * 127); cols = [q, n]
        if 'TEXCOORD_0' in g: uv = np.rint(np.clip(g['TEXCOORD_0'], 0, 1) * 65535).astype(np.uint16); cols.append(uv)
        # weld: one vertex per distinct position + normal (+ uv); a baked shade is averaged over what falls together
        key = np.concatenate([x.view(np.uint8).reshape(len(P), -1) for x in cols], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        idx = inv[g['idx']].reshape(-1, 3); idx = idx[(idx[:, 0] != idx[:, 1]) & (idx[:, 1] != idx[:, 2]) & (idx[:, 0] != idx[:, 2])].reshape(-1)
        # vertices in the order the triangles first use them: neighbours sit together, which gzip and the GPU both like
        u, fu = np.unique(idx, return_index=True); order = u[np.argsort(fu)]; ren = np.zeros(len(first), np.int64); ren[order] = np.arange(len(order)); idx = ren[idx]; first = first[order]
        at = {'POSITION': s.acc(q[first], 'VEC3', True, min=[-32767] * 3, max=[32767] * 3), 'NORMAL': s.acc(n[first], 'VEC3', True)}
        if 'TEXCOORD_0' in g: at['TEXCOORD_0'] = s.acc(uv[first], 'VEC2', True)
        if 'COLOR_0' in g:
            col = g['COLOR_0'][:, 0].astype(np.float64) / np.iinfo(g['COLOR_0'].dtype).max; w = np.bincount(inv, minlength=len(_)); col = np.bincount(inv, col, len(_)) / w
            a = np.zeros((len(order), 4), np.uint8); a[:, :3] = np.rint(np.clip(.2 + .8 * col[order], 0, 1) * 255)[:, None]; a[:, 3] = 255; at['COLOR_0'] = s.acc(a, 'VEC4', True)
        I = s.acc(idx.astype(np.uint16 if len(order) < 65536 else np.uint32).reshape(-1, 1), 'SCALAR', target=34963)
        s.J['meshes'].append({'name': name, 'primitives': [{'attributes': at, 'indices': I, **({} if mat is None else {'material': mat})}]})
        s.J['nodes'].append({'name': name, 'mesh': len(s.J['meshes']) - 1, 'translation': c.tolist(), 'scale': [k] * 3}); s.J['scenes'][0]['nodes'].append(len(s.J['nodes']) - 1)
        print(f'  {name}: {len(idx) // 3} triangles, {len(order)} vertices')
    def save(s, name):
        s.b += b'\0' * (-len(s.b) % 4); s.J['buffers'] = [{'byteLength': len(s.b)}]
        for k in [k for k, v in s.J.items() if v == []]: del s.J[k]
        j = json.dumps(s.J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        d = struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(s.b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(s.b), b'BIN\0') + s.b
        t = '// GENERATED by pack.py: a glTF binary in base64. CC0.\nexport default "' + base64.b64encode(d).decode() + '";\n'
        open(os.path.join(HERE, name), 'w').write(t); print(f'{name}: glb {len(d) / 1024:.0f} KB, over the wire (gzip) {len(gzip.compress(t.encode(), 6)) / 1024:.0f} KB')

img = lambda *p: Image.open(os.path.join(*p))
small = lambda im, n: im if im.size[0] == n else im.resize((n, n), Image.LANCZOS)
# ---- the statue. Texels whose baked normal points into the stone (hidden undercuts, where the bake's ray found another
# surface) are laid flat
nrm = np.array(img(STATUE, 'statue_normal.png').convert('RGB')); bad = nrm[..., 2] < 150; print(f'normal map: {bad.mean() * 100:.2f}% of the texels laid flat'); nrm[bad] = (128, 128, 255); nrm = Image.fromarray(nrm)
ao = img(STATUE, 'statue_ao.png').convert('L').convert('RGB'); S = read(os.path.join(STATUE, 'statue.glb'))
g = Glb(); m = g.material('statue', normal=g.image(nrm, 86), ao=g.image(small(ao, 1024), 80)); g.mesh('statue_lod0', S['statue_lod0'], m); g.mesh('statue_lod1', S['statue_lod1'], m); g.save('statue.js')
g = Glb(); m = g.material('statue', normal=g.image(small(nrm, 1024), 84), ao=g.image(small(ao, 512), 78)); g.mesh('statue_lod1', S['statue_lod1'], m); g.save('statue-light.js')
# ---- the column, pier and cornice
O = read(ORDER)
g = Glb(); [g.mesh(k, O[k]) for k in ('order_lod0', 'order_lod1', 'cornice')]; g.save('order.js')
g = Glb(); [g.mesh(k, O[k]) for k in ('order_lod1', 'cornice')]; g.save('order-light.js')
# ---- the stone: base colour, normal, and one map holding occlusion (r) and roughness (g)
def stone(name, n, q):
    g = Glb()
    for k in ('ashlar', 'slab'):
        s = n if k == 'ashlar' else 1024 if n > 1024 else 512; A = lambda f, w: small(img(MARBLE, k, f + '.png').convert(w), s)
        orm = Image.merge('RGB', (A('ambientocclusion', 'L'), A('roughness', 'L'), Image.new('L', (s, s)))); g.material(k, g.image(A('basecolor', 'RGB'), q), g.image(A('normal', 'RGB'), q), g.image(small(orm, s // 2), 75))
    g.save(name)
stone('marble.js', 2048, 82); stone('marble-light.js', 1024, 80)
