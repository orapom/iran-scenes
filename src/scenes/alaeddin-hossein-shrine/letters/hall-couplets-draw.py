"""The eight couplets on the great hall's glazed wall -> hall-couplets.draw. Run from the repo's root. Each word: its joined pieces from the right, `right edge in mm, base line in mm, letters:forms`;
a piece without an edge follows the one before it as close as the pen allows. The edges and heights are read off the flat pictures (hall-couplets-notes.txt). Units: thousandths of the field's height (0.4 m)."""
import importlib, math, pathlib, re, sys
sys.path[:0] = ['src/lib/script/bake', str(pathlib.Path(__file__).parent)]
import draw; P = importlib.import_module('hall-couplets-pen')
PEN, U, STEP, GAP = 19.5, 2.5, 8000, (15.0, 6.0)
exec(open(pathlib.Path(__file__).with_name('hall-couplets-words.py'), encoding='utf8').read())
def fine(q):
    o = []
    for a, b in zip(q, q[1:]):
        n = max(1, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); o += [tuple(a[j] + (b[j] - a[j]) * i / n for j in range(3)) for i in range(n)]
    return o + [q[-1]]
def main(show=False):
    out = []
    for c, T in enumerate(COUPLETS):
        near = []; last = 2560; left = 2560; wide = 0
        for ln in T.strip().split('\n'):
            word, *ps = [q.strip() for q in ln.split('|')]; st = []
            for p in ps:
                m = re.match(r'(?:(-?\d+),)?(\d+) (.*)', p); x, y, spec = m.groups(); y = float(y); C = P.chain(spec, .2)
                G = [(l, [[(a * PEN, y - b * PEN, .8 * PEN * w ** 1.25) for a, b, w in q] for q in s], [(a * PEN, y - b * PEN, 11.5) for a, b in d]) for l, s, d in C]; pts = [q for _, s, d in G for r in s for q in fine(r)] + [(a, b, 24) for _, _, d in G for a, b, _ in d]
                r = max(a + w / 2 for a, _, w in pts)
                if x: dx = float(x) - r
                else:
                    own = max(a for a, _, _ in pts) - min(a for a, _, _ in pts); lim = left + .3 * min(own, wide, 90); dx = lim - r
                    while min((math.hypot(a + dx - e, b - f) - (w + v) / 2 for a, b, w in pts for e, f, v in near), default=99) < GAP[p is not ps[0]]: dx -= 2
                now = [(a + dx, b, w) for a, b, w in pts]; g = min((math.hypot(a - e, b - f) - (w + v) / 2 for a, b, w in now for e, f, v in near), default=99)
                if show: print(c + 1, word, spec.split()[0], round(max(a for a, _, _ in now)), round(min(a for a, _, _ in now)), f'TOUCH {g:.0f}' if g < 3 else '')
                near += now; left = min(a for a, _, _ in now); wide = max(a for a, _, _ in now) - left
                off = c * STEP
                for l, s, d in G:
                    st.append(dict(name=l, parts=[[[(a + dx) * U + off, b * U, w * U] for a, b, w in q] for q in s], opt=set()))
                    for a, b, e in d: st.append(dict(name='dot', parts=[[[(a + dx) * U + off, b * U, e * U]]], opt=set()))
            out.append(dict(ref=f'couplet{c + 1}', word=word, strokes=st))
    draw.write(out, str(pathlib.Path(__file__).with_name('hall-couplets.draw')), '# hall-couplets: the elegy of Muhtasham of Kashan (16th century), first stanza, blue nastaliq on mirror over the doors of the great hall; places of the words after the photos, the hand after the third couplet (hall-couplets-notes.txt). One couplet every 8000 units; made by hall-couplets-draw.py')
if __name__ == '__main__': main('-v' in sys.argv)
