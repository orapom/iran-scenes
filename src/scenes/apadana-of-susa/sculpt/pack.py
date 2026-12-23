"""Pack sculpted meshes into a JavaScript module: int16 positions, int8 normals, uint8 AO, uint16/32 indices, base64."""
import numpy as np, base64, subprocess, os, sys, tempfile
import sdf
B64 = lambda a: base64.b64encode(a.tobytes()).decode()
BLENDER = os.environ.get('BLENDER', '/Applications/Blender.app/Contents/MacOS/Blender')
def make(name, f, lo, hi, h, counts, note, clean=None):
    P, T = sdf.mesh(f, np.array(lo, float), np.array(hi, float), h); print(name, 'raw', len(P), len(T)); tmp = tempfile.mkdtemp()
    np.savez(f'{tmp}/a.npz', P=P, T=T); here = os.path.dirname(os.path.abspath(__file__))
    r = subprocess.run(['nice', '-n', '15', BLENDER, '-t', '4', '-b', '-P', f'{here}/decimate.py', '--', f'{tmp}/a.npz', f'{tmp}/b.npz', ','.join(map(str, counts))], capture_output=True, text=True)
    d = np.load(f'{tmp}/b.npz') if os.path.exists(f'{tmp}/b.npz') else sys.exit(r.stdout[-800:] + r.stderr[-800:]); L = []
    for k in range(len(counts)):
        p, t = d[f'P{k}'], d[f'T{k}']
        if clean: p = clean(p)
        n = sdf.normals(f, p, (.006, .02, .05)[min(k, 2)]); o = sdf.ao(f, p, n); o = o if k == 0 else (1 - (1 - o) * (.8, .55)[min(k, 2) - 1]); s = float(np.abs(p).max()); print('  level', k, len(p), 'verts', len(t), 'tris')
        L.append(f"{{ s: {s:.5f}, p: '{B64(np.round(p / s * 32767).astype('<i2'))}', n: '{B64(np.round(n * 127).astype('i1'))}', a: '{B64(np.round(o * 255).astype('u1'))}', i: '{B64(t.astype('<u2' if len(p) < 65536 else '<u4'))}' }}")
    out = f'{here}/{name}-mesh.js'; open(out, 'w').write(f"// {note}\n// made by {name}.py (sculpted from signed distances, no photo or scan); do not edit\nexport const LEVELS = [\n" + ',\n'.join(L) + '\n];\n'); print(out, os.path.getsize(out) // 1024, 'KB')
