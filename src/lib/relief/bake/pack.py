#!/usr/bin/env python3
"""From a baked height field to a small module for the scene:  pack.py in.npz out.js [--mm 2.5] [--q 55]     (and once more with --mm 9 for the far one)
Four grey pictures one under another (slope across, slope up, open sky, height) and a small colour picture, all WebP inside the module. The finest grain is not
in them: relief.js lays it on, the same for every relief (it would cost more than the figures)."""
import base64, io, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
import relief as R
a = sys.argv[1:]; opt = lambda n, d: type(d)(a[a.index(n) + 1]) if n in a else d
Z = np.load(a[0]); mm = float(Z['mm']); H = Z['H'].astype(float); skin = Z['skin'].astype(float); P = opt('--mm', 2.5); q = opt('--q', 55); h, w = int(H.shape[0] * mm), int(H.shape[1] * mm); size = (round(w / P), round(h / P))
small = lambda v, s: np.asarray(Image.fromarray(v.astype(np.float32)).resize(s, Image.BOX if s[0] < v.shape[1] else Image.BICUBIC)).astype(float)
F = small(H - skin + gaussian_filter(skin, 3.2 / mm), size); gy, gx = np.gradient(F, P); ao, _ = R.openness(small(H, (w // 4, h // 4)), 4.0, dirs=16, tilt=.55)
enc = lambda s: np.clip((s / np.sqrt(1 + s * s)) * .5 + .5, 0, 1) * 255
lo, hi = max(F.min(), -130), F.max(); G = np.vstack([enc(gx), enc(-gy), small(ao, size).clip(0, 1) * 255, np.clip((F - lo) / (hi - lo), 0, 1) * 255])
def webp(im, q): b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return b.getvalue()
cs = (round(w / P / 1.35), round(h / P / 1.35)); col = np.dstack([np.asarray(Image.fromarray(Z['col']).resize(cs, Image.LANCZOS)), np.asarray(Image.fromarray(Z['grain'] if 'grain' in Z else np.full(H.shape, 142, np.uint8)).resize((cs[0] // 6, cs[1] // 6), Image.BOX).resize(cs, Image.BILINEAR)).clip(28)])      # alpha: how coarse the stone is there
g, c = webp(Image.fromarray(G.round().astype(np.uint8)).convert('RGB'), q), webp(Image.fromarray(col, 'RGBA'), 64)
uri = lambda b: "'data:image/webp;base64," + base64.b64encode(b).decode() + "'"
open(a[1], 'w').write(f'// made by src/lib/relief/bake/pack.py from a drawing (.relief): slopes across and up, open sky and height one under another; colour, its alpha how coarse the stone is. Do not edit.\nexport const size = {list(size)}, metres = [{w / 1000}, {h / 1000}], range = [{lo / 1000:.4f}, {hi / 1000:.4f}];\nexport const form = {uri(g)};\nexport const colour = {uri(c)};\n')
print(f'{a[1]}: {size[0]} x {size[1]}, form {len(g) // 1024} KB, colour {len(c) // 1024} KB, heights {lo:.0f}..{hi:.0f} mm')
