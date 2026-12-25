# Turns blender/build.py's and blender/fragments.py's output into what the page loads: small glTF binaries (quantized meshes,
# WebP maps) written as base64 modules, because the site's build copies no binary files; the server's gzip takes the base64
# overhead off again. Needs python3 with numpy and Pillow.
#   python3 pack.py <build dir> today|complete|fragments
import sys, os, json, struct, base64, gzip, io
import numpy as np
from PIL import Image
SRC, WHAT = sys.argv[1:3]; HERE = os.path.dirname(os.path.abspath(__file__)); BASE = 'fragments' if WHAT == 'fragments' else 'statue'
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
FRAGMENTS = ['foot_left', 'foot_right', 'limb_pleated', 'cloth_round', 'cloth_pointed', 'block', 'sleeve', 'cloth_small']     # as in blender/fragments.py, 4 m apart
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
    def acc(i):
        a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; w = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]; t = CT[a['componentType']]
        return np.frombuffer(B, t, a['count'] * w, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, w)
    return {nd['name']: {'idx': acc(p['indices'])[:, 0].astype(np.int64), **{k: acc(i) for k, i in p['attributes'].items()}} for nd in J['nodes'] for p in [J['meshes'][nd['mesh']]['primitives'][0]]}
class Glb:
    def __init__(s): s.J = {'asset': {'version': '2.0', 'generator': 'pack.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [], 'materials': [], 'textures': [], 'images': [], 'accessors': [], 'bufferViews': [], 'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp']}; s.b = b''
    def view(s, data, **k): s.b += b'\0' * (-len(s.b) % 4); s.J['bufferViews'].append({'buffer': 0, 'byteOffset': len(s.b), 'byteLength': len(data), **k}); s.b += data; return len(s.J['bufferViews']) - 1
    def acc(s, a, typ, norm=False, target=34962, **k):
        ct = {v: c for c, v in CT.items()}[a.dtype.type]; st = {'byteStride': a.strides[0]} if target == 34962 else {}
        s.J['accessors'].append({'bufferView': s.view(a.tobytes(), target=target, **st), 'componentType': ct, 'count': len(a), 'type': typ, **({'normalized': True} if norm else {}), **k}); return len(s.J['accessors']) - 1
    def image(s, im, q):
        f = io.BytesIO(); im.save(f, 'WEBP', quality=q, method=6); s.J['images'].append({'bufferView': s.view(f.getvalue()), 'mimeType': 'image/webp'}); print(f'    map {im.size[0]} px, {len(f.getvalue()) // 1024} KB')
        s.J['textures'].append({'extensions': {'EXT_texture_webp': {'source': len(s.J['images']) - 1}}}); return {'index': len(s.J['textures']) - 1}
    def material(s, name, base, normal, ao): s.J['materials'].append({'name': name, 'pbrMetallicRoughness': {'metallicFactor': 0, 'roughnessFactor': .92, 'baseColorTexture': base}, 'normalTexture': normal, 'occlusionTexture': ao}); return len(s.J['materials']) - 1
    def mesh(s, name, g, mat, x0=0.0):
        P = g['POSITION'].astype(np.float64) - [x0, 0, 0]; lo, hi = P.min(0), P.max(0); c = (lo + hi) / 2; k = (hi - lo).max() / 2
        q = np.zeros((len(P), 4), np.int16); q[:, :3] = np.rint((P - c) / k * 32767); n = np.zeros((len(P), 4), np.int8); n[:, :3] = np.rint(g['NORMAL'] * 127); uv = np.rint(np.clip(g['TEXCOORD_0'], 0, 1) * 65535).astype(np.uint16)
        key = np.concatenate([x.view(np.uint8).reshape(len(P), -1) for x in (q, n, uv)], 1); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.reshape(-1)
        idx = inv[g['idx']].reshape(-1, 3); idx = idx[(idx[:, 0] != idx[:, 1]) & (idx[:, 1] != idx[:, 2]) & (idx[:, 0] != idx[:, 2])].reshape(-1)
        # vertices in the order the triangles first use them: neighbours sit together, which gzip and the GPU both like
        u, fu = np.unique(idx, return_index=True); order = u[np.argsort(fu)]; ren = np.zeros(len(first), np.int64); ren[order] = np.arange(len(order)); idx = ren[idx]; first = first[order]
        at = {'POSITION': s.acc(q[first], 'VEC3', True, min=q[first][:, :3].min(0).tolist(), max=q[first][:, :3].max(0).tolist()), 'NORMAL': s.acc(n[first], 'VEC3', True), 'TEXCOORD_0': s.acc(uv[first], 'VEC2', True)}
        I = s.acc(idx.astype(np.uint16 if len(order) < 65536 else np.uint32).reshape(-1, 1), 'SCALAR', target=34963)
        s.J['meshes'].append({'name': name, 'primitives': [{'attributes': at, 'indices': I, 'material': mat}]}); s.J['nodes'].append({'name': name, 'mesh': len(s.J['meshes']) - 1, 'translation': c.tolist(), 'scale': [k] * 3}); s.J['scenes'][0]['nodes'].append(len(s.J['nodes']) - 1)
        print(f'  {name}: {len(idx) // 3} triangles, {len(order)} vertices, size {(hi - lo).round(2).tolist()}, from y {lo[1]:.2f}')
    def save(s, name):
        s.b += b'\0' * (-len(s.b) % 4); s.J['buffers'] = [{'byteLength': len(s.b)}]; j = json.dumps(s.J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
        d = struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(s.b)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(s.b), b'BIN\0') + s.b
        t = '// GENERATED by pack.py: a glTF binary in base64. CC0.\nexport default "' + base64.b64encode(d).decode() + '";\n'
        open(os.path.join(HERE, name), 'w').write(t); print(f'{name}: glb {len(d) / 1024:.0f} KB, over the wire (gzip) {len(gzip.compress(t.encode(), 6)) / 1024:.0f} KB')
img = lambda n: Image.open(os.path.join(SRC, f'{BASE}_{n}.png')); small = lambda im, n: im if im.size[0] == n else im.resize((n, n), Image.LANCZOS)
# texels whose baked normal points into the stone (hidden undercuts, where the bake's ray found another surface) are laid flat
nrm = np.array(img('normal').convert('RGB')); bad = nrm[..., 2] < 140; print(f'normal map: {bad.mean() * 100:.2f}% of the texels laid flat'); nrm[bad] = (128, 128, 255); nrm = Image.fromarray(nrm)
col, ao, S = img('color').convert('RGB'), img('ao').convert('L').convert('RGB'), read(os.path.join(SRC, BASE + '.glb'))
def split(g):
    c = np.rint(g['POSITION'][g['idx'].reshape(-1, 3)].mean(1)[:, 0] / 4).astype(int); return [{**g, 'idx': g['idx'].reshape(-1, 3)[c == i].reshape(-1)} for i in range(len(FRAGMENTS))]
def used(g): u, inv = np.unique(g['idx'], return_inverse=True); return {**{k: v[u] for k, v in g.items() if k != 'idx'}, 'idx': inv.reshape(-1)}
def write(name, levels, sizes, q):
    g = Glb(); m = g.material('stone', g.image(small(col, sizes[1]), q[1]), g.image(small(nrm, sizes[0]), q[0]), g.image(small(ao, sizes[2]), q[2]))
    for l in levels:
        if WHAT == 'fragments': [g.mesh(f'{n}_lod{l}', used(p), m, 4.0 * i) for i, (n, p) in enumerate(zip(FRAGMENTS, split(S[f'{BASE}_lod{l}'])))]
        else: g.mesh(f'statue_lod{l}', S[f'statue_lod{l}'], m)
    g.save(name)
full, lite = ((4096, 2048, 1024), (1024, 512, 512)) if WHAT != 'fragments' else ((1024, 1024, 512), (512, 512, 256))
write(f'{WHAT}.js', (0, 1), full, (72, 76, 72) if WHAT != 'fragments' else (80, 80, 72)); write(f'{WHAT}-light.js', (1,), lite, (76, 74, 68))
