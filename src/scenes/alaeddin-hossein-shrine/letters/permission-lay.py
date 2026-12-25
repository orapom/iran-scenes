"""Lays the 13 lines of the framed permission to enter: each word as broad as the library's naskh makes it, the line stretched between its two ends as they stand on photo eitaa-336-1 -> permission-texts.mjs; prints
where the names of God stand (RED of permission-sheet.js). From the repo's root: python3 permission-lay.py 33.6, then src/lib/script/bake/bake.py permission-texts.mjs permission.js
(its look() must skip numbers in `lay`: `isinstance(q, list) and` before `len(q) > 4`, line 112, else it stops with a TypeError for naskh and nastaliq laid word by word)."""
import sys,json;sys.path.insert(0,'src/lib/script/bake')
import penline
N='.work/script-fonts/naskh.ttf'
Y='يٰا';MW='مَوْلٰايَ';ADK='ءَاَدْخُلُ'
# line: x of its left and right end (thousandths of the frame's breadth), size, words. * a name of God (red)
L=[
(137,854,1,f'{Y} سَيِّدي يَابْنَ رَسُولِ *اللهِ اَنَا ٱلْعارِفُ بِحَقِّكَ اَتَيْتُكَ مُسْتَجيرًا بِذِمَّتِكَ قاصِدًا'),
(142,854,1,f'اِلى حَرَمِكَ مُتَوَسِّلًا اِلَى *اللهِ تَعالى بِكَ . {ADK} {Y} *اَللهُ . {ADK} {Y} رَسُولَ *اللهِ .'),
(139,853,1,f'{ADK} {Y} اَميرَ ٱلْمُؤْمِنينَ . {ADK} {Y} فاطِمَةُ ٱلزَّهْراءَ سَيِّدَةَ نِساءِ ٱلْعالَمينَ . {ADK}'),
(140,854,1,f'{Y} {MW} {Y} حَسَنَ بْنَ عَلِيٍّ . {ADK} {Y} {MW} {Y} حُسَيْنَ بْنَ عَلِيٍّ . {ADK} {Y}'),
(141,854,1,f'{MW} {Y} عَلِيَّ بْنَ ٱلْحُسَيْنِ . {ADK} {Y} {MW} {Y} مُحَمَّدَ بْنَ عَلِيٍّ . {ADK} {Y}'),
(141,854,1,f'{MW} {Y} جَعْفَرَ بْنَ مُحَمَّدٍ . {ADK} {Y} {MW} {Y} مُوسَى بْنَ جَعْفَرٍ . {ADK} {Y}'),
(141,854,1,f'{MW} {Y} عَلِيَّ بْنَ مُوسَى ٱلرِّضا . {ADK} {Y} {MW} {Y} مُحَمَّدَ بْنَ عَلِيٍّ . {ADK}'),
(141,854,1,f'{Y} {MW} {Y} عَلِيَّ بْنَ مُحَمَّدٍ . {ADK} {Y} {MW} {Y} حَسَنَ بْنَ عَلِيٍّ . {ADK} {Y}'),
(143,853,1,f'{MW} {Y} حُجَّةَ *اللهِ صاحِبَ ٱلْاَمْرِ وَٱلْعَصْرِ وَٱلزَّمانِ . {ADK} {Y} سَيِّدُ ٱلشَّهيدُ'),
(143,855,1.36,f'{Y} سَيِّدُ عَلٰاءَ ٱلدّينِ حُسَيْنُ بْنَ مُوسَى ٱلْكـٰاظِمِ عَلَيْهِ ٱلسَّلٰامُ'),
(186,813,1,f'{ADK} {Y} مَلٰائِكـَةَ *اللهِ ٱلْمُوَكَّلينَ بِهٰذَا ٱلْحَرَمِ ٱلشَّريفِ ٱلْمُبارَكِ'),
(309,689,1,f'صَلَواتُ *اللهِ وَسَلٰامُهُ عَلَيْـكُمْ اَجْمَعينَ'),
(380,621,1,f'وَرَحْمَةُ *اللهِ وَبَرَكـاتُهُ .')]
W,H,B=760,84,48;X0=118
def widths(ws): return [penline.shaped(N,t)[1] for t in ws]
a=penline.shaped(N,'ا')[1];print('alif',a)
EM=float(sys.argv[1]) if len(sys.argv)>1 else 33.6
T={};R={}
for i,(x0,x1,z,t) in enumerate(L,1):
    ws=t.split();red=[w[0]=='*' for w in ws];ws=[w.strip('*') for w in ws];b=widths(ws);em=EM*z
    w=[(q[2]-q[0])*em/1000 for q in b];gap=lambda f:(x1-x0-f*sum(w))/(len(ws)-1)
    f=1
    while gap(f)<4.5*z and f>.8:f-=.01
    while gap(f)>9*z and f<1.12:f+=.01
    # a full stop sits close to the word before it
    G=[gap(f)]*(len(ws)-1)
    x=x1;lay=[];rr=[]
    for k,(t_,ww,r) in enumerate(zip(ws,w,red)):
        g=G[k-1] if k else 0;x-=g;lay.append([t_,round(x-ww*f-X0,1),round(x-X0,1),B])
        if r:rr.append([round(x-ww*f,1),round(x,1)])
        x-=ww*f
    R[i]=rr;h,b_=(104,64) if z>1 else (H,B);lay=[[*q[:3],b_] for q in lay];T[f'permission-{i}']=dict(hand='naskh',w=round(W*1.15/1000,4),h=round(h*1.15/1000,4),photo=[W,h],em=round(em,2),lay=lay,say=[['said',' '.join(ws)]])
    print(i,len(ws),'f',round(f,2),'gap',round(gap(f),1))
print('RED',json.dumps({k:v for k,v in R.items() if v}))
open('src/scenes/alaeddin-hossein-shrine/letters/permission-texts.mjs','w').write("""// The framed permission to enter (os0571, eitaa-336-1), read line by line with its vowel signs off both photos; the words are the sheet's own (no other edition compared). A printed sheet: its lines are set from the library's naskh,
// word by word between the line's two ends as they stand on the photo. Where a sign was too small to be sure (B): the kasra of «عليّ», the shadda of «متوسلا», the last signs of lines 8 and 9.
export const TEXTS = {
"""+',\n'.join(f' {json.dumps(k)}: {json.dumps(v,ensure_ascii=False)}' for k,v in T.items())+'\n};\n')
