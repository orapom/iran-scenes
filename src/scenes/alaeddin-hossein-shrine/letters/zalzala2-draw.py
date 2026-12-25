"""Sura 99 round the two minarets' upper bands, second drawing: the stretches that the first one (src/lib/script/drawn/zalzala-west.draw, -east.draw) had to arrange itself, drawn anew as whole joined
words in two levels. What each stretch follows stands in zalzala-w2-notes.txt and zalzala-e2-notes.txt. Letters come from the same minarets: the two first drawings (upper bands) and the lower band of the
east one (src/lib/script/drawn/qadr-east.draw), moved, stretched and bent a little; new strokes are laid under the same broad pen (take.nib).
  python3 zalzala2-draw.py w|e      from the repo's root; writes letters/zalzala-<w2|e2>.draw"""
import sys,copy
sys.path.insert(0,'src/lib/script/bake');import draw,take
D='src/lib/script/drawn/';L='src/scenes/alaeddin-hossein-shrine/letters/'
west,east,low=(draw.read(D+f+'.draw') for f in ('zalzala-west','zalzala-east','qadr-east'))
def at(W,ref,word,n=0):return [w for w in W if w['ref']==ref and w['word'].strip('…')==word][n]
def mv(w,fx,fy=lambda x,y:y,only=None,drop=(),as_={},k=1):
    """a word's strokes moved: fx(x), fy(x, y); a dot or small sign goes as one thing"""
    out=[]
    for i,s in enumerate(w['strokes']):
        if (only is not None and i not in only) or i in drop:continue
        t=dict(name=as_.get(i,s['name']),parts=[],opt=set(s['opt'])|{'fix'});P=[q for p in s['parts'] for q in p];m=(sum(q[0] for q in P)/len(P),sum(q[1] for q in P)/len(P));sign=draw.small(s['name']) or draw.ISDOT(s['name'])
        for p in s['parts']:
            t['parts'].append([[x+fx(m[0])-m[0],y+fy(*m)-m[1],*b] if sign else [fx(x),fy(x,y),*[v*k for v in b]] for x,y,*b in p])
        out.append(t)
    return out
def S(name,*parts,o='',full=38):
    """a new stroke: points of its middle line; its breadth is the broad pen's"""
    return dict(name=name,parts=[take.nib([list(q) for q in p],full) if len(p[0])==2 else [list(q) for q in p] for p in parts],opt=set(o.split())|{'fix'})
def U(name,*pts,o='head',b=(24,30,28,26),end=None):
    """an upright: from the band's upper edge down through both levels; end: it stands alone and runs thin; else it goes on into the next letter"""
    n=len(pts);P=[[x,y,b[min(i,3)]] for i,(x,y) in enumerate(pts)]
    if end:P[-1][2]=end
    return dict(name=name,parts=[P],opt=set(o.split())|{'fix'})
def dot(x,y):return dict(name='dot',parts=[[[x,y]]],opt={'fix'})
def dots(*p):return dict(name='dots',parts=[[list(q)] for q in p],opt={'fix'})
def fat(x,y,w=120,n='fatha'):return dict(name=n,parts=[[[x-w/2,y+w*.27,15],[x,y,20],[x+w/2,y-w*.27,15]]],opt={'fix'})
def suk(x,y):return dict(name='sukun',parts=[[[x-22,y+20,9],[x-12,y-6,20],[x+4,y-14,24],[x+18,y-2,20],[x+18,y+24,9]]],opt={'fix','whole'})
def dam(x,y):return dict(name='damma',parts=[[[x-15,y,14],[x-11,y-18,15],[x+4,y-24,16],[x+18,y-11,16],[x+14,y+8,16],[x-15,y,14]],[[x+15,y+10,15],[x,y+45,11],[x-24,y+76,7]]],opt={'fix'})
def shad(x,y):return dict(name='shadda',parts=[[[x-34,y-20,12],[x-32,y+6,14],[x-21,y+18,14],[x-10,y+8,13],[x-9,y-18,10]],[[x-10,y+8,13],[x+2,y+18,14],[x+13,y+5,14],[x+11,y-24,11]]],opt={'fix'})
def smal(x,y):return dict(name='alef-small',parts=[[[x-4,y-38,15],[x,y,18],[x+5,y+42,6]]],opt={'fix','whole'})
def V(x,y):return dict(name='v',parts=[[[x-44,y-46,34],[x-20,y-14,30],[x,y+50,8]],[[x+44,y-46,34],[x+20,y-10,30],[x,y+50,8]]],opt={'fix'})
def word(ref,w,*s):
    o=[]
    for q in s:o+=q if isinstance(q,list) else [q]
    return dict(ref=ref,word=w,strokes=o)

def swap(W,ref,w,**new):
    """strokes of a word drawn anew: the number of the stroke -> the new one, None: left out"""
    q=at(W,ref,w);q['strokes']=[new.get(f's{i}',t) for i,t in enumerate(q['strokes'])];q['strokes']=[t for t in q['strokes'] if t]
def basmala(X,raise_=None):
    """the basmala as the writer set it round the foot of the east minaret (qadr-east.draw), its line between the rows left out and the upper row let down below the gold crest. X: x there -> x here"""
    b,a,n,h=(at(low,'1:1',w) for w in ('بِسْمِ','اللَّهِ','الرَّحْمَنِ','الرَّحِيمِ'))
    up=lambda x,y:y*1.03+146
    top=lambda y0:lambda x,y:30+(y-52)*(y0-30)/(y0-52) if y<y0 else y      # uprights begin at the band's edge
    B=[word('1:1','بِسْمِ',*(raise_ if raise_ else [mv(b,X)]))]
    A=word('1:1','اللَّهِ',mv(a,X,top(700),only=(0,)),mv(a,X,up,only=(1,2,3)),smal(X(8066),330),shad(X(8144),272))
    N=word('1:1','الرَّحْمَنِ',mv(n,X,top(600),only=(0,)),mv(n,X,top(400),only=(1,)),mv(n,X,only=(2,)),mv(n,X,up,only=(3,4,5,6)),suk(X(7965),420),smal(X(7655),265),fat(X(7700),575,150,'kasra'))
    H=word('1:1','الرَّحِيمِ',mv(h,X,top(600),only=(0,)),mv(h,X,top(500),only=(1,)),mv(h,X,only=(2,3,4,5,6,8)))
    H['strokes']+=[shad(X(7500),424),fat(X(7500),316,130)]
    for q in (A,N,H):
        for t in q['strokes']:
            if 'barb' in t['opt']:t['opt']=(t['opt']-{'barb'})|{'head'}      # the upper bands' heads have a short barb
    return B+[A,N,H]

if __name__=='__main__' and sys.argv[1]=='w':
    keep=[copy.deepcopy(w) for w in west if w['ref'] in ('99:3','99:4','99:5') or (w['ref']=='99:6' and w['word']!='أَعْمَالَهُمْ') or (w['ref']=='99:2' and w['word']!='وَأَخْرَجَتِ')]
    X=lambda x:4500+(x-7370)*1.065
    b=at(low,'1:1','بِسْمِ');sin=[mv(b,lambda x:X(x)+42,only=(0,)),
        S('س',[(5594,820,22),(5584,836,24),(5574,740,15)],[(5575,790,20),(5556,842,25),(5539,744,15)],[(5540,796,20),(5508,848,28),(5476,842,25),(5454,752,15)],[(5455,800,22),(5426,850,30),(5380,846,30)]),
        mv(b,X,only=(2,)),dot(5588,918),mv(b,lambda x:X(x)+16,only=(4,5))]
    W=basmala(X,sin)
    W[0]['strokes']+=[suk(5322,640)]
    W[-1]['strokes']+=[suk(4640,566),S('hah-small',[(4672,816,14),(4664,842,20),(4642,870,20),(4668,888,20),(4730,866,8)])]
    W+=[word('99:1','إِذَا',U('ا(2)',(4262,30),(4270,300),(4280,640),(4286,880),end=9),mv(at(west,'99:1','إِذَا'),lambda x:4330+(x-4328)*1.36,lambda x,y:668+(y-611)*1.36,only=(1,)),dot(4392,632),U('ا(1)',(4566,30),(4570,300),(4578,640),(4584,885),end=9),fat(4490,640,104),fat(4160,892,140,'kasra'),V(4196,770)),
        word('99:1','زُلْزِلَتِ',
          S('ز(1)',[(4398,470),(4410,530),(4392,575),(4300,620),(4180,680),(4075,732)],o='leaf'),
          U('ل',(4346,30),(4352,250),(4362,430),(4346,486),(4296,506),(4268,520)),
          S('ز(2)',[(4258,452),(4270,520),(4252,556),(4170,596),(4060,648),(3985,690)],o='leaf'),
          U('ل(2)',(4152,30),(4160,250),(4166,410),(4150,470),(4100,502),(4050,512)),
          S('ت',[(4060,512),(4024,498),(4004,462),(4002,418)],o=''),dots((4082,414),(4120,376)),dot(4214,440),dot(4462,470),dam(4440,300),fat(4504,392,84),fat(4098,300,104),suk(4218,330)),
        word('99:1','الْأَرْضُ',U('ا',(3962,30),(3972,300),(3984,600),(3990,690),end=9),
          S('ا(لا)',[(3648,40,20),(3692,215,20),(3745,345,20),(3832,480,18),(3940,620,14),(4020,712,11)]),
          U('ل',(4036,30),(4046,330),(4056,600),(4050,690)) | {'parts':[[[4036,30,24],[4046,330,30],[4056,560,26],[4056,640,24],[4034,694,26],[3974,738,29],[3900,776,13]]]},
          mv(at(west,'99:2','الْأَرْضُ'),lambda x:3450+(x-2680)*1.01,lambda x,y:y+12,only=(3,)),
          mv(at(west,'99:2','الْأَرْضُ'),lambda x:x+812,lambda x,y:y+14,only=(4,)),dot(3796,650),fat(3930,905,170,'kasra'),dam(3880,628)),
        word('99:1','زِلْزَالَهَا',
          S('ا(ها)',[(3362,30,27),(3388,220,27),(3416,370,27),(3436,455,29),(3456,493,32),(3500,496,34),(3552,478,33),(3606,448,14)],o='lam'),
          S('ه',[(3506,486,13),(3528,436,18),(3546,376,20),(3563,404,23),(3566,440,22),(3556,474,12)],[(3506,500,22),(3532,545,27),(3572,570,30),(3603,550,28),(3606,518,25),(3580,492,22)]),
          U('ل(2)',(3562,30),(3588,190),(3618,340),(3646,455)) | {'parts':[[[3562,30,25],[3588,190,28],[3618,340,27],[3648,465,27],[3654,520,29],[3634,548,27],[3600,552,16]]]},
          U('ا(زا)',(3612,30),(3636,230),(3664,430),(3682,585),end=9),
          U('ل',(3905,30),(3928,250),(3936,430),(3918,478)) | {'parts':[[[3905,30,25],[3928,250,29],[3936,430,28],[3922,480,30],[3866,500,32],[3790,508,28],[3768,520,24]]]},
          S('ز(2)',[(3768,470),(3774,530),(3742,565),(3625,604),(3560,650),(3506,694)],o='leaf'),
          S('ز(1)',[(3876,520),(3884,556),(3832,584),(3702,650),(3600,697),(3512,752)],o='leaf'),
          dot(3843,345),dot(3868,425),fat(3552,318,112),smal(3506,276),fat(3700,722,120,'kasra')),
        word('99:2','وَأَخْرَجَتِ',mv(at(west,'99:2','وَأَخْرَجَتِ'),lambda x:x,only=(0,2,3,5)),
          S('ج',[(3169,484,26),(3192,474,28),(3243,471,30),(3326,476,31),(3418,482,24)],[(3418,486,20),(3370,498,28),(3302,518,28),(3247,544,30),(3214,557,33),(3188,552,34),(3164,541,35)]),
          mv(at(west,'99:2','وَأَخْرَجَتِ'),lambda x:x-4,lambda x,y:y+4,only=(6,)),
          S('ا',[(3424,28,26),(3448,250,28),(3478,480,27),(3503,690,24),(3524,845,9)],o='head'),
          S('و',[(3632,778,18),(3618,748,23),(3588,736,27),(3556,756,29),(3546,786,29),(3572,806,30),(3612,800,30),(3632,778,18)],[(3632,778,18),(3642,815,26),(3606,856,32),(3500,888,35),(3345,918,12)]),
          dot(3422,690),dot(3347,564),fat(3425,566,134),fat(3306,632,88),suk(3420,616),
          dict(name='v',parts=[[[3300,300,30],[3324,336,26],[3344,418,8]],[[3392,290,28],[3364,326,26],[3344,418,8]]],opt={'fix'}),smal(3352,262),
          S('hah-small',[(3322,868,14),(3314,900,20),(3290,934,20),(3318,956,20),(3388,930,8)]))]
    W[0]['strokes']+=[fat(5584,330,84),fat(5586,430,84)]
    W+=keep
    # «أشتاتا» and the damma of «الناس» again, after c2015-minaret enlarged: four clear teeth, a damma where a fatha stood, the small alif free of the tooth over it
    swap(W,'99:6','أَشْتَاتًا',s1=S('ا(2)',[(185,31,33),(198,182,27),(213,316,30),(228,462,26),(243,570,24),(256,632,25),(278,646,24)],o='lam'),
         s2=S('ت(1)',[(342,640,24),(318,634,26),(296,602,15)],[(296,618,20),(280,640,24),(270,646,24)]),
         s3=S('ش',[(494,530,18),(506,565,25),(500,596,30),(474,614,31),(452,602,22),(440,570,14)],[(440,588,20),(430,620,29),(410,634,30),(388,618,22),(371,580,14)],[(372,596,20),(356,634,27),(338,640,25)]),
         s12=S('alef-small',[(511,642,14),(516,676,20),(514,704,8)]))
    l=at(W,'99:6','النَّاسُ');i=[i for i,q in enumerate(l['strokes']) if q['name'].startswith('fatha') and 440<q['parts'][0][0][0]<470][0];l['strokes'][i]=dam(474,662)
    # verse 6's last word and verse 7's first two after the photos of the west face (x -560 to 150)
    a=at(west,'99:6','أَعْمَالَهُمْ');l=next(w for w in W if w['word']=='لِيُرَوْا');k=[i for i,q in enumerate(l['strokes']) if q['name']=='ا'][0];l['strokes'][k]=U('ا',(76,30),(86,200),(104,430),(119,640),b=(20,24,24,22),end=14)
    W+=[word('99:6','أَعْمَالَهُمْ',U('ا(1)',(30,30),(46,250),(64,480),(76,640),b=(22,26,25,24),end=14),
          mv(a,lambda x:x*.86+94,lambda x,y:595+(y-600)*.86,only=(6,)),
          S('م',[(-24,752,34),(-20,790,32),(2,826,34),(-14,850,34),(-46,846,32)]),
          S('ا(2)',[(-142,30,25),(-130,260,30),(-116,500,28),(-96,740,26),(-84,806,28),(-46,846,30)],o='head'),
          S('ل',[(-208,30,27),(-188,260,31),(-164,500,29),(-138,690,27),(-132,752,28),(-154,786,30),(-240,794,30)],o='lam'),
          mv(a,lambda x:x-112,lambda x,y:y+338,only=(1,3)),
          S('ه~',[(-236,794,28),(-262,798,27)]),
          S('م~',[(-308,816,30),(-338,866,30),(-410,900,32),(-500,914,28),(-572,908,10)]),
          mv(a,lambda x:x+98,lambda x,y:y-14,only=(8,)),dam(-400,772)),
        word('99:7','فَمَنْ',S('ف',[(66,452,36),(48,410,37),(10,392,37),(-26,410,37),(-32,446,36),(-2,474,37),(44,474,36),(66,452,34)],[(64,456,30),(40,496,34),(-30,512,34),(-96,506,32),(-140,496,30)]),
          S('م',[(-134,498,32),(-140,454,34),(-176,424,36),(-214,440,36),(-222,478,36),(-190,504,36),(-146,496,32)],[(-214,482,32),(-226,500,30)]),
          S('ن',[(-220,484,30),(-206,530,30),(-196,576,32),(-212,636,34),(-290,676,37),(-394,682,36),(-462,662,30),(-488,634,18),(-494,612,9)]),
          dot(26,352),dot(-352,630),fat(-5,298,104),fat(-320,336,110)),
        word('99:7','يَعْمَلْ',S('ي',[(-246,392,32),(-240,436,30),(-250,474,26),(-270,496,28)],o='leaf'),
          S('ع',[(-268,494,27),(-308,520,33),(-352,518,36),(-408,486,38),(-440,446,37),(-424,418,37),(-372,410,37),(-312,412,37),(-290,426,35),(-312,444,34),(-368,470,35),(-420,512,30)]),
          S('م',[(-418,508,22),(-398,540,30),(-392,576,34),(-424,590,34),(-466,578,32)]),
          S('ل',[(-552,30,27),(-534,230,33),(-506,430,31),(-476,560,29),(-470,582,28)],o='head'),
          S('ل~(bowl)',[(-466,574),(-512,590),(-572,590),(-622,566),(-644,522)]),
          dots((-306,566),(-256,554)),suk(-420,340))]
    # verses 7 and 8 on no photo of this minaret: in the order and the levels the east one has them
    m=at(west,'99:8','مِثْقَالَ');W+=[word('99:7','مِثْقَالَ',mv(m,lambda x:-506+(x+1754)*1.02,drop=(7,8)),fat(-700,880,150,'kasra'),fat(-660,424,140))]
    f=lambda x:-790+(x+680)*.968
    for ref,q in (('99:7','ذَرَّةٍ'),('99:7','خَيْرًا'),('99:7','يَرَهُ'),('99:8','وَمَنْ'),('99:8','يَعْمَلْ'),('99:8','مِثْقَالَ'),('99:8','ذَرَّةٍ'),('99:8','شَرًّا'),('99:8','يَرَهُ')):
        W+=[word(ref,q,mv(at(west,ref,q),f,drop=(4,8,9) if (ref,q)==('99:7','ذَرَّةٍ') else ()),*([dot(-768,344)] if (ref,q)==('99:7','ذَرَّةٍ') else []))]
    W[-1]['strokes']+=[V(-2610,706)]
    draw.write(W,L+'zalzala-w2.draw','# Sura 99 round the upper band of the west minaret, second drawing (zalzala2-draw.py, zalzala-w2-notes.txt). x -560 to 4150 after photos; the rest ours, in the original\'s levels and density. 8316 units are the whole round')
if __name__=='__main__' and sys.argv[1]=='e':
    new={('1:1',w['word']) for w in east if w['ref']=='1:1'}|{('99:1','إِذَا'),('99:1','الْأَرْضُ'),('99:1','زُلْزِلَتِ'),('99:8','شَرًّا'),('99:8','يَرَهُ')}
    X=lambda x:7526+(x-8315)*1.15
    s=at(east,'1:1','بِسْمِ');r=lambda x:0 if x<7030 else 0
    ris=[U('ب',(7592,30),(7588,250),(7594,470),(7602,580)) | {'parts':[[[7592,30,24],[7586,250,31],[7592,440,30],[7600,550,30],[7588,600,33],[7548,620,34],[7500,630,28]]]},
         S('س',[(7506,630,24),(7482,646,30),(7462,586,15)],[(7462,612,22),(7436,672,31),(7412,624,15)],[(7412,646,22),(7384,700,31),(7362,646,15)],[(7362,668,22),(7340,726,32),(7318,748,30)]),
         S('م',[(7320,750,30),(7290,722,30),(7250,712,31),(7212,738,31),(7216,786,30),(7258,808,30),(7300,790,28),(7318,756,26)],[(7216,784,30),(7180,850,34),(7112,914,35),(7034,954,33),(6980,944,27),(6954,900,17),(6962,846,8)]),
         dot(7614,682)]
    W=basmala(X,ris)
    W+=[word('99:1','إِذَا',mv(at(east,'99:1','إِذَا'),lambda x:x+34,only=(0,)),mv(at(east,'99:1','إِذَا'),lambda x:6146+(x-6124)*1.5,lambda x,y:648+(y-612)*1.45,only=(1,)),dot(6212,612),mv(at(east,'99:1','إِذَا'),lambda x:x+106,only=(3,)),fat(6330,610,120),fat(6050,934,130,'kasra'),V(6374,900)),
        word('99:1','زُلْزِلَتِ',mv(at(east,'99:1','زُلْزِلَتِ'),lambda x:x,only=(3,4,7)),
          S('ز(2)',[(6040,319),(6054,386),(6004,434),(5930,470),(5828,522),(5720,566),(5616,596)],o='leaf',full=37),
          U('ل(2)',(5961,30),(5957,240),(5946,360),(5924,420)),S('ت',[(5926,416),(5880,448),(5800,464),(5720,456),(5672,424),(5660,376)]),dots((5792,356),(5838,336)),dot(6040,284),dam(6330,300),fat(6300,470,120)),
        word('99:1','الْأَرْضُ',S('ا(لا)',[(5626,44,19),(5668,170,20),(5724,310,20),(5806,455,18),(5890,575,14),(5944,652,11)]),
          mv(at(east,'99:1','الْأَرْضُ'),lambda x:x+22*min(1,max(0,(x-5530)/35)),only=(1,2)),mv(at(east,'99:1','الْأَرْضُ'),lambda x:x+12,lambda x,y:y+22,only=(3,)),
          U('ل',(0,0)) | {'parts':[[[5868,30,24],[5886,300,30],[5922,520,27],[5938,650,25],[5930,702,26],[5890,752,30],[5806,806,13]]]},
          U('ا',(6002,30),(6004,300),(6012,600),(6020,872),end=9),suk(5836,690))]
    W+=[copy.deepcopy(w) for w in east if (w['ref'],w['word']) not in new]
    # after os1801 enlarged: the ta of «تحدث» grows out of the jim's upper stroke, the heh of «لها» is whole, the eye of the sad of «يصدر» plain; the end of the ra of «ذرة» is ours: it stops before the shin
    swap(W,'99:4','تُحَدِّثُ',s0=S('ت',[(4097,442,15),(4088,419,24),(4064,409,27),(4039,428,24),(4014,464,20)]))
    # after os1800 at its full size: the mim of «ما» is a curl with a clear eye; the two strokes under the dhal of 99:6 stand free of its tail; the upper stroke of the hah of «أوحى» ends whole
    q=at(W,'99:3','مَا');q['strokes'][1]=S('م',[(4447,486,20),(4468,488,22),(4482,474,23),(4485,451,23),(4475,431,23),(4461,429,22),(4455,439,20),(4453,449,13)])
    q=at(W,'99:6','يَوْمَئِذٍ')
    for i in (8,9):assert q['strokes'][i]['name']=='fatha';q['strokes'][i]['parts']=[[[a[0]+10,a[1]+18,*a[2:]] for a in p] for p in q['strokes'][i]['parts']]
    q=at(W,'99:5','أَوْحَى')['strokes'][2];assert q['name']=='ح';q['parts'][0][-1:]=[[3298,331,27]];q['parts'][1][:1]=[[3298,332,27],[3270,344,30]]
    q=at(W,'99:5','لَهَا');i=[i for i,t in enumerate(q['strokes']) if t['name']=='ه'][0];q['strokes'].insert(i+1,S('ه~',[(2976,431,27),(3000,430,27),(3014,428,25)]))
    swap(W,'99:6','يَصْدُرُ',s4=S('ص',[(2290,801,30),(2325,833,30),(2411,843,30),(2464,826,30),(2500,794,24)],[(2295,795,26),(2330,757,29),(2362,727,31),(2389,710,33),(2415,701,34),(2440,703,35),(2461,726,36),(2471,768,36),(2474,804,34)]) if at(W,'99:6','يَصْدُرُ')['strokes'][4]['name']=='ص' else 1/0)
    q=at(W,'99:8','ذَرَّةٍ');i=[i for i,t in enumerate(q['strokes']) if t['name']=='ر'][0];q['strokes'][i]=S('ر',[(-129,419,32),(-169,416,32),(-219,427,32),(-269,453,32),(-318,506,30),(-352,544,24),(-378,566,10)])
    h=at(west,'99:8','شَرًّا');x=lambda v:-560+(v+2445)*(.84 if v>-2445 else .66)
    sh=lambda v,y:y+(115 if v>-2445 else 115+(v+2445)*.4)
    W+=[word('99:8','شَرًّا',mv(h,x,sh,only=(0,1)),dots((-524,470),(-552,424),(-500,416)),V(-512,752),S('ا',[(-598,30,25),(-586,300,29),(-578,470,26),(-574,596,10)],o='head'),shad(-650,370),fat(-652,300,90),fat(-652,440,90)),
        word('99:8','يَرَهُ',mv(at(east,'99:8','يَرَهُ'),lambda v:v-116,lambda v,y:y+32,only=(0,1,2)),dots((-650,836),(-606,814)))]
    draw.write(W,L+'zalzala-e2.draw','# Sura 99 round the upper band of the east minaret, second drawing (zalzala2-draw.py, zalzala-e2-notes.txt). x -400 to 5540 after photos, stroke by stroke; -720 to -400 loosely after a night photo; the rest ours, in the original\'s levels and density. 8316 units are the whole round\n# as the original 99:4 يَوْمَئِذٍ: one dot for its ذ and the خ of the next word (os1800)')
