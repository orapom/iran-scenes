"""The signs, the wedges as outlines, and the edition's signs in order."""
import json,re,sys,numpy as np,cv2
import os
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
DATA=os.environ.get('ARIO','ario/ario/')      # the unpacked data of the edition (https://oracc.museum.upenn.edu/json/ario.zip)
def lex(p=HERE+'oldpersian.txt'):
    L={}
    for l in open(p):
        if '|' not in l or l[0]=='#': continue
        a,b=l.split('|',1); a=a.split(); n,w=a[0],a[-1]; W=[]
        for q in b.split(';'):
            t=q.split(); k=t[0]; v=[float(x) for x in t[1:]]
            W.append((k,v))
        L[n]=(float(w),W)
    return L
# a wedge as (head point, tail point, half breadth of the head); an angle as its apex, breadth, top and foot
def polys(W,sx,sy,ox,oy,hb=.14):
    out=[]
    for k,v in W:
        if k=='v': x,a,b=v[:3]; out.append(wedge(x*sx+ox,a*sy+oy,x*sx+ox,b*sy+oy,hb*sy*(v[3] if len(v)>3 else 1)))
        elif k=='h': y,a,b=v[:3]; out.append(wedge(a*sx+ox,y*sy+oy,b*sx+ox,y*sy+oy,hb*sy*(v[3] if len(v)>3 else 1)))
        elif k=='\\': out.append(wedge(v[0]*sx+ox,v[1]*sy+oy,v[2]*sx+ox,v[3]*sy+oy,hb*sy))
        else:
            x,w,a,b=v[:4]; m=(a+b)/2; t=.16*w+.02
            out.append(np.array([[x+w,a],[x+w*.60,m-(b-a)*.24],[x+t+.03,m],[x+w*.60,m+(b-a)*.24],[x+w,b],[x,m]])*[sx,sy]+[ox,oy])
    return out
def wedge(x0,y0,x1,y1,b):
    d=np.array([x1-x0,y1-y0]); n=np.hypot(*d); d=d/n; p=np.array([-d[1],d[0]]); o=np.array([x0,y0]); L=min(n*.5,b*2.0)
    return np.array([o+p*b,o+d*L*.18,o-p*b,o+d*L*.55-p*b*.36,o+d*L-p*b*.17,o+d*n,o+d*L+p*b*.17,o+d*L*.55+p*b*.36])
def seq(q,label='Persian'):
    # the edition's signs of one text: [sign, state (clear, damaged, missing), word no, edition line], dividers as ':'
    d=json.load(open(DATA+f'corpusjson/{q}.json')); out=[]; st={'l':'','w':0}
    def w(n):
        if n.get('node')=='d':
            if n.get('type')=='line-start':
                st['l']=n.get('label') or ''
                for v in st.pop('tail',[]): out.append([{'DH':'DH2'}.get(v,v),'clear',st['w'],st['l']])
            elif n.get('type')=='nonw' and ':' in n.get('frag','') and label in st['l']:
                f=n['frag']; out.append([':','missing' if '[' in f or ']' in f else 'clear',st['w'],st['l']])
        elif n.get('node')=='l' and label in st['l'] and n['f'].get('lang')=='peo':
            st['w']+=1; f=n['f']; k=0
            for g in f['gdl']:
                for g in (g.get('group') or [g]):
                    v=g.get('v') or g.get('s') or g.get('n') or g.get('form') or '?'; v={'DH':'DH2'}.get(v,v); k+=1
                    if g.get('o')=='>' or g.get('statusStart'): continue      # the edition's own addition: the carver left the sign out
                    out.append([v,g.get('break') or 'clear',st['w'],st['l']])
            if 'headform' in f: st['tail']=f['form'].split('-')[len(f['headform'].split('-')):]
        for x in n.get('cdl',[]): w(x)
    w(d); return out
def syllabic(q,label,signs,lang):
    # the same for the Elamite and Babylonian versions, whose signs the edition gives by their codes: signs: the list (elamite.txt); a word broken over two lines has its end only as readings
    C={l.split()[1]:l.split()[0] for l in open(signs) if '|' in l and l[0]!='#' and '~' not in l.split()[0]}; R=readings(lang); out=[]; st={'l':'','w':0}
    def put(u,name,br):
        for c in ([u] if u in C else u): out.append([C.get(c,c),br or 'clear',st['w'],st['l']])
    def leaf(g):
        for k in ('group','seq'):
            if k in g and not ('v' in g or 's' in g or 'n' in g): [leaf(x) for x in g[k]]; return
        if g.get('o')=='>' or g.get('statusStart')=='>': return
        put(g.get('utf8') or R.get(g.get('v') or g.get('s') or g.get('form'),'?'),None,g.get('break'))
    def w(n):
        if n.get('node')=='d' and n.get('type')=='line-start':
            st['l']=n.get('label') or ''
            for v in st.pop('tail',[]): put(R[v],v,None)
        if n.get('node')=='l' and label in st['l']:
            st['w']+=1; f=n['f']; [leaf(g) for g in f.get('gdl',[])]
            if 'headform' in f: a=parts(f['form']); st['tail']=a[len(parts(f['headform'])):]
        for x in n.get('cdl',[]): w(x)
    w(json.load(open(DATA+f'corpusjson/{q}.json'))); return out
def parts(f): return [x for x in re.split(r'[-.{}]+',f) if x]
def readings(lang):      # which code a reading stands for, from the whole edition
    import glob; R={}
    def g(x):
        if isinstance(x,dict):
            if x.get('utf8') and (x.get('v') or x.get('s')): R.setdefault(x.get('v') or x['s'],x['utf8'])
            [g(y) for y in x.values()]
        elif isinstance(x,list): [g(y) for y in x]
    def w(n):
        if n.get('node')=='l' and n['f'].get('lang','').startswith(lang): g(n['f'].get('gdl'))
        for x in n.get('cdl',[]): w(x)
    for p in glob.glob(DATA+'corpusjson/Q*.json'):
        try: w(json.load(open(p)))
        except ValueError: pass
    return R
def texts(C):      # the signs of a panel's text: C its panels/<name>.json
    return syllabic(C['q'],C['label'],HERE+C['signs'],C['lang']) if C.get('signs') else seq(C['q'],C.get('label','Persian'))
def signs(panel):      # the list a panel is read with
    p=f'panels/{panel}.json'; C=json.load(open(p)) if os.path.exists(p) else {}; L=lex(HERE+C.get('signs','oldpersian.txt'))
    for l,v in C.get('forms',{}).items(): L[l]=L[v]
    return L
