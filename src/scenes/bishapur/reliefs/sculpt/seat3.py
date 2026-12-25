# Relief III: the rows set where they were measured (../measured/survey3/ledges.py, 25 Dec 2026). The ledges are not level lines: they sag some 0.15 m towards the middle of the hollow, and the two lowest rows stand 0.15 to
# 0.2 m lower than read off the older photos. Everything is modelled on straight rows (king3.frame) and then carried over, column by column.
import numpy as np
from scipy import ndimage as nd
W, HT, V0, V1 = 10.26, 7.30, -.20, 7.06      # the modelled panel; the measured one: metres over the foot, from V0 up to V1
AT = np.arange(0, 10.3, .5)                  # metres along the hollow
UNDER1 = [5.58, 5.544, 5.524, 5.511, 5.491, 5.465, 5.446, 5.434, 5.426, 5.423, 5.419, 5.415, 5.43, 5.46, 5.488, 5.511, 5.522, 5.534, 5.558, 5.581, 5.597]
OVER1 = [5.849, 5.823, 5.799, 5.782, 5.76, 5.739, 5.728, 5.725, 5.723, 5.719, 5.72, 5.75, 5.78, 5.80, 5.815, 5.812, 5.824, 5.851, 5.89, 5.915, 5.918]
UNDER2 = [4.115, 4.108, 4.104, 4.084, 4.062, 4.052, 4.047, 4.04, 4.033, 4.031, 4.031, 4.035, 4.052, 4.081, 4.103, 4.119, 4.143, 4.172, 4.203, 4.236, 4.257]
OVER2 = [4.441, 4.433, 4.418, 4.396, 4.375, 4.359, 4.343, 4.335, 4.33, 4.323, 4.317, 4.319, 4.319, 4.333, 4.383, 4.425, 4.448, 4.481, 4.529, 4.56, 4.557]
UNDER3 = [2.249, 2.249, 2.238, 2.227, 2.223, 2.218, 2.211, 2.202, 2.194, 2.19, 2.19, 2.194, 2.204, 2.21, 2.213, 2.227, 2.26, 2.297, 2.331, 2.358, 2.376]
OVER3 = [2.60, 2.577, 2.55, 2.528, 2.502, 2.48, 2.465, 2.458, 2.452, 2.452, 2.46, 2.467, 2.471, 2.48, 2.5, 2.524, 2.549, 2.59, 2.651, 2.684, 2.677]
# the same edges as modelled (king3.frame)
EDGES = [
    ([0, 1], [HT, HT], [V1] * 21),
    ([0, 1, 3, 5.52, 6.95, 8, 9.5, W], [6.02, 6.05, 6.10, 6.12, 6.19, 6.20, 6.21, 6.23], OVER1), ([0, 1.2, 2.5, 4.2, 5.52, 6.95, 8, 9.6, W], [5.70, 5.73, 5.78, 5.80, 5.80, 5.87, 5.87, 5.93, 5.95], UNDER1),
    ([0, 1, 3, 4, 5.6, 6.9, 8, 9, W], [4.58, 4.60, 4.65, 4.655, 4.69, 4.76, 4.79, 4.81, 4.84], OVER2), ([0, 1, 2.5, 4, 5.4, 7, 8, 9.5, W], [4.30, 4.32, 4.345, 4.36, 4.385, 4.43, 4.47, 4.50, 4.53], UNDER2),
    ([0, 1.5, 3, 4.5, 5.8, 7, 8.6, 9.8, W], [2.65, 2.685, 2.715, 2.745, 2.775, 2.80, 2.82, 2.88, 2.90], OVER3), ([0, 1, 2, 3, 5.6, 7.05, 9, W], [2.40, 2.42, 2.46, 2.49, 2.51, 2.52, 2.54, 2.56], UNDER3),
    # the fourth ledge is lost: its height from the horses of rows 4 and 5 (crest, breast strap, belly measured; legs as long as in rel3-d15)
    ([0, 5.6, W], [1.36, 1.385, 1.36], [v - 1.10 for v in UNDER3]), ([0, 5.6, W], [1.13, 1.15, 1.15], [v - 1.30 for v in UNDER3]), ([0, 1], [0, 0], [-.17] * 21),
]
def seated(H, res):
    """the modelled heights on the measured rows: same width, V0 to V1 high"""
    u = (np.arange(H.shape[1]) + .5) * res; v = V1 - (np.arange(int(round((V1 - V0) / res))) + .5) * res; E = np.array([np.interp(u, a, b) for a, b, _ in EDGES])[::-1]; M = np.array([nd.gaussian_filter1d(np.interp(u - .04, AT, m), .15 / res, mode='nearest') for *_, m in EDGES])[::-1]
    Y = np.empty((len(v), len(u)), np.float32)
    for i in range(len(u)): Y[:, i] = (HT - np.interp(v, M[:, i], E[:, i])) / res - .5
    return nd.map_coordinates(H, [Y, np.broadcast_to(np.arange(len(u), dtype=np.float32), Y.shape)], order=1, mode='nearest')
