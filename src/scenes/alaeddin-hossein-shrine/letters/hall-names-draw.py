"""The blue names on the great hall's piers: hall-names.draw -> hall-names.js (one outline-free pen line a stroke, as noted from dh-hall-doors). Run from the repo's root; needs nothing."""
import json,re
D='src/scenes/alaeddin-hossein-shrine/letters/';N={};n=None;said=[]
for l in open(D+'hall-names.draw',encoding='utf8'):
    l=l.rstrip('\n')
    if l.startswith('# name '):n=l[7:].strip();N[n]={'t':'','s':[],'d':[]};continue
    if l.startswith('= said '):
        w=l[7:].strip()
        if w!='…':N[n]['t']=(N[n]['t']+' '+w).strip()
        continue
    if ' | ' not in l:continue
    k,p=l.split(' | ',1);P=[[float(v) for v in q.split(',')] for q in p.split()]
    if k in('dot','dots'):N[n]['d']+=P
    else:N[n]['s'].append([v for q in P for v in (q if len(q)==3 else q+[30])])
open(D+'hall-names.js','w',encoding='utf8').write('// made by letters/hall-names-draw.py: names on a pier of the great hall, drawn after the original; do not edit\nexport const HALL_NAMES = '+json.dumps(N,ensure_ascii=False,separators=(',',':')).replace('.0','')+';\n')
print({k:(v['t'],len(v['s']),len(v['d'])) for k,v in N.items()})
