"""Notes (porch-sun-notes.txt) -> porch-sun.draw and porch-eye.draw: the ring's points from angle and radius to the disc's own x, y.  python3 porch-sun-draw.py <notes> <porch-sun.draw> [porch-eye.draw]"""
import math, sys
ring, out = False, ['# porch-sun: after a film\'s frame (porch-sun-notes.txt): name | x,y,breadth ... in thousandths of the disc\'s diameter']
for ln in open(sys.argv[1], encoding='utf-8'):
    ln = ln.strip()
    if not ln or ln[0] == '#': continue
    if ln[0] == '@': ring = 'ring' in ln; continue
    if ln[0] == '=': out.append(ln); continue
    name, body = [q.strip() for q in ln.split('|')][:2]; dot = name.startswith('dot'); parts = []
    for p in body.split('/'):
        last, P = 12 if ring else 6, []
        for q in p.split():
            v = [float(t) for t in q.split(',')]
            if len(v) > 2: last = v[2]
            elif P and P[-1][2] < last: pass
            x, y = (500 - v[1] * math.sin(math.radians(v[0])), 500 - v[1] * math.cos(math.radians(v[0]))) if ring else v[:2]
            P.append([x, y, last])
        # breadths not noted: between a thin start and a thin end the pen is full
        n = [len(q.split(',')) > 2 for q in p.split()]; full = 12.5 if ring else 6.5
        for i in range(len(P)):
            if not n[i]: P[i][2] = full if not dot else 10 if ring else 4.6
        parts.append(' '.join(f'{x:.1f},{y:.1f}' + (f',{b:g}' if dot else f',{b * (.9 if ring else .95):.1f}') for x, y, b in P))
    out.append(f'{name} | ' + ' / '.join(parts))
if len(sys.argv) > 3:
    i = next(i for i, q in enumerate(out) if q.startswith('= 1:1')); open(sys.argv[3], 'w', encoding='utf-8').write('\n'.join([out[0].replace('porch-sun:', 'porch-eye:'), *out[i:]]) + '\n'); out = out[:i]
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(out) + '\n')
