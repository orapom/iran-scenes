"""Pack sculpted meshes of the Nazar Garden into JavaScript modules for sculpted.js: int16 positions, int8 normals, uint8 shade, uint8 tone (optional),
uint16/32 indices, base64. A mesh (P, T) is thinned to each count in Blender by the kit of the Apadana scene (apadana-of-susa/sculpt/decimate.py)."""
import numpy as np, base64, subprocess, os, sys, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__)); KIT = os.path.join(HERE, '../../apadana-of-susa/sculpt'); sys.path.insert(0, KIT)
BLENDER = os.environ.get('BLENDER', '/Applications/Blender.app/Contents/MacOS/Blender')
B64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def thin(P, T, counts):
    tmp = tempfile.mkdtemp(); np.savez(f'{tmp}/a.npz', P=P, T=T)
    r = subprocess.run(['nice', '-n', '15', BLENDER, '-t', '4', '-b', '-P', f'{KIT}/decimate.py', '--', f'{tmp}/a.npz', f'{tmp}/b.npz', ','.join(map(str, counts))], capture_output=True, text=True)
    if not os.path.exists(f'{tmp}/b.npz'): sys.exit(r.stdout[-900:] + r.stderr[-900:])
    d = np.load(f'{tmp}/b.npz'); out = [(d[f'P{k}'], d[f'T{k}']) for k in range(len(counts))]; shutil.rmtree(tmp); return out
def write(name, levels, note):
    """levels: (P, N, shade 0..1, tone or None, T)"""
    L = []
    for p, n, a, t, i in levels:
        s = float(np.abs(p).max()); w = 2 if len(p) < 65536 else 4; print('  ', len(p), 'verts', len(i), 'tris')
        L.append(f"{{ s: {s:.5f}, w: {w}, p: '{B64(np.round(p / s * 32767).astype('<i2'))}', n: '{B64(np.round(np.clip(n, -1, 1) * 127).astype('i1'))}', a: '{B64(np.round(np.clip(a, 0, 1) * 255).astype('u1'))}', " + (f"t: '{B64(t.astype('u1'))}', " if t is not None else '') + f"i: '{B64(i.astype('<u2' if w == 2 else '<u4'))}' }}")
    f = f'{HERE}/{name}-mesh.js'; open(f, 'w').write(f"// {note}\n// made by {name}.py (sculpted by script, no photo or scan in it); do not edit\nexport const LEVELS = [\n" + ',\n'.join(L) + '\n];\n'); print(f, os.path.getsize(f) // 1024, 'KB')
