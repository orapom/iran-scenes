"""Pack sculpted meshes into a JavaScript module: int16 positions, int8 normals, uint8 AO, uint16/32 indices, base64."""
import numpy as np, base64, subprocess, os, sys, tempfile
import sdf
B64 = lambda a: base64.b64encode(a.tobytes()).decode()
BLENDER = os.environ.get('BLENDER', '/Applications/Blender.app/Contents/MacOS/Blender')
def level(f, lo, hi, h, count, clean, inflate=0.):
    g = (lambda p: f(p) - inflate) if inflate else f; P, T = sdf.mesh(g, np.array(lo, float), np.array(hi, float), h); tmp = tempfile.mkdtemp()
    np.savez(f'{tmp}/a.npz', P=P, T=T); here = os.path.dirname(os.path.abspath(__file__))
    r = subprocess.run(['nice', '-n', '15', BLENDER, '-t', '4', '-b', '-P', f'{here}/decimate.py', '--', f'{tmp}/a.npz', f'{tmp}/b.npz', str(count)], capture_output=True, text=True)
    d = np.load(f'{tmp}/b.npz') if os.path.exists(f'{tmp}/b.npz') else sys.exit(r.stdout[-800:] + r.stderr[-800:]); p, t = d['P0'], d['T0']; print('  grid', h, 'raw', len(T), '->', len(t), 'tris')
    return (clean(p) if clean else p), t
def make(name, f, lo, hi, h, counts, note, clean=None, coarse=(), quarter=False):
    """coarse: the grid of each further level; quarter: the mesh stops at the planes x = 0 and z = 0"""
    here = os.path.dirname(os.path.abspath(__file__)); L = []; print(name)
    for k, c in enumerate(counts):
        if k == 0: p, t = level(f, lo, hi, h, c, clean); e = .006
        else:
            q = coarse[k - 1]; l2 = [-q / 2 if quarter and i != 1 else v for i, v in enumerate(lo)]; e = q * .6
            def snap(p, q=q): p = p.copy(); [p.__setitem__((np.abs(p[:, i]) < q * .45, i), 0) for i in (0, 2)]; return p
            p, t = level(f, l2, hi, q, c, snap if quarter else None, q * .08)
        n = sdf.normals(f, p, e); o = sdf.ao(f, p, n); o = o if k == 0 else 1 - (1 - o) * (.85, .65)[min(k, 2) - 1]; s = float(np.abs(p).max())
        L.append(f"{{ s: {s:.5f}, p: '{B64(np.round(p / s * 32767).astype('<i2'))}', n: '{B64(np.round(n * 127).astype('i1'))}', a: '{B64(np.round(o * 255).astype('u1'))}', i: '{B64(t.astype('<u2' if len(p) < 65536 else '<u4'))}' }}")
    out = f'{here}/{name}-mesh.js'; open(out, 'w').write(f"// {note}\n// made by {name}.py (sculpted from signed distances, no photo or scan); do not edit\nexport const LEVELS = [\n" + ',\n'.join(L) + '\n];\n'); print(out, os.path.getsize(out) // 1024, 'KB')
