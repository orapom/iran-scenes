# heights of the land (dem.js) read in the scene's frame: metres, y 0 = the first terrace; and the turn between the scene and true north
import re, os, base64, math, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); t = open(D + '/../dem.js').read()
H = np.frombuffer(base64.b64decode(re.search(r"b64: '([^']+)'", t).group(1)), '<i2').reshape(241, 241) / 10
A = math.radians(20)      # the scene's -z looks to bearing 20
def dem(E, S):
    u = (np.asarray(E, float) + 3600) / 30; v = (np.asarray(S, float) + 2400) / 30; i = np.clip(u.astype(int), 0, 239); j = np.clip(v.astype(int), 0, 239); a = u - i; c = v - j
    return (H[j, i] * (1 - a) + H[j, i + 1] * a) * (1 - c) + (H[j + 1, i] * (1 - a) + H[j + 1, i + 1] * a) * c
def totrue(x, z): return -1 + math.cos(A) * (x - 9) - math.sin(A) * (z + 5), 4 + math.sin(A) * (x - 9) + math.cos(A) * (z + 5)
def height(x, z): return dem(*totrue(x, z))
