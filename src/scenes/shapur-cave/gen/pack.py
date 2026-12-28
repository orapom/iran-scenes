# python3 pack.py <work dir>: the meshes and their baked light -> ../data/{front,hall,floor-today,floor-complete,face,slope,probes-*}.js
# Per point: position (3 x 16 bit in the mesh's box), colour (3 x 8 bit, square root), daylight and lamplight (8 bit, logarithmic: 1/20000 .. 5).
import sys, os, base64, numpy as np
from scipy.ndimage import distance_transform_edt
W = sys.argv[1]; D = os.path.dirname(os.path.abspath(__file__)) + '/../data'; b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
LO, HI = np.log(5e-5), np.log(5.); enc = lambda e: np.clip((np.log(np.maximum(e, 1e-9)) - LO) / (HI - LO) * 255, 0, 255).round().astype(np.uint8)
def smooth_grid(a, shape, n=1):      # a touch of blur along the grid: the bake's noise
    g = a.reshape(shape)
    for _ in range(n): p = np.pad(g, 1, 'edge'); g = (p[1:-1, 1:-1] * 4 + p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]) / 8
    return g.ravel()
def pack(name, mesh, bk, era):
    d = np.load(f'{W}/{mesh}.npz'); v, c, sh, f = d['v'], d['c'], d['shape'], d['f']; lo, hi = v.min(0), v.max(0); q = ((v - lo) / (hi - lo) * 65535).round().astype('<u2'); o = dict(pos=b64(q), col=b64((np.sqrt(np.clip(c, 0, 1)) * 255).round().astype(np.uint8)))
    if bk:
        b = np.load(f'{W}/bake-{era}.npz')
        for k in ('day', 'lamp'):
            e = b[f'{bk}.{k}'].mean(1); e = np.exp(smooth_grid(np.log(np.maximum(smooth_grid(e, sh, 14), 5e-5)), sh, 16)) if name == 'hall' else smooth_grid(e, sh)
            if bk == 'floor': deep = np.exp(smooth_grid(np.log(np.maximum(smooth_grid(e, sh, 10), 5e-5)), sh, 20)); w = np.clip((-v[:, 2] - 48) / 6, 0, 1); e = e * (1 - w) + deep * w
            if name == 'front':      # under the floor the rock sees daylight from below: there it takes the value just over the floor
                import floors; E_ = e.reshape(sh); fy = np.minimum(floors.today(v[:, 0], np.minimum(v[:, 2], -.3)), 0).reshape(sh); ok = v[:, 1].reshape(sh) > fy + .22; mid = sh[1] // 2
                for r in range(sh[0]):
                    for rng_ in (range(mid, -1, -1), range(mid, sh[1])):
                        lastv = E_[r, mid]
                        for q_ in rng_:
                            if ok[r, q_]: lastv = E_[r, q_]
                            else: E_[r, q_] = lastv * .8
                e = E_.ravel()
            o[k] = b64(enc(e))
    if 'rows' in d: o['rv'] = b64((d['rows'] * 65535).round().astype('<u2')); o['cv'] = b64((d['cols'] * 65535).round().astype('<u2'))      # where its rows and columns lie on the pictures of the skin
    if 'stain' in d: o['stain'] = b64((np.clip(d['stain'], -1, 1) * 127 + 128).round().astype(np.uint8))
    if len(f) != 2 * (sh[0] - 1) * (sh[1] - 1):      # which squares are left (the hall has its doorway cut out)
        ids = np.zeros((sh[0] - 1) * (sh[1] - 1), np.uint8); r, cc = np.divmod(f.min(1), sh[1]); ids[r * (sh[1] - 1) + cc] = 1; o['keep'] = b64(np.packbits(ids, bitorder='little'))
    w = f[0]; flip = 0 if [w[0], w[1], w[2]] in ([0, 1, sh[1] + 1], [1, sh[1] + 1, 0]) else 1
    open(f'{D}/{name}.js', 'w').write(f'// made by gen/pack.py: {mesh}, {sh[0]} x {sh[1]} points\nexport default {{ rows: {sh[0]}, cols: {sh[1]}, flip: {flip}, lo: {[round(float(x), 4) for x in lo]}, hi: {[round(float(x), 4) for x in hi]},\n' + ',\n'.join(f"  {k}: '{s}'" for k, s in o.items()) + ' };\n'); print(name, sh, os.path.getsize(f'{D}/{name}.js') // 1024, 'KB', 'flip', flip)
def probes(era):
    b = np.load(f'{W}/bake-{era}.npz'); X, Y, Z = b['PX'], b['PY'], b['PZ']; yy = np.arange(-11, 10.1, 1.2); zz = np.arange(-88, .1, 2.); out = {}
    for k in ('day', 'lamp'):
        e = b[f'probes.{k}'].mean(1).reshape(-1, 3).mean(1).reshape(len(Z), len(Y), len(X), 6)
        if k == 'day':      # a probe inside the rock knows nothing: it takes its nearest good neighbour's light
            bad = e.max(-1) < 3e-5; F = np.load(W + '/front.npz'); R_ = F['v'].reshape(*F['shape'], 3)
            for iz, z in enumerate(Z):
                if z < -57 or z > -5: continue
                q = R_[np.argmin(np.abs(R_[:, F['shape'][1] // 2, 2] - z))]; c = np.array([(q[0, 0] + q[-1, 0]) / 2, q[0, 1] + 6.]); a = np.arctan2(q[:, 1] - c[1], q[:, 0] - c[0]); a = np.unwrap(a); r = np.hypot(q[:, 0] - c[0], q[:, 1] - c[1])
                gx, gy = np.meshgrid(X, Y); b_ = np.arctan2(gy - c[1], gx - c[0]); b_ = np.where(b_ < a.min(), b_ + 2 * np.pi, b_); o = np.argsort(a); bad[iz] |= np.hypot(gx - c[0], gy - c[1]) > np.interp(b_, a[o], r[o]) - .15
        if k == 'day':
            import floors; gx, gz = np.meshgrid(X, Z); fl = (floors.today if era == 'today' else floors.complete)(gx, np.minimum(gz, 0)); bad |= Y[None, :, None] < fl[:, None, :] + .12
        e = e[tuple(distance_transform_edt(bad, return_indices=True)[1])]; l = np.log(np.maximum(e, 5e-5))
        i = np.clip(np.searchsorted(Y, yy) - 1, 0, len(Y) - 2); t = ((yy - Y[i]) / (Y[i + 1] - Y[i]))[None, :, None, None]; l = l[:, i] * (1 - t) + l[:, i + 1] * t
        i = np.clip(np.searchsorted(Z, zz) - 1, 0, len(Z) - 2); t = np.clip((zz - Z[i]) / (Z[i + 1] - Z[i]), 0, 1)[:, None, None, None]; l = l[i] * (1 - t) + l[i + 1] * t
        out[k] = np.clip((l - LO) / (HI - LO) * 255, 0, 255).round().astype(np.uint8)       # order: +x -x +y -y +z -z
    s = ',\n'.join(f"  {k}{n}: '{b64(np.concatenate([a[..., p], a[..., :1] * 0 + 255], -1))}'" for k, a in out.items() for n, p in (('P', [0, 2, 4]), ('N', [1, 3, 5])))
    open(f'{D}/probes-{era}.js', 'w').write(f'// made by gen/pack.py: light from six sides on a grid inside the cave\nexport default {{ n: [{len(X)}, {len(yy)}, {len(zz)}], lo: [{X[0]}, {yy[0]}, {zz[0]}], step: [{X[1] - X[0]}, 1.2, 2],\n{s} }};\n'); print('probes', era, [round(float(x), 3) for x in np.exp(l.max(-1)).max((1, 2))][::8])
if sys.argv[2:] == ['front']: pack('front', 'front', 'front', 'today'); pack('face', 'face', None, 'today'); sys.exit()
for t in sys.argv[2:] or ['today', 'complete']:
    if t == 'today': pack('front', 'front', 'front', t); pack('hall', 'hall', 'hall', t); pack('face', 'face', None, t); pack('slope', 'slope', None, t)
    pack('floor-' + t, 'floor-' + t, 'floor', t); probes(t)
