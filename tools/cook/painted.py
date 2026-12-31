"""Packs the orders tools/cook/painted.mjs wrote down: python3 tools/cook/painted.py <folder>   (sheets.json, bins -> <n>.pack, one a label, and packs.json: their lengths). The encoding is tools/carry/sheets.py's."""
import json, os, sys; sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'carry'))
import numpy as np
from sheets import W, squeeze, use, deps, encode
D = sys.argv[1]; P = json.load(open(f'{D}/sheets.json')); BIN = np.memmap(f'{D}/bins', np.uint8, 'r'); use(P['sheets'], lambda i: np.asarray(BIN[P['bins'][i][0]:P['bins'][i][0] + P['bins'][i][1]])); R = []
for k, L in enumerate(P['labels']):
    try:
        out = []; [deps(i, out) for i in L['outs']]; at = {i: j for j, i in enumerate(out)}; b = W(); b.uv(len(out)); [b.b.__iadd__(encode(i, at)) for i in out]; b.uv(len(L['outs'])); [b.uv(at[i]) for i in L['outs']]
        z = squeeze(b.b); open(f'{D}/{k}.pack', 'wb').write(z); R.append(len(z))
    except Exception as e: print('  not packed:', L['name'], type(e).__name__, e); R.append(0)
json.dump(R, open(f'{D}/packs.json', 'w'))
