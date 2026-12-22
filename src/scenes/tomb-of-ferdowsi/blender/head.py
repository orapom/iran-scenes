# The head: carved in its own frame (origin between the eyes; X to his left, Y up, Z out of the face), then set on the
# body turned about 15 degrees to his right, as every photo shows. Sizes from c1, c3, c7 and the left side r050.
import numpy as np, math
from sdfkit import Vol

O = np.array([-.022, 1.198, .126]); YAW, PITCH = math.radians(-22), math.radians(3)
_cy, _sy, _cp, _sp = math.cos(YAW), math.sin(YAW), math.cos(PITCH), math.sin(PITCH)
RY = np.array([[_cy, 0, _sy], [0, 1, 0], [-_sy, 0, _cy]]); RX = np.array([[1, 0, 0], [0, _cp, -_sp], [0, _sp, _cp]])
M = RY @ RX                      # local -> world
def world(p): return np.asarray(p, float) @ M.T + O
def local(p): return (np.asarray(p, float) - O) @ M

def both(fn):
    for s in (-1, 1): fn(s)

def build(cell):
    v = Vol((-.135, -.20, -.32), (.135, .27, .065), cell, .04)
    # skull, jaw and neck stump
    v.ell((0, .02, -.105), (.086, .125, .112), .02); v.ell((0, -.045, -.055), (.071, .085, .062), .03)
    v.tube([(.0, -.08, -.12, .062, .070), (0, -.17, -.11, .062, .07)], .03)
    # forehead, brow ridge drawn down into the frown
    v.ell((0, .055, -.047), (.071, .064, .052), .02)
    both(lambda s: v.tube([(s * .008, .0160, .0135, .0095), (s * .021, .0260, .0125, .0108), (s * .043, .0290, .0015, .0100), (s * .064, .0160, -.020, .0075)], .010))
    # cheekbones and cheeks
    both(lambda s: v.ell((s * .049, -.022, -.030), (.026, .022, .026), .02)); both(lambda s: v.ell((s * .036, -.040, -.018), (.022, .022, .020), .018))
    # sockets, eyeballs, lids and the bags under them
    both(lambda s: v.ell((s * .036, .001, .010), (.0225, .0135, .019), .012, 'cut'))
    both(lambda s: v.ell((s * .0355, -.001, -.0150), (.0185, .0150, .0170), .002))
    both(lambda s: v.tube([(s * .0150, -.0040, -.004, .0028), (s * .024, .0066, .0028, .0038), (s * .036, .0098, .0044, .0043), (s * .048, .0064, -.0015, .0038), (s * .059, -.003, -.0125, .0028)], .003))
    both(lambda s: v.tube([(s * .017, -.0060, -.003, .0024), (s * .026, -.0104, .0008, .0029), (s * .037, -.0122, .0012, .0031), (s * .048, -.0096, -.003, .0029), (s * .057, -.004, -.0112, .0024)], .003))
    both(lambda s: v.tube([(s * .018, -.0125, .0015, .0034), (s * .029, -.0205, .0015, .0050), (s * .042, -.0190, -.0035, .0046), (s * .053, -.0110, -.0125, .0030)], .007))
    both(lambda s: v.tube([(s * .019, .0135, .0065, .0040), (s * .034, .0165, .0052, .0052), (s * .050, .0100, -.0060, .0044)], .005))   # the heavy upper fold
    # nose: a strong bridge, broad tip and wings
    v.tube([(0, .018, .012, .0105, .011), (0, .002, .014, .0105, .011), (0, -.016, .0225, .0125, .012), (0, -.036, .0290, .0130, .0115)], .009); v.ell((0, -.0455, .0315), (.0150, .0125, .0140), .009)
    both(lambda s: v.ell((s * .0165, -.0490, .0185), (.0100, .0092, .0140), .0075)); v.ell((0, -.0560, .026), (.007, .005, .010), .005)
    both(lambda s: v.ell((s * .0092, -.0590, .0210), (.0050, .0038, .0070), .003, 'cut'))
    # muzzle, folds from nose to beard
    v.ell((0, -.078, -.012), (.042, .034, .034), .016)
    # moustache: two full wings curving down past the corners of the mouth
    both(lambda s: v.tube([(s * .0035, -.0680, .0225, .0070, .0065), (s * .0150, -.0715, .0220, .0095, .0080), (s * .0280, -.0820, .0150, .0100, .0085), (s * .0370, -.0980, .0050, .0085, .0075), (s * .0400, -.1130, -.0025, .0055)], .0045))
    # beard: full and rounded, up the cheeks to the ears
    v.ell((0, -.126, -.024), (.066, .048, .050), .018); v.ell((0, -.122, -.002), (.036, .030, .028), .014)
    both(lambda s: v.tube([(s * .077, -.010, -.078, .009, .014), (s * .076, -.035, -.066, .015, .021), (s * .070, -.072, -.050, .021, .026), (s * .052, -.110, -.030, .028, .030)], .014))
    # mouth: the slit bent down at its ends, the lower lip under it
    v.tube([(-.0215, -.1010, .0200, .0030, .0060), (-.012, -.0905, .0290, .0040, .0075), (0, -.0872, .0320, .0042, .0080), (.012, -.0905, .0290, .0040, .0075), (.0215, -.1010, .0200, .0030, .0060)], .002, 'cut', side=(0, 1, 0))
    v.tube([(-.0130, -.0995, .0205, .0046), (0, -.0970, .0250, .0056), (.0130, -.0995, .0205, .0046)], .003)
    # hair gathered under the turban at the nape (r050)
    for i, (x, y, z) in enumerate(((-.04, -.035, -.205), (0, -.045, -.215), (.04, -.035, -.205))): v.tube([(x, .02, z + .02, .024, .022), (x, y, z, .020, .018), (x * .8, y - .03, z + .012, .012)], .008)
    # ears, half under the turban
    def ear(s):
        v.ell((s * .088, -.006, -.104), (.011, .029, .018), .008)
        v.tube([(s * .092, -.028, -.090, .0042), (s * .097, -.012, -.113, .0044), (s * .099, .010, -.119, .0046), (s * .097, .024, -.105, .0044), (s * .092, .018, -.088, .0038), (s * .089, .002, -.085, .0034)], .003)
        v.ell((s * .098, -.002, -.099), (.006, .012, .007), .004, 'cut'); v.ell((s * .091, -.034, -.092), (.006, .009, .008), .004)
    both(ear)
    turban(v)
    return v

# the turban's shell in the local frame
TC, TR = np.array([.0, .098, -.122]), np.array([.106, .092, .147])
def on(az, y, out=0.0):
    a = math.radians(az); t = np.clip((y - TC[1]) / TR[1], -.97, .97); c = math.sqrt(1 - t * t) ** .72
    return (TC[0] + (TR[0] * c + out) * math.sin(a), y, TC[2] + (TR[2] * c + out) * math.cos(a))
# wraps, as (azimuth from the face's front toward his left, height): those of A rise from low behind his right ear across
# the brow to high on his left, over those of B, which fall from the crown of the brow to his left ear (c1, c3, c7)
B = [([(-22, .122), (4, .120), (30, .100), (56, .064), (84, .032), (120, .010), (165, .000), (210, -.002)], .0200, .0115),
     ([(-6, .148), (24, .141), (52, .110), (80, .075), (112, .048), (155, .036), (210, .034)], .0220, .0125),
     ([(16, .163), (48, .147), (80, .115), (115, .086), (158, .074), (210, .070)], .0220, .0125),
     ([(36, .172), (80, .150), (122, .128), (168, .112), (215, .106)], .0210, .0110)]
A = [([(200, .000), (232, .004), (262, .018), (292, .052), (318, .094), (342, .124), (365, .142), (390, .153), (414, .160)], .0180, .0150),
     ([(200, .034), (235, .036), (265, .052), (295, .086), (322, .126), (346, .149), (370, .161), (398, .169)], .0200, .0145),
     ([(205, .070), (240, .072), (270, .088), (300, .120), (328, .150), (355, .165), (385, .173)], .0200, .0130),
     ([(215, .106), (250, .112), (285, .134), (320, .158), (350, .174)], .0200, .0110)]
def edge(az):
    """height of the turban's lower edge at an azimuth (degrees)"""
    az = np.mod(np.asarray(az) + 180, 360) - 180
    xs = [-180, -160, -128, -98, -68, -42, -18, 0, 30, 56, 84, 120, 165, 180]; ys = [.0, .0, .004, .018, .052, .094, .120, .118, .100, .064, .032, .010, .000, .0]
    return np.interp(az, xs, ys) - .0165
def turban(v):
    v.ell((0, .125, -.125), (.092, .060, .130), .006); v.ell((0, .070, -.165), (.088, .080, .088), .006)
    def roll(pts, w, t, k=.0008): v.tube([on(a, y) + (w, t) for a, y in pts], k, side=(0, 1, 0), p=2.3, n=72)
    for r in B + A: roll(*r)
    v.ell((.0, .168, -.125), (.066, .022, .095), .02)
    # the tuft: the cloth's end pulled up through the wraps and opened like a pleated fan, leaning to his right
    b = np.array([-.016, .160, -.055])
    for x, y, z in ((-.066, .187, -.060), (-.063, .203, -.068), (-.054, .218, -.062), (-.041, .229, -.070), (-.025, .235, -.063), (-.009, .233, -.071), (.005, .222, -.064)):
        e = np.array([x, y, z]); m = (b + e) / 2 + [0, .002, .004]
        v.tube([tuple(b) + (.012, .013), tuple(m) + (.0100, .015), tuple(e) + (.0095, .012)], .0045)
    v.ell(b + [-.004, .004, 0], (.024, .013, .024), .008)
