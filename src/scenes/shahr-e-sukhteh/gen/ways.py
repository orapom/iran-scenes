# Tracks, road, fences and buildings of the site from OpenStreetMap (ODbL 1.0), in scene metres.
# python3 ways.py <osm.xml>   writes ../plan/ways.js
import json, math, os, sys, xml.etree.ElementTree as E
r = E.parse(sys.argv[1]).getroot(); N = {n.get('id'): (float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
loc = lambda la, lo: [round((lo - 61.3264) * 111320 * math.cos(math.radians(30.5953)), 1), round(-(la - 30.5953) * 110860, 1)]
near = lambda p: abs(p[0]) < 4500 and abs(p[1]) < 4500
out = dict(roads=[], tracks=[], walls=[], orchard=None, museum=None, parking=[], pylons=[])
for w in r.iter('way'):
    t = {k.get('k'): k.get('v') for k in w.iter('tag')}; P = [loc(*N[a.get('ref')]) for a in w.iter('nd') if a.get('ref') in N]; i = w.get('id')
    runs, cur = [], []
    for a, b in zip(P, P[1:] + P[-1:]):
        if near(a) or near(b): cur.append(a)
        elif cur: runs.append(cur + [a]); cur = []
    if cur: runs.append(cur)
    h = t.get('highway')
    if h == 'trunk': out['roads'] += runs
    elif h in ('service', 'footway', 'unclassified', 'track') and i not in ('886043603',): out['tracks'] += [dict(w=5 if h == 'unclassified' else 3 if h in ('track', 'footway') else 6, foot=h == 'footway', p=q) for q in runs]
    if t.get('landuse') == 'orchard': out['orchard'] = P
    if t.get('tourism') == 'museum': out['museum'] = P
    if t.get('amenity') == 'parking': out['parking'].append(P)
    if t.get('barrier') == 'wall' and near(P[0]): out['walls'].append(P)
# the footpath by the Burnt Building: OpenStreetMap draws it through the ruin; the satellite image shows two paths that end at the timber walkway
i = next(i for i, t in enumerate(out['tracks']) if [596.5, 85.9] in t['p']); out['tracks'][i:i + 1] = [
    dict(w=1.8, foot=True, p=[[666.0, 132.0], [654.9, 123.6], [643.9, 111.1], [630.9, 99.6], [616.9, 91.6], [603.9, 85.2], [592.1, 82.0]]),
    dict(w=3, foot=True, p=[[595.5, 53.6], [595.1, 38.6], [593.1, 16.6], [588.9, 2.6], [578.9, -9.4], [562.9, -25.4], [542.9, -39.4], [530.9, -55.4], [523.9, -75.4], [514.9, -99.4], [507.9, -121.4], [500.9, -143.4], [497.7, -161.4], [500.9, -175.4], [510.9, -184.9], [528.9, -190.4], [552.9, -192.4], [574.9, -191.4], [596.9, -183.4], [618.9, -173.9], [630.9, -171.8], [646.9, -172.4], [670.5, -176.7]])]
for n in r.iter('node'):
    t = {k.get('k'): k.get('v') for k in n.iter('tag')}
    if t.get('power') == 'tower': out['pylons'].append(loc(*N[n.get('id')]))
out['pylons'] = [p for p in out['pylons'] if abs(p[0]) < 9000 and abs(p[1]) < 9000]
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plan', 'ways.js'), 'w').write('// Roads, tracks, fences and modern buildings, scene metres, from OpenStreetMap (OpenStreetMap contributors, ODbL 1.0); made by gen/ways.py.\nexport const WAYS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({k: (len(v) if v else v) for k, v in out.items()}); print(out['tracks'][:9])
