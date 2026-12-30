# The same spots drawn by both sides: mean and largest difference of the points, and a picture of the differences (author's tool; needs Pillow and numpy).
#   python3 tools/rust/same.py <js folder> <rust folder> [out folder]
import sys, os, numpy as np
from PIL import Image
a, b = sys.argv[1:3]; out = sys.argv[3] if len(sys.argv) > 3 else None
for f in sorted(os.listdir(a)):
    if not f.endswith('.png') or not os.path.exists(f'{b}/{f}'): continue
    x, y = (np.asarray(Image.open(f'{d}/{f}').convert('RGB')).astype(int) for d in (a, b)); d = np.abs(x - y); m = d.max(axis=2); k = m[:m.shape[0] // 8 * 8, :m.shape[1] // 8 * 8]; bl = np.abs((x - y)[:k.shape[0], :k.shape[1]].reshape(k.shape[0] // 8, 8, k.shape[1] // 8, 8, 3).mean(axis=(1, 3))).max()
    print(f'{f:22s} mean {d.mean():5.2f}  most {d.max():3d}  points over 24: {(m > 24).mean() * 100:5.2f} %  over 60: {(m > 60).mean() * 100:5.2f} %  worst 8x8 field {bl:5.1f}')
    if out: os.makedirs(out, exist_ok=True); Image.fromarray(np.clip(d * 4, 0, 255).astype('uint8')).save(f'{out}/{f}')
