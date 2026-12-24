"""check.py: every text-*.js against the edition, sign by sign (ARIO=<unpacked data> python3 check.py). What a stone writes otherwise is named here, with its reason."""
import re,glob,os
from cun import seq,syllabic,HERE
TEXTS={'A3PA':('Q007281',0,[(173,1,[])]),'XPC_S':('Q007211',0,[]),'XPC_W':('Q007211',0,[]),'DPA_E':('Q007157',0,[]),'DPA_W':('Q007157',0,[]),'XPA_NW':('Q007209',0,[]),'XPA_NE':('Q007209',0,[]),'XPA_SW':('Q007209',0,[]),
 'XPA_SE':('Q007209',0,[]),'DPD':('Q007160',0,[]),'DPE':('Q007161',0,[]),'XPB_E':('Q007210',0,[]),'XPB_N':('Q007210','Persian 6',[]),
 'DPA_E_EL':('Q007157',0,[]),'DPA_W_EL':('Q007157',0,[]),'XPC_W_EL':('Q007211',0,[]),'XPC_S_EL':('Q007211',0,[]),'XPB_E_EL':('Q007210',0,[]),'DPF':('Q007162',0,[]),'XPA_NW_EL':('Q007209',0,[]),'XPA_NE_EL':('Q007209',0,[]),'XPA_SW_EL':('Q007209',0,[]),'XPA_SE_EL':('Q007209',0,[])}   # name: (text, first line that stands, [(place, signs of the edition not on the stone, signs of the stone instead)])
bad=0; done=set()
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/../text-*.js')):
    t=open(f,encoding='utf-8').read(); n=re.search(r'export const (\w+)',t)[1]
    if n not in TEXTS: print(n,'(no cuneiform)'); continue
    q,first,ed=TEXTS[n]; S=syllabic(q,'Elamite',HERE+'elamite.txt','elx') if "script: 'elamite'" in t else seq(q)
    if first: S=S[[i for i,s in enumerate(S) if s[3]==first][0]:]
    E=[s[0] for s in S]
    for at,take,put in ed: E[at:at+take]=put
    O=' '.join(re.findall(r"say: '([^']*)'",t)).replace('~','').split(' '); lost=re.search(r'lost: "([^"]*)"',t); k=len(lost[1].split()) if lost and lost[1] else 0
    d=[i for i,(a,b) in enumerate(zip(E,O)) if a!=b]; ok=len(E)==len(O) and not d; bad+=not ok; done.add(n); print(n,len(O),'signs',('the same as the edition' if ok else f'DIFFERS at {d[:5]} ({len(E)} in the edition)'),f'; {k} not to be made out today' if k else '')
print('missing',set(TEXTS)-done if set(TEXTS)-done else 'none'); raise SystemExit(bad)
