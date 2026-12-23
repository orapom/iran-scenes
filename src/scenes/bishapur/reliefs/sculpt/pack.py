# python3 pack.py <build-dir>: the relief's two states as data modules: one grey picture each with the slopes (across, up), the open sky
# and the height, one under another, and today's colours. 5 mm a point; height over the field from -0.30 to +0.40 m.
import sys, io, base64, os
import numpy as np
from scipy import ndimage as nd
from PIL import Image
from build import normal
from kit import RES
d, here = sys.argv[1], os.path.dirname(os.path.abspath(__file__)) + '/..'
def webp(a, q): b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', quality=q, method=6); return base64.b64encode(b.getvalue()).decode()
for n, name in (('today', 'today'), ('whole', 'complete')):
    z = np.load(f'{d}/{n}.npz'); H, ao = z['H'], z['ao']; x, y, k = normal(H, RES); f = lambda a: np.clip(a * 255 + .5, 0, 255).astype(np.uint8); g = np.vstack([f(x * .5 + .5), f(y * .5 + .5), f(ao), f((nd.gaussian_filter(H, 3.0) + .30) / .70)])
    out = f"// Made by sculpt/pack.py: relief II, state {name}. Slopes across and up, open sky, height, one under another.\nexport const size = [{H.shape[1]}, {H.shape[0]}], map = 'data:image/webp;base64,{webp(g, 72)}';\n"
    if n == 'today': c = np.load(f'{d}/tint.npz')['c']; out += f"export const tint = 'data:image/webp;base64,{webp(np.clip(c / 1.3 * 255, 0, 255).astype(np.uint8), 82)}';\n"
    open(f'{here}/relief-2-{name}.js', 'w').write(out); print(name, len(out) // 1024, 'KB')
