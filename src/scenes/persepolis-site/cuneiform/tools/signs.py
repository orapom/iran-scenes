"""signs.py <list.txt> <out.js> <NAME> "<head>": a list of signs (elamite.txt) as the data module the scene loads."""
import sys
l,o,N,h=sys.argv[1:5]; T=[q.split('|') for q in open(l,encoding='utf-8') if '|' in q and q[0]!='#']
R='\n'.join(f"{a.split()[0]} {a.split()[-1]} |{b.rstrip()}" for a,b in T).replace('\\','\\\\')
open(o,'w',encoding='utf-8').write(f"// {h}\n// Made by tools/signs.py from tools/{l.split('/')[-1]}; the four kinds of cut: old-persian.js; a fourth number: the head's size beside the usual; name~: another carver's form.\nimport {{ signList }} from './old-persian.js';\nexport const {N} = signList(`\n{R}\n`);\n"); print(len(T),'signs')
