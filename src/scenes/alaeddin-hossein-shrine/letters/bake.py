# Shapes the shrine's confirmed inscriptions into outlines (letters/paths.js), so that they look the same on every device.
# Fonts (SIL Open Font License, not shipped): Amiri Bold for the thuluth bands, Noto Nastaliq Urdu for the red letters.
#   python3 bake.py <amiri.ttf> <nastaliq.ttf> <quran.json>      (needs uharfbuzz and fonttools)
# quran.json: { "99": [ayah, ...], "105": [...], "24:35": ["..."], "89": [...] } in the simple text without vowel marks,
# from a public Quran text service. Where each text was read on the building is in places/<id>/NOTES.md#inscriptions.
import sys, json, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.varLib.instancer import instantiateVariableFont

def shaped(ttf, text, wght=None):
    f = TTFont(ttf)
    if wght and 'fvar' in f: f = instantiateVariableFont(f, {'wght': wght}); f.save('_instance.ttf'); ttf = '_instance.ttf'
    face = hb.Face(open(ttf, 'rb').read()); font = hb.Font(face); b = hb.Buffer(); b.add_str(text); b.guess_segment_properties(); hb.shape(font, b)
    gs = f.getGlyphSet(); names = f.getGlyphOrder(); k = 1000 / f['head'].unitsPerEm; x = 0; run = []
    for i, p in zip(b.glyph_infos, b.glyph_positions):
        n = names[i.codepoint]; key = ('n' if wght else 'a') + str(i.codepoint)
        if key not in GLYPHS: pen = SVGPathPen(gs, ntos=lambda v: str(int(round(v)))); gs[n].draw(TransformPen(pen, (k, 0, 0, -k, 0, 0))); GLYPHS[key] = pen.getCommands()
        if GLYPHS[key]: run += [key, round((x + p.x_offset) * k), round(-p.y_offset * k)]
        x += p.x_advance
    return {'w': round(x * k), 'g': run}

GLYPHS = {}
am, na, q = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
def rows(text):
    w = text.split(); n = sum(map(len, w)); c = 0
    for i, t in enumerate(w):
        c += len(t)
        if c >= n / 2: return [' '.join(w[:i + 1]), ' '.join(w[i + 1:])]
bism = 'بسم الله الرحمن الرحيم '
nur = 'قال الله تبارك وتعالى ' + q['24:35'][0].translate({ord(c): None for c in '۞ۚۖۗ'}) + ' صدق الله العلي العظيم'
T = {'fil': ' '.join(q['105']), 'fajr': bism + ' '.join(q['89'][26:30]), 'nur': ' '.join(nur.split()), 'zalzala': ' '.join(q['99'])}
out = {k: [shaped(am, r) for r in rows(v)] for k, v in T.items()}
out['salam'] = [shaped(na, 'السّلام علیک یا سیّد علاءالدّین حسین ابن موسی الکاظم', 700)]
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'paths.js')
open(p, 'w').write('// Made by bake.py: the outlines of the confirmed inscriptions (1000 units to the em, y down, reading right to left).\nexport const GLYPHS = ' + json.dumps(GLYPHS, separators=(',', ':')) + ';\nexport const TEXTS = ' + json.dumps(out, separators=(',', ':')) + ';\n')
print({k: [r['w'] for r in v] for k, v in out.items()}, os.path.getsize(p))
