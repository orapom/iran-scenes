#!/usr/bin/env python3
"""The inscriptions' words as outlines (Nasir al-Mulk): shapes each word with hb-shape in Amiri Bold (SIL Open Font License 1.1, free to
embed) and writes ./script-data.js, so that no visitor's own fonts are needed. Only texts read on the building's photos and checked
against the Quran are here: places/nasir-al-mulk/NOTES.md#inscriptions.
  python3 gen-script.py <Amiri-Bold.ttf>"""
import json, subprocess, sys, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F = sys.argv[1]; font = TTFont(F); gs = font.getGlyphSet(); order = font.getGlyphOrder(); K = 200 / font['head'].unitsPerEm
T = {
 # the portal's band (r30): the Fatiha (1:1-7) and the formula after it; the last words read letter by letter at the band's left end
 'portal': 'بسم الله الرحمن الرحيم الحمد لله رب العالمين الرحمن الرحيم مالك يوم الدين إياك نعبد وإياك نستعين اهدنا الصراط المستقيم صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين صدق الله العلي العظيم وصدق رسوله النبي الكريم وصدق علي بن أبي طالب',
 # the small cartouche over the inner arch of the vestibule (r32): its lower line; the smaller line above it is not read with certainty and left out
 'vestibule': 'بسم الله الرحمن الرحيم',
 # the south iwan's band (r38): 9:18-20
 'south': 'قال الله سبحانه وتعالى إنما يعمر مساجد الله من آمن بالله واليوم الآخر وأقام الصلوة وآتى الزكوة ولم يخش إلا الله فعسى أولئك أن يكونوا من المهتدين أجعلتم سقاية الحاج وعمارة المسجد الحرام كمن آمن بالله واليوم الآخر وجاهد في سبيل الله لا يستوون عند الله والله لا يهدي القوم الظالمين الذين آمنوا وهاجروا وجاهدوا في سبيل الله بأموالهم وأنفسهم أعظم درجة عند الله وأولئك هم الفائزون',
 # the west front's band, the stretch seen in r14: 63:7-11, the basmala, the start of 87:1
 'west': 'هم الذين يقولون لا تنفقوا على من عند رسول الله حتى ينفضوا ولله خزائن السماوات والأرض ولكن المنافقين لا يفقهون يقولون لئن رجعنا إلى المدينة ليخرجن الأعز منها الأذل ولله العزة ولرسوله وللمؤمنين ولكن المنافقين لا يعلمون يا أيها الذين آمنوا لا تلهكم أموالكم ولا أولادكم عن ذكر الله ومن يفعل ذلك فأولئك هم الخاسرون وأنفقوا من ما رزقناكم من قبل أن يأتي أحدكم الموت فيقول رب لولا أخرتني إلى أجل قريب فأصدق وأكن من الصالحين ولن يؤخر الله نفسا إذا جاء أجلها والله خبير بما تعملون بسم الله الرحمن الرحيم سبح اسم ربك الأعلى',
}
glyphs, words, texts = {}, {}, {}
def shape(w):
    out = json.loads(subprocess.check_output(['hb-shape', '--output-format=json', '--no-glyph-names', '--direction=rtl', '--script=arab', '--language=ar', F, w]))
    x, l = 0, []
    for g in out:
        n = g['g'] if isinstance(g['g'], str) else order[g['g']]
        if n not in glyphs:
            p = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); gs[n].draw(TransformPen(p, (K, 0, 0, -K, 0, 0))); glyphs[n] = [len(glyphs), p.getCommands()]
        if glyphs[n][1]: l += [glyphs[n][0], round((x + g.get('dx', 0)) * K), round(-g.get('dy', 0) * K)]
        x += g['ax']
    return [round(x * K), l]
for k, t in T.items():
    L = []
    for w in t.split():
        if w not in words: words[w] = [len(words), shape(w)]
        L.append(words[w][0])
    texts[k] = L
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'script-data.js'), 'w') as f:
    f.write('// Made by gen-script.py from Amiri Bold (SIL OFL 1.1): glyph outlines (200 units to the em, y down), words [width, [glyph, x, y, ...]], texts as word numbers.\n')
    f.write('export const GLYPHS = ' + json.dumps([g[1] for g in glyphs.values()], separators=(',', ':')) + ';\nexport const WORDS = ' + json.dumps([w[1] for w in words.values()], separators=(',', ':')) + ';\nexport const TEXTS = ' + json.dumps(texts, separators=(',', ':')) + ';\n')
print(len(glyphs), 'glyphs', len(words), 'words')
