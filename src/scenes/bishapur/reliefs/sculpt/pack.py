# python3 pack.py <build-dir> [2 | 3]: the relief's two states as data modules: one grey picture each with the slopes (across, up), the open sky
# and the height, one under another, and today's colours. 5 mm a point; height over the field from -0.30 to +0.40 m.
import sys, io, base64, os
import numpy as np
from scipy import ndimage as nd
from PIL import Image
import kit
from build import normal
RES = {'2': .005, '3': .004}[(sys.argv[2:] or ['2'])[0]]; Q = {'2': 72, '3': 56}[(sys.argv[2:] or ['2'])[0]]
d, no, here = sys.argv[1], (sys.argv[2:] or ['2'])[0], os.path.dirname(os.path.abspath(__file__)) + '/..'
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return base64.b64encode(b.getvalue()).decode()
for n, name in (('today', 'today'), ('whole', 'complete')):
    if not os.path.exists(f'{d}/{n}.npz'): continue      # (relief III: today's face is measured, ../measured/)
    z = np.load(f'{d}/{n}.npz'); H, ao = z['H'], z['ao']; x, y, k = normal(H, RES); f = lambda a: np.clip(a * 255 + .5, 0, 255).astype(np.uint8); g = np.vstack([f(x * .5 + .5), f(y * .5 + .5), f(ao), f((nd.gaussian_filter(H, 3.0) + .30) / .70)])
    out = f"// Made by sculpt/pack.py: relief {dict(zip('23', ('II', 'III')))[no]}, state {name}. Slopes across and up, open sky, height, one under another.\nexport const size = [{H.shape[1]}, {H.shape[0]}], map = 'data:image/webp;base64,{webp(g, Q)}';\n"
    if n == 'today': c = np.load(f'{d}/tint.npz')['c']; out += f"export const tint = 'data:image/webp;base64,{webp(np.clip(c / 1.3 * 255, 0, 255).astype(np.uint8), {'2': 82, '3': 74}[no])}';\n"
    open(f'{here}/relief-{no}-{name}.js', 'w').write(out); print(name, len(out) // 1024, 'KB')
