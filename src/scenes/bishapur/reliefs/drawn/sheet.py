"""A drawing sheet for src/lib/relief/bake/relief.py: writes its lines from Python (relief_4.py; relief_1.py has its own older one)."""
import re
P = lambda s: [tuple(float(v) for v in q.split(',')) for q in s.split()]
fmt = lambda L: ' '.join(','.join(f'{v:.0f}' for v in q) for q in L)
class Sheet:
    def __init__(s, w, h, flat=1.0): s.L = [f'panel {w} {h}']; s.flat = flat      # flat < 1: narrower shoulders on every body, so that its face stays a plane and its edge an edge
    def form(s, name, pts, o='', subs='', kind='form'):
        if s.flat < 1 and kind == 'form' and 'crisp' not in o: o = re.sub(r'\br=([\d.]+)', lambda m: f'r={float(m[1]) * s.flat:.0f}', o) + ('' if 'lay=' in o else ' lay=0.08')
        s.L.append(f'{kind} {name} | {" / ".join(fmt(P(p)) for p in pts.split("/"))} | {o}')
        for ln in subs.strip().split('\n'):
            if ln.strip(): k, _, r = ln.strip().partition('|'); p, _, op = r.partition('|'); s.L.append(f'  {k.strip()} | {" / ".join(fmt(P(x)) for x in p.split("/"))} | {op.strip()}')
    def limb(s, name, pts, o='', subs=''): s.form(name, pts, o, subs, 'limb')
    def raw(s, kind, pts, o=''): s.L.append(f'{kind} | ' + ('all' if pts == 'all' else ' / '.join(fmt(P(p)) for p in pts.split('/'))) + f' | {o}')
    def end(s): s.L.append('end')
    def save(s, p): open(p, 'w').write('\n'.join(s.L) + '\n')
