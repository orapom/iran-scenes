# Traces the devices of old printed flags (all out of copyright) into plain outlines: python3 trace.py <folder with the prints> <out.js>
#   o1.jpg  the card "Shah of Persia" of 1888 (metropolitan museum, open access): the lion with sword and sun of the white flag
#   o2.jpg  the plate of the flag and the standard in the travel book of 1825 on Persia in 1812-13: two lying lions with the sun
# Their pages are named in ../historical.js. A device is a few flat layers, each a list of closed rings in whole units, y down; no picture is shipped.
import sys, cv2, numpy as np
src, out = sys.argv[1:]
def flat(im, quad, w, h, k=1):  # quad: hoist top, fly top, fly bottom, hoist bottom
    return cv2.warpPerspective(im, cv2.getPerspectiveTransform(np.float32(quad) * k, np.float32([[0, 0], [w, 0], [w, h], [0, h]])), (w, h), flags=cv2.INTER_CUBIC)
def rings(mask, eps, least):
    mask = cv2.GaussianBlur((mask > 0).astype(np.uint8) * 255, (0, 0), 1.3); mask = (mask > 127).astype(np.uint8)
    cs, _ = cv2.findContours(mask, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); L = []
    for c in cs:
        if cv2.contourArea(c) < least: continue
        p = cv2.approxPolyDP(c, eps, True)[:, 0]
        if len(p) > 2: L.append(' '.join(f'{x} {y}' for x, y in p))
    return ';'.join(L)
def biggest(mask, n=1):
    k, lab, st, _ = cv2.connectedComponentsWithStats(mask.astype(np.uint8)); o = np.argsort(-st[1:, 4])[:n] + 1; return np.isin(lab, o)
def fill(mask):
    m = mask.astype(np.uint8); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); z = np.zeros_like(m); cv2.drawContours(z, cs, -1, 1, -1); return z > 0
D = {}
# the plate: red infantry flag, blue cavalry standard (turned so that its staff is on the left)
im = cv2.imread(src + '/o2.jpg'); k = im.shape[1] / 1280
for name, quad, w, h in [('red', [[905, 130], [1205, 412], [968, 660], [668, 385]], 900, 760), ('blue', [[343, 98], [88, 312], [258, 512], [519, 292]], 900, 700)]:
    a = cv2.GaussianBlur(flat(im, quad, w, h, k), (0, 0), 1); hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); H, S, V = cv2.split(hsv)
    e = 45; inn = np.zeros((h, w), bool); inn[e:h - e, e:w - e] = True
    gold = (H > 15) & (H < 40) & (S > 80) & (V > 85) & inn; gold = cv2.morphologyEx(gold.astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))); gold = cv2.morphologyEx(gold, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); gold = fill(biggest(gold)); dark = (V < 105) & cv2.erode(gold.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
    D[name] = dict(size=[w, h], gold=rings(gold, 1.1, 60), dark=rings(dark, 0.9, 9))
im = cv2.imread(src + '/o1.jpg'); H0, W0 = im.shape[:2]; a = im[int(H0 * .2):int(H0 * .47), int(W0 * .72):int(W0 * .92)]; a = cv2.resize(a, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC); h, w = a.shape[:2]
R = cv2.getRotationMatrix2D((w / 2, h / 2), 19, 1); a = cv2.warpAffine(a, R, (w, h), flags=cv2.INTER_CUBIC, borderValue=(225, 235, 240)); a = cv2.GaussianBlur(a, (0, 0), 1.2)
b, g, r = [c.astype(int) for c in cv2.split(a)]; hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); Hh, S, V = cv2.split(hsv)
box = np.zeros((h, w), bool); box[70:560, 50:800] = True; blue = (b > r + 25)
sun = (r > 200) & (b < 95) & (g > 130) & box; ray = (S > 80) & (abs(r - 125) < 32) & (r - b > 40) & (r - b < 90) & box & ~blue
ink = (V < 95) & box & ~blue; body = ((S > 62) & (r > b + 45)) & box & ~blue
whole = cv2.morphologyEx((body | ink).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); whole = biggest(whole, 3)
D['white'] = dict(size=[w, h], whole=rings(whole, 1.0, 60), ray=rings(biggest(cv2.morphologyEx(ray.astype(np.uint8), cv2.MORPH_OPEN, np.ones((4, 4), np.uint8)), 14), 1.0, 50), sun=rings(biggest(fill(sun)), 1.0, 60), dark=rings(ink & whole, 0.9, 10))
open(out, 'w').write('// Made by bake/trace.py: do not edit. The devices of old printed flags as outlines (rings, ";" between them; x y, y down).\nexport const TRACED = {\n' + ''.join('  %s: { size: %s, %s },\n' % (n, d['size'], ', '.join("%s: '%s'" % (q, d[q]) for q in d if q != 'size')) for n, d in D.items()) + '};\n')
