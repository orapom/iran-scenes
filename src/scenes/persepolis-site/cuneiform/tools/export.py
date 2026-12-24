"""export.py <panel> <NAME> <out.js> <metres a line> <head comment> [up]: the fitted text as a data module. Units: hundredths of a line's height, from the field's upper left corner."""
import json,sys
from cun import signs
n,NAME,out,pitch,cm=sys.argv[1:6]; up=len(sys.argv)>6; least=float(sys.argv[7]) if len(sys.argv)>7 else .2; lost=[]; Z=json.load(open(f'w/{n}-wedges.json')); R=json.load(open(f'w/{n}-rules.json')); m=json.load(open(f'w/{n}-meta.json')); L=signs(n); M,W,H=m['M'],m['W'],m['H']; u=100/float(pitch)
mg=30 if up else 12; f=lambda v: round(v-M+mg)
ls=[]; C=json.load(open(f'panels/{n}.json')); script=f" script: '{C['label'].lower()}'," if C.get('signs') else ''
for li,row in enumerate(Z):
    say=[];at=[];by=[];fine=''
    for i_,(q,k,a,b,V,v) in enumerate(row):
        if v<least and k!=':': lost.append(f'{li},{i_}')
        say.append(C.get('forms',{}).get(k,k)); at.append(f(a)); by.append(round(b-a))
        for (t,p),(t0,p0) in zip(V,L[k][1]):
            for x,x0 in zip(p,p0): fine+=chr(109+max(-12,min(12,round((x-x0)/.02))))
    ls.append("  { say: '%s',\n    at: %s,\n    by: %s,\n    fine: '%s' },"%(' '.join(say),json.dumps(at,separators=(',',':')),json.dumps(by,separators=(',',':')),fine))
ru=[[f(a+b*M),f(a+b*(M+W))] for a,b in R]
x0,x1=mg-6,mg+W+6; ups=f' up: [{x0-14}, {x0-4}, {x1+4}, {x1+14}],' if up else ''
top=max(.02,m['top']-.02); 
open(out,'w').write('// '+cm.replace('\n','\n// ')+f"\n// Made by tools/ (README.md there) after the stone's photographs; do not edit by hand.\nexport const {NAME} = {{{script}\n  w: {(W+2*mg)/u:.3f}, h: {(ru[-1][1]+mg)/u:.3f}, unit: {u:.1f}, top: {top:.2f}, tall: {min(m['tall']+.05,.97-top):.2f}, x: [{x0}, {x1}],{ups}\n  rules: {json.dumps(ru,separators=(',',':'))},\n  lines: [\n"+'\n'.join(ls)+"\n  ],\n  lost: "+json.dumps(' '.join(lost))+",   // line,sign (from 0) nobody can make out on the photographs: not cut today\n};\n"); print(len(lost),'lost')
print(n,'field',round((W+2*mg)/u,3),round((ru[-1][1]+mg)/u,3),'m')
