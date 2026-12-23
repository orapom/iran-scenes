"""The signs, the wedges as outlines, and the edition's signs in order."""
import json,re,sys,numpy as np,cv2
import os
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
DATA=os.environ.get('ARIO','ario/ario/')      # the unpacked data of the edition (https://oracc.museum.upenn.edu/json/ario.zip)
def lex(p=HERE+'oldpersian.txt'):
    L={}
    for l in open(p):
        if '|' not in l: continue
        a,b=l.split('|',1); n,w=a.split(); W=[]
        for q in b.split(';'):
            t=q.split(); k=t[0]; v=[float(x) for x in t[1:]]
            W.append((k,v))
        L[n]=(float(w),W)
    return L
# a wedge as (head point, tail point, half breadth of the head); an angle as its apex, breadth, top and foot
def polys(W,sx,sy,ox,oy,hb=.14):
    out=[]
    for k,v in W:
        if k=='v': x,a,b=v[:3]; out.append(wedge(x*sx+ox,a*sy+oy,x*sx+ox,b*sy+oy,hb*sy))
        elif k=='h': y,a,b=v[:3]; out.append(wedge(a*sx+ox,y*sy+oy,b*sx+ox,y*sy+oy,hb*sy))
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
