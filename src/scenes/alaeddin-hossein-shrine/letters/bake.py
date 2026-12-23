# Shapes the shrine's confirmed inscriptions into outlines (letters/paths.js), so that they look the same on every device.
# Fonts (SIL Open Font License, not shipped): Amiri Bold for the thuluth bands, Noto Nastaliq Urdu for the red letters.
#   python3 bake.py <amiri.ttf> <nastaliq.ttf> <quran.json>      (needs uharfbuzz and fonttools)
# quran.json: { "99": [ayah, ...], "105": [...], "24:35": ["..."], "89": [...], "76": [...], "97": [...] } in the simple text without vowel marks,
# from a public Quran text service. Where each text was read on the building is in places/<id>/NOTES.md#inscriptions.
import sys, json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont

FONTS = {}
def opened(ttf, wght):   # each font once (and its bold instance)
    if (ttf, wght) not in FONTS:
        f = TTFont(ttf); path = ttf
        if wght and 'fvar' in f: f = instantiateVariableFont(f, {'wght': wght}); path = '_instance.ttf'; f.save(path)
        FONTS[ttf, wght] = f, hb.Font(hb.Face(open(path, 'rb').read()))
    return FONTS[ttf, wght]
def shaped(ttf, text, wght=None):
    f, font = opened(ttf, wght); b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font, b)
    gs = f.getGlyphSet(); names = f.getGlyphOrder(); k = 1000 / f['head'].unitsPerEm; x = 0; run = []
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        n = names[i.codepoint]; key = ('n' if wght else 'a') + str(i.codepoint)
        if key not in GLYPHS: pen = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); gs[n].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0))); GLYPHS[key] = pen.getCommands()
        if GLYPHS[key]: run += [key, round((x + p.x_offset) * k), round(-p.y_offset * k)]
        x += p.x_advance
    return {'w': round(x * k), 'g': run}

GLYPHS = {}
am, na, q = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
bism = 'بسم الله الرحمن الرحيم '
nur = 'قال الله تبارك وتعالى ' + q['24:35'][0].translate({ord(c): None for c in '۞ۚۖۗ'}) + ' صدق الله العلي العظيم'
T = {'fil': ' '.join(q['105']), 'fajr': bism + ' '.join(q['89'][26:30]), 'nur': ' '.join(nur.split()), 'zalzala': ' '.join(q['99'])}
out = {}   # the bands themselves: word by word, at the end
out['salam'] = [shaped(na, 'السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم', 700)]
# the same greeting word by word: the red letters are written with two long drawn strokes (c2015-minaret), which sheets.js draws itself
out['salamw'] = [shaped(na, w, 700) for w in ('السّلام', 'علیک', 'یا', 'یّد', 'علاءالدّین', 'ین', 'ابن', 'موسی', 'الکاظم', 'حـ')]
# the verse on the canopy's gable board, 17:80 (bl02, bl08)
out['canopy'] = [shaped(am, 'رَبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ وَاجْعَلْ لِي مِنْ لَدُنْكَ سُلْطَانًا نَصِيرًا')]
D = os.path.dirname(os.path.abspath(__file__))
def write(name, note, out):
    p = os.path.join(D, name); used = {g for v in out.values() for r in v for g in r['g'][::3]}
    open(p, 'w').write('// Made by bake.py: ' + note + ' (1000 units to the em, y down, reading right to left).\nexport const GLYPHS = ' + json.dumps({k: v for k, v in GLYPHS.items() if k in used}, separators=(',', ':')) + ';\nexport const TEXTS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
    print(name, {k: [r['w'] for r in v] for k, v in out.items()}, os.path.getsize(p))
write('paths.js', 'the outlines of the confirmed inscriptions outside', out)
# inside: the blue band round the zarih, sura al-Insan (76), one row a side, breaking where photos bl17, int2015-1 (south)
# and bl12 (north) show it; and the words on the green cloth over it (int2015-1, nd18)
ins = ' '.join(q['76'][:21]).translate({ord(c): None for c in '\u06de\u06da\u06d6\u06d7'}).split(); cut = lambda a, b: [i for i in range(len(ins)) if ins[i:i + len(b.split())] == b.split()][a]
a, b = cut(0, 'من كأس كان مزاجها كافورا'), cut(0, 'نخاف من ربنا')
# the north side is legible from its start to about its middle, 75 letters in 0.41 of its length, so it holds some 183; written as far as that is safe (163), the last eighth and the whole east side,
# whose words are on no photo, stay plain
c = cut(0, 'ويطاف عليهم'); inside = {'insan-s': ins[:a], 'insan-w': ins[a:b], 'insan-n': ins[b:c]}
inside = {k: [shaped(am, ' '.join(v))] for k, v in inside.items()}
inside['cloth'] = [shaped(am, 'سيّد علاء الدّين حسين بن موسى الكاظم')]; inside['pennant'] = [shaped(am, 'يا حسين')]
# the middle enamels of the zarih's doors (bl17 at 4000 px): 48:1 on the right leaf, 61:13 on the left; three rows, the lowest first
inside['fath'] = [shaped(am, r) for r in ('فتحا مبينا', 'لك', 'انا فتحنا')]; inside['nasr'] = [shaped(am, r) for r in ('وفتح قريب', 'من الله', 'نصر')]
write('paths-in.js', 'the outlines of the confirmed inscriptions inside', inside)
# the two entrance signs of the cabins (bl08, nd22, samanu-20): the large words only
# and the plates on the front's piers (mh-04, bl09)
write('signs.js', 'the words on the entrance signs', {'women': [shaped(am, 'ورودی خواهران')], 'men': [shaped(am, 'ورودی برادران')], 'women2': [shaped(am, 'تشرف'), shaped(am, 'خواهران')], 'men2': [shaped(am, 'تشرف'), shaped(am, 'برادران')],
    # the green words of light on the street portals (bl01)
    'gateL': [shaped(am, 'السلام علیک یا'), shaped(am, 'سید علاء الدین حسین (ع)')], 'gateR': [shaped(am, 'السلام علیک یا'), shaped(am, 'حجة ابن الحسن (ع)')]})
# names and words in the medallions of the front's pier strips and one long panel (c2017-1 at 4160 px, two by bl09: only those that
# can be read; NOTES.md#inscriptions), each in one or two rows, the lower row first, as they are stacked on the tile; and the
# words on the board by the clock tower (c2017-3)
N = {'allah': ['الله'], 'muhammad': ['محمد'], 'ali': ['علی'], 'fatima': ['فاطمه'], 'hasan': ['حسن'], 'husayn': ['حسین'], 'sajjad': ['علی بن', 'الحسین'], 'baqir': ['محمد بن', 'علی'],
     'sadiq': ['جعفر', 'بن محمد'], 'kazim': ['موسی بن', 'جعفر'], 'riza': ['علی بن', 'موسی'], 'hadi': ['الحسن بن علی', 'علی بن محمد'], 'hujja': ['الحجة القائم', 'المهدی'],
     'asdaq': ['یا اصدق', 'الصادقین'], 'athar': ['یا اطهر', 'الطاهرین'], 'ahsan': ['یا احسن', 'الخالقین'], 'raziqin': ['یا خیر', 'الرازقین'],
     'allam': ['یا علام', 'الغیوب'], 'uyub': ['یا ستار', 'العیوب'], 'ghaffar': ['یا غفار', 'الذنوب'], 'kashif': ['یا کاشف', 'الکروب'], 'muqallib': ['یا مقلب', 'القلوب'], 'munavvir': ['یا منور', 'القلوب'],
     'daim': ['یا دائم', 'البقاء'], 'vasi': ['یا واسع', 'العطاء'], 'badi': ['یا بدیع', 'السماء'], 'bala': ['یا حسن', 'البلاء'], 'jamil': ['یا جمیل', 'الثناء'], 'qadim': ['یا قدیم', 'السناء'], 'kathir': ['یا کثیر', 'الوفاء'], 'sharif': ['یا شریف', 'الجزاء'],
     'sattar': ['یا ستار'], 'fattah': ['یا فتاح'], 'board': ['اللّهم صلّ علی محمّد و آل محمّد', 'و عجّل فرجهم']}
write('names.js', "the words in the front's medallions and on the board by the clock tower", {k: [shaped(am, r) for r in v] for k, v in N.items()})
# the east face (c2017-4 at 8320 px, laid flat: read along the whole band): sura al-Insan from «الله شر ذلك اليوم» in verse 11, where
# the band turns the corner of the halls, to its end, and «صدق الله العلي العظيم»; laid out word by word at the end. In the
# three long panels, after «بسمه تعالى», the last three verses of sura as-Saffat (37:180-182), one to a panel from the right
w = ' '.join(q['76'][10:]).translate({ord(c): None for c in '\u06de\u06da\u06d6\u06d7'}).split()[1:] + 'صدق الله العلي العظيم'.split()
# the verses before it, 76:1 to «فوقاهم» in verse 11, stand on the halls' south face, where the band comes from (deduced from the text's place)
h = ' '.join(q['76'][:10]).translate({ord(c): None for c in '\u06de\u06da\u06d6\u06d7'}).split() + ['فوقاهم']
E = {'alayk': ['السّلام عليك'], 'assalam': ['السّلام'], 'izza': ['بسمه تعالى سبحان', 'ربك رب العزة عما يصفون'], 'salam37': ['بسمه تعالى وسلام', 'على المرسلين'], 'hamd': ['بسمه تعالى والحمد', 'لله رب العالمين']}
write('side.js', 'the inscriptions of the east face', {k: [shaped(am, r) for r in v] for k, v in E.items()})
# the zarih's south side from close (bl17 at 4000 px): the three names that can be read in the gilt flowers' enamels, and the printed cloth band
# over the grilles with two half-verses in nastaliq and three medallions (lowest row first)
GLYPHS.clear()
write('zarih-names.js', "the names and the cloth band's words on the zarih's south side", {'kabir': [shaped(am, 'كبير'), shaped(am, 'يا')], 'adil': [shaped(am, 'عادل'), shaped(am, 'يا')], 'ghiyath': [shaped(am, 'غياث'), shaped(am, 'يا')],
    'chashm': [shaped(na, 'چشم آلوده کجا، دیدن دلدار کجا', 500)], 'qisse': [shaped(na, 'قصه عشق من و زلف تو دیدن دارد', 500)], 'zahra': [shaped(am, 'يا فاطمة الزهراء'), shaped(am, 'السلام عليك')], 'ali': [shaped(am, 'بن ابي طالب'), shaped(am, 'يا علي')], 'rasul': [shaped(am, 'يا رسول الله'), shaped(am, 'السلام عليك')]})
# the first line on the big blue sign boxes on the clock tower's base (mh-16, bl07); the lines under it are not legible
GLYPHS.clear()
write('tower-sign.js', "the first line of the sign on the clock tower's base", {'basmala': [shaped(am, 'بسم الله الرحمن الرحیم')]})
# the long bands, word by word, for they are written in one line on two levels, the words by turns below and above (c2015-minaret at 4966 px, bl18 at 3280 px,
# c2017-1 at 4160 px, c2017-4 at 8320 px);
# with each word the places of its uprights (alef, lam, the stem of kaf): [x, top], which the writer draws on to the band's upper edge
GLYPHS.clear()
def stems(ttf, word, full):   # full: with its hamzas; they stand beside the drawn-up alef, not on it, so the writer sets them: 1 above, -1 below
    f, font = opened(ttf, None); b = hb.Buffer(); b.add_str(word); b.guess_segment_properties(); hb.shape(font, b); gs = f.getGlyphSet(); names = f.getGlyphOrder(); k = 1000 / f['head'].unitsPerEm; x = 0; S = []
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        if word[i.cluster] in 'اأإل':
            pen = DecomposingRecordingPen(gs); gs[names[i.codepoint]].draw(pen); P = [q for _, a in pen.value for q in a]
            if P:
                t = max(q[1] for q in P); n = [q[0] for q in P if q[1] > t - 90]
                if t * k > 480: S.append([round((x + p.x_offset + sum(n) / len(n)) * k), round(-t * k), {'أ': 1, 'إ': -1}.get(full[i.cluster], 0)])
        x += p.x_advance
    return S
bare = str.maketrans('أإ', 'اا')
def words(text): return [dict(shaped(am, t.translate(bare)), t=t, s=stems(am, t.translate(bare), t)) for t in text.split()]
clean = lambda t: ' '.join(t.translate({ord(c): None for c in '\u06de\u06da\u06d6\u06d7'}).split())
write('band-words.js', "the words of the bands: the minarets', the front's, the east face's and the halls'", {'zalzala': words(T['zalzala']), 'qadr': words(' '.join(q['97'])), 'hamza': [shaped(am, 'ء')],
    'nur': words(T['nur']), 'fil': words(T['fil']), 'fajr': words(T['fajr']), 'insan': words(' '.join(w)), 'insanh': words(' '.join(h))})
