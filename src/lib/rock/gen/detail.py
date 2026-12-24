# The fine tile every rock lays on from three sides, 1.1 m, seamless: chips, grains, hairs of cracks, needle pits. red, green: slope; blue: tone (also how deep).
#   python3 detail.py <out dir>
import sys
from rockgen import *
N, SZ = 1024, 1.1; a, b = torch.meshgrid((torch.arange(N, device=DEV) + .5) / N, (torch.arange(N, device=DEV) + .5) / N, indexing='xy')
# seamless: two circles in four dimensions are costly; the lattice is folded instead
import rockgen as R
_h = R.hsh
def seam(n):
    def g(i, j, k, s): return _h(i % n, j % n, k, s)
    R.hsh = g
def F(n, s, oct=4, k=.5, z=0.):
    r = 0; A = 1; t = 0
    for o in range(oct): seam(n << o); r = r + A * noise(a * (n << o), b * (n << o), 0 * a + z + .37, s + o); t += A; A *= k
    return r / t
def V(n, s, wx=0, wy=0, jit=.95): seam(n); return cells(((a + wx) * n, (b + wy) * n, 0 * a + .5), 1., s, jit)
wx, wy = .012 * F(9, 1), .012 * F(9, 5); H = .004 * F(6, 11, 5)
for n, amp, s in ((13, .0065, 21), (31, .0034, 31), (70, .0016, 41)): d1, d2, o, k = V(n, s, wx, wy); m = sm(-.25, .3, F(5, s + 5, 3)); H = H + amp * ((k[0] - .5) + 1.9 * (o[0] * (k[1] - .5) + o[1] * (k[2] - .5))) * (.35 + .65 * m)
n = F(5, 61, 4) * 5; f = n - torch.floor(n); H = H + .004 * f * sm(1, .9, f); n = F(11, 71, 4) * 4; f = n - torch.floor(n); H = H + .002 * f * sm(1, .88, f)
pt = 0
for n, s, sh, dp in ((26, 81, .22, .006), (58, 91, .28, .003)): d1, d2, o, k = V(n, s, wx, wy, .85); q = sm(.40, .12, d1 / (.5 + .8 * k[1])) * (k[0] < sh) * sm(-.15, .3, F(4, s + 4, 3)); H = H - dp * q; pt = pt + q
d1, d2, o, k = V(7, 101, .05 * F(6, 111, 4), .05 * F(6, 121, 4)); c = sm(.022, .0, d2 - d1) * sm(0, .3, F(4, 131, 3)); H = H - .0009 * c
H = H + .0009 * F(90, 141, 3) + .0005 * F(256, 151, 1); pad = lambda x: torch.nn.functional.pad(x[None, None], (64,) * 4, mode='circular')[0, 0]; B = lambda x, r: blur(pad(x), r)[64:-64, 64:-64]
occ = (H - B(H, 7)) / .0022; mp = SZ / N; gx = (torch.roll(H, -1, 1) - torch.roll(H, 1, 1)) / (2 * mp); gy = (torch.roll(H, -1, 0) - torch.roll(H, 1, 0)) / (2 * mp)
tone = .56 + .15 * occ.clamp(-2, 1.4) + .10 * F(7, 161, 5) + .07 * F(120, 171, 2) - .16 * pt.clamp(0, 1) - .04 * c
w, im = webp(torch.stack([.5 + .5 * torch.tanh(gx * .9), .5 + .5 * torch.tanh(gy * .9), tone.clamp(0, 1)], -1), 78)
open(f'{sys.argv[1]}/detail.js', 'w').write(f"// made by ../gen/detail.py: {SZ} m across, seamless\nexport default 'data:image/webp;base64,{base64.b64encode(w).decode()}';\n"); im.save('/dev/stdout' if 0 else os.environ.get('LOOK', '.') + '/detail.png'); print('detail', len(w) // 1024, 'KB')
