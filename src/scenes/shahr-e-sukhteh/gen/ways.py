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
for n in r.iter('node'):
    t = {k.get('k'): k.get('v') for k in n.iter('tag')}
    if t.get('power') == 'tower': out['pylons'].append(loc(*N[n.get('id')]))
out['pylons'] = [p for p in out['pylons'] if abs(p[0]) < 9000 and abs(p[1]) < 9000]
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'plan', 'ways.js'), 'w').write('// Roads, tracks, fences and modern buildings, scene metres, from OpenStreetMap (OpenStreetMap contributors, ODbL 1.0); made by gen/ways.py.\nexport const WAYS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({k: (len(v) if v else v) for k, v in out.items()}); print(out['tracks'][:9])
